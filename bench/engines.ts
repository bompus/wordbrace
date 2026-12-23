import { Template } from "@huggingface/jinja";
import { Eta } from "eta";
import goatee from "goatee";
import Handlebars from "handlebars";
import { Liquid } from "liquidjs";
import { compile as micromustache } from "micromustache";
import * as modelLanguage from "model-language";
import Mustache from "mustache";
import * as tempura from "tempura";
import { templates } from "../src/index.ts";
import type { CaseName, Data } from "./cases.ts";

export type Group = "stored" | "generated";
type Render = (data: Data) => string;

export interface Engine {
  readonly name: string;
  readonly group: Group;
  /** Engines that write HTML as it comes do less work, and are shown apart. */
  readonly escapes: boolean;
  /** Reads a template from its text, without anything kept from the last time. */
  readonly read: (source: string, name: CaseName) => Render;
  readonly templates: Partial<Record<CaseName, string>>;
}

interface Style {
  readonly value: (name: string) => string;
  readonly item: (name: string) => string;
  readonly fallback: string;
  readonly ifApproved: string;
  readonly otherwise: string;
  readonly endIf: string;
  readonly each: string;
  readonly endEach: string;
}

/** The same templates in the style of each engine. */
function write(style: Style): Record<CaseName, string> {
  const { value, item } = style;
  const list = `<p>Hello ${value("first_name")},</p><ul>${style.each}<li>${item("name")}: grade ${item("grade")}</li>${style.endEach}</ul>`;
  return {
    title: `${value("first_name")} at ${value("school")}, ${value("start_date")}`,
    link: `https://school.example/s/${value("id")}/edit`,
    condition: `<p>Hello ${style.fallback},</p>${style.ifApproved}<p>Your place is confirmed. School starts on ${value("start_date")}.</p>${style.otherwise}<p>We still wait for your papers.</p>${style.endIf}<p>See you soon at ${value("school")}!</p>`,
    list10: list,
    list1000: list,
  };
}

const braces = (name: string): string => `{{${name}}}`;

const names = {
  first_name: "text",
  nickname: { kind: "text", optional: true },
  school: "text",
  start_date: "text",
  approved: "yes-no",
  id: "text",
  students: { list: { name: "text", grade: "number" }, optional: true },
} as const;
const place = { locale: "en-US", timeZone: "UTC" };
const wordbraceHtml = templates({ names, output: "html", ...place });
const wordbraceUrl = templates({ names, output: "url", ...place });

const wordbrace: Omit<Engine, "name"> = {
  group: "stored",
  escapes: true,
  read: (source, name) => {
    const template = (name === "link" ? wordbraceUrl : wordbraceHtml).compile(source);
    return (data) => {
      const result = template.render(data);
      if (!result.ok) {
        throw new Error(result.problems[0]?.message);
      }
      return result.text;
    };
  },
  templates: write({
    value: braces,
    item: (name) => `{{student.${name}}}`,
    fallback: "{{nickname or first_name}}",
    ifApproved: "{{if approved}}",
    otherwise: "{{else}}",
    endIf: "{{/if}}",
    each: "{{each student in students}}",
    endEach: "{{/each}}",
  }),
};

// With its limits, as the rules ask: characters to read, milliseconds, and memory.
const liquid = new Liquid({
  outputEscape: "escape",
  ownPropertyOnly: true,
  parseLimit: 100_000,
  renderLimit: 1000,
  memoryLimit: 10_000_000,
});
const eta = new Eta({ autoTrim: false });
const liquidStyle: Style = {
  value: braces,
  item: (name) => `{{student.${name}}}`,
  fallback: "{{nickname | default: first_name}}",
  ifApproved: "{% if approved %}",
  otherwise: "{% else %}",
  endIf: "{% endif %}",
  each: "{% for student in students %}",
  endEach: "{% endfor %}",
};
const handlebarsStyle: Style = {
  value: braces,
  item: braces,
  fallback: "{{#if nickname}}{{nickname}}{{else}}{{first_name}}{{/if}}",
  ifApproved: "{{#if approved}}",
  otherwise: "{{else}}",
  endIf: "{{/if}}",
  each: "{{#each students}}",
  endEach: "{{/each}}",
};
const mustacheTemplates = write({
  value: braces,
  item: braces,
  fallback: "{{#nickname}}{{nickname}}{{/nickname}}{{^nickname}}{{first_name}}{{/nickname}}",
  ifApproved: "{{#approved}}",
  otherwise: "{{/approved}}{{^approved}}",
  endIf: "{{/approved}}",
  each: "{{#students}}",
  endEach: "{{/students}}",
});
const encoded = (name: string): string => `{{%${name}}}`;
const etaValue = (name: string): string => `<%= it.${name} %>`;
const tempuraTemplates = write({
  ...handlebarsStyle,
  item: (name) => `{{student.${name}}}`,
  fallback: "{{#if nickname}}{{nickname}}{{#else}}{{first_name}}{{/if}}",
  otherwise: "{{#else}}",
  each: "{{#each students as student}}",
});
const tempuraNames = "{{#expect first_name,nickname,school,start_date,approved,id,students}}";

export const ENGINES: readonly Engine[] = [
  { name: "Wordbrace", ...wordbrace },
  { name: "Wordbrace again", ...wordbrace },
  {
    name: "@huggingface/jinja",
    group: "stored",
    escapes: false,
    read: (source) => {
      const template = new Template(source);
      return (data) => template.render(data);
    },
    templates: write({
      ...liquidStyle,
      value: (name) => `{{ ${name} }}`,
      item: (name) => `{{ student.${name} }}`,
      fallback: "{{ nickname or first_name }}",
    }),
  },
  {
    name: "Goatee",
    group: "stored",
    escapes: true,
    read: (source) => (data) => goatee.fill(source, data),
    templates: write({
      value: encoded,
      item: encoded,
      fallback: "{{:nickname}}{{%nickname}}{{?}}{{%first_name}}{{/nickname}}",
      ifApproved: "{{:approved}}",
      otherwise: "{{?}}",
      endIf: "{{/approved}}",
      each: "{{#students}}",
      endEach: "{{/students}}",
    }),
  },
  {
    name: "LiquidJS",
    group: "stored",
    escapes: true,
    read: (source) => {
      const template = liquid.parse(source);
      return (data) => String(liquid.renderSync(template, data));
    },
    templates: write(liquidStyle),
  },
  {
    name: "micromustache",
    group: "stored",
    escapes: false,
    read: (source) => {
      const template = micromustache(source);
      return (data) => template.render(data);
    },
    templates: {
      title: "{{first_name}} at {{school}}, {{start_date}}",
      link: "https://school.example/s/{{id}}/edit",
    },
  },
  {
    name: "model-language",
    group: "stored",
    escapes: false,
    read: (source) => {
      const { ast } = modelLanguage.parse(source);
      return (data) => modelLanguage.render(ast, { ...data }, []).text;
    },
    templates: write({
      ...liquidStyle,
      ifApproved: "{{if approved}}",
      otherwise: "{{else}}",
      endIf: "{{/if}}",
      each: "{{for student in students}}",
      endEach: "{{/for}}",
    }),
  },
  {
    name: "Mustache",
    group: "stored",
    escapes: true,
    read: (source) => {
      Mustache.clearCache();
      Mustache.parse(source);
      return (data) => Mustache.render(source, data);
    },
    templates: mustacheTemplates,
  },
  {
    name: "Eta",
    group: "generated",
    escapes: true,
    read: (source) => {
      const render = eta.compile(source);
      return (data) => render.call(eta, data);
    },
    templates: write({
      value: etaValue,
      item: (name) => `<%= student.${name} %>`,
      fallback: "<%= it.nickname || it.first_name %>",
      ifApproved: "<% if (it.approved) { %>",
      otherwise: "<% } else { %>",
      endIf: "<% } %>",
      each: "<% for (const student of it.students) { %>",
      endEach: "<% } %>",
    }),
  },
  {
    name: "Handlebars",
    group: "generated",
    escapes: true,
    read: (source) => {
      const render = Handlebars.compile(source);
      return (data) => render(data);
    },
    templates: write(handlebarsStyle),
  },
  {
    name: "Tempura",
    group: "generated",
    escapes: true,
    read: (source) => {
      const render = tempura.compile(tempuraNames + source);
      return (data) => String(render(data));
    },
    templates: tempuraTemplates,
  },
];
