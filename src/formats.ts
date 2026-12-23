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

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/;

/** Whether a value is a date: a `Date`, a day, or a full ISO time with its offset. */
export function isDate(value: unknown): value is Date | string {
  if (typeof value !== "string") {
    return value instanceof Date && !Number.isNaN(value.getTime());
  }
  if (!DAY.test(value) && !TIME.test(value)) {
    return false;
  }
  // `Date` accepts February 31 and gives a day in March.
  const day = new Date(`${value.slice(0, 10)}T00:00:00Z`);
  return (
    !Number.isNaN(day.getTime()) &&
    day.toISOString().slice(0, 10) === value.slice(0, 10) &&
    !Number.isNaN(Date.parse(value))
  );
}

export const isDay = (value: unknown): boolean => typeof value === "string" && DAY.test(value);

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
]);

/** The formats of an engine. They are made when a template first uses one. */
export type Formats = () => ReadonlyMap<string, KnownFormat>;

/** The formats that every engine has. */
function ownFormats({ locale, timeZone }: FormatContext): Map<string, KnownFormat> {
  const date = (style: Intl.DateTimeFormatOptions): KnownFormat => {
    const local = later(() => new Intl.DateTimeFormat(locale, { ...style, timeZone }));
    // A day is the same day everywhere, so it does not go through the time zone.
    const day = later(() => new Intl.DateTimeFormat(locale, { ...style, timeZone: "UTC" }));
    return {
      for: "date",
      write: (value) =>
        isDate(value) ? (isDay(value) ? day() : local()).format(new Date(value)) : String(value),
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
