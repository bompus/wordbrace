import { decidesPlace, isLink, oddIn } from "./address.ts";
import { Doubts } from "./doubts.ts";
import type { Filled } from "./filled.ts";
import { isFilled, optionalAround, withFilled } from "./filled.ts";
import type { Formats } from "./formats.ts";
import type { Shape } from "./names.ts";
import { namesIn } from "./names.ts";
import { parse } from "./parse.ts";
import type { Place } from "./place.ts";
import {
  ADDRESS,
  TEXT,
  advance,
  afterValue,
  asGap,
  isTelling,
  join,
  refusal,
  riskOf,
} from "./place.ts";
import type { Problem, ProblemCode, Span } from "./problem.ts";
import { forgetLines, problemAt } from "./problem.ts";
import { MOST_PROBLEMS } from "./scan.ts";
import { addAddress, addText, endAddress } from "./steps.ts";
import { closest } from "./suggest.ts";
import type { Condition, NameRef, Node, NumberRef, Operand, Quoted } from "./tree.ts";
import type { Compared } from "./values.ts";
import { FORMAT_WORDS, KIND_WORDS, itemOf, quoted, say } from "./words.ts";

export type Output = "text" | "line" | "html" | "url";

/** What a host decides about its templates, as far as checking needs it. */
export interface Rules {
  readonly names: ReadonlyMap<string, Shape>;
  readonly output: Output;
  readonly missing: "report" | "empty";
  readonly formats: Formats;
  readonly maxSource: number;
  readonly maxDepth: number;
}

/** Where a value comes from: `slot` 0 is what the host gives, and each list around it has the next. */
export interface Access extends Span {
  readonly slot: number;
  readonly path: readonly string[];
  readonly shape: Shape;
  /** For one name of each item, as in `{{students.name as "list"}}`: its path in the item. `path` leads to the list. */
  readonly inner?: readonly string[];
  /** For the number of items, as in `{{students.count}}`: what is known about the list. `path` leads to it. */
  readonly counted?: { readonly optional: boolean };
}

/** How a value is written: as it is, escaped for HTML, or as a part of an address. */
export type Writing = "text" | "html" | "address-whole" | "address-part";

/** A checked template. Every name in it is known and of a kind that fits. */
export type Step =
  | { readonly type: "text"; readonly text: string }
  | ({
      readonly type: "value";
      /** The first one that is not missing is written. A text stands for itself. */
      readonly parts: readonly (Access | string)[];
      readonly format: string | undefined;
      readonly writing: Writing;
    } & Span)
  | {
      readonly type: "if";
      readonly branches: readonly {
        readonly access: Access;
        readonly not: boolean;
        readonly is: Compared | undefined;
        readonly body: readonly Step[];
      }[];
      readonly otherwise: readonly Step[];
    }
  | {
      readonly type: "each";
      readonly access: Access;
      readonly slot: number;
      readonly body: readonly Step[];
      readonly otherwise: readonly Step[];
    }
  /** Around an address in an attribute that a value is a part of. It is looked at once more when it is complete. */
  | { readonly type: "address-start" }
  /** The fixed text of the address can turn a plain value into a step to another path. */
  | { readonly type: "loose" }
  /** A "/" comes next. When the address is only "/" by then, the two lead to another site. */
  | { readonly type: "slash" }
  | ({ readonly type: "address-end" } & Span);

export interface Checked {
  readonly steps: readonly Step[];
  readonly uses: readonly string[];
  readonly mistakes: readonly Problem[];
  readonly warnings: readonly Problem[];
}

export function check(source: string, rules: Rules): Checked {
  const mistakes: Problem[] = [];
  if (source.length > rules.maxSource) {
    const message = `This template has more than ${rules.maxSource} characters.`;
    // Without the source: it would be read for its lines.
    mistakes.push(problemAt("", { start: 0, end: 0 }, "too-much", message));
    return { steps: [], uses: [], mistakes, warnings: [] };
  }
  const nodes = parse(source, rules.maxDepth, mistakes);
  const checked = new Checker(source, rules, mistakes).check(nodes);
  forgetLines();
  return checked;
}

/** The text itself, without its quotes, so that a suggestion can replace it. */
const inQuotes = ({ start, end }: Span): Span => ({ start: start + 1, end: end - 1 });

/** Kinds of values that can be any text. */
const ANY_TEXT: ReadonlySet<Shape["kind"]> = new Set(["text", "link", "html", "list"]);

/** What other languages call the number of items. */
const LIKE_COUNT: ReadonlySet<string> = new Set(["length", "size"]);

const WITH_BREAKS = '"lines" writes <br> for each line break, and that';

interface Item {
  readonly name: string;
  readonly shape: Shape;
}

class Checker {
  private readonly source: string;
  private readonly rules: Rules;
  private readonly mistakes: Problem[];
  private readonly warnings: Problem[] = [];
  private readonly uses: string[] = [];
  /** The names of a template with very many of them. */
  private manyUses: Set<string> | undefined;
  /** The items of the lists around this place, the outermost first. */
  private items: readonly Item[] = [];
  /** Every item name in the template, with the tag of its list. */
  private allItems: Map<string, string> | undefined;
  private nodes: readonly Node[] = [];
  /** What an `if` around this place says is filled in. */
  private filled: Filled | undefined;
  /** How many blocks around this place have a condition with a mistake. */
  private unclear = 0;
  private place: Place;
  /** Whether tags are wrong or missing, so that nobody can say where the blocks end in the HTML. */
  private readonly isBroken: boolean;
  /** Where the outermost list around this place starts. What stands in it can also come before its start. */
  private loopStart: number | undefined;
  /** Made when it is needed: most templates have nothing that is in doubt. */
  private doubts: Doubts | undefined;
  /** The values that were written into the HTML. */
  private readonly placed: (Span & { readonly at: Place["at"] })[] = [];
  /** The formats in the HTML that write `<br>`. */
  private readonly withBreaks: Span[] = [];
  /** Where in the template the address starts that is being read. */
  private addressAt = 0;
  /** The address that was refused last for what is odd in it. */
  private refusedAt = -1;
  /** How many addresses ended so far. */
  private ended = 0;

  constructor(source: string, rules: Rules, mistakes: Problem[]) {
    this.source = source;
    this.rules = rules;
    this.mistakes = mistakes;
    this.isBroken = mistakes.length > 0;
    this.place = rules.output === "url" ? ADDRESS : TEXT;
  }

  check(nodes: readonly Node[]): Checked {
    this.nodes = nodes;
    const steps = this.steps(nodes);
    this.refuseDoubtful();
    const inOrder = (problems: readonly Problem[]): readonly Problem[] =>
      problems.length < 2
        ? problems
        : problems
            .toSorted((one, other) => one.line - other.line || one.column - other.column)
            .slice(0, MOST_PROBLEMS);
    return {
      steps,
      uses: this.manyUses === undefined ? this.uses : [...this.manyUses].sort(),
      mistakes: inOrder(this.mistakes),
      warnings: inOrder(this.warnings),
    };
  }

  /** Refuses the values that can be in another place than it seems, because of SVG or MathML before them. */
  private refuseDoubtful(): void {
    const { doubts } = this;
    if (doubts === undefined) {
      return;
    }
    for (const format of this.withBreaks) {
      // There, a browser ends the SVG at a <br>, so a value would change what stands around it.
      if (format.start >= doubts.foreignFrom) {
        this.wrong(format, "wrong-place", `${WITH_BREAKS} cannot stand after an <svg> or <math>.`);
      }
    }
    const from = doubts.firstUncertain(this.source);
    for (const value of from === Number.POSITIVE_INFINITY ? [] : this.placed) {
      if (value.start >= from) {
        const message =
          'It is not certain where in the HTML this is, because of a "<![CDATA[", or a "<" in a script, style or title, after an <svg>, <math>, <select>, <frameset>, <template> or <noscript>.';
        this.wrong(value, "wrong-place", message);
      }
    }
  }

  private collectItems(nodes: readonly Node[], items: Map<string, string>): Map<string, string> {
    for (const node of nodes) {
      if (node.type === "each") {
        items.set(node.item.path[0] ?? "", this.shown(node));
        this.collectItems(node.body, items);
        this.collectItems(node.otherwise ?? [], items);
      } else if (node.type === "if") {
        for (const branch of node.branches) {
          this.collectItems(branch.body, items);
        }
        this.collectItems(node.otherwise ?? [], items);
      }
    }
    return items;
  }

  private shown(span: Span): string {
    return this.source.slice(span.start, span.end);
  }

  /** For the messages of `repeat`: with a tagged template in it, Bun checks a list about 7% slower. */
  private brief(span: Span): string {
    return say`${this.shown(span)}`;
  }

  private wrong(
    span: Span,
    code: ProblemCode,
    message: string,
    more?: { readonly name?: string; readonly suggestion?: string | undefined },
  ): undefined {
    // Working out a place costs time, and nobody reads more mistakes than this.
    if (this.mistakes.length < MOST_PROBLEMS) {
      const { name, suggestion } = more ?? {};
      const ask = suggestion === undefined ? "" : say` Did you mean "${suggestion}"?`;
      this.mistakes.push(
        problemAt(this.source, span, code, message + ask, {
          ...(name === undefined ? {} : { name }),
          ...(suggestion === undefined ? {} : { suggestion }),
        }),
      );
    }
    return undefined;
  }

  private no(...args: Parameters<Checker["wrong"]>): false {
    this.wrong(...args);
    return false;
  }

  private steps(nodes: readonly Node[]): readonly Step[] {
    const steps: Step[] = [];
    const unscripted = this.doubts?.enter();
    for (let index = 0; index < nodes.length; index++) {
      const node = nodes[index]!;
      switch (node.type) {
        case "text":
          this.text(node, steps, nodes[index + 1]?.type === "value" ? nodes[index + 2] : undefined);
          break;
        case "value":
          this.value(node, steps);
          break;
        case "if":
          this.choose(node, steps);
          break;
        case "each":
          this.repeat(node, steps);
          break;
      }
    }
    this.doubts?.leave(unscripted, this.loopStart);
    return steps;
  }

  // Text and places

  /** When one value comes next, `later` is what stands behind it. */
  private text(node: Node & { readonly type: "text" }, steps: Step[], later?: Node): void {
    const { output } = this.rules;
    if (output === "text" || output === "line") {
      steps.push({ type: "text", text: node.text });
      return;
    }
    if (this.place.at === "address" && this.place.whole && !this.endsAddress(node.text)) {
      const span = { start: node.start, end: node.start + 1 };
      this.wrong(
        span,
        "wrong-place",
        "The address is complete before this. Nothing can follow it.",
      );
    }
    this.lookForOdd(node, 0);
    let from = 0;
    for (let at = 0; at < node.text.length;) {
      const { place } = this;
      const before = place.at;
      const next = advance(place, node.text, at);
      if (isTelling(place, next.place)) {
        const here = node.start + next.at;
        this.doubts ??= new Doubts();
        this.doubts.see(place, next, node.text, at, this.loopStart ?? here, here);
      }
      this.place = next.place;
      ({ at } = next);
      if (before !== "address" && this.place.at === "address") {
        this.addressAt = node.start + at;
        this.lookForOdd(node, at);
        // Nothing has to be looked at while rendering when all of the address is fixed text or one value.
        const isMarked =
          at < node.text.length
            ? !node.text.includes(this.place.quote, at)
            : later?.type !== "text" || !this.endsAddress(later.text);
        if (isMarked) {
          this.place = { ...this.place, isMarked };
          addText(steps, node.text.slice(from, at), from > 0);
          steps.push({ type: "address-start" });
          from = at;
        }
      } else if (before === "address" && this.place.at !== "address") {
        this.ended++;
        if (place.isMarked) {
          // Without the quote that ends it.
          addAddress(steps, node.text.slice(from, at - 1));
          endAddress(steps, this.addressAt, node.start + at - 1);
          from = at - 1;
        }
      }
    }
    if (this.place.isMarked) {
      addAddress(steps, node.text.slice(from));
    } else if (from < node.text.length) {
      addText(steps, node.text.slice(from), from > 0);
    }
  }

  /** Looks at the piece of an address that starts at `from` in this text, up to its end or the end of the text. */
  private lookForOdd({ start, text }: Node & { readonly type: "text" }, from: number): void {
    if (this.place.at !== "address") {
      return;
    }
    const { quote } = this.place;
    const end = quote === "" ? -1 : text.indexOf(quote, from);
    const piece = text.slice(from, end === -1 ? undefined : end + 1);
    const odd = oddIn(piece, this.rules.output === "html");
    if (odd !== -1) {
      this.place = { ...this.place, odd: start + from + odd };
      this.refuseOdd();
    }
  }

  /**
   * Refuses an address with a value in it and something that a browser reads as something else. Without this, what
   * looks like the end of the host could be a part of it.
   */
  private refuseOdd(): void {
    const { at, filled, odd } = this.place;
    if (at !== "address" || !filled || odd === -1 || this.refusedAt === this.addressAt) {
      return;
    }
    this.refusedAt = this.addressAt;
    const message =
      this.source[odd] === "&"
        ? 'In an address with a value in it, write "&" as "&amp;", and other characters as they are, without "&".'
        : "An address with a value in it cannot have a backslash, a tab or a line break.";
    this.wrong({ start: odd, end: odd + 1 }, "wrong-place", message);
  }

  /** Whether this text starts with the end of the address. In a template for one address, nothing ends it. */
  private endsAddress(text: string): boolean {
    return this.place.quote !== "" && text.startsWith(this.place.quote);
  }

  /**
   * The body of a list was looked at as the first item sees it. In an address, the items after it start with what an
   * item left there. That is safe when the start of the address was decided before the list, and no item ends it.
   */
  private refuseRestart(node: Span, start: Place, ended: number, placed: Checker["placed"]): void {
    if (
      start.at === "address" &&
      placed.some(({ at }) => at === "address") &&
      (this.ended !== ended || start.whole || !decidesPlace(start.read))
    ) {
      const message =
        "A list with values in an address needs the start of the address before it, and the end behind it.";
      this.wrong(node, "wrong-place", message);
    }
  }

  /** Refuses a value that could be any text. The host says what the texts of a choice are. */
  private refuseText(
    node: Node & { readonly type: "value" },
    parts: readonly (Access | string)[],
    risk: string,
  ): void {
    for (const [index, part] of parts.entries()) {
      if (typeof part !== "string" && ANY_TEXT.has(part.shape.kind)) {
        const message = say`A text in "${this.place.attribute}" could ${risk}. Only a number or a choice can stand here.`;
        const span = index === 0 ? node.first : node.fallbacks[index - 1];
        this.wrong(span ?? node, "wrong-place", message);
      }
    }
  }

  /** Decides how a value is written at this place, and refuses it where none may stand. */
  private writing(
    node: Node & { readonly type: "value" },
    parts: readonly (Access | string)[],
  ): Writing | undefined {
    const { output } = this.rules;
    if (output === "text" || output === "line") {
      return "text";
    }
    const { place } = this;
    this.placed.push({ start: node.start, end: node.end, at: place.at });
    const refused = refusal(place);
    if (refused !== undefined) {
      return this.wrong(node, "wrong-place", refused);
    }
    if (place.at !== "address") {
      this.place = afterValue(place, false);
      const risk = riskOf(place);
      if (risk !== undefined) {
        this.refuseText(node, parts, risk);
      }
      return "html";
    }
    if (place.whole) {
      const message = "The address is complete before this. Nothing can follow it.";
      return this.wrong(node, "wrong-place", message);
    }
    if (place.read !== "") {
      if (decidesPlace(place.read)) {
        this.place = afterValue(place, false);
        this.refuseOdd();
        return "address-part";
      }
      const message =
        'A value cannot choose where an address goes. Write its start as text, up to the "/" after the host.';
      return this.wrong(node, "wrong-place", message);
    }
    this.place = afterValue(place, true);
    for (const [index, part] of parts.entries()) {
      const isFine = typeof part === "string" ? isLink(part) : part.shape.kind === "link";
      if (!isFine) {
        const span = [node.first, ...node.fallbacks][index] ?? node;
        const message = say`An address starts with a link or with fixed text, and ${this.shown(span)} is not a link.`;
        return this.wrong(span, "wrong-kind", message);
      }
    }
    if (node.format !== undefined) {
      return this.wrong(
        node.format,
        "wrong-place",
        "A link that is the whole address has no format.",
      );
    }
    return "address-whole";
  }

  // Values

  private value(node: Node & { readonly type: "value" }, steps: Step[]): void {
    const { format } = node;
    const first =
      format !== undefined && node.first.type === "name"
        ? this.find(node.first, this.rules.formats().get(format.text)?.for === "number", true)
        : this.operand(node.first);
    if (node.format !== undefined && !this.formatFits(node.first, first, node.format)) {
      return;
    }
    const isFormatted = node.format !== undefined;
    const parts: (Access | string)[] = [];
    if (first !== undefined && this.isPrintable(first, isFormatted)) {
      parts.push(first);
    }
    for (const fallback of node.fallbacks) {
      const part = this.operand(fallback);
      if (part !== undefined && this.isPrintable(part, false)) {
        parts.push(part);
      }
    }
    if (parts.length <= node.fallbacks.length) {
      return;
    }
    const isBetweenTags = this.rules.output === "html" && this.place.at === "text";
    const writing = this.writing(node, parts);
    if (writing === undefined) {
      return;
    }
    if (node.format?.text === "lines" && this.rules.output === "html") {
      if (!isBetweenTags) {
        this.wrong(node.format, "wrong-place", `${WITH_BREAKS} can only stand between tags.`);
        return;
      }
      this.withBreaks.push(node.format);
    }
    if (this.rules.missing === "report") {
      this.warnMissing(node, parts);
    }
    const { start, end } = node;
    steps.push({ type: "value", parts, format: node.format?.text, writing, start, end });
  }

  private operand(operand: Operand): Access | string | undefined {
    return operand.type === "quoted" ? operand.text : this.find(operand, true);
  }

  private isPrintable(part: Access | string, isFormatted: boolean): boolean {
    return (
      typeof part === "string" || (isFormatted && part.shape.kind !== "html") || this.canPrint(part)
    );
  }

  private canPrint(access: Access): boolean {
    const { kind } = access.shape;
    if (kind === "text" || kind === "number") {
      return true;
    }
    const name = this.shown(access);
    switch (access.shape.kind) {
      case "list": {
        const item = itemOf(name);
        const message = say`"${name}" is a list. Use {{each ${item} in ${name}}} … {{/each}}.`;
        return this.no(access, "wrong-kind", message);
      }
      case "yes-no": {
        const message = say`"${name}" is yes or no and cannot be printed. Use {{if ${name}}} … {{/if}}.`;
        return this.no(access, "wrong-kind", message);
      }
      case "group": {
        const [inner] = access.shape.names.keys();
        const message = say`"${name}" is a group of names. Write one of them, such as {{${name}.${inner ?? ""}}}.`;
        return this.no(access, "wrong-kind", message);
      }
      case "html":
        if (this.rules.output === "html" && this.place.at === "text") {
          return true;
        }
        return this.no(
          access,
          "wrong-place",
          say`"${name}" is finished HTML and can only stand between tags, in a template for HTML.`,
        );
      case "text":
      case "number":
      case "date":
      case "link":
      case "choice":
        return true;
    }
  }

  /** The name that was probably meant. Looking for it takes time, and is left out when nobody will read it. */
  private closest(word: string, all: () => Iterable<string>): string | undefined {
    return this.mistakes.length < MOST_PROBLEMS ? closest(word, all()) : undefined;
  }

  private formatFits(
    first: Operand,
    access: Access | string | undefined,
    format: Span & { readonly text: string },
  ): boolean {
    if (access === undefined) {
      return false;
    }
    const kind = this.rules.formats().get(format.text)?.for;
    if (kind === undefined) {
      const suggestion = this.closest(format.text, () => this.rules.formats().keys());
      const message = say`There is no format "${format.text}".`;
      return this.no(inQuotes(format), "unknown-format", message, { suggestion });
    }
    if (typeof access === "string") {
      return this.no(first, "wrong-kind", "A format needs a name before it.");
    }
    const { shape } = access;
    const isPlainList =
      shape.kind === "list" && ["text", "number", "choice"].includes(shape.item.kind);
    if (kind === "list" ? isPlainList : kind === (shape.kind === "choice" ? "text" : shape.kind)) {
      return true;
    }
    const what =
      shape.kind === "list" && kind === "list"
        ? `a list of ${shape.item.kind === "group" || shape.item.kind === "list" ? `${shape.item.kind}s` : `${FORMAT_WORDS[shape.item.kind === "choice" ? "text" : shape.item.kind]}`}`
        : KIND_WORDS[shape.kind];
    const message = say`"${format.text}" is for ${FORMAT_WORDS[kind]}, and "${this.shown(first)}" is ${what}.`;
    return this.no(format, "wrong-kind", message);
  }

  private warnMissing(
    node: Node & { readonly type: "value" },
    parts: readonly (Access | string)[],
  ): void {
    const last = parts.at(-1);
    if (
      this.unclear > 0 ||
      this.warnings.length >= MOST_PROBLEMS ||
      !parts.every((part) => typeof part !== "string" && this.mayWriteNothing(part)) ||
      last === undefined ||
      typeof last === "string"
    ) {
      return;
    }
    const inner = this.source.slice(node.start + 2, node.end - 2).trim();
    const message = say`"${this.shown(last)}" can be missing. Add a fallback, such as {{${inner} or "…"}}.`;
    const { name } = last.shape;
    this.warnings.push(problemAt(this.source, last, "may-be-missing", message, { name }));
  }

  /** Warns for a name that a condition or an `each` needs, when a group or an item around it can be missing. */
  private warnNeeded(access: Access): void {
    const { shape, slot, path } = access;
    if (shape.optional || this.unclear > 0 || this.rules.missing !== "report") {
      return;
    }
    const around = this.optionalAround(access);
    if (around === undefined || this.warnings.length >= MOST_PROBLEMS) {
      return;
    }
    const item = this.items[slot - 1];
    const outer = [...(item === undefined ? [] : [item.name]), ...path.slice(0, around)].join(".");
    const message = say`"${this.shown(access)}" can be missing. Put {{if ${outer}}} … {{/if}} around it.`;
    const { name } = shape;
    this.warnings.push(problemAt(this.source, access, "may-be-missing", message, { name }));
  }

  /** Whether a name that is printed can leave nothing. A list does too when every item is missing. */
  private mayWriteNothing(access: Access): boolean {
    const { shape } = access;
    return (shape.kind === "list" && shape.item.optional) || this.mayBeMissing(access);
  }

  private mayBeMissing(access: Access): boolean {
    const { shape, slot, path } = access;
    return (
      (shape.optional && !isFilled(this.filled, slot, path, path.length)) ||
      this.optionalAround(access) !== undefined
    );
  }

  private optionalAround(access: Access): number | undefined {
    const item = this.items[access.slot - 1]?.shape;
    return optionalAround(this.filled, access, item, this.rules.names);
  }

  // Names

  /**
   * Looks a name up, and reports it when it is not there. With `ofItems`, it can also be a name of each item of a list,
   * such as `students.name`: together they are a list too. `takesNumber` is whether a number can stand here.
   */
  private find(ref: NameRef, takesNumber: boolean, ofItems = false): Access | undefined {
    const { path } = ref;
    const head = path[0] ?? "";
    let slot = this.items.length;
    while (slot > 0 && this.items[slot - 1]?.name !== head) {
      slot--;
    }
    const item = this.items[slot - 1];
    let shape = item?.shape ?? this.rules.names.get(head);
    if (shape === undefined) {
      return this.unknown(ref, head);
    }
    let shown = head;
    let list: Shape | undefined;
    let listEnd = path.length;
    let isOptional = false;
    for (let index = 1; index < path.length; index++) {
      const part = path[index] ?? "";
      if (
        shape.kind === "list" &&
        list === undefined &&
        index === path.length - 1 &&
        !namesIn(shape.item)?.has("count")
      ) {
        if (part === "count") {
          this.use(shape.name);
          return {
            slot,
            path: path.slice(item === undefined ? 0 : 1, -1),
            shape: { kind: "number", name: shape.name, optional: false },
            counted: { optional: shape.optional },
            start: ref.start,
            end: ref.end,
          };
        }
        if (takesNumber && LIKE_COUNT.has(part) && !namesIn(shape.item)?.has(part)) {
          const message = say`"${shown}" is a list, and has no "${part}".`;
          const suggestion = `${shown}.count`;
          return this.wrong(ref, "unknown-name", message, { name: this.shown(ref), suggestion });
        }
      }
      if (ofItems && list === undefined && shape.kind === "list" && shape.item.kind === "group") {
        list = shape;
        listEnd = index;
        shape = shape.item;
        // What is around the list says nothing about its items.
        isOptional = shape.optional;
      }
      if (shape.kind === "list") {
        const outer = list === undefined ? shown : path.slice(0, listEnd).join(".");
        const [what, where] =
          list === undefined ? ["a list", ""] : [`a list in the list "${outer}"`, " around it"];
        const message = say`"${shown}" is ${what}. Use {{each ${itemOf(outer)} in ${outer}}} … {{/each}}${where}.`;
        return this.wrong(ref, "wrong-kind", message);
      }
      if (shape.kind !== "group") {
        const message = say`"${shown}" is ${KIND_WORDS[shape.kind]}, and has no "${part}".`;
        return this.wrong(ref, "unknown-name", message);
      }
      const { names }: { readonly names: ReadonlyMap<string, Shape> } = shape;
      const next: Shape | undefined = names.get(part);
      if (next === undefined) {
        const near = this.closest(part, () => names.keys());
        const after = path.slice(index + 1);
        const suggestion = near === undefined ? undefined : [shown, near, ...after].join(".");
        const message = say`"${shown}" has no "${part}".`;
        return this.wrong(ref, "unknown-name", message, { name: this.shown(ref), suggestion });
      }
      shape = next;
      isOptional ||= shape.optional;
      shown += `.${part}`;
    }
    this.use(shape.name);
    const { start, end } = ref;
    const from = item === undefined ? 0 : 1;
    if (list === undefined) {
      return { slot, path: from === 0 ? path : path.slice(from), shape, start, end };
    }
    this.use(list.name);
    // A name in a group that can be missing can be missing too.
    const each: Shape = { ...shape, optional: isOptional };
    return {
      slot,
      path: path.slice(from, listEnd),
      shape: { kind: "list", item: each, name: shape.name, optional: list.optional },
      inner: path.slice(listEnd),
      start,
      end,
    };
  }

  /** Puts a name in its place in the alphabet, once. For the few names of most templates, a `Set` takes longer. */
  private use(name: string): void {
    const { uses } = this;
    if (uses.length === 64) {
      this.manyUses ??= new Set(uses);
      this.manyUses.add(name);
      return;
    }
    let at = uses.length;
    while (at > 0 && (uses[at - 1] ?? "") > name) {
      at--;
    }
    if (uses[at - 1] !== name) {
      uses.splice(at, 0, name);
    }
  }

  private unknown(ref: NameRef, head: string): undefined {
    const name = this.shown(ref);
    this.allItems ??= this.collectItems(this.nodes, new Map());
    const list = this.allItems.get(head);
    if (list !== undefined) {
      const message = say`"${head}" only exists between ${list} and its {{/each}}.`;
      return this.wrong(ref, "unknown-name", message, { name });
    }
    // The innermost item first: a name without its item is the usual mistake.
    const inner = this.items.toReversed().find((item) => namesIn(item.shape)?.has(head));
    if (inner !== undefined) {
      const suggestion = `${inner.name}.${name}`;
      const message = say`There is no "${name}" here.`;
      return this.wrong(ref, "unknown-name", message, { name, suggestion });
    }
    const near = this.closest(head, () => [
      ...this.rules.names.keys(),
      ...this.items.map((one) => one.name),
    ]);
    const suggestion = near === undefined ? undefined : [near, ...ref.path.slice(1)].join(".");
    return this.wrong(ref, "unknown-name", say`There is no "${name}".`, { name, suggestion });
  }

  // Blocks

  private choose(node: Node & { readonly type: "if" }, steps: Step[]): void {
    const start = this.place;
    const { filled } = this;
    const ends: Place[] = [];
    // Nobody knows what a condition with a mistake says about the names in this block, so nothing is warned about there.
    const isUnclear = node.branches.some((one) => one.when === undefined);
    this.unclear += isUnclear ? 1 : 0;
    // What the conditions before this one say when they were not true.
    let known = filled;
    const branches: Extract<Step, { readonly type: "if" }>["branches"][number][] = [];
    for (const { when, body } of node.branches) {
      const access = when && this.condition(when);
      this.filled = known;
      if (access !== undefined && when !== undefined) {
        if (access.shape.kind === "yes-no") {
          this.warnNeeded(access);
        }
        const [met, unmet] = [
          this.filledWhen(true, when, access),
          this.filledWhen(false, when, access),
        ];
        this.filled = met === undefined ? known : withFilled(known, met);
        known = unmet === undefined ? known : withFilled(known, unmet);
      }
      this.place = start;
      const inner = this.steps(body);
      ends.push(this.place);
      if (access !== undefined && when !== undefined) {
        branches.push({
          access,
          not: when.not,
          is: when.is && comparedWith(when.is),
          body: inner,
        });
      }
    }
    this.filled = known;
    this.place = start;
    const otherwise = this.steps(node.otherwise ?? []);
    ends.push(this.place);
    this.filled = filled;
    this.unclear -= isUnclear ? 1 : 0;
    this.meet(node, ends, start);
    steps.push({ type: "if", branches, otherwise });
  }

  /** What is filled in when a condition is true, or when it is not. */
  private filledWhen(isTrue: boolean, { is, not }: Condition, access: Access): Access | undefined {
    const { counted, path } = access;
    const canBeNone =
      counted !== undefined && is?.some((one) => one.type === "number" && one.value === 0) === true;
    if (isTrue !== not) {
      if (!canBeNone || !counted.optional) {
        return access;
      }
      // The list can be missing, and what is around it is there.
      return path.length === 0 ? undefined : { ...access, path: path.slice(0, -1) };
    }
    // It has some items, or it cannot be counted, because what is around it is missing.
    return canBeNone && !this.mayBeMissing(access) ? access : undefined;
  }

  /** Goes on where all ways through a block end, or reports that they do not end in the same place. */
  private meet(node: Span, ends: readonly Place[], start: Place): void {
    let place: Place | undefined = ends[0];
    for (const end of ends) {
      place = place && join(place, end);
    }
    if (place === undefined && !this.isBroken) {
      const message = say`The parts of ${this.shown(node)} must end in the same place in the HTML, such as all behind the same tag or quote.`;
      this.wrong(node, "wrong-place", message);
    }
    this.place = place ?? start;
    this.refuseOdd();
  }

  private condition(when: Condition): Access | undefined {
    const access = this.find(when.name, when.is !== undefined);
    if (access?.counted !== undefined && when.is === undefined) {
      const instead = `{{if ${when.not ? "not " : ""}${when.name.path.slice(0, -1).join(".")}}}`;
      const message = say`"${this.shown(when.name)}" is always a number, and 0 is one too. Write ${instead}, or compare it with "is".`;
      return this.wrong(when.name, "wrong-kind", message);
    }
    if (access === undefined || when.is === undefined) {
      return access;
    }
    const { kind } = access.shape;
    const [first] = when.is;
    if (first !== undefined && kind !== "choice" && kind !== "text" && kind !== "number") {
      const message = say`"is" compares text and numbers, and "${this.shown(when.name)}" is ${KIND_WORDS[kind]}.`;
      return this.wrong(first, "wrong-kind", message);
    }
    let isRight = true;
    for (const is of when.is) {
      isRight = this.canBe(when.name, access, is) && isRight;
    }
    return isRight ? access : undefined;
  }

  /** Whether a text or a number can be this one. */
  private canBe(ref: NameRef, { shape }: Access, is: Quoted | NumberRef): boolean {
    const name = this.shown(ref);
    if (is.type === "number") {
      if (shape.kind === "number") {
        // More digits than a number can have give Infinity, which a built template cannot hold as JSON.
        return Number.isFinite(is.value) || this.no(is, "wrong-kind", "This number is too large.");
      }
      const message = say`"${name}" is ${KIND_WORDS[shape.kind]}. Write "${this.shown(is)}", in quotes.`;
      return this.no(is, "wrong-kind", message);
    }
    if (shape.kind === "number") {
      const message = say`"${name}" is a number. Write one without quotes, such as {{if ${name} is 1}}.`;
      return this.no(is, "wrong-kind", message);
    }
    if (shape.kind === "choice" && !shape.of.includes(is.text)) {
      if (this.mistakes.length >= MOST_PROBLEMS) {
        // The message names all choices, and nobody would read it.
        return false;
      }
      const suggestion = this.closest(is.text, () => shape.of);
      const message = say`"${name}" is never "${is.text}".` + ` It can be ${quoted(shape.of)}.`;
      return this.no(inQuotes(is), "wrong-choice", message, { suggestion });
    }
    return true;
  }

  /**
   * The body of a list was looked at as the first item sees it. When an item leaves something in an element whose text
   * is not HTML, the items after it start with that.
   */
  private leftBehind(start: Place, placed: Checker["placed"]): void {
    const end = this.place;
    if (end.at !== start.at || end.tag !== start.tag || !(end.at === "raw" || end.at === "plain")) {
      return;
    }
    const from = this.loopStart ?? 0;
    this.doubts ??= new Doubts();
    if (end.opened > start.opened) {
      this.doubts.add(Number.MAX_SAFE_INTEGER, from, end.tag);
    }
    if (end.whole && !start.whole) {
      if (end.at === "raw") {
        this.doubts.add(Number.POSITIVE_INFINITY, from);
      }
      for (const value of placed.filter(({ at }) => at === "plain")) {
        this.wrong(value, "wrong-place", refusal(end) ?? "");
      }
    }
  }

  private repeat(node: Node & { readonly type: "each" }, steps: Step[]): void {
    const access = this.find(node.list, false);
    const start = this.place;
    const name = node.item.path[0] ?? "";
    const isTaken = this.rules.names.has(name) || this.items.some((item) => item.name === name);
    if (isTaken) {
      const message = `"${this.brief(node.item)}" is a name already. Give the items of this list another name.`;
      this.wrong(node.item, "wrong-kind", message);
    }
    if (access !== undefined && access.shape.kind !== "list") {
      const message = `"${this.brief(node.list)}" is ${KIND_WORDS[access.shape.kind]}, not a list.`;
      this.wrong(node.list, "wrong-kind", message);
    } else if (access !== undefined) {
      this.warnNeeded(access);
    }
    const otherwise = this.steps(node.otherwise ?? []);
    const emptyEnd = this.place;
    if (isTaken || access?.shape.kind !== "list") {
      // Without its list nothing is known about the items, so the body is not looked at.
      this.place = start;
      return;
    }
    const { filled, items, loopStart } = this;
    this.loopStart ??= node.start;
    this.items = [...items, { name, shape: access.shape.item }];
    // With an item, the list is there.
    this.filled = withFilled(filled, access);
    this.place = asGap(start);
    const placedBefore = this.placed.length;
    const { ended } = this;
    const body = this.steps(node.body);
    const placed = this.placed.slice(placedBefore);
    this.leftBehind(start, placed);
    this.refuseRestart(node, start, ended, placed);
    this.filled = filled;
    this.items = items;
    this.loopStart = loopStart;
    const again = join(asGap(start), this.place);
    if (again === undefined && !this.isBroken) {
      const message = `Each item of ${this.brief(node)} must end in the place in the HTML where it starts.`;
      this.wrong(node, "wrong-place", message);
    }
    if (again === undefined) {
      this.place = start;
    } else {
      this.meet(node, node.otherwise === undefined ? [start, again] : [again, emptyEnd], start);
    }
    steps.push({ type: "each", access, slot: items.length + 1, body, otherwise });
  }
}

/** The texts or numbers of a condition. Most have one, which stands alone. */
function comparedWith(all: readonly (Quoted | NumberRef)[]): Compared | undefined {
  const values = all.map((one) => (one.type === "number" ? one.value : one.text));
  return values.length === 1 ? values[0] : values;
}
