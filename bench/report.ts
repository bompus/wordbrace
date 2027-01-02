// Writes docs/benchmarks.md and the chart of the README from results/latest.json: `bun report.ts`. With --check it only
// says whether they are up to date.
import path from "node:path";
import { CASES } from "./cases.ts";
import { ENGINES } from "./engines.ts";
import type { Results } from "./run.ts";
import { renderChart } from "../scripts/make-chart.mjs";
import type { Runs, Table } from "./verdict.ts";
import { middle } from "./turns.ts";
import { fromSpeeds, fromTimes, verdict, isComparable } from "./verdict.ts";

const here = import.meta.dir;
const file = path.join(here, "../docs/benchmarks.md");
const results = (await Bun.file(path.join(here, "results/latest.json")).json()) as Results;

const TITLES: Readonly<Record<string, string>> = {
  title: "Title",
  link: "Link",
  condition: "E-mail with a condition",
  list10: "E-mail with 10 items",
  list1000: "E-mail with 1,000 items",
  designed: "Designed e-mail",
};
const GROUPS = {
  stored: "no",
  generated: "yes",
  built: "in the build",
  reference: "no engine",
} as const;

const inWorkerd = fromTimes(results.workerd);

/** A number that people can read, without digits that the measurement does not have. */
function show(runs: Runs | undefined): string {
  if (runs === undefined || typeof runs === "string") {
    return /^(?:does not run|read in the build)/.exec(runs ?? "")?.[0] ?? "not supported";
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
    (one) =>
      !one.name.startsWith("Wordbrace") && one.escapes === escapes && one.group !== "reference",
  ).toSorted((one, other) => rank(other.name) - rank(one.name));
  const wordbrace = ENGINES.filter(
    (one) => one.name === "Wordbrace" || (one.group === "built" && mode === "repeated"),
  );
  const reference = ENGINES.filter(
    (one) => one.group === "reference" && mode === "repeated" && Array.isArray(first[one.name]),
  );
  const rows = [...(escapes ? [...wordbrace, ...reference] : []), ...others].map((engine) =>
    line([
      engine.name.startsWith("Wordbrace") ? `**${engine.name}**` : engine.name,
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

/** How many times as fast one engine is as another, by the rules. */
function comparison(row: Table[string], other: string, one = "Wordbrace"): string {
  const result = verdict(row, other, one);
  const [mine, theirs] = [row[one], row[other]];
  if (result === undefined || !Array.isArray(mine) || !Array.isArray(theirs)) {
    return "does not run";
  }
  if (result === "no clear difference") {
    return result;
  }
  const ratio = middle(mine) / middle(theirs);
  return result === "faster"
    ? `${ratio.toFixed(1)} times as fast`
    : `slower: ${ratio.toFixed(2)} times`;
}

function verdicts(table: Table, mode: "repeated" | "first"): string {
  const rows = ENGINES.filter(
    (one) => !one.name.startsWith("Wordbrace") && one.group !== "reference",
  )
    .toSorted((one, other) => one.name.localeCompare(other.name))
    .flatMap((engine) => {
      const cells = CASES.map((name) =>
        isComparable(engine, `${name} ${mode}`)
          ? comparison(table[`${name} ${mode}`] ?? {}, engine.name)
          : "not compared",
      );
      return cells.every((cell) => cell === "does not run") ? [] : [line([engine.name, ...cells])];
    });
  if (mode === "repeated") {
    const cells = CASES.map((name) =>
      comparison(table[`${name} repeated`] ?? {}, "Wordbrace", "Wordbrace, built"),
    );
    rows.push(line(["Wordbrace, built, against Wordbrace", ...cells]));
  }
  return [
    line(["Wordbrace against", ...CASES.map((name) => TITLES[name] ?? name)]),
    line(["---", ...CASES.map(() => "---")]),
    ...rows,
  ].join("\n");
}

function speedSection(title: string, table: Table, medians?: Table): string {
  const parts = [`## ${title}`];
  for (const mode of ["repeated", "first"] as const) {
    parts.push(
      mode === "repeated" ? "### Repeated use" : "### First use",
      speedTable(table, mode, true),
      verdicts(table, mode),
      "These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:",
      speedTable(table, mode, false),
    );
    if (medians !== undefined) {
      parts.push(
        "The median of all blocks, where the tables above have the fastest tenth:",
        speedTable(medians, mode, true),
        speedTable(medians, mode, false),
      );
    }
  }
  return `${parts.join("\n\n")}\n`;
}

/** A test with only a few engines, in Bun and in a compiled program: the fastest tenth of the blocks, and the median. */
function smallTable(name: "check" | "date" | "moment" | "again"): string {
  const rows = [results.bunSpeed, results.compiledSpeed].map((speeds) => ({
    fast: fromSpeeds(speeds)[name] ?? {},
    median: fromSpeeds(speeds, "median")[name] ?? {},
  }));
  const engines = ENGINES.map((one) => one.name).filter(
    (engine) => engine !== "Wordbrace again" && Array.isArray(rows[0]?.fast[engine]),
  );
  return [
    line([
      "Engine",
      ...["In Bun", "Compiled"].flatMap((where) => [`${where} ↑`, `${where}, median ↑`]),
      "Wordbrace is, in Bun",
      "Wordbrace is, compiled",
    ]),
    line(["---", "---:", "---:", "---:", "---:", "---", "---"]),
    ...engines.map((engine) =>
      line([
        engine === "Wordbrace" ? "**Wordbrace**" : engine,
        ...rows.flatMap(({ fast, median }) => [show(fast[engine]), show(median[engine])]),
        ...rows.map(({ fast }) => (engine === "Wordbrace" ? "" : comparison(fast, engine))),
      ]),
    ),
  ].join("\n");
}

const mb = (bytes: number): string => (bytes / 1_000_000).toFixed(1);
const kb = (bytes: number): string => (bytes / 1000).toFixed(1);

function memoryTable(): string {
  const of = (runs: Results["peak"], name: string): number =>
    middle(runs.map((run) => run[name]).filter((one) => typeof one === "number"));
  const cell = (runs: Results["peak"], name: string): string =>
    typeof runs[0]?.[name] === "number" ? mb(of(runs, name)) : "not supported";
  // An engine without a peak comes last.
  const rank = (name: string): number => of(results.peak, name) || Number.POSITIVE_INFINITY;
  const others = Object.keys(results.peak[0] ?? {})
    .filter((name) => name !== "none" && name !== "Wordbrace")
    .toSorted((one, other) => (rank(one) < rank(other) ? -1 : 1));
  return [
    line(["Engine", "Peak memory, MB ↓", "1,000 different templates, MB ↓"]),
    line(["---", "---:", "---:"]),
    ...["Wordbrace", ...others].map((name) =>
      line([
        name === "Wordbrace" ? "**Wordbrace**" : name,
        cell(results.peak, name),
        cell(results.heap, name),
      ]),
    ),
    line(["_No rendering_", cell(results.peak, "none"), ""]),
  ].join("\n");
}

function sizeTable(): string {
  const { Wordbrace: mine, "Wordbrace, built": runtime, ...rest } = results.size;
  const others = Object.entries(rest).toSorted(([, one], [, other]) => one.gzip - other.gzip);
  return [
    line(["Engine", "Minified and gzip, kB ↓", "Minified, kB ↓"]),
    line(["---", "---:", "---:"]),
    line(["**Wordbrace**", kb(mine.gzip), kb(mine.min)]),
    line(["**Wordbrace, built**, without the templates", kb(runtime.gzip), kb(runtime.min)]),
    ...others.map(([name, one]) =>
      line([name.replace(", built", ", for templates built before"), kb(one.gzip), kb(one.min)]),
    ),
  ].join("\n");
}

function startTable(): string {
  const rows = Object.entries(results.start).filter(([name]) => name !== "none");
  const mine = rows.filter(([name]) => name.startsWith("Wordbrace"));
  const others = rows
    .filter(([name]) => !name.startsWith("Wordbrace"))
    .toSorted(([, one], [, other]) => one.median - other.median);
  const none = results.start["none"];
  return [
    line(["Engine", "Median, ms ↓", "Fastest to slowest, ms"]),
    line(["---", "---:", "---"]),
    ...[...mine, ...others].map(([name, one]) =>
      line([
        name.startsWith("Wordbrace") ? `**${name}**` : name,
        one.median.toFixed(2),
        `${one.min.toFixed(2)} to ${one.max.toFixed(2)}`,
      ]),
    ),
    line(["_No engine_", none?.median.toFixed(2) ?? "", ""]),
  ].join("\n");
}

const encoding = new Intl.ListFormat("en").format(
  ENGINES.filter(
    (one) =>
      one.encodes &&
      (one.group === "stored" || one.group === "generated") &&
      one.name !== "Wordbrace again",
  ).map((one) => one.name),
);

const versions = Object.entries(results.versions)
  .map(([name, version]) => `${name} ${version}`)
  .join(", ");

const document = `# Benchmarks

Written by \`bench/report.ts\` from \`bench/results/latest.json\`; do not change it by hand.
[The rules](benchmark-rules.md) say what is measured and what counts as faster.

Measured on ${results.date} with Bun ${results.bun} on ${results.cpu}. Versions: ${versions}.

Speeds are renders per second, one at a time, and the middle of 3 runs, or of 5 where 3 did not settle every comparison. A higher number is better. Wordbrace comes
first; the others are in the order of the first column. An engine that generates code cannot run a stored template
where that is forbidden, such as in Cloudflare Workers, and shows "does not run" there. Wordbrace has its limits
on, and at first use it also checks every name; the others do not check names. "Wordbrace, built" are the same
templates, made into functions by \`wordbrace/build\` before the program started.

In the link, ${encoding} encode the value for an address, each in the way that its documentation
shows. The others document no way of their own, so they escape the value for HTML or put it in as it is. Only Wordbrace
also checks where the address leads.

micromustache remembers the names that it read, also for other templates, and has no way to turn that off. The rules
ask for a first use with nothing kept, so its speeds at first use are exploratory and are not compared.

${speedSection("In Bun", fromSpeeds(results.bunSpeed), fromSpeeds(results.bunSpeed, "median"))}
${speedSection("In a compiled program", fromSpeeds(results.compiledSpeed), fromSpeeds(results.compiledSpeed, "median"))}
The program was made with \`bun build --compile --aot\`, and may not make code from text.

${speedSection("In a Worker", inWorkerd)}
Measured with \`workerd\` on this computer. One request renders an e-mail 1,000 times, the one with 1,000 items 20 times, and a title or a link 10,000 times; the
time of an empty request is subtracted. Templates are read and checked before that, except where first use is measured.

## The same text again

The e-mail with a condition, read from its text each time, as when a program gets it from a database for every e-mail.
Wordbrace and Mustache remember the text and read it once. In all other tests this is turned off in Wordbrace.

${smallTable("again")}

## Checking names

One e-mail with a condition and a list is checked against its names. What they find is not the same. Wordbrace reports
unknown names everywhere, wrong kinds, formats and choices, and values that no HTML may have at their place.
model-language reports unknown names, but not those of list items. LiquidJS lists the names, and they are compared
here; it does not list the names of list items.

${smallTable("check")}

## A date

"2027-01-05" is written as "January 5, 2027", with a template that was read before. The other engines have no format
for dates.

${smallTable("date")}

Wordbrace remembers the days that it wrote, up to 1,000 for each format, and this is the same day every time. It
never remembers a time. Here 20,000 of them take turns, such as "2027-01-05T10:00:00.000Z":

${smallTable("moment")}

## Memory

Each engine is loaded alone. Peak memory is that of a Bun process that renders the e-mail with 1,000 items 2,000 times. The other column is the
memory that stays in use for 1,000 different templates that were read and used once.

${memoryTable()}

## Start

A new Bun process that loads the engine from a bundle, reads one title, renders it and checks the text. In the order of the median. "No engine" is an empty file.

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

It needs \`oha\` and \`hyperfine\`, and takes about 9 minutes.
`;

/** The e-mail with a condition, used again in Bun, for all engines that escape HTML. */
const chart = (() => {
  const row = fromSpeeds(results.bunSpeed)["condition repeated"] ?? {};
  const rows = ENGINES.filter(
    (one) => one.escapes && (one.group === "stored" || one.group === "generated"),
  ).flatMap(({ name, group }) => {
    const runs = row[name];
    return name === "Wordbrace again" || !Array.isArray(runs)
      ? []
      : [
          {
            label: group === "generated" ? `${name} (generates code)` : name,
            value: middle(runs),
            text: show(runs),
            ours: name === "Wordbrace",
          },
        ];
  });
  return {
    id: "speed",
    title: "An e-mail with a condition, used again and again",
    subtitle: `Engines that escape HTML, in Bun ${results.bun}, measured on ${results.date}. Those that generate code cannot run stored templates in Workers.`,
    unit: "E-mails per second",
    better: "higher" as const,
    rows,
  };
})();
const charts = (["light", "dark"] as const).map((mode) => ({
  file: path.join(here, `../docs/assets/speed-${mode}.svg`),
  svg: renderChart(mode, chart),
}));

if (process.argv.includes("--check")) {
  // The formatter changes only spaces, so they do not count.
  const bare = (text: string): string => text.replaceAll(/[\s-]+/g, "");
  const isSame = bare(await Bun.file(file).text()) === bare(document);
  if (!isSame) {
    console.error("docs/benchmarks.md is not up to date: run `bun report.ts` in bench/.");
    process.exit(1);
  }
  for (const one of charts) {
    if ((await Bun.file(one.file).text()) !== one.svg) {
      console.error(
        `${path.basename(one.file)} is not up to date: run \`bun report.ts\` in bench/.`,
      );
      process.exit(1);
    }
  }
} else {
  await Bun.write(file, document);
  await Promise.all(charts.map((one) => Bun.write(one.file, one.svg)));
}
