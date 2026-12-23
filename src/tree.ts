import type { Span } from "./problem.ts";

/** A name with its dots, such as `family.teacher.name`. */
export interface NameRef extends Span {
  readonly type: "name";
  readonly path: readonly string[];
}

export interface Quoted extends Span {
  readonly type: "quoted";
  readonly text: string;
}

export type Operand = NameRef | Quoted;

export interface Condition extends Span {
  readonly name: NameRef;
  readonly not: boolean;
  /** The text after `is`. */
  readonly is?: Quoted;
}

export type Node =
  | { readonly type: "text"; readonly text: string; readonly start: number }
  | ({
      readonly type: "value";
      readonly first: Operand;
      readonly format: Quoted | undefined;
      /** What comes after each `or`. */
      readonly fallbacks: readonly Operand[];
    } & Span)
  | ({
      readonly type: "if";
      /** `when` is undefined when it could not be read. That was reported. */
      readonly branches: readonly {
        readonly when: Condition | undefined;
        readonly body: readonly Node[];
      }[];
      readonly otherwise: readonly Node[] | undefined;
    } & Span)
  | ({
      readonly type: "each";
      readonly item: NameRef;
      readonly list: NameRef;
      readonly body: readonly Node[];
      readonly otherwise: readonly Node[] | undefined;
    } & Span);
