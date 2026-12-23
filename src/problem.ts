/** What can be wrong. Programs decide by this; the message is for people. */
export type ProblemCode =
  | "bad-tag"
  | "not-closed"
  | "wrong-close"
  | "unknown-name"
  | "unknown-format"
  | "wrong-kind"
  | "wrong-choice"
  | "wrong-place"
  | "may-be-missing"
  | "missing-value"
  | "wrong-value"
  | "too-much";

export interface Problem {
  readonly code: ProblemCode;
  readonly message: string;
  /** Where it starts in the template: 0 is the first character, as in `source.slice(start, start + length)`. */
  readonly start: number;
  /** The same as a line and a column, for people. Both start at 1. */
  readonly line: number;
  readonly column: number;
  /** How many characters are marked. */
  readonly length: number;
  /** The full name that it is about, such as "students.name". */
  readonly name?: string;
  /** Text that can replace the marked part. */
  readonly suggestion?: string;
}

/** A part of the template: where it starts, and where it ends. */
export interface Span {
  readonly start: number;
  readonly end: number;
}

/** Works out lines and columns only when there is something to report. */
export function problemAt(
  source: string,
  span: Span,
  code: ProblemCode,
  message: string,
  more: { readonly name?: string; readonly suggestion?: string } = {},
): Problem {
  let line = 1;
  let lineStart = 0;
  for (const found of source.slice(0, span.start).matchAll(/\r\n|[\r\n]/g)) {
    line++;
    lineStart = found.index + found[0].length;
  }
  const column = span.start - lineStart + 1;
  const { start, end } = span;
  return { code, message, start, line, column, length: end - start, ...more };
}
