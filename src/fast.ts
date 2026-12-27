import { encodePart, isPlainPart, staysInPlace } from "./address.ts";
import type { Access, Step } from "./check.ts";
import { breakLines, escapeHtml } from "./escape.ts";
import type { MakeList, Setup } from "./render.ts";
import { NOT_IN_A_LINE, writesList } from "./render.ts";
import { countAt, isMet, readOne, stateOf, textOf, weightOf, forgetLinks } from "./values.ts";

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
  const maker = new Maker(setup, false);
  const write = maker.block(steps, 0);
  const { hasInnerList, isInAddress } = maker;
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
      if (output === "url" || isInAddress) {
        const all = endAddress(state, out);
        leaveOver(setup.maxOutput, all);
        return all;
      }
      return output === "line" ? out.replace(NOT_IN_A_LINE, " ") : out;
    } catch (error) {
      if (error !== LEAVE) {
        throw error;
      }
      return undefined;
    } finally {
      forgetLinks();
    }
  };
}

/** Functions for one list, for the ordinary renderer. */
export const makeLongList: MakeList = (step, setup, isInAddress) => {
  if (writesList(step)) {
    return undefined;
  }
  const write = new Maker(setup, isInAddress).items(step);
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

function endAddress(state: State, out: string): string {
  if (state.hasPart && state.isLoose && !staysInPlace(out)) {
    throw LEAVE;
  }
  const all = state.held + out;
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

/** Counts the text before an address too, for a part that stands in one. Other parts do not have to ask for it. */
const inAddress =
  (part: Part, room: number): Part =>
  (state, item, out) => {
    if (state.held.length + out.length > room) {
      throw LEAVE;
    }
    return part(state, item, out);
  };

/** So many texts with only fixed text between them get one function. */
const MANY = 4;

interface OneOfMany {
  /** The fixed text before it. */
  readonly before: string;
  readonly access: Access;
  /** The index of its step. */
  readonly at: number;
}

/** The ordinary tags that start at this step, up to the first one of another kind. */
function textsFrom(steps: readonly Step[], from: number, start: string): readonly OneOfMany[] {
  const texts: OneOfMany[] = [];
  let before = start;
  for (let at = from; at < steps.length; at++) {
    const step = steps[at]!;
    if (step.type === "text") {
      before += step.text;
      continue;
    }
    const access = step.type === "value" && step.parts.length === 1 ? step.parts[0] : undefined;
    if (
      step.type !== "value" ||
      typeof access !== "object" ||
      access.shape.kind !== "text" ||
      step.format !== undefined ||
      step.writing === "address-part"
    ) {
      break;
    }
    texts.push({ before, access, at });
    before = "";
  }
  return texts;
}

/** An address with one text in it, between two fixed ones. */
interface OneText {
  readonly start: string;
  readonly access: Access;
  readonly end: string;
  /** The index of its last step. */
  readonly last: number;
}

/** The address that starts at this step, when it has nothing else in it and its fixed text is plain. */
function oneTextIn(steps: readonly Step[], at: number): OneText | undefined {
  const [start, value, after] = [steps[at + 1], steps[at + 2], steps[at + 3]];
  const last = after?.type === "text" ? at + 4 : at + 3;
  if (
    start?.type !== "text" ||
    value?.type !== "value" ||
    value.parts.length !== 1 ||
    value.format !== undefined ||
    steps[last]?.type !== "address-end"
  ) {
    return undefined;
  }
  const [access] = value.parts;
  return typeof access === "object" && access.shape.kind === "text"
    ? { start: start.text, access, end: after?.type === "text" ? after.text : "", last }
    : undefined;
}

class Maker {
  private readonly setup: Setup;
  hasInnerList = false;
  /** Whether the next step stands in an address. The checker makes sure that all ways through a block agree. */
  isInAddress: boolean;

  constructor(setup: Setup, isInAddress: boolean) {
    this.setup = setup;
    this.isInAddress = isInAddress;
  }

  /** `depth` is the number of lists around these steps. */
  block(steps: readonly Step[], depth: number): Part {
    const { maxSteps, maxOutput } = this.setup;
    const parts: Part[] = [];
    let before = "";
    // Every value and every list is a step whenever this block runs. Conditions are counted when they are asked.
    let count = 0;
    const isAlone = steps.filter((step) => step.type !== "text").length === 1;
    for (let index = 0; index < steps.length; index++) {
      const step = steps[index]!;
      if (step.type === "text") {
        before += step.text;
        continue;
      }
      const texts = this.setup.missing === "report" ? textsFrom(steps, index, before) : [];
      if (texts.length >= MANY) {
        count += texts.length;
        parts.push(this.manyTexts(texts, depth));
        before = "";
        index = texts.at(-1)!.at;
        continue;
      }
      const address = step.type === "address-start" ? oneTextIn(steps, index) : undefined;
      if (address !== undefined && this.setup.missing === "report") {
        count++;
        parts.push(this.textInAddress(address, before, depth));
        before = address.end;
        index = address.last;
        continue;
      }
      count += step.type === "value" || step.type === "each" ? 1 : 0;
      parts.push(this.part(step, before, depth, isAlone));
      before = "";
    }
    const after = before;
    if (this.isInAddress) {
      // The text before the address counts too.
      parts.push((state, _item, out) => {
        leaveOver(maxOutput - state.held.length - after.length, out);
        return out;
      });
    }
    const write = inOrder(parts);
    return (state, item, out) => {
      state.steps += count;
      if (state.steps > maxSteps) {
        throw LEAVE;
      }
      const all = write(state, item, out) + after;
      leaveOver(maxOutput, all);
      return all;
    };
  }

  /** `isAlone` says that the block has no other tag. */
  private part(
    step: Exclude<Step, StepOf<"text">>,
    before: string,
    depth: number,
    isAlone: boolean,
  ): Part {
    const { isInAddress } = this;
    const part = this.partOf(step, before, depth, isAlone);
    return isInAddress && (step.type === "value" || step.type === "if" || step.type === "each")
      ? inAddress(part, this.setup.maxOutput - before.length)
      : part;
  }

  private partOf(
    step: Exclude<Step, StepOf<"text">>,
    before: string,
    depth: number,
    isAlone: boolean,
  ): Part {
    switch (step.type) {
      case "value":
        if (isAlone && this.setup.missing === "report" && isTextOrOther(step)) {
          return this.textOrOther(step, before, depth);
        }
        return this.value(step, before, depth);
      case "if":
        return this.choose(step, before, depth);
      case "each":
        return this.repeat(step, before, depth);
      case "address-start":
        this.isInAddress = true;
        return (state, _item, out) => {
          state.held = out + before;
          state.hasPart = false;
          state.isLoose = false;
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
        this.isInAddress = false;
        return (state, _item, out) => endAddress(state, out + before);
    }
  }

  private value(step: StepOf<"value">, before: string, depth: number): Part {
    const { maxSteps } = this.setup;
    const room = this.setup.maxOutput - before.length;
    const { parts, writing, format } = step;
    const [first, second] = parts;
    if (
      (parts.length === 1 || isTextOrOther(step)) &&
      typeof first === "object" &&
      format === undefined &&
      writing !== "address-part" &&
      this.setup.missing === "report" &&
      (first.shape.kind === "text" || first.shape.kind === "number")
    ) {
      // The most common tags.
      const read = reader(first, depth);
      const own = ownName(first, depth);
      if (first.shape.kind === "number") {
        return (state, item, out) => {
          leaveOver(room, out);
          const value =
            own === undefined
              ? read(state, item)
              : Object.hasOwn(item as object, own)
                ? (item as Values)[own]
                : undefined;
          if (typeof value !== "number" || !Number.isFinite(value)) {
            throw LEAVE;
          }
          return `${out}${before}${value}`;
        };
      }
      const wrap = writing === "text" || this.setup.output !== "html" ? asIs : escapeHtml;
      // Beside other tags, a text with a fallback has the same function as one without. A Worker is slower when one place
      // calls more kinds of functions.
      const hasOther = second !== undefined;
      const other = typeof second === "object" ? reader(second, depth) : undefined;
      return (state, item, out) => {
        leaveOver(room, out);
        let value =
          own === undefined
            ? read(state, item)
            : Object.hasOwn(item as object, own)
              ? (item as Values)[own]
              : undefined;
        if (hasOther && (value === "" || value === undefined || value === null)) {
          if (++state.steps > maxSteps) {
            throw LEAVE;
          }
          value = other === undefined ? second : other(state, item);
        }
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

  /** An engine runs one loop faster than a function for each of the texts, and does not have to choose what to join. */
  private manyTexts(texts: readonly OneOfMany[], depth: number): Part {
    const { maxOutput, output } = this.setup;
    const wrap = output === "html" ? escapeHtml : asIs;
    const all = texts.map(({ before, access }) => ({ before, read: reader(access, depth) }));
    return (state, item, out) => {
      let text = out;
      for (let index = 0; index < all.length; index++) {
        const { before, read } = all[index]!;
        const room = maxOutput - before.length;
        leaveOver(room, text);
        const value = read(state, item);
        if (typeof value !== "string" || value === "" || text.length + value.length > room) {
          throw LEAVE;
        }
        text = `${text}${before}${wrap(value)}`;
      }
      return text;
    };
  }

  /**
   * The most common address. The text before it does not have to be put aside, and a plain value cannot change where it
   * goes, so all of it is written like other text.
   */
  private textInAddress({ start, access, end }: OneText, before: string, depth: number): Part {
    const room = this.setup.maxOutput - before.length - start.length;
    const read = reader(access, depth);
    const wrap = this.setup.output === "html" ? escapeHtml : asIs;
    const head = before + start;
    return (state, item, out) => {
      leaveOver(room, out);
      const value = read(state, item);
      if (typeof value !== "string" || value === "" || out.length + value.length > room) {
        throw LEAVE;
      }
      if (isPlainPart(value)) {
        return `${out}${head}${value}`;
      }
      const written = wrap(encodePart(value));
      if (!staysInPlace(`${start}${written}${end}`)) {
        throw LEAVE;
      }
      return `${out}${head}${written}`;
    };
  }

  /** The only tag of a block: a text, and another text or a fixed one when it is missing. */
  private textOrOther(step: TextOrOther, before: string, depth: number): Part {
    const { maxSteps, maxOutput, output } = this.setup;
    const { parts, writing } = step;
    const [first, second] = parts;
    const room = maxOutput - before.length;
    const read = reader(first, depth);
    const other = typeof second === "object" ? reader(second, depth) : () => second;
    const wrap = writing === "text" || output !== "html" ? asIs : escapeHtml;
    return (state, item, out) => {
      leaveOver(room, out);
      let text = read(state, item);
      if (text === "" || text === undefined || text === null) {
        if (++state.steps > maxSteps) {
          throw LEAVE;
        }
        text = other(state, item);
      }
      if (typeof text !== "string" || text === "" || out.length + text.length > room) {
        throw LEAVE;
      }
      return `${out}${before}${wrap(text)}`;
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
          leaveOver(this.setup.maxOutput - state.held.length, text);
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
    const { isInAddress } = this;
    const branches = step.branches.map(({ access, not, is, body }) => {
      this.isInAddress = isInAddress;
      return {
        not,
        is,
        weight: weightOf(is),
        shape: access.shape,
        read: reader(access, depth),
        write: this.block(body, depth),
      };
    });
    this.isInAddress = isInAddress;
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

type TextOrOther = StepOf<"value"> & { readonly parts: readonly [Access, Access | string] };

/** The most common fallback. An empty one is left to `choices`, because in the others an empty text is a missing one. */
function isTextOrOther(step: StepOf<"value">): step is TextOrOther {
  const [first, second] = step.parts;
  return (
    step.parts.length === 2 &&
    typeof first === "object" &&
    first.shape.kind === "text" &&
    second !== "" &&
    (typeof second === "string" || second?.shape.kind === "text") &&
    step.format === undefined &&
    (step.writing === "text" || step.writing === "html")
  );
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

/**
 * The name to read when a value is one of the innermost list's item. The list looked at the item: it is an object. The
 * most common tags read it in their own function, because Node.js does not always put a small function into its caller.
 * With one shared function for it, a list in Node.js took about 10% longer.
 */
function ownName({ slot, path, counted }: Access, depth: number): string | undefined {
  return slot > 0 && slot === depth && path.length === 1 && counted === undefined
    ? path[0]
    : undefined;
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
