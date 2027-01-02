// The figures of metrics.json, which compares a version with the one before it: `bun bench/metric.ts <copy of a
// version> <what> [bun|node]`. The version is built before. Prints one JSON object. It needs oha and hyperfine.
import { existsSync, readFileSync } from "node:fs";
import { mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";
import workerd from "workerd";
import type { toModule as ToModule } from "../src/build.ts";
import type { templates as Templates } from "../src/index.ts";
import { CASES, EXPECTED, names, textOf, valuesWith } from "../scripts/count-cases.ts";
import { middle } from "./turns.ts";

const [version = "", what = "", runtime = "bun"] = process.argv.slice(2);
const dist = path.resolve(version, "dist");
const work = path.join(dist, `metric-${process.pid}`);
const { text, output } = CASES.designed;
const options = { names, output, locale: "en-US", timeZone: "UTC" } as const;

// On a processor with fast and slow cores, the place of a process would decide its time.
const FAST = "/sys/devices/cpu_core/cpus";
const pin = existsSync(FAST) ? ["taskset", "-c", readFileSync(FAST, "utf8").trim()] : [];

async function run(...command: readonly string[]): Promise<string> {
  const child = Bun.spawn([...pin, ...command], { cwd: work, stdout: "pipe", stderr: "pipe" });
  const [out, error] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
  ]);
  if ((await child.exited) !== 0) {
    throw new Error(`${command.join(" ")} failed:\n${error}`);
  }
  return out;
}

const program = (): string => (runtime === "node" ? "node" : process.execPath);
const label = runtime === "node" ? "Node" : "Bun";
type Row = Readonly<Record<string, number>>;
const inChild = async (): Promise<Row> =>
  JSON.parse(await run(program(), path.join(import.meta.dir, "metric-case.ts"), dist, what)) as Row;

/** The middle of some processes. Each one compiles the same code a little differently, in Bun more than in Node. */
async function middleOf(times: number, one: () => Promise<Row>): Promise<Row> {
  const rows: Row[] = [];
  for (let turn = 0; turn < times; turn++) {
    rows.push(await one());
  }
  return Object.fromEntries(
    Object.keys(rows[0] ?? {}).map((name) => [
      name,
      middle(rows.map((row) => row[name] ?? Number.NaN)),
    ]),
  );
}

const write = async (name: string, code: string): Promise<string> => {
  const file = path.join(work, name);
  await Bun.write(file, code);
  return file;
};

/** A template that is read, and one that is built, as modules that export `template`. */
async function modules(): Promise<{ readonly read: string; readonly built: string }> {
  const { templates }: { templates: typeof Templates } = await import(path.join(dist, "index.js"));
  const { toModule }: { toModule: typeof ToModule } = await import(path.join(dist, "build.js"));
  const template = templates(options).compile(text);
  if (textOf(template.render(valuesWith(0))) !== EXPECTED.designed) {
    throw new Error("the e-mail is not right");
  }
  const settings = JSON.stringify(options);
  return {
    read: await write(
      "read.mjs",
      `import { templates } from "../index.js";\nexport const engine = templates(${settings});\nexport const template = engine.compile(${JSON.stringify(text)});\n`,
    ),
    built: await write("built.mjs", toModule({ template }, { runtime: "../runtime.js" })),
  };
}

async function bundle(entry: string): Promise<Uint8Array<ArrayBuffer>> {
  const built = await Bun.build({ entrypoints: [entry], minify: true, target: "browser" });
  const code = await built.outputs[0]?.arrayBuffer();
  if (code === undefined || code.byteLength === 0) {
    throw new Error(`${entry} was not built`);
  }
  return new Uint8Array(code);
}

/**
 * The highest memory of a process so far, in MB. The process is plain JavaScript that loads only the package, because
 * a peak never goes down: what else it loads would hide what the package takes. Not maxRSS, which starts at the peak
 * of the process that started this one.
 */
async function peak(): Promise<Row> {
  await modules();
  const values = await write("list.json", JSON.stringify(valuesWith(1000)));
  const entry = await write(
    "peak.mjs",
    `import { readFileSync } from "node:fs";
import { engine, template } from "./read.mjs";
const write = (one, values) => { const result = one.render(values); if (!result.ok) throw new Error("no text"); return result.text.charCodeAt(3); };
const peak = () => Number(/VmHWM:\\s+(\\d+) kB/.exec(readFileSync("/proc/self/status", "utf8"))[1]) / 1024;
write(template, ${JSON.stringify(valuesWith(0))});
const mail = peak();
const values = JSON.parse(readFileSync(${JSON.stringify(values)}, "utf8"));
const list = engine.compile(${JSON.stringify(CASES["1,000 items"].text)});
for (let turn = 0; turn < 2000; turn++) write(list, values);
console.log(JSON.stringify([mail, peak()]));
`,
  );
  const [mail, list] = JSON.parse(await run(program(), entry)) as [number, number];
  return {
    [`peak after one e-mail, ${label}`]: mail,
    [`peak after 1,000 items 2,000 times, ${label}`]: list,
  };
}

/** In kB, and what a browser or a Worker loads also after gzip. */
async function size(): Promise<Record<string, number>> {
  const { built } = await modules();
  const all = (file: string): string =>
    `import * as all from ${JSON.stringify(file)}; globalThis.all = all;`;
  const result: Record<string, number> = {};
  for (const [name, entry] of [
    ["everything", await write("all.ts", all("../index.js"))],
    ["runtime", await write("runtime.ts", all("../runtime.js"))],
    ["one built e-mail", await write("one.ts", all(built))],
  ] as const) {
    const code = await bundle(entry);
    result[`browser bundle, ${name}, minified`] = code.length / 1000;
    result[`browser bundle, ${name}, minified and gzip`] =
      Bun.gzipSync(code, { level: 9 }).length / 1000;
  }
  const files = (await readdir(dist)).filter((one) => /\.(?:js|d\.ts)$/.test(one));
  result["JavaScript and types in the package"] =
    files.reduce((sum, one) => sum + Bun.file(path.join(dist, one)).size, 0) / 1000;
  return result;
}

/** Milliseconds from the start of a new process to its end, with one e-mail rendered. */
async function start(): Promise<Record<string, number>> {
  await modules();
  const values = JSON.stringify(valuesWith(0));
  const entries: Record<string, string> = {};
  for (const [file, name] of [
    ["read", "read"],
    ["built", "built"],
  ] as const) {
    entries[`start with an e-mail that is ${name}, ${label}`] = await write(
      `start-${file}.mjs`,
      `import { template } from "./${file}.mjs";\nif (!template.render(${values}).ok) throw new Error("no text");\n`,
    );
  }
  const report = path.join(work, "start.json");
  const commands = Object.values(entries).map((file) => `'${program()}' '${file}'`);
  const settings = ["-N", "--warmup", "5", "--runs", "60", "--export-json", report];
  await run("hyperfine", ...settings, ...commands);
  // The format of hyperfine 2.
  const { results } = (await Bun.file(report).json()) as {
    readonly results: readonly {
      readonly measurements: readonly { readonly time_wall_clock: { readonly value: number } }[];
    }[];
  };
  return Object.fromEntries(
    Object.keys(entries).map((name, index) => [
      name,
      middle(results[index]?.measurements.map((one) => one.time_wall_clock.value * 1000) ?? []),
    ]),
  );
}

/** E-mails per second in a Cloudflare Worker. A request renders many, so that its own cost does not count. */
async function worker(): Promise<Record<string, number>> {
  const TURNS = { first: 500, built: 5000 };
  const REQUESTS = 60;
  const entry = await write(
    "worker.ts",
    `import { templates } from "../index.js";
import { template } from "./built.mjs";
const engine = templates(${JSON.stringify({ ...options, keep: 0 })});
const text = ${JSON.stringify(text)};
const values = ${JSON.stringify(valuesWith(0))};
const textOf = (result) => { if (!result.ok) throw new Error("no text"); return result.text; };
const modes = { first: () => textOf(engine.compile(text).render(values)), built: () => textOf(template.render(values)) };
export default { fetch(request) {
  const query = new URL(request.url).searchParams;
  const render = modes[query.get("mode")];
  if (!render) return new Response(${JSON.stringify(work)});
  if (!query.has("turns")) return new Response(render());
  let used = 0;
  for (let turn = Number(query.get("turns")); turn > 0; turn--) used += render().charCodeAt(3);
  return new Response(String(used), { status: used > 0 ? 200 : 500 });
} };`,
  );
  await write("worker.js", new TextDecoder().decode(await bundle(entry)));
  // A port that is free now. The Worker then answers with its own folder, so no other server is measured.
  const probe = Bun.serve({ port: 0, hostname: "127.0.0.1", fetch: () => new Response() });
  const address = `127.0.0.1:${probe.port}`;
  await probe.stop(true);
  const config = await write(
    "worker.capnp",
    `using Workerd = import "/workerd/workerd.capnp";
const config :Workerd.Config = (
  services = [(name = "main", worker = (
    modules = [(name = "worker", esModule = embed "worker.js")],
    compatibilityDate = "2026-12-01",
  ))],
  sockets = [(name = "http", address = "${address}", http = (), service = "main")],
);`,
  );
  const server = Bun.spawn([...pin, workerd, "serve", config], {
    stdout: "ignore",
    stderr: "inherit",
  });
  try {
    const answer = (query = ""): Promise<string> =>
      fetch(`http://${address}/${query}`).then(
        (response) => response.text(),
        () => "",
      );
    let found = await answer();
    for (let wait = 0; wait < 100 && found === ""; wait++) {
      await Bun.sleep(50);
      found = await answer();
    }
    if (found !== work) {
      throw new Error(`the Worker did not start on ${address}`);
    }
    const ask = async (mode: keyof typeof TURNS, requests: number): Promise<number> => {
      const url = `http://${address}/?mode=${mode}&turns=${TURNS[mode]}`;
      const settings = ["-n", String(requests), "-c", "1", "--no-tui", "--output-format", "json"];
      const report = JSON.parse(await run("oha", ...settings, url)) as {
        readonly latencyPercentiles: { readonly p50: number };
        readonly statusCodeDistribution: Readonly<Record<string, number>>;
      };
      if (report.statusCodeDistribution["200"] !== requests) {
        throw new Error(`${mode}: not every request was answered`);
      }
      return TURNS[mode] / report.latencyPercentiles.p50;
    };
    const result: Record<string, number> = {};
    for (const [mode, name] of [
      ["first", "first use"],
      ["built", "built"],
    ] as const) {
      if ((await answer(`?mode=${mode}`)) !== EXPECTED.designed) {
        throw new Error(`${mode}: the e-mail is not right`);
      }
      // The first requests are slow, so they are not measured.
      await ask(mode, 20);
      result[`designed, ${name}, Cloudflare Worker`] = await ask(mode, REQUESTS);
    }
    return result;
  } finally {
    server.kill();
    await server.exited;
  }
}

const jobs: Readonly<Record<string, () => Promise<Row>>> = {
  speed: () => middleOf(runtime === "node" ? 5 : 9, inChild),
  peak,
  kept: inChild,
  size,
  start,
  worker: async () => {
    await modules();
    return middleOf(5, worker);
  },
};
const job = jobs[what];
if (job === undefined || !existsSync(path.join(dist, "index.js"))) {
  console.error(
    `usage: bun bench/metric.ts <built copy> ${Object.keys(jobs).join("|")} [bun|node]`,
  );
  process.exit(2);
}
await mkdir(work);
try {
  console.log(JSON.stringify(await job()));
} finally {
  await rm(work, { recursive: true, force: true });
}
