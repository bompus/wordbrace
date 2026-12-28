import type { Place } from "./place.ts";
import { isDoubtfulEnd, startsCdata, startsForeign } from "./place.ts";

/** Where in the HTML of a template nobody can tell what a browser makes of it. */
export class Doubts {
  /** From where on SVG or MathML can be open. */
  foreignFrom = Number.POSITIVE_INFINITY;
  /** Where an element ends that ends somewhere else if it is in SVG or MathML, and what comes after it. */
  private readonly ends: {
    readonly at: number;
    readonly from: number;
  }[] = [];

  /**
   * Looks at one step through the HTML, which ends at `here` in the template. In a list, `from` is where the outermost
   * one starts, because what stands in it can also come before its start.
   */
  look(before: Place, now: Place, from: number, here: number): void {
    if (startsForeign(before, now)) {
      this.foreignFrom = Math.min(this.foreignFrom, from);
    } else if (isDoubtfulEnd(before, now) || startsCdata(before, now)) {
      this.add(here, from);
    }
  }

  add(at: number, from: number): void {
    this.ends.push({ at, from });
  }

  /** From where on no value may stand. */
  firstUncertain(): number {
    let first = Number.POSITIVE_INFINITY;
    for (const { at, from } of this.ends) {
      if (at >= this.foreignFrom) {
        first = Math.min(first, from);
      }
    }
    return first;
  }
}
