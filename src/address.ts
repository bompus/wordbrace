/** No address that people use is longer. A longer one would take long to look at, again for each item of a list. */
const LONGEST_LINK = 10_000;

const LINK = /^(?:https?:\/\/[^\s/?#\\@]+(?:[/?#][^\s\\]*)?|(?:mailto|tel):[^\s\\]+)$/i;

/** A host name has at most 253 characters, and a port can follow it. */
const HOST = /^https?:\/\/[^\s/?#\\@]{1,253}(?::\d{1,5})?(?:[/?#]|$)/i;

/** No link up to this length can have a longer host name: "http://" and 253 characters. Counting them takes time. */
const SHORT_LINK = 260;

/** A short link with nothing but the letters, digits and signs of English. `isLink` says yes to it too. */
const USUAL_LINK = /^https?:\/\/[\w.:-]+(?:[/?#][!-[\]-~]*)?$/;

/** Whether this is one of the many links that take less time to look at than to remember. */
export const isUsualLink = (value: string): boolean =>
  value.length <= 100 && USUAL_LINK.test(value) && URL.canParse(value);

/** An address that a value may be as a whole. */
export function isLink(value: string): boolean {
  return (
    value.length <= LONGEST_LINK &&
    LINK.test(value) &&
    (value.length <= SHORT_LINK || !/^http/i.test(value) || HOST.test(value)) &&
    URL.canParse(value)
  );
}

/**
 * Whether the fixed start of an address decides where it goes, so that an encoded value behind it cannot:
 * a host and the "/", "?" or "#" after it, "mailto:", "tel:", or a single "/", "?" or "#".
 */
export function decidesPlace(start: string): boolean {
  return /^(?:https?:\/\/[^\s/?#\\@]+[/?#]|(?:mailto|tel):|\/(?![/\\])|[?#])/i.test(start);
}

const PLAIN = /[\\\t\n\r]/;
const PLAIN_IN_HTML = /[\\\t\n\r]|&(?!amp;)(?:#|[a-z0-9]*(?:;|$))/i;

/**
 * Where a piece of an address has something that a browser reads as something else, or -1: "\\" is read as "/", tabs
 * and line breaks are left out, and in HTML "&#47;" is a "/". An "&" at the end can become such a character with
 * what comes next.
 */
export const oddIn = (piece: string, isHtml: boolean): number =>
  piece.search(isHtml ? PLAIN_IN_HTML : PLAIN);

/** One value as a part of an address. */
export const encodePart = (text: string): string =>
  encodeURIComponent(text.toWellFormed()).replaceAll("'", "%27");

/** Whether a value is written into an address as it is, and can change nothing but its own part. */
export const isPlainPart = (text: string): boolean => /^[\w-]+$/.test(text);

/** Whether fixed text in an address can become "." or ".." together with a plain part, or is one by itself. */
export const isLoose = (piece: string): boolean => /%|(?:^|\/)\./.test(piece);

/**
 * Whether an address that was put together stays where its fixed start says. An empty value can leave "//" at
 * the start, which a browser reads as another host, and "." or ".." as a part of the path goes elsewhere. A
 * browser leaves out spaces and control characters at the end.
 */
export function staysInPlace(address: string): boolean {
  const path = address.replace(/^https?:\/\/[^/?#]*/i, "");
  return (
    !address.startsWith("//") && !/^(?:[^?#]*\/)?(?:\.|%2e){1,2}(?:[/?#]|[\0- ]*$)/i.test(path)
  );
}
