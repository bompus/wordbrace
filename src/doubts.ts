import type { Place } from "./place.ts";
import { isDoubtfulEnd, pickyStart, startsCdata, startsForeign } from "./place.ts";

/** In a select, a browser reads these as elsewhere. */
const SAME_IN_SELECT: ReadonlySet<string> = new Set(["script", "textarea"]);

/** A <col> in the text of a template. */
const COL = /<col[\t\n\f\r />]/gi;
/** A block in or before the name of a tag that can become "col". Nobody writes one, so it counts as a <col>. */
const SPLIT_COL = /<(?:c(?:ol?)?)?\{\{/i;

/** Where in the HTML of a template nobody can tell what a browser makes of it. */
export class Doubts {
  /** From where on SVG or MathML can be open. */
  foreignFrom = Number.POSITIVE_INFINITY;
  /** From where on a browser can pass over the start of any element with text in it: there, or in a frameset. */
  private anyFrom = Number.POSITIVE_INFINITY;
  /** From where on a select can be open. In it, a browser passes over some of those. */
  private selectFrom = Number.POSITIVE_INFINITY;
  /** From where on a template can be open. It is as a frameset behind a <col>, and else as any other element. */
  private templateFrom = Number.POSITIVE_INFINITY;
  /** Where an element ends that ends somewhere else if a browser reads it in another way, and what comes after it. */
  private readonly ends: {
    readonly at: number;
    readonly from: number;
    readonly isSameInSelect: boolean;
  }[] = [];

  /**
   * Looks at one step through the HTML, which ends at `here` in the template. In a list, `from` is where the outermost
   * one starts, because what stands in it can also come before its start.
   */
  look(before: Place, now: Place, from: number, here: number): void {
    if (startsForeign(before, now)) {
      this.foreignFrom = Math.min(this.foreignFrom, from);
      this.anyFrom = Math.min(this.anyFrom, from);
      return;
    }
    switch (pickyStart(before, now)) {
      case "select":
        this.selectFrom = Math.min(this.selectFrom, from);
        break;
      case "frameset":
        this.anyFrom = Math.min(this.anyFrom, from);
        break;
      case "template":
        this.templateFrom = Math.min(this.templateFrom, from);
        break;
      case undefined:
      default:
        if (isDoubtfulEnd(before, now)) {
          this.add(here, from, before.tag);
        } else if (startsCdata(before, now)) {
          this.add(here, from);
        }
    }
  }

  add(at: number, from: number, tag = ""): void {
    this.ends.push({ at, from, isSameInSelect: SAME_IN_SELECT.has(tag) });
  }

  /** Looked for only when it matters, because a table with a <col> is common and a template is not. */
  private hasColInTemplate(source: string): boolean {
    COL.lastIndex = this.templateFrom;
    return COL.test(source) || SPLIT_COL.test(source);
  }

  /** From where on no value may stand in the template, which is `source`. */
  firstUncertain(source: string): number {
    if (this.ends.length === 0) {
      return Number.POSITIVE_INFINITY;
    }
    const isInTemplate = this.templateFrom < this.anyFrom && this.hasColInTemplate(source);
    const anyFrom = isInTemplate ? this.templateFrom : this.anyFrom;
    let first = Number.POSITIVE_INFINITY;
    for (const { at, from, isSameInSelect } of this.ends) {
      if (at >= anyFrom || (at >= this.selectFrom && !isSameInSelect)) {
        first = Math.min(first, from);
      }
    }
    return first;
  }
}
