import type { Problem, Span } from "./problem.ts";
import { problemAt } from "./problem.ts";
import type { Tag, Text, Token } from "./scan.ts";
import { MOST_PROBLEMS, scan } from "./scan.ts";
import type { Condition, NameRef, Node, Operand, Quoted } from "./tree.ts";

/** The words of the language. They cannot be names. */
export const WORDS: ReadonlySet<string> = new Set([
  "if",
  "else",
  "each",
  "in",
  "as",
  "or",
  "is",
  "not",
]);

interface OpenBlock extends Span {
  readonly type: "if" | "each";
  readonly branches: { readonly when: Condition | undefined; readonly body: Node[] }[];
  readonly each: { readonly item: NameRef; readonly list: NameRef } | undefined;
  readonly body: Node[];
  otherwise: Node[] | undefined;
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

const isBlockTag = (part: Text | Tag | undefined): boolean => {
  if (part?.type !== "tag") {
    return false;
  }
  const word = wordOf(part.tokens[0]);
  return part.tokens[0]?.type === "close" || word === "if" || word === "each" || word === "else";
};

/** A line with only block tags on it leaves nothing behind, not even its line break. */
function trimBlockLines(parts: (Text | Tag)[]): void {
  const isBlank = (part: Text | Tag | undefined): boolean =>
    part?.type === "text" && /^[ \t]*$/.test(part.text);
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
    const lead = before?.type === "text" ? /(^|[\r\n])[ \t]*$/.exec(before.text) : undefined;
    const tail = after?.type === "text" ? /^[ \t]*(\r\n|[\r\n]|$)/.exec(after.text) : undefined;
    // The start of a text counts as the start of a line only at the start of the template.
    const startsLine =
      before === undefined || (lead != null && (lead[1] !== "" || first - 1 === 0));
    const endsLine =
      after === undefined || (tail != null && (tail[1] !== "" || last + 2 === parts.length));
    if (startsLine && endsLine) {
      if (before?.type === "text" && lead != null) {
        before.text = before.text.slice(0, lead.index + (lead[1]?.length ?? 0));
      }
      for (const part of parts.slice(first, last)) {
        if (part.type === "text") {
          part.text = "";
        }
      }
      if (after?.type === "text" && tail != null) {
        after.text = after.text.slice(tail[0].length);
        after.start += tail[0].length;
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
      const message = `This ${this.shown(block)} is never closed. Add {{/${block.type}}} where it should end.`;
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

  private tag(tag: Tag): void {
    const [first, ...rest] = tag.tokens;
    if (first?.type === "close") {
      this.close(tag, first.word, rest);
      return;
    }
    const word = wordOf(first);
    switch (word) {
      case "if":
        this.start(tag, { type: "if", when: this.condition(tag, rest) });
        return;
      case "each":
        this.start(tag, { type: "each", each: this.each(tag, rest) });
        return;
      case "else":
        this.otherwise(tag, rest);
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
      this.bad(tag, `This comes after the {{else}} of ${this.shown(block)}, which must be last.`);
      return;
    }
    const body: Node[] = [];
    if (rest.length === 0) {
      block.otherwise = body;
    } else if (wordOf(rest[0]) !== "if") {
      this.bad(tag, "Write {{else}}, or {{else if …}} with a name.", "{{else}}");
    } else if (block.type === "each") {
      this.bad(tag, "A list has only {{else}}, for when it is empty.", "{{else}}");
    } else {
      block.branches.push({ when: this.condition(tag, rest.slice(1)), body });
    }
    this.into = body;
  }

  private close(tag: Tag, word: string, rest: readonly Token[]): void {
    const block = this.open.at(-1);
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
      const message = `This closes an "${word}", but the open block is ${this.shown(block)} from line ${line}.`;
      const suggestion = `{{/${block.type}}}`;
      this.problems.push(problemAt(this.source, tag, "wrong-close", message, { suggestion }));
      // If the block that it means is open too, the inner one was forgotten: close both.
      if (!this.open.some((one) => one.type === word)) {
        return;
      }
      this.finish();
    }
    this.finish();
  }

  /** Puts the innermost open block into the tree. */
  private finish(): void {
    const block = this.open.pop();
    if (block === undefined) {
      return;
    }
    this.into = block.outside;
    const span = { start: block.start, end: block.end };
    const otherwise = block.otherwise === undefined ? {} : { otherwise: block.otherwise };
    if (block.type === "each") {
      if (block.each !== undefined) {
        this.into.push({ type: "each", ...block.each, body: block.body, ...otherwise, ...span });
      }
      return;
    }
    const branches = block.branches.flatMap(({ when, body }) =>
      when === undefined ? [] : [{ when, body }],
    );
    this.into.push({ type: "if", branches, ...otherwise, ...span });
  }

  private each(tag: Tag, rest: readonly Token[]): OpenBlock["each"] {
    const [item, word, list, extra] = rest;
    if (
      item?.type !== "name" ||
      item.path.length > 1 ||
      WORDS.has(item.path[0] ?? "") ||
      wordOf(word) !== "in" ||
      list?.type !== "name" ||
      extra !== undefined
    ) {
      return this.bad(tag, "Write a list as {{each student in students}}.");
    }
    return { item, list };
  }

  private condition(tag: Tag, rest: readonly Token[]): Condition | undefined {
    const not = wordOf(rest[0]) === "not";
    const [name, is, ...right] = not ? rest.slice(1) : rest;
    if (name?.type !== "name" || WORDS.has(wordOf(name) ?? "")) {
      return this.bad(tag, "Write a condition as {{if approved}} or {{if not approved}}.");
    }
    if (is === undefined) {
      return { name, not, start: tag.start, end: tag.end };
    }
    const word = wordOf(is);
    if (word === "or") {
      return this.bad(is, 'A condition asks one thing. Use {{else if …}} in place of "or".');
    }
    if (word !== "is") {
      return this.bad(is, 'After the name comes nothing, or is "…", or is not "…".');
    }
    const isNot = wordOf(right[0]) === "not";
    const [text, extra] = isNot ? right.slice(1) : right;
    if (text?.type !== "quoted" || extra !== undefined) {
      const message = `Write one text in quotes after "is", such as {{if ${this.shown(name)} is "paid"}}.`;
      return this.bad(tag, message);
    }
    if (not) {
      return this.bad(tag, `Write {{if ${this.shown(name)} is not ${this.shown(text)}}}.`);
    }
    return { name, not: isNot, is: text, start: tag.start, end: tag.end };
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
        const joined = `${this.shown(first)}_${this.shown(word)}`;
        const span = { start: first.start, end: word.end };
        this.bad(span, `"${this.shown(span)}" is two words. A name is one word.`, joined);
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
      ...(format === undefined ? {} : { format }),
      fallbacks,
      start,
      end,
    });
  }

  private operand(near: Span, token: Token | undefined): Operand | undefined {
    if (token === undefined) {
      return this.bad(near, 'After "or" comes a name, or text in quotes.');
    }
    if (token.type === "close") {
      return this.bad(token, '"/" can only stand at the start of a closing tag.');
    }
    const word = wordOf(token);
    if (word !== undefined && WORDS.has(word)) {
      return this.bad(token, `"${word}" is a word of the language and cannot stand here.`);
    }
    return token;
  }
}
