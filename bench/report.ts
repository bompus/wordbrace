// Writes docs/benchmarks.md from results/latest.json: `bun report.ts`. With --check it only says whether the
// document is up to date.
import path from "node:path";
import { CASES } from "./cases.ts";
import { ENGINES } from "./engines.ts";
import type { Results } from "./run.ts";

const here = import.meta.dir;
const file = path.join(here, "../docs/benchmarks.md");
const results = (await Bun.file(path.join(here, "results/latest.json")).json()) as Results;

const TITLES: Readonly<Record<string, string>> = {
  title: "Title",
  link: "Link",
  condition: "E-mail with a condition",
  list10: "E-mail with 10 items",
  list1000: "E-mail with 1,000 items",
};
const GROUPS = { stored: "no", generated: "yes" } as const;

/** Renders per second in each run, the lowest first, or why there are none. */
type Runs = readonly number[] | string;
type Table = Readonly<Record<string, Readonly<Record<string, Runs>>>>;

const middle = (runs: readonly number[]): number => runs[Math.floor(runs.length / 2)] ?? Number.NaN;

const ascending = (runs: readonly number[]): readonly number[] =>
  runs.toSorted((one, other) => one - other);

function tableOf(read: (run: number, row: string, engine: string) => number | string): Table {
  return Object.fromEntries(
    CASES.flatMap((name) =>
      ["repeated", "first"].map((mode) => {
        const row = `${name} ${mode}`;
        const cells = ENGINES.map(({ name: engine }): [string, Runs] => {
          const runs = [0, 1, 2].map((run) => read(run, row, engine));
          const problem = runs.find((run) => typeof run === "string");
          return [engine, problem ?? ascending(runs.filter((run) => typeof run === "number"))];
        });
        return [row, Object.fromEntries(cells)];
      }),
    ),
  );
}

const fromSpeeds = (speeds: Results["bunSpeed"]): Table =>
  tableOf((run, row, engine) => {
    const cell = speeds[run]?.[row]?.[engine] ?? "not run";
    return typeof cell === "string" ? cell : cell.fast;
  });

const inWorkerd = tableOf((run, row, engine) => {
  const cells = results.workerd[run]?.[row];
  const time = cells?.[engine] ?? "not run";
  const none = cells?.["none"];
  if (typeof time === "string" || typeof none !== "number") {
    return String(time);
  }
  return ((row.startsWith("list1000") ? 20 : 1000) / Math.max(time - none, 0.001)) * 1000;
});

/** A number that people can read, without digits that the measurement does not have. */
function show(runs: Runs | undefined): string {
  if (runs === undefined || typeof runs === "string") {
    return runs?.startsWith("does not run") ? "does not run" : "not supported";
  }
  const value = middle(runs);
  const step = 10 ** Math.max(0, Math.floor(Math.log10(value)) - 2);
  return (Math.round(value / step) * step).toLocaleString("en-US");
}

const line = (cells: readonly string[]): string => `| ${cells.join(" | ")} |`;

/** Wordbrace first, then the others by the first column. */
function speedTable(table: Table, mode: "repeated" | "first", escapes: boolean): string {
  const first = table[`${CASES[0]} ${mode}`] ?? {};
  const rank = (engine: string): number => {
    const runs = first[engine];
    return runs === undefined || typeof runs === "string" ? 0 : middle(runs);
  };
  const others = ENGINES.filter(
    (one) => !one.name.startsWith("Wordbrace") && one.escapes === escapes,
  ).toSorted((one, other) => rank(other.name) - rank(one.name));
  const wordbrace = ENGINES.filter((one) => one.name === "Wordbrace");
  const rows = [...wordbrace, ...others].map((engine) =>
    line([
      engine.name === "Wordbrace" ? "**Wordbrace**" : engine.name,
      GROUPS[engine.group],
      ...CASES.map((name) => show(table[`${name} ${mode}`]?.[engine.name])),
    ]),
  );
  return [
    line(["Engine", "Generates code", ...CASES.map((name) => `${TITLES[name]} ↑`)]),
    line(["---", "---", ...CASES.map(() => "---:")]),
    ...rows,
  ].join("\n");
}

type Verdict = "faster" | "slower" | "no clear difference";

/** The rule of docs/benchmark-rules.md. */
function verdict(row: Readonly<Record<string, Runs>>, engine: string): Verdict | undefined {
  const [mine, again, theirs] = [row["Wordbrace"], row["Wordbrace again"], row[engine]];
  if (!Array.isArray(mine) || !Array.isArray(again) || !Array.isArray(theirs)) {
    return undefined;
  }
  const noise = Math.max(0.05, Math.abs(middle(mine) / middle(again) - 1));
  const gap = middle(mine) / middle(theirs);
  if (Math.min(...mine) > Math.max(...theirs) && gap > 1 + noise) {
    return "faster";
  }
  return Math.max(...mine) < Math.min(...theirs) && 1 / gap > 1 + noise
    ? "slower"
    : "no clear difference";
}

function verdicts(table: Table, mode: "repeated" | "first"): string {
  const rows = ENGINES.filter((one) => !one.name.startsWith("Wordbrace") && one.escapes)
    .toSorted((one, other) => one.name.localeCompare(other.name))
    .flatMap((engine) => {
      const cells = CASES.map((name) => {
        const row = table[`${name} ${mode}`] ?? {};
        const result = verdict(row, engine.name);
        const [mine, theirs] = [row["Wordbrace"], row[engine.name]];
        if (result === undefined || typeof mine === "string" || typeof theirs === "string") {
          return "does not run";
        }
        const ratio = middle(mine ?? []) / middle(theirs ?? []);
        if (result === "no clear difference") {
          return result;
        }
        return result === "faster"
          ? `${ratio.toFixed(1)} times as fast`
          : `slower: ${ratio.toFixed(2)} times`;
      });
      return cells.every((cell) => cell === "does not run") ? [] : [line([engine.name, ...cells])];
    });
  return [
    line(["Wordbrace against", ...CASES.map((name) => TITLES[name] ?? name)]),
    line(["---", ...CASES.map(() => "---")]),
    ...rows,
  ].join("\n");
}

function speedSection(title: string, table: Table): string {
  return `## ${title}

### Repeated use

${speedTable(table, "repeated", true)}

${verdicts(table, "repeated")}

### First use

${speedTable(table, "first", true)}

${verdicts(table, "first")}

### Engines that do not escape HTML

They do less work for the same template, so they are not compared with the others. Repeated use:

${speedTable(table, "repeated", false)
  .split("\n")
  .filter((row) => !row.startsWith("| **Wordbrace**"))
  .join("\n")}
`;
}

const mb = (bytes: number): string => (bytes / 1_000_000).toFixed(1);
const kb = (bytes: number): string => (bytes / 1000).toFixed(1);

function memoryTable(): string {
  const of = (runs: Results["peak"], name: string): number =>
    middle(ascending(runs.map((run) => run[name] ?? Number.NaN)));
  const names = Object.keys(results.peak[0] ?? {}).filter((name) => name !== "none");
  const supports = (name: string): boolean =>
    ENGINES.find((one) => one.name === name)?.templates.list1000 !== undefined;
  const others = names
    .filter((name) => name !== "Wordbrace" && supports(name))
    .toSorted((one, other) => of(results.peak, one) - of(results.peak, other));
  return [
    line(["Engine", "Peak memory, MB ↓", "1,000 different templates, MB ↓"]),
    line(["---", "---:", "---:"]),
    ...["Wordbrace", ...others].map((name) =>
      line([
        name === "Wordbrace" ? "**Wordbrace**" : name,
        mb(of(results.peak, name)),
        mb(of(results.heap, name)),
      ]),
    ),
    line(["_No rendering_", mb(of(results.peak, "none")), ""]),
  ].join("\n");
}

function sizeTable(): string {
  const { Wordbrace: mine, ...rest } = results.size;
  const others = Object.entries(rest).toSorted(([, one], [, other]) => one.gzip - other.gzip);
  return [
    line(["Engine", "Minified and gzip, kB ↓", "Minified, kB ↓"]),
    line(["---", "---:", "---:"]),
    line(["**Wordbrace**", kb(mine.gzip), kb(mine.min)]),
    ...others.map(([name, one]) => line([name, kb(one.gzip), kb(one.min)])),
  ].join("\n");
}

function startTable(): string {
  const rows = Object.entries(results.start).filter(([name]) => name !== "none");
  const mine = rows.filter(([name]) => name === "Wordbrace");
  const others = rows
    .filter(([name]) => name !== "Wordbrace")
    .toSorted(([, one], [, other]) => one.median - other.median);
  const none = results.start["none"];
  return [
    line(["Engine", "Median, ms ↓", "Fastest to slowest, ms"]),
    line(["---", "---:", "---"]),
    ...[...mine, ...others].map(([name, one]) =>
      line([
        name === "Wordbrace" ? "**Wordbrace**" : name,
        one.median.toFixed(2),
        `${one.min.toFixed(2)} to ${one.max.toFixed(2)}`,
      ]),
    ),
    line(["_No engine_", none?.median.toFixed(2) ?? "", ""]),
  ].join("\n");
}

const versions = Object.entries(results.versions)
  .map(([name, version]) => `${name} ${version}`)
  .join(", ");

const document = `# Benchmarks

Written by \`bench/report.ts\` from \`bench/results/latest.json\`; do not change it by hand.
[The rules](benchmark-rules.md) say what is measured and what counts as faster.

Measured on ${results.date} with Bun ${results.bun} on ${results.cpu}. Versions: ${versions}.

Speeds are renders per second, one at a time, and the middle of 3 runs. A higher number is better. Wordbrace comes
first; the others are in the order of the first column. An engine that generates code cannot run a stored template
where that is forbidden, such as in Cloudflare Workers, and shows "does not run" there. Wordbrace has its limits
on, and at first use it also checks every name; the others do not check names.

${speedSection("In Bun", fromSpeeds(results.bunSpeed))}
${speedSection("In a compiled program", fromSpeeds(results.compiledSpeed))}
The program was made with \`bun build --compile --aot\`, and may not make code from text.

${speedSection("In a Worker", inWorkerd)}
Measured with \`workerd\` on this computer. One request renders a template 1,000 times, or 20 times for 1,000 items; the
time of an empty request is subtracted.

## Memory

Peak memory is that of a Bun process that renders the e-mail with 1,000 items 2,000 times. The other column is the
memory that stays in use for 1,000 different templates that were read and used once.

${memoryTable()}

## Start

A new Bun process that loads the engine and renders one title. In the order of the median.

${startTable()}

## Size

Everything that the package exports, built by \`bun build\` for a browser. In the order of the first column.

${sizeTable()}

## Repeat it

\`\`\`sh
cd bench
bun install --frozen-lockfile
bun run.ts
bun report.ts
\`\`\`

It needs \`oha\` and \`hyperfine\`, and takes about 4 minutes.
`;

if (process.argv.includes("--check")) {
  // The formatter changes only spaces, so they do not count.
  const bare = (text: string): string => text.replaceAll(/[\s-]+/g, "");
  const isSame = bare(await Bun.file(file).text()) === bare(document);
  if (!isSame) {
    console.error("docs/benchmarks.md is not up to date: run `bun report.ts` in bench/.");
    process.exit(1);
  }
} else {
  await Bun.write(file, document);
}
