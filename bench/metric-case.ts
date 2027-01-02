// One process of metric.ts, in Bun or in Node, with the dist/ of any version: `<dist> speed|kept`. Prints one JSON
// object.
import path from "node:path";
import type { toModule as ToModule } from "../src/build.ts";
import type { templates as Templates } from "../src/index.ts";
import { CASES, load, names, textOf, valuesWith } from "../scripts/count-cases.ts";
import { compare } from "./turns.ts";

const [dist = "", what = ""] = process.argv.slice(2);
const runtime = "Bun" in globalThis ? "Bun" : "Node";
/** As steady as long ones, so metric.ts can take more processes, which vary more than the blocks in one. */
const SHORT = { passes: 20, warm: 20 };
const MODES = { first: "first use", again: "read before", built: "built" } as const;
const { text, output } = CASES.designed;
const place = { locale: "en-US", timeZone: "UTC" };

async function enginesOf() {
  const { templates }: { templates: typeof Templates } = await import(path.join(dist, "index.js"));
  return (keep?: number) =>
    templates({ names, output, ...place, ...(keep === undefined ? {} : { keep }) });
}

/** Cases that differ little from others. `bun run count` still counts their instructions. */
const LEFT_OUT = new Set(["fallback", "empty fallback", "10 items"]);

/** What people do beside rendering. */
async function others(): Promise<Record<string, () => string>> {
  const { toModule }: { toModule: typeof ToModule } = await import(path.join(dist, "build.js"));
  const make = await enginesOf();
  const engine = make(0);
  const keeping = make();
  const values = valuesWith(0);
  const template = engine.compile(text);
  const wrong = "<p>{{frist_name}}</p>".repeat(100);
  const bytes = new TextEncoder().encode(text);
  const decoder = new TextDecoder();
  return {
    "check an e-mail": () => String(engine.check(text).ok),
    "check 100 mistakes": () => {
      const result = engine.check(wrong);
      if (result.ok || result.mistakes.length === 0) {
        throw new Error("the mistakes were not found");
      }
      return result.mistakes[0]?.message ?? "";
    },
    // A new string each time, as from a database.
    "e-mail from the same text": () =>
      textOf(keeping.compile(decoder.decode(bytes)).render(values)),
    "write the code of a built e-mail": () => toModule({ template }),
  };
}

async function speed(): Promise<Record<string, number>> {
  const result: Record<string, number> = {};
  const add = async (
    label: (arm: string) => string,
    arms: Readonly<Record<string, () => string>>,
  ): Promise<void> => {
    for (const [arm, one] of Object.entries(await compare(arms, SHORT))) {
      if (typeof one === "string") {
        throw new Error(`${arm}: ${one}`);
      }
      result[label(arm)] = one.fast;
    }
  };
  for (const [name, source] of Object.entries(CASES)) {
    if (LEFT_OUT.has(name)) {
      continue;
    }
    const label = (mode: string): string =>
      `${name}, ${MODES[mode as keyof typeof MODES]}, ${runtime}`;
    const arms = await load(dist, source);
    const texts = new Set(Object.values(arms).map((render) => render()));
    if (texts.size !== 1) {
      throw new Error(`${name}: not every way writes the same text`);
    }
    await add(label, arms);
  }
  await add((arm) => `${arm}, ${runtime}`, await others());
  return result;
}

/** What 1,000 different e-mails that were read and written take, in kB each. */
async function kept(): Promise<Record<string, number>> {
  const { heapStats } = await import("bun:jsc");
  const engine = (await enginesOf())(0);
  const values = valuesWith(0);
  const heap = async (): Promise<number> => {
    // What a WeakRef holds stays until the running work is done.
    await Bun.sleep(1);
    Bun.gc(true);
    return heapStats().heapSize;
  };
  const all: unknown[] = [];
  const read = (turn: number): void => {
    const template = engine.compile(`${text}<p>${turn}</p>`);
    textOf(template.render(values));
    all.push(template);
  };
  read(-1);
  const before = await heap();
  for (let turn = 0; turn < 1000; turn++) {
    read(turn);
  }
  const size = (await heap()) - before;
  if (all.length !== 1001) {
    throw new Error("the templates were not kept");
  }
  return { "kept for an e-mail that was read": size / 1000 / 1024 };
}

const run = { speed, kept }[what];
if (run === undefined) {
  throw new Error(`There is no "${what}".`);
}
process.stdout.write(`${JSON.stringify(await run())}\n`);
