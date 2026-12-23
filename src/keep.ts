/** Characters of all kept texts together, so that a few very long templates cannot take much memory. */
const MOST_CHARACTERS = 2_000_000;

interface Entry<T> {
  readonly text: string;
  readonly value: T;
  /** Whether it was asked for since the hand came by. */
  wasUsed: boolean;
  newer: Entry<T> | undefined;
  older: Entry<T> | undefined;
}

/**
 * How many marks go into a set before a new one starts. It is the number of texts that are kept, so that as many texts can
 * take turns, but not fewer and not more than these. The set before is kept too.
 */
const [FEWEST_MARKS, MOST_MARKS] = [1000, 100_000];

/**
 * A number for a text from its length, its last characters and some of the others. Two texts can have the same, and then
 * one of them is only kept too early.
 */
function markOf(text: string): number {
  let mark = text.length;
  const step = Math.max(1, text.length >> 4);
  for (let at = 0; at < text.length; at += step) {
    mark = (Math.imul(mark, 31) + text.charCodeAt(at)) | 0;
  }
  for (let at = Math.max(0, text.length - 8); at < text.length; at++) {
    mark = (Math.imul(mark, 31) + text.charCodeAt(at)) | 0;
  }
  return mark;
}

/**
 * Keeps what was made from a text, for the texts that are used most. It drops them as SIEVE does: a hand goes from the
 * oldest to the newest and drops the first one that nobody asked for since it last came by. So a use only sets a mark,
 * and a text that comes once soon goes.
 */
export class Kept<T> {
  private readonly most: number;
  private readonly entries = new Map<string, Entry<T>>();
  private marks = new Set<number>();
  private olderMarks: ReadonlySet<number> = new Set();
  private characters = 0;
  private newest: Entry<T> | undefined;
  private oldest: Entry<T> | undefined;
  private hand: Entry<T> | undefined;

  /** `most` is the number of texts. */
  constructor(most: number) {
    this.most = most;
  }

  get(text: string): T | undefined {
    const entry = this.entries.get(text);
    if (entry === undefined) {
      return undefined;
    }
    entry.wasUsed = true;
    return entry.value;
  }

  /**
   * Whether a text that is not in here probably came before. To keep a text costs more than to read a short one, so one
   * that comes only once is not kept.
   */
  cameBefore(text: string): boolean {
    if (this.most === 0) {
      return false;
    }
    const mark = markOf(text);
    if (this.marks.has(mark) || this.olderMarks.has(mark)) {
      return true;
    }
    if (this.marks.size >= Math.min(Math.max(this.most, FEWEST_MARKS), MOST_MARKS)) {
      this.olderMarks = this.marks;
      this.marks = new Set();
    }
    this.marks.add(mark);
    return false;
  }

  /** Only for a text that is not in here. */
  add(text: string, value: T): void {
    if (text.length > MOST_CHARACTERS) {
      return;
    }
    while (this.entries.size >= this.most || this.characters + text.length > MOST_CHARACTERS) {
      this.drop();
    }
    const entry: Entry<T> = { text, value, wasUsed: false, newer: undefined, older: this.newest };
    if (this.newest === undefined) {
      this.oldest = entry;
    } else {
      this.newest.newer = entry;
    }
    this.newest = entry;
    this.entries.set(text, entry);
    this.characters += text.length;
  }

  private drop(): void {
    let entry = this.hand ?? this.oldest;
    while (entry?.wasUsed) {
      entry.wasUsed = false;
      entry = entry.newer ?? this.oldest;
    }
    if (entry === undefined) {
      return;
    }
    const { text, newer, older } = entry;
    this.hand = newer;
    if (newer === undefined) {
      this.newest = older;
    } else {
      newer.older = older;
    }
    if (older === undefined) {
      this.oldest = newer;
    } else {
      older.newer = newer;
    }
    this.entries.delete(text);
    this.characters -= text.length;
  }
}
