// Counts the processor instructions of each case in Bun and Node, and compares them with the last release: `bun
// scripts/count.ts [tag]`. Unlike a time, the count hardly depends on what else the computer does, so it shows a loss of
// a few percent. It needs Linux with `perf`, and a processor whose counters can be read.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from "node:fs";
import path from "node:path";
import accepted from "./count-accepted.json";

/** A case may take this much more than in the last release. In Bun, runs of the same code differ by less than 1%. */
const LIMIT = 0.03;
const RUNS = 3;
/** What is over the limit is counted again, this many times. */
const MORE_RUNS = 7;
const MODES = ["first", "again", "built"] as const;
/** Renders of each case, so that a run takes about half a second. */
const RENDERS: Readonly<Record<string, readonly [number, number, number]>> = {
  title: [200_000, 800_000, 1_000_000],
  fallback: [100_000, 1_000_000, 1_000_000],
  address: [400_000, 1_000_000, 1_000_000],
  link: [60_000, 400_000, 400_000],
  date: [50_000, 150_000, 150_000],
  condition: [25_000, 300_000, 400_000],
  "empty fallback": [200_000, 800_000, 1_000_000],
  designed: [8000, 100_000, 150_000],
  "10 items": [20_000, 80_000, 100_000],
  "1,000 items": [800, 800, 1000],
  "1,000 addresses": [300, 300, 400],
  "1,000 links": [400, 400, 500],
  "1,000 fallbacks": [900, 900, 1300],
};
const RUNTIMES = { Bun: [process.execPath], Node: ["node", "--single-threaded"] };
// Compiling and collecting in other threads makes the count differ from run to run.
const env = {
  ...process.env,
  BUN_JSC_useConcurrentJIT: "0",
  BUN_JSC_useConcurrentGC: "0",
  BUN_JSC_numberOfGCMarkers: "1",
};

/** Up to 8 of the cores that this process may use: "0-3,8" is 0, 1, 2, 3 and 8. */
const cores = (
  /^Cpus_allowed_list:\s*(.+)$/m.exec(readFileSync("/proc/self/status", "utf8"))?.[1] ?? "0"
)
  .split(",")
  .flatMap((range) => {
    const [first = 0, last = first] = range.split("-").map(Number);
    return Array.from({ length: last - first + 1 }, (_, index) => first + index);
  })
  .slice(0, 8);

const root = path.join(import.meta.dir, "..");
const one = path.join(import.meta.dir, "count-case.ts");
const run = (command: readonly string[], cwd = root): string => {
  const child = Bun.spawnSync([...command], { cwd, stderr: "pipe" });
  if (!child.success) {
    throw new Error(`${command.join(" ")}: ${child.stderr.toString()}`);
  }
  return child.stdout.toString().trim();
};

const tag = process.argv[2] ?? run(["git", "describe", "--tags", "--abbrev=0", "--match=v*"]);
mkdirSync(path.join(root, "dist"), { recursive: true });
const work = mkdtempSync(path.join(root, "dist", "count-"));

/** Builds the code of a commit, or of the working tree, in a folder of its own. */
function build(name: string, commit?: string): string {
  const folder = path.join(work, name);
  mkdirSync(folder);
  if (commit === undefined) {
    run(["cp", "-r", "src", "scripts", "package.json", "tsconfig.json", folder]);
  } else {
    run(["git", "archive", `--output=${folder}.tar`, commit]);
    run(["tar", "-xf", `${folder}.tar`, "-C", folder]);
  }
  if (!existsSync(path.join(folder, "node_modules"))) {
    symlinkSync(path.join(root, "node_modules"), path.join(folder, "node_modules"));
  }
  run([process.execPath, "scripts/build.ts"], folder);
  return path.join(folder, "dist");
}

/** The instructions of one process. */
async function count(command: readonly string[], core: number): Promise<number> {
  // On one core: a processor with two kinds of them has a counter for each, and `perf` guesses when a process moves.
  const pinned = ["taskset", "-c", String(core), ...command];
  const child = Bun.spawn(["perf", "stat", "-x,", "-e", "instructions:u", ...pinned], {
    env,
    stdout: "ignore",
    stderr: "pipe",
  });
  const text = await new Response(child.stderr).text();
  const counts = text.split("\n").map((line) => Number(/^(\d+),/.exec(line)?.[1] ?? 0));
  const most = Math.max(...counts);
  // Some virtual computers have a counter that stays 0.
  if ((await child.exited) !== 0 || most === 0) {
    throw new Error(`perf counted nothing: ${text}`);
  }
  return most;
}

try {
  const dists = { before: build("before", tag), now: build("now") };
  const cases = Object.entries(RUNTIMES).flatMap(([runtime, start]) =>
    Object.entries(RENDERS).flatMap(([name, renders]) =>
      MODES.map((mode, index) => ({
        key: `${runtime}, ${name}, ${mode}`,
        command: (dist: string, isEmpty: boolean) => [
          ...start,
          one,
          dist,
          name,
          mode,
          isEmpty ? "0" : String(renders[index]),
        ],
        before: { all: [] as number[], start: [] as number[] },
        now: { all: [] as number[], start: [] as number[] },
      })),
    ),
  );
  const measure = async (some: typeof cases, runs: number): Promise<void> => {
    const jobs = Array.from({ length: runs }, () =>
      some.flatMap((it) =>
        (["before", "now"] as const).flatMap((side) =>
          (["all", "start"] as const).map((part) => ({ it, side, part })),
        ),
      ),
    ).flat();
    const worker = async (core: number): Promise<void> => {
      for (let job = jobs.shift(); job !== undefined; job = jobs.shift()) {
        const { it, side, part } = job;
        it[side][part].push(await count(it.command(dists[side], part === "start"), core));
      }
    };
    await Promise.all(cores.map(worker));
  };

  // Under the tag that they were accepted against, so that they end with the next release.
  const byTag: Readonly<Record<string, Readonly<Record<string, number>>>> = accepted;
  const limits = byTag[tag] ?? {};
  /** The renders alone: starting the runtime and making the template is left out. */
  const rendersIn = ({ all, start }: (typeof cases)[number]["now"]): number[] =>
    all.map((one) => one - Math.min(...start));
  const changeOf = ({ before, now }: (typeof cases)[number]): number =>
    Math.min(...rendersIn(now)) / Math.min(...rendersIn(before)) - 1;
  // Node compiles the same code in one of two ways now and then, up to 7% apart, so every run has to be over every run
  // of the last release.
  const isSlower = (it: (typeof cases)[number]): boolean =>
    changeOf(it) > (limits[it.key] ?? LIMIT) &&
    Math.min(...rendersIn(it.now)) > Math.max(...rendersIn(it.before));
  await measure(cases, RUNS);
  await measure(cases.filter(isSlower), MORE_RUNS);

  console.log(`Instructions against ${tag}, the lowest of ${RUNS} runs or more:`);
  for (const it of cases) {
    const change = `${(changeOf(it) * 100).toFixed(1).padStart(6)}%`;
    console.log(`${it.key.padEnd(30)} ${change}${isSlower(it) ? "  MORE" : ""}`);
  }
  const slower = cases.filter(isSlower).map(({ key }) => key);
  const unknown = Object.keys(limits).filter((key) => cases.every((it) => it.key !== key));
  if (unknown.length > 0) {
    throw new Error(
      `scripts/count-accepted.json has cases that do not exist: ${unknown.join("; ")}`,
    );
  }
  if (slower.length > 0) {
    console.error(
      `\nThe cases with MORE do over ${LIMIT * 100}% more work than in ${tag}. Make them faster. If the work is needed, measure the time too, and put each case with its own limit in scripts/count-accepted.json, such as { "${tag}": { "${slower[0]}": 0.05 } }.`,
    );
    process.exitCode = 1;
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
