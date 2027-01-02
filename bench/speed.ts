// One run of one process: every engine takes turns, in short blocks. Prints one JSON line.
import type { CaseName } from "./cases.ts";
import { CASES, DATA } from "./cases.ts";
import { ENGINES, absence, prepare, readerOf } from "./engines.ts";
import { again, checks, dates } from "./extras.ts";
import type { Speed } from "./turns.ts";
import { compare } from "./turns.ts";

export type Mode = "first" | "repeated";
/** Renders per second. */
export type Speeds = Record<string, Record<string, Speed | string>>;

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
process.stdout.write(`${JSON.stringify(speeds)}\n`);
