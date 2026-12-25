import { isWord } from "./parse.ts";

export type Kind = "text" | "number" | "yes-no" | "date" | "link" | "html";

export type NameSpec =
  | Kind
  | { readonly kind: Kind; readonly optional?: boolean }
  | { readonly kind: "choice"; readonly of: readonly string[]; readonly optional?: boolean }
  /** A list of anything. */
  | { readonly list: NameSpec; readonly optional?: boolean }
  /** Names behind a dot. */
  | { readonly group: Names; readonly optional?: boolean }
  /** Short for a group that is always there. */
  | Names;

export interface Names {
  readonly [name: string]: NameSpec;
}

/** The values that go with the names. */
export type ValuesOf<N> = { readonly [K in Exclude<keyof N, Optional<N>>]: ValueOf<N[K]> } & {
  readonly [K in Optional<N>]?: ValueOf<N[K]> | null | undefined;
};

type Optional<N> = {
  [K in keyof N]: N[K] extends { readonly optional: true } ? K : never;
}[keyof N];

export type ValueOf<S> = S extends Kind
  ? KindValues[S]
  : S extends { readonly kind: "choice"; readonly of: readonly (infer C)[] }
    ? C
    : S extends { readonly kind: infer K extends Kind }
      ? KindValues[K]
      : S extends { readonly list: infer L }
        ? readonly ValueOf<L>[]
        : S extends { readonly group: infer G }
          ? ValuesOf<G>
          : ValuesOf<S>;

interface KindValues {
  readonly text: string;
  readonly number: number;
  readonly "yes-no": boolean;
  /** Text is "2027-01-05", or a full ISO time with its offset. */
  readonly date: Date | string;
  readonly link: string;
  readonly html: string;
}

/** What a declared name is, in one form for all ways to write it. */
export type Shape = {
  readonly optional: boolean;
  /** The full declared name. An item has the name of its list. */
  readonly name: string;
} & (
  | { readonly kind: Kind }
  | { readonly kind: "choice"; readonly of: readonly string[] }
  | { readonly kind: "list"; readonly item: Shape }
  | { readonly kind: "group"; readonly names: ReadonlyMap<string, Shape> }
);

export const namesIn = (shape: Shape | undefined): ReadonlyMap<string, Shape> | undefined =>
  shape?.kind === "group" ? shape.names : undefined;

const KINDS: ReadonlySet<string> = new Set(["text", "number", "yes-no", "date", "link", "html"]);

/** Reads the names that a host declares. Throws when the host made a mistake. */
export function readNames(names: Names, prefix = ""): ReadonlyMap<string, Shape> {
  const shapes = new Map<string, Shape>();
  for (const [name, spec] of Object.entries(names)) {
    const full = prefix === "" ? name : `${prefix}.${name}`;
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) {
      throw new TypeError(`"${full}": a name has only letters, digits and _, and no digit first.`);
    }
    if (isWord(name)) {
      throw new TypeError(`"${full}": "${name}" is a word of the language and cannot be a name.`);
    }
    shapes.set(name, readSpec(spec, full));
  }
  return shapes;
}

export const isKind = (value: unknown): value is Kind =>
  typeof value === "string" && KINDS.has(value);

function readSpec(spec: unknown, name: string): Shape {
  if (isKind(spec)) {
    return { kind: spec, name, optional: false };
  }
  if (typeof spec !== "object" || spec === null || Array.isArray(spec)) {
    throw new TypeError(`"${name}": ${JSON.stringify(spec)} is not a kind.`);
  }
  const optional = "optional" in spec && spec.optional === true;
  if ("kind" in spec && typeof spec.kind === "string") {
    if (isKind(spec.kind)) {
      return { kind: spec.kind, name, optional };
    }
    if (spec.kind !== "choice") {
      throw new TypeError(`"${name}": ${JSON.stringify(spec.kind)} is not a kind.`);
    }
    const of: unknown = "of" in spec ? spec.of : undefined;
    if (!Array.isArray(of) || of.length === 0 || !of.every((one) => typeof one === "string")) {
      throw new TypeError(`"${name}": a choice needs a list of texts in "of".`);
    }
    return { kind: "choice", of: [...of], name, optional };
  }
  if ("list" in spec) {
    return { kind: "list", item: readSpec(spec.list, name), name, optional };
  }
  const group: unknown = "group" in spec ? spec.group : spec;
  if (!isNames(group)) {
    throw new TypeError(`"${name}": "group" needs names.`);
  }
  return { kind: "group", names: readNames(group, name), name, optional };
}

const isNames = (value: unknown): value is Names =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether a date is among these names, at any depth. */
export function hasDate(names: ReadonlyMap<string, Shape>): boolean {
  for (const shape of names.values()) {
    let inner = shape;
    while (inner.kind === "list") {
      inner = inner.item;
    }
    if (inner.kind === "date" || (inner.kind === "group" && hasDate(inner.names))) {
      return true;
    }
  }
  return false;
}
