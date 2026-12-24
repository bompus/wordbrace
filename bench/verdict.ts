// What the results say, by the rules of docs/benchmark-rules.md. run.ts uses it to decide if more runs are needed.
import { CASES } from "./cases.ts";
import type { Engine } from "./engines.ts";
import { ENGINES } from "./engines.ts";
import type { Speeds } from "./speed.ts";

/** Renders per second in each run, in the order of the runs, or why there are none. */
export type Runs = readonly number[] | string;
export type Table = Readonly<Record<string, Readonly<Record<string, Runs>>>>;

/** The median. */
export function middle(all: readonly number[]): number {
  const sorted = all.toSorted((one, other) => one - other);
  const half = sorted.length / 2;
  const [low, high] = [sorted[Math.ceil(half) - 1], sorted[Math.floor(half)]];
  return ((low ?? Number.NaN) + (high ?? Number.NaN)) / 2;
}

const RENDERS = CASES.flatMap((name) => [`${name} repeated`, `${name} first`]);

function tableOf(
  rows: readonly string[],
  count: number,
  read: (run: number, row: string, engine: string) => number | string,
): Table {
  return Object.fromEntries(
    rows.map((row) => {
      const cells = ENGINES.map(({ name: engine }): [string, Runs] => {
        const runs = Array.from({ length: count }, (_, run) => read(run, row, engine));
        const problem = runs.find((run) => typeof run === "string");
        return [engine, problem ?? runs.filter((run) => typeof run === "number")];
      });
      return [row, Object.fromEntries(cells)];
    }),
  );
}

/** By the fastest tenth of the blocks, which decides, or by the median. */
export const fromSpeeds = (speeds: readonly Speeds[], by: "fast" | "median" = "fast"): Table =>
  tableOf([...RENDERS, "check", "date", "moment", "again"], speeds.length, (run, row, engine) => {
    const cell = speeds[run]?.[row]?.[engine] ?? "not run";
    return typeof cell === "string" ? cell : cell[by];
  });

/**
 * How often one request renders. The long list writes 100 times as much as the short one. A thousand titles or links take
 * less time than the request.
 */
export const turnsOf = (name: string): number =>
  name.startsWith("list1000") ? 20 : /^(?:title|link)/.test(name) ? 10_000 : 1000;

/** Times of requests, in milliseconds, without the time of an empty one. */
export type Times = Readonly<Record<string, Readonly<Record<string, number | string>>>>;

export const fromTimes = (times: readonly Times[]): Table =>
  tableOf(RENDERS, times.length, (run, row, engine) => {
    const cells = times[run]?.[row];
    const time = cells?.[engine] ?? "not run";
    const none = cells?.["none"];
    if (typeof time === "string" || typeof none !== "number") {
      return String(time);
    }
    return (turnsOf(row) / (time - none)) * 1000;
  });

export type Verdict = "faster" | "slower" | "no clear difference";

/** The rule of docs/benchmark-rules.md, for one engine against another in one test. */
export function verdict(
  row: Readonly<Record<string, Runs>>,
  other: string,
  one = "Wordbrace",
): Verdict | undefined {
  const [mine, theirs, first, again] = [
    row[one],
    row[other],
    row["Wordbrace"],
    row["Wordbrace again"],
  ];
  if (
    !Array.isArray(mine) ||
    !Array.isArray(theirs) ||
    !Array.isArray(first) ||
    !Array.isArray(again)
  ) {
    return undefined;
  }
  // The largest difference between the two names of the same engine, in any run.
  const noise = Math.max(
    ...first.map((speed, run) => {
      const twin = again[run] ?? speed;
      return Math.max(speed / twin, twin / speed) - 1;
    }),
  );
  const isClear = (gain: number): boolean => gain > noise && gain >= 0.05;
  const gap = middle(mine) / middle(theirs);
  if (Math.min(...mine) > Math.max(...theirs) && isClear(gap - 1)) {
    return "faster";
  }
  return Math.max(...mine) < Math.min(...theirs) && isClear(1 / gap - 1)
    ? "slower"
    : "no clear difference";
}

/** Whether the memory of Wordbrace and that of another engine overlap in these runs, so that more are needed. */
export function overlaps(runs: readonly Readonly<Record<string, number | string>>[]): boolean {
  const of = (name: string): number[] =>
    runs.map((run) => run[name]).filter((one) => typeof one === "number");
  const mine = of("Wordbrace");
  return Object.keys(runs[0] ?? {}).some((name) => {
    const theirs = of(name);
    return (
      name !== "Wordbrace" &&
      theirs.length > 0 &&
      Math.max(...mine) >= Math.min(...theirs) &&
      Math.min(...mine) <= Math.max(...theirs)
    );
  });
}

/**
 * Whether an engine does the same work as Wordbrace in a test, such as "link first". Only a title and an e-mail have
 * HTML to escape. At first use, nothing may be kept from the time before.
 */
export const isComparable = (
  { escapes, group, remembers }: Pick<Engine, "escapes" | "group" | "remembers">,
  test: string,
): boolean =>
  group !== "reference" &&
  (escapes || !/^(?:title|condition|list|designed)/.test(test)) &&
  !(remembers && test.endsWith(" first"));

/** Whether any comparison is still open, so that the rules ask for more runs. */
export const isOpen = (table: Table): boolean =>
  Object.entries(table).some(([test, row]) =>
    ENGINES.some(
      (engine) =>
        isComparable(engine, test) &&
        engine.name !== "Wordbrace again" &&
        engine.name !== "Wordbrace" &&
        verdict(row, engine.name) === "no clear difference",
    ),
  );
