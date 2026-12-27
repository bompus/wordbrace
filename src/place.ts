import { decidesPlace } from "./address.ts";
import { say } from "./words.ts";

/**
 * Where in the output the template is. For HTML it follows the text as a browser does, only as far as is
 * needed to know what may stand there.
 */
export interface Place {
  readonly at:
    | "text"
    /** In title or textarea, where tags are only text. */
    | "plain"
    /** In an attribute with quotes. */
    | "attribute"
    | "address"
    /** Behind the name of a tag or an attribute, where only a space, "/" or ">" may follow. */
    | "gap"
    | "tag"
    | "tag-name"
    | "attribute-name"
    | "after-name"
    | "before-value"
    | "bare-value"
    | "after-value"
    | "open"
    | "comment"
    | "declaration"
    | "raw"
    /** Behind text that is glued to a block in a tag: nobody can tell what a browser makes of it. */
    | "lost";
  readonly tag: string;
  readonly attribute: string;
  readonly quote: string;
  /** The part of a closing tag, a comment or an address that was read so far. In a gap: " " behind a space. */
  readonly read: string;
  /** For an address: a value stands for all of it. For "plain": a "<" was read. For a script: "<!--". */
  readonly whole: boolean;
  /** How many "<" were read in an element whose text is not HTML. The last one starts its closing tag. */
  readonly opened: number;
  /** For an address: whether a value is a part of it. */
  readonly filled: boolean;
  /** For an address: where in the template it has something that a browser reads as something else, or -1. */
  readonly odd: number;
  /** For an address: whether it has a step for its start. One that goes on behind a block always has. */
  readonly isMarked: boolean;
}

/** Stands for any start of an address that decides where it goes. */
const DECIDED = "#";

const NOWHERE: Place = {
  at: "text",
  tag: "",
  attribute: "",
  quote: "",
  read: "",
  whole: false,
  opened: 0,
  filled: false,
  odd: -1,
  isMarked: false,
};

/**
 * In SVG and MathML, a browser reads the text of elements such as style and title as HTML. When there was a "<" in it
 * besides the closing tag, the element can end somewhere else than it seems.
 */
export const isDoubtfulEnd = (before: Place, now: Place): boolean =>
  (before.at === "raw" || before.at === "plain") && now.at !== before.at && before.opened > 1;

/** What starts text up to "]]>" in SVG and MathML, and elsewhere a comment up to the first ">". */
const CDATA = "![CDATA[";

/** Whether this step was the end of such a start. In SVG and MathML, nobody can tell what stands behind it. */
export const startsCdata = (before: Place, now: Place): boolean =>
  now.at === "declaration" && now.read === CDATA && before.read !== CDATA;

/** In these, a browser can pass over the start of a style or title: in a template, that is behind a <col>. */
const PICKY: ReadonlySet<string> = new Set(["select", "frameset", "template"]);

/** The tag, when this step was the end of such a one. The name is looked up last: while it is read, it grows with each step. */
export const pickyStart = (before: Place, now: Place): string | undefined =>
  now.at === "text" && now.tag === "" && PICKY.has(before.tag) ? before.tag : undefined;

/** Whether this step can be one of those that `Doubts` looks for. Most are not. */
export function isTelling({ at, tag }: Place, now: Place): boolean {
  if (at === "raw" || at === "plain") {
    return now.at !== at || tag === "noscript";
  }
  return at === "declaration" || (now === NOWHERE && at !== "text" && AFTER.get(tag) === WATCHED);
}

/** Whether this step was the end of a tag that starts SVG or MathML. */
export const startsForeign = (before: Place, now: Place): boolean =>
  (before.tag === "svg" || before.tag === "math") && now.at === "text" && now.tag === "";

export const TEXT = NOWHERE;
export const ADDRESS: Place = { ...NOWHERE, at: "address", isMarked: true };

/** Stands for text behind a tag whose end `check` has to see, because of what a browser makes of the tags in it. */
const WATCHED: Place = { ...NOWHERE };

/** What comes after the ">" of these tags. */
const AFTER: ReadonlyMap<string, Place> = new Map([
  // Nothing ends it: the rest of the document is its text.
  ["plaintext", { ...NOWHERE, at: "lost" }],
  // The elements with text in them that is not HTML. In the last two, a value is still only text.
  ...["script", "style", "iframe", "noembed", "noframes", "noscript", "xmp"].map(
    (tag): [string, Place] => [tag, { ...NOWHERE, at: "raw", tag }],
  ),
  ...["title", "textarea"].map((tag): [string, Place] => [tag, { ...NOWHERE, at: "plain", tag }]),
  ...["svg", "math", ...PICKY].map((tag): [string, Place] => [tag, WATCHED]),
]);

/** Where an address may stand. Others, such as in script and iframe, load what runs in the page. */
const holdsAddress = (tag: string, attribute: string): boolean =>
  attribute === "href"
    ? ["a", "area"].includes(tag)
    : attribute === "src" && ["img", "source", "video", "audio", "track"].includes(tag);

/** Attributes that hold an address, a style or a document. */
const REFUSED =
  " href src srcset imagesrcset srcdoc style action formaction data poster background cite ping manifest longdesc " +
  "usemap profile codebase archive classid code http-equiv attributionsrc dynsrc lowsrc ";

/** What a text could do in these attributes. */
const RISKS: ReadonlyMap<string, string> = new Map([
  // In SVG, they can hold an address, as in "url(https://example.com/a.svg)".
  ...[
    "clip-path",
    "cursor",
    "fill",
    "filter",
    "marker",
    "marker-end",
    "marker-mid",
    "marker-start",
    "mask",
    "stroke",
  ].map((name): [string, string] => [name, "make a browser load something"]),
  // They say what the page in an iframe may do.
  ...["sandbox", "allow", "csp"].map((name): [string, string] => [
    name,
    "give a frame more rights",
  ]),
]);

/** What a text at this place could do that the template does not want, or undefined when any text may stand here. */
export function riskOf({ at, tag, attribute }: Place): string | undefined {
  if (at !== "attribute") {
    return undefined;
  }
  if (tag === "script" && (attribute === "type" || attribute === "language")) {
    // A script of a type that the browser does not know is only data. Without a type, "language" says it.
    return "make a browser run data as a script";
  }
  if (tag === "link" && attribute === "rel") {
    return "make a browser load a stylesheet";
  }
  return RISKS.get(attribute);
}

/** HTML changes only A to Z. JavaScript's `toLowerCase` also turns other letters into them, such as "\u212a". */
function lower(text: string): string {
  // Nearly all names are small already. For a few letters, this is faster than an expression.
  for (let at = 0; at < text.length; at++) {
    const code = text.charCodeAt(at);
    if (code >= 65 && code <= 90) {
      return text.replaceAll(/[A-Z]+/g, (part) => part.toLowerCase());
    }
  }
  return text;
}

/** What HTML sees as a space. JavaScript's `\s` has more, which HTML reads as letters. */
const isSpace = (char: string): boolean => /[\t\n\f\r ]/.test(char);
const isSpaceOrSlash = (char: string): boolean => char === "/" || isSpace(char);

/** Where a tag ends that starts at `start` and has nothing but a name of letters and digits, or -1. */
function simpleTagEnd(text: string, start: number): number {
  let at = start + (text.charCodeAt(start + 1) === 47 ? 2 : 1);
  if (!isLetter(text.charCodeAt(at))) {
    return -1;
  }
  for (;;) {
    const code = text.charCodeAt(++at);
    if (code === 62) {
      return at;
    }
    if (!isLetter(code) && !(code >= 48 && code <= 57)) {
      return -1;
    }
  }
}

const isLetter = (code: number): boolean => {
  const small = code | 32;
  return small >= 97 && small <= 122;
};
/** The name of an opening tag that has more than a name. */
const OPENING = /[A-Za-z][A-Za-z0-9]*(?=[\t\n\f\r ])/y;
const TAG_NAME = /[^\t\n\f\r />]*/y;
const ATTRIBUTE_NAME = /[^\t\n\f\r />=]*/y;

/**
 * Goes on through fixed text from `at`, to the next character that can change the place, and past it. Most text
 * is between tags or in attributes, where only one character matters.
 */
export function advance(
  place: Place,
  text: string,
  at: number,
): { readonly place: Place; readonly at: number } {
  switch (place.at) {
    case "text": {
      for (let from = at; ;) {
        const start = text.indexOf("<", from);
        if (start === -1) {
          return { place, at: text.length };
        }
        const end = simpleTagEnd(text, start);
        if (end === -1) {
          const name = lower(read(OPENING, text, start + 1));
          if (name === "") {
            return { place: step(place, "<"), at: start + 1 };
          }
          const tag: Place = { ...NOWHERE, at: "tag", tag: name };
          if (AFTER.get(name) === WATCHED) {
            return { place: tag, at: start + 1 + name.length };
          }
          const next = insideTag(tag, text, start + 1 + name.length);
          if (next.place !== NOWHERE) {
            return next;
          }
          from = next.at;
          continue;
        }
        from = end + 1;
        // Most tags have nothing but a name, and behind them is text again: a closing tag, or a name of one or two
        // letters, such as "p" and "li".
        if (end - start > 3 && text.charCodeAt(start + 1) !== 47) {
          const name = lower(text.slice(start + 1, end));
          const next = AFTER.get(name);
          if (next === WATCHED) {
            return { place: { ...NOWHERE, at: "tag", tag: name }, at: end };
          }
          if (next !== undefined) {
            return { place: next, at: from };
          }
        }
      }
    }
    case "attribute":
      return jump(place, text, place.quote, at);
    case "address": {
      const { quote } = place;
      const end = quote === "" ? -1 : text.indexOf(quote, at);
      if (end !== -1) {
        // What was read before the end does not matter behind it.
        return { place: step(place, quote), at: end + 1 };
      }
      // Only the start decides where an address goes, and no host is this long, however it is written:
      // 2,000 characters and the "/".
      const read = (place.read + text.slice(at)).slice(0, 2001);
      return { place: { ...place, read }, at: text.length };
    }
    case "tag-name": {
      const name = read(TAG_NAME, text, at);
      return name === ""
        ? { place: step(place, text[at] ?? ""), at: at + 1 }
        : { place: { ...place, tag: place.tag + lower(name) }, at: at + name.length };
    }
    case "attribute-name": {
      const name = read(ATTRIBUTE_NAME, text, at);
      const attribute = place.attribute + lower(name);
      return name === ""
        ? { place: step(place, text[at] ?? ""), at: at + 1 }
        : { place: { ...place, attribute }, at: at + name.length };
    }
    case "lost":
      return { place, at: text.length };
    case "raw":
    case "plain": {
      // Only a "<" can start what ends the element or changes how it is read.
      if (!place.read.includes("<")) {
        if (place.tag === "noscript") {
          return insideNoscript(place, text, at);
        }
        const end = nextOf(text, "<", at);
        if (end > at) {
          const most = place.tag.length + 3;
          const last = lower(text.slice(Math.max(at, end - most), end));
          return { place: { ...place, read: (place.read + last).slice(-most) }, at: end };
        }
      }
      return { place: step(place, text[at] ?? ""), at: at + 1 };
    }
    case "comment": {
      if (place.read.startsWith("start")) {
        return { place: step(place, text[at] ?? ""), at: at + 1 };
      }
      // Only a ">" behind "--" or "--!" ends it.
      for (let end = at; ; end++) {
        end = nextOf(text, ">", end);
        const last = (place.read + text.slice(Math.max(at, end - 3), end)).slice(-3);
        if (end === text.length) {
          return { place: { ...place, read: last }, at: end };
        }
        if (last.endsWith("--") || last === "--!") {
          return { place: NOWHERE, at: end + 1 };
        }
      }
    }
    case "tag":
    case "after-value":
      return insideTag(place, text, at);
    case "gap":
    case "after-name":
    case "before-value":
    case "bare-value":
    case "open":
    case "declaration":
      return { place: step(place, text[at] ?? ""), at: at + 1 };
  }
}

/**
 * Goes on in a tag, in one step past all attributes that are written as name="value", such as the styles of an e-mail.
 * It stops behind the tag, in an address, in a value that goes on behind this text, or before anything else.
 */
function insideTag(
  place: Place,
  text: string,
  start: number,
): { readonly place: Place; readonly at: number } {
  const { tag } = place;
  let { attribute } = place;
  for (let from = start; ;) {
    let at = from;
    while (isSpaceCode(text.charCodeAt(at))) {
      at++;
    }
    const code = text.charCodeAt(at);
    if (code === 62) {
      return { place: inside(tag), at: at + 1 };
    }
    let end = at;
    if (isLetter(code)) {
      do {
        end++;
      } while (isInAttribute(text.charCodeAt(end)));
    }
    const quote = text[end + 1];
    if (end === at || text.charCodeAt(end) !== 61 || (quote !== '"' && quote !== "'")) {
      const now: Place = { ...NOWHERE, at: "tag", tag, attribute };
      return at > from ? { place: now, at } : { place: step(now, text[at] ?? ""), at: at + 1 };
    }
    attribute = lower(text.slice(at, end));
    const now = holdsAddress(tag, attribute) ? "address" : "attribute";
    const close = now === "address" ? -1 : text.indexOf(quote, end + 2);
    if (close === -1) {
      return {
        place: { ...NOWHERE, at: now, tag, attribute, quote },
        at: now === "address" ? end + 2 : text.length,
      };
    }
    from = close + 1;
    if (from === text.length) {
      return { place: { ...NOWHERE, at: "after-value", tag, attribute }, at: from };
    }
  }
}

const NOSCRIPT_END = /<\/noscript(?=[\t\n\f\r />])/gi;

/** Goes on in a noscript in one step, up to the last character of its closing tag: what is in it is read as HTML too. */
function insideNoscript(
  place: Place,
  text: string,
  at: number,
): { readonly place: Place; readonly at: number } {
  NOSCRIPT_END.lastIndex = at;
  const end = NOSCRIPT_END.test(text) ? NOSCRIPT_END.lastIndex : text.length;
  let { opened } = place;
  for (let open = text.indexOf("<", at); open !== -1 && open < end;) {
    opened++;
    open = text.indexOf("<", open + 1);
  }
  const most = place.tag.length + 3;
  const read = (place.read + lower(text.slice(Math.max(at, end - most), end))).slice(-most);
  return { place: { ...place, read, opened }, at: end };
}

const isSpaceCode = (code: number): boolean =>
  code === 32 || code === 10 || code === 9 || code === 13 || code === 12;
/** Letters, digits, "_", "-" and ":". */
const isInAttribute = (code: number): boolean =>
  isLetter(code) || (code >= 48 && code <= 58) || code === 45 || code === 95;

/** Where the next one is, or the end of the text. */
function nextOf(text: string, char: string, at: number): number {
  const next = text.indexOf(char, at);
  return next === -1 ? text.length : next;
}

function read(pattern: RegExp, text: string, at: number): string {
  pattern.lastIndex = at;
  return pattern.exec(text)?.[0] ?? "";
}

function jump(
  place: Place,
  text: string,
  to: string,
  at: number,
): { readonly place: Place; readonly at: number } {
  const next = to === "" ? -1 : text.indexOf(to, at);
  return next === -1 ? { place, at: text.length } : { place: step(place, to), at: next + 1 };
}

function step(now: Place, char: string): Place {
  switch (now.at) {
    case "text":
      return char === "<" ? { ...NOWHERE, at: "open" } : now;
    case "open":
      if (/[a-z]/i.test(char)) {
        return { ...NOWHERE, at: "tag-name", tag: lower(char) };
      }
      if (char === "/" || char === "!" || char === "?") {
        return { ...NOWHERE, at: "declaration", read: char };
      }
      return char === "<" ? now : NOWHERE;
    case "declaration":
      // "</" and a letter is a closing tag, "<!--" a comment; anything else goes on until ">".
      if (now.read === "/" && /[a-z]/i.test(char)) {
        return { ...NOWHERE, at: "tag-name", tag: `/${lower(char)}` };
      }
      if (now.read === "!-" && char === "-") {
        return { ...NOWHERE, at: "comment", read: "start" };
      }
      if (char === ">") {
        return NOWHERE;
      }
      if (CDATA.startsWith(now.read + char)) {
        return { ...now, read: now.read + char };
      }
      return { ...now, read: now.read === "!" && char === "-" ? "!-" : "…" };
    case "comment": {
      // Only its first two characters: "<!-->" and "<!--->" are whole comments, and "<!--!>" is not.
      if (char === ">") {
        return NOWHERE;
      }
      if (now.read === "start-") {
        return { ...now, read: `-${char}` };
      }
      return { ...now, read: char === "-" ? "start-" : char };
    }
    case "raw":
    case "plain": {
      const read = (now.read + lower(char)).slice(-now.tag.length - 3);
      // Behind "<!--", a script can hold a script tag, and then "</script>" does not end it.
      if (now.tag === "script" && read.endsWith("<!--")) {
        return { ...now, read, whole: true };
      }
      if (now.tag === "script" && now.whole && /<script[\t\n\f\r />]$/.test(read)) {
        return { ...NOWHERE, at: "lost" };
      }
      const end = `</${now.tag}`;
      if (read.slice(0, -1).endsWith(end) && (char === ">" || isSpaceOrSlash(char))) {
        return char === ">" ? NOWHERE : { ...NOWHERE, at: "tag", tag: `/${now.tag}` };
      }
      return {
        ...now,
        read,
        whole: now.whole || (now.at === "plain" && char === "<"),
        opened: now.opened + (char === "<" ? 1 : 0),
      };
    }
    case "tag-name":
      if (char === ">" || isSpaceOrSlash(char)) {
        return step({ ...now, at: "tag" }, char);
      }
      return { ...now, tag: now.tag + lower(char) };
    case "gap": {
      if (isSpace(char)) {
        return { ...now, read: " " };
      }
      // A name before the block can still be open, and a "=" would give it a value, also behind a space.
      const isFree = char === ">" || char === "/" || (now.read !== "" && char !== "=");
      return step({ ...now, at: isFree ? "tag" : "lost", read: "" }, char);
    }
    case "lost":
      return now;
    case "tag":
    case "after-value":
      if (char === ">") {
        return inside(now.tag);
      }
      return isSpaceOrSlash(char)
        ? { ...now, at: "tag" }
        : { ...now, at: "attribute-name", attribute: lower(char) };
    case "attribute-name":
      if (char === "=") {
        return { ...now, at: "before-value" };
      }
      if (char === ">" || char === "/") {
        return step({ ...now, at: "tag" }, char);
      }
      return isSpaceOrSlash(char)
        ? { ...now, at: "after-name" }
        : { ...now, attribute: now.attribute + lower(char) };
    case "after-name":
      if (char === "=") {
        return { ...now, at: "before-value" };
      }
      return isSpace(char) ? now : step({ ...now, at: "tag" }, char);
    case "before-value":
      if (isSpace(char)) {
        return now;
      }
      if (char === '"' || char === "'") {
        const holds = holdsAddress(now.tag, now.attribute);
        return { ...now, at: holds ? "address" : "attribute", quote: char, read: "", whole: false };
      }
      return char === ">" ? inside(now.tag) : { ...now, at: "bare-value" };
    case "bare-value":
      if (char === ">") {
        return inside(now.tag);
      }
      return isSpace(char) ? { ...now, at: "tag" } : now;
    case "attribute":
      return char === now.quote ? { ...now, at: "after-value", quote: "" } : now;
    case "address":
      if (char === now.quote) {
        return { ...NOWHERE, at: "after-value", tag: now.tag, attribute: now.attribute };
      }
      return now;
  }
}

/** What comes after the ">" of a tag. */
function inside(tag: string): Place {
  const place = AFTER.get(tag);
  return place === undefined || place === WATCHED ? NOWHERE : place;
}

const TAG_PARTS = new Set([
  "gap",
  "tag",
  "tag-name",
  "attribute-name",
  "after-name",
  "after-value",
]);

/** Behind a block that may add attributes, such as `<option{{if chosen}} selected{{/if}}>`. */
export function asGap(place: Place): Place {
  return TAG_PARTS.has(place.at) ? { ...NOWHERE, at: "gap", tag: place.tag } : place;
}

/**
 * The start of a closing tag, or of what changes how a script is read, that the text ends with. What comes next can
 * complete it.
 */
function unfinished({ read, tag }: Place): string {
  const start = read.lastIndexOf("<");
  const end = start === -1 ? "" : read.slice(start);
  return [`</${tag}`, "<!--", "<script"].some((one) => one.startsWith(end)) ? end : "";
}

/** Where two ways through a block come together, or undefined when they end in different places. */
export function join(one: Place, other: Place): Place | undefined {
  if (
    one.at === other.at &&
    one.tag === other.tag &&
    one.attribute === other.attribute &&
    one.quote === other.quote
  ) {
    if (one.at === "address") {
      const isSame = one.read === other.read && one.whole === other.whole;
      const isDecided = decidesPlace(one.read) && decidesPlace(other.read);
      return {
        ...one,
        // Different addresses: nothing more may be added to them.
        whole: isSame ? one.whole : one.whole || other.whole || !isDecided,
        filled: one.filled || other.filled,
        odd: Math.max(one.odd, other.odd),
      };
    }
    if (one.read === other.read && one.whole === other.whole && one.opened === other.opened) {
      return one;
    }
    if (one.at === "raw" || one.at === "plain") {
      const read = unfinished(one);
      if (read !== unfinished(other)) {
        return undefined;
      }
      return {
        ...one,
        read,
        whole: one.whole || other.whole,
        opened: Math.max(one.opened, other.opened),
      };
    }
  }
  const [left, right] = [asGap(one), asGap(other)];
  return left.at === "gap" && right.at === "gap" && left.tag === right.tag ? left : undefined;
}

/** Why no value may stand here, or undefined when one may. */
export function refusal(place: Place): string | undefined {
  switch (place.at) {
    case "text":
    case "address":
      return undefined;
    case "plain":
      // In SVG, a title holds HTML, so a tag in it could be a real one.
      return place.whole ? say`No name can come after "<" inside <${place.tag}>.` : undefined;
    case "attribute": {
      const name = place.attribute;
      if (
        // No name of HTML is so long, and it is looked at for each value.
        name.length > 100 ||
        REFUSED.includes(` ${name} `) ||
        name.startsWith("on") ||
        !/^[a-z][a-z0-9_-]*$/.test(name) ||
        ["meta", "param", "set"].includes(place.tag) ||
        place.tag.startsWith("animate")
      ) {
        return say`A value cannot be used in "${name}" of <${place.tag}>, because that is not safe.`;
      }
      return undefined;
    }
    case "raw":
      return say`Names cannot be used inside <${place.tag}>.`;
    case "lost":
      return "It is not certain where in the HTML this is, so no value can stand here.";
    case "comment":
    case "declaration":
      return "Names cannot be used inside a comment or a declaration.";
    case "before-value":
    case "bare-value":
      return say`Put quotes around the value of "${place.attribute}".`;
    case "open":
    case "tag-name":
    case "gap":
    case "tag":
    case "attribute-name":
    case "after-name":
    case "after-value":
      return "Inside a tag, a value can only stand between the quotes of an attribute.";
  }
}

/** Behind a value that stands at `place`. */
export function afterValue(place: Place, isWhole: boolean): Place {
  if (place.at === "plain") {
    return { ...place, read: "" };
  }
  if (place.at === "address" && !isWhole) {
    // The start was decided, or no value could have stood here. What follows does not change that.
    return { ...place, read: DECIDED, filled: true };
  }
  return isWhole ? { ...place, whole: true } : place;
}
