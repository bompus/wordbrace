// What the functions of the build step need while running. It has no reader and no checker in it.
import { encodePart, isPlainPart, staysInPlace } from "./address.ts";
import type { Step } from "./check.ts";
import { breakLines, escapeHtml } from "./escape.ts";
import type { Format } from "./formats.ts";
import { readFormats } from "./formats.ts";
import type { Shape } from "./names.ts";
import type { Rendered, Setup } from "./render.ts";
import { render } from "./render.ts";
import type { Compared } from "./values.ts";
import { countAt, forgetLinks, isMet, readOne, stateOf, textOf } from "./values.ts";

/** What a module holds about one template. */
export interface Built {
  readonly source: string;
  readonly uses: readonly string[];
  readonly steps: readonly Step[];
  readonly setup: Omit<Setup, "formats">;
}

export interface BuiltTemplate {
  readonly source: string;
  readonly uses: readonly string[];
  readonly render: (values: unknown) => Rendered;
}

/** The function for one template. It gives no text when anything is out of the ordinary. */
export type Fast = (values: unknown, tools: Tools) => string | undefined;

/** What the functions call. The names are short because they stand in every module. */
export interface Tools {
  /** Reads what the object itself holds. */
  readonly get: (from: unknown, name: string) => unknown;
  /** How many items the list at a path has. */
  readonly count: (from: unknown, path: readonly string[], isOptional: boolean) => unknown;
  readonly html: (text: string) => string;
  /** Puts `<br>` into escaped text. */
  readonly lines: (escaped: string) => string;
  readonly part: (text: string) => string;
  readonly plain: (text: string) => boolean;
  readonly stays: (address: string) => boolean;
  /** The text of a value, `null` when it is missing, and `undefined` when it is wrong. */
  readonly text: (shape: Shape, value: unknown, format?: string) => string | null | undefined;
  /** Whether a condition is true, and `undefined` when nobody can say. */
  readonly yes: (shape: Shape, value: unknown, is?: Compared) => boolean | undefined;
  readonly wrong: (shape: Shape, value: unknown) => boolean;
  /** Ends a render with links in it. */
  readonly forget: () => void;
}

/** Makes a template from what the build step wrote. */
export function built(
  { source, uses, steps, setup: { context, ...rest } }: Built,
  fast: Fast,
  added: Readonly<Record<string, Format>> = {},
): BuiltTemplate {
  const setup: Setup = { ...rest, context, formats: readFormats(added, context).formats };
  const tools: Tools = {
    get: readOne,
    count: countAt,
    html: escapeHtml,
    lines: breakLines,
    part: encodePart,
    plain: isPlainPart,
    stays: staysInPlace,
    text: (shape, value, format) => textOf(setup, shape, value, format),
    yes: isMet,
    wrong: (shape, value) => stateOf(shape, value) === "wrong",
    forget: forgetLinks,
  };
  return {
    source,
    uses,
    render: (values) => {
      const text = fast(values, tools);
      // Missing and wrong values and limits: the ordinary way decides, and says what is wrong.
      return text === undefined ? render(source, steps, setup, values) : { ok: true, text };
    },
  };
}
