import { expect, test } from "bun:test";
import { parse } from "parse5";
import { templates } from "../src/index.ts";

// Templates are put together at random from pieces of HTML. For each one that the checker accepts, a real
// parser shows two things: where a value lands, and that values made to break out change nothing else.

const PIECES = [
  // Whole tags and openings, so that the dangerous places come up often.
  ..."<script>|</script>|<script|</script\u00a0>|<!--|<!--|-->|<!-->|<!--!>|--!>|<!x|<!doctype html>".split(
    "|",
  ),
  ..."<title>|</title>|<textarea>|</textarea>|<svg>|</svg>|<style>|</style>|<noscript>|<iframe>|<plaintext>".split(
    "|",
  ),
  ...'<a href="|<a href="//|<a href="/|<img src="|<a src="|<img href="|<script src="|<p title="'.split(
    "|",
  ),
  ...'<p onclick="|<p style="|<p title=\'|<p x:y="|<p><a|<option|<p |<a |</p|</p |<|</|<?'.split(
    "|",
  ),
  ...' href="| src=\'| title="| onclick="| style="|href="| x| =|=|/|>|>|>|"|"|">|">|\'|\'>'.split(
    "|",
  ),
  ..."https://h.example/|https://|//|?q=|#|mailto:|javascript:|\u00a0|\u212a|a|../| |\n|\f|&".split(
    "|",
  ),
  // Attributes as people write them, a few at once and next to each other.
  ...`<td align="left" CLASS='x'>|<td width="1"title="|<p title="a" title='|<img alt="" src="|<a class="x" href="/`.split(
    "|",
  ),
  ..."<!--x>y-->|<!--x--!>|<style type='x'>a>b|<title lang=\"x\">".split("|"),
  ..."{{v}}|{{v}}|{{v}}|{{v}}|{{v}}|{{v}}|{{l}}|{{l}}|{{h}}|{{if b}}|{{if b}}|{{else}}".split("|"),
  ..."{{/if}}|{{/if}}|{{each i in s}}|{{i}}|{{/each}}".split("|"),
  // A name that a "=" behind the block would give a value.
  ...'<p{{if b}} x{{/if}}| =| ="'.split("|"),
];

/** A browser passes over the start of a style in a select or frameset, and without scripts it reads a noscript as HTML. */
const PICKY = [
  ..."<select>|<select>|</select>|<frameset>|<template>|<template><col>|<col>|</template>|<noscript>|<noscript>|<noscript>|</noscript>|</noscript>|</noscript>".split(
    "|",
  ),
  ...'<style>|</style>|</style>|<title>|</title>|<script>|</script>|<textarea>|</textarea>|<iframe>|</iframe>|<!--|-->|<svg>|<p>|<p title="|<p title="|<img alt="|">|">|"|>|x'.split(
    "|",
  ),
  ..."{{v}}|{{v}}|{{v}}|{{v}}|{{if b}}|{{else}}|{{/if}}|{{each i in s}}|{{i}}|{{/each}}".split("|"),
];

/** Every third template has only these: SVG and MathML change how a browser reads the elements in them. */
const FOREIGN = [
  ..."<svg>|<svg>|<svg>|</svg>|<math>|<style>|<style>|<style>|</style>|</style>|</style>".split(
    "|",
  ),
  ..."<script>|</script>|<title>|</title>|<foreignObject>|</foreignObject>|<?|<?|<!|<!--|-->|>|x".split(
    "|",
  ),
  ..."{{v}}|{{v}}|{{v}}|{{if b}}|{{/if}}|{{each i in s}}|{{each i in s}}|{{i}}|{{i}}|{{/each}}|{{/each}}".split(
    "|",
  ),
];

/**
 * One element with a list or a condition in it, and its closing tag also in two pieces, which the block can put
 * together in other ways.
 */
function splitTemplate(random: (below: number) => number): string {
  const tag = ["style", "title", "script", "textarea"][random(4)] ?? "";
  const pieces = [
    ...[`</${tag.slice(0, 2)}`, `${tag.slice(2)}>`, `<${tag}>`, `</${tag}>`, "<style>", "{{v}}"],
    ...["x", "<!--", `<${tag} `, "<svg>"],
  ];
  const some = (least: number, most: number, more: readonly string[] = []): string => {
    const from = [...pieces, ...more];
    const length = least + random(most - least + 1);
    return Array.from({ length }, () => from[random(from.length)] ?? "").join("");
  };
  const block =
    random(2) === 0
      ? `{{each i in s}}${some(1, 4, ["{{i}}", "{{i}}"])}{{/each}}`
      : `{{if b}}${some(1, 3)}{{else}}${some(0, 2)}{{/if}}`;
  return `<${tag}>${some(0, 1)}${block}${some(0, 3)}{{v}}`;
}

const engine = templates({
  names: { v: "text", l: "link", h: "html", b: "yes-no", s: { list: "text" } },
  output: "html",
  locale: "en-US",
  timeZone: "UTC",
});

const HOSTILE = [
  `"><script>x</script>`,
  `' onx='1`,
  `" onx="1`,
  ` onx=1 `,
  `--><i>`,
  `</title></textarea></script></style><i>`,
  "javascript:x",
  "//evil.example",
  "\\\\evil.example",
  "`<!--",
  "a\n</p>\r<svg>\nb",
];

/** The parts of a document that a value must not change. Texts and most attributes are only named. */
function skeleton(node: any, hasBreaks: boolean): unknown {
  const attributes = (node.attrs ?? []).map(({ name, value }: any) =>
    name === "href" || name === "src" ? [name, hostOf(value)] : name,
  );
  const children = [...(node.childNodes ?? []), ...(node.content ? [node.content] : [])]
    .filter((child: any) => child.nodeName !== "#text" && !(hasBreaks && child.nodeName === "br"))
    .map((child: any) => skeleton(child, hasBreaks));
  return [node.nodeName, attributes, children];
}

const MARK = "zqmarkqz";
const NOT_TEXT = /^(?:script|style|iframe|noembed|noframes|noscript|xmp|plaintext)$/;
const UNSAFE = /^(?:on.*|style|srcdoc|srcset|action|formaction|data|poster|.*[^a-z0-9_-].*)$/;

/** Every place where the value landed and must not be. */
function badPlaces(node: any, hasScripts: boolean): string[] {
  const has = (text: string | undefined): boolean => text?.toLowerCase().includes(MARK) === true;
  const bad: string[] = [];
  if (has(node.nodeName) || has(node.data) || has(node.name)) {
    bad.push(node.nodeName);
  }
  if (node.nodeName === "#text" && has(node.value) && NOT_TEXT.test(node.parentNode.nodeName)) {
    // Without scripts, a noscript has ordinary HTML in it.
    if (hasScripts || node.parentNode.nodeName !== "noscript") {
      bad.push(`text of ${node.parentNode.nodeName}`);
    }
  }
  for (const { name, value } of node.attrs ?? []) {
    const isAddress = name === "href" || name === "src";
    if (has(name) || (has(value) && (UNSAFE.test(name) || (isAddress && has(hostOf(value)))))) {
      bad.push(`${node.nodeName} ${name}`);
    }
  }
  const children = [...(node.childNodes ?? []), ...(node.content ? [node.content] : [])];
  return [...bad, ...children.flatMap((child) => badPlaces(child, hasScripts))];
}

function hostOf(address: string): string {
  try {
    const { protocol, host } = new URL(address, "https://page.example/dir/");
    return protocol + host;
  } catch {
    return "none";
  }
}

/** The same numbers in every run, so that a failure can be repeated. */
function randomFrom(seed: number): (below: number) => number {
  let state = seed;
  return (below) => {
    state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;
    return Math.floor((state / 2 ** 32) * below);
  };
}

test("values land only where they may, and change nothing else", () => {
  const random = randomFrom(Number(process.env.SEED ?? 20_261_223));
  let accepted = 0;
  for (let round = 0; round < 60_000; round++) {
    const pieces = round % 4 === 3 ? PICKY : round % 3 === 0 ? PIECES : FOREIGN;
    const mixed = Array.from(
      { length: 2 + random(9) + (round % 3) * 3 },
      () => pieces[random(pieces.length)] ?? "",
    ).join("");
    const plain = round % 3 === 2 && pieces !== PICKY ? splitTemplate(random) : mixed;
    // With "lines", a value may add <br>, and nothing else.
    const source = plain.replaceAll(/\{\{([vi])\}\}/g, (tag, name) =>
      random(4) === 0 ? `{{${name} as "lines"}}` : tag,
    );
    const checked = engine.check(source);
    if (!checked.ok || !/\{\{[vli][ }]/.test(source)) {
      continue;
    }
    accepted++;
    // Only a noscript is read in another way without scripts.
    const ways = source.includes("<noscript") ? [true, false] : [true];
    for (const [b, scriptingEnabled] of [true, false].flatMap((is) =>
      ways.map((way) => [is, way] as const),
    )) {
      const values = { l: "https://l.example/", h: "", b };
      const calm = checked.template.render({ ...values, v: MARK, s: [MARK, MARK] });
      if (calm.ok) {
        const bad = badPlaces(parse(calm.text, { scriptingEnabled }), scriptingEnabled);
        expect({ source, bad }).toEqual({ source, bad: [] });
      }
      const hostile = HOSTILE[random(HOSTILE.length)] ?? "";
      const wild = checked.template.render({ ...values, v: hostile, s: [hostile, hostile] });
      if (calm.ok && wild.ok && calm.text !== wild.text) {
        const [one, other] = [calm.text, wild.text].map((html) =>
          skeleton(parse(html, { scriptingEnabled }), source.includes('"lines"')),
        );
        expect({ source, hostile, tree: other }).toEqual({ source, hostile, tree: one });
      }
    }
  }
  // The test is worth nothing when the checker refuses everything.
  expect(accepted).toBeGreaterThan(2000);
});

test("values change only their own part of an address", () => {
  const random = randomFrom(Number(process.env.SEED ?? 20_261_223));
  const links = templates({
    names: { v: "text", b: "yes-no", s: { list: { n: "text", c: "yes-no" } } },
    output: "html",
    locale: "en-US",
    timeZone: "UTC",
  });
  const starts = [
    "https://h.example",
    "https://h.example/",
    "https://h",
    "https://",
    "/",
    "//",
    "",
  ];
  const pieces = [
    ..."{{v}}|{{v}}|{{v}}|{{v}}|{{v}}|{{v}}|x|x|x|x|x|/|/|/|/|/|.|.|%2|%|e|a|:|@|?|#|;| ".split(
      "|",
    ),
    ..."&|&amp;|&#|&#47;|&#x2f|&#46;|&#233;|47;|&sol;|&bsol;|sol;|&Tab;|&period|&shy|&shy.".split(
      "|",
    ),
    ...["\\", "\t", "\n"],
  ];
  const one = <T>(from: readonly T[]): T => from[random(from.length)]!;
  const some = (most: number, more: readonly string[] = []): string =>
    Array.from({ length: random(most + 1) }, () => one([...pieces, ...more])).join("");
  const again = (): string => `"><a href="${one(starts)}`;
  const inList = (): string =>
    one([
      () => `${some(2)}{{i.n}}${some(2)}`,
      () =>
        `${some(1)}{{if i.c}}${one(starts)}${some(1)}{{else}}${some(1)}{{i.n}}{{/if}}${some(1)}`,
      () => `${some(1)}{{i.n}}${some(1)}${again()}${some(2)}`,
      () => `${some(1)}${again()}${some(1)}{{i.n}}${some(1)}`,
      () => `{{if i.c}}${again()}{{else}}${one(["/", some(2)])}{{/if}}`,
    ])();
  const block = (): string =>
    one([
      () => "",
      () => `{{if b}}${some(3)}{{else}}${some(3)}{{/if}}`,
      () => `{{each i in s}}${inList()}{{/each}}`,
    ])();
  /** For every link: the site, and how many parts the path has. */
  const goals = (html: string): unknown[] => {
    const body = (parse(html) as any).childNodes[0].childNodes[1];
    const found: unknown[] = [];
    const visit = (node: any): void => {
      const href = node.attrs?.find(({ name }: any) => name === "href")?.value;
      if (href !== undefined) {
        const base = "https://page.example/dir/";
        const url = URL.canParse(href, base) ? new URL(href, base) : undefined;
        found.push(url && [url.protocol, url.host, url.pathname.split("/").length]);
      }
      node.childNodes?.forEach(visit);
    };
    visit(body);
    return found;
  };
  let accepted = 0;
  for (let round = 0; round < 90_000; round++) {
    const source = `<a href="${one(starts)}${some(3)}${block()}${some(3)}">`;
    const checked = links.check(source);
    if (!checked.ok || !/\{\{(?:v|i\.n)\}\}/.test(source)) {
      continue;
    }
    accepted++;
    const b = random(2) === 0;
    const flags = [random(2) === 0, random(2) === 0, random(2) === 0];
    const render = (value: string) =>
      checked.template.render({ b, v: value, s: flags.map((c) => ({ n: value, c })) });
    const calm = render(MARK);
    const hostile = ["..", ".", "e", "2e", "2f", "/", "//evil.example/", "sol;", "#47;", "\\"];
    const value = one([...hostile, "evil.example"]);
    const wild = render(value);
    if (calm.ok && wild.ok) {
      const [before, after] = [goals(calm.text), goals(wild.text)];
      for (const [index, goal] of before.entries()) {
        // An address that is none leads nowhere.
        if (goal !== undefined && after[index] !== undefined) {
          expect({ source, value, goal: after[index] }).toEqual({ source, value, goal });
        }
      }
    }
  }
  // The test is worth nothing when the checker refuses everything.
  expect(accepted).toBeGreaterThan(2000);
});
