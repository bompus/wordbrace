import type { Kind } from "./names.ts";
import { isKind } from "./names.ts";

/** What a format is told besides the value. */
export interface FormatContext {
  readonly locale: string;
  readonly timeZone: string;
}

interface FormatFor<K extends Kind | "list", V> {
  readonly for: K;
  /** Gets one checked value. What it returns is escaped like any value. */
  readonly write: (value: V, context: FormatContext) => string;
}

export type Format =
  | FormatFor<"text" | "link" | "html", string>
  | FormatFor<"number", number>
  | FormatFor<"yes-no", boolean>
  /** Text is "2027-01-05", or a full ISO time with its offset. */
  | FormatFor<"date", Date | string>
  /** A list of text, numbers or choices, never of groups. */
  | FormatFor<"list", readonly (string | number)[]>;

export type FormatWriter = (value: unknown, context: FormatContext) => string;

const TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:\d{2})$/;

/** The number that two digits make, or `NaN` when they are not digits. */
function twoDigits(text: string, at: number): number {
  const [tens, ones] = [text.charCodeAt(at) - 48, text.charCodeAt(at + 1) - 48];
  return tens >= 0 && tens <= 9 && ones >= 0 && ones <= 9 ? tens * 10 + ones : Number.NaN;
}

const isLeap = (year: number): boolean => year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);

const daysIn = (year: number, month: number): number =>
  month === 2
    ? isLeap(year)
      ? 29
      : 28
    : month === 4 || month === 6 || month === 9 || month === 11
      ? 30
      : 31;

/** The day at the start of a text as one number, such as 20270105, or `NaN` when there is no such day. */
function dayAt(text: string): number {
  const year = twoDigits(text, 0) * 100 + twoDigits(text, 2);
  const [month, day] = [twoDigits(text, 5), twoDigits(text, 8)];
  return text.charCodeAt(4) === 45 &&
    text.charCodeAt(7) === 45 &&
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= daysIn(year, month)
    ? (year * 100 + month) * 100 + day
    : Number.NaN;
}

/** Whether a value is a date: a `Date`, a day, or a full ISO time with its offset. */
export function isDate(value: unknown): value is Date | string {
  if (typeof value !== "string") {
    return value instanceof Date && !Number.isNaN(value.getTime());
  }
  // `Date` accepts February 31 and gives a day in March, so the day is looked at here.
  return (
    !Number.isNaN(dayAt(value)) &&
    (value.length === 10 || (TIME.test(value) && !Number.isNaN(Date.parse(value))))
  );
}

/** Whether a date is a day without a time. */
export const isDay = (date: unknown): date is string =>
  typeof date === "string" && date.length === 10;

/** The formats that need the time of a date, which a day does not have. */
export const needsTime = (format: string | undefined): boolean =>
  format === "time" || format === "date and time";

/** Makes something when it is first needed. The objects of `Intl` take long to make. */
function later<T>(make: () => T): () => T {
  let made: T | undefined;
  return () => (made ??= make());
}

export interface KnownFormat {
  readonly for: Kind | "list";
  readonly write: FormatWriter;
}

const OWN: ReadonlySet<string> = new Set([
  "date",
  "long date",
  "time",
  "date and time",
  "number",
  "list",
  "lines",
]);

/** The formats of an engine. They are made when a template first uses one. */
export type Formats = () => ReadonlyMap<string, KnownFormat>;

/** For each style, this many written days are kept. */
const MOST_DAYS = 1000;

/** The formats that every engine has. */
function ownFormats({ locale, timeZone }: FormatContext): Map<string, KnownFormat> {
  const date = (style: Intl.DateTimeFormatOptions): KnownFormat => {
    const local = later(() => new Intl.DateTimeFormat(locale, { ...style, timeZone }));
    // A day is the same day everywhere, so it does not go through the time zone.
    const day = later(() => new Intl.DateTimeFormat(locale, { ...style, timeZone: "UTC" }));
    // Many texts have the same few days in them. By number, because a text could keep a much longer one in memory.
    const days = new Map<number, string>();
    const writeDay = (value: string): string => {
      const key = dayAt(value);
      let text = days.get(key);
      if (text === undefined) {
        text = day().format(Date.parse(value));
        if (days.size >= MOST_DAYS) {
          days.clear();
        }
        days.set(key, text);
      }
      return text;
    };
    return {
      for: "date",
      // Whoever calls it has checked that it is a date.
      write: (value) =>
        isDay(value) ? writeDay(value) : local().format(new Date(value as Date | string)),
    };
  };
  const number = later(() => new Intl.NumberFormat(locale));
  const list = later(() => new Intl.ListFormat(locale, { type: "conjunction" }));
  return new Map<string, KnownFormat>([
    ["date", date({ dateStyle: "medium" })],
    ["long date", date({ dateStyle: "long" })],
    ["time", date({ timeStyle: "short" })],
    ["date and time", date({ dateStyle: "medium", timeStyle: "short" })],
    ["number", { for: "number", write: (value) => number().format(Number(value)) }],
    [
      "list",
      {
        for: "list",
        write: (value) => (Array.isArray(value) ? list().format(value.map(String)) : ""),
      },
    ],
    // Between tags, whoever writes the value puts <br> into it after it is escaped.
    ["lines", { for: "text", write: String }],
  ]);
}

/** The formats of an engine: its own, and those that the host adds. */
export function readFormats(
  given: Readonly<Record<string, Format>>,
  context: FormatContext,
): { readonly formats: Formats; readonly added: ReadonlyMap<string, KnownFormat> } {
  // As they are now. The host can change its own list later.
  const added = new Map<string, KnownFormat>();
  for (const [name, format] of Object.entries(given)) {
    if (OWN.has(name)) {
      throw new TypeError(`There is a format "${name}" already.`);
    }
    if (name.trim() !== name || name === "" || /["\r\n]/.test(name)) {
      throw new TypeError(`${JSON.stringify(name)} cannot be the name of a format.`);
    }
    if (typeof (format as Format | undefined)?.write !== "function") {
      throw new TypeError(`The format "${name}" has no function "write".`);
    }
    if (format.for !== "list" && !isKind(format.for)) {
      throw new TypeError(
        `The format "${name}" is for ${String(format.for)}, which is not a kind.`,
      );
    }
    // The checker lets only values of the kind `for` reach `write`.
    const write = format.write as FormatWriter;
    added.set(name, { for: format.for, write });
  }
  return { added, formats: later(() => new Map([...ownFormats(context), ...added])) };
}
