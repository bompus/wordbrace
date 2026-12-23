/** An address that a value may be as a whole. */
export function isLink(value: string): boolean {
  return (
    /^(?:https?:\/\/[^\s/?#\\@]+(?:[/?#][^\s\\]*)?|(?:mailto|tel):[^\s\\]+)$/i.test(value) &&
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

/**
 * Whether fixed text can lead an address elsewhere together with plain parts: it can become "." or "..", or be one by
 * itself, and a "/" can come right behind the one at the start, when nothing is written between them.
 */
export const isLoose = (piece: string, isStart: boolean): boolean =>
  /%|(?:^|\/)\./.test(piece) || (!isStart && piece.startsWith("/"));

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
