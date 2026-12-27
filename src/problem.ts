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

/** Where each line of the text starts that had the last problem. A text can have many problems, and many lines. */
let lines: { readonly source: string; readonly starts: readonly number[] } | undefined;

/** Called when the problems of a text are complete. */
export function forgetLines(): void {
  lines = undefined;
}

function startsOf(source: string): readonly number[] {
  if (lines?.source !== source) {
    const starts = [0];
    for (const found of source.matchAll(/\r\n|[\r\n]/g)) {
      starts.push(found.index + found[0].length);
    }
    lines = { source, starts };
  }
  return lines.starts;
}

/** How many characters more than the marked part a suggestion can have. */
const LONGEST_ADDED = 1000;

/** Works out lines and columns only when there is something to report. */
export function problemAt(
  source: string,
  span: Span,
  code: ProblemCode,
  message: string,
  more: { readonly name?: string; readonly suggestion?: string } = {},
): Problem {
  const starts = startsOf(source);
  // The last line that starts at or before the problem.
  let line = 1;
  for (let end = starts.length; line < end;) {
    const middle = (line + end) >> 1;
    if (starts[middle]! <= span.start) {
      line = middle + 1;
    } else {
      end = middle;
    }
  }
  const lineStart = starts[line - 1]!;
  const column = span.start - lineStart + 1;
  const { start, end } = span;
  // A name in the template can be very long, and many mistakes can be about it.
  if (more.suggestion !== undefined && more.suggestion.length > end - start + LONGEST_ADDED) {
    const { suggestion: _, ...others } = more;
    more = others;
  }
  return { code, message, start, line, column, length: end - start, ...more };
}
