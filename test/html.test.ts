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
  ..."{{v}}|{{v}}|{{v}}|{{v}}|{{v}}|{{v}}|{{l}}|{{l}}|{{h}}|{{if b}}|{{if b}}|{{else}}".split("|"),
  ..."{{/if}}|{{/if}}|{{each i in s}}|{{i}}|{{/each}}".split("|"),
];

/** Every second template has only these: SVG and MathML change how a browser reads the elements in them. */
const FOREIGN = [
  ..."<svg>|<svg>|</svg>|<math>|</math>|<|svg>|<style>|<style>|</style>|</style>|<script>|</script>".split(
    "|",
  ),
  ..."<title>|</title>|<desc>|</desc>|<foreignObject>|</foreignObject>|<mi>|<textarea>|</textarea>".split(
    "|",
  ),
  ...'<?|<!|<!--|-->|<![CDATA[|]]>|>|/|<p>|<p title="|">|a < b|x'.split("|"),
  ..."{{v}}|{{v}}|{{v}}|{{if b}}|{{else}}|{{/if}}|{{/if}}|{{each i in s}}|{{each i in s}}|{{i}}|{{/each}}|{{/each}}".split(
    "|",
  ),
];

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
];

/** The parts of a document that a value must not change. Texts and most attributes are only named. */
function skeleton(node: any): unknown {
  const attributes = (node.attrs ?? []).map(({ name, value }: any) =>
    name === "href" || name === "src" ? [name, hostOf(value)] : name,
  );
  const children = [...(node.childNodes ?? []), ...(node.content ? [node.content] : [])]
    .filter((child: any) => child.nodeName !== "#text")
    .map(skeleton);
  return [node.nodeName, attributes, children];
}

const MARK = "zqmarkqz";
const NOT_TEXT = /^(?:script|style|iframe|noembed|noframes|noscript|xmp|plaintext)$/;
const UNSAFE = /^(?:on.*|style|srcdoc|srcset|action|formaction|data|poster|.*[^a-z0-9_-].*)$/;

/** Every place where the value landed and must not be. */
function badPlaces(node: any): string[] {
  const has = (text: string | undefined): boolean => text?.toLowerCase().includes(MARK) === true;
  const bad: string[] = [];
  if (has(node.nodeName) || has(node.data) || has(node.name)) {
    bad.push(node.nodeName);
  }
  if (node.nodeName === "#text" && has(node.value) && NOT_TEXT.test(node.parentNode.nodeName)) {
    bad.push(`text of ${node.parentNode.nodeName}`);
  }
  for (const { name, value } of node.attrs ?? []) {
    const isAddress = name === "href" || name === "src";
    if (has(name) || (has(value) && (UNSAFE.test(name) || (isAddress && has(hostOf(value)))))) {
      bad.push(`${node.nodeName} ${name}`);
    }
  }
  const children = [...(node.childNodes ?? []), ...(node.content ? [node.content] : [])];
  return [...bad, ...children.flatMap(badPlaces)];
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
    const pieces = round % 2 === 0 ? PIECES : FOREIGN;
    const source = Array.from(
      { length: 2 + random(9) + (round % 2) * 3 },
      () => pieces[random(pieces.length)] ?? "",
    ).join("");
    const checked = engine.check(source);
    if (!checked.ok || checked.template.uses.every((name) => name === "b" || name === "s")) {
      continue;
    }
    accepted++;
    for (const b of [true, false]) {
      const values = { l: "https://l.example/", h: "", b };
      const calm = checked.template.render({ ...values, v: MARK, s: [MARK, MARK] });
      if (calm.ok) {
        const bad = badPlaces(parse(calm.text));
        expect({ source, bad }).toEqual({ source, bad: [] });
      }
      const hostile = HOSTILE[random(HOSTILE.length)] ?? "";
      const wild = checked.template.render({ ...values, v: hostile, s: [hostile, hostile] });
      if (calm.ok && wild.ok && calm.text !== wild.text) {
        const [one, other] = [calm.text, wild.text].map((html) => skeleton(parse(html)));
        expect({ source, hostile, tree: other }).toEqual({ source, hostile, tree: one });
      }
    }
  }
  // The test is worth nothing when the checker refuses everything.
  expect(accepted).toBeGreaterThan(2000);
});
