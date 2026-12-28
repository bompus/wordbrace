import type { Place } from "./place.ts";
import { TEXT, advance, isDoubtfulEnd, pickyStart, startsCdata, startsForeign } from "./place.ts";

/** In a select, a browser reads these as elsewhere. A noscript is passed over, and `readUnscripted` looks at that. */
const SAME_IN_SELECT: ReadonlySet<string> = new Set(["script", "textarea", "noscript"]);

/** A <col> in the text of a template. */
const COL = /<col[\t\n\f\r />]/gi;
/** A block in or before the name of a tag that can become "col". Nobody writes one, so it counts as a <col>. */
const SPLIT_COL = /<(?:c(?:ol?)?)?\{\{/i;

/**
 * Whether these are the same place, so that a block between them can also be left out. What was read of an address does
 * not change where it ends.
 */
const isSame = (one: Place, other: Place): boolean =>
  one === other ||
  (Object.keys(one) as (keyof Place)[]).every(
    (key) => Object.is(one[key], other[key]) || (key === "read" && one.at === "address"),
  );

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
  /** Where a browser without scripts is in the HTML of the noscript that is being read. */
  private unscripted: Place = TEXT;

  /** A part of a block starts. What this returns is for `leave`. */
  enter(): Place {
    return this.unscripted;
  }

  /**
   * The part ends. Another part, or none, can stand in its place, so all have to end in a noscript where they start. In
   * a list, the next item starts with what this one leaves, so nothing in it is certain from `loopStart` on.
   */
  leave(start: Place = TEXT, loopStart?: number): void {
    if (!isSame(this.unscripted, start)) {
      this.unscripted = { ...TEXT, at: "lost" };
      if (loopStart !== undefined) {
        this.add(Number.POSITIVE_INFINITY, loopStart);
      }
    }
  }

  /**
   * Looks at one step through the HTML, from `at` in the text to `next`, which is `here` in the template. In a list, `from` is where the outermost one starts, because what
   * stands in it can also come before its start.
   */
  see(
    before: Place,
    next: { readonly place: Place; readonly at: number },
    text: string,
    at: number,
    from: number,
    here: number,
  ): void {
    if (before.at === "raw" && before.tag === "noscript") {
      this.readUnscripted(next.place, text.slice(at, next.at), from, here);
    }
    this.look(before, next.place, from, here);
  }

  private look(before: Place, now: Place, from: number, here: number): void {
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

  /**
   * A browser without scripts reads what is in a noscript as HTML. When it does not come out at the same place, such as
   * for a "</noscript>" in an attribute, nobody can tell what stands behind it.
   */
  private readUnscripted(now: Place, text: string, from: number, here: number): void {
    for (let at = 0; at < text.length;) {
      const next = advance(this.unscripted, text, at);
      const now = here - text.length + next.at;
      this.look(this.unscripted, next.place, Math.min(from, now), now);
      // Without scripts, a noscript in it is an element like any other.
      const isNoscript = next.place.at === "raw" && next.place.tag === "noscript";
      this.unscripted = isNoscript ? TEXT : next.place;
      ({ at } = next);
    }
    if (now.at === "raw") {
      return;
    }
    if (this.unscripted.at !== now.at || this.unscripted.tag !== now.tag) {
      this.anyFrom = Math.min(this.anyFrom, from);
      this.add(here, from);
    }
    this.unscripted = TEXT;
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
