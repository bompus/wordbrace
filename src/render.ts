import { encodePart, isLink, staysInPlace } from "./address.ts";
import type { Access, Output, Step, Writing } from "./check.ts";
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
  /** Where the address that is being written starts, and whether a value is a part of it. */
  addressAt = 0;
  hasPart = false;
  readonly problems = new Map<
    string,
    { readonly span: Span; code: ProblemCode; message: string }
  >();

  constructor(values: unknown) {
    this.slots = [values];
  }
}

/** Line breaks and all other control characters. */
const NOT_IN_A_LINE = /\r\n|[\p{Cc}\u2028\u2029]/gu;

/** Ends a render that is over a limit. */
class Stop extends Error {}

type Writer = (run: Run) => void;

/** Makes a function that writes a checked template. */
export function makeRender(
  source: string,
  steps: readonly Step[],
  setup: Setup,
): (values: unknown) => Rendered {
  const write = new Maker(source, setup).all(steps);
  return (values) => {
    const run = new Run(values);
    try {
      write(run);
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
    if (run.problems.size > 0) {
      const problems = [...run.problems.values()].map(({ span, code, message }) =>
        problemAt(source, span, code, message),
      );
      return { ok: false, problems };
    }
    // Every line break and control character, wherever it came from.
    const text = setup.output === "line" ? run.out.replace(NOT_IN_A_LINE, " ") : run.out;
    return { ok: true, text };
  };
}

function report(run: Run, span: Span, code: ProblemCode, message: string): void {
  // In a list, the same place can be wrong for every item; one report is enough.
  if (run.problems.size < MOST_PROBLEMS) {
    run.problems.set(`${span.start} ${code}`, { span, code, message });
  }
}

function endAddress(run: Run, span: Span): void {
  if (run.hasPart && !staysInPlace(run.out.slice(run.addressAt))) {
    report(run, span, "wrong-value", "With these values, the address would lead somewhere else.");
  }
  run.hasPart = false;
}

/** Stands for a value whose group is something else, so that it counts as wrong and not as missing. */
const NOT_A_GROUP = Symbol("not a group");

/** Whether a value is there, and is what the names say. */
function stateOf(shape: Shape, value: unknown): "there" | "missing" | "wrong" {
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

class Maker {
  private readonly source: string;
  private readonly setup: Setup;

  constructor(source: string, setup: Setup) {
    this.source = source;
    this.setup = setup;
  }

  all(steps: readonly Step[]): Writer {
    const writers = steps.map((step) => this.one(step));
    return (run) => {
      for (const write of writers) {
        write(run);
      }
    };
  }

  private one(step: Step): Writer {
    switch (step.type) {
      case "text":
        return (run) => {
          this.add(run, step.text);
        };
      case "value":
        return this.value(step);
      case "if":
        return this.choose(step);
      case "each":
        return this.repeat(step);
      case "address-start":
        return (run) => {
          run.addressAt = run.out.length;
        };
      case "address-end":
        return (run) => {
          endAddress(run, step);
        };
    }
  }

  /** Every tag that runs and every list item that is visited is a step. */
  private count(run: Run, steps: number): void {
    run.steps += steps;
    if (run.steps > this.setup.maxSteps) {
      const message = `This template does more than ${this.setup.maxSteps} steps with these values.`;
      throw new Stop(message);
    }
  }

  private add(run: Run, text: string): void {
    run.out += text;
    if (run.out.length > this.setup.maxOutput) {
      this.tooLong();
    }
  }

  private tooLong(): never {
    throw new Stop(`The text has more than ${this.setup.maxOutput} characters.`);
  }

  private shown(span: Span): string {
    return this.source.slice(span.start, span.end);
  }

  /** Reads a value, and only what the objects themselves hold. */
  private read({ slot, path }: Access): (run: Run) => unknown {
    return (run) => {
      let value = run.slots[slot];
      for (const part of path) {
        if (value === undefined || value === null) {
          return undefined;
        }
        if (typeof value !== "object" || Array.isArray(value)) {
          return NOT_A_GROUP;
        }
        if (!Object.hasOwn(value, part)) {
          return undefined;
        }
        value = Reflect.get(value, part);
      }
      return value;
    };
  }

  private wrong(run: Run, access: Access, value: unknown): void {
    const message =
      value === NOT_A_GROUP
        ? `A part of "${this.shown(access)}" is not an object.`
        : `The value of "${this.shown(access)}" is not ${WANTED[access.shape.kind]}.`;
    report(run, access, "wrong-value", message);
  }

  private wrongItem(run: Run, access: Access, item: Shape): void {
    const message = `A value in "${this.shown(access)}" is not ${WANTED[item.kind]}.`;
    report(run, access, "wrong-value", message);
  }

  private missing(run: Run, span: Span): void {
    if (this.setup.missing === "report") {
      report(run, span, "missing-value", `There is no value for "${this.shown(span)}".`);
    }
  }

  private value(step: Step & { readonly type: "value" }): Writer {
    const parts = step.parts.map((part, index) =>
      typeof part === "string"
        ? this.fixed(part, step.writing)
        : this.part(part, index === 0 ? step.format : undefined, step.writing),
    );
    const last = step.parts.findLast((part) => typeof part !== "string");
    return (run) => {
      this.count(run, 1);
      // Also when nothing is written: an empty part can change where an address goes.
      run.hasPart ||= step.writing === "address-part";
      for (const write of parts) {
        if (write(run)) {
          return;
        }
      }
      if (last !== undefined) {
        this.missing(run, last);
      }
    };
  }

  /** Text in quotes. It is always there, also when it is empty. */
  private fixed(text: string, writing: Writing): (run: Run) => boolean {
    return (run) => {
      this.write(run, text, writing);
      return true;
    };
  }

  /** Writes a value and says whether there was one. */
  private part(
    access: Access,
    format: string | undefined,
    writing: Writing,
  ): (run: Run) => boolean {
    const { shape } = access;
    const read = this.read(access);
    const isRaw = shape.kind === "html" && writing === "html";
    // A date is always written with a format.
    const name = format ?? (shape.kind === "date" ? "date" : undefined);
    const formatter = name === undefined ? undefined : this.setup.formats.get(name)?.write;
    const { context, maxOutput } = this.setup;
    return (run) => {
      const value = read(run);
      const state = stateOf(shape, value);
      if (state === "missing") {
        return false;
      }
      if (state === "wrong") {
        this.wrong(run, access, value);
        return true;
      }
      let given: unknown = value;
      if (shape.kind === "list" && Array.isArray(value)) {
        given = this.items(run, access, shape.item, value);
        if (Array.isArray(given) && given.length === 0) {
          return false;
        }
        // The items are in the result, so there is no need to put too many of them together first.
        const length = value.reduce((sum: number, item) => sum + String(item).length, 0);
        if (name === "list" && run.out.length + length > maxOutput) {
          this.tooLong();
        }
      }
      if (name !== undefined && NEEDS_TIME.has(name) && isDay(value)) {
        report(run, access, "wrong-value", `"${this.shown(access)}" is a day without a time.`);
        return true;
      }
      const text: unknown = formatter === undefined ? String(given) : formatter(given, context);
      if (typeof text !== "string") {
        throw new TypeError(`The format "${name}" did not return text.`);
      }
      if (isRaw) {
        if (text.length > maxOutput) {
          this.tooLong();
        }
        this.add(run, text);
      } else {
        this.write(run, text, writing);
      }
      return true;
    };
  }

  /** The items of a list for a format, without those that are missing. */
  private items(run: Run, access: Access, shape: Shape, list: readonly unknown[]): unknown[] {
    this.count(run, list.length);
    return list.filter((item) => {
      const state = stateOf(shape, item);
      if (state === "wrong") {
        this.wrongItem(run, access, shape);
      }
      return state === "there";
    });
  }

  private write(run: Run, text: string, writing: Writing): void {
    // Escaping makes a text longer, never shorter, so a text that does not fit is not escaped.
    if (run.out.length + text.length > this.setup.maxOutput) {
      this.tooLong();
    }
    const { output } = this.setup;
    switch (writing) {
      case "text":
        run.out += text;
        break;
      case "html":
        run.out += escapeHtml(text);
        break;
      case "address-whole":
        run.out += output === "html" ? escapeHtml(text) : text;
        break;
      case "address-part": {
        const part = encodePart(text);
        run.out += output === "html" ? escapeHtml(part) : part;
        break;
      }
    }
    if (run.out.length > this.setup.maxOutput) {
      this.tooLong();
    }
  }

  private choose(step: Step & { readonly type: "if" }): Writer {
    const branches = step.branches.map((branch) => ({
      isMet: this.isMet(branch),
      write: this.all(branch.body),
    }));
    const otherwise = this.all(step.otherwise);
    return (run) => {
      for (const { isMet, write } of branches) {
        if (isMet(run)) {
          write(run);
          return;
        }
      }
      otherwise(run);
    };
  }

  private isMet({
    access,
    not,
    is,
  }: {
    readonly access: Access;
    readonly not: boolean;
    readonly is: string | undefined;
  }): (run: Run) => boolean {
    const { shape } = access;
    const read = this.read(access);
    return (run) => {
      this.count(run, 1);
      const value = read(run);
      const state = stateOf(shape, value);
      if (state === "wrong") {
        this.wrong(run, access, value);
        return false;
      }
      if (state === "missing" && shape.kind === "yes-no" && !shape.optional) {
        this.missing(run, access);
      }
      let isYes = state === "there";
      if (is !== undefined) {
        isYes = state === "there" && value === is;
      } else if (Array.isArray(value)) {
        isYes = value.length > 0;
      } else if (shape.kind === "yes-no") {
        isYes = value === true;
      }
      return isYes !== not;
    };
  }

  private repeat(step: Step & { readonly type: "each" }): Writer {
    const { access, slot } = step;
    const read = this.read(access);
    const body = this.all(step.body);
    const otherwise = this.all(step.otherwise);
    const item = access.shape.kind === "list" ? access.shape.item : undefined;
    return (run) => {
      this.count(run, 1);
      const value = read(run);
      const state = stateOf(access.shape, value);
      if (state === "wrong") {
        this.wrong(run, access, value);
        return;
      }
      if (state === "missing" && !access.shape.optional) {
        this.missing(run, access);
      }
      if (!Array.isArray(value) || value.length === 0) {
        otherwise(run);
        return;
      }
      for (const one of value) {
        this.count(run, 1);
        if (item !== undefined && stateOf(item, one) === "wrong") {
          this.wrongItem(run, access, item);
          continue;
        }
        run.slots[slot] = one;
        body(run);
      }
    };
  }
}
