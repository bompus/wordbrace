import { encodePart, isPlainPart, staysInPlace } from "./address.ts";
import type { Access, Output, Step } from "./check.ts";
import { breakLines, escapeHtml } from "./escape.ts";
import type { FormatContext, Formats } from "./formats.ts";
import { isDay, needsTime } from "./formats.ts";
import type { Shape } from "./names.ts";
import type { Problem, ProblemCode, Span } from "./problem.ts";
import { forgetLines, problemAt } from "./problem.ts";
import { MOST_PROBLEMS } from "./scan.ts";
import {
  NOT_A_GROUP,
  NOT_A_LIST,
  countAt,
  forgetLinks,
  isMet,
  readOne,
  stateOf,
  weightOf,
} from "./values.ts";
import { say } from "./words.ts";

export interface Setup {
  readonly output: Output;
  readonly missing: "report" | "empty";
  readonly formats: Formats;
  readonly context: FormatContext;
  /** Tags that are run and list items that are visited, in one render. */
  readonly maxSteps: number;
  /** Characters in a result. */
  readonly maxOutput: number;
}

export type Rendered =
  | { readonly ok: true; readonly text: string }
  | { readonly ok: false; readonly problems: readonly Problem[] };

/** What a render knows where a list starts. The functions of a list may change it only when they wrote the list. */
export interface ListState {
  readonly slots: unknown[];
  steps: number;
  held: string;
  hasPart: boolean;
  isLoose: boolean;
}

/**
 * Writes the items of a list behind this text. Gives `undefined` when anything is out of the ordinary, and has then
 * changed nothing but the slots of the list and of those in it.
 */
export type WriteList = (
  items: readonly unknown[],
  state: ListState,
  out: string,
) => string | undefined;

/** Makes functions that write one list, or gives `undefined` when that list cannot have any. */
export type MakeList = (
  step: StepOf<"each">,
  setup: Setup,
  isInAddress: boolean,
) => WriteList | undefined;

/** What one render knows. */
class Run implements ListState {
  private out = "";
  /** Fixed text that is joined together with the value behind it, in one step. */
  private before = "";
  steps = 0;
  /** What the host gave, and the item of each list around the place that is being written. */
  readonly slots: unknown[];
  readonly source: string;
  readonly setup: Setup;
  /**
   * All text before the address that is being written. An address has a text of its own while it is written, because an
   * engine copies a text to look at it: with everything before it, many addresses would take very long.
   */
  held = "";
  isInAddress = false;
  /** How many characters fit behind `held`. */
  private room: number;
  /** Whether a value is a part of the address, or could have been. */
  hasPart = false;
  /** Whether anything in it is not plain, so that it has to be looked at when it is complete. */
  isLoose = false;
  problems: Map<string, Problem> | undefined;
  /** Makes functions for long lists, until those of one leave it to this renderer. */
  makeList: MakeList | undefined;
  /** The functions made so far: a list in another list comes again for each item of that one. */
  readonly made = new Map<Step, WriteList | undefined>();

  constructor(values: unknown, source: string, setup: Setup) {
    this.slots = [values];
    this.source = source;
    this.setup = setup;
    this.room = setup.maxOutput;
  }

  /** Every tag that runs and every list item that is visited is a step. */
  count(steps: number): void {
    this.steps += steps;
    if (this.steps > this.setup.maxSteps) {
      const message = `This template does more than ${this.setup.maxSteps} steps with these values.`;
      throw new Stop(message);
    }
  }

  /** Makes sure that this many characters more still fit. */
  fit(length: number): void {
    if (this.out.length + this.before.length + length > this.room) {
      throw new Stop(`The text has more than ${this.setup.maxOutput} characters.`);
    }
  }

  startAddress(): void {
    this.held = this.text();
    this.room = this.setup.maxOutput - this.held.length;
    this.out = "";
    this.isInAddress = true;
    this.hasPart = false;
    this.isLoose = false;
  }

  /** Puts the address behind the text before it. */
  endAddress(): void {
    this.out = this.held + this.text();
    this.held = "";
    this.room = this.setup.maxOutput;
    this.isInAddress = false;
  }

  add(text: string): void {
    this.fit(text.length);
    this.out = `${this.out}${this.before}${text}`;
    this.before = "";
  }

  addFixed(text: string): void {
    this.fit(text.length);
    if (this.before !== "") {
      this.out += this.before;
    }
    this.before = text;
  }

  /** All that was written so far, or only the address while one is written. */
  text(): string {
    this.out += this.before;
    this.before = "";
    return this.out;
  }

  /** Goes on behind this text. */
  goOn(text: string): void {
    this.out = text;
    // The list can have ended an address and started another one, with more text before it.
    this.room = this.setup.maxOutput - this.held.length;
    this.fit(0);
  }

  /** Escaping makes a text longer, never shorter, so a text that does not fit is not escaped. */
  addEscaped(text: string): void {
    this.fit(text.length);
    this.add(escapeHtml(text));
  }

  shown(span: Span): string {
    return this.source.slice(span.start, span.end);
  }

  report(span: Span, code: ProblemCode, message: string): void {
    // A value that is wrong can also change where its address goes.
    this.isLoose = true;
    this.problems ??= new Map();
    // In a list, the same place can be wrong for every item; one report is enough.
    const key = `${span.start} ${code}`;
    if (this.problems.size < MOST_PROBLEMS && !this.problems.has(key)) {
      this.problems.set(key, problemAt(this.source, span, code, message));
    }
  }

  missing(span: Span): void {
    if (this.setup.missing === "report") {
      this.report(span, "missing-value", say`There is no value for "${this.shown(span)}".`);
    }
  }

  wrong(access: Access, value: unknown): void {
    const message =
      value === NOT_A_GROUP
        ? say`A part of "${this.shown(access)}" is not an object.`
        : value === NOT_A_LIST
          ? say`"${this.shown(access)}" counts a value that is not a list.`
          : say`The value of "${this.shown(access)}" is not ${WANTED[access.shape.kind]}.`;
    this.report(access, "wrong-value", message);
  }

  wrongItem(access: Access, item: Shape): void {
    const message = say`A value in "${this.shown(access)}" is not ${WANTED[item.kind]}.`;
    this.report(access, "wrong-value", message);
  }
}

/** Line breaks and all other control characters. */
export const NOT_IN_A_LINE = /\r\n|[\p{Cc}\u2028\u2029]/gu;

/** Ends a render that is over a limit. */
class Stop extends Error {}

/** For a list with more items, functions are worth it in one render. */
const LONG = 50;

/** Whether a tag in it writes a whole list, as in `{{papers as "list"}}`. */
export const writesList = (step: Step): boolean => {
  switch (step.type) {
    case "value":
      return step.parts.some((part) => typeof part !== "string" && part.shape.kind === "list");
    case "if":
      return (
        step.otherwise.some(writesList) || step.branches.some((one) => one.body.some(writesList))
      );
    case "each":
      return step.body.some(writesList) || step.otherwise.some(writesList);
    case "text":
    case "address-start":
    case "slash":
    case "loose":
    case "address-end":
      return false;
  }
};

/** Like `render`, with functions for long lists. It also says whether there was one. */
export function renderLong(
  source: string,
  steps: readonly Step[],
  setup: Setup,
  values: unknown,
  makeList: MakeList,
): { readonly rendered: Rendered; readonly hasLongList: boolean } {
  const run = new Run(values, source, setup);
  run.makeList = makeList;
  const rendered = finish(run, steps);
  return { rendered, hasLongList: run.made.size > 0 };
}

/** Writes a checked template with these values. */
export function render(
  source: string,
  steps: readonly Step[],
  setup: Setup,
  values: unknown,
): Rendered {
  return finish(new Run(values, source, setup), steps);
}

function finish(run: Run, steps: readonly Step[]): Rendered {
  const { source, setup } = run;
  try {
    writeAll(run, steps);
    // A template can also end inside an address. The host may write more behind it.
    if (setup.output === "url" || run.isInAddress) {
      endAddress(run, { start: 0, end: source.length });
    }
  } catch (error) {
    if (!(error instanceof Stop)) {
      throw error;
    }
    // Without the source: it would be read for its lines, and kept.
    return {
      ok: false,
      problems: [problemAt("", { start: 0, end: 0 }, "too-much", error.message)],
    };
  } finally {
    forgetLinks();
    if (run.problems !== undefined) {
      forgetLines();
    }
  }
  if (run.problems !== undefined) {
    return { ok: false, problems: [...run.problems.values()] };
  }
  // Every line break and control character, wherever it came from.
  const text = setup.output === "line" ? run.text().replace(NOT_IN_A_LINE, " ") : run.text();
  return { ok: true, text };
}

function endAddress(run: Run, span: Span): void {
  if (run.hasPart && run.isLoose && !staysInPlace(run.text())) {
    const message = "With these values, the address would lead somewhere else.";
    run.report(span, "wrong-value", message);
  }
  run.endAddress();
}

const WANTED: Readonly<Record<Shape["kind"], string>> = {
  text: "text",
  html: "text",
  choice: "one of its choices",
  number: "a number",
  "yes-no": "true or false",
  date: "a date",
  link: "an address",
  list: "a list",
  group: "an object",
};

type StepOf<T extends Step["type"]> = Extract<Step, { readonly type: T }>;

function writeAll(run: Run, steps: readonly Step[]): void {
  for (let index = 0; index < steps.length; index++) {
    const step = steps[index]!;
    switch (step.type) {
      case "text":
        run.addFixed(step.text);
        break;
      case "value":
        run.count(1);
        writeValue(run, step);
        break;
      case "if":
        choose(run, step);
        break;
      case "each":
        repeat(run, step);
        break;
      case "address-start":
        run.startAddress();
        break;
      case "slash":
        // Behind a single "/", another one starts the name of a host, also when a block between them wrote nothing.
        if (run.text() === "/") {
          run.hasPart = true;
          run.isLoose = true;
        }
        break;
      case "loose":
        run.isLoose = true;
        break;
      case "address-end":
        endAddress(run, step);
        break;
    }
  }
}

/** Reads a value, and only what the objects themselves hold. */
function read(run: Run, { slot, path, counted }: Access): unknown {
  let value = run.slots[slot];
  if (counted !== undefined) {
    return countAt(value, path, counted.optional);
  }
  for (let index = 0; index < path.length; index++) {
    value = readOne(value, path[index]!);
  }
  return value;
}

function writeValue(run: Run, step: StepOf<"value">): void {
  const { parts, format, writing } = step;
  if (writing === "address-part") {
    // Also when nothing is written: an empty part can change where an address goes.
    run.hasPart = true;
  }
  for (let index = 0; index < parts.length; index++) {
    const part = parts[index]!;
    if (index > 0) {
      // A tag is one step, and so is each name or text after an "or" that is needed.
      run.count(1);
    }
    if (typeof part === "string") {
      write(run, step, part);
      return;
    }
    const value = read(run, part);
    // Most values: text that is there, and numbers, which have nothing to escape.
    if (typeof value === "string") {
      if (value !== "" && part.shape.kind === "text" && format === undefined) {
        if (writing === "html") {
          run.addEscaped(value);
        } else {
          write(run, step, value);
        }
        return;
      }
    } else if (
      typeof value === "number" &&
      part.shape.kind === "number" &&
      format === undefined &&
      writing !== "address-part" &&
      Number.isFinite(value)
    ) {
      run.add(String(value));
      return;
    }
    // Only the first name has the format.
    if (writePart(run, step, part, value, index === 0 ? format : undefined)) {
      return;
    }
  }
  run.isLoose = true;
  run.missing(parts.at(-1) as Access);
}

/** Writes a value of any kind, and says whether there was one. */
function writePart(
  run: Run,
  step: StepOf<"value">,
  access: Access,
  value: unknown,
  format: string | undefined,
): boolean {
  const { shape } = access;
  const state = stateOf(shape, value);
  if (state === "missing") {
    return false;
  }
  if (state === "wrong") {
    run.wrong(access, value);
    return true;
  }
  let given = value;
  if (shape.kind === "list" && Array.isArray(value)) {
    const items = itemsOf(run, access, shape.item, value);
    if (items === undefined) {
      return true;
    }
    if (items.length === 0) {
      return false;
    }
    if (format === "list") {
      // The items are in the result, so there is no need to put too many of them together first.
      run.fit(items.reduce((sum: number, item) => sum + String(item).length, 0));
    }
    given = items;
  }
  // A date is always written with a format.
  const name = format ?? (shape.kind === "date" ? "date" : undefined);
  if (needsTime(name) && isDay(value)) {
    run.report(access, "wrong-value", say`"${run.shown(access)}" is a day without a time.`);
    return true;
  }
  const { formats, context } = run.setup;
  // A format is called as a function, and not as a method of anything.
  const writer = name === undefined ? String : formats().get(name)?.write;
  const text: unknown = writer?.(given, context);
  if (typeof text !== "string") {
    throw new TypeError(`The format "${name}" did not return text.`);
  }
  if (shape.kind === "html" && step.writing === "html") {
    run.add(text);
  } else if (format === "lines" && step.writing === "html") {
    run.fit(text.length);
    run.add(breakLines(escapeHtml(text)));
  } else {
    write(run, step, text);
  }
  return true;
}

/** The items of a list for a format, without those that are missing, or `undefined` when a problem was reported. */
function itemsOf(
  run: Run,
  access: Access,
  item: Shape,
  list: readonly unknown[],
): unknown[] | undefined {
  run.count(list.length);
  const { inner } = access;
  const there: unknown[] = [];
  let hasProblem = false;
  // A loop, because the methods of an array pass over its empty places, and `each` does not.
  for (let index = 0; index < list.length; index++) {
    const one = inner === undefined ? list[index] : inner.reduce<unknown>(readOne, list[index]);
    const state = stateOf(item, one);
    if (state === "there") {
      there.push(one);
    } else if (state === "wrong") {
      hasProblem = true;
      if (one === NOT_A_GROUP) {
        run.wrong(access, one);
      } else {
        run.wrongItem(access, item);
      }
    } else if (inner !== undefined && !item.optional) {
      // A name that every item must have: without it, one of them would be left out and nobody would know.
      run.missing(access);
      hasProblem ||= run.setup.missing === "report";
    }
  }
  return hasProblem ? undefined : there;
}

function write(run: Run, { writing }: StepOf<"value">, text: string): void {
  if (writing === "text") {
    run.add(text);
    return;
  }
  // Escaping makes a text longer, never shorter, so a text that does not fit is not escaped, or looked at.
  run.fit(text.length);
  if (writing === "address-part") {
    if (isPlainPart(text)) {
      run.add(text);
      return;
    }
    run.isLoose = true;
  }
  const plain = writing === "address-part" ? encodePart(text) : text;
  run.add(writing === "html" || run.setup.output === "html" ? escapeHtml(plain) : plain);
}

function choose(run: Run, step: StepOf<"if">): void {
  for (const { access, not, is, body } of step.branches) {
    run.count(weightOf(is));
    const value = read(run, access);
    const met = isMet(access.shape, value, is);
    if (met === undefined) {
      if (stateOf(access.shape, value) === "wrong") {
        run.wrong(access, value);
        continue;
      }
      run.missing(access);
    }
    if ((met ?? false) !== not) {
      writeAll(run, body);
      return;
    }
  }
  writeAll(run, step.otherwise);
}

function repeat(run: Run, step: StepOf<"each">): void {
  const { access, slot, body, otherwise } = step;
  run.count(1);
  const value = read(run, access);
  const { shape } = access;
  const state = stateOf(shape, value);
  if (state === "wrong") {
    run.wrong(access, value);
    return;
  }
  if (state === "missing" && !shape.optional) {
    run.missing(access);
  }
  if (!Array.isArray(value) || value.length === 0 || shape.kind !== "list") {
    writeAll(run, otherwise);
    return;
  }
  if (run.makeList !== undefined && value.length > LONG) {
    if (!run.made.has(step)) {
      run.made.set(step, run.makeList(step, run.setup, run.isInAddress));
    }
    const write = run.made.get(step);
    if (write !== undefined) {
      const out = write(value, run, run.text());
      if (out !== undefined) {
        run.goOn(out);
        return;
      }
      // The items are written again from the first one, now to say what is wrong. No list in them may be tried again: a
      // format or a getter of the host runs at most twice.
      run.makeList = undefined;
    }
  }
  const { item } = shape;
  const items: readonly unknown[] = value;
  for (let index = 0; index < items.length; index++) {
    // Before the item is read: when the steps are used up, nothing of the host may run any more.
    run.count(1);
    const one = items[index];
    // Most items are objects.
    const isObject = item.kind === "group" && typeof one === "object" && !Array.isArray(one);
    if (!isObject && stateOf(item, one) === "wrong") {
      run.wrongItem(access, item);
      continue;
    }
    run.slots[slot] = one;
    writeAll(run, body);
  }
}
