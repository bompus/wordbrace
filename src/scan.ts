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

const CLOSE = /\/\s*([A-Za-z]*)/y;
const CURLY = /[“”„«»]/;

/** After this many mistakes, reading stops. */
export const MOST_PROBLEMS = 100;

/** A letter from A to Z, or "_". */
const startsName = (code: number): boolean => {
  const small = code | 32;
  return (small >= 97 && small <= 122) || code === 95;
};
const isInName = (code: number): boolean => startsName(code) || (code >= 48 && code <= 57);

/** Reads a name with its dots, such as "family.teacher.name". There is one at `start`. */
function readName(source: string, start: number): NameRef {
  const path: string[] = [];
  let from = start;
  for (let end = start + 1; ; end++) {
    const code = source.charCodeAt(end);
    if (isInName(code)) {
      continue;
    }
    path.push(source.slice(from, end));
    if (code !== 46 || !startsName(source.charCodeAt(end + 1))) {
      return { type: "name", path, start, end };
    }
    from = end + 1;
    end = from;
  }
}

/** Where the next one is, or the end of the text. */
function nextOf(source: string, char: string, start: number): number {
  const at = source.indexOf(char, start);
  return at === -1 ? source.length : at;
}

/** Divides a template into text and tags. A tag with a mistake in it is reported and left out. */
export function scan(source: string, problems: Problem[]): (Text | Tag)[] {
  const parts: (Text | Tag)[] = [];
  let at = 0;
  // The next line break of each kind. Each is looked for again only when it was passed.
  let nextFeed = -1;
  let nextReturn = -1;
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
    if (start > nextFeed) {
      nextFeed = nextOf(source, "\n", start);
    }
    if (start > nextReturn) {
      nextReturn = nextOf(source, "\r", start);
    }
    const lineEnd = Math.min(nextFeed, nextReturn);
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
  const report = (span: Span, message: string, suggestion?: string): void => {
    if (problems.length === before) {
      const more = suggestion === undefined ? {} : { suggestion };
      problems.push(problemAt(source, span, "bad-tag", message, more));
    }
  };
  while (at < lineEnd) {
    const code = source.charCodeAt(at);
    if (startsName(code)) {
      const name = readName(source, at);
      tokens.push(name);
      at = name.end;
      continue;
    }
    if (code === 32) {
      at++;
      continue;
    }
    if (code === 125 && source.charCodeAt(at + 1) === 125) {
      if (tokens.length === 0) {
        report({ start, end: at + 2 }, "This tag is empty. Write a name in it, or remove it.");
      }
      return problems.length > before ? { end: at + 2 } : { end: at + 2, tokens };
    }
    const char = source[at] ?? "";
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
  if (problems.length === before) {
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
