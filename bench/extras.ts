// Tests that are not about reading and writing the templates alone.
import { DATA, expected } from "./cases.ts";
import { LIQUID_OPTIONS, engineOf } from "./engines.ts";
import { names } from "./names.ts";

export type Arm = () => string;

const place = { locale: "en-US", timeZone: "UTC" };
const source =
  "<p>Hello {{nickname or first_name}},</p>{{if approved}}<p>School starts on {{start_date}}.</p>{{/if}}<ul>{{each student in students}}<li>{{student.name}}: grade {{student.grade}}</li>{{/each}}</ul>";

/** Checks a template against known names. LiquidJS only lists the names, so they are compared here. */
export async function checks(): Promise<Record<string, Arm>> {
  const [{ templates }, modelLanguage, { Liquid }] = await Promise.all([
    import("../src/index.ts"),
    import("model-language"),
    import("liquidjs"),
  ]);
  const engine = templates({ names, output: "html", keep: 0, ...place });
  const schema = [
    { path: "nickname", type: "string" as const, nullable: true },
    { path: "first_name", type: "string" as const },
    { path: "approved", type: "boolean" as const },
    { path: "start_date", type: "string" as const },
    { path: "students", type: "array" as const, items: "object" as const },
  ];
  const model = source
    .replace("nickname or first_name", "nickname | default: first_name")
    .replace("{{each ", "{{for ")
    .replace("{{/each}}", "{{/for}}");
  const liquid = new Liquid(LIQUID_OPTIONS);
  const other =
    "<p>Hello {{nickname | default: first_name}},</p>{% if approved %}<p>School starts on {{start_date}}.</p>{% endif %}<ul>{% for student in students %}<li>{{student.name}}: grade {{student.grade}}</li>{% endfor %}</ul>";
  const isRight = (what: string, value: boolean): string => {
    if (!value) {
      throw new Error(`${what} did not accept the template`);
    }
    return "right";
  };
  const wordbrace = (): string => isRight("Wordbrace", engine.check(source).ok);
  return {
    Wordbrace: wordbrace,
    "Wordbrace again": wordbrace,
    "model-language": () =>
      isRight(
        "model-language",
        modelLanguage
          .validate(model, schema)
          .diagnostics.every((one: { readonly severity: string }) => one.severity !== "error"),
      ),
    LiquidJS: () =>
      isRight(
        "LiquidJS",
        liquid.globalVariablesSync(liquid.parse(other)).every((name) => Object.hasOwn(names, name)),
      ),
  };
}

const DAYS = [{ start_date: "2027-01-05" }];
/** Each one is another moment, so that nothing written before can be used again. */
const MOMENTS = Array.from({ length: 20_000 }, (_, second) => ({
  start_date: new Date(Date.UTC(2027, 0, 5) + second * 1000).toISOString(),
}));
const WRITTEN = "January 5, 2027";

/** Writes a day or a moment as "January 5, 2027", with templates that were read before. */
export async function dates(what: "day" | "moment"): Promise<Record<string, Arm>> {
  const all = what === "day" ? DAYS : MOMENTS;
  let turn = 0;
  const next = (): (typeof all)[number] => all[turn++ % all.length] ?? { start_date: "" };
  const [{ templates }, { Liquid }] = await Promise.all([
    import("../src/index.ts"),
    import("liquidjs"),
  ]);
  const template = templates({ names: { start_date: "date" }, output: "text", ...place }).compile(
    '{{start_date as "long date"}}',
  );
  const liquid = new Liquid({ timezoneOffset: 0, ...LIQUID_OPTIONS });
  const parsed = liquid.parse('{{ start_date | date: "%B %-d, %Y" }}');
  const right = (written: string): string => {
    if (written !== WRITTEN) {
      throw new Error(`wrong date: ${written}`);
    }
    return written;
  };
  const wordbrace = (): string => {
    const result = template.render(next());
    return right(result.ok ? result.text : "");
  };
  return {
    Wordbrace: wordbrace,
    "Wordbrace again": wordbrace,
    LiquidJS: () => right(String(liquid.renderSync(parsed, next()))),
  };
}

/**
 * The e-mail with a condition, from its text each time, as from a database: every turn has a new string with the same
 * text. Wordbrace and Mustache remember it, each in its usual way.
 */
export async function again(): Promise<Record<string, Arm>> {
  const [{ templates }, { default: Mustache }] = await Promise.all([
    import("../src/index.ts"),
    import("mustache"),
  ]);
  const engine = templates({ names, output: "html", ...place });
  const data = DATA.condition;
  const arm = async (name: string, render?: (source: string) => string): Promise<Arm> => {
    const { escapes, load, templates: sources } = engineOf(name);
    const bytes = new TextEncoder().encode(sources().condition);
    const decoder = new TextDecoder();
    const read = await load();
    const write = render ?? ((source: string) => read(source, "condition")(data));
    const run = (): string => write(decoder.decode(bytes));
    if (run() !== expected("condition", escapes)) {
      throw new Error(`${name} wrote the wrong text`);
    }
    return run;
  };
  const wordbrace = (source: string): string => {
    const result = engine.compile(source).render(data);
    return result.ok ? result.text : "";
  };
  return {
    Wordbrace: await arm("Wordbrace", wordbrace),
    "Wordbrace again": await arm("Wordbrace", wordbrace),
    Goatee: await arm("Goatee"),
    LiquidJS: await arm("LiquidJS"),
    Mustache: await arm("Mustache", (source) => Mustache.render(source, data)),
  };
}
