import { decidesPlace, encodePart, isPlainPart, staysInPlace } from "./address.ts";
import { escapeHtml } from "./escape.ts";
import type { Shared } from "./parts.ts";
import { Made } from "./parts.ts";
import type { Rendered, Setup } from "./render.ts";
import { NOT_IN_A_LINE } from "./render.ts";

/** Gives no text when a value is missing or wrong or a limit is reached. */
type Write = (values: unknown) => Rendered | undefined;

/**
 * Reads the simplest templates, such as titles and links: fixed text, and names of texts in their tags, as in
 * `{{first_name}}`. It gives `undefined` for all others, and for any that could have a mistake or a warning; `check`
 * then reads them from the start. So it may only take what `check` takes without a word.
 */
export function readPlain(source: string, shared: Shared): Made | undefined {
  const { rules, setup } = shared;
  const { names, output } = rules;
  // A fixed text that is too long stops a render before it reads a value.
  if (source.length > rules.maxSource || source.length > setup.maxOutput) {
    return undefined;
  }
  let start = source.indexOf("{{");
  if (start === -1 || (output === "html" && source.includes("<"))) {
    return undefined;
  }
  const first = source.slice(0, start);
  // Of a longer start, `check` reads only a part.
  if (output === "url" && (start > 2000 || !isPlainAddress(source, first))) {
    return undefined;
  }
  let tags: string[] | undefined;
  let texts: string[] | undefined;
  for (;;) {
    const end = source.indexOf("}}", start);
    // Only what is declared is found, so everything else in a tag ends here too.
    const shape = end === -1 ? undefined : names.get(source.slice(start + 2, end));
    if (shape?.kind !== "text" || shape.optional) {
      return undefined;
    }
    // The same text as in the tag. Engines find a value sooner with one that they have seen before.
    const { name } = shape;
    // "." at the start of a part, here and after "/", can become a step to another path together with a value.
    if (output === "url" && source.charCodeAt(end + 2) === 46) {
      return undefined;
    }
    start = source.indexOf("{{", end + 2);
    const text = start === -1 ? source.slice(end + 2) : source.slice(end + 2, start);
    if (tags === undefined || texts === undefined) {
      if (start === -1) {
        return new Made(source, [name], shared, one(first, name, text, setup));
      }
      tags = [];
      texts = [];
    }
    tags.push(name);
    texts.push(text);
    if (start === -1) {
      break;
    }
  }
  if (tags.length > setup.maxSteps) {
    return undefined;
  }
  return new Made(source, [...new Set(tags)].sort(), shared, many(first, tags, texts, setup));
}

/** What an address may not have here: a browser reads it as something else, or it can. */
const ODD = /[\\\t\n\r%]/;

/** Whether the start decides where the address goes, and no part of the whole address starts with ".". */
function isPlainAddress(source: string, first: string): boolean {
  if (USUAL.test(source)) {
    // Most addresses have no "." behind their host, and looking for one sign is much faster than for two.
    const path = source.indexOf("/", "https://".length);
    return !source.includes(".", path) || !source.includes("/.");
  }
  return decidesPlace(first) && !ODD.test(source) && !source.includes("/.");
}

/** The most common start that decides where an address goes. It ends before the first tag. */
const USUAL = /^https?:\/\/[\w.:-]+[/?#][^\\\t\n\r%]*$/;

function one(first: string, name: string, after: string, { output, maxOutput }: Setup): Write {
  const room = maxOutput - first.length - after.length;
  if (output === "url") {
    return (values) => {
      const value = textIn(values, name);
      if (value === undefined || value.length > room) {
        return undefined;
      }
      if (isPlainPart(value)) {
        // In one step, where "+" would make a text in between.
        return { ok: true, text: `${first}${value}${after}` };
      }
      const out = first + encodePart(value) + after;
      return out.length <= maxOutput && staysInPlace(out) ? { ok: true, text: out } : undefined;
    };
  }
  return many(first, [name], [after], { output, maxOutput });
}

function many(
  first: string,
  tags: readonly string[],
  texts: readonly string[],
  { output, maxOutput }: Pick<Setup, "output" | "maxOutput">,
): Write {
  const isUrl = output === "url";
  const wrap = output === "html" ? escapeHtml : asIs;
  return (values) => {
    let out = first;
    let isPlain = true;
    for (let index = 0; index < tags.length; index++) {
      // Asked before a value is read: when the text is too long already, nothing of the host may run any more.
      if (out.length > maxOutput) {
        return undefined;
      }
      const value = textIn(values, tags[index]!);
      if (value === undefined || out.length + value.length > maxOutput) {
        return undefined;
      }
      if (isUrl && !isPlainPart(value)) {
        isPlain = false;
        out = `${out}${encodePart(value)}${texts[index]!}`;
      } else {
        out = `${out}${wrap(value)}${texts[index]!}`;
      }
    }
    if (out.length > maxOutput || !(isPlain || staysInPlace(out))) {
      return undefined;
    }
    return { ok: true, text: output === "line" ? out.replace(NOT_IN_A_LINE, " ") : out };
  };
}

const asIs = (text: string): string => text;

/** A text that the object itself holds, when there is one. */
function textIn(values: unknown, name: string): string | undefined {
  if (typeof values !== "object" || values === null || Array.isArray(values)) {
    return undefined;
  }
  const value: unknown = Object.hasOwn(values, name)
    ? (values as Readonly<Record<string, unknown>>)[name]
    : undefined;
  return typeof value === "string" && value !== "" ? value : undefined;
}
