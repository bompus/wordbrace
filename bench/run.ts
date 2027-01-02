// Runs everything in docs/benchmark-rules.md and writes results/latest.json: `bun run.ts`.
// It needs oha and hyperfine on the PATH.
import { cpus } from "node:os";
import path from "node:path";
// The path of the program itself. The one in node_modules/.bin starts it as a child, which stays when it is stopped.
import workerd from "workerd";
import { wordbrace } from "../src/build.ts";
import { CASES } from "./cases.ts";
import { checkLinks, ENGINES } from "./engines.ts";
import type { Speeds } from "./speed.ts";
import { middle } from "./turns.ts";
import { fromSpeeds, fromTimes, isOpen, overlaps, turnsOf } from "./verdict.ts";

const here = import.meta.dir;
const dist = path.join(here, "dist");
const RUNS = 3;
const REQUESTS = 40;
const URL_OF_WORKER = "http://127.0.0.1:18790/";
const DISTINCT = ENGINES.filter(
  (one) => one.group !== "built" && one.group !== "reference" && one.name !== "Wordbrace again",
).map((one) => one.name);

/** Runs a command and gives what it printed. Fails with its error output when it fails. */
async function run(command: readonly string[]): Promise<string> {
  const child = Bun.spawn([...command], { cwd: here, stdout: "pipe", stderr: "pipe" });
  const [out, error] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
  ]);
  if ((await child.exited) !== 0) {
    throw new Error(`${command.join(" ")} failed:\n${error}`);
  }
  return out;
}

const say = (text: string): void => {
  console.error(`${new Date().toTimeString().slice(0, 8)} ${text}`);
};

/** Runs something 3 times, and 2 times more when that leaves a question open. */
async function repeat<T>(
  what: string,
  one: () => Promise<T>,
  isStillOpen: (results: readonly T[]) => boolean = () => false,
): Promise<T[]> {
  const results: T[] = [];
  for (
    let turn = 1;
    turn <= RUNS || (turn <= RUNS + 2 && (turn > RUNS + 1 || isStillOpen(results)));
    turn++
  ) {
    say(`${what}, run ${turn}`);
    results.push(await one());
  }
  return results;
}

const parseSpeeds = (text: string): Speeds => JSON.parse(text) as Speeds;

type Query = Readonly<Record<string, string>>;
const urlOf = (query: Query): string => `${URL_OF_WORKER}?${new URLSearchParams(query).toString()}`;

/** Milliseconds for one request, the median, from oha. */
async function timeOf(query: Query): Promise<number> {
  const args = ["-n", String(REQUESTS), "-c", "1", "--no-tui", "--output-format", "json"];
  const report = JSON.parse(await run(["oha", ...args, urlOf(query)])) as {
    readonly latencyPercentiles: { readonly p50: number };
    readonly statusCodeDistribution: Readonly<Record<string, number>>;
  };
  if (report.statusCodeDistribution["200"] !== REQUESTS) {
    throw new Error(`${urlOf(query)}: not every request was answered`);
  }
  return report.latencyPercentiles.p50 * 1000;
}

const isUp = (): Promise<boolean> =>
  fetch(urlOf({ what: "none" })).then(
    () => true,
    () => false,
  );

async function worker(): Promise<Record<string, Record<string, number | string>>> {
  if (await isUp()) {
    throw new Error(`${URL_OF_WORKER} answers already: another server would be measured`);
  }
  const server = Bun.spawn([workerd, "serve", "worker.capnp"], {
    cwd: here,
    stdout: "ignore",
    stderr: "ignore",
  });
  try {
    for (let wait = 0; wait < 100 && !(await isUp()); wait++) {
      await Bun.sleep(50);
    }
    const results: Record<string, Record<string, number | string>> = {};
    // The first requests are slow, so they are not measured.
    await timeOf({ what: "none" });
    for (const name of CASES) {
      for (const mode of ["repeated", "first"]) {
        const none = await timeOf({ what: "none" });
        const row: Record<string, number | string> = { none };
        for (const { name: engine, group } of ENGINES) {
          if (group === "reference") {
            // Too fast to be seen beside the time of a request.
            row[engine] = "not measured";
            continue;
          }
          const query = { engine, case: name, mode };
          const answer = await fetch(urlOf({ ...query, what: "prepare" }));
          const text = await answer.text();
          if (answer.status === 501) {
            row[engine] = text;
            continue;
          }
          if (!answer.ok) {
            throw new Error(`${engine}, ${name}: ${text}`);
          }
          const time = await timeOf({ ...query, what: "render", turns: String(turnsOf(name)) });
          if (time < none * 1.5) {
            throw new Error(`${engine}, ${name} ${mode}: as fast as a request that does nothing`);
          }
          row[engine] = time;
        }
        results[`${name} ${mode}`] = row;
      }
    }
    return results;
  } finally {
    server.kill();
    await server.exited;
  }
}

async function memory(what: "peak" | "heap"): Promise<Record<string, number | string>> {
  const row: Record<string, number | string> = {};
  for (const name of ["none", ...DISTINCT]) {
    const printed = (await run([process.execPath, "memory.ts", name, what])).trim();
    row[name] = printed === "not supported" ? printed : Number(printed);
  }
  return row;
}

async function size(
  packageName: string,
  from = packageName,
): Promise<{ min: number; gzip: number }> {
  const entry = path.join(dist, "size.ts");
  await Bun.write(entry, `import * as all from ${JSON.stringify(from)}; globalThis.all = all;`);
  const built = await Bun.build({ entrypoints: [entry], minify: true, target: "browser" });
  const code = new Uint8Array((await built.outputs[0]?.arrayBuffer()) ?? []);
  if (code.length === 0) {
    throw new Error(`${packageName} was not built`);
  }
  return { min: code.length, gzip: Bun.gzipSync(code, { level: 9 }).length };
}

async function start(): Promise<Record<string, { median: number; min: number; max: number }>> {
  const engines = ["none", ...DISTINCT, "Wordbrace, built"];
  // Hyperfine divides a command as a shell does.
  const command = (...words: readonly string[]): string =>
    words.map((word) => `'${word.replaceAll("'", String.raw`'\''`)}'`).join(" ");
  const file = path.join(dist, "start.json");
  const commands = [
    command(process.execPath, startNothing),
    ...DISTINCT.map((name) => command(process.execPath, startRead, name)),
    command(process.execPath, startBuilt),
  ];
  await run([
    "hyperfine",
    "-N",
    "--warmup",
    "5",
    "--runs",
    "40",
    "--export-json",
    file,
    ...commands,
  ]);
  // The format of hyperfine 2.
  const { results } = (await Bun.file(file).json()) as {
    readonly results: readonly {
      readonly measurements: readonly { readonly time_wall_clock: { readonly value: number } }[];
    }[];
  };
  return Object.fromEntries(
    results.map(({ measurements }, index) => {
      const times = measurements
        .map((one) => one.time_wall_clock.value * 1000)
        .toSorted((one, other) => one - other);
      const [min = Number.NaN] = times;
      const max = times.at(-1) ?? Number.NaN;
      return [engines[index] ?? "", { median: middle(times), min, max }];
    }),
  );
}

const versions = (await Bun.file(path.join(here, "package.json")).json()) as {
  readonly dependencies: Readonly<Record<string, string>>;
};

await checkLinks();
say("building");
/** Bundles a file with functions in place of the templates in templates.ts. */
async function bundle(file: string, target: "bun" | "browser", splitting = false): Promise<string> {
  const plugins = ["templates.ts", "start-templates.ts"].map((one) =>
    wordbrace(path.join(here, one), { runtime: "../src/runtime.ts" }),
  );
  const entrypoints = [path.join(here, file)];
  const options = { entrypoints, target, format: "esm", outdir: dist, plugins, splitting } as const;
  const built = await Bun.build(options);
  // The pieces can come before the program.
  const program = built.outputs.find((one) => one.kind === "entry-point");
  if (program === undefined) {
    throw new Error(`${file} was not built`);
  }
  return program.path;
}
await bundle("worker.ts", "browser");
const speed = await bundle("speed.ts", "bun");
// In pieces, so that a process loads only its engine.
const startRead = await bundle("start.ts", "bun", true);
const startNothing = path.join(dist, "nothing.js");
await Bun.write(startNothing, "");
const startBuilt = await bundle("start-built.ts", "bun", true);
const binary = path.join(dist, "speed");
const strict = "--disallow-code-generation-from-strings=strict";
await run([process.execPath, "build", "--compile", "--aot", strict, speed, "--outfile", binary]);

say("size and start");
const sizes = {
  Wordbrace: await size("wordbrace", path.join(here, "../src/index.ts")),
  "Wordbrace, built": await size("wordbrace/runtime", path.join(here, "../src/runtime.ts")),
  "@huggingface/jinja": await size("@huggingface/jinja"),
  EJS: await size("ejs"),
  Eta: await size("eta"),
  Goatee: await size("goatee"),
  Handlebars: await size("handlebars"),
  "Handlebars, built": await size("handlebars/runtime"),
  LiquidJS: await size("liquidjs"),
  micromustache: await size("micromustache"),
  "model-language": await size("model-language"),
  Mustache: await size("mustache"),
  Nunjucks: await size("nunjucks"),
  Pug: await size("pug"),
  Tempura: await size("tempura"),
};
const starts = await start();
if (process.argv.includes("--quick")) {
  const once = await worker();
  console.log({ sizes, starts, repeated: once["title repeated"], first: once["title first"] });
  process.exit(0);
}

const results = {
  date: new Date().toISOString().slice(0, 10),
  bun: Bun.version,
  cpu: cpus()[0]?.model ?? "",
  source: (await run(["git", "rev-parse", "HEAD:src"])).trim(),
  isClean: (await run(["git", "status", "--porcelain", "../src"])).trim() === "",
  versions: versions.dependencies,
  bunSpeed: await repeat(
    "Bun",
    async () => parseSpeeds(await run([process.execPath, speed])),
    (speeds) => isOpen(fromSpeeds(speeds)),
  ),
  compiledSpeed: await repeat(
    "compiled program",
    async () => parseSpeeds(await run([binary])),
    (speeds) => isOpen(fromSpeeds(speeds)),
  ),
  workerd: await repeat("workerd", worker, (times) => isOpen(fromTimes(times))),
  peak: await repeat("peak memory", () => memory("peak"), overlaps),
  heap: await repeat("memory of 1,000 templates", () => memory("heap"), overlaps),
  start: starts,
  size: sizes,
};
export type Results = typeof results;
await Bun.write(path.join(here, "results/latest.json"), `${JSON.stringify(results, null, 1)}\n`);
say("done");
