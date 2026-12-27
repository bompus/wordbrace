import { encodePart, isPlainPart } from "./address.ts";
import type { Access, Step } from "./check.ts";
import { escapeInJs } from "./escape.ts";
import type { Shape } from "./names.ts";
import type { Parts } from "./parts.ts";
import { weightOf } from "./values.ts";

type StepOf<T extends Step["type"]> = Extract<Step, { readonly type: T }>;

/**
 * Writes the function for one template as JavaScript. It does the ordinary work and leaves with `return;` as soon
 * as a value is missing or wrong or a limit is reached; then the ordinary renderer does all of it. So the function
 * must count and check like `render.ts`, but it never has to say what is wrong.
 *
 * Text from the template gets into the code only through `JSON.stringify`.
 */
export function writeFast({ steps, setup }: Parts): string {
  return writeAtOnce(steps, setup) ?? new Writer(setup).write(steps);
}

/**
 * A title or a link, with only fixed text and texts that must be there: the result is joined in one step. Each value is
 * counted as it is written before the next one is read. Gives `undefined` for any other template.
 */
function writeAtOnce(steps: readonly Step[], setup: Parts["setup"]): string | undefined {
  const { output, maxOutput, maxSteps } = setup;
  const names: string[] = [];
  /** Fixed texts as JSON, and the names of written values. */
  const pieces: string[] = [];
  const isEscaped: boolean[] = [];
  let fixed = 0;
  for (const step of steps) {
    if (step.type === "text") {
      fixed += step.text.length;
      pieces.push(JSON.stringify(step.text));
      continue;
    }
    // Behind a single "/", another one would start the name of a host.
    if (step.type === "slash" && fixed + names.length > 1) {
      continue;
    }
    if (step.type !== "value" || step.parts.length > 1 || step.format !== undefined) {
      return undefined;
    }
    const [part] = step.parts;
    if (typeof part !== "object" || part.shape.kind !== "text" || part.path.length > 1) {
      return undefined;
    }
    if (step.writing === "address-whole") {
      return undefined;
    }
    const index = names.length;
    names.push(JSON.stringify(part.path[0]));
    isEscaped.push(step.writing === "html");
    pieces.push(output === "url" || step.writing === "html" ? `w${index}` : `v${index}`);
  }
  const room = maxOutput - fixed;
  if (names.length === 0 || names.length > maxSteps || setup.missing !== "report" || room < 0) {
    return undefined;
  }
  const read = names.flatMap((name, index) => {
    const [value, written] = [`v${index}`, `w${index}`];
    const first = `const ${value} = Object.hasOwn(s0, ${name}) ? s0[${name}] : undefined;`;
    const isNoText = `typeof ${value} !== 'string' || ${value} === ''`;
    if (output !== "url" && !isEscaped[index]) {
      return [first, `if (${isNoText} || (n += ${value}.length) > ${room}) return;`];
    }
    return [
      first,
      // Asked before it is escaped, which can make it six times as long.
      `if (${isNoText} || n + ${value}.length > ${room}) return;`,
      ...(output === "url"
        ? [
            `let ${written} = ${value};`,
            `if (!t.plain(${value})) { ${written} = t.part(${value}); isPlain = false; }`,
          ]
        : [`const ${written} = t.html(${value});`]),
      `if ((n += ${written}.length) > ${room}) return;`,
    ];
  });
  const all = `\`${pieces.map((one) => `\${${one}}`).join("")}\``;
  const end = {
    url: [`const o = ${all};`, "return isPlain || t.stays(o) ? o : undefined;"],
    line: [`return ${all}${IN_A_LINE};`],
    text: [`return ${all};`],
    html: [`return ${all};`],
  }[output];
  const start = output === "url" ? "let n = 0, isPlain = true;" : "let n = 0;";
  return ["(s0, t) => {", leaveUnlessObject("s0"), start, ...read, ...end, "}"].join("\n");
}

const IN_A_LINE = ".replace(/\\r\\n|[\\p{Cc}\\u2028\\u2029]/gu, ' ')";

class Writer {
  private readonly setup: Parts["setup"];
  /** Kinds and lists of texts that the function needs while running, each once. */
  private readonly constants: string[] = [];
  private lines: string[] = [];
  /** Fixed text and values that are added to the result together. */
  private pending: string[] = [];
  private variables = 0;
  /** A list in one tag has its own way to count and to leave items out, so the ordinary renderer writes it. */
  private hasListValue = false;
  /** Whether the next step stands in an address. Then `h` has the text before it. All ways through a block agree. */
  private isInAddress = false;

  constructor(setup: Parts["setup"]) {
    this.setup = setup;
  }

  write(steps: readonly Step[]): string {
    const { output } = this.setup;
    this.all(steps);
    this.flush();
    if (this.hasListValue) {
      return "() => undefined";
    }
    if (output === "url" || this.isInAddress) {
      this.lines.push("if (hasPart && loose && !t.stays(o)) return;");
    }
    // Only a check of a link leaves something behind.
    const hasLinks = this.constants.some((one) => one.includes('"kind":"link"'));
    return [
      "(s0, t) => {",
      ...(hasLinks ? ["try {"] : []),
      ...this.constants.map((one, index) => `const k${index} = ${one};`),
      leaveUnlessObject("s0"),
      "let o = '', h = '', n = 0, hasPart = false, loose = false;",
      ...this.lines,
      `return ${output === "line" ? `o${IN_A_LINE}` : this.isInAddress ? "h + o" : "o"};`,
      ...(hasLinks ? ["} finally { t.forget(); }"] : []),
      "}",
    ].join("\n");
  }

  private shape(shape: Shape): string {
    return this.constant(plainShape(shape));
  }

  private constant(value: unknown): string {
    const text = JSON.stringify(value);
    const known = this.constants.indexOf(text);
    return `k${known === -1 ? this.constants.push(text) - 1 : known}`;
  }

  /** All that is counted here would run, so a count over the limit is one for the ordinary renderer too. */
  private leaveAtLimit(): string {
    return `if (n > ${this.setup.maxSteps}) return;`;
  }

  private flush(): void {
    if (this.pending.length > 0) {
      this.lines.push(
        // In one step: "+" would make a text for each of them.
        `o = \`\${o}${this.pending.map((one) => `\${${one}}`).join("")}\`;`,
        `if (${this.length()} > ${this.setup.maxOutput}) return;`,
      );
      this.pending = [];
    }
  }

  /** The length of all text so far. */
  private length(): string {
    return this.isInAddress ? "h.length + o.length" : "o.length";
  }

  private say(...lines: readonly string[]): void {
    this.flush();
    this.lines.push(...lines);
  }

  private all(steps: readonly Step[]): void {
    // Every value and every list is a step whenever this part runs. Conditions are counted when they are asked.
    const always = steps.filter((step) => step.type === "value" || step.type === "each").length;
    if (always > 0) {
      this.say(`n += ${always};`, this.leaveAtLimit());
    }
    for (const step of steps) {
      switch (step.type) {
        case "text":
          this.pending.push(JSON.stringify(step.text));
          break;
        case "value":
          this.value(step);
          break;
        case "if":
          this.choose(step);
          break;
        case "each":
          this.repeat(step);
          break;
        case "address-start":
          this.say("h = o;", "o = '';", "hasPart = loose = false;");
          this.isInAddress = true;
          break;
        case "slash":
          this.say("if (o === '/') hasPart = loose = true;");
          break;
        case "loose":
          this.say("loose = true;");
          break;
        case "address-end":
          this.say("if (hasPart && loose && !t.stays(o)) return;", "o = h + o;", "h = '';");
          this.isInAddress = false;
          break;
      }
    }
  }

  /**
   * The values and the items of a list were looked at before: they are objects. So the first name is read here, which an
   * engine does much faster than in a helper that reads all names.
   */
  private read({ slot, path, counted }: Access): string {
    const from = `s${slot}`;
    if (counted !== undefined) {
      return `t.count(${from}, ${JSON.stringify(path)}, ${counted.optional})`;
    }
    const [first, ...others] = path;
    if (first === undefined) {
      return from;
    }
    const name = JSON.stringify(first);
    const own = `(Object.hasOwn(${from}, ${name}) ? ${from}[${name}] : undefined)`;
    return others.reduce((group, one) => `t.get(${group}, ${JSON.stringify(one)})`, own);
  }

  private variable(value: string): string {
    const name = `v${this.variables++}`;
    this.say(`const ${name} = ${value};`);
    return name;
  }

  private value(step: StepOf<"value">): void {
    const { writing, parts } = step;
    if (writing === "address-part") {
      this.say("hasPart = true;");
    }
    const [first] = parts;
    this.hasListValue ||= parts.some(
      (part) => typeof part !== "string" && part.shape.kind === "list",
    );
    const isText = first !== undefined && typeof first !== "string" && first.shape.kind === "text";
    if (parts.length === 1 && first !== undefined && isText && step.format === undefined) {
      // The most common tag, without a helper.
      const value = this.variable(this.read(first));
      this.say(
        `if (typeof ${value} !== 'string' || ${value} === '') ${this.whenMissing(step, value)}`,
        `else if (${this.isTooLong(value)}) return;`,
      );
      const isLeft = this.setup.missing === "empty" && writing !== "address-part";
      this.pending.push(
        isLeft ? `(${value} ? ${this.wrap(value, step)} : '')` : this.wrap(value, step),
      );
      return;
    }
    if (
      parts.length === 1 &&
      typeof first === "object" &&
      first.shape.kind === "number" &&
      step.format === undefined &&
      writing !== "address-part" &&
      this.setup.missing === "report"
    ) {
      // A number has nothing to escape.
      const value = this.variable(this.read(first));
      this.say(`if (typeof ${value} !== 'number' || !Number.isFinite(${value})) return;`);
      this.pending.push(value);
      return;
    }
    const result = `v${this.variables++}`;
    this.say(`let ${result} = null;`);
    for (const [index, part] of parts.entries()) {
      this.say(index === 0 ? "{" : `if (${result} === null) {`);
      if (index > 0) {
        this.say("n++;", this.leaveAtLimit());
      }
      if (typeof part === "string") {
        if (writing === "address-part" && !isPlainPart(part)) {
          this.say("loose = true;");
        }
        this.say(`${result} = ${JSON.stringify(this.written(part, step))};`);
      } else {
        const format = index === 0 && step.format !== undefined ? step.format : undefined;
        const rest = format === undefined ? "" : `, ${JSON.stringify(format)}`;
        const wrapped = this.wrap("text", step, part.shape);
        const hasBreaks = format === "lines" && writing === "html";
        const asked = `t.text(${this.shape(part.shape)}, value${rest})`;
        this.say(
          `const value = ${this.read(part)};`,
          part.shape.kind === "text" && format === undefined
            ? `const text = typeof value === 'string' ? value || null : ${asked};`
            : `const text = ${asked};`,
          `if (text === undefined || (text !== null && ${this.isTooLong("text")})) return;`,
          `if (text !== null) ${result} = ${hasBreaks ? `t.lines(${wrapped})` : wrapped};`,
        );
      }
      this.say("}");
    }
    if (typeof parts.at(-1) !== "string") {
      const isLeft = this.setup.missing === "empty" && writing !== "address-part";
      this.say(`if (${result} === null) ${isLeft ? `${result} = '';` : "return;"}`);
    }
    this.pending.push(result);
    if (writing === "address-whole") {
      // Bun writes a long link and the text behind it faster in two steps.
      this.flush();
    }
  }

  /** What to do with a text that is not there, or is no text. */
  private whenMissing(step: StepOf<"value">, value: string): string {
    return this.setup.missing === "empty" && step.writing !== "address-part"
      ? `{ if (${value} !== undefined && ${value} !== null && ${value} !== '') return; }`
      : "return;";
  }

  /** Asked before a text is escaped, which can make it six times as long. */
  private isTooLong(text: string): string {
    return `${this.length()} + ${text}.length > ${this.setup.maxOutput}`;
  }

  /** A fixed text as it stands in the result. It is known now, so nothing is left to do while running. */
  private written(text: string, { writing }: StepOf<"value">): string {
    const plain = writing === "address-part" ? encodePart(text) : text;
    const isHtml = writing !== "text" && this.setup.output === "html";
    return isHtml ? escapeInJs(plain) : plain;
  }

  private wrap(text: string, { writing }: StepOf<"value">, shape?: Shape): string {
    const isHtml = this.setup.output === "html";
    switch (writing) {
      case "text":
        return text;
      case "html":
        return shape?.kind === "html" ? text : `t.html(${text})`;
      case "address-whole":
        return isHtml ? `t.html(${text})` : text;
      case "address-part":
        return `(t.plain(${text}) ? ${text} : (loose = true, ${isHtml ? `t.html(t.part(${text}))` : `t.part(${text})`}))`;
    }
  }

  private choose(step: StepOf<"if">): void {
    // One block that is left after the first branch that runs, so that many branches stay side by side.
    const end = `b${this.variables++}`;
    const { isInAddress } = this;
    this.say(`${end}: {`);
    for (const { access, not, is, body } of step.branches) {
      this.say(`n += ${weightOf(is)};`, this.leaveAtLimit());
      const value = this.variable(this.read(access));
      const compared = typeof is === "object" ? this.constant(is) : JSON.stringify(is);
      const rest = is === undefined ? "" : `, ${compared}`;
      const asked = `t.yes(${this.shape(access.shape)}, ${value}${rest})`;
      const isMet = this.variable(
        access.shape.kind === "yes-no"
          ? `typeof ${value} === 'boolean' ? ${value} : ${asked}`
          : asked,
      );
      this.say(`if (${isMet} === undefined) return;`, `if (${not ? "!" : ""}${isMet}) {`);
      this.isInAddress = isInAddress;
      this.all(body);
      this.say(`break ${end};`, "}");
    }
    this.isInAddress = isInAddress;
    this.all(step.otherwise);
    this.say("}");
  }

  private repeat(step: StepOf<"each">): void {
    const { access, slot } = step;
    const list = this.variable(this.read(access));
    const { shape } = access;
    const mayBeMissing = shape.optional || this.setup.missing === "empty";
    const leave = mayBeMissing
      ? `${list} !== undefined && ${list} !== null && ${list} !== ''`
      : "true";
    this.say(
      `if (!Array.isArray(${list}) && ${leave}) return;`,
      `if (Array.isArray(${list}) && ${list}.length > 0) {`,
      `for (let i${slot} = 0; i${slot} < ${list}.length; i${slot}++) {`,
      "n++;",
      this.leaveAtLimit(),
      `const s${slot} = ${list}[i${slot}];`,
    );
    if (shape.kind === "list" && shape.item.kind === "group") {
      this.say(leaveUnlessObject(`s${slot}`));
    } else if (shape.kind === "list") {
      this.say(`if (t.wrong(${this.shape(shape.item)}, s${slot})) return;`);
    }
    this.all(step.body);
    this.say("}", "} else {");
    this.all(step.otherwise);
    this.say("}");
  }
}

const leaveUnlessObject = (value: string): string =>
  `if (typeof ${value} !== 'object' || ${value} === null || Array.isArray(${value})) return;`;

/** A kind without the names in a group, which nobody asks for while rendering. */
export function plainShape(shape: Shape): Shape {
  switch (shape.kind) {
    case "group":
      return { kind: "group", names: new Map(), name: shape.name, optional: shape.optional };
    case "list":
      return { ...shape, item: plainShape(shape.item) };
    case "text":
    case "number":
    case "yes-no":
    case "date":
    case "link":
    case "html":
    case "choice":
      return shape;
  }
}
