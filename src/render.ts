import { encodePart, isLink, isPlainPart, staysInPlace } from "./address.ts";
import type { Access, Output, Step } from "./check.ts";
import { escapeHtml } from "./escape.ts";
import type { FormatContext, FormatWriter } from "./formats.ts";
import { NEEDS_TIME, isDate, isDay } from "./formats.ts";
import type { Shape } from "./names.ts";
import type { Problem, ProblemCode, Span } from "./problem.ts";
import { problemAt } from "./problem.ts";
import { MOST_PROBLEMS } from "./scan.ts";

export interface Setup {
  readonly output: Output;
  readonly missing: "report" | "empty";
  readonly formats: ReadonlyMap<string, { readonly write: FormatWriter }>;
  readonly context: FormatContext;
  /** Tags that are run and list items that are visited, in one render. */
  readonly maxSteps: number;
  /** Characters in a result. */
  readonly maxOutput: number;
}

export type Rendered =
  | { readonly ok: true; readonly text: string }
  | { readonly ok: false; readonly problems: readonly Problem[] };

/** What one render knows. */
class Run {
  out = "";
  steps = 0;
  /** What the host gave, and the item of each list around the place that is being written. */
  readonly slots: unknown[];
  readonly source: string;
  readonly setup: Setup;
  /** Where the address that is being written starts, and whether a value is a part of it. */
  addressAt = 0;
  hasPart = false;
  /** Whether anything in it is not plain, so that it has to be looked at when it is complete. */
  isLoose = false;
  problems: Map<string, Problem> | undefined;

  constructor(values: unknown, source: string, setup: Setup) {
    this.slots = [values];
    this.source = source;
    this.setup = setup;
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
    if (this.out.length + length > this.setup.maxOutput) {
      throw new Stop(`The text has more than ${this.setup.maxOutput} characters.`);
    }
  }

  add(text: string): void {
    this.fit(text.length);
    this.out += text;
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
      this.report(span, "missing-value", `There is no value for "${this.shown(span)}".`);
    }
  }

  wrong(access: Access, value: unknown): void {
    const message =
      value === NOT_A_GROUP
        ? `A part of "${this.shown(access)}" is not an object.`
        : `The value of "${this.shown(access)}" is not ${WANTED[access.shape.kind]}.`;
    this.report(access, "wrong-value", message);
  }

  wrongItem(access: Access, item: Shape): void {
    const message = `A value in "${this.shown(access)}" is not ${WANTED[item.kind]}.`;
    this.report(access, "wrong-value", message);
  }
}

/** Line breaks and all other control characters. */
const NOT_IN_A_LINE = /\r\n|[\p{Cc}\u2028\u2029]/gu;

/** Ends a render that is over a limit. */
class Stop extends Error {}

/** Writes a checked template with these values. */
export function render(
  source: string,
  steps: readonly Step[],
  setup: Setup,
  values: unknown,
): Rendered {
  const run = new Run(values, source, setup);
  try {
    writeAll(run, steps);
    if (setup.output === "url") {
      endAddress(run, { start: 0, end: source.length });
    }
  } catch (error) {
    if (!(error instanceof Stop)) {
      throw error;
    }
    const span = { start: 0, end: 0 };
    return { ok: false, problems: [problemAt(source, span, "too-much", error.message)] };
  }
  if (run.problems !== undefined) {
    return { ok: false, problems: [...run.problems.values()] };
  }
  // Every line break and control character, wherever it came from.
  const text = setup.output === "line" ? run.out.replace(NOT_IN_A_LINE, " ") : run.out;
  return { ok: true, text };
}

function endAddress(run: Run, span: Span): void {
  if (run.hasPart && run.isLoose && !staysInPlace(run.out.slice(run.addressAt))) {
    const message = "With these values, the address would lead somewhere else.";
    run.report(span, "wrong-value", message);
  }
  run.hasPart = false;
  run.isLoose = false;
}

/** Stands for a value whose group is something else, so that it counts as wrong and not as missing. */
const NOT_A_GROUP = Symbol("not a group");

/** Whether a value is there, and is what the names say. */
export function stateOf(shape: Shape, value: unknown): "there" | "missing" | "wrong" {
  if (value === undefined || value === null || value === "") {
    return "missing";
  }
  return fits(shape, value) ? "there" : "wrong";
}

function fits(shape: Shape, value: unknown): boolean {
  switch (shape.kind) {
    case "text":
    case "html":
      return typeof value === "string";
    case "choice":
      return typeof value === "string" && shape.of.includes(value);
    case "number":
      return typeof value === "number" && Number.isFinite(value);
    case "yes-no":
      return typeof value === "boolean";
    case "date":
      return isDate(value);
    case "link":
      return typeof value === "string" && isLink(value);
    case "list":
      return Array.isArray(value);
    case "group":
      return typeof value === "object" && !Array.isArray(value);
  }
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
  for (const step of steps) {
    switch (step.type) {
      case "text":
        run.add(step.text);
        break;
      case "value":
        writeValue(run, step);
        break;
      case "if":
        choose(run, step);
        break;
      case "each":
        repeat(run, step);
        break;
      case "address-start":
        run.addressAt = run.out.length;
        break;
      case "slash":
        // Its length says enough. To look at the text, all of it would have to be put together.
        if (run.out.length - run.addressAt === 1) {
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
function read(run: Run, { slot, path }: Access): unknown {
  let value = run.slots[slot];
  for (let index = 0; index < path.length; index++) {
    value = readOne(value, path[index] ?? "");
  }
  return value;
}

/** Reads what an object itself holds. */
export function readOne(from: unknown, name: string): unknown {
  if (typeof from !== "object" || from === null || Array.isArray(from)) {
    return from === undefined || from === null ? undefined : NOT_A_GROUP;
  }
  return Object.hasOwn(from, name) ? (from as Readonly<Record<string, unknown>>)[name] : undefined;
}

function writeValue(run: Run, step: StepOf<"value">): void {
  run.count(1);
  if (step.writing === "address-part") {
    // Also when nothing is written: an empty part can change where an address goes.
    run.hasPart = true;
  }
  let last: Access | undefined;
  for (const part of step.parts) {
    if (typeof part === "string") {
      write(run, step, part);
      return;
    }
    const value = read(run, part);
    // Most values: text that is there, and numbers, which have nothing to escape.
    if (step.format === undefined) {
      const { kind } = part.shape;
      if (kind === "text" && typeof value === "string" && value !== "") {
        write(run, step, value);
        return;
      }
      if (kind === "number" && Number.isFinite(value) && step.writing !== "address-part") {
        run.add(String(value));
        return;
      }
    }
    // Only the first name has the format.
    if (writePart(run, step, part, value, last === undefined ? step.format : undefined)) {
      return;
    }
    last = part;
  }
  run.isLoose = true;
  if (last !== undefined) {
    run.missing(last);
  }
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
  if (name !== undefined && NEEDS_TIME.has(name) && isDay(value)) {
    run.report(access, "wrong-value", `"${run.shown(access)}" is a day without a time.`);
    return true;
  }
  const { formats, context } = run.setup;
  // A format is called as a function, and not as a method of anything.
  const writer = name === undefined ? String : formats.get(name)?.write;
  const text: unknown = writer?.(given, context);
  if (typeof text !== "string") {
    throw new TypeError(`The format "${name}" did not return text.`);
  }
  if (shape.kind === "html" && step.writing === "html") {
    run.add(text);
  } else {
    write(run, step, text);
  }
  return true;
}

/** The items of a list for a format, without those that are missing. */
function itemsOf(run: Run, access: Access, item: Shape, list: readonly unknown[]): unknown[] {
  run.count(list.length);
  return list.filter((one) => {
    const state = stateOf(item, one);
    if (state === "wrong") {
      run.wrongItem(access, item);
    }
    return state === "there";
  });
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
    run.count(1);
    const value = read(run, access);
    const met = isMet(run, access, value, is);
    if (met !== undefined && met !== not) {
      writeAll(run, body);
      return;
    }
  }
  writeAll(run, step.otherwise);
}

/** Whether a condition is true, or undefined when its value is wrong and nobody can say. */
function isMet(
  run: Run,
  access: Access,
  value: unknown,
  is: string | undefined,
): boolean | undefined {
  const { shape } = access;
  const state = stateOf(shape, value);
  if (state === "wrong") {
    run.wrong(access, value);
    return undefined;
  }
  if (state === "missing") {
    if (shape.kind === "yes-no" && !shape.optional) {
      run.missing(access);
    }
    return false;
  }
  if (is !== undefined) {
    return value === is;
  }
  return Array.isArray(value) ? value.length > 0 : value !== false;
}

function repeat(run: Run, { access, slot, body, otherwise }: StepOf<"each">): void {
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
  const { item } = shape;
  for (const one of value) {
    run.count(1);
    if (stateOf(item, one) === "wrong") {
      run.wrongItem(access, item);
      continue;
    }
    run.slots[slot] = one;
    writeAll(run, body);
  }
}
