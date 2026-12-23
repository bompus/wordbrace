import type { Problem, Span } from "./problem.ts";
import { problemAt } from "./problem.ts";
import type { NameRef, Quoted } from "./tree.ts";

export interface Tag extends Span {
  readonly type: "tag";
  readonly tokens: readonly Token[];
}

export interface Text {
  type: "text";
  text: string;
  start: number;
}

export type Token = NameRef | Quoted | (Span & { readonly type: "close"; readonly word: string });

const NAME = /[A-Za-z_][A-Za-z0-9_]*(?:\.[A-Za-z_][A-Za-z0-9_]*)*/y;
const CLOSE = /\/\s*([A-Za-z]*)/y;
const LINE_BREAK = /[\r\n]/g;
const CURLY = /[“”„«»]/;

/** After this many mistakes, reading stops. */
export const MOST_PROBLEMS = 100;

/** Divides a template into text and tags. A tag with a mistake in it is reported and left out. */
export function scan(source: string, problems: Problem[]): (Text | Tag)[] {
  const parts: (Text | Tag)[] = [];
  let at = 0;
  let lineEnd = -1;
  for (;;) {
    const start = source.indexOf("{{", at);
    if (start === -1 || problems.length >= MOST_PROBLEMS) {
      if (at < source.length) {
        parts.push({ type: "text", text: source.slice(at), start: at });
      }
      return parts;
    }
    if (start > at) {
      parts.push({ type: "text", text: source.slice(at, start), start: at });
    }
    if (start > lineEnd) {
      LINE_BREAK.lastIndex = start;
      lineEnd = LINE_BREAK.exec(source)?.index ?? source.length;
    }
    const tag = readTag(source, start, lineEnd, problems);
    if (tag.tokens !== undefined) {
      parts.push({ type: "tag", start, end: tag.end, tokens: tag.tokens });
    }
    at = tag.end;
  }
}

function readTag(
  source: string,
  start: number,
  lineEnd: number,
  problems: Problem[],
): { readonly end: number; readonly tokens?: readonly Token[] } {
  const tokens: Token[] = [];
  let at = start + 2;
  // Only the first mistake in a tag is reported, because the others often follow from it.
  const before = problems.length;
  const isWrong = (): boolean => problems.length > before;
  const report = (span: Span, message: string, suggestion?: string): void => {
    if (!isWrong()) {
      problems.push(
        problemAt(source, span, "bad-tag", message, suggestion === undefined ? {} : { suggestion }),
      );
    }
  };
  while (at < lineEnd) {
    const char = source[at] ?? "";
    if (char === "}" && source[at + 1] === "}") {
      if (tokens.length === 0) {
        report({ start, end: at + 2 }, "This tag is empty. Write a name in it, or remove it.");
      }
      return isWrong() ? { end: at + 2 } : { end: at + 2, tokens };
    }
    if (char === '"') {
      const end = source.indexOf('"', at + 1);
      if (end === -1 || end >= lineEnd) {
        report({ start: at, end: lineEnd }, 'This text has no closing ".');
        return { end: afterTag(source, at, lineEnd) };
      }
      tokens.push({ type: "quoted", text: source.slice(at + 1, end), start: at, end: end + 1 });
      at = end + 1;
      continue;
    }
    NAME.lastIndex = at;
    const name = NAME.exec(source)?.[0];
    if (name !== undefined) {
      tokens.push({
        type: "name",
        path: name.includes(".") ? name.split(".") : [name],
        start: at,
        end: at + name.length,
      });
      at += name.length;
      continue;
    }
    if (char === "/") {
      CLOSE.lastIndex = at;
      const close = CLOSE.exec(source);
      const end = at + (close?.[0].length ?? 1);
      tokens.push({ type: "close", word: close?.[1] ?? "", start: at, end });
      at = end;
      continue;
    }
    if (char.trim() !== "") {
      if (CURLY.test(char)) {
        report({ start: at, end: at + 1 }, `Use straight quotes: ".`, '"');
      } else {
        report({ start: at, end: at + 1 }, `"${char}" cannot be used in a tag.`);
      }
    }
    at++;
  }
  const last = tokens.at(-1);
  if (!isWrong()) {
    const after = last === undefined ? "" : ` after ${source.slice(last.start, last.end)}`;
    const end = last?.end ?? start + 2;
    problems.push(
      problemAt(source, { start, end }, "not-closed", `This tag is never closed. Add }}${after}.`),
    );
  }
  return { end: lineEnd };
}

/** Where to go on after a quote that was never closed: behind the tag, if it ends on this line. */
function afterTag(source: string, at: number, lineEnd: number): number {
  const end = source.indexOf("}}", at);
  return end === -1 || end >= lineEnd ? lineEnd : end + 2;
}
