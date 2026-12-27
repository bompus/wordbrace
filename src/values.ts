// What a value is, for all three that write templates: the ordinary renderer, the functions made while running, and
// those of the build step.
import { isLink, isUsualLink } from "./address.ts";
import { isDate, isDay, needsTime } from "./formats.ts";
import type { Shape } from "./names.ts";
import type { Setup } from "./render.ts";

/** Stands for a value whose group is something else, so that it counts as wrong and not as missing. */
export const NOT_A_GROUP = Symbol("not a group");

/** Whether a value is there, and is what the names say. */
export function stateOf(shape: Shape, value: unknown): "there" | "missing" | "wrong" {
  if (value === undefined || value === null || value === "") {
    return "missing";
  }
  return fits(shape, value) ? "there" : "wrong";
}

/** What a render already knows about its links, so that a long one is not looked at again each time it is used. */
let known: Map<string, boolean> | undefined;

/** Called when a render ends: nothing of its values stays. */
export function forgetLinks(): void {
  if (known !== undefined) {
    known = undefined;
  }
}

function isKnownLink(value: string): boolean {
  if (isUsualLink(value)) {
    return true;
  }
  known ??= new Map();
  let is = known.get(value);
  if (is === undefined) {
    is = isLink(value);
    known.set(value, is);
  }
  return is;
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
      return typeof value === "string" && isKnownLink(value);
    case "list":
      return Array.isArray(value);
    case "group":
      return typeof value === "object" && !Array.isArray(value);
  }
}

/** Reads what an object itself holds. */
export function readOne(from: unknown, name: string): unknown {
  if (typeof from !== "object" || from === null || Array.isArray(from)) {
    // In a group that is missing, everything is. An empty text is missing too.
    return from === undefined || from === null || from === "" ? undefined : NOT_A_GROUP;
  }
  return Object.hasOwn(from, name) ? (from as Readonly<Record<string, unknown>>)[name] : undefined;
}

/** Stands for the number of items of something that is no list. */
export const NOT_A_LIST = Symbol("not a list");

const isNothing = (value: unknown): boolean =>
  value === undefined || value === null || value === "";

/** How many items the list at this path has. An optional one that is missing has none, but only where its group is. */
export function countAt(from: unknown, path: readonly string[], isOptional: boolean): unknown {
  let value = from;
  for (const name of path) {
    if (isNothing(value)) {
      return undefined;
    }
    value = readOne(value, name);
  }
  if (Array.isArray(value)) {
    return value.length;
  }
  if (isNothing(value)) {
    return isOptional ? 0 : undefined;
  }
  return value === NOT_A_GROUP ? value : NOT_A_LIST;
}

/** What a condition compares with: one text or number, or some of them. */
export type Compared = string | number | readonly (string | number)[];

/** One for each text or number that a condition can compare with, and one more for each 1,000 characters of a text. */
export function weightOf(is: Compared | undefined): number {
  if (typeof is === "object") {
    return is.reduce((sum: number, one) => sum + weightOf(one), 0);
  }
  return typeof is === "string" ? 1 + Math.floor(is.length / 1000) : 1;
}

/** Whether a condition is true, or undefined when its value is wrong or not there and nobody can say. */
export function isMet(shape: Shape, value: unknown, is?: Compared): boolean | undefined {
  if (shape.kind === "yes-no" && typeof value === "boolean") {
    return value;
  }
  const state = stateOf(shape, value);
  if (state === "there") {
    if (is === undefined) {
      return !Array.isArray(value) || value.length > 0;
    }
    return typeof is === "object" ? is.some((one) => one === value) : value === is;
  }
  return state === "wrong" || (shape.kind === "yes-no" && !shape.optional) ? undefined : false;
}

/** The text of a value that is not a list: null when it is missing, and undefined when it is out of the ordinary. */
export function textOf(
  { formats, context }: Setup,
  shape: Shape,
  value: unknown,
  format: string | undefined,
): string | null | undefined {
  const state = stateOf(shape, value);
  if (state !== "there") {
    return state === "missing" ? null : undefined;
  }
  // A date is always written with a format.
  const name = format ?? (shape.kind === "date" ? "date" : undefined);
  if (shape.kind === "list" || (needsTime(name) && isDay(value))) {
    return undefined;
  }
  // A format is called as a function, and not as a method of anything.
  const write = name === undefined ? String : formats().get(name)?.write;
  const text: unknown = write?.(value, context);
  return typeof text === "string" ? text : undefined;
}
