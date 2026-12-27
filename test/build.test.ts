import { afterAll, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { toModule, wordbrace } from "../src/build.ts";
import type { Output, Template } from "../src/index.ts";
import { Made } from "../src/parts.ts";
import { render } from "../src/render.ts";
import { templates } from "../src/index.ts";

const folder = mkdtempSync(path.join(tmpdir(), "wordbrace-"));
afterAll(() => {
  rmSync(folder, { recursive: true, force: true });
});

const runtime = path.join(import.meta.dir, "../src/runtime.ts");
const names = {
  a: "text",
  o: { kind: "text", optional: true },
  n: "number",
  b: "yes-no",
  m: { kind: "yes-no", optional: true },
  d: "date",
  c: { kind: "choice", of: ["x", "y z"] },
  l: "link",
  h: "html",
  g: {
    group: { a: "text", s: { list: "number" }, t: { list: "text", optional: true } },
    optional: true,
  },
  s: { list: "text" },
  p: { list: { a: "text", n: "number", s: { list: "text", optional: true } }, optional: true },
} as const;
const formats = {
  loud: { for: "text", write: (value: string) => `<${value.toUpperCase()}>` },
} as const;

const engineFor = (output: Output, missing: "report" | "empty", limits = {}) =>
  templates({ names, output, missing, formats, limits, locale: "en-US", timeZone: "UTC" });

let files = 0;
async function load(all: Readonly<Record<string, unknown>>): Promise<any> {
  const file = path.join(folder, `built-${files++}.mjs`);
  const added = path.join(import.meta.dir, "formats.ts");
  await Bun.write(file, toModule(all, { runtime, formats: added }));
  return import(file);
}

/** The same numbers in every run. */
function randomFrom(seed: number): (below: number) => number {
  let state = seed;
  return (below) => {
    state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;
    return Math.floor((state / 2 ** 32) * below);
  };
}
const random = randomFrom(Number(process.env.SEED ?? 7));
const pick = <T>(from: readonly T[]): T => from[random(from.length)]!;

const TEXTS = [
  "x",
  " ",
  "\n",
  "<b>",
  "</b>",
  '<a href="',
  '<i title="',
  '">',
  "/",
  "https://h.example/",
  "?q=",
  "'",
];
function makeTemplate(depth: number, items: readonly string[]): string {
  const paths = ["a", "a", "o", "n", "d", "c", "l", "h", "g.a", ...items, ...items];
  // Of the items that have a list of their own.
  const counts = items
    .filter((item) => item.endsWith(".a"))
    .map((item) => `{{${item.slice(0, -1)}s.count}}`);
  let source = "";
  for (let count = 1 + random(4); count > 0; count--) {
    const kind = random(depth > 0 ? 9 : 6);
    if (kind < 2) {
      source += pick(TEXTS);
    } else if (kind < 5) {
      source += `{{${pick(paths)}${pick(["", "", "", ' or "z&"', ` or ${pick(paths)}`, ' or ""'])}}}`;
    } else if (kind === 5) {
      source += pick([
        '{{a as "loud"}}',
        '{{s as "list"}}',
        '{{p.a as "list" or o}}',
        '{{p.n as "list"}}',
        "{{p.count}}",
        "{{s.count or o}}",
        "{{g.t.count or a}}",
        '{{g.s.count as "number"}}',
        '<a href="/{{p.count}}/{{s.count}}">',
        ...counts,
        '{{a as "lines"}}',
        '{{o as "lines" or a}}',
        '{{d as "time" or o}}',
        '{{n as "number"}}',
        '<a href="{{l}}">',
        '<a href="/{{a}}/{{o or n}}">',
        '<a href="/x/{{a}}/{{o}} ">',
      ]);
    } else if (kind < 8) {
      const when = pick([
        "b",
        "not b",
        "m",
        "o",
        "s",
        "g",
        'c is "x"',
        'a is not "x"',
        'a is ""',
        "n",
        "n is 3",
        "n is not 0",
        "n is -1.5",
        'c is "x" or "y z"',
        'a is not "x" or "y z" or ""',
        "n is 0 or 3",
        "g.s.count is not 0 or 2",
        "p.count is 0",
        "s.count is not 2",
        "g.s.count is 1",
        "g.t.count is 0",
        ...items,
      ]);
      const more = random(2)
        ? `{{else if ${pick(["m", "o", "not a"])}}}${makeTemplate(depth - 1, items)}`
        : "";
      const other = random(2) ? `{{else}}${makeTemplate(depth - 1, items)}` : "";
      source += `{{if ${when}}}${makeTemplate(depth - 1, items)}${more}${other}{{/if}}`;
    } else {
      const item = `i${depth}`;
      const [list, inner] = pick([
        ["s", [item]],
        ["g.s", [item]],
        ["p", [`${item}.a`, `${item}.n`]],
      ] as const);
      source += `{{each ${item} in ${list}}}${makeTemplate(depth - 1, [...items, ...inner])}{{else}}${makeTemplate(0, items)}{{/each}}`;
    }
  }
  return source;
}

const text = (): unknown => pick(["Ann & Bo", "x", "..", "a/b'\"<", "", "y z", "é\n", "a\r\n<\nb"]);
const odd = (): unknown =>
  pick([undefined, null, "", 3, true, {}, [], "x", Number.NaN, [3], ["x"], [null], [[]], [{}]]);
function makeValues(): Record<string, unknown> {
  const list = (one: () => unknown): unknown[] => Array.from({ length: random(4) }, one);
  const values: Record<string, unknown> = {
    a: text(),
    o: pick([undefined, null, text()]),
    n: pick([0, 3, -1.5]),
    b: pick([true, false]),
    m: pick([true, false, undefined]),
    d: pick(["2027-01-05", "2027-01-05T10:00:00Z", new Date(0)]),
    c: pick(["x", "y z"]),
    l: "https://h.example/?a=1&b=2",
    h: "<b>1</b>",
    g: pick([undefined, { a: text(), s: list(() => random(9)), t: pick([null, list(text)]) }]),
    s: list(text),
    p: pick([undefined, list(() => ({ a: text(), n: random(9), s: list(text) }))]),
  };
  // Half of the time, something is not as the names say.
  if (random(2) === 0) {
    values[pick(Object.keys(values))] = odd();
  }
  return values;
}

test("built templates write and report the same as those read while running", async () => {
  const ordinary: Record<string, Template<typeof names>> = {};
  const engines = (["text", "line", "html", "url"] as const).flatMap((output) =>
    (["report", "empty"] as const).flatMap((missing) => [
      engineFor(output, missing),
      engineFor(output, missing, { steps: 12, output: 40 }),
    ]),
  );
  for (let turn = 0; turn < 12_000; turn++) {
    const checked = pick(engines).check(makeTemplate(2, []));
    if (checked.ok) {
      ordinary[`t${turn}`] = checked.template;
    }
  }
  const all = await load(ordinary);
  let written = 0;
  let refused = 0;
  for (const [name, template] of Object.entries(ordinary)) {
    for (let turn = 0; turn < 4; turn++) {
      const values = makeValues() as any;
      const { source } = template;
      const { steps, setup } = Made.partsOf(template)!;
      const expected = render(source, steps, setup, values);
      // The first uses of a template are written in the ordinary way, and the others by functions of its own.
      for (let use = 0; use < 2; use++) {
        expect({ source, values, result: template.render(values) }).toEqual({
          source,
          values,
          result: expected,
        });
      }
      expect({ source, values, result: all[name].render(values) }).toEqual({
        source,
        values,
        result: expected,
      });
      if (expected.ok) {
        written++;
      } else {
        refused++;
      }
    }
  }
  expect(written).toBeGreaterThan(5000);
  expect(refused).toBeGreaterThan(2000);
});

test("built titles and links write and report the same as the ordinary renderer", async () => {
  const pieces = [
    "{{a}}",
    "{{a}}",
    "{{s1}}",
    "{{o}}",
    "/",
    "?q=",
    "#",
    ".",
    "..",
    " ",
    "\n",
    "${v0}",
    "${t.part(v0)}",
    "`",
    "\\",
    '"',
    "&",
  ];
  const starts = ["", "", "/", "https://h.example/", "https://h.example/x?y=", "mailto:"];
  const small = { a: "text", s1: "text", o: { kind: "text", optional: true } } as const;
  const engines = (["text", "line", "html", "url"] as const).flatMap((output) =>
    [{}, { output: 30 }, { steps: 2 }].map((limits) =>
      templates({ names: small, output, limits, locale: "en-US", timeZone: "UTC" }),
    ),
  );
  const ordinary: Record<string, Template<typeof small>> = {};
  for (let turn = 0; turn < 6000; turn++) {
    const source =
      pick(starts) + Array.from({ length: 1 + random(5) }, () => pick(pieces)).join("");
    const checked = pick(engines).check(source);
    if (checked.ok) {
      ordinary[`t${turn}`] = checked.template;
    }
  }
  const all = await load(ordinary);
  const written = { yes: 0, no: 0 };
  for (const [name, template] of Object.entries(ordinary)) {
    const { source, steps, setup } = Made.partsOf(template)!;
    for (let turn = 0; turn < 6; turn++) {
      const values = { a: pick([text(), text(), odd()]), s1: text(), o: text() };
      const expected = render(source, steps, setup, values);
      expect({ source, values, result: all[name].render(values) }).toEqual({
        source,
        values,
        result: expected,
      });
      written[expected.ok ? "yes" : "no"]++;
    }
  }
  expect(written.yes).toBeGreaterThan(1000);
  expect(written.no).toBeGreaterThan(1000);
  for (const values of [null, undefined, [], "x", 3]) {
    const [name, template] = Object.entries(ordinary)[0]!;
    expect(all[name].render(values).ok).toBe(template.render(values as any).ok);
  }
});

describe("the module", () => {
  const engine = engineFor("html", "report");

  test("keeps the source and the names, and uses the function for ordinary values", async () => {
    const page = engine.compile("<p>{{a}}: {{each i in p}}{{i.n}},{{/each}}</p>");
    const built = (await load({ page })).page;
    expect([built.source, built.uses]).toEqual([page.source, page.uses]);
    // A getter that is read once shows that the ordinary renderer did not run too.
    let reads = 0;
    const values = {
      get a() {
        reads++;
        return "x";
      },
      p: [{ a: "", n: 1 }],
    };
    expect(built.render(values)).toEqual({ ok: true, text: "<p>x: 1,</p>" });
    expect(reads).toBe(1);
  });

  test("a format is no method, whoever writes the text", async () => {
    const who = {
      for: "text",
      write(this: unknown): string {
        return typeof this;
      },
    } as const;
    const page = templates({
      names,
      output: "text",
      formats: { who },
      locale: "en-US",
      timeZone: "UTC",
    }).compile('{{a as "who"}}');
    const file = path.join(folder, "who.mjs");
    const added = path.join(folder, "who-formats.ts");
    await Bun.write(added, "export const formats = globalThis.whoFormats;");
    (globalThis as any).whoFormats = { who };
    await Bun.write(file, toModule({ page }, { runtime, formats: added }));
    const built = (await import(file)).page;
    for (let use = 0; use < 10; use++) {
      expect(page.render({ a: "x" } as any)).toEqual({ ok: true, text: "undefined" });
    }
    expect(built.render({ a: "x" })).toEqual({ ok: true, text: "undefined" });
  });

  test("text in a template cannot become code", async () => {
    const source = '"\');`${process.exit(1)}`\\ \u2028 */ {{o or "\');`${1}`\\\\"}}';
    const page = engineFor("text", "report").compile(source);
    const built = (await load({ page })).page;
    expect(built.render({})).toEqual(page.render({} as any));
    expect(built.render({}).ok).toBe(true);
  });

  test("a template can have any name that an export can have", async () => {
    const page = engine.compile("x");
    const all = await load({
      built: page,
      default: page,
      class: page,
      t0: page,
      formats: page,
      résumé: page,
      "a-b": page,
    });
    expect(Object.keys(all).toSorted()).toEqual([
      "a-b",
      "built",
      "class",
      "default",
      "formats",
      "résumé",
      "t0",
    ]);
    expect(all.class.render({})).toEqual({ ok: true, text: "x" });
  });

  test("stops at the limit before it goes on to write", async () => {
    let written = 0;
    const loud = { for: "text", write: () => (written++, "x".repeat(60)) } as const;
    const small = templates({
      names,
      output: "text",
      formats: { loud },
      limits: { output: 100 },
      locale: "en-US",
      timeZone: "UTC",
    });
    const many = small.compile('{{a as "loud"}}'.repeat(50));
    const file = path.join(folder, "limit.mjs");
    const added = path.join(folder, "limit-formats.ts");
    await Bun.write(added, "export const formats = globalThis.limitFormats;");
    (globalThis as any).limitFormats = { loud };
    await Bun.write(file, toModule({ many }, { runtime, formats: added }));
    const result = (await import(file)).many.render({ a: "x" });
    expect(result.problems[0].code).toBe("too-much");
    expect(written).toBeLessThan(6);
  });

  test("reads nothing more when the steps are used up", async () => {
    const limits = { steps: 1 };
    const small = engineFor("text", "report", limits).compile("{{a}}{{o}}");
    const values = {
      a: "x",
      get o(): string {
        throw new Error("read although the limit was reached");
      },
    };
    const result = (await load({ small })).small.render(values);
    expect(result.problems[0].code).toBe("too-much");
  });

  test("counts each fallback that is needed, and looks at an address with an empty part", async () => {
    const small = engineFor("html", "report", { steps: 2 });
    const all = await load({
      two: small.compile("{{o or a}}"),
      three: small.compile("{{o or o or a}}"),
      link: small.compile('<a href="/{{if o}}{{o}}{{/if}}/x">'),
      up: small.compile('<a href="x{{if o}}{{/if}}/../p">'),
      open: small.compile('<a href="/files/{{a}}'),
    });
    expect(all.two.render({ a: "x" })).toEqual({ ok: true, text: "x" });
    expect(all.three.render({ a: "x" }).problems[0].code).toBe("too-much");
    expect(all.link.render({}).problems[0].code).toBe("wrong-value");
    expect(all.open.render({ a: ".." }).problems[0].code).toBe("wrong-value");
    expect(all.open.render({ a: "b" })).toEqual({ ok: true, text: '<a href="/files/b' });
    expect(all.up.render({}).text).toBe('<a href="x/../p">');
    expect(all.link.render({ o: "y" })).toEqual({ ok: true, text: '<a href="/y/x">' });
  });

  test("reads nothing more in an address when the text with it is too long", async () => {
    const values = {
      a: "xx",
      s: Array.from({ length: 60 }, () => "x"),
      get o(): string {
        throw new Error("read although the limit was reached");
      },
    };
    for (const [source, output] of [
      ['0123456789<a href="/{{a}}{{o}}">', 21],
      ['0123456789<a href="/{{each x in s}}{{x}}{{/each}}{{o}}">', 79],
    ] as const) {
      const page = engineFor("html", "report", { output }).compile(source);
      const built = (await load({ page })).page;
      // After some uses, the template has functions of its own.
      for (let use = 0; use < 10; use++) {
        expect(page.render(values as any)).toMatchObject({ problems: [{ code: "too-much" }] });
        expect(built.render(values)).toMatchObject({ problems: [{ code: "too-much" }] });
      }
    }
  });

  test("reads nothing more when a value is too long as it is written", async () => {
    // Six characters, and 24 as HTML or 18 in an address.
    for (const [output, start] of [
      ["html", ""],
      ["url", "/"],
    ] as const) {
      const small = templates({
        names: { a: "text", b: "text" },
        output,
        limits: { output: 15 },
        locale: "en-US",
        timeZone: "UTC",
      }).compile(`${start}{{a}}{{b}}`);
      let reads = 0;
      const values = {
        a: "<<<<<<",
        get b(): string {
          reads++;
          return "x";
        },
      };
      const result = (await load({ small })).small.render(values);
      expect(result.problems[0].code).toBe("too-much");
      expect(reads).toBe(0);
    }
  });

  test("does not escape a value that is too long", () => {
    // The first is written at once, and the second in steps.
    for (const [source, asked] of [
      ["{{a}}", "n + v0.length > 100"],
      ["{{a}}{{n}}", "o.length + v0.length > 100"],
    ] as const) {
      const page = engineFor("html", "report", { output: 100 }).compile(source);
      const code = toModule({ page }, { formats: "x" });
      expect(code.indexOf(asked)).toBeGreaterThan(0);
      expect(code.indexOf(asked)).toBeLessThan(code.indexOf("t.html(v0)"));
    }
  });

  test("two formats of one name cannot be built together", () => {
    const money = (sign: string) =>
      templates({
        names: { n: "number" },
        output: "text",
        formats: { money: { for: "number", write: (value) => sign + value } },
        locale: "en-US",
        timeZone: "UTC",
      }).compile('{{n as "money"}}');
    expect(() => toModule({ us: money("$"), eu: money("€") }, { formats: "x" })).toThrow(
      'The engine of "eu" has another format "money"',
    );
    const formats: Record<string, any> = { money: { for: "number", write: String } };
    const from = () =>
      templates({
        names: { n: "number" },
        output: "text",
        formats,
        locale: "en-US",
        timeZone: "UTC",
      }).compile("x");
    const before = from();
    formats["money"] = { for: "number", write: () => "changed" };
    expect(() => toModule({ before, after: from() }, { formats: "x" })).toThrow("another format");
    formats["money"] = { for: "text", write: String };
    expect(() => toModule({ before, after: from() }, { formats: "x" })).toThrow("another format");
    const shared = money("$");
    expect(() => toModule({ one: shared, two: shared }, { formats: "x" })).not.toThrow();
  });

  test("thousands of branches side by side", async () => {
    const many = `{{if a is "0"}}0${Array.from({ length: 3000 }, (_, index) => `{{else if a is "${index + 1}"}}${index + 1}`).join("")}{{/if}}`;
    const page = engineFor("text", "report").compile(many);
    expect((await load({ page })).page.render({ a: "3000" })).toEqual({ ok: true, text: "3000" });
  });

  test("says what is wrong with its input", () => {
    expect(() => toModule({ x: {} })).toThrow('"x" is not a template that Wordbrace made.');
    expect(() => toModule({ x: engine.compile("x") })).toThrow("has formats of its own (loud)");
  });
});

describe("the plugin", () => {
  const build = async (source: string) => {
    const name = `site-${files++}`;
    const api = JSON.stringify(path.join(import.meta.dir, "../src/index.ts"));
    await Bun.write(
      path.join(folder, `${name}.ts`),
      `import { templates } from ${api};
const titles = templates({ names: { last: "text", first: "text" }, output: "line", locale: "en-US", timeZone: "UTC" });
export const title = titles.compile(${JSON.stringify(source)});`,
    );
    const main = path.join(folder, `${name}-main.ts`);
    await Bun.write(
      main,
      `import { title } from "./${name}.ts"; export const run = (v) => title.render(v);`,
    );
    return Bun.build({
      entrypoints: [main],
      minify: true,
      plugins: [wordbrace(path.join(folder, `${name}.ts`), { runtime })],
      throw: false,
    });
  };

  test("puts functions in place of the templates, without the reader and the checker", async () => {
    const result = await build("{{last}}, {{first}}");
    expect(result.success).toBe(true);
    const code = await result.outputs[0]!.text();
    expect(code).not.toContain("Did you mean");
    const file = path.join(folder, `bundle-${files++}.mjs`);
    await Bun.write(file, code);
    const { run } = await import(file);
    expect(run({ last: "Lee", first: "Ann" })).toEqual({ ok: true, text: "Lee, Ann" });
    expect(run({ last: "Lee" }).problems[0].message).toBe('There is no value for "first".');
  });

  test("finds a file in a folder that starts with a dot", async () => {
    const inside = path.join(folder, ".config");
    const api = JSON.stringify(path.join(import.meta.dir, "../src/index.ts"));
    await Bun.write(
      path.join(inside, "titles.ts"),
      `import { templates } from ${api}; export const title = templates({ names: {}, output: "text", locale: "en-US", timeZone: "UTC" }).compile("found");`,
    );
    const main = path.join(folder, "dot-main.ts");
    await Bun.write(main, 'export { title } from "./.config/titles.ts";');
    const file = path.relative(process.cwd(), path.join(inside, "titles.ts"));
    const plugins = [wordbrace(file, { runtime })];
    const code = await (await Bun.build({ entrypoints: [main], plugins })).outputs[0]!.text();
    expect(code).toContain("built(");
  });

  test("follows links, also when they change between two builds", async () => {
    const api = JSON.stringify(path.join(import.meta.dir, "../src/index.ts"));
    const link = path.join(folder, "link");
    const main = path.join(folder, "link-main.ts");
    await Bun.write(main, 'export { title } from "./link/titles.ts";');
    const plugins = [wordbrace(path.join(link, "titles.ts"), { runtime })];
    for (const name of ["one", "two"]) {
      const real = path.join(folder, `real-${name}`);
      await Bun.write(
        path.join(real, "titles.ts"),
        `import { templates } from ${api}; process.send?.("ready"); export const title = templates({ names: {}, output: "text", locale: "en-US", timeZone: "UTC" }).compile("text ${name}");`,
      );
      rmSync(link, { force: true });
      symlinkSync(real, link);
      const code = await (await Bun.build({ entrypoints: [main], plugins })).outputs[0]!.text();
      expect(code).toContain("built(");
    }
  });

  test("every build reads the files as they are", async () => {
    const file = path.join(folder, "changing.ts");
    const api = JSON.stringify(path.join(import.meta.dir, "../src/index.ts"));
    const main = path.join(folder, "changing-main.ts");
    await Bun.write(main, 'export { title } from "./changing.ts";');
    const buildNow = async (source: string): Promise<string> => {
      await Bun.write(
        file,
        `import { templates } from ${api};
console.log("printed by the file");
process.on("exit", () => console.log("printed at the end"));
setInterval(() => {}, 1000);
export const title = templates({ names: {}, output: "text", locale: "en-US", timeZone: "UTC" }).compile("${source}");`,
      );
      const plugins = [wordbrace(file, { runtime })];
      return (await Bun.build({ entrypoints: [main], plugins })).outputs[0]!.text();
    };
    expect(await buildNow("one one")).toContain("one one");
    expect(await buildNow("two two")).toContain("two two");
  });

  test("a mistake in a template stops the build", async () => {
    const result = await build("{{last}}, {{frist}}").catch((error: unknown) => ({
      success: false,
      logs: [error],
    }));
    expect(result.success).toBe(false);
    expect(result.logs.map(String).join()).toContain('There is no "frist". Did you mean "first"?');
  });
});
