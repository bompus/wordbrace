// Times functions against each other in one process: they take turns in short blocks.
import { Bench } from "tinybench";

/** Runs per second: the fastest tenth of the blocks, and the median. */
export interface Speed {
  readonly fast: number;
  readonly median: number;
}

const BLOCK_MS = 2;
let used = 0;

/** Reads a character of the result, so that a text that is still in pieces is put together. */
const use = (text: string): void => {
  used += text.charCodeAt(text.length >> 1);
};

/** The median. */
export function middle(all: readonly number[]): number {
  const sorted = all.toSorted((one, other) => one - other);
  const half = sorted.length / 2;
  const [low, high] = [sorted[Math.ceil(half) - 1], sorted[Math.floor(half)]];
  return ((low ?? Number.NaN) + (high ?? Number.NaN)) / 2;
}

/**
 * The speed of each function, from `passes` blocks after `warm` milliseconds to warm up and as many to size a block.
 * What has a reason in place of a function keeps it.
 */
export async function compare(
  all: Readonly<Record<string, (() => string) | string>>,
  { passes = 60, warm = 60 } = {},
): Promise<Record<string, Speed | string>> {
  const result: Record<string, Speed | string> = {};
  const arms: { name: string; bench: Bench; count: number; times: number[] }[] = [];
  for (const [name, run] of Object.entries(all)) {
    if (typeof run === "string") {
      result[name] = run;
      continue;
    }
    // How many operations take about BLOCK_MS.
    const trial = new Bench({ time: warm, warmup: true, warmupTime: warm });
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
  for (let pass = 0; pass < passes; pass++) {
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
  if (used === 0) {
    throw new Error("nothing was rendered");
  }
  return result;
}
