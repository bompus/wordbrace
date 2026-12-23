import type { Step } from "./check.ts";
import type { KnownFormat } from "./formats.ts";
import type { Setup } from "./render.ts";

/** What a template is made of. The build step needs it, and users do not. */
export interface Parts {
  readonly source: string;
  readonly uses: readonly string[];
  readonly steps: readonly Step[];
  readonly setup: Setup;
  /** The formats that the host added. */
  readonly added: ReadonlyMap<string, KnownFormat>;
}

const all = new WeakMap<object, Parts>();

export const keepParts = (template: object, parts: Parts): void => {
  all.set(template, parts);
};

export const partsOf = (template: unknown): Parts | undefined =>
  typeof template === "object" && template !== null ? all.get(template) : undefined;
