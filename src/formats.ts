import type { Kind } from "./names.ts";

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
export const NEEDS_TIME: ReadonlySet<string> = new Set(["time", "date and time"]);

/** The formats that every engine has. */
export function ownFormats({
  locale,
  timeZone,
}: FormatContext): Map<string, { readonly for: Kind | "list"; readonly write: FormatWriter }> {
  const date = (style: Intl.DateTimeFormatOptions): FormatWriter => {
    const local = new Intl.DateTimeFormat(locale, { ...style, timeZone });
    // A day is the same day everywhere, so it does not go through the time zone.
    const day = new Intl.DateTimeFormat(locale, { ...style, timeZone: "UTC" });
    return (value) =>
      isDate(value) ? (isDay(value) ? day : local).format(new Date(value)) : String(value);
  };
  const number = new Intl.NumberFormat(locale);
  const list = new Intl.ListFormat(locale, { type: "conjunction" });
  return new Map<string, { readonly for: Kind | "list"; readonly write: FormatWriter }>([
    ["date", { for: "date", write: date({ dateStyle: "medium" }) }],
    ["long date", { for: "date", write: date({ dateStyle: "long" }) }],
    ["time", { for: "date", write: date({ timeStyle: "short" }) }],
    ["date and time", { for: "date", write: date({ dateStyle: "medium", timeStyle: "short" }) }],
    ["number", { for: "number", write: (value) => number.format(Number(value)) }],
    [
      "list",
      {
        for: "list",
        write: (value) => (Array.isArray(value) ? list.format(value.map(String)) : ""),
      },
    ],
  ]);
}
