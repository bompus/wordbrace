import type { Output, Rules } from "./check.ts";
import { check } from "./check.ts";
import type { Format, FormatContext } from "./formats.ts";
import { readFormats } from "./formats.ts";
import type { Names, ValuesOf } from "./names.ts";
import { hasDate, readNames } from "./names.ts";
import { keepParts } from "./parts.ts";
import type { Problem } from "./problem.ts";
import type { Rendered, Setup } from "./render.ts";
import { render } from "./render.ts";

export type { Output } from "./check.ts";
export type { Format, FormatContext } from "./formats.ts";
export type { Kind, NameSpec, Names, ValueOf, ValuesOf } from "./names.ts";
export type { Problem, ProblemCode } from "./problem.ts";
export type { Rendered } from "./render.ts";

export interface Limits {
  /** Characters in a template. */
  readonly source: number;
  /** Blocks inside blocks. */
  readonly depth: number;
  /** Tags that are run and list items that are visited, in one render. */
  readonly steps: number;
  /** Characters in a result. */
  readonly output: number;
}

const LIMITS: Limits = { source: 100_000, depth: 10, steps: 100_000, output: 1_000_000 };

export interface Options<N extends Names> {
  /** Every name that a template may use, and what it is. */
  readonly names: N;
  /** "line" is one line of text, such as a title. "url" is one web address. */
  readonly output: Output;
  /** Such as "en-US". */
  readonly locale: string;
  /** Such as "America/Denver". It is checked when there are dates or formats of yours, which can use it. */
  readonly timeZone: string;
  /** What a missing value without a fallback does: hold the text back, or leave nothing. */
  readonly missing?: "report" | "empty";
  readonly formats?: Readonly<Record<string, Format>>;
  readonly limits?: Partial<Limits>;
}

export interface Template<N extends Names> {
  readonly source: string;
  /** Every name in the template, such as "students.name", in alphabetical order. */
  readonly uses: readonly string[];
  readonly render: (values: ValuesOf<N>) => Rendered;
}

export type Checked<N extends Names> =
  | { readonly ok: true; readonly template: Template<N>; readonly warnings: readonly Problem[] }
  | {
      readonly ok: false;
      readonly mistakes: readonly Problem[];
      readonly warnings: readonly Problem[];
    };

export interface Engine<N extends Names> {
  /** Reads a template that somebody wrote, and names every mistake in it. */
  readonly check: (source: string) => Checked<N>;
  /** The same for a template in code: throws a `TemplateError` when there is a mistake. */
  readonly compile: (source: string) => Template<N>;
}

export class TemplateError extends Error {
  readonly mistakes: readonly Problem[];

  constructor(mistakes: readonly Problem[]) {
    super(mistakes.map((one) => `${one.line}:${one.column} ${one.message}`).join("\n"));
    this.name = "TemplateError";
    this.mistakes = mistakes;
  }
}

/** Makes an engine for templates that may use these names. Throws when an option is wrong. */
export function templates<const N extends Names>(options: Options<N>): Engine<N> {
  const { output, locale, timeZone, missing = "report", formats: given = {} } = options;
  // Without types, a wrong word here would be taken for one of the others.
  readChoice("output", output, ["text", "line", "html", "url"]);
  readChoice("missing", missing, ["report", "empty"]);
  for (const [name, value] of Object.entries({ locale, timeZone })) {
    // `Intl` would take the ones of the computer.
    if (typeof value !== "string") {
      throw new TypeError(`"${name}" is missing.`);
    }
  }
  const context: FormatContext = { locale, timeZone };
  const formats = readFormats(given, context);
  // As they are now. The host can change its own list later.
  const added = new Map([...formats].filter(([name]) => Object.hasOwn(given, name)));
  const names = readNames(options.names);
  // Wrong options throw now, and not at the first value that needs them.
  Intl.getCanonicalLocales(locale);
  if (Object.keys(given).length > 0 || hasDate(names)) {
    // It takes a millisecond, so it is left out where nothing can use a time zone.
    new Intl.DateTimeFormat(locale, { timeZone }).resolvedOptions();
  }
  const limits = readLimits(options.limits ?? {});
  const rules: Rules = {
    names,
    output,
    missing,
    formats: new Map([...formats].map(([name, format]) => [name, format.for])),
    maxSource: limits.source,
    maxDepth: limits.depth,
  };
  const setup: Setup = {
    output,
    missing,
    formats,
    context,
    maxSteps: limits.steps,
    maxOutput: limits.output,
  };
  const checkOne = (source: string): Checked<N> => {
    const { steps, uses, mistakes, warnings } = check(source, rules);
    if (mistakes.length > 0) {
      return { ok: false, mistakes, warnings };
    }
    const template: Template<N> = {
      source,
      uses,
      render: (values) => render(source, steps, setup, values),
    };
    keepParts(template, { source, uses, steps, setup, added });
    return { ok: true, template, warnings };
  };
  return {
    check: checkOne,
    compile: (source) => {
      const checked = checkOne(source);
      if (!checked.ok) {
        throw new TemplateError(checked.mistakes);
      }
      return checked.template;
    },
  };
}

function readChoice<T extends string>(name: string, value: T, allowed: readonly T[]): void {
  if (!allowed.includes(value)) {
    const words = allowed.map((word) => `"${word}"`).join(", ");
    throw new TypeError(`"${name}" is "${String(value)}". It can be ${words}.`);
  }
}

function readLimits(given: Partial<Limits>): Limits {
  const limits = { ...LIMITS, ...given };
  for (const [name, value] of Object.entries(limits)) {
    if (!Object.hasOwn(LIMITS, name)) {
      throw new TypeError(`There is no limit "${name}".`);
    }
    if (!Number.isInteger(value) || value < 1) {
      throw new RangeError(`The limit "${name}" must be a whole number above 0.`);
    }
  }
  return limits;
}
