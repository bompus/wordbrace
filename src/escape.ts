const SPECIAL = /[&<>"']/;

/** For a runtime without its own function. It writes the same as `Bun.escapeHTML`. */
export function escapeInJs(text: string): string {
  let at = text.length < 24 ? 0 : text.search(SPECIAL);
  if (at === -1) {
    return text;
  }
  let out = "";
  let from = 0;
  for (; at < text.length; at++) {
    let entity: string;
    switch (text.charCodeAt(at)) {
      case 38:
        entity = "&amp;";
        break;
      case 60:
        entity = "&lt;";
        break;
      case 62:
        entity = "&gt;";
        break;
      case 34:
        entity = "&quot;";
        break;
      case 39:
        entity = "&#x27;";
        break;
      default:
        continue;
    }
    out += text.slice(from, at) + entity;
    from = at + 1;
  }
  return from === 0 ? text : out + text.slice(from);
}

/** Escaped text with its line breaks as HTML writes them. */
export const breakLines = (escaped: string): string => escaped.replaceAll(/\r\n?|\n/g, "<br>\n");

const runtime: { readonly Bun?: { readonly escapeHTML?: (text: string) => string } } = globalThis;

export const escapeHtml: (text: string) => string = runtime.Bun?.escapeHTML ?? escapeInJs;
