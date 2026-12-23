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

/** One value as a part of an address. */
export const encodePart = (text: string): string =>
  encodeURIComponent(text.toWellFormed()).replaceAll("'", "%27");

/**
 * Whether an address that was put together stays where its fixed start says. An empty value can leave "//" at
 * the start, which a browser reads as another host, and "." or ".." as a part of the path goes elsewhere.
 */
export function staysInPlace(address: string): boolean {
  if (address.startsWith("//")) {
    return false;
  }
  // Most addresses have no part that starts with a dot.
  if (!/\/(?:\.|%2e)/i.test(address)) {
    return true;
  }
  const path = address.replace(/^https?:\/\/[^/?#]*/i, "").replace(/[?#].*$/s, "");
  return !/\/(?:\.|%2e){1,2}(?:\/|$)/i.test(path);
}
