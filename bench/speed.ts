// One run of one process: every engine takes turns, in short blocks. Prints one JSON line.
import { Bench } from "tinybench";
import type { CaseName } from "./cases.ts";
import { CASES, DATA, expected } from "./cases.ts";
import type { Engine } from "./engines.ts";
import { ENGINES } from "./engines.ts";

export type Mode = "first" | "repeated";
/** Renders per second: the fastest tenth of the blocks, and the median. */
export type Speeds = Record<string, Record<string, { fast: number; median: number } | string>>;

const PASSES = 60;
const BLOCK_MS = 2;
let used = 0;

/** What one operation of an engine does, or why it cannot. */
function operation(engine: Engine, name: CaseName, mode: Mode): (() => string) | string {
  const source = engine.templates[name];
  if (source === undefined) {
    return "not supported";
  }
  const data = DATA[name];
  try {
    const render = engine.read(source, name);
    const run = mode === "first" ? () => engine.read(source, name)(data) : () => render(data);
    const text = run();
    if (text !== expected(name, engine.escapes)) {
      return `wrong text: ${text.slice(0, 200)}`;
    }
    return run;
  } catch (error) {
    return `does not run: ${error instanceof Error ? error.message : String(error)}`;
  }
}

/** Reads a character of the result, so that a text that is still in pieces is put together. */
const use = (text: string): void => {
  used += text.charCodeAt(text.length >> 1);
};

async function compare(name: CaseName, mode: Mode): Promise<Speeds[string]> {
  const result: Speeds[string] = {};
  const arms: { name: string; bench: Bench; count: number; times: number[] }[] = [];
  for (const engine of ENGINES) {
    const run = operation(engine, name, mode);
    if (typeof run === "string") {
      result[engine.name] = run;
      continue;
    }
    // How many operations take about BLOCK_MS.
    const trial = new Bench({ time: 60, warmup: true, warmupTime: 60 });
    trial.add(engine.name, () => use(run()), { async: false });
    await trial.run();
    const latency = trial.tasks[0]?.result;
    if (latency === undefined || !("latency" in latency)) {
      throw new Error(`${engine.name} has no result for ${name}`);
    }
    const count = Math.max(1, Math.round(BLOCK_MS / latency.latency.mean));
    const bench = new Bench({ time: 0, iterations: 1, warmup: false });
    const block = (): void => {
      for (let turn = 0; turn < count; turn++) {
        use(run());
      }
    };
    bench.add(engine.name, block, { async: false });
    arms.push({ name: engine.name, bench, count, times: [] });
  }
  for (let pass = 0; pass < PASSES; pass++) {
    const first = pass % arms.length;
    const order = [...arms.slice(first), ...arms.slice(0, first)];
    for (const arm of pass % 2 === 0 ? order : order.toReversed()) {
      arm.bench.reset();
      await arm.bench.run();
      const block = arm.bench.tasks[0]?.result;
      const time = block !== undefined && "latency" in block ? block.latency.mean : 0;
      if (time <= 0) {
        throw new Error(`a block of ${arm.name} took no time`);
      }
      arm.times.push(time / arm.count);
    }
  }
  for (const { name: engine, times } of arms) {
    times.sort((one, other) => one - other);
    const perSecond = (at: number): number => Math.round(1000 / (times[at] ?? Number.NaN));
    result[engine] = {
      fast: perSecond(Math.ceil(times.length / 10) - 1),
      median: perSecond(Math.floor(times.length / 2)),
    };
  }
  return result;
}

const speeds: Speeds = {};
for (const name of CASES) {
  for (const mode of ["repeated", "first"] as const) {
    speeds[`${name} ${mode}`] = await compare(name, mode);
  }
}
if (used === 0) {
  throw new Error("nothing was rendered");
}
process.stdout.write(`${JSON.stringify(speeds)}\n`);
