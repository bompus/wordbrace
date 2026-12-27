import { describe, expect, test } from "bun:test";
import type { Output, Rules, Step } from "../src/check.ts";
import { check } from "../src/check.ts";
import type { Names } from "../src/names.ts";
import { readNames } from "../src/names.ts";

const names: Names = {
  first_name: "text",
  nickname: { kind: "text", optional: true },
  approved: "yes-no",
  start_date: "date",
  grade: "number",
  status: { kind: "choice", of: ["open", "paid"] },
  site: "link",
  body: "html",
  papers: { list: "text" },
  family: { teacher: { name: "text" }, doctor: { group: { name: "text" }, optional: true } },
  students: {
    list: {
      name: "text",
      nick: { kind: "text", optional: true },
      papers: { list: "text" },
      born: "date",
      teacher: { group: { name: "text" }, optional: true },
    },
  },
};

const rules = (output: Output, more: Partial<Rules> = {}): Rules => ({
  names: readNames(names),
  output,
  missing: "report",
  formats: () =>
    new Map([
      ["long date", { for: "date", write: String }],
      ["list", { for: "list", write: String }],
      ["loud", { for: "text", write: String }],
      ["lines", { for: "text", write: String }],
    ]),
  maxSource: 100_000,
  maxDepth: 10,
  ...more,
});

const mistakes = (source: string, output: Output = "text"): string[] =>
  check(source, rules(output)).mistakes.map((one) => one.message);

describe("names", () => {
  test.each([
    ["{{frist_name}}", 'There is no "frist_name". Did you mean "first_name"?'],
    ["{{xyz}}", 'There is no "xyz".'],
    ["{{constructor}}", 'There is no "constructor".'],
    ["{{family.__proto__}}", '"family" has no "__proto__".'],
    [
      "{{family.teacher.nmae}}",
      '"family.teacher" has no "nmae". Did you mean "family.teacher.name"?',
    ],
    ["{{first_name.x}}", '"first_name" is text, and has no "x".'],
    [
      "{{each student in students}}{{student.nmae}}{{/each}}",
      '"student" has no "nmae". Did you mean "student.name"?',
    ],
    [
      "{{each student in students}}{{name}}{{/each}}",
      'There is no "name" here. Did you mean "student.name"?',
    ],
    [
      "{{each student in students}}{{/each}}{{student.name}}",
      '"student" only exists between {{each student in students}} and its {{/each}}.',
    ],
    [
      "{{each student in students}}{{else}}{{student.name}}{{/each}}",
      '"student" only exists between {{each student in students}} and its {{/each}}.',
    ],
    [
      "{{each grade in papers}}{{/each}}",
      '"grade" is a name already. Give the items of this list another name.',
    ],
    ["{{each x in first_name}}{{x}}{{/each}}", '"first_name" is text, not a list.'],
  ])("%s", (source, message) => {
    expect(mistakes(source)).toEqual([message]);
  });
});

describe("kinds", () => {
  test.each([
    ["{{students}}", '"students" is a list. Use {{each student in students}} … {{/each}}.'],
    [
      "{{approved}}",
      '"approved" is yes or no and cannot be printed. Use {{if approved}} … {{/if}}.',
    ],
    [
      "{{family.teacher}}",
      '"family.teacher" is a group of names. Write one of them, such as {{family.teacher.name}}.',
    ],
    [
      "{{body}}",
      '"body" is finished HTML and can only stand between tags, in a template for HTML.',
    ],
    ['{{first_name as "long date"}}', '"long date" is for dates, and "first_name" is text.'],
    ['{{start_date as "longdate"}}', 'There is no format "longdate". Did you mean "long date"?'],
    [
      '{{students as "list"}}',
      '"list" is for lists of text or numbers, and "students" is a list of groups.',
    ],
    [
      '{{if status is "payed"}}x{{/if}}',
      '"status" is never "payed". It can be "open" or "paid". Did you mean "paid"?',
    ],
    [
      '{{if grade is "3"}}x{{/if}}',
      '"grade" is a number. Write one without quotes, such as {{if grade is 1}}.',
    ],
    ["{{if first_name is 3}}x{{/if}}", '"first_name" is text. Write "3", in quotes.'],
    [
      "{{if approved is 1}}x{{/if}}",
      '"is" compares text and numbers, and "approved" is yes or no.',
    ],
  ])("%s", (source, message) => {
    expect(mistakes(source)).toEqual([message]);
  });

  test.each([
    ['{{students.nmae as "list"}}', '"students" has no "nmae". Did you mean "students.name"?'],
    [
      '{{students.born as "list"}}',
      '"list" is for lists of text or numbers, and "students.born" is a list of dates.',
    ],
    [
      '{{students.teacher as "list"}}',
      '"list" is for lists of text or numbers, and "students.teacher" is a list of groups.',
    ],
    [
      '{{students.papers as "list"}}',
      '"list" is for lists of text or numbers, and "students.papers" is a list of lists.',
    ],
    ['{{students.name as "loud"}}', '"loud" is for text, and "students.name" is a list.'],
    ['{{papers.name as "list"}}', '"papers" is a list. Use {{each paper in papers}} … {{/each}}.'],
    [
      '{{students.papers.x as "list"}}',
      '"students.papers" is a list in the list "students". Use {{each student in students}} … {{/each}} around it.',
    ],
    ["{{students.name}}", '"students" is a list. Use {{each student in students}} … {{/each}}.'],
    [
      "{{if students.name}}{{/if}}",
      '"students" is a list. Use {{each student in students}} … {{/each}}.',
    ],
    [
      '{{first_name as "loud" or students.name}}',
      '"students" is a list. Use {{each student in students}} … {{/each}}.',
    ],
  ])("one name of each item: %s", (source, message) => {
    expect(mistakes(source)[0]).toBe(message);
  });

  test.each([
    ['{{students.nick as "list"}}', 1],
    ['{{students.teacher.name as "list"}}', 1],
    ['{{students.nick as "list" or nickname}}', 1],
    // That there are students does not say that one of them has the name.
    ['{{if students}}{{students.nick as "list"}}{{/if}}', 1],
    ['{{students.nick as "list" or "nobody"}}', 0],
    ['{{students.name as "list"}}', 0],
  ])("warns when no item may have the name: %s", (source, count) => {
    expect(check(source, rules("text")).warnings).toHaveLength(count);
  });

  test.each([
    [
      "{{students.length}}",
      '"students" is a list, and has no "length". Did you mean "students.count"?',
    ],
    ["{{papers.size}}", '"papers" is a list, and has no "size". Did you mean "papers.count"?'],
    ["{{students.count.x}}", '"students" is a list. Use {{each student in students}} … {{/each}}.'],
    [
      '{{students.count as "list"}}',
      '"list" is for lists of text or numbers, and "students.count" is a number.',
    ],
    [
      '{{if papers.count is "1"}}{{/if}}',
      '"papers.count" is a number. Write one without quotes, such as {{if papers.count is 1}}.',
    ],
    ["{{each x in papers.count}}{{/each}}", '"papers.count" is a number, not a list.'],
    ["{{first_name.count}}", '"first_name" is text, and has no "count".'],
    [
      "{{if students.count}}{{/if}}",
      '"students.count" is always a number, and 0 is one too. Write {{if students}}, or compare it with "is".',
    ],
    [
      "{{if not papers.count}}{{/if}}",
      '"papers.count" is always a number, and 0 is one too. Write {{if not papers}}, or compare it with "is".',
    ],
  ])("the number of items: %s", (source, message) => {
    expect(mistakes(source)).toEqual([message]);
  });

  test("each text of a condition is looked at", () => {
    expect(mistakes('{{if status is "payed" or "open" or "opne" or 3}}{{/if}}')).toEqual([
      '"status" is never "payed". It can be "open" or "paid". Did you mean "paid"?',
      '"status" is never "opne". It can be "open" or "paid". Did you mean "open"?',
      '"status" is a choice. Write "3", in quotes.',
    ]);
    expect(mistakes('{{if grade is 1 or "2"}}{{/if}}')).toEqual([
      '"grade" is a number. Write one without quotes, such as {{if grade is 1}}.',
    ]);
    expect(mistakes(`{{if grade is 1 or -${"9".repeat(309)}}}{{/if}}`)).toEqual([
      "This number is too large.",
    ]);
    expect(mistakes('{{if approved is "a" or "b"}}{{/if}}')).toEqual([
      '"is" compares text and numbers, and "approved" is yes or no.',
    ]);
    expect(mistakes('{{if first_name is not "a" or "b"}}{{/if}}')).toEqual([]);
  });

  test("the number of items uses the list", () => {
    const source =
      "{{students.count}}{{each student in students}}{{student.papers.count}}{{/each}}";
    expect(check(source, rules("text")).uses).toEqual(["students", "students.papers"]);
  });

  test.each([
    "{{if papers.length}}{{/if}}",
    "{{each x in papers.length}}{{/each}}",
    '{{papers.length as "list"}}',
  ])("nothing is suggested that is a mistake too: %s", (source) => {
    const [mistake] = check(source, rules("text")).mistakes;
    expect(mistake?.message).toStartWith('"papers" is a list. Use');
    expect(mistake?.suggestion).toBeUndefined();
  });

  test("a name of the items comes before the number of items", () => {
    const own = readNames({ bags: { list: { count: "number", size: "text" } } });
    const say = (source: string): string[] =>
      check(source, rules("text", { names: own })).mistakes.map((one) => one.message);
    expect(say('{{bags.count as "list"}}{{bags.size as "list"}}')).toEqual([]);
    for (const source of ["{{bags.count}}", "{{bags.length}}"]) {
      expect(say(source)).toEqual(['"bags" is a list. Use {{each bag in bags}} … {{/each}}.']);
    }
  });

  test("the number of items can be missing only with a group around the list", () => {
    const optional = readNames({
      guests: { list: "text", optional: true },
      school: {
        group: {
          name: "text",
          pupils: { list: "text" },
          classes: { list: "text", optional: true },
        },
        optional: true,
      },
    });
    const warned = (source: string): number =>
      check(source, rules("text", { names: optional })).warnings.length;
    expect(warned("{{guests.count}}")).toBe(0);
    expect(warned("{{school.classes.count}}")).toBe(1);
    expect(warned("{{if school}}{{school.classes.count}}{{/if}}")).toBe(0);
    // With 0 items, the list can be missing, but not what is around it. With others, it is there.
    expect(warned('{{if guests.count is 0}}{{guests as "list"}}{{/if}}')).toBe(1);
    expect(warned('{{if guests.count is 2 or 0}}{{guests as "list"}}{{/if}}')).toBe(1);
    expect(warned('{{if guests.count is 1}}{{guests as "list"}}{{/if}}')).toBe(0);
    expect(warned('{{if guests.count is not 1 or 0}}{{guests as "list"}}{{/if}}')).toBe(0);
    expect(warned('{{if guests.count is not 0}}{{guests as "list"}}{{/if}}')).toBe(0);
    expect(warned('{{if guests.count is not 1}}{{guests as "list"}}{{/if}}')).toBe(1);
    expect(warned('{{if guests.count is 0}}{{else}}{{guests as "list"}}{{/if}}')).toBe(0);
    expect(warned("{{if school.classes.count is 0}}{{school.name}}{{/if}}")).toBe(0);
    expect(warned("{{if school.classes.count is not 0}}{{school.name}}{{/if}}")).toBe(1);
    expect(warned("{{if school.classes.count is 0}}{{else}}{{school.name}}{{/if}}")).toBe(1);
    expect(warned("{{if school.pupils.count is 0}}{{school.pupils.count}}{{/if}}")).toBe(0);
  });

  test("a name of an item that can be missing can be missing", () => {
    const own = readNames({
      rooms: {
        list: {
          group: { name: "text", nick: { kind: "text", optional: true }, seats: { list: "text" } },
          optional: true,
        },
      },
      guests: { list: { kind: "text", optional: true } },
    });
    const warned = (body: string, list = "rooms"): string[] =>
      check(`{{each x in ${list}}}${body}{{/each}}`, rules("text", { names: own })).warnings.map(
        (one) => one.message,
      );
    expect(warned("{{x.name}}")).toEqual([
      '"x.name" can be missing. Add a fallback, such as {{x.name or "…"}}.',
    ]);
    expect(warned("{{x.seats.count}}")).toHaveLength(1);
    expect(warned("{{if not x}}{{x.name}}{{/if}}")).toHaveLength(1);
    expect(warned("{{x}}", "guests")).toHaveLength(1);
    // A name that is there says that its item is, but not that the others are.
    expect(warned("{{if x.nick}}{{x.name}}{{/if}}")).toEqual([]);
    expect(warned("{{if x.name}}{{x.nick}}{{/if}}")).toHaveLength(1);
    expect(warned("{{if x}}{{x.name}}{{x.seats.count}}{{/if}}")).toEqual([]);
    expect(warned("{{if not x}}{{else}}{{x.name}}{{/if}}")).toEqual([]);
    expect(warned("{{if x.seats.count is 0}}{{x.name}}{{/if}}")).toEqual([]);
    expect(warned('{{x.name or "-"}}')).toEqual([]);
    expect(warned("{{if x}}{{x}}{{/if}}", "guests")).toEqual([]);
  });

  test("one name of each item uses the list and the name", () => {
    expect(check('{{students.teacher.name as "list"}}', rules("text")).uses).toEqual([
      "students",
      "students.teacher.name",
    ]);
  });

  const between = '"lines" writes <br> for each line break, and that can only stand between tags.';
  const drawing =
    '"lines" writes <br> for each line break, and that cannot stand after an <svg> or <math>.';
  test.each([
    ['<p title="{{first_name as "lines"}}">', between],
    ['<title>{{first_name as "lines"}}</title>', between],
    ['<a href="/{{first_name as "lines"}}">x</a>', between],
    ['<svg><text>{{first_name as "lines"}}</text></svg>', drawing],
    ['{{each p in papers}}{{p as "lines"}}<math>{{/each}}', drawing],
  ])("line breaks in HTML: %s", (source, message) => {
    expect(mistakes(source, "html")).toEqual([message]);
  });

  test("line breaks are for text", () => {
    expect(mistakes('{{grade as "lines"}}')).toEqual([
      '"lines" is for text, and "grade" is a number.',
    ]);
    expect(mistakes('<p>{{first_name as "lines"}}</p><svg></svg>', "html")).toEqual([]);
    expect(mistakes('/search?q={{first_name as "lines"}}', "url")).toEqual([]);
  });

  test("what fits is accepted", () => {
    const source =
      '{{papers as "list"}} {{status as "loud"}} {{grade}} {{start_date as "long date" or "soon"}}' +
      '{{if first_name is "x"}}{{/if}}{{if grade is not 3}}{{/if}}{{if family.doctor}}{{/if}}{{if papers}}{{/if}}';
    expect(mistakes(source)).toEqual([]);
  });
});

test("one error in a tag is one mistake, wherever it is", () => {
  let state = 11;
  const random = (below: number): number => {
    state = (state * 48_271) % 2_147_483_647;
    return state % below;
  };
  const write = (depth: number, item: boolean): string => {
    let source = "";
    for (let count = 1 + random(3); count > 0; count--) {
      const kind = random(depth > 0 ? 6 : 3);
      if (kind < 3) {
        source += ["{{first_name}}", "x", '{{nickname or "y"}}', item ? "{{one.name}}" : " "][
          random(4)
        ];
      } else if (kind < 5) {
        const more = random(2) === 0 ? `{{else if nickname}}${write(depth - 1, item)}` : "";
        const last = random(2) === 0 ? `{{else}}${write(depth - 1, item)}` : "";
        source += `{{if approved}}${write(depth - 1, item)}${more}${last}{{/if}}`;
      } else if (!item) {
        const last = random(2) === 0 ? `{{else}}${write(depth - 1, item)}` : "";
        source += `{{each one in students}}${write(depth - 1, true)}${last}{{/each}}`;
      }
    }
    return source;
  };
  for (let turn = 0; turn < 20_000; turn++) {
    const source = write(3, false);
    const tags = [...source.matchAll(/\{\{.*?\}\}/g)];
    const tag = tags[random(tags.length)];
    if (tag === undefined) {
      continue;
    }
    const inside = tag[0].slice(2, -2);
    // A sign at the end, a sign at the start, and no end on this line.
    const broken = [`{{${inside} +}}`, `{{#${inside}}}`, `{{${inside}\n`][random(3)]!;
    const all = source.slice(0, tag.index) + broken + source.slice(tag.index + tag[0].length);
    expect(mistakes(source)).toEqual([]);
    expect([all, mistakes(all).length]).toEqual([all, 1]);
  }
});

test("what is in a block is checked when its condition cannot be read", () => {
  const source = "{{#if approved}}{{xyz}}{{else if grade > 1}}{{xyy}}{{else +}}{{xzz}}{{/if}}";
  expect(mistakes(source)).toEqual([
    "Write {{if …}} or {{each … in …}}, without #.",
    'There is no "xyz".',
    "A tag cannot compare sizes. Ask for a name that has the answer, such as {{if is_late}}.",
    'There is no "xyy".',
    "A tag cannot calculate. Use a name that has the result.",
    'There is no "xzz".',
  ]);
  // It could ask whether the name is there.
  expect(check("{{#if nickname}}{{nickname}}{{/if}}", rules("text")).warnings).toEqual([]);
});

test("a suggestion can replace the marked part", () => {
  const repaired = (source: string): string => {
    const one = check(source, rules("text")).mistakes[0]!;
    return source.slice(0, one.start) + one.suggestion + source.slice(one.start + one.length);
  };
  expect(repaired('{{first_name as "luod"}}')).toBe('{{first_name as "loud"}}');
  expect(repaired('{{if status is "padi"}}{{/if}}')).toBe('{{if status is "paid"}}{{/if}}');
  expect(repaired("{{family.teahcer.name}}")).toBe("{{family.teacher.name}}");
  expect(repaired("{{first name}}")).toBe("{{first_name}}");
});

test("finished HTML stays out of text, also with a format", () => {
  const more = { formats: () => new Map([["extract", { for: "html" as const, write: String }]]) };
  expect(check('{{body as "extract"}}', rules("text", more)).mistakes).toHaveLength(1);
  expect(check('{{body as "extract"}}', rules("html", more)).mistakes).toHaveLength(0);
});

describe("ten times as long takes about ten times as long", () => {
  /** How much longer the second one takes, by the least of a few tries. */
  const growth = (short: () => void, long: () => void): number => {
    const time = (run: () => void): number => {
      const tries = Array.from({ length: 7 }, () => {
        const start = performance.now();
        run();
        return performance.now() - start;
      });
      return Math.min(...tries);
    };
    time(short);
    return time(long) / time(short);
  };
  // With work that grows with the square, it would be a hundred.
  const FAIR = 40;

  test.each(["\n", "\r", "\r\n"])("many lines that end with %j", (end) => {
    const lines = (count: number) => () => {
      const more = { maxSource: 1_000_000 };
      check(`{{grade}}${end}`.repeat(count), rules("text", more));
    };
    expect(growth(lines(6000), lines(60_000))).toBeLessThan(FAIR);
  });

  test("names in reverse order", () => {
    const reversed = (count: number) => {
      const all = Array.from({ length: count }, (_, index) => `n${String(index).padStart(5, "0")}`);
      const known = readNames(Object.fromEntries(all.map((name) => [name, "text" as const])));
      const source = all.toReversed().map((name) => `{{${name}}}`);
      return () => {
        expect(check(source.join(""), rules("text", { names: known })).uses).toEqual(all);
      };
    };
    expect(growth(reversed(900), reversed(9000))).toBeLessThan(FAIR);
  });

  test("branches that ask for the same name", () => {
    const branches = (count: number) => () => {
      const asked = "{{else if not approved}}".repeat(count);
      const source = `{{if not nickname}}${asked}{{else}}${"{{nickname}}".repeat(count)}{{/if}}`;
      expect(check(source, rules("text", { maxSource: 1_000_000 })).warnings).toEqual([]);
    };
    expect(growth(branches(1500), branches(15_000))).toBeLessThan(FAIR);
  });

  test("a long name of a tag in a noscript", () => {
    const names = (count: number) => () => {
      check(`<noscript>${"<a".repeat(count)}`, rules("html"));
    };
    expect(growth(names(4900), names(49_000))).toBeLessThan(FAIR);
  });

  test("many texts that a choice with many texts never has", () => {
    const known = readNames({
      size: { kind: "choice", of: Array.from({ length: 600 }, (_, index) => `size ${index}`) },
    });
    const wrong = (count: number) => () => {
      const source = `{{if size is "x"${' or "x"'.repeat(count)}}}{{/if}}`;
      const more = { names: known, maxSource: 1_000_000 };
      expect(check(source, rules("text", more)).mistakes).toHaveLength(100);
    };
    // The first hundred take most of the time.
    expect(growth(wrong(200), wrong(20_000))).toBeLessThan(FAIR);
  });

  test("many fallbacks where no text may stand", () => {
    const fallbacks = (count: number) => () => {
      const source = `<p fill="{{nickname${" or nickname".repeat(count)}}}">`;
      const { mistakes: found } = check(source, rules("html", { maxSource: 1_000_000 }));
      expect(found).toHaveLength(100);
    };
    expect(growth(fallbacks(2000), fallbacks(20_000))).toBeLessThan(FAIR);
  });
});

describe("a template cannot make many long messages", () => {
  const long = "x".repeat(20_000);
  const open = `{{if first_name is "${long}"}}`;
  test.each([
    ["an open tag that others close", "text", `${open}${"{{/each}}{{if approved}}".repeat(200)}`],
    ["an open tag with many {{else}}", "text", `${open}{{else}}${"{{else}}".repeat(200)}`],
    [
      "an item that is used behind its list",
      "text",
      `{{each x in${" ".repeat(20_000)}students}}{{/each}}${"{{x}}".repeat(200)}`,
    ],
    [
      "a list with a long name for its items",
      "text",
      `{{each ${long} in students}}${`{{name}}{{${long}}}`.repeat(3)}${"{{name}}".repeat(200)}{{/each}}`,
    ],
    [
      "lists that are none",
      "text",
      `{{each ${long} in first_name}}{{/each}}{{each first_name in${" ".repeat(20_000)}students}}{{/each}}`.repeat(
        2,
      ),
    ],
    ["the name of an attribute", "html", `<p ${long}="${"{{grade}}".repeat(200)}">`],
    ["the name of an element", "html", `<animate${long} a="${"{{grade}}".repeat(200)}">`],
    ["a format", "text", `{{first_name as "${long}"}}`.repeat(4)],
  ] as const)("%s", (_, output, source) => {
    const found = check(source, rules(output)).mistakes;
    expect(found.length).toBeGreaterThan(2);
    const size = found.reduce((sum, one) => sum + JSON.stringify(one).length, 0);
    // A name or a suggestion is as long as the part that it is about, and the messages are short.
    expect(size).toBeLessThan(source.length * 2 + 200_000);
    expect(Math.max(...found.map((one) => one.message.length))).toBeLessThan(700);
  });

  test("a long part is cut, and a suggestion is not", () => {
    const text = "y".repeat(150);
    const [cut] = check(`{{if not first_name is "${text}"}}{{/if}}`, rules("text")).mistakes;
    expect(cut?.message).toBe(`Write {{if first_name is not "${"y".repeat(99)}…}}.`);
    const [number] = check(`{{first_name or ${"1".repeat(150)}}}`, rules("text")).mistakes;
    expect(number?.message).toBe(`Write a number in quotes here: "${"1".repeat(99)}….`);
    expect(number?.suggestion).toBe(`"${"1".repeat(150)}"`);
    const [half] = check(`{{first_name as "${"z".repeat(99)}😀z"}}`, rules("text")).mistakes;
    expect(half?.message).toBe(`There is no format "${"z".repeat(99)}…".`);
  });
});

test("nobody looks for a suggestion behind the last mistake", () => {
  let looks = 0;
  const known = readNames(names);
  const counted = new Proxy(known, {
    get(target, key) {
      looks += key === "keys" ? 1 : 0;
      const value: unknown = Reflect.get(target, key, target);
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
  const checked = check("{{frist_name}}".repeat(1000), rules("text", { names: counted }));
  expect(checked.mistakes).toHaveLength(100);
  expect(looks).toBe(100);
});

test("a block that is not closed is still looked into", () => {
  expect(mistakes("{{if approved}}<b title='{{xyz}}", "html")).toEqual([
    "This {{if approved}} is never closed. Add {{/if}} where it should end.",
    'There is no "xyz".',
  ]);
});

test("every kind of line break counts", () => {
  const { mistakes: found } = check("a\rb\r\nc\n {{xyz}}", rules("text"));
  expect(found.map(({ line, column }) => [line, column])).toEqual([[4, 4]]);
  expect(mistakes('{{"one\rtwo"}}')).toEqual(['This text has no closing ".']);
});

describe("what can be missing", () => {
  const warnings = (source: string, more: Partial<Rules> = {}): string[] =>
    check(source, rules("text", more)).warnings.map((one) => one.message);

  test("is warned about where nothing takes its place", () => {
    expect(warnings("{{nickname}}")).toEqual([
      '"nickname" can be missing. Add a fallback, such as {{nickname or "…"}}.',
    ]);
    expect(warnings("{{family.doctor.name}}")).toHaveLength(1);
    expect(warnings("{{if nickname}}{{else}}{{nickname}}{{/if}}")).toHaveLength(1);
    expect(warnings('{{if nickname is not "x"}}{{nickname}}{{/if}}')).toHaveLength(1);
  });

  test("is warned about where all items of a list can be missing", () => {
    const names = readNames({ guests: { list: { kind: "text", optional: true } } });
    const message = '"guests" can be missing. Add a fallback, such as {{guests as "list" or "…"}}.';
    expect(warnings('{{guests as "list"}}', { names })).toEqual([message]);
    expect(warnings('{{if guests}}{{guests as "list"}}{{/if}}', { names })).toEqual([message]);
    expect(warnings('{{guests as "list" or "-"}}', { names })).toEqual([]);
    expect(warnings("{{if guests}}{{each g in guests}}{{/each}}{{/if}}", { names })).toEqual([]);
  });

  test("is warned about in conditions and lists that need a value", () => {
    const trip = {
      group: {
        paid: "yes-no",
        stops: { list: "text" },
        more: { list: "text", optional: true },
        late: { kind: "yes-no", optional: true },
      },
      optional: true,
    } as const;
    const names = readNames({
      trip,
      trips: { list: trip },
      day: { group: { trip }, optional: true },
    });
    const say = (source: string): string[] => warnings(source, { names });
    const message = (name: string, around: string): string =>
      `"${name}" can be missing. Put {{if ${around}}} … {{/if}} around it.`;
    expect(say("{{if trip.paid}}{{/if}}")).toEqual([message("trip.paid", "trip")]);
    expect(say("{{if not trip.paid}}{{/if}}")).toEqual([message("trip.paid", "trip")]);
    expect(say("{{each s in trip.stops}}{{s}}{{/each}}")).toEqual([message("trip.stops", "trip")]);
    expect(say("{{each t in trips}}{{if t.paid}}{{/if}}{{/each}}")).toEqual([
      message("t.paid", "t"),
    ]);
    expect(say("{{if day.trip.paid}}{{/if}}")).toEqual([message("day.trip.paid", "day.trip")]);
    expect(say("{{if day}}{{each s in day.trip.stops}}{{/each}}{{/if}}")).toHaveLength(1);
    // Only when the conditions before it say that the group is there.
    expect(say("{{if trip}}{{else if trip.paid}}{{/if}}")).toHaveLength(1);
    expect(say("{{if not trip}}{{else if trip.paid}}{{/if}}")).toEqual([]);
    expect(
      say("{{if trip}}{{if trip.paid}}{{/if}}{{each s in trip.stops}}{{/each}}{{/if}}"),
    ).toEqual([]);
    // A list has items only when what is around it is there.
    expect(say("{{each s in trip.more}}{{if trip.paid}}{{/if}}{{/each}}")).toEqual([]);
    expect(say("{{each s in trip.more}}{{else}}{{if trip.paid}}{{/if}}{{/each}}")).toHaveLength(1);
    expect(say("{{each s in trip.more}}{{/each}}{{if trip.paid}}{{/if}}")).toHaveLength(1);
    // These are not reported when a template is rendered: they count as no, or as a list without items.
    expect(
      say("{{if trip.late}}{{/if}}{{if trip.stops}}{{/if}}{{if trip.stops.count is 1}}{{/if}}"),
    ).toEqual([]);
    expect(warnings("{{if trip.paid}}{{/if}}", { names, missing: "empty" })).toEqual([]);
  });

  test.each([
    '{{nickname or "you"}}',
    "{{nickname or first_name}}",
    "{{if nickname}}{{nickname}}{{/if}}",
    '{{if nickname is "x"}}{{nickname}}{{/if}}',
    "{{if not nickname}}{{else}}{{nickname}}{{/if}}",
    "{{if family.doctor}}{{family.doctor.name}}{{/if}}",
    "{{each s in students}}{{if s.nick}}{{s.nick}}{{/if}}{{/each}}",
    "{{first_name}}",
  ])("no warning: %s", (source) => {
    expect(warnings(source)).toEqual([]);
  });

  test("nothing is warned about when missing values are left empty", () => {
    expect(warnings("{{nickname}}", { missing: "empty" })).toEqual([]);
  });
});

test("`uses` has every name, with items as their list", () => {
  const source =
    '{{each s in students}}{{s.nick or first_name}}{{each p in s.papers}}{{p}}{{/each}}{{else}}{{if status is "paid"}}{{/if}}{{/each}}';
  expect(check(source, rules("text")).uses).toEqual([
    "first_name",
    "status",
    "students",
    "students.nick",
    "students.papers",
  ]);
});

describe("places in HTML", () => {
  test("only an address that a value is a part of has marks", () => {
    const types = (source: string): string[] =>
      check(source, rules("html")).steps.map(({ type }) => type);
    expect(types('<img src="/logo.png"><a href="https://a.example/">x</a>')).toEqual(["text"]);
    expect(types('<a href="{{site}}">x</a>')).toEqual(["text", "value", "text"]);
    expect(types('<a href="/s/{{grade}}/x">x</a>')).toEqual(["text", "value", "text"]);
    const marked = ["text", "address-start", "text", "value", "address-end", "text"];
    expect(types('<a href="/{{first_name}}">x</a>')).toEqual(marked);
    expect(types('<img src="/a"><a href="/{{first_name}}">')).toEqual(marked);
    // Fixed text that can lead elsewhere together with a number that is missing.
    expect(types('<a href="/{{grade}}/x">')).toContain("address-end");
    expect(types('<a href="/.{{grade}}">')).toContain("address-end");
    expect(types('<a href="/{{first_name}}/x">')).toContain("slash");
    expect(types('<a href="/s/{{first_name}}/x">')).not.toContain("slash");
    // The block can start another address, which is only "/".
    expect(types('<a href="/s{{if approved}}"><a href="/{{/if}}/x">')).toContain("slash");
  });

  test("a name in a block does not get its value behind the block", () => {
    const ok = (source: string): boolean => check(source, rules("html")).mistakes.length === 0;
    for (const space of ["", " ", "\n", " \t "]) {
      const name = "{{if approved}} title{{/if}}";
      expect(ok(`<p${name}${space}=" id="{{first_name}}">`)).toBeFalse();
      expect(ok(`<p${name}${space}{{if approved}}="{{/if}} id="{{first_name}}">`)).toBeFalse();
    }
    expect(ok('<p {{each s in students}} ={{/each}} id="{{first_name}}">')).toBeFalse();
    expect(ok('<p{{if approved}} hidden{{/if}} id="{{first_name}}">')).toBeTrue();
    expect(ok('<p{{if approved}} hidden{{/if}}\n  id="{{first_name}}">')).toBeTrue();
    expect(
      ok('<p {{if approved}}hidden{{/if}} {{if approved}}lang="en"{{/if}} id="{{first_name}}">'),
    ).toBeTrue();
    expect(ok("<br{{if approved}} hidden{{/if}} />{{first_name}}")).toBeTrue();
  });

  test("every / of an address that can start with a single / has a step", () => {
    const slashes = (source: string): number =>
      check(source, rules("html")).steps.filter(({ type }) => type === "slash").length;
    expect(slashes(`<a href="/${"{{first_name}}/".repeat(4)}">`)).toBe(4);
    expect(slashes(`<a href="/s${"/{{first_name}}".repeat(4)}">`)).toBe(0);
  });

  const writings = (steps: readonly Step[]): string[] =>
    steps.flatMap((step) => {
      switch (step.type) {
        case "value":
          return [step.writing];
        case "if":
          return [
            ...step.branches.flatMap((one) => writings(one.body)),
            ...writings(step.otherwise),
          ];
        case "each":
          return [...writings(step.body), ...writings(step.otherwise)];
        case "text":
        case "address-start":
        case "loose":
        case "slash":
        case "address-end":
        default:
          return [];
      }
    });

  test.each([
    ["<p>{{first_name}}</p>", ["html"]],
    ["<p>{{body}}</p>", ["html"]],
    ["<p title=\"{{first_name}} x\" class='{{status}}'>", ["html", "html"]],
    // The host says what a choice can be. "type" matters only in a script.
    ['<iframe sandbox="{{status}}" src="/x"></iframe>', ["html"]],
    ['<link rel="{{status}}" href="/x"><a rel="{{first_name}}">x</a>', ["html", "html"]],
    ['<script type="{{status}}">x</script><input type="{{first_name}}">', ["html", "html"]],
    ["<title>{{first_name}}</title><b>{{grade}}</b>", ["html", "html"]],
    ['<a href="{{site}}">{{site}}</a>', ["address-whole", "html"]],
    ['<a href="{{site or "https://school.example"}}">', ["address-whole"]],
    [
      '<a href="https://school.example/s/{{first_name}}?g={{grade}}">',
      ["address-part", "address-part"],
    ],
    ['<a href="/s/{{first_name}}">', ["address-part"]],
    ['<a href="mailto:{{first_name}}">', ["address-part"]],
    ['<img src="{{site}}">', ["address-whole"]],
    ['<a href="/s/{{first_name}}?a&b=1&utm_source=2&amp;c=2&d"title="&#233;\\">', ["address-part"]],
    ['<a href="/caf&#233;\\">{{first_name}}</a>', ["html"]],
    [
      '{{each s in students}}<a href="/s/{{s.name}}">{{s.name}}</a>{{/each}}',
      ["address-part", "html"],
    ],
    ['<a href="/s?{{each s in students}}n={{s.name}}&amp;{{/each}}">', ["address-part"]],
    ['<a href="/s{{each s in students}}"><a href="/x{{/each}}">', []],
    [
      '<a href="{{if approved}}{{site}}{{else}}/x/{{grade}}{{/if}}">',
      ["address-whole", "address-part"],
    ],
    ["<option{{if approved}} selected{{/if}}>{{grade}}</option>", ["html"]],
    ['<p{{if approved}} class="x"{{else}} id=\'y\'{{/if}} title="{{grade}}">', ["html"]],
    ["<ul>{{each s in students}}<li>{{s.name}}</li>{{/each}}</ul>", ["html"]],
    [
      "1 < 2 {{grade}} <!-- a > b --> {{grade}} <script>if (a < b) {}</script>{{grade}}",
      ["html", "html", "html"],
    ],
    ["<script><!-- x --></script>{{grade}}", ["html"]],
    ['<p constructor="hello">{{grade}}', ["html"]],
    ["<svg><style>a{}</style><title>x</title></svg>{{grade}}", ["html"]],
    ["<style>a<b</style>{{grade}}", ["html"]],
    ["{{grade}}<svg></svg>{{if approved}}<script>if(a < b) run()</script>{{/if}}", ["html"]],
    ["<svg-icon></svg-icon><math-field></math-field><style>a<b</style>{{grade}}", ["html"]],
    ["<style>a<b</style>{{grade}}<svg></svg>", ["html"]],
    // Without scripts, a noscript is HTML. These come out at the same place in both ways.
    ['<noscript><img src="/pixel.gif" alt=""></noscript>{{grade}}', ["html"]],
    ["<noscript><style>p{}</style><p>a <b>b</b></p></noscript>{{grade}}", ["html"]],
    ["<noscript>{{if approved}}<p>a</p>{{else}}<i>b</i>{{/if}}</noscript >{{grade}}", ["html"]],
    ["{{grade}}<noscript><!-- </noscript>", ["html"]],
    ["<select><option>{{grade}}</select><style>a{}</style>{{grade}}", ["html", "html"]],
    ["<template><style>a{}</style><p>{{grade}}</p></template>{{grade}}", ["html", "html"]],
    ["<style>a<b</style>{{grade}}<select></select>", ["html"]],
    // A browser reads these in a select as elsewhere, and a template is special only behind a <col>.
    ["<select></select><script>if (a < b) run()</script>{{grade}}", ["html"]],
    ["<select><script>if (a < b) run()</script><option>{{grade}}</select>", ["html"]],
    ["<select></select><textarea>a < b</textarea>{{grade}}", ["html"]],
    [
      "<select></select><textarea>{{each s in students}}a < b{{/each}}</textarea>{{grade}}",
      ["html"],
    ],
    ['<select></select><noscript><img src="/pixel.gif" alt=""></noscript>{{grade}}', ["html"]],
    [
      '<noscript><img src="/pixel{{if approved}}2{{/if}}.gif" alt=""></noscript>{{grade}}',
      ["html"],
    ],
    [
      '<noscript><a href="/{{if approved}}en{{else}}fr{{/if}}/">x</a></noscript>{{grade}}',
      ["html"],
    ],
    ["<template><p>x</p></template><script>if (a < b) run()</script>{{grade}}", ["html"]],
    ["<table><col><tr></table><template><style>a<b</style></template>{{grade}}", ["html"]],
    // Only a <col> in the text of the template changes how a browser reads it.
    ["<table><col></table><template></template><style>a<b</style>{{grade}}", ["html"]],
    // A block in a tag of a noscript that ends where it starts.
    ['<noscript><p class="{{if approved}}a{{else}}b{{/if}}">x</p></noscript>{{grade}}', ["html"]],
    ['<svg><path fill="{{grade}}" stroke="#{{grade}}"/></svg>', ["html", "html"]],
    ["<title>{{each s in students}}{{s.name}}, {{/each}}</title>", ["html"]],
    [
      "<textarea>{{each s in students}}{{s.name}}</textarea><textarea>{{/each}}</textarea>",
      ["html"],
    ],
    ["<title>{{if approved}}1 < 2{{else}}x{{/if}}</title>{{grade}}", ["html"]],
    [
      "<svg><title>{{each s in students}}{{s.name}}{{/each}}</title></svg>{{grade}}",
      ["html", "html"],
    ],
    ["<script>{{if approved}}a < b</scr{{else}}a + b</scr{{/if}}ipt>{{grade}}", ["html"]],
    ["<!doctype html><P>{{grade}}", ["html"]],
    // Outside SVG and MathML, this is a comment up to the first ">". In them, only what comes behind it is in doubt.
    ["<![CDATA[>{{grade}}", ["html"]],
    ["<svg>{{grade}}<![CDATA[x]]></svg>", ["html"]],
    ["<svg><![cdata[>{{grade}}", ["html"]],
    ["<!--x--!>{{grade}}<!--x>y-->{{grade}}", ["html", "html"]],
    [
      `<P DIR='x' CLASS="{{first_name}}"><A CLASS="x" HREF="/x{{grade}}">`,
      ["html", "address-part"],
    ],
  ])("allowed: %s", (source, expected) => {
    const checked = check(source, rules("html"));
    expect(checked.mistakes).toEqual([]);
    expect(writings(checked.steps)).toEqual(expected);
  });

  test.each([
    "<{{first_name}}>",
    "</{{first_name}}>",
    "<p {{first_name}}>",
    "<p {{first_name}}='x'>",
    "<p title={{first_name}}>",
    "<p title= x{{first_name}}>",
    '<p onclick="{{first_name}}">',
    '<p ONCLICK="{{first_name}}">',
    '<p @click="{{first_name}}">',
    '<p \u212ax="{{first_name}}">',
    '<p style="{{first_name}}">',
    '<iframe srcdoc="{{first_name}}">',
    '<iframe src="{{site}}">',
    '<script src="{{site}}"></script>',
    '<link href="{{site}}">',
    '<form action="{{site}}">',
    '<meta http-equiv="refresh" content="{{first_name}}">',
    '<animate to="{{first_name}}">',
    "<script>{{first_name}}</script>",
    "<style>{{first_name}}</style>",
    "<!-- {{first_name}} -->",
    // "<!-->" is a whole comment, and "<!---!>" is not.
    '<!--><script>a="-->";{{first_name}}</script>',
    "<!---!>{{first_name}}-->",
    "<!x {{first_name}}>",
    "<script><!-- <script> </script> --> {{first_name}}",
    "<plaintext></plaintext>{{first_name}}",
    "<script></script\u00a0>{{first_name}}",
    "<svg><style>/<?</style>{{first_name}}",
    '<svg a="1"><style>a<b</style>{{first_name}}',
    '<math a="1"><style>a<b</style>{{first_name}}',
    "<svg><script><!</script>{{first_name}}",
    "<math><title><style></title>{{first_name}}",
    '<svg><![CDATA[><a title="]]><script>">{{first_name}}',
    '<math><![CDATA[><a title="]]><script>">{{first_name}}',
    '{{if approved}}<svg>{{/if}}<![CDATA[><a title="]]><script>">{{first_name}}',
    '{{each s in students}}<![CDATA[><a title="]]><script>">{{s.name}}</a><svg>{{/each}}',
    "<svg><!{{each s in students}}[CDATA[{{/each}}>{{first_name}}",
    "{{if approved}}<svg>{{/if}}<style>a<b</style>{{first_name}}",
    "<svg><style>{{each s in students}}</style>{{s.name}}<style>/<?{{/each}}</style></svg>",
    "{{each s in students}}<style>/<?</style>{{s.name}}<svg>{{/each}}",
    "<{{if approved}}svg>{{else}}math>{{/if}}<style>/<?</style>{{first_name}}",
    "<svg></svg>{{if approved}}<script>if(a < b) run()</script>{{/if}}{{first_name}}",
    "<svg><title>{{each s in students}}{{s.name}}<!{{/each}}",
    "<script>{{each s in students}}<script </script>{{s.name}}<script><!--{{/each}}",
    "<style></sty{{each s in students}}le>{{s.name}}<style>{{/each}}</style>",
    "<title>{{if approved}}</ti{{else}}x{{/if}}tle><style></title>{{first_name}}",
    "<title>{{each s in students}}tle><style></ti{{/each}}</title>{{first_name}}",
    "<script>{{if approved}}</scr{{else}}a{{/if}}ipt><style></script>{{first_name}}",
    "<svg><title><a>{{first_name}}",
    '<select><style><option title="</style><option title="{{first_name}}"></select>',
    '<select id="a"><style><a title="</style><a title="{{first_name}}">',
    // The start of the style is passed over, so the script is a real one.
    "<select><style><script></style>{{first_name}}",
    "<template><col><style></template><script></style>{{first_name}}",
    '<template><col><style><a title="</style><p title="></template><b title="{{first_name}}">x</b>">',
    '<img attributionsrc="{{first_name}}">',
    '<img lowsrc="{{first_name}}">',
    "<select><title><script></title>{{first_name}}",
    "<noscript><style></noscript><p>{{first_name}}</p>",
    '<frameset><style><frame title="</style><frame title="{{first_name}}"></frameset>',
    '{{each s in students}}<title><a title="</title><a title="{{s.name}}"><select>{{/each}}',
    '<noscript><img alt="</noscript><img alt="{{first_name}}">',
    '<noscript><img alt="</noscript ><img alt="{{first_name}}">',
    "<noscript><!-- </noscript>{{first_name}}",
    "<noscript><style></noscript>{{first_name}}",
    "<noscript><plaintext></noscript>{{first_name}}",
    "<select><noscript><style>a<b</style></noscript>{{first_name}}",
    "<select><iframe><p></iframe>{{first_name}}",
    "<frameset><script>a<b</script>{{first_name}}",
    "<template><col><script><p></script>{{first_name}}",
    "<template>{{if approved}}<col>{{/if}}<script><p></script>{{first_name}}",
    "{{each s in students}}<col><script><p></script>{{s.name}}<template>{{/each}}",
    '<noscript><p title={{if approved}}"{{/if}}></noscript>{{first_name}}',
    '<noscript><p title="{{if approved}}" id="{{/if}}"></noscript>{{first_name}}',
    '<noscript>{{if approved}}<p title="{{else}}<p title="{{/if}}"></noscript>{{first_name}}',
    '<noscript><p title="{{each s in students}}">{{/each}}</noscript>{{first_name}}',
    "<noscript><noscript><!-- </noscript>{{first_name}}",
    // The next item starts in the style or the attribute that this one leaves open for a browser without scripts.
    "<noscript>{{each s in students}}</noscript>{{s.name}}<noscript><style>{{/each}}",
    '<noscript>{{each s in students}}</noscript>{{s.name}}<noscript>{{if approved}}<p title="{{/if}}{{/each}}',
    "<template><COL span=2><style><p></style>{{first_name}}",
    "<template><c{{if approved}}{{/if}}ol><style><p></style>{{first_name}}",
    "<c{{each s in students}}ol><style><p></style>{{first_name}}<template><c{{/each}}ol>",
    '<noscript><p{{if approved}} title="{{/if}}></noscript>{{first_name}}',
    '{{each s in students}}<noscript><a title="</noscript><a title="{{s.name}}">{{/each}}',
    "<noscript><svg></noscript><style>a<b</style>{{first_name}}",
    ...["clip-path", "cursor", "fill", "filter", "marker", "marker-end", "mask", "stroke"].map(
      (name) => `<svg><path ${name}="{{first_name}}"/></svg>`,
    ),
    '<svg><path FILL="{{grade or first_name}}"/></svg>',
    '<iframe sandbox="{{first_name}}" src="/x"></iframe>',
    '<iframe sandbox="allow-forms {{first_name}}" src="/x"></iframe>',
    '<iframe allow="{{first_name}}"></iframe>',
    '<iframe csp="{{first_name}}"></iframe>',
    '<script type="{{first_name}}">x</script>',
    '<script{{if approved}} async{{/if}} TYPE="{{status or first_name}}">x</script>',
    '<script language="{{first_name}}">x</script>',
    '<link rel="{{first_name}}" href="/x">',
    '<LINK href="/x" REL="icon {{first_name}}">',
    '<p title="{{body}}">',
    "<title>{{body}}</title>",
    '<a href="{{first_name}}">',
    '<a href="{{site or "javascript:x"}}">',
    '<a href="{{site as "loud"}}">',
    '<a href="{{site}}/more">',
    '<a href="{{site}}{{first_name}}">',
    '<a href="https://{{first_name}}/">',
    '<a href="https://school.example{{first_name}}">',
    '<a href="//{{first_name}}">',
    '<a href="javascript:{{first_name}}">',
    '<a href="https://caf&#233;{{first_name}}">',
    '<a href="https://school&period;{{first_name}}">',
    '<a href="/s/{{first_name}}&#47;x">',
    '<a href="/s/{{first_name}}\\x">',
    '<a href="/s/%2\t{{first_name}}/x">',
    '<a href="/s/&{{if approved}}#47;{{/if}}{{first_name}}">',
    '<a href="/s/{{first_name}}&bs{{first_name}}ol;">',
    '<a href="/s/{{if approved}}{{first_name}}{{else}}&sol;{{/if}}">',
    '<a href="/s/{{each s in students}}{{if approved}}{{s.name}}{{else}}&sol;{{/if}}{{/each}}">',
    '<a href="/s/{{each s in students}}{{s.name}}"><a href="https://caf&#233;{{/each}}">',
    '<a href="/s/{{each s in students}}&sol;"><a href="/x/{{s.name}}{{/each}}">',
    '<a href="/s/{{each s in students}}{{s.name}}"><a href="https://{{/each}}">',
    '<a href="{{each s in students}}{{if s.name}}https://{{else}}/x{{s.name}}{{/if}}{{/each}}">',
    '<a href="{{each s in students}}{{site}}{{/each}}">',
    '<a href="{{if approved}}/&sol;{{else}}/s/{{/if}}{{first_name}}">',
    '{{if approved}}<a href="/&sol;{{else}}<a href="/s/{{/if}}{{first_name}}">',
    '<a href="{{if approved}}https://{{else}}/{{/if}}{{first_name}}">',
    "<p{{if approved}}>{{/if}}{{first_name}}",
    '<p title="{{if approved}}"{{else}}{{/if}}">',
    "{{if approved}}<script>{{/if}}{{first_name}}</script>",
    "{{each s in students}}<p title='{{/each}}",
    "<p{{if approved}} x{{/if}}onclick='a b=\"{{first_name}}\"'>",
    "<a{{if approved}}rea{{/if}} href='{{site}}'>",
  ])("refused: %s", (source) => {
    expect(check(source, rules("html")).mistakes.length).toBeGreaterThan(0);
  });

  test("a template for one address", () => {
    expect(mistakes("{{site}}", "url")).toEqual([]);
    expect(mistakes("https://school.example/{{first_name}}", "url")).toEqual([]);
    expect(mistakes("{{site}}?x", "url")).toHaveLength(1);
    expect(mistakes("https://{{first_name}}", "url")).toHaveLength(1);
    expect(mistakes("/s?a&b;c={{first_name}}", "url")).toEqual([]);
    expect(mistakes("/s/{{first_name}}\0a\\z", "url")).toHaveLength(1);
    expect(mistakes("{{site}}\0a", "url")).toHaveLength(1);
    expect(mistakes("/s/{{first_name}}\\{{first_name}}\t", "url")).toHaveLength(1);
  });

  test("text output has no places", () => {
    expect(mistakes("<script>{{first_name}}")).toEqual([]);
  });
});

test("the lines of a template that is too long are not looked for", () => {
  const source = "\n".repeat(5_000_000);
  const times = Array.from({ length: 5 }, () => {
    const start = performance.now();
    expect(check(source, rules("text")).mistakes).toEqual([
      {
        code: "too-much",
        message: "This template has more than 100000 characters.",
        start: 0,
        line: 1,
        column: 1,
        length: 0,
      },
    ]);
    return performance.now() - start;
  });
  // Reading them takes over 100 ms.
  expect(Math.min(...times)).toBeLessThan(10);
});

test("a template that is too long is not read", () => {
  const { mistakes: found } = check("x".repeat(11), rules("text", { maxSource: 10 }));
  expect(found.map((one) => one.code)).toEqual(["too-much"]);
});

test("a mistake has its line and column in a text with all kinds of line breaks", () => {
  const { mistakes: found } = check("a\r\nb {{x}}\r{{y}}\n\n  {{z}}{{q}}", rules("text"));
  expect(found.map(({ line, column }) => [line, column])).toEqual([
    [2, 5],
    [3, 3],
    [5, 5],
    [5, 10],
  ]);
});

test("a long template with nothing right in it is checked quickly", () => {
  const long = [
    `<a href="https://${"a".repeat(99_000)}{{first_name}}">`,
    "<".repeat(100_000),
    "<a ".repeat(33_000),
    "\n ".repeat(50_000),
    "{{if approved}}{{/if}}".repeat(4500),
    '{{"'.repeat(33_000),
    `<p${" ".repeat(99_000)}{{first_name}}`,
    `<p ${"a".repeat(99_000)}>`,
    `<p${' a="b"'.repeat(16_000)}>`,
    `<p ${"a".repeat(50_000)}="${"{{first_name}}".repeat(3500)}">`,
    `<animate${"a".repeat(50_000)} title="${"{{first_name}}".repeat(3500)}">`,
    `${"\n".repeat(50_000)}${`{{if x y}}${"{{nickname}}".repeat(100)}{{/if}}`.repeat(40)}`,
    `<style>${"<".repeat(99_000)}`,
    `<!--x${">".repeat(99_000)}`,
  ];
  const start = performance.now();
  for (const source of long) {
    check(source, rules("html"));
  }
  // Each takes some milliseconds. Work that grows with the square of the length would take minutes.
  expect(performance.now() - start).toBeLessThan(2000);
});

test("mistakes come in the order of the template", () => {
  const { mistakes: found } = check("{{xyz}}\n{{if approved}}{{a b}}", rules("text"));
  expect(found.map(({ line, column }) => [line, column])).toEqual([
    [1, 3],
    [2, 1],
    [2, 18],
  ]);
});

describe("names that a host declares", () => {
  test.each([
    [{ "a-b": "text" }, '"a-b": a name has only letters'],
    [{ a: { in: "text" } }, '"a.in": "in" is a word of the language'],
    [{ a: "txt" }, '"a": "txt" is not a kind'],
    [{ a: { kind: "txt" } }, '"a": "txt" is not a kind'],
    [{ a: { kind: "choice", of: [] } }, '"a": a choice needs a list'],
    [{ a: { list: 3 } }, '"a": 3 is not a kind'],
  ])("%j", (wrong, message) => {
    expect(() => readNames(wrong as unknown as Names)).toThrow(message);
  });
});
