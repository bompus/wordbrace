import type { Access } from "./check.ts";

/** Names that are filled in: this one, and those before it. */
export interface Filled {
  readonly access: Access;
  readonly before: Filled | undefined;
}

/** Adds a name, once: a template can ask for the same one in thousands of branches. */
export const withFilled = (filled: Filled | undefined, access: Access): Filled | undefined =>
  isFilled(filled, access.slot, access.path, access.path.length)
    ? filled
    : { access, before: filled };

/**
 * Whether the first `length` parts of a path are filled in; with 0, whether the item of the list is. When a name is
 * filled in, so is every group around it, and its item.
 */
export function isFilled(
  filled: Filled | undefined,
  slot: number,
  path: readonly string[],
  length: number,
): boolean {
  for (let one = filled; one !== undefined; one = one.before) {
    const known = one.access;
    if (known.slot === slot && known.path.length >= length) {
      let at = 0;
      while (at < length && known.path[at] === path[at]) {
        at++;
      }
      if (at === length) {
        return true;
      }
    }
  }
  return false;
}
