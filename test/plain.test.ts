import { describe, expect, test } from "bun:test";
import type { Output, Rules } from "../src/check.ts";
import { check } from "../src/check.ts";
import { templates } from "../src/index.ts";
import { readNames } from "../src/names.ts";
import type { Shared } from "../src/parts.ts";
import { readPlain } from "../src/plain.ts";
import type { Setup } from "../src/render.ts";
import { render } from "../src/render.ts";

// `readPlain` reads the simplest templates without the checker. It may take only what the checker takes without a
// word, and must write the same as the ordinary renderer.

const names = { a: "text", b: "text", o: { kind: "text", optional: true }, n: "number" } as const;

function sharedFor(output: Output, missing: "report" | "empty", maxOutput = 1000): Shared {
  const formats: Rules["formats"] = () => new Map();
  const context = { locale: "en-US", timeZone: "UTC" };
  const setup: Setup = { output, missing, formats, context, maxSteps: 3, maxOutput };
  const rules = { names: readNames(names), output, missing, formats, maxSource: 200, maxDepth: 3 };
  return { rules, setup, added: new Map() };
}

function randomFrom(seed: number): (below: number) => number {
  let state = seed;
  return (below) => {
    state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;
    return Math.floor((state / 2 ** 32) * below);
  };
}

const STARTS = [
  "",
  "https://h.example/",
  "http://h.example",
  "HTTPS://h:1?",
  "mailto:",
  "/",
  "//",
  "#",
  "https://u@h/",
];
const PIECES = [
  ..."{{a}}|{{a}}|{{a}}|{{b}}|{{b}}|{{ a }}|{{o}}|{{n}}|{{x}}|{{a.b}}|{{if}}|{{}}|{{|}}|{".split(
    "|",
  ),
  ...[
    "/",
    ".",
    "..",
    "%",
    "%2e",
    "\\",
    "\t",
    "\n",
    "\r\n",
    "&",
    "&#47;",
    "<b>",
    "<",
    '"',
    "?",
    "#",
    "x",
    " ",
    "@",
    ":",
  ],
];
const VALUES = [
  "x",
  "a-b_1",
  ".",
  "..",
  "a b",
  "/",
  "//h",
  "<&\"'>",
  "\n",
  "\u0085",
  "\ud800",
  "é",
  "%2e",
  "",
  "x".repeat(30),
];
const OTHERS = [undefined, null, 5, {}, ["x"]];

test("it takes only what the checker takes, and writes the same", () => {
  const random = randomFrom(Number(process.env["SEED"] ?? 5));
  const pick = <T>(from: readonly T[]): T => from[random(from.length)]!;
  const taken = { text: 0, line: 0, html: 0, url: 0 };
  for (let turn = 0; turn < 40_000; turn++) {
    const output = pick(["text", "line", "html", "url", "url", "url"] as const);
    const shared = sharedFor(output, pick(["report", "empty"]), pick([1000, 1000, 40, 25]));
    const source =
      pick(STARTS) + Array.from({ length: 1 + random(5) }, () => pick(PIECES)).join("");
    const plain = readPlain(source, shared);
    if (plain === undefined) {
      continue;
    }
    taken[output]++;
    const { steps, uses, mistakes, warnings } = check(source, shared.rules);
    expect({ source, mistakes, warnings }).toEqual({ source, mistakes: [], warnings: [] });
    expect(plain.uses).toEqual(uses);
    for (let use = 0; use < 4; use++) {
      const value = (): unknown => pick(random(8) === 0 ? OTHERS : VALUES);
      const values = random(20) === 0 ? pick(OTHERS) : { a: value(), b: value() };
      const wanted = render(source, steps, shared.setup, values);
      expect({ source, values, result: plain.render(values) }).toEqual({
        source,
        values,
        result: wanted,
      });
    }
  }
  // The test would say nothing if hardly any template were taken.
  expect(Math.min(...Object.values(taken))).toBeGreaterThan(200);
});

describe("a long list", () => {
  const engine = templates({
    names: { xs: { list: { v: "text" } }, s: { list: "text" } },
    output: "html",
    locale: "en-US",
    timeZone: "UTC",
    limits: { steps: 500 },
  });
  const xs = (length: number) => Array.from({ length }, (_, at) => ({ v: `<${at}` }));

  test.each([50, 51, 200])("is written the same at first use, with %i items", (length) => {
    const { render: write } = engine.compile("<p>{{each x in xs}}{{x.v}},{{/each}}</p>");
    const text = `<p>${xs(length)
      .map((_, at) => `&lt;${at},`)
      .join("")}</p>`;
    expect(write({ xs: xs(length), s: [] })).toEqual({ ok: true, text });
    expect(write({ xs: xs(length), s: [] })).toEqual({ ok: true, text });
  });

  test("has its mistakes and limits at first use", () => {
    const source = "{{each x in xs}}{{x.v}}{{/each}}";
    const wrong = [...xs(80), { v: "" }];
    expect(engine.compile(source).render({ xs: wrong, s: [] })).toMatchObject({
      ok: false,
      problems: [{ code: "missing-value" }],
    });
    expect(engine.compile(source).render({ xs: xs(300), s: [] })).toMatchObject({
      ok: false,
      problems: [{ code: "too-much" }],
    });
    const listed = engine.compile('{{s as "list"}}{{each x in xs}}{{x.v}}{{/each}}');
    expect(listed.render({ xs: xs(60), s: ["q"] })).toMatchObject({ ok: true });
  });
});
