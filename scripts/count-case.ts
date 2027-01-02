// Renders one case many times, for scripts/count.ts, which counts the instructions of this process. Runs in Bun and in
// Node, with the dist/ of any version: `<dist> <case> <first|again|built> <renders>`. With 0 renders, it does only
// what comes before them.
import { rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { toModule as ToModule } from "../src/build.ts";
import type { templates as Templates } from "../src/index.ts";

type Run = (
  dist: string,
  source: {
    readonly output: "html" | "text" | "url";
    readonly text: string;
    readonly rows: number;
  },
) => Promise<Record<string, () => string>>;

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

export const textOf = (result: { readonly ok: boolean; readonly text?: string }): string => {
  if (!result.ok || result.text === undefined) {
    throw new Error("Wordbrace gave no text");
  }
  return result.text;
};

let loads = 0;

export const load: Run = async (dist, { output, text, rows }) => {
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
  return {
    first: () => textOf(engine.compile(text).render(values)),
    again: () => textOf(template.render(values)),
    built: () => textOf(built.template.render(values)),
  };
};

if (import.meta.main) {
  const [dist = "", name = "", mode = "", renders = "0"] = process.argv.slice(2);
  const found = Object.entries(CASES).find(([one]) => one === name)?.[1];
  const render = found && (await load(dist, found))[mode];
  if (render === undefined) {
    throw new Error(`There is no case "${name}", ${mode}.`);
  }
  // In 100 parts, so that the runtime can compile the code between them.
  let used = 0;
  for (let part = 0; part < 100; part++) {
    for (let turn = 0; turn < Number(renders) / 100; turn++) {
      used += render().charCodeAt(3);
    }
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });
  }
  if (used === 0 && Number(renders) > 0) {
    throw new Error("nothing was rendered");
  }
}
