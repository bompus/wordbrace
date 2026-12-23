// Runs everything in docs/benchmark-rules.md and writes results/latest.json: `bun run.ts`.
// It needs oha and hyperfine on the PATH.
import { cpus } from "node:os";
import path from "node:path";
import { CASES } from "./cases.ts";
import { ENGINES } from "./engines.ts";
import type { Speeds } from "./speed.ts";

const here = import.meta.dir;
const dist = path.join(here, "dist");
const RUNS = 3;
const REQUESTS = 40;
const URL_OF_WORKER = "http://127.0.0.1:18790/";
const DISTINCT = ENGINES.filter((one) => one.name !== "Wordbrace again").map((one) => one.name);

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

async function repeat<T>(what: string, one: () => Promise<T>): Promise<T[]> {
  const results: T[] = [];
  for (let turn = 1; turn <= RUNS; turn++) {
    say(`${what}, run ${turn} of ${RUNS}`);
    results.push(await one());
  }
  return results;
}

const parseSpeeds = (text: string): Speeds => JSON.parse(text) as Speeds;

/** Milliseconds for one request, the median, from oha. */
async function request(query: Record<string, string>): Promise<number | string> {
  const url = `${URL_OF_WORKER}?${new URLSearchParams(query).toString()}`;
  const answer = await fetch(url);
  const text = await answer.text();
  if (text !== "ok") {
    return text;
  }
  const args = ["-n", String(REQUESTS), "-c", "1", "--no-tui", "--output-format", "json", url];
  const report = JSON.parse(await run(["oha", ...args])) as {
    readonly latencyPercentiles: { readonly p50: number };
    readonly statusCodeDistribution: Readonly<Record<string, number>>;
  };
  if (report.statusCodeDistribution["200"] !== REQUESTS) {
    throw new Error(`${url}: not every request was answered`);
  }
  return report.latencyPercentiles.p50 * 1000;
}

async function worker(): Promise<Record<string, Record<string, number | string>>> {
  const server = Bun.spawn(["node_modules/.bin/workerd", "serve", "worker.capnp"], {
    cwd: here,
    stdout: "ignore",
    stderr: "ignore",
  });
  try {
    for (let wait = 0; wait < 100; wait++) {
      const isUp = await fetch(URL_OF_WORKER).then(
        () => true,
        () => false,
      );
      if (isUp) {
        break;
      }
      await Bun.sleep(50);
    }
    const results: Record<string, Record<string, number | string>> = {};
    const none = await request({ engine: "none" });
    for (const name of CASES) {
      for (const mode of ["repeated", "first"]) {
        // A long list takes long enough in fewer turns.
        const turns = name === "list1000" ? "20" : "1000";
        const row: Record<string, number | string> = { none };
        for (const { name: engine } of ENGINES) {
          row[engine] = await request({ engine, case: name, mode, turns });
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

async function memory(what: "peak" | "heap"): Promise<Record<string, number>> {
  const row: Record<string, number> = {};
  for (const name of ["none", ...DISTINCT]) {
    row[name] = Number(await run([process.execPath, "memory.ts", name, what]));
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
  const engines = [
    "none",
    "Wordbrace",
    "LiquidJS",
    "Mustache",
    "Handlebars",
    "Eta",
    "Tempura",
    "Goatee",
  ];
  const file = path.join(dist, "start.json");
  const commands = engines.map((name) => `${process.execPath} start.ts ${name}`);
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
      const median = times[Math.floor(times.length / 2)] ?? Number.NaN;
      return [engines[index] ?? "", { median, min, max }];
    }),
  );
}

const versions = (await Bun.file(path.join(here, "package.json")).json()) as {
  readonly dependencies: Readonly<Record<string, string>>;
};

say("building");
await run([
  process.execPath,
  "build",
  "worker.ts",
  "--target=browser",
  "--format=esm",
  "--outdir=dist",
]);
const binary = path.join(dist, "speed");
const strict = "--disallow-code-generation-from-strings=strict";
await run([
  process.execPath,
  "build",
  "--compile",
  "--aot",
  strict,
  "speed.ts",
  "--outfile",
  binary,
]);

say("size and start");
const sizes = {
  Wordbrace: await size("wordbrace", path.join(here, "../src/index.ts")),
  "@huggingface/jinja": await size("@huggingface/jinja"),
  Eta: await size("eta"),
  Goatee: await size("goatee"),
  Handlebars: await size("handlebars"),
  LiquidJS: await size("liquidjs"),
  micromustache: await size("micromustache"),
  "model-language": await size("model-language"),
  Mustache: await size("mustache"),
  Tempura: await size("tempura"),
};
const starts = await start();
if (process.argv.includes("--quick")) {
  console.log({ sizes, starts });
  process.exit(0);
}

const results = {
  date: new Date().toISOString().slice(0, 10),
  bun: Bun.version,
  cpu: cpus()[0]?.model ?? "",
  source: (await run(["git", "rev-parse", "HEAD:src"])).trim(),
  isClean: (await run(["git", "status", "--porcelain", "../src"])).trim() === "",
  versions: versions.dependencies,
  bunSpeed: await repeat("Bun", async () => parseSpeeds(await run([process.execPath, "speed.ts"]))),
  compiledSpeed: await repeat("compiled program", async () => parseSpeeds(await run([binary]))),
  workerd: await repeat("workerd", worker),
  peak: await repeat("peak memory", () => memory("peak")),
  heap: await repeat("memory of 1,000 templates", () => memory("heap")),
  start: starts,
  size: sizes,
};
export type Results = typeof results;
await Bun.write(path.join(here, "results/latest.json"), `${JSON.stringify(results, null, 1)}\n`);
say("done");
