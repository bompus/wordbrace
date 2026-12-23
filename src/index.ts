import type { Output, Rules } from "./check.ts";
import { check } from "./check.ts";
import type { Format, FormatContext, FormatWriter } from "./formats.ts";
import { ownFormats } from "./formats.ts";
import type { Kind, Names, ValuesOf } from "./names.ts";
import { readNames } from "./names.ts";
import type { Problem } from "./problem.ts";
import type { Rendered, Setup } from "./render.ts";
import { makeRender } from "./render.ts";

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
  /** Such as "America/Denver". */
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
  const { output, locale, timeZone, missing = "report" } = options;
  const context: FormatContext = { locale, timeZone };
  const formats = readFormats(options.formats ?? {}, context);
  const limits = readLimits(options.limits ?? {});
  const rules: Rules = {
    names: readNames(options.names),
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
    let render: ((values: unknown) => Rendered) | undefined;
    const template: Template<N> = {
      source,
      uses,
      render: (values) => (render ??= makeRender(source, steps, setup))(values),
    };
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

function readFormats(
  given: Readonly<Record<string, Format>>,
  context: FormatContext,
): Map<string, { readonly for: Kind | "list"; readonly write: FormatWriter }> {
  const formats = ownFormats(context);
  for (const [name, format] of Object.entries(given)) {
    if (formats.has(name)) {
      throw new TypeError(`There is a format "${name}" already.`);
    }
    if (name.trim() !== name || name === "" || /["\r\n]/.test(name)) {
      throw new TypeError(`${JSON.stringify(name)} cannot be the name of a format.`);
    }
    // The checker lets only values of the kind `for` reach `write`.
    const write = format.write as FormatWriter;
    formats.set(name, { for: format.for, write });
  }
  return formats;
}

function readLimits(given: Partial<Limits>): Limits {
  const limits = { ...LIMITS, ...given };
  for (const [name, value] of Object.entries(limits)) {
    if (!Number.isInteger(value) || value < 1) {
      throw new RangeError(`The limit "${name}" must be a whole number above 0.`);
    }
  }
  return limits;
}
