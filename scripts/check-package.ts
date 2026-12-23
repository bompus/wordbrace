// Packs the package as npm would get it, installs it in an empty project, and uses all of it there: in Bun, in Node, in
// workerd, and with the types.
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const root = path.join(import.meta.dir, "..");
/** The program itself, from the dependencies of the benchmark. */
const { default: workerd } = (await import(
  Bun.resolveSync("workerd", path.join(root, "bench"))
)) as {
  readonly default: string;
};
const folder = await mkdtemp(path.join(tmpdir(), "wordbrace-package-"));

async function run(command: readonly string[], cwd = folder): Promise<string> {
  const child = Bun.spawn([...command], { cwd, stdout: "pipe", stderr: "pipe" });
  const [out, error] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
  ]);
  if ((await child.exited) !== 0) {
    throw new Error(`${command.join(" ")} failed:\n${out}${error}`);
  }
  return out;
}

function expect(what: string, is: unknown, wanted: unknown): void {
  if (!Bun.deepEquals(is, wanted)) {
    throw new Error(`${what}: ${JSON.stringify(is)} and not ${JSON.stringify(wanted)}`);
  }
}

const TEMPLATES = `import { templates } from "wordbrace";
const page = templates({ names: { name: "text", day: "date", all: { list: "text" } }, output: "html", locale: "en-US", timeZone: "UTC" });
export const hello = page.compile("<p>{{name}}, {{day}}</p>{{each one in all}}<i>{{one}}</i>{{/each}}");
`;
const VALUES = `{ name: "A & B", day: "2027-01-05", all: ["x", "<"] }`;
const TEXT = "<p>A &amp; B, Jan 5, 2027</p><i>x</i><i>&lt;</i>";
const PRINT = `import { hello } from "./templates.ts";
const result = hello.render(${VALUES});
console.log(result.ok ? result.text : result.problems);
`;

try {
  await run([process.execPath, "pm", "pack", "--destination", folder, "--quiet"], root);
  const [archive = ""] = [...new Bun.Glob("*.tgz").scanSync(folder)];
  const files = (await run(["tar", "-tzf", archive])).trim().split("\n");
  const others = files.filter(
    (file) =>
      !/^package\/(?:dist\/[\w.-]+\.(?:js|d\.ts)|(?:package\.json|README\.md|LICENSE|CHANGELOG\.md))$/.test(
        file,
      ),
  );
  expect("files that should not be in the package", others, []);

  await Bun.write(path.join(folder, "package.json"), '{ "private": true, "type": "module" }');
  await run([process.execPath, "add", `./${archive}`]);
  await Bun.write(path.join(folder, "templates.ts"), TEMPLATES);
  await Bun.write(path.join(folder, "print.ts"), PRINT);
  expect("Bun", (await run([process.execPath, "print.ts"])).trim(), TEXT);

  await Bun.write(
    path.join(folder, "make.ts"),
    `import { wordbrace } from "wordbrace/build";
const options = { entrypoints: ["print.ts"], outdir: "out", target: "browser" as const };
await Bun.build({ ...options, plugins: [wordbrace("templates.ts")] });
await Bun.build({ ...options, outdir: "read" });
`,
  );
  await run([process.execPath, "make.ts"]);
  const [built, read] = await Promise.all(
    ["out", "read"].map((one) => Bun.file(path.join(folder, one, "print.js")).text()),
  );
  expect("built templates", (await run([process.execPath, "out/print.js"])).trim(), TEXT);
  expect("a program without the checker is smaller", built!.length < read!.length / 2, true);

  const node = Bun.which("node");
  if (node === null) {
    console.log("There is no Node here, so the package was not tried in it.");
  } else {
    expect("Node", (await run([node, "read/print.js"])).trim(), TEXT);
    expect("Node, built", (await run([node, "out/print.js"])).trim(), TEXT);
    await Bun.write(
      path.join(folder, "plain.mjs"),
      TEMPLATES.replace("export const", "const") + PRINT.replace(/^import .*\n/, ""),
    );
    expect("Node, without a bundler", (await run([node, "plain.mjs"])).trim(), TEXT);
  }

  await Bun.write(
    path.join(folder, "worker.ts"),
    `import { hello } from "./templates.ts";
export default { test() { const result = hello.render(${VALUES}); if (!result.ok || result.text !== ${JSON.stringify(TEXT)}) throw new Error(JSON.stringify(result)); } };
`,
  );
  await run([process.execPath, "build", "worker.ts", "--target=browser", "--outfile=worker.js"]);
  await Bun.write(
    path.join(folder, "worker.capnp"),
    `using Workerd = import "/workerd/workerd.capnp";
const config :Workerd.Config = (services = [(name = "main", worker = (modules = [(name = "worker.js", esModule = embed "worker.js")], compatibilityDate = "2025-05-05"))]);
`,
  );
  await run([workerd, "test", "worker.capnp"]);

  // The types, as a project with strict settings sees them.
  await Bun.write(
    path.join(folder, "types.ts"),
    `import { templates } from "wordbrace";
import type { Problem, Template } from "wordbrace";
import { toModule } from "wordbrace/build";
const engine = templates({ names: { n: "number" }, output: "text", locale: "en-US", timeZone: "UTC" });
const template: Template<{ readonly n: "number" }> = engine.compile("{{n}}");
const result = template.render({ n: 1 });
export const problems: readonly Problem[] = result.ok ? [] : result.problems;
export const code: string = toModule({ template });
// @ts-expect-error a text for a number
template.render({ n: "1" });
`,
  );
  await Bun.write(
    path.join(folder, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: {
        strict: true,
        noEmit: true,
        module: "nodenext",
        target: "es2024",
        types: [],
        skipLibCheck: false,
      },
      files: ["types.ts"],
    }),
  );
  await run([path.join(root, "node_modules/.bin/tsc"), "-p", "tsconfig.json"]);
  console.log(`The package works, with ${files.length} files.`);
} finally {
  await rm(folder, { recursive: true, force: true });
}
