import { encodePart, isPlainPart, staysInPlace } from "./address.ts";
import type { Access, Step } from "./check.ts";
import { breakLines, escapeHtml } from "./escape.ts";
import type { MakeList, Setup } from "./render.ts";
import { NOT_IN_A_LINE, writesList } from "./render.ts";
import { countAt, isMet, readOne, stateOf, textOf, weightOf } from "./values.ts";

/** What one render knows, besides its text. Like `ListState` in `render.ts`. */
interface State {
  readonly values: unknown;
  /** The items of the lists around an inner list. */
  readonly slots: unknown[];
  steps: number;
  /** The text before the address that is being written, and whether that has to be looked at when it is complete. */
  held: string;
  hasPart: boolean;
  isLoose: boolean;
}

/** Adds a part of the template to the text. `item` is the one of the innermost list. */
type Part = (state: State, item: unknown, out: string) => string;

type StepOf<T extends Step["type"]> = Extract<Step, { readonly type: T }>;

/** Thrown when anything is out of the ordinary. The ordinary renderer then does all of it, and says what is wrong. */
const LEAVE: unknown = {};

/**
 * Makes a function that writes a template, or gives `undefined` when a value is missing or wrong or a limit is
 * reached. It counts and checks like `render.ts`, but never has to say what is wrong. Each function in it
 * writes the fixed text in front of its value too, which is why it is faster. A template with a list in one tag gets
 * none: such a list has its own way to count and to leave items out.
 */
export function makeFast(
  steps: readonly Step[],
  setup: Setup,
): ((values: unknown) => string | undefined) | undefined {
  if (steps.some(writesList)) {
    return undefined;
  }
  const maker = new Maker(setup);
  const write = maker.block(steps, 0);
  const { hasInnerList } = maker;
  const { output } = setup;
  return (values) => {
    const state: State = {
      values,
      slots: hasInnerList ? [] : NONE,
      steps: 0,
      held: "",
      hasPart: false,
      isLoose: false,
    };
    try {
      const out = write(state, undefined, "");
      if (output === "url") {
        return endAddress(state, out, setup.maxOutput);
      }
      const all = state.held === "" ? out : together(state, out, setup.maxOutput);
      return output === "line" ? all.replace(NOT_IN_A_LINE, " ") : all;
    } catch (error) {
      if (error !== LEAVE) {
        throw error;
      }
      return undefined;
    }
  };
}

/** Functions for one list, for the ordinary renderer. */
export const makeLongList: MakeList = (step, setup) => {
  if (writesList(step)) {
    return undefined;
  }
  const write = new Maker(setup).items(step);
  return (items, run, out) => {
    const { slots, steps, held, hasPart, isLoose } = run;
    const state: State = { values: slots[0], slots, steps, held, hasPart, isLoose };
    try {
      const all = write(state, items, out);
      run.steps = state.steps;
      run.held = state.held;
      run.hasPart = state.hasPart;
      run.isLoose = state.isLoose;
      return all;
    } catch (error) {
      if (error !== LEAVE) {
        throw error;
      }
      return undefined;
    }
  };
};

function endAddress(state: State, out: string, maxOutput: number): string {
  if (state.hasPart && state.isLoose && !staysInPlace(out)) {
    throw LEAVE;
  }
  state.hasPart = false;
  state.isLoose = false;
  return together(state, out, maxOutput);
}

/** Puts an address behind the text before it. Until then, only its own length was looked at. */
function together(state: State, out: string, maxOutput: number): string {
  const all = state.held + out;
  if (all.length > maxOutput) {
    throw LEAVE;
  }
  state.held = "";
  return all;
}

/** For the many templates without a list in a list. Nothing is ever written to it. */
const NONE: unknown[] = [];

/** Asked before a value is read: when the text is too long already, nothing of the host may run any more. */
function leaveOver(room: number, out: string): void {
  if (out.length > room) {
    throw LEAVE;
  }
}

class Maker {
  private readonly setup: Setup;
  hasInnerList = false;

  constructor(setup: Setup) {
    this.setup = setup;
  }

  /** `depth` is the number of lists around these steps. */
  block(steps: readonly Step[], depth: number): Part {
    const { maxSteps, maxOutput } = this.setup;
    const parts: Part[] = [];
    let before = "";
    // Every value and every list is a step whenever this block runs. Conditions are counted when they are asked.
    let count = 0;
    for (const step of steps) {
      if (step.type === "text") {
        before += step.text;
        continue;
      }
      count += step.type === "value" || step.type === "each" ? 1 : 0;
      parts.push(this.part(step, before, depth));
      before = "";
    }
    const after = before;
    const write = inOrder(parts);
    return (state, item, out) => {
      state.steps += count;
      if (state.steps > maxSteps) {
        throw LEAVE;
      }
      const all = write(state, item, out) + after;
      if (all.length > maxOutput) {
        throw LEAVE;
      }
      return all;
    };
  }

  private part(step: Exclude<Step, StepOf<"text">>, before: string, depth: number): Part {
    switch (step.type) {
      case "value":
        return this.value(step, before, depth);
      case "if":
        return this.choose(step, before, depth);
      case "each":
        return this.repeat(step, before, depth);
      case "address-start":
        return (state, _item, out) => {
          state.held += out + before;
          leaveOver(this.setup.maxOutput, state.held);
          return "";
        };
      case "slash":
        return (state, _item, out) => {
          const all = out + before;
          if (all === "/") {
            state.hasPart = true;
            state.isLoose = true;
          }
          return all;
        };
      case "loose":
        return (state, _item, out) => {
          state.isLoose = true;
          return out + before;
        };
      case "address-end":
        return (state, _item, out) => endAddress(state, out + before, this.setup.maxOutput);
    }
  }

  private value(step: StepOf<"value">, before: string, depth: number): Part {
    const { maxSteps } = this.setup;
    const room = this.setup.maxOutput - before.length;
    const { parts, writing, format } = step;
    const [first] = parts;
    if (
      parts.length === 1 &&
      typeof first === "object" &&
      format === undefined &&
      writing !== "address-part" &&
      this.setup.missing === "report" &&
      (first.shape.kind === "text" || first.shape.kind === "number")
    ) {
      // The most common tags.
      const read = reader(first, depth);
      if (first.shape.kind === "number") {
        return (state, item, out) => {
          leaveOver(room, out);
          const value = read(state, item);
          if (typeof value !== "number" || !Number.isFinite(value)) {
            throw LEAVE;
          }
          return `${out}${before}${value}`;
        };
      }
      const wrap = writing === "text" || this.setup.output !== "html" ? asIs : escapeHtml;
      return (state, item, out) => {
        leaveOver(room, out);
        const value = read(state, item);
        if (typeof value !== "string" || value === "" || out.length + value.length > room) {
          throw LEAVE;
        }
        return `${out}${before}${wrap(value)}`;
      };
    }
    const choices = parts.map((part, index) =>
      typeof part === "string"
        ? () => part
        : this.textOf(part, index === 0 ? format : undefined, depth),
    );
    const wrap = this.wrapper(step);
    const isLeft = this.setup.missing === "empty";
    const hasBreaks = format === "lines" && writing === "html";
    return (state, item, out) => {
      leaveOver(room, out);
      if (writing === "address-part") {
        state.hasPart = true;
      }
      for (let index = 0; index < choices.length; index++) {
        if (index > 0 && ++state.steps > maxSteps) {
          throw LEAVE;
        }
        const text = choices[index]!(state, item);
        if (text !== null) {
          if (out.length + text.length > room) {
            throw LEAVE;
          }
          const written = wrap(state, text, parts[index]);
          // Only the first name has the format.
          return `${out}${before}${hasBreaks && index === 0 ? breakLines(written) : written}`;
        }
      }
      if (!isLeft) {
        throw LEAVE;
      }
      state.isLoose = true;
      return out + before;
    };
  }

  /** The text of a value, or `null` when it is missing. */
  private textOf(
    access: Access,
    format: string | undefined,
    depth: number,
  ): (state: State, item: unknown) => string | null {
    const { setup } = this;
    const { shape } = access;
    const read = reader(access, depth);
    return (state, item) => {
      const value = read(state, item);
      if (typeof value === "string" && shape.kind === "text" && format === undefined) {
        return value === "" ? null : value;
      }
      const text = textOf(setup, shape, value, format);
      if (text === undefined) {
        throw LEAVE;
      }
      return text;
    };
  }

  private wrapper({
    writing,
  }: StepOf<"value">): (state: State, text: string, part: Access | string | undefined) => string {
    const isHtml = this.setup.output === "html";
    switch (writing) {
      case "text":
        return (_state, text) => text;
      case "html":
        return (_state, text, part) =>
          typeof part === "object" && part.shape.kind === "html" ? text : escapeHtml(text);
      case "address-whole":
        return (_state, text) => (isHtml ? escapeHtml(text) : text);
      case "address-part":
        return (state, text) => {
          if (isPlainPart(text)) {
            return text;
          }
          state.isLoose = true;
          const encoded = encodePart(text);
          return isHtml ? escapeHtml(encoded) : encoded;
        };
    }
  }

  private choose(step: StepOf<"if">, before: string, depth: number): Part {
    const { maxSteps, maxOutput } = this.setup;
    const room = maxOutput - before.length;
    const branches = step.branches.map(({ access, not, is, body }) => ({
      not,
      is,
      weight: weightOf(is),
      shape: access.shape,
      read: reader(access, depth),
      write: this.block(body, depth),
    }));
    const otherwise = this.block(step.otherwise, depth);
    return (state, item, out) => {
      leaveOver(room, out);
      for (let index = 0; index < branches.length; index++) {
        const branch = branches[index]!;
        state.steps += branch.weight;
        if (state.steps > maxSteps) {
          throw LEAVE;
        }
        const met = isMet(branch.shape, branch.read(state, item), branch.is);
        if (met === undefined) {
          throw LEAVE;
        }
        if (met !== branch.not) {
          return branch.write(state, item, out + before);
        }
      }
      return otherwise(state, item, out + before);
    };
  }

  private repeat(step: StepOf<"each">, before: string, depth: number): Part {
    const room = this.setup.maxOutput - before.length;
    const { shape } = step.access;
    const read = reader(step.access, depth);
    const write = this.items(step);
    const otherwise = this.block(step.otherwise, depth);
    const mayBeMissing = shape.optional || this.setup.missing === "empty";
    this.hasInnerList ||= depth > 0;
    return (state, item, out) => {
      leaveOver(room, out);
      const list = read(state, item);
      const all = out + before;
      if (!Array.isArray(list) || list.length === 0) {
        if (!Array.isArray(list) && !(mayBeMissing && stateOf(shape, list) === "missing")) {
          throw LEAVE;
        }
        return otherwise(state, item, all);
      }
      return write(state, list, all);
    };
  }

  /** Writes all items of a list that is not empty. */
  items(step: StepOf<"each">): (state: State, list: readonly unknown[], out: string) => string {
    const { maxSteps } = this.setup;
    const { slot } = step;
    const { shape } = step.access;
    const write = this.block(step.body, slot);
    const itemShape = shape.kind === "list" ? shape.item : shape;
    const isGroup = itemShape.kind === "group";
    const isOuter = step.body.some(holdsList);
    return (state, list, out) => {
      let all = out;
      for (let index = 0; index < list.length; index++) {
        if (++state.steps > maxSteps) {
          throw LEAVE;
        }
        const one = list[index];
        const isFine = isGroup
          ? typeof one === "object" && one !== null && !Array.isArray(one)
          : stateOf(itemShape, one) !== "wrong";
        if (!isFine) {
          throw LEAVE;
        }
        if (isOuter) {
          state.slots[slot] = one;
        }
        all = write(state, one, all);
      }
      return all;
    };
  }
}

const holdsList = (step: Step): boolean =>
  step.type === "each" ||
  (step.type === "if" &&
    (step.otherwise.some(holdsList) || step.branches.some(({ body }) => body.some(holdsList))));

const asIs = (text: string): string => text;

type Values = Readonly<Record<string, unknown>>;

/** One function in place of a few. Up to three are called without a loop, and more in groups of three. */
function inOrder(parts: readonly Part[]): Part {
  if (parts.length > 3) {
    const groups: Part[] = [];
    for (let at = 0; at < parts.length; at += 3) {
      groups.push(inOrder(parts.slice(at, at + 3)));
    }
    return (state, item, out) => {
      let all = out;
      for (let index = 0; index < groups.length; index++) {
        all = groups[index]!(state, item, all);
      }
      return all;
    };
  }
  const [one, two, three] = parts;
  if (one === undefined) {
    return (_state, _item, out) => out;
  }
  if (two === undefined) {
    return one;
  }
  return three === undefined
    ? (state, item, out) => two(state, item, one(state, item, out))
    : (state, item, out) => three(state, item, two(state, item, one(state, item, out)));
}

function reader(
  { slot, path, counted }: Pick<Access, "slot" | "path" | "counted">,
  depth: number,
): (state: State, item: unknown) => unknown {
  if (counted !== undefined) {
    const read = reader({ slot, path: [] }, depth);
    return (state, item) => countAt(read(state, item), path, counted.optional);
  }
  const [name] = path;
  if (path.length === 1 && name !== undefined) {
    if (slot === 0) {
      return (state) => readOne(state.values, name);
    }
    if (slot === depth) {
      // The list looked at the item: it is an object.
      return (_state, item) =>
        Object.hasOwn(item as object, name) ? (item as Values)[name] : undefined;
    }
  }
  return (state, item) => {
    let value = slot === 0 ? state.values : slot === depth ? item : state.slots[slot];
    for (const part of path) {
      value = readOne(value, part);
    }
    return value;
  };
}
