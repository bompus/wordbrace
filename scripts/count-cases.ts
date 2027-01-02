// What count-case.ts and the benchmark of a release render, with the dist/ of any version. Runs in Bun and in Node.
import { rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { toModule as ToModule } from "../src/build.ts";
import type { templates as Templates } from "../src/index.ts";

const mail = (last: string): string =>
  `<style>p { margin: 0 }</style>${'<table width="600" style="margin:0"><tr><td style="padding:0 24px">Hello {{first_name}},</td></tr></table>'.repeat(8)}${last}`;
const each = (row: string): string => `{{each row in rows}}${row}{{/each}}`;
const item = each("<li>{{row.name}}: grade {{row.grade}}</li>");
export const CASES = {
  title: { output: "text", text: "{{first_name}} at {{school}}", rows: 0 },
  fallback: { output: "text", text: 'Hello {{nickname or "there"}}', rows: 0 },
  address: { output: "url", text: "https://school.example/s/{{id}}/edit", rows: 0 },
  link: { output: "html", text: '<a href="{{site}}">Open</a>', rows: 0 },
  date: { output: "text", text: '{{start as "long date"}}', rows: 0 },
  condition: {
    output: "html",
    text: "<p>Hello {{nickname or first_name}},</p>{{if approved}}<p>Confirmed.</p>{{else}}<p>Waiting.</p>{{/if}}<p>{{school}}</p>",
    rows: 0,
  },
  "empty fallback": { output: "text", text: 'Hello {{nickname or ""}}', rows: 0 },
  designed: {
    output: "html",
    text: mail('<a href="https://school.example/s/{{id}}/edit" style="color:#fff">Open</a>'),
    rows: 0,
  },
  "10 items": { output: "html", text: item, rows: 10 },
  "1,000 items": { output: "html", text: item, rows: 1000 },
  "1,000 addresses": {
    output: "html",
    text: each('<a href="/s/{{row.slug}}/x">{{row.name}}</a>'),
    rows: 1000,
  },
  "1,000 links": {
    output: "html",
    text: each('<a href="{{row.site}}">{{row.name}}</a>'),
    rows: 1000,
  },
  "1,000 fallbacks": { output: "html", text: each("<p>{{row.note or row.name}}</p>"), rows: 1000 },
} as const;

export const names = {
  first_name: "text",
  nickname: { kind: "text", optional: true },
  school: "text",
  id: "text",
  approved: "yes-no",
  start: "date",
  site: "link",
  rows: {
    list: {
      name: "text",
      grade: "number",
      slug: "text",
      site: "link",
      note: { kind: "text", optional: true },
    },
  },
} as const;

export const valuesWith = (rows: number) => ({
  first_name: "Ann & Bo",
  nickname: "",
  school: "North <Hill",
  id: "a1b2",
  approved: true,
  start: "2027-01-05T10:20:30.123Z",
  site: "https://school.example/start?x=1",
  rows: Array.from({ length: rows }, (_, index) => ({
    name: `Student & ${index}`,
    grade: index % 12,
    slug: `${index % 2 === 0 ? "a b" : "ab"}${index}`,
    site: `https://school.example/s/${index}`,
    note: index % 3 === 0 ? "ok" : undefined,
  })),
});

const range = Array.from({ length: 1000 }, (_, index) => index);
const addressOf = (index: number): string => `${index % 2 === 0 ? "a%20b" : "ab"}${index}`;
/** What each case writes, without Wordbrace, so that a version cannot get faster by leaving work out. */
export const EXPECTED: Readonly<Record<keyof typeof CASES, string>> = {
  title: "Ann & Bo at North <Hill",
  fallback: "Hello there",
  address: "https://school.example/s/a1b2/edit",
  link: '<a href="https://school.example/start?x=1">Open</a>',
  date: "January 5, 2027",
  condition: "<p>Hello Ann &amp; Bo,</p><p>Confirmed.</p><p>North &lt;Hill</p>",
  "empty fallback": "Hello ",
  designed: CASES.designed.text
    .replaceAll("{{first_name}}", "Ann &amp; Bo")
    .replace("{{id}}", "a1b2"),
  "10 items": range
    .slice(0, 10)
    .map((index) => `<li>Student &amp; ${index}: grade ${index % 12}</li>`)
    .join(""),
  "1,000 items": range
    .map((index) => `<li>Student &amp; ${index}: grade ${index % 12}</li>`)
    .join(""),
  "1,000 addresses": range
    .map((index) => `<a href="/s/${addressOf(index)}/x">Student &amp; ${index}</a>`)
    .join(""),
  "1,000 links": range
    .map((index) => `<a href="https://school.example/s/${index}">Student &amp; ${index}</a>`)
    .join(""),
  "1,000 fallbacks": range
    .map((index) => `<p>${index % 3 === 0 ? "ok" : `Student &amp; ${index}`}</p>`)
    .join(""),
};

export const textOf = (result: { readonly ok: boolean; readonly text?: string }): string => {
  if (!result.ok || result.text === undefined) {
    throw new Error("Wordbrace gave no text");
  }
  return result.text;
};

let loads = 0;

/** The ways to render a case, after a check of what each one writes. */
export async function load(
  dist: string,
  name: keyof typeof CASES,
): Promise<Record<string, () => string>> {
  const { output, text, rows } = CASES[name];
  const { templates }: { templates: typeof Templates } = await import(path.join(dist, "index.js"));
  const { toModule }: { toModule: typeof ToModule } = await import(path.join(dist, "build.js"));
  const engine = templates({ names, output, locale: "en-US", timeZone: "UTC", keep: 0 });
  const values = valuesWith(rows);
  const template = engine.compile(text);
  // A module is loaded once for each name, so each case needs a name of its own.
  const file = path.join(dist, `count-${process.pid}-${loads++}.mjs`);
  writeFileSync(file, toModule({ template }, { runtime: path.join(dist, "runtime.js") }));
  const built: { template: typeof template } = await import(file);
  rmSync(file);
  const ways = {
    first: () => textOf(engine.compile(text).render(values)),
    again: () => textOf(template.render(values)),
    built: () => textOf(built.template.render(values)),
  };
  for (const [way, render] of Object.entries(ways)) {
    if (render() !== EXPECTED[name]) {
      throw new Error(`${name}, ${way}: wrong text`);
    }
  }
  return ways;
}

export const isCase = (name: string): name is keyof typeof CASES => Object.hasOwn(CASES, name);
