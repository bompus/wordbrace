// Two tests that are not about the templates: checking names, and a format for dates.
import { LIQUID_OPTIONS } from "./engines.ts";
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
  const engine = templates({ names, output: "html", ...place });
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
