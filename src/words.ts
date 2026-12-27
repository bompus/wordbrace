// What messages call the kinds of values.
import type { Kind, Shape } from "./names.ts";

export const KIND_WORDS: Readonly<Record<Shape["kind"], string>> = {
  text: "text",
  number: "a number",
  "yes-no": "yes or no",
  date: "a date",
  link: "a link",
  html: "finished HTML",
  choice: "a choice",
  list: "a list",
  group: "a group of names",
};

export const FORMAT_WORDS: Readonly<Record<Kind | "list", string>> = {
  text: "text",
  number: "numbers",
  "yes-no": "yes or no",
  date: "dates",
  link: "links",
  html: "finished HTML",
  list: "lists of text or numbers",
};

/** Some texts in a message, as in: "open" or "paid". */
export const quoted = (words: readonly string[]): string =>
  words.map((word) => `"${word}"`).join(" or ");

/** A name for the items of a list, for a message: "student" for "students". */
export const itemOf = (list: string): string => {
  const word = list.split(".").at(-1) ?? "";
  return word.length > 3 && word.endsWith("s") ? word.slice(0, -1) : "item";
};

/** The most characters of one part of a message: a template can have a very long tag, and many mistakes that name it. */
const LONGEST = 100;

/** Writes a message. What is put into it, such as a tag, is cut when it is very long. */
export function say(words: TemplateStringsArray, ...parts: readonly (string | number)[]): string {
  let message = words[0]!;
  for (const [index, one] of parts.entries()) {
    const part = String(one);
    const isLong = part.length > LONGEST;
    // The last character that is kept can be the first half of one that takes two.
    message += isLong ? `${part.slice(0, LONGEST).replace(/[\uD800-\uDBFF]$/, "")}…` : part;
    message += words[index + 1]!;
  }
  return message;
}
