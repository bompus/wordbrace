import type { Problem, Span } from "./problem.ts";
import { problemAt } from "./problem.ts";
import type { Tag, Text, Token } from "./scan.ts";
import { MOST_PROBLEMS, scan } from "./scan.ts";
import type { Condition, NameRef, Node, NumberRef, Operand, Quoted } from "./tree.ts";
import { say } from "./words.ts";

const WORDS: ReadonlySet<string> = new Set(["if", "else", "each", "in", "as", "or", "is", "not"]);

/** Whether this is a word of the language, which cannot be a name. */
export const isWord = (name: string): boolean => name.length < 5 && WORDS.has(name);

/** Words that open a block in other template languages, and what they are here. All of them can be names too. */
const FOREIGN: ReadonlyMap<string, "if" | "each"> = new Map([
  ["unless", "if"],
  ["for", "each"],
  ["foreach", "each"],
]);
const ELSE_IF: ReadonlySet<string> = new Set(["elseif", "elsif", "elif"]);

const LIST = "Write a list as {{each student in students}}.";

const NO_AND = 'A condition asks one thing. Put one {{if …}} inside the other in place of "and".';

interface OpenBlock extends Span {
  readonly type: "if" | "each";
  readonly branches: { readonly when: Condition | undefined; readonly body: Node[] }[];
  readonly each: { readonly item: NameRef; readonly list: NameRef } | undefined;
  readonly body: Node[];
  otherwise: Node[] | undefined;
  /** Whether its own tag has no end. Then nobody has to hear that the block has none either. */
  readonly isCut: boolean;
  readonly outside: Node[];
}

/**
 * Reads a template. The tree leaves out what has a mistake; `problems` gets all of them. When the blocks
 * inside each other are more than `maxDepth`, reading stops there, so that the tree stays small enough to
 * walk through.
 */
export function parse(source: string, maxDepth: number, problems: Problem[]): readonly Node[] {
  const parts = scan(source, problems);
  trimBlockLines(parts);
  return new Parser(source, maxDepth, problems).read(parts);
}

const wordOf = (token: Token | undefined): string | undefined =>
  token?.type === "name" && token.path.length === 1 ? token.path[0] : undefined;

/** Whether a name or "not" comes here, so that the word before it is not a name itself, with "or" or "as" behind it. */
function asksName(token: Token | undefined): boolean {
  const word = wordOf(token) ?? "";
  return token?.type === "name" && (word === "not" || !isWord(word));
}

/** Which block a tag opens, also when it is written as in another template language. */
function blockOf([first, second]: readonly Token[]): "if" | "each" | undefined {
  const word = wordOf(first) ?? "";
  if (word === "if" || word === "each") {
    return word;
  }
  return asksName(second) ? FOREIGN.get(word) : undefined;
}

const isBlockTag = (part: Text | Tag | undefined): boolean => {
  if (part?.type !== "tag") {
    return false;
  }
  const word = wordOf(part.tokens[0]);
  return part.tokens[0]?.type === "close" || word === "if" || word === "each" || word === "else";
};

/** How many spaces and tabs a text starts with. */
function spacesAt(text: string): number {
  let at = 0;
  while (text[at] === " " || text[at] === "\t") {
    at++;
  }
  return at;
}

/** Where the last line of a text starts when it has only spaces, or -1. `isLine` is whether the text starts a line. */
function lineStart(text: string, isLine: boolean): number {
  let at = text.length;
  while (text[at - 1] === " " || text[at - 1] === "\t") {
    at--;
  }
  const isStart = at === 0 ? isLine : text[at - 1] === "\n" || text[at - 1] === "\r";
  return isStart ? at : -1;
}

/** Where the first line of a text ends, with its line break, when it has only spaces, or -1. */
function lineEnd(text: string, isLast: boolean): number {
  const at = spacesAt(text);
  if (at === text.length) {
    return isLast ? at : -1;
  }
  if (text[at] === "\r") {
    return text[at + 1] === "\n" ? at + 2 : at + 1;
  }
  return text[at] === "\n" ? at + 1 : -1;
}

/** A line with only block tags on it leaves nothing behind, not even its line break. */
function trimBlockLines(parts: (Text | Tag)[]): void {
  const isBlank = (part: Text | Tag | undefined): boolean =>
    part?.type === "text" && spacesAt(part.text) === part.text.length;
  // The text that starts a line because the tags before it had a line of their own, which is gone.
  let cut: Text | undefined;
  for (let first = 0; first < parts.length; first++) {
    if (!isBlockTag(parts[first])) {
      continue;
    }
    let last = first;
    for (;;) {
      if (isBlockTag(parts[last + 1])) {
        last += 1;
      } else if (isBlank(parts[last + 1]) && isBlockTag(parts[last + 2])) {
        last += 2;
      } else {
        break;
      }
    }
    const before = parts[first - 1];
    const after = parts[last + 1];
    // How much of the text before it, and of the text after it, is not on this line.
    const kept =
      before?.type === "text" ? lineStart(before.text, first === 1 || before === cut) : -1;
    const left = after?.type === "text" ? lineEnd(after.text, last + 2 === parts.length) : -1;
    if ((before === undefined || kept !== -1) && (after === undefined || left !== -1)) {
      if (before?.type === "text") {
        before.text = before.text.slice(0, kept);
      }
      for (const part of parts.slice(first, last)) {
        if (part.type === "text") {
          part.text = "";
        }
      }
      if (after?.type === "text") {
        after.text = after.text.slice(left);
        after.start += left;
        cut = after;
      }
    }
    first = last;
  }
}

class Parser {
  private readonly source: string;
  private readonly maxDepth: number;
  private readonly problems: Problem[];
  private readonly open: OpenBlock[] = [];
  private into: Node[] = [];

  constructor(source: string, maxDepth: number, problems: Problem[]) {
    this.source = source;
    this.maxDepth = maxDepth;
    this.problems = problems;
  }

  read(parts: readonly (Text | Tag)[]): readonly Node[] {
    const root = this.into;
    for (const part of parts) {
      if (this.problems.length >= MOST_PROBLEMS) {
        return root;
      }
      if (part.type === "tag") {
        if (this.open.length > this.maxDepth) {
          return root;
        }
        this.tag(part);
      } else if (part.text !== "") {
        this.into.push({ type: "text", text: part.text, start: part.start });
      }
    }
    for (const block of this.open) {
      if (block.isCut) {
        continue;
      }
      const message = say`This ${this.shown(block)} is never closed. Add {{/${block.type}}} where it should end.`;
      this.problems.push(problemAt(this.source, block, "not-closed", message));
    }
    // The checker can still look at what is in them.
    while (this.open.length > 0) {
      this.finish();
    }
    return root;
  }

  private shown(span: Span): string {
    return this.source.slice(span.start, span.end);
  }

  private bad(span: Span, message: string, suggestion?: string): undefined {
    const more = suggestion === undefined ? {} : { suggestion };
    this.problems.push(problemAt(this.source, span, "bad-tag", message, more));
    return undefined;
  }

  /** A tag that was reported already can still open or close a block, so that others are not reported for it. */
  private tagWithMistake(tag: Tag): void {
    const [first, second] = tag.tokens;
    if (first?.type === "close") {
      const { word } = first;
      this.closeUntil(word === "if" || word === "each" ? word : FOREIGN.get(word));
      return;
    }
    const type = blockOf(tag.tokens);
    if (type !== undefined) {
      this.start(tag, type === "if" ? { type, when: undefined } : { type, each: undefined });
      return;
    }
    const block = this.open.at(-1);
    const isElseIf = ELSE_IF.has(wordOf(first) ?? "") && asksName(second);
    if ((wordOf(first) !== "else" && !isElseIf) || block === undefined) {
      return;
    }
    if (
      (isElseIf || wordOf(second) === "if") &&
      block.type === "if" &&
      block.otherwise === undefined
    ) {
      this.into = [];
      block.branches.push({ when: undefined, body: this.into });
    } else {
      this.into = block.otherwise ??= [];
    }
  }

  /** Closes the innermost block of this type, with the blocks in it that were forgotten. */
  private closeUntil(type: "if" | "each" | undefined): void {
    const last = this.open.findLastIndex((one) => one.type === type);
    while (last !== -1 && this.open.length > last) {
      this.finish();
    }
  }

  private tag(tag: Tag): void {
    if (tag.hasMistake) {
      this.tagWithMistake(tag);
      return;
    }
    const [first] = tag.tokens;
    if (first?.type === "close") {
      this.close(tag, first.word, tag.tokens.slice(1));
      return;
    }
    const word = wordOf(first);
    switch (word) {
      case "if":
        this.start(tag, { type: "if", when: this.condition(tag, tag.tokens.slice(1)) });
        return;
      case "each":
        this.start(tag, { type: "each", each: this.each(tag, tag.tokens.slice(1)) });
        return;
      case "else":
        this.otherwise(tag, tag.tokens.slice(1));
        return;
      case undefined:
      default:
        this.value(tag);
    }
  }

  private start(
    tag: Tag,
    block:
      | { readonly type: "if"; readonly when: Condition | undefined }
      | { readonly type: "each"; readonly each: OpenBlock["each"] },
  ): void {
    if (this.open.length === this.maxDepth) {
      const message = `There are more than ${this.maxDepth} blocks inside each other here.`;
      this.problems.push(problemAt(this.source, tag, "too-much", message));
    }
    const body: Node[] = [];
    this.open.push({
      type: block.type,
      branches: block.type === "if" ? [{ when: block.when, body }] : [],
      each: block.type === "each" ? block.each : undefined,
      body,
      otherwise: undefined,
      isCut: !tag.hasEnd,
      outside: this.into,
      start: tag.start,
      end: tag.end,
    });
    this.into = body;
  }

  private otherwise(tag: Tag, rest: readonly Token[]): void {
    const block = this.open.at(-1);
    if (block === undefined) {
      this.bad(tag, "This {{else}} is not inside an {{if …}} or {{each …}}.");
      return;
    }
    if (block.otherwise !== undefined) {
      this.bad(
        tag,
        say`This comes after the {{else}} of ${this.shown(block)}, which must be last.`,
      );
      return;
    }
    const body: Node[] = [];
    if (rest.length === 0) {
      block.otherwise = body;
    } else if (block.type === "each") {
      this.bad(tag, "A list has only {{else}}, for when it is empty.", "{{else}}");
      block.otherwise = body;
    } else if (wordOf(rest[0]) !== "if") {
      this.bad(tag, "Write {{else}}, or {{else if …}} with a name.", "{{else}}");
      block.branches.push({ when: undefined, body });
    } else {
      block.branches.push({ when: this.condition(tag, rest.slice(1)), body });
    }
    this.into = body;
  }

  private close(tag: Tag, word: string, rest: readonly Token[]): void {
    const block = this.open.at(-1);
    const kind = FOREIGN.get(word);
    if (kind !== undefined && this.open.some((one) => one.type === kind)) {
      this.bad(tag, `Write {{/${kind}}}.`, `{{/${kind}}}`);
      this.closeUntil(kind);
      return;
    }
    if (word !== "if" && word !== "each") {
      this.bad(
        tag,
        "Only {{/if}} and {{/each}} can close something.",
        block && `{{/${block.type}}}`,
      );
      return;
    }
    if (rest.length > 0) {
      this.bad(tag, `Write only {{/${word}}}.`, `{{/${word}}}`);
    }
    if (block === undefined) {
      const message = `This closes an "${word}", but none is open here.`;
      this.problems.push(problemAt(this.source, tag, "wrong-close", message));
      return;
    }
    if (block.type !== word) {
      const { line } = problemAt(this.source, block, "wrong-close", "");
      const message = say`This closes an "${word}", but the open block is ${this.shown(block)} from line ${line}.`;
      const suggestion = `{{/${block.type}}}`;
      this.problems.push(problemAt(this.source, tag, "wrong-close", message, { suggestion }));
    }
    this.closeUntil(word);
  }

  /** Puts the innermost open block into the tree. */
  private finish(): void {
    const block = this.open.pop();
    if (block === undefined) {
      return;
    }
    this.into = block.outside;
    const { otherwise, start, end } = block;
    if (block.type === "each") {
      if (block.each !== undefined) {
        const { item, list } = block.each;
        this.into.push({ type: "each", item, list, body: block.body, otherwise, start, end });
      }
      return;
    }
    this.into.push({ type: "if", branches: block.branches, otherwise, start, end });
  }

  private each(tag: Tag, rest: readonly Token[]): OpenBlock["each"] {
    const [item, word, list, extra] = rest;
    if (
      item?.type !== "name" ||
      item.path.length > 1 ||
      isWord(item.path[0] ?? "") ||
      wordOf(word) !== "in" ||
      list?.type !== "name" ||
      extra !== undefined
    ) {
      return this.bad(tag, LIST);
    }
    return { item, list };
  }

  private condition(tag: Tag, rest: readonly Token[]): Condition | undefined {
    const not = wordOf(rest[0]) === "not";
    const [name, is, ...right] = not ? rest.slice(1) : rest;
    if (name?.type !== "name" || isWord(wordOf(name) ?? "")) {
      return this.bad(tag, "Write a condition as {{if approved}} or {{if not approved}}.");
    }
    if (is === undefined) {
      return { name, not, start: tag.start, end: tag.end };
    }
    const word = wordOf(is);
    if (word === "or") {
      return this.bad(is, 'A condition asks one thing. Use {{else if …}} in place of "or".');
    }
    if (word === "and") {
      return this.bad(is, NO_AND);
    }
    if (word !== "is") {
      return this.bad(is, 'After the name comes nothing, or is "…", or is not "…".');
    }
    const isNot = wordOf(right[0]) === "not";
    const all = this.compared(tag, name, isNot ? right.slice(1) : right);
    const [first] = all ?? [];
    const last = all?.at(-1);
    if (all === undefined || first === undefined || last === undefined) {
      return undefined;
    }
    if (not) {
      const texts = this.source.slice(first.start, last.end);
      return this.bad(tag, say`Write {{if ${this.shown(name)} is not ${texts}}}.`);
    }
    return { name, not: isNot, is: all, start: tag.start, end: tag.end };
  }

  /** The texts and numbers after `is`, with "or" between them. */
  private compared(
    tag: Tag,
    name: NameRef,
    tokens: readonly Token[],
  ): (Quoted | NumberRef)[] | undefined {
    const all: (Quoted | NumberRef)[] = [];
    for (let at = 0; ; at += 2) {
      const one = tokens[at];
      const word = tokens[at + 1];
      const first = all[0];
      if (one?.type === "quoted" || one?.type === "number") {
        all.push(one);
      } else if (first === undefined) {
        const message = say`Write a number, or text in quotes, after "is", such as {{if ${this.shown(name)} is "paid"}}.`;
        return this.bad(tag, message);
      } else {
        const other = first.type === "number" ? "…" : '"…"';
        const instead = `{{if ${this.shown(name)} is ${this.shown(first)} or ${other}}}`;
        const message = say`After this "or" comes only another text or number, such as ${instead}. To ask about another name, use {{else if …}}.`;
        return this.bad(one ?? tokens[at - 1] ?? tag, message);
      }
      if (word === undefined) {
        return all;
      }
      if (wordOf(word) === "and") {
        return this.bad(word, NO_AND);
      }
      if (wordOf(word) !== "or") {
        const message = say`After ${this.shown(one)} comes nothing, or "or" with another text or number, such as {{if status is "open" or "paid"}}.`;
        return this.bad(word, message);
      }
    }
  }

  private value(tag: Tag): void {
    const { tokens } = tag;
    const first = this.operand(tag, tokens[0]);
    if (first === undefined) {
      return;
    }
    let format: Quoted | undefined;
    const fallbacks: Operand[] = [];
    for (let at = 1; at < tokens.length; at += 2) {
      const word = tokens[at];
      const next = tokens[at + 1];
      if (word === undefined) {
        return;
      }
      const is = wordOf(word);
      if (is === "or") {
        const fallback = this.operand(word, next);
        if (fallback === undefined) {
          return;
        }
        fallbacks.push(fallback);
      } else if (is === "as") {
        const name = next;
        if (name?.type !== "quoted") {
          this.bad(word, 'After "as" comes a format in quotes, such as "long date".');
          return;
        }
        if (format !== undefined || fallbacks.length > 0) {
          const message = 'There is one "as", and it comes before "or".';
          this.bad({ start: word.start, end: name.end }, message);
          return;
        }
        format = name;
      } else if (first.type === "name" && word.type === "name" && at === 1) {
        if (this.foreign(tag)) {
          return;
        }
        const joined = `${this.shown(first)}_${this.shown(word)}`;
        const span = { start: first.start, end: word.end };
        this.bad(span, say`"${this.shown(span)}" is two words. A name is one word.`, joined);
        return;
      } else {
        this.bad(word, 'After a name comes nothing, or as "…", or a fallback with or.');
        return;
      }
    }
    const { start, end } = tag;
    this.into.push({
      type: "value",
      first,
      format,
      fallbacks,
      start,
      end,
    });
  }

  /** Whether this is a block tag of another template language. It is reported, and its block is open here too. */
  private foreign(tag: Tag): boolean {
    const [first, second] = tag.tokens;
    const last = tag.tokens.at(-1);
    const type = blockOf(tag.tokens);
    if (type === "each") {
      this.bad(tag, LIST);
      this.start(tag, { type, each: undefined });
      return true;
    }
    if (type === "if") {
      const turned = this.turned(tag.tokens.slice(1));
      const instead = turned && `{{if ${turned}}}`;
      this.bad(tag, say`Write ${instead ?? "{{if not …}}"}.`, instead);
      this.start(tag, { type, when: undefined });
      return true;
    }
    if (second !== undefined && last !== undefined && ELSE_IF.has(wordOf(first) ?? "")) {
      const block = this.open.at(-1);
      if (block?.type !== "if" || block.otherwise !== undefined) {
        // No {{else if …}} can stand here either.
        this.otherwise(tag, tag.tokens);
        return true;
      }
      const instead = `{{else if ${this.source.slice(second.start, last.end)}}}`;
      this.bad(tag, say`Write ${instead}.`, instead);
      this.into = [];
      block.branches.push({ when: undefined, body: this.into });
      return true;
    }
    return false;
  }

  /** The opposite of a condition, as `if` asks it, or undefined when these words are none. */
  private turned(rest: readonly Token[]): string | undefined {
    const words = rest.map((one) => this.shown(one));
    const [first, second, third] = words;
    if (words.length === 1) {
      return `not ${first}`;
    }
    if (words.length === 2 && first === "not") {
      return second;
    }
    const isNot = third === "not";
    const texts = rest.slice(isNot ? 3 : 2);
    const isRight = texts.every((one, index) =>
      index % 2 === 1
        ? wordOf(one) === "or"
        : one.type === texts[0]?.type && (one.type === "quoted" || one.type === "number"),
    );
    if (second !== "is" || texts.length % 2 === 0 || !isRight) {
      return undefined;
    }
    return `${first} is ${isNot ? "" : "not "}${texts.map((one) => this.shown(one)).join(" ")}`;
  }

  private operand(near: Span, token: Token | undefined): Operand | undefined {
    if (token === undefined) {
      return this.bad(near, 'After "or" comes a name, or text in quotes.');
    }
    if (token.type === "close") {
      return this.bad(token, '"/" can only stand at the start of a closing tag.');
    }
    if (token.type === "number") {
      const inQuotes = `"${this.shown(token)}"`;
      return this.bad(token, say`Write a number in quotes here: ${inQuotes}.`, inQuotes);
    }
    const word = wordOf(token);
    if (word !== undefined && isWord(word)) {
      return this.bad(token, say`"${word}" is a word of the language and cannot stand here.`);
    }
    return token;
  }
}
