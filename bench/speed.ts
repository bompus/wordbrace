// One run of one process: every engine takes turns, in short blocks. Prints one JSON line.
import { Bench } from "tinybench";
import type { CaseName } from "./cases.ts";
import { CASES, DATA } from "./cases.ts";
import { ENGINES, absence, prepare, readerOf } from "./engines.ts";
import { again, checks, dates } from "./extras.ts";
import { middle } from "./verdict.ts";

export type Mode = "first" | "repeated";
/** Renders per second: the fastest tenth of the blocks, and the median. */
export type Speeds = Record<string, Record<string, { fast: number; median: number } | string>>;

const PASSES = 60;
const BLOCK_MS = 2;
let used = 0;

/** Reads a character of the result, so that a text that is still in pieces is put together. */
const use = (text: string): void => {
  used += text.charCodeAt(text.length >> 1);
};

async function compare(
  all: Readonly<Record<string, (() => string) | string>>,
): Promise<Speeds[string]> {
  const result: Speeds[string] = {};
  const arms: { name: string; bench: Bench; count: number; times: number[] }[] = [];
  for (const [name, run] of Object.entries(all)) {
    if (typeof run === "string") {
      result[name] = run;
      continue;
    }
    // How many operations take about BLOCK_MS.
    const trial = new Bench({ time: 60, warmup: true, warmupTime: 60 });
    trial.add(name, () => use(run()), { async: false });
    await trial.run();
    const latency = trial.tasks[0]?.result;
    if (latency === undefined || !("latency" in latency)) {
      throw new Error(`${name} has no result`);
    }
    const count = Math.max(1, Math.round(BLOCK_MS / latency.latency.mean));
    const bench = new Bench({ time: 0, iterations: 1, warmup: false });
    const block = (): void => {
      for (let turn = 0; turn < count; turn++) {
        use(run());
      }
    };
    bench.add(name, block, { async: false });
    arms.push({ name, bench, count, times: [] });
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
    const fast = times[Math.ceil(times.length / 10) - 1] ?? Number.NaN;
    result[engine] = { fast: Math.round(1000 / fast), median: Math.round(1000 / middle(times)) };
  }
  return result;
}

const readers = new Map(
  await Promise.all(ENGINES.map(async (one) => [one, await readerOf(one)] as const)),
);

function armsFor(name: CaseName, mode: Mode): Record<string, (() => string) | string> {
  const arms: Record<string, (() => string) | string> = {};
  for (const [engine, read] of readers) {
    const reason = absence(engine, name, mode);
    const ready = reason ?? prepare(engine, read, name);
    if (typeof ready === "string") {
      arms[engine.name] = ready;
      continue;
    }
    const data = DATA[name];
    const { render, source } = ready;
    arms[engine.name] = mode === "first" ? () => read(source, name)(data) : () => render(data);
  }
  return arms;
}

const speeds: Speeds = {};
for (const name of CASES) {
  for (const mode of ["repeated", "first"] as const) {
    speeds[`${name} ${mode}`] = await compare(armsFor(name, mode));
  }
}
speeds["check"] = await compare(await checks());
speeds["date"] = await compare(await dates("day"));
speeds["moment"] = await compare(await dates("moment"));
speeds["again"] = await compare(await again());
if (used === 0) {
  throw new Error("nothing was rendered");
}
process.stdout.write(`${JSON.stringify(speeds)}\n`);
