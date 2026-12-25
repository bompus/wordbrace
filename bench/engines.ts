// Every engine is loaded only when it is used, so that memory and start are those of one engine.
import type { CaseName, Data } from "./cases.ts";
import { DATA, designed, expected } from "./cases.ts";
import { escapeHtml } from "../src/escape.ts";
import { names } from "./names.ts";

export type Group = "stored" | "generated" | "built" | "reference";
export type Render = (data: Data) => string;

/**
 * Reads a template from its text, without anything kept from the last time, except where an engine `remembers`. So
 * Wordbrace has its memory of texts turned off.
 */
export type Reader = (source: string, name: CaseName) => Render;

export interface Engine {
  readonly name: string;
  readonly group: Group;
  /** Engines that write HTML as it comes do less work, and are shown apart. */
  readonly escapes: boolean;
  /** Whether its link encodes the value for an address, with what the engine has for that. */
  readonly encodes?: true;
  /** Whether it keeps something from one template for the next, and has no way to turn that off. */
  readonly remembers?: true;
  readonly load: () => Promise<Reader>;
  readonly templates: () => Partial<Record<CaseName, string>>;
}

interface Style {
  readonly value: (name: string) => string;
  /** A value in an address, where the engine has a way of its own for that. */
  readonly address?: (name: string) => string;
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
  const { value, item, address = value } = style;
  const list = `<p>Hello ${value("first_name")},</p><ul>${style.each}<li>${item("name")}: grade ${item("grade")}</li>${style.endEach}</ul>`;
  return {
    title: `${value("first_name")} at ${value("school")}, ${value("start_date")}`,
    link: `https://school.example/s/${address("id")}/edit`,
    condition: `<p>Hello ${style.fallback},</p>${style.ifApproved}<p>Your place is confirmed. School starts on ${value("start_date")}.</p>${style.otherwise}<p>We still wait for your papers.</p>${style.endIf}<p>See you soon at ${value("school")}!</p>`,
    list10: list,
    list1000: list,
    designed: designed(value, address("id")),
  };
}

const braces = (name: string): string => `{{${name}}}`;

const place = { locale: "en-US", timeZone: "UTC" };

const text = (result: { readonly ok: boolean; readonly text?: string }): string => {
  if (!result.ok || result.text === undefined) {
    throw new Error("Wordbrace gave no text");
  }
  return result.text;
};

const wordbrace: Omit<Engine, "name"> = {
  group: "stored",
  escapes: true,
  encodes: true,
  load: async () => {
    const { templates } = await import("../src/index.ts");
    const make = (output: "html" | "url") => templates({ names, output, keep: 0, ...place });
    let html: ReturnType<typeof make> | undefined;
    let url: ReturnType<typeof make> | undefined;
    return (source, name) => {
      const engine = name === "link" ? (url ??= make("url")) : (html ??= make("html"));
      const template = engine.compile(source);
      return (data) => text(template.render(data));
    };
  },
  templates: () =>
    write({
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

/** LiquidJS with its limits, as the rules ask: characters to read, milliseconds, and memory. */
export const LIQUID_OPTIONS = {
  ownPropertyOnly: true,
  parseLimit: 100_000,
  renderLimit: 1000,
  memoryLimit: 10_000_000,
} as const;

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
/** Also the style of Nunjucks. */
const jinjaStyle: Style = {
  ...liquidStyle,
  value: (name) => `{{ ${name} }}`,
  item: (name) => `{{ student.${name} }}`,
  fallback: "{{ nickname or first_name }}",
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
const mustacheTemplates = (): Record<CaseName, string> =>
  write({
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
/** Text that Pug takes as it is, line by line. In tags of its own it would leave out the spaces between them. */
const piped = (html: string): string =>
  html
    .split("\n")
    .map((line) => `| ${line}`)
    .join("\n");
const pugValue = (name: string): string => `#{${name}}`;
const pugList =
  "p Hello #{first_name},\nul\n  each student in students\n    li #{student.name}: grade #{student.grade}";
const ejsValue = (name: string): string => `<%= locals.${name} %>`;
const etaValue = (name: string): string => `<%= it.${name} %>`;
const tempuraTemplates = (): Record<CaseName, string> =>
  write({
    ...handlebarsStyle,
    item: (name) => `{{student.${name}}}`,
    fallback: "{{#if nickname}}{{nickname}}{{#else}}{{first_name}}{{/if}}",
    otherwise: "{{#else}}",
    each: "{{#each students as student}}",
  });
const tempuraNames = "{{#expect first_name,nickname,school,start_date,approved,id,students}}";

function listByHand(data: Data): string {
  let out = `<p>Hello ${escapeHtml(data.first_name)},</p><ul>`;
  for (const student of data.students ?? []) {
    out += `<li>${escapeHtml(student.name)}: grade ${student.grade}</li>`;
  }
  return `${out}</ul>`;
}

/** What somebody would write for one template alone, without checks and limits. */
const byHand: Readonly<Record<CaseName, Render>> = {
  title: (data) =>
    `${escapeHtml(data.first_name)} at ${escapeHtml(data.school)}, ${escapeHtml(data.start_date)}`,
  link: (data) => `https://school.example/s/${encodeURIComponent(data.id)}/edit`,
  condition: (data) => {
    const start = data.approved
      ? `<p>Your place is confirmed. School starts on ${escapeHtml(data.start_date)}.</p>`
      : "<p>We still wait for your papers.</p>";
    return `<p>Hello ${escapeHtml(data.nickname || data.first_name)},</p>${start}<p>See you soon at ${escapeHtml(data.school)}!</p>`;
  },
  list10: listByHand,
  list1000: listByHand,
  designed: (data) => designed((name) => escapeHtml(data[name]), encodeURIComponent(data.id)),
};

export const ENGINES: readonly Engine[] = [
  { name: "Wordbrace", ...wordbrace },
  { name: "Wordbrace again", ...wordbrace },
  {
    name: "Wordbrace, built",
    group: "built",
    escapes: true,
    encodes: true,
    load: async () => {
      const built = await import("./templates.ts");
      return (_source, name) => (data) => text(built[name].render(data));
    },
    templates: wordbrace.templates,
  },
  {
    name: "@huggingface/jinja",
    group: "stored",
    escapes: false,
    load: async () => {
      const { Template } = await import("@huggingface/jinja");
      return (source) => {
        const template = new Template(source);
        return (data) => template.render(data);
      };
    },
    templates: () => write(jinjaStyle),
  },
  {
    name: "Goatee",
    group: "stored",
    escapes: true,
    encodes: true,
    load: async () => {
      const { default: goatee } = await import("goatee");
      return (source) => (data) => goatee.fill(source, data);
    },
    templates: () =>
      write({
        value: encoded,
        address: (name) => `{{%%${name}}}`,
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
    encodes: true,
    load: async () => {
      const { Liquid } = await import("liquidjs");
      const liquid = new Liquid({ outputEscape: "escape", ...LIQUID_OPTIONS });
      return (source) => {
        const template = liquid.parse(source);
        return (data) => String(liquid.renderSync(template, data));
      };
    },
    templates: () => write({ ...liquidStyle, address: (name) => `{{${name} | url_encode}}` }),
  },
  {
    name: "micromustache",
    group: "stored",
    escapes: false,
    remembers: true,
    load: async () => {
      const { compile } = await import("micromustache");
      return (source) => {
        const template = compile(source);
        return (data) => template.render(data);
      };
    },
    templates: () => ({
      title: "{{first_name}} at {{school}}, {{start_date}}",
      link: "https://school.example/s/{{id}}/edit",
    }),
  },
  {
    name: "model-language",
    group: "stored",
    escapes: false,
    load: async () => {
      const { parse, render } = await import("model-language");
      return (source) => {
        const { ast } = parse(source);
        return (data) => render(ast, { ...data }, []).text;
      };
    },
    templates: () =>
      write({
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
    load: async () => {
      const { default: Mustache } = await import("mustache");
      return (source) => {
        // A writer of its own starts with nothing kept, and keeps this template as long as it is used.
        const writer = new Mustache.Writer();
        writer.parse(source);
        return (data) => writer.render(source, data);
      };
    },
    templates: mustacheTemplates,
  },
  {
    name: "EJS",
    group: "generated",
    escapes: true,
    load: async () => {
      const { default: ejs } = await import("ejs");
      // Without `with`, which its documentation offers too, and which is faster.
      return (source) => ejs.compile(source, { strict: true });
    },
    templates: () =>
      write({
        value: ejsValue,
        item: (name) => `<%= student.${name} %>`,
        fallback: "<%= locals.nickname || locals.first_name %>",
        ifApproved: "<% if (locals.approved) { %>",
        otherwise: "<% } else { %>",
        endIf: "<% } %>",
        each: "<% for (const student of locals.students) { %>",
        endEach: "<% } %>",
      }),
  },
  {
    name: "Eta",
    group: "generated",
    escapes: true,
    load: async () => {
      const { Eta } = await import("eta");
      const eta = new Eta({ autoTrim: false });
      return (source) => {
        const render = eta.compile(source);
        return (data) => render.call(eta, data);
      };
    },
    templates: () =>
      write({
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
    load: async () => {
      const { default: Handlebars } = await import("handlebars");
      return (source) => {
        const render = Handlebars.compile(source);
        return (data) => render(data);
      };
    },
    templates: () => write(handlebarsStyle),
  },
  {
    name: "Nunjucks",
    group: "generated",
    escapes: true,
    encodes: true,
    load: async () => {
      const { default: nunjucks } = await import("nunjucks");
      const environment = new nunjucks.Environment(null, { autoescape: true });
      return (source) => {
        const template = nunjucks.compile(source, environment);
        return (data) => template.render(data);
      };
    },
    templates: () =>
      write({
        ...jinjaStyle,
        address: (name) => `{{ ${name} | urlencode }}`,
      }),
  },
  {
    name: "Pug",
    group: "generated",
    escapes: true,
    load: async () => {
      const { default: pug } = await import("pug");
      return (source) => pug.compile(source);
    },
    templates: () => ({
      title: "| #{first_name} at #{school}, #{start_date}",
      link: "| https://school.example/s/#{id}/edit",
      condition:
        "p Hello #{nickname || first_name},\nif approved\n  p Your place is confirmed. School starts on #{start_date}.\nelse\n  p We still wait for your papers.\np See you soon at #{school}!",
      list10: pugList,
      list1000: pugList,
      designed: piped(designed(pugValue, pugValue("id"))),
    }),
  },
  {
    name: "Tempura",
    group: "generated",
    escapes: true,
    load: async () => {
      const { compile } = await import("tempura");
      return (source) => {
        const render = compile(tempuraNames + source);
        return (data) => String(render(data));
      };
    },
    templates: tempuraTemplates,
  },
  {
    name: "Hand-written function",
    group: "reference",
    escapes: true,
    encodes: true,
    load: () => Promise.resolve((_source, name) => byHand[name]),
    templates: wordbrace.templates,
  },
];

export const engineOf = (name: string): Engine => {
  const engine = ENGINES.find((one) => one.name === name);
  if (engine === undefined) {
    throw new Error(`there is no engine "${name}"`);
  }
  return engine;
};

/** Why an engine does not take part in a test, or undefined when it does. */
export function absence(engine: Engine, name: CaseName, mode: string): string | undefined {
  if (engine.templates()[name] === undefined) {
    return "not supported";
  }
  if (mode === "first" && engine.group === "built") {
    return "read in the build";
  }
  return mode === "first" && engine.group === "reference" ? "not supported" : undefined;
}

/** Whether this runtime lets a program make code from text. */
function mayMakeCode(): boolean {
  try {
    // oxlint-disable-next-line typescript/no-implied-eval -- this asks whether the engines that do it can run
    return new Function("return true")() === true;
  } catch {
    return false;
  }
}

/** Loads an engine. EJS makes code already when it is loaded, so one that cannot run here is not loaded. */
export const readerOf = ({ name, group, load }: Engine): Promise<Reader> =>
  group === "generated" && !mayMakeCode()
    ? Promise.resolve(() => {
        throw new Error(`${name} does not run`);
      })
    : load();

/** Reads a template and checks what it writes. Anything that goes wrong is a fault of the benchmark and stops it. */
export function prepare(
  engine: Engine,
  read: Reader,
  name: CaseName,
): { readonly render: Render; readonly source: string } | "does not run" {
  if (engine.group === "generated" && !mayMakeCode()) {
    return "does not run";
  }
  const source = engine.templates()[name] ?? "";
  const render = read(source, name);
  const written = render(DATA[name]);
  if (written !== expected(name, engine.escapes)) {
    throw new Error(`${engine.name} wrote the wrong text for ${name}: ${written.slice(0, 200)}`);
  }
  return { render, source };
}

/** Checks which engines encode a value in the link. The id of the timed data is plain, so there it cannot be seen. */
export async function checkLinks(): Promise<void> {
  for (const engine of ENGINES) {
    const read = await engine.load();
    const written = read(engine.templates().link ?? "", "link")({ ...DATA.link, id: "a b" });
    // LiquidJS writes a space as a plus.
    const isEncoded = /^https:\/\/school\.example\/s\/a(?:%20|\+)b\/edit$/.test(written);
    if (isEncoded !== (engine.encodes === true)) {
      throw new Error(`${engine.name} wrote another link than expected: ${written}`);
    }
  }
}
