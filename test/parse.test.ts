import { describe, expect, test } from "bun:test";
import { parse } from "../src/parse.ts";
import type { Problem } from "../src/problem.ts";
import type { Node } from "../src/tree.ts";

/** Writes a tree in a short form that shows what was understood. */
function short(nodes: readonly Node[]): string {
  const one = (part: any): string =>
    part.type === "quoted"
      ? JSON.stringify(part.text)
      : part.type === "number"
        ? String(part.value)
        : part.path.join(".");
  return nodes
    .map((node): string => {
      switch (node.type) {
        case "text":
          return node.text;
        case "value": {
          const format = node.format ? ` as ${one(node.format)}` : "";
          return `<${one(node.first)}${format}${node.fallbacks.map((next) => ` or ${one(next)}`).join("")}>`;
        }
        case "if": {
          const branches = node.branches.map(({ when, body }) => {
            if (when === undefined) {
              return `?: ${short(body)}`;
            }
            const is = when.is ? ` is ${when.is.map(one).join(" or ")}` : "";
            return `${when.not ? "not " : ""}${one(when.name)}${is}: ${short(body)}`;
          });
          return `[${branches.join(" | ")}${node.otherwise ? ` | else: ${short(node.otherwise)}` : ""}]`;
        }
        case "each":
          return `(${one(node.item)} in ${one(node.list)}: ${short(node.body)}${node.otherwise ? ` | else: ${short(node.otherwise)}` : ""})`;
        default:
          throw new Error("unknown node");
      }
    })
    .join("");
}

function read(source: string, depth = 10): { tree: string; problems: Problem[] } {
  const problems: Problem[] = [];
  return { tree: short(parse(source, depth, problems)), problems };
}

describe("a template that is right", () => {
  test.each([
    ["Hello", "Hello"],
    ["{{first_name}}", "<first_name>"],
    ["{{ family.teacher.name }}", "<family.teacher.name>"],
    ['{{start as "long date" or other or "soon"}}', '<start as "long date" or other or "soon">'],
    ['{{"{{"}} and {{"}}"}}', '<"{{"> and <"}}">'],
    ["{{if a}}1{{else if not b.c}}2{{else}}3{{/if}}", "[a: 1 | not b.c: 2 | else: 3]"],
    ['{{if s is "x y"}}1{{/if}}', '[s is "x y": 1]'],
    ['{{if s is not "x"}}1{{/if}}', '[not s is "x": 1]'],
    ["{{if n is 1}}1{{else if n is -0.5}}2{{/if}}", "[n is 1: 1 | n is -0.5: 2]"],
    ["{{if n is not 20}}1{{/if}}", "[not n is 20: 1]"],
    ["{{each s in a.b}}{{s.n}}{{else}}none{{/each}}", "(s in a.b: <s.n> | else: none)"],
    ["{{notes}} {{iffy}}", "<notes> <iffy>"],
    ["a { b } c }} d", "a { b } c }} d"],
  ])("%s", (source, tree) => {
    expect(read(source)).toEqual({ tree, problems: [] });
  });

  test("a line with only block tags leaves nothing behind", () => {
    const source = "a\n  {{if x}}  \n  b\n{{else}}\r\nc\n{{/if}}\nd {{if y}}\ne{{/if}}\n";
    expect(read(source)).toEqual({ tree: "a\n[x:   b\n | else: c\n]d [y: \ne]\n", problems: [] });
  });

  test("lines with only block tags can follow each other", () => {
    const source =
      "{{if a}}\nq\n{{/if}}\n  {{each b in c}}\n- {{b}}\n{{/each}}\r\n\t{{if d}}\r{{/if}}\n\nz";
    expect(read(source)).toEqual({ tree: "[a: q\n](b in c: - <b>\n)[d: ]\nz", problems: [] });
  });

  test("a line with only block tags goes, whatever is around it", () => {
    let state = 7;
    const random = (below: number): number => {
      state = (state * 48_271) % 2_147_483_647;
      return state % below;
    };
    const pieces = [
      "{{if a}}",
      "{{/if}}",
      "{{else}}",
      "{{each b in c}}",
      "{{/each}}",
      "{{v}}",
      "x",
      " ",
      "\t",
    ];
    const ends = ["\n", "\n", "\n", "\r\n", "\r"];
    for (let turn = 0; turn < 20_000; turn++) {
      const parts = Array.from({ length: 1 + random(12) }, () =>
        random(2) === 0 ? ends[random(ends.length)]! : pieces[random(pieces.length)]!,
      );
      const source = parts.join("");
      // The same in the plainest way: line by line.
      const lines = source.split(/(?<=\n|\r(?!\n))/);
      const plain = lines.map((line) => {
        const tags =
          /^[ \t]*(?:\{\{(?:if a|\/if|else|each b in c|\/each)\}\}[ \t]*)+(?:\r\n|\r|\n)?$/.test(
            line,
          );
        return tags ? line.replaceAll(/[ \t\r\n]+(?![^{]*\}\})/g, "") : line;
      });
      const [one, other] = [read(source), read(plain.join("\0"))];
      expect([source, one.tree]).toEqual([source, other.tree.replaceAll("\0", "")]);
    }
  });

  test("several block tags on one line count as one", () => {
    const source = "{{each a in b}} {{if a}}\nx\n{{/if}} {{/each}}\ny";
    expect(read(source)).toEqual({ tree: "(a in b: [a: x\n])y", problems: [] });
  });

  test("a block inside a line keeps the spaces around it", () => {
    expect(read("a {{if x}} b {{/if}} c").tree).toBe("a [x:  b ] c");
    expect(read("{{v}} {{if x}}\nb{{/if}}").tree).toBe("<v> [x: \nb]");
  });
});

describe("a template with a mistake", () => {
  test.each([
    ["{{first_name", "This tag is never closed. Add }} after first_name."],
    ["{{first_name}", "A tag ends with two braces."],
    ["{{}}", "This tag is empty. Write a name in it, or remove it."],
    ['{{a or "x}}', 'This text has no closing ".'],
    ["{{a or “x”}}", 'Use straight quotes: ".'],
    ["{{first name}}", '"first name" is two words. A name is one word.'],
    ["{{a + b}}", "A tag cannot calculate. Use a name that has the result."],
    ["{{a ~ b}}", '"~" cannot be used in a tag.'],
    // What people write who know another template language, with one mistake for each tag that must change.
    ["{{#if a}}1{{else}}2{{/if}}", "Write {{if …}} or {{each … in …}}, without #."],
    ["{{#each a}}1{{else}}2{{/each}}", "Write {{if …}} or {{each … in …}}, without #."],
    ["{{^a}}", "Write {{if not …}}, without ^."],
    ["{{! note }}", "A template has no comments. Remove this tag."],
    ["{{{a}}}", "Write two braces, not three. HTML in a value is always escaped."],
    ["{{&a}}", "Write only the name. HTML in a value is always escaped."],
    ["{{> header}}", "A template cannot load another one."],
    ["{{> each}}", "A template cannot load another one."],
    ["{{if a}}1{{> else nothing }}2{{else}}3{{/if}}", "A template cannot load another one."],
    ["{{a | upper}}", 'Write a format as {{start_date as "long date"}}.'],
    ["{{a.format()}}", 'Write a format as {{start_date as "long date"}}.'],
    ['{{a || "x"}}', 'Write a fallback with "or", as in {{nickname or "there"}}.'],
    ['{{a ?? "x"}}', 'Write a fallback with "or", as in {{nickname or "there"}}.'],
    ['{{if a == "x"}}1{{else}}2{{/if}}', 'Write "is", as in {{if status is "paid"}}.'],
    ['{{if a != "x"}}1{{/if}}', 'Write "is not", as in {{if status is not "paid"}}.'],
    ["{{if !a}}1{{/if}}", 'Write "not", as in {{if not approved}}.'],
    ["{{if !!a}}1{{/if}}", "Write only the name, as in {{if approved}}."],
    ["{{if a || b}}1{{/if}}", 'A condition asks one thing. Use {{else if …}} in place of "||".'],
    [
      "{{if a}}1{{elseif b || c}}2{{/if}}",
      'A condition asks one thing. Use {{else if …}} in place of "||".',
    ],
    [
      '{{if a is "x" || "y"}}1{{/if}}',
      'Write "or" between texts, as in {{if status is "open" or "paid"}}. To ask about another name, use {{else if …}}.',
    ],
    ['{{unless or a || "x"}}', 'Write a fallback with "or", as in {{nickname or "there"}}.'],
    ['{{unless || "x"}}', 'Write a fallback with "or", as in {{nickname or "there"}}.'],
    [
      "{{if (a)}}1{{/if}}",
      'A condition has no parentheses. Write {{if approved}}, or {{if status is "paid"}}.',
    ],
    ["{{if a | b}}1{{/if}}", 'After the name comes nothing, or is "…", or is not "…".'],
    [
      "{{if a > b}}1{{else if c}}2{{/if}}",
      "A tag cannot compare sizes. Ask for a name that has the answer, such as {{if is_late}}.",
    ],
    ["{{if a && b}}1{{/if}}", "A condition asks one thing. Put one {{if …}} inside the other."],
    [
      "{{if a and b}}1{{/if}}",
      'A condition asks one thing. Put one {{if …}} inside the other in place of "and".',
    ],
    ["{{a[0]}}", "Write a list as {{each student in students}}."],
    ["{{a or 'x'}}", 'Use double quotes: ".'],
    ["{{first-name}}", "A name has only letters, digits and _."],
    ["{{if a}}1{{elseif b}}2{{/if}}", "Write {{else if b}}."],
    ["{{elseif a}}", "This {{else}} is not inside an {{if …}} or {{each …}}."],
    ["{{each a in b}}{{elseif c}}{{/each}}", "A list has only {{else}}, for when it is empty."],
    [
      "{{if a}}{{else}}{{elseif b}}{{/if}}",
      "This comes after the {{else}} of {{if a}}, which must be last.",
    ],
    ["{{a as long}}", 'After "as" comes a format in quotes, such as "long date".'],
    ['{{a or "b" as "c"}}', 'There is one "as", and it comes before "or".'],
    ["{{a or}}", 'After "or" comes a name, or text in quotes.'],
    ["{{is}}", '"is" is a word of the language and cannot stand here.'],
    ["{{if}}x{{/if}}", "Write a condition as {{if approved}} or {{if not approved}}."],
    ["{{if a or b}}x{{/if}}", 'A condition asks one thing. Use {{else if …}} in place of "or".'],
    ['{{if not a is "b"}}x{{/if}}', 'Write {{if a is not "b"}}.'],
    [
      "{{if a is b}}x{{/if}}",
      'Write a number, or text in quotes, after "is", such as {{if a is "paid"}}.',
    ],
    [
      '{{if a is "x" or b}}x{{/if}}',
      'After this "or" comes only another text or number, such as {{if a is "x" or "…"}}. To ask about another name, use {{else if …}}.',
    ],
    [
      '{{if a is "x" or a is "y"}}x{{/if}}',
      'After this "or" comes only another text or number, such as {{if a is "x" or "…"}}. To ask about another name, use {{else if …}}.',
    ],
    [
      "{{if a is 1 or}}x{{/if}}",
      'After this "or" comes only another text or number, such as {{if a is 1 or …}}. To ask about another name, use {{else if …}}.',
    ],
    [
      '{{if a is "x" and b}}x{{/if}}',
      'A condition asks one thing. Put one {{if …}} inside the other in place of "and".',
    ],
    [
      '{{if a is "x" "y"}}x{{/if}}',
      'After "x" comes nothing, or "or" with another text or number, such as {{if status is "open" or "paid"}}.',
    ],
    [
      "{{if a is 1 b}}x{{/if}}",
      'After 1 comes nothing, or "or" with another text or number, such as {{if status is "open" or "paid"}}.',
    ],
    ['{{if not a is "b" or "c"}}x{{/if}}', 'Write {{if a is not "b" or "c"}}.'],
    ["{{if not a is 1}}x{{/if}}", "Write {{if a is not 1}}."],
    [
      "{{if a > 1}}x{{/if}}",
      "A tag cannot compare sizes. Ask for a name that has the answer, such as {{if is_late}}.",
    ],
    ["{{a or 1}}", 'Write a number in quotes here: "1".'],
    ["{{1}}", 'Write a number in quotes here: "1".'],
    ["{{each students}}x{{/each}}", "Write a list as {{each student in students}}."],
    ["{{if approved}}x", "This {{if approved}} is never closed. Add {{/if}} where it should end."],
    ["x{{/if}}", 'This closes an "if", but none is open here.'],
    [
      "a\n{{each s in t}}x{{/if}}{{/each}}",
      'This closes an "if", but the open block is {{each s in t}} from line 2.',
    ],
    ["{{else}}", "This {{else}} is not inside an {{if …}} or {{each …}}."],
    [
      "{{if a}}{{else}}{{else}}{{/if}}",
      "This comes after the {{else}} of {{if a}}, which must be last.",
    ],
    ["{{each a in b}}{{else if c}}{{/each}}", "A list has only {{else}}, for when it is empty."],
    ["{{if a}}{{/a}}{{/if}}", "Only {{/if}} and {{/each}} can close something."],
  ])("%s", (source, message) => {
    expect(read(source).problems.map((one) => one.message)).toEqual([message]);
  });

  test.each([
    // A tag without its end is one mistake, and not also a block without its end.
    ["{{if a", "[?: ]", 1],
    ["{{#if a", "[?: ]", 1],
    ["{{if a\nx\n{{/if}}", "[?: x\n]", 1],
    ["{{#if a}}x", "[?: x]", 2],
    // It does not take the end of the next tag, or what is between them.
    ["{{if a} x {{/if}}{{b}}", "[?:  x ]<b>", 1],
    ["{{if a x {{/if}}{{b}}", "[?: ]<b>", 1],
    ['{{if a is "x {{/if}}{{b}}', "[?: ]<b>", 1],
    ["{{if a} x", "[?:  x]", 2],
    ["{{if a}}{{> b} x {{/if}}{{c}}", "[a: ]<c>", 1],
    // Its end is there, also when nothing or a new line comes after it.
    ['{{if a is "x}}', "[?: ]", 2],
    ['{{if a is "x}}y', "[?: y]", 2],
    ['{{if a is "x}}\ny\n{{/if}}', "[?: y\n]", 1],
    ['{{if a is "x', "[?: ]", 1],
    // These are names.
    ["{{for +}}hello", "hello", 1],
    ['{{for as "long date" +}}hello', "hello", 1],
    ["{{unless + or a}}hello", "hello", 1],
    // An end with a mistake also closes what was forgotten in its block.
    ["{{if a}}{{each b in c}}x{{/if +}}{{root}}", "[a: (b in c: x)]<root>", 1],
    ["{{if a}}x{{/each +}}y{{/if}}", "[a: xy]", 1],
    ["{{if a}}{{each b in c}}x{{/unless}}{{root}}", "[a: (b in c: x)]<root>", 1],
    ["{{if a}}{{each b in c}}{{each d in e}}x{{/if}}{{r}}", "[a: (b in c: (d in e: x))]<r>", 1],
    // What stands in a comment means nothing.
    ["{{if a}}1{{! else}}2{{else}}3{{/if}}", "[a: 12 | else: 3]", 1],
    ["{{! if a}}hello{{!-- /if --}}", "hello", 2],
    // What is in a branch stays in it.
    ["{{if a}}1{{elseif b}}2{{else}}3{{/if}}", "[a: 1 | ?: 2 | else: 3]", 1],
    ["{{if a}}1{{elseif b || c}}2{{else}}3{{/if}}", "[a: 1 | ?: 2 | else: 3]", 1],
    ["{{if a}}1{{elseif +}}2{{else}}3{{/if}}", "[a: 12 | else: 3]", 1],
    ["{{if a}}1{{else foo}}2{{else}}3{{/if}}", "[a: 1 | ?: 2 | else: 3]", 1],
    ["{{each a in b}}1{{else if c}}2{{/each}}", "(a in b: 1 | else: 2)", 1],
    ["{{if a}}1{{else +}}2{{/if}}", "[a: 1 | else: 2]", 1],
    ["{{if a}}1{{else if b > c}}2{{else}}3{{/if}}", "[a: 1 | ?: 2 | else: 3]", 1],
    ["{{each a in b}}1{{else +}}2{{/each}}", "(a in b: 1 | else: 2)", 1],
  ])("after a mistake, the rest is read as it is meant: %s", (source, tree, count) => {
    const all = read(source);
    expect([all.tree, all.problems.length]).toEqual([tree, count]);
  });

  test("a suggestion for a condition of another language keeps all of it", () => {
    const suggested = (source: string): string | undefined => read(source).problems[0]?.suggestion;
    expect(suggested("{{unless a}}{{/unless}}")).toBe("{{if not a}}");
    expect(suggested("{{unless not a}}{{/unless}}")).toBe("{{if a}}");
    expect(suggested('{{unless a.b is "x y"}}{{/unless}}')).toBe('{{if a.b is not "x y"}}');
    expect(suggested('{{unless a is not "x"}}{{/unless}}')).toBe('{{if a is "x"}}');
    expect(suggested("{{unless a is 2}}{{/unless}}")).toBe("{{if a is not 2}}");
    expect(suggested("{{unless a is 1 or 2}}{{/unless}}")).toBe("{{if a is not 1 or 2}}");
    expect(suggested('{{unless a is "x" or 2}}{{/unless}}')).toBeUndefined();
    expect(suggested('{{unless a is not "x" or "y"}}{{/unless}}')).toBe('{{if a is "x" or "y"}}');
    expect(suggested('{{unless a is "x" or}}{{/unless}}')).toBeUndefined();
    expect(suggested("{{unless a b c}}{{/unless}}")).toBeUndefined();
    expect(suggested("{{if a}}{{elseif not b.c}}{{/if}}")).toBe("{{else if not b.c}}");
    expect(suggested('{{if a}}{{elif b is "x"}}{{/if}}')).toBe('{{else if b is "x"}}');
  });

  test.each([
    ["{{a or ''}}", '{{a or ""}}'],
    ["{{a or 'x y'}}", '{{a or "x y"}}'],
    ["{{a or “x y”}}", '{{a or "x y"}}'],
    ["{{a or “Dear {name}”}}", '{{a or "Dear {name}"}}'],
    ["{{if a is 'x'}}{{/if}}", '{{if a is "x"}}{{/if}}'],
  ])("the suggestion for other quotes has both of them: %s", (source, repaired) => {
    const [{ start, length, suggestion } = { start: 0, length: 0 }] = read(source).problems;
    expect(source.slice(0, start) + suggestion + source.slice(start + length)).toBe(repaired);
    expect(read(repaired).problems).toEqual([]);
  });

  test.each(["{{a's}}", "{{a or 'x}}", "{{a or 'say \"x\"'}}", "{{a or “x}}"])(
    "quotes that cannot be repaired get no suggestion: %s",
    (source) => {
      const { problems } = read(source);
      expect(problems).toHaveLength(1);
      expect(problems[0]?.suggestion).toBeUndefined();
    },
  );

  test("blocks of other languages are two mistakes, one for each end", () => {
    const messages = (source: string): string[] => read(source).problems.map((one) => one.message);
    expect(messages("{{unless a}}1{{else}}2{{/unless}}")).toEqual([
      "Write {{if not a}}.",
      "Write {{/if}}.",
    ]);
    for (const open of ["{{for a in b}}", "{{foreach b}}"]) {
      const close = open.startsWith("{{foreach") ? "{{/foreach}}" : "{{/for}}";
      expect(messages(`${open}{{a}}${close}`)).toEqual([
        "Write a list as {{each student in students}}.",
        "Write {{/each}}.",
      ]);
    }
    // All of these can be names.
    expect(messages("{{for}} {{unless}} {{elseif}}{{if for}}{{/if}}")).toEqual([]);
  });

  test("all mistakes are reported, each with its place", () => {
    const { problems } = read("Hi\n  {{first name}}\n{{if a}}{{b +}}");
    expect(
      problems.map(({ start, line, column, length }) => [start, line, column, length]),
    ).toEqual([
      [32, 3, 13, 1],
      [7, 2, 5, 10],
      [20, 3, 1, 8],
    ]);
    expect(problems[1]?.suggestion).toBe("first_name");
  });

  test("a forgotten inner end closes both blocks", () => {
    const { problems } = read("{{if a}}{{each b in c}}x{{/if}}y");
    expect(problems).toHaveLength(1);
  });

  test("blocks inside each other are limited, and many do not break the parser", () => {
    expect(read("{{if a}}{{if a}}{{/if}}{{/if}}", 1).problems.map((one) => one.code)).toEqual([
      "too-much",
    ]);
    const deep = "{{if a}}".repeat(5000) + "{{/if}}".repeat(5000);
    const problems: Problem[] = [];
    parse(deep, 10, problems);
    expect(problems).toHaveLength(1);
  });

  test("a text without its closing quote is marked up to the next tag", () => {
    const [problem] = read('{{if a is "x {{/if}}').problems;
    expect([problem?.start, problem?.length]).toEqual([10, 3]);
  });

  test("a long condition with many wrong signs is read in one pass", () => {
    const start = performance.now();
    expect(read(`{{if a${" || b".repeat(100_000)}}}{{/if}}`).problems).toHaveLength(1);
    // Reading all words again for each sign would take about 10 seconds.
    expect(performance.now() - start).toBeLessThan(2000);
  });

  test("reading stops after 100 mistakes", () => {
    expect(read("{{a b}}".repeat(14_000)).problems).toHaveLength(100);
  });
});
