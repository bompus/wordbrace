import { describe, expect, test, spyOn } from "bun:test";
import { isLink } from "../src/address.ts";
import { escapeHtml, escapeInJs } from "../src/escape.ts";
import type { Output } from "../src/index.ts";
import { TemplateError, templates } from "../src/index.ts";
import { makeLongList } from "../src/fast.ts";
import { Made } from "../src/parts.ts";
import { render as renderOrdinary, renderLong } from "../src/render.ts";

const names = {
  first_name: "text",
  nickname: { kind: "text", optional: true },
  approved: "yes-no",
  waiting: { kind: "yes-no", optional: true },
  start_date: "date",
  grade: "number",
  status: { kind: "choice", of: ["open", "paid"] },
  site: "link",
  body: "html",
  papers: { list: "text" },
  guests: { list: "text", optional: true },
  family: { group: { teacher: { name: "text" } }, optional: true },
  students: { list: { name: "text", papers: { list: "text" } } },
} as const;

const place = { locale: "en-US", timeZone: "America/Denver" };
const engine = (output: Output, more: object = {}): any =>
  templates({ names, output, ...place, ...more } as any);

const render = (source: string, values: object, output: Output = "text", more = {}): any =>
  engine(output, more).compile(source).render(values);

const text = (source: string, values: object, output: Output = "text", more = {}): string => {
  const result = render(source, values, output, more);
  expect(result.problems).toBeUndefined();
  return result.text;
};

const messages = (source: string, values: object, output: Output = "text", more = {}): string[] =>
  render(source, values, output, more).problems.map((one: any) => one.message);

describe("the examples of the design", () => {
  test("an e-mail with a list", () => {
    const source = `<p>Hello {{first_name or "there"}},</p>
<ul>
{{each student in students}}
  <li>{{student.name}}: {{student.papers as "list"}}</li>
{{/each}}
</ul>`;
    const values = {
      first_name: "",
      students: [
        { name: "Ann & Bo", papers: ["<b>", "photo", "x"] },
        { name: 'O\'Neil "Q"', papers: ["y"] },
      ],
    };
    expect(text(source, values, "html")).toBe(`<p>Hello there,</p>
<ul>
  <li>Ann &amp; Bo: &lt;b&gt;, photo, and x</li>
  <li>O&#x27;Neil &quot;Q&quot;: y</li>
</ul>`);
  });

  test("an e-mail with a condition", () => {
    const source = `{{if approved}}
Your place is confirmed. School starts on {{start_date as "long date"}}.
{{else}}
We still need: {{papers as "list"}}.
{{/if}}`;
    expect(text(source, { approved: true, start_date: "2027-01-05" })).toBe(
      "Your place is confirmed. School starts on January 5, 2027.\n",
    );
    expect(text(source, { approved: false, papers: ["birth certificate", "photo"] })).toBe(
      "We still need: birth certificate and photo.\n",
    );
  });

  test("a title and a link", () => {
    expect(text("{{first_name}} ({{grade}})", { first_name: "A\r\nB\tC", grade: 0 }, "line")).toBe(
      "A B C (0)",
    );
    const link = "https://school.example/search?name={{first_name}}";
    expect(text(link, { first_name: "O'Neil & Lee" }, "url")).toBe(
      "https://school.example/search?name=O%27Neil%20%26%20Lee",
    );
  });
});

describe("conditions", () => {
  const isYes = (condition: string, values: object): boolean =>
    text(`{{if ${condition}}}y{{else}}n{{/if}}`, values) === "y";

  test.each([
    ["approved", { approved: true }, true],
    ["approved", { approved: false }, false],
    ["not approved", { approved: false }, true],
    ["waiting", {}, false],
    ["first_name", { first_name: "no" }, true],
    ["first_name", { first_name: "" }, false],
    ["first_name", {}, false],
    ["grade", { grade: 0 }, true],
    ["papers", { papers: [] }, false],
    ["papers", { papers: ["x"] }, true],
    ["family", { family: { teacher: {} } }, true],
    ["family", {}, false],
    ["family.teacher.name", { family: null }, false],
    ['status is "paid"', { status: "paid" }, true],
    ['status is not "paid"', { status: "open" }, true],
    ['status is "paid"', {}, false],
    ['status is not "paid"', {}, true],
    ['first_name is ""', { first_name: "" }, false],
    ['first_name is not ""', { first_name: "" }, true],
  ])("%s with %j", (condition, values, expected) => {
    expect(isYes(condition, values)).toBe(expected);
  });

  test("the first that is true is used", () => {
    const source = "{{if approved}}1{{else if waiting}}2{{else if first_name}}3{{/if}}";
    expect(text(source, { approved: false, waiting: true, first_name: "x" })).toBe("2");
    expect(text(source, { approved: false })).toBe("");
  });
});

describe("a condition with some texts", () => {
  const source = '{{if first_name is "a" or "b" or "c"}}yes{{else}}no{{/if}}';
  const opposite = '{{if first_name is not "a" or "b"}}yes{{else}}no{{/if}}';

  test("is true for each of them, and with not for none of them", () => {
    const all = ["a", "b", "c", "d", ""].map((first_name) => text(source, { first_name }));
    expect(all).toEqual(["yes", "yes", "yes", "no", "no"]);
    const none = ["a", "b", "c", ""].map((first_name) => text(opposite, { first_name }));
    expect(none).toEqual(["no", "no", "yes", "yes"]);
    const grades = [1, 2, 3].map((grade) => text("{{if grade is 1 or 3}}x{{/if}}", { grade }));
    expect(grades).toEqual(["x", "", "x"]);
    expect(messages(source, { first_name: 1 })).toEqual(['The value of "first_name" is not text.']);
  });

  test("counts as one step for each text", () => {
    const run = (steps: number): boolean =>
      render(source, { first_name: "x" }, "text", { limits: { steps } }).ok;
    expect([run(3), run(2)]).toEqual([true, false]);
  });
});

describe("the number of items", () => {
  const students = [
    { name: "Ann", papers: ["a", "b"] },
    { name: "Bo", papers: [] },
  ];

  test("is a number", () => {
    const source = "{{students.count}} student{{if students.count is not 1}}s{{/if}}";
    expect(text(source, { students })).toBe("2 students");
    expect(text(source, { students: students.slice(1) })).toBe("1 student");
    expect(text(source, { students: [] })).toBe("0 students");
    expect(text('{{students.count as "number"}}', { students: Array(1234) })).toBe("1,234");
    const inEach =
      "{{each student in students}}{{student.name}} {{student.papers.count}} {{/each}}";
    expect(text(inEach, { students })).toBe("Ann 2 Bo 0 ");
    expect(text("https://x.example/{{papers.count}}", { papers: ["a"] }, "url")).toBe(
      "https://x.example/1",
    );
  });

  test("is 0 for an optional list that is missing, and missing for another", () => {
    expect(text("{{guests.count}}{{if guests.count is 0}} nobody{{/if}}", {})).toBe("0 nobody");
    expect(text('{{guests.count or "x"}}', { guests: null })).toBe("0");
    expect(messages("{{papers.count}}", {})).toEqual(['There is no value for "papers.count".']);
    expect(text('{{papers.count or "none"}}', {})).toBe("none");
    expect(text("[{{papers.count}}]", {}, "text", { missing: "empty" })).toBe("[]");
  });

  test("is missing when what is around the list is", () => {
    const made = templates({
      names: {
        school: { group: { classes: { list: "text", optional: true } }, optional: true },
        rooms: { list: { group: { seats: { list: "text", optional: true } }, optional: true } },
        rows: { list: { list: "text", optional: true } },
      },
      output: "text",
      ...place,
    });
    const say = (source: string, values: any): unknown => {
      const result = made.compile(source).render(values);
      return result.ok ? result.text : result.problems.map((one) => one.message);
    };
    const all = { rooms: [], rows: [] };
    const source = '{{school.classes.count or "none"}}{{if school.classes.count is 0}} yes{{/if}}';
    expect(say(source, all)).toBe("none");
    expect(say(source, { ...all, school: {} })).toBe("0 yes");
    expect(say("{{school.classes.count}}", { ...all, school: null })).toEqual([
      'There is no value for "school.classes.count".',
    ]);
    const rooms = '{{each room in rooms}}{{room.seats.count or "-"}}{{/each}}';
    expect(say(rooms, { ...all, rooms: [null, {}, { seats: ["a"] }] })).toBe("-01");
    expect(
      say("{{each row in rows}}{{row.count}}{{/each}}", { rooms: [], rows: [null, ["a"]] }),
    ).toBe("01");
  });

  test("is only for lists", () => {
    const wrong = ['"papers.count" counts a value that is not a list.'];
    for (const papers of [3, "ab", { length: 2 }, true]) {
      expect(messages("{{papers.count}}", { papers })).toEqual(wrong);
      expect(messages("{{if papers.count is 3}}x{{/if}}", { papers })).toEqual(wrong);
    }
  });
});

describe("one name of each item", () => {
  const named = (values: object, tag = '{{students.name as "list"}}', more = {}): any => {
    const made = templates({
      names: {
        students: {
          list: {
            name: "text",
            nick: { kind: "text", optional: true },
            grade: "number",
            teacher: { group: { name: "text" }, optional: true },
          },
        },
        classes: { list: { students: { list: { name: "text" }, optional: true } } },
        district: { school: { group: { students: { list: { name: "text" } } }, optional: true } },
        guests: { list: { group: { name: "text" }, optional: true } },
        nobody: { kind: "text", optional: true },
      },
      output: "html",
      formats: { count: { for: "list", write: (value) => `${value.length}` } },
      ...place,
      ...more,
    });
    return made.compile(tag).render(values as any);
  };
  const students = [
    { name: "Ann", nick: "A", grade: 1, teacher: { name: "T" } },
    { name: "<Bo>", grade: 2 },
    { name: "Cy", nick: "", grade: 3, teacher: null },
  ];

  test("is written like a list", () => {
    expect(named({ students }).text).toBe("Ann, &lt;Bo&gt;, and Cy");
    expect(named({ students }, '{{students.grade as "list"}}').text).toBe("1, 2, and 3");
    expect(named({ students }, '{{students.name as "count"}}').text).toBe("3");
    const inEach = '{{each c in classes}}[{{c.students.name as "list"}}]{{/each}}';
    expect(named({ classes: [{ students }, { students: [students[0]] }] }, inEach).text).toBe(
      "[Ann, &lt;Bo&gt;, and Cy][Ann]",
    );
  });

  test("leaves out what may be missing, and reports what may not", () => {
    expect(named({ students }, '{{students.nick as "list"}}').text).toBe("A");
    expect(named({ students }, '{{students.teacher.name as "list"}}').text).toBe("T");
    expect(named({ students: [] }, '{{students.nick as "list" or "nobody"}}').text).toBe("nobody");
    const gap = { students: [{ name: "Ann" }, { name: "" }, null] };
    expect(named(gap).problems.map((one: any) => one.message)).toEqual([
      'There is no value for "students.name".',
    ]);
    expect(named(gap, undefined, { missing: "empty" }).text).toBe("Ann");
  });

  test("only what is optional in the item counts, not what is around the list", () => {
    const gap = [{ name: "Ann" }, { name: "" }];
    const inEach = '{{each c in classes}}{{c.students.name as "list"}}{{/each}}';
    expect(named({ classes: [{ students: gap }] }, inEach).problems).toHaveLength(1);
    const inGroup = '{{district.school.students.name as "list"}}';
    expect(named({ district: { school: { students: gap } } }, inGroup).problems).toHaveLength(1);
    const guests = [{ name: "Ann" }, null];
    expect(named({ guests }, '{{guests.name as "list"}}').text).toBe("Ann");
    // An empty place in an array is an item without anything.
    expect(named({ students: Array.from(gap).concat(Array(2)) }).problems).toHaveLength(1);
    const holes = [{ name: "Ann" }];
    holes[2] = { name: "Cy" };
    expect(named({ students: holes }).problems).toHaveLength(1);
  });

  test("reports what is wrong, and reads only what an item itself holds", () => {
    const say = (item: unknown): string => {
      const { problems } = named({ students: [item] }, '{{students.name as "list" or nobody}}');
      expect(problems).toHaveLength(1);
      return problems[0].message;
    };
    expect(say({ name: 3 })).toBe('A value in "students.name" is not text.');
    expect(say("x")).toBe('A part of "students.name" is not an object.');
    const inherited = named({ students: [Object.create({ name: "x" })] });
    expect(inherited.problems.map((one: any) => one.message)).toEqual([
      'There is no value for "students.name".',
    ]);
  });

  test("a missing name ends the tag: no format and no fallback runs", () => {
    let runs = 0;
    const formats = { count: { for: "list", write: () => `${++runs}` } };
    for (const tag of ['{{students.name as "count"}}', '{{students.name as "list" or nobody}}']) {
      for (const students of [[{ name: "Ann" }, {}], [{}]]) {
        const all = {
          students,
          get nobody() {
            return `${++runs}`;
          },
        };
        expect(named(all, tag, { formats }).problems).toHaveLength(1);
        expect(runs).toBe(0);
      }
    }
    const tag = '{{students.name as "list" or "nobody"}}';
    expect(named({ students: [{}] }, tag, { missing: "empty" }).text).toBe("nobody");
    const wrongFirst = { students: [{ name: 3 }, {}] };
    runs = 0;
    const counted = '{{students.name as "count"}}';
    expect(named(wrongFirst, counted, { formats, missing: "empty" }).problems).toHaveLength(1);
    expect(runs).toBe(0);
  });

  test("counts every item before it is read", () => {
    let reads = 0;
    const item = {
      get name() {
        reads++;
        return "x";
      },
    };
    const many = { students: Array.from({ length: 20 }, () => item) };
    expect(named(many, undefined, { limits: { steps: 10 } }).problems[0].code).toBe("too-much");
    expect(reads).toBe(0);
  });
});

describe("line breaks", () => {
  const first_name = "<b>\r\n&\rx\ny";
  test("are <br> in HTML, and stay in text", () => {
    const tag = '{{first_name as "lines"}}';
    expect(text(tag, { first_name }, "html")).toBe("&lt;b&gt;<br>\n&amp;<br>\nx<br>\ny");
    expect(text(tag, { first_name })).toBe(first_name);
    expect(text(tag, { first_name }, "line")).toBe("<b> & x y");
    expect(text(`/?q=${tag}`, { first_name: "a\nb" }, "url")).toBe("/?q=a%0Ab");
    expect(text("{{first_name}}", { first_name: "a\nb" }, "html")).toBe("a\nb");
  });

  test("a fallback has no format", () => {
    const tag = '{{nickname as "lines" or first_name}}';
    expect(text(tag, { first_name: "a\nb" }, "html")).toBe("a\nb");
    expect(text(tag, { nickname: "c\nd", first_name }, "html")).toBe("c<br>\nd");
  });

  test("count for the length of the result", () => {
    const more = { limits: { output: 8 } };
    const tag = '{{first_name as "lines"}}';
    expect(text(tag, { first_name: "ab\nc" }, "html", more)).toBe("ab<br>\nc");
    expect(messages(tag, { first_name: "ab\ncd" }, "html", more)).toHaveLength(1);
  });
});

describe("missing and wrong values", () => {
  test("a missing value holds the text back, with its place", () => {
    const result = render("Hi {{first_name}}\n{{grade}}", {});
    expect(result.ok).toBe(false);
    expect(result.problems).toEqual([
      {
        code: "missing-value",
        message: 'There is no value for "first_name".',
        start: 5,
        line: 1,
        column: 6,
        length: 10,
      },
      {
        code: "missing-value",
        message: 'There is no value for "grade".',
        start: 20,
        line: 2,
        column: 3,
        length: 5,
      },
    ]);
  });

  test("a yes-no or a list that is not there is reported, unless it is optional", () => {
    expect(messages("{{if approved}}{{/if}}", {})).toHaveLength(1);
    expect(messages("{{each p in papers}}{{/each}}", {})).toHaveLength(1);
    expect(text("{{each g in guests}}{{else}}none{{/each}}", {})).toBe("none");
  });

  test("with `empty`, a missing value leaves nothing", () => {
    const more = { missing: "empty" };
    const source = "[{{first_name}}{{if approved}}x{{/if}}{{each p in papers}}{{/each}}]";
    expect(text(source, {}, "text", more)).toBe("[]");
  });

  test("a fallback takes its place, also one that is empty", () => {
    expect(text('{{nickname or first_name or "x"}}', { first_name: "F" })).toBe("F");
    expect(text('{{nickname or first_name or "x"}}', {})).toBe("x");
    expect(text('[{{nickname or ""}}]', {})).toBe("[]");
  });

  test.each([
    ["{{first_name}}", { first_name: 3 }, 'The value of "first_name" is not text.'],
    ["{{grade}}", { grade: "3" }, 'The value of "grade" is not a number.'],
    ["{{grade}}", { grade: Number.NaN }, 'The value of "grade" is not a number.'],
    ["{{start_date}}", { start_date: "2027-02-30" }, 'The value of "start_date" is not a date.'],
    ["{{start_date}}", { start_date: "5 May" }, 'The value of "start_date" is not a date.'],
    ["{{status}}", { status: "gone" }, 'The value of "status" is not one of its choices.'],
    ["{{site}}", { site: "javascript:alert(1)" }, 'The value of "site" is not an address.'],
    ["{{if approved}}{{/if}}", { approved: "no" }, 'The value of "approved" is not true or false.'],
    ["{{each p in papers}}{{/each}}", { papers: "x" }, 'The value of "papers" is not a list.'],
    ['{{papers as "list"}}', { papers: ["a", 3] }, 'A value in "papers" is not text.'],
    ["{{each p in papers}}x{{/each}}", { papers: [3] }, 'A value in "papers" is not text.'],
    [
      '{{family.teacher.name or "x"}}',
      { family: 4 },
      'A part of "family.teacher.name" is not an object.',
    ],
    [
      '{{start_date as "time"}}',
      { start_date: "2027-01-05" },
      '"start_date" is a day without a time.',
    ],
  ])("%s with %j", (source, values, message) => {
    expect(messages(source, values)).toEqual([message]);
  });

  test("a wrong value makes no condition true, also not its opposite", () => {
    const more = { limits: { output: 2 } };
    const message = 'The value of "approved" is not true or false.';
    expect(messages("{{if not approved}}1234{{/if}}", { approved: "x" }, "text", more)).toEqual([
      message,
    ]);
  });

  test("the same place is reported once, however long the list is", () => {
    const students = Array.from({ length: 50 }, () => ({}));
    expect(messages("{{each s in students}}{{s.name}}{{/each}}", { students })).toHaveLength(1);
  });

  test("only what an object itself holds can be read", () => {
    const values = Object.create({ first_name: "inherited" });
    expect(messages("{{first_name}}", values)).toHaveLength(1);
  });
});

describe("formats", () => {
  test("a day is a date when it is in the calendar", () => {
    const template = engine("text").compile("{{start_date}}");
    for (const year of ["0000", "1900", "2000", "2027", "2028", "9999"]) {
      for (let month = 0; month <= 13; month++) {
        for (const day of [0, 1, 28, 29, 30, 31, 32]) {
          const start = [year, ...[month, day].map((one) => String(one).padStart(2, "0"))].join(
            "-",
          );
          const date = new Date(`${start}T00:00:00Z`);
          const isThere = !Number.isNaN(date.getTime()) && date.toISOString().startsWith(start);
          expect([start, template.render({ start_date: start }).ok]).toEqual([start, isThere]);
        }
      }
    }
    for (const wrong of [
      "2027-1-05",
      "2027/01/05",
      "2027-01-05 ",
      "２027-01-05",
      "2027-01-05T10:00",
    ]) {
      expect(template.render({ start_date: wrong }).ok).toBe(false);
    }
  });

  test("more days than are kept are written right, each time", () => {
    const template = engine("text").compile('{{start_date}} {{start_date as "long date"}}');
    const styles = (["medium", "long"] as const).map(
      (dateStyle) => new Intl.DateTimeFormat("en-US", { dateStyle, timeZone: "UTC" }),
    );
    for (let use = 0; use < 2500; use++) {
      const date = new Date(Date.UTC(2020, 0, 1 + (use % 1250)));
      const result = template.render({ start_date: date.toISOString().slice(0, 10) });
      expect(result.text).toBe(styles.map((one) => one.format(date)).join(" "));
    }
  });

  test("dates follow the time zone, and days do not", () => {
    const source = '{{start_date}} | {{start_date as "date and time"}}';
    const values = { start_date: "2027-01-05T03:00:00Z" };
    expect(text(source, values).replaceAll("\u202f", " ")).toBe(
      "Jan 4, 2027 | Jan 4, 2027, 8:00 PM",
    );
    expect(text("{{start_date}}", { start_date: new Date(values.start_date) })).toBe("Jan 4, 2027");
    expect(text("{{start_date}}", { start_date: "2027-01-05" })).toBe("Jan 5, 2027");
  });

  test("a format of the host gets the checked value, and is escaped", () => {
    const seen: unknown[] = [];
    const formats = {
      money: {
        for: "number",
        write: (value: number, context: unknown) => (seen.push(value, context), `<$${value}>`),
      },
    };
    expect(text('{{grade as "money"}}', { grade: 3 }, "html", { formats })).toBe("&lt;$3&gt;");
    expect(seen).toEqual([3, place]);
  });

  test("numbers", () => {
    expect(text('{{grade}} {{grade as "number"}}', { grade: 12345.5 })).toBe("12345.5 12,345.5");
  });
});

describe("HTML and addresses", () => {
  test("finished HTML is written as it is, and its fallback is not", () => {
    expect(text("{{body}}", { body: "<b>x</b>" }, "html")).toBe("<b>x</b>");
    expect(text("{{body or first_name}}", { first_name: "<b>" }, "html")).toBe("&lt;b&gt;");
  });

  test("a link and a part of an address", () => {
    const source = '<a href="{{site}}">x</a><a href="/s/{{first_name}}?g={{grade}}#x">y</a>';
    const values = { site: "https://school.example/?a=1&b='2'", first_name: "a/b'\"", grade: 3 };
    expect(text(source, values, "html")).toBe(
      '<a href="https://school.example/?a=1&amp;b=&#x27;2&#x27;">x</a>' +
        '<a href="/s/a%2Fb%27%22?g=3#x">y</a>',
    );
  });

  test.each([
    ["/s/{{first_name}}/edit", { first_name: ".." }],
    ["/s/{{first_name}}", { first_name: "." }],
    ["/s/.{{first_name}}", { first_name: "." }],
    ["/s/%{{first_name}}/x", { first_name: "2e" }],
    ["/s/%{{first_name}}", { first_name: "2e" }],
    ["/{{first_name}}/{{status}}", { first_name: "", status: "open" }],
    ["/{{first_name}}/open", {}],
    ["/{{if nickname}}x{{/if}}/{{first_name}}", { first_name: "x" }],
    ["/{{if nickname}}{{nickname}}{{/if}}/profile", {}],
    ["/{{each s in students}}{{s.name}}{{/each}}/profile", { students: [] }],
    ["/{{if nickname}}x{{/if}}{{if waiting}}y{{/if}}/{{first_name}}", { first_name: "x" }],
    ["/{{if approved}}x{{else}}{{/if}}/{{first_name}}", { first_name: "x", approved: false }],
    ["/s/../{{first_name}}", { first_name: "x" }],
    ["/s/{{first_name}}/{{if nickname}}x{{/if}}..", { first_name: "x" }],
    ["/s/{{first_name}} ", { first_name: ".." }],
    ["/s/{{first_name}}?x", { first_name: ".." }],
    ["mailto:/{{first_name}}", { first_name: ".." }],
  ])("an address that would lead elsewhere is a problem: %s with %j", (source, values) => {
    const more = { missing: "empty" };
    const message = "With these values, the address would lead somewhere else.";
    expect(messages(source, values, "url", more)).toEqual([message]);
    const page = engine("html", more).compile(`<p>{{first_name}}</p><a href="${source}">`);
    for (let use = 0; use < 6; use++) {
      expect(page.render(values).problems.map((one: any) => one.message)).toEqual([message]);
    }
  });

  test.each([
    ['<a href="/{{if approved}}"><img src="/a.png">{{else}}{{first_name}}/x">go</a>{{/if}}', ".."],
    ['<a href="/{{if approved}}"><img src="/a.png">{{else}}{{first_name}}">go</a>{{/if}}', ".."],
    ['<a href="/s{{if waiting}}"><a href="/{{else}}x{{/if}}/evil.example">go</a>', "x"],
    ['<a href="/s{{each p in papers}}"><a href="/{{/each}}/{{first_name}}">go</a>', "x"],
  ])("a block that ends an address does not hide where one leads: %s", (source, first_name) => {
    const values = { approved: false, waiting: true, papers: ["a"], first_name };
    const page = engine("html").compile(source);
    for (let use = 0; use < 6; use++) {
      const { problems } = page.render(values);
      expect(problems?.map((one: any) => one.message)).toEqual([
        "With these values, the address would lead somewhere else.",
      ]);
    }
  });

  test.each([
    ['<a href="/files/{{first_name}}', "..", "ok"],
    ['<a href="/{{nickname or ""}}/{{first_name}}', "x", undefined],
    ['<a href="/{{nickname or "n"}}">x</a><a href="/files/{{first_name}}', "..", "ok"],
    ['{{if approved}}<a href="/s/{{else}}<a href="/files/{{/if}}{{first_name}}', "..", "ok"],
  ])("a template that ends inside an address is looked at too: %s", (source, wrong, right) => {
    const page = engine("html").compile(source);
    for (let use = 0; use < 6; use++) {
      const { problems } = page.render({ first_name: wrong, approved: false });
      expect(problems?.map((one: any) => one.message)).toEqual([
        "With these values, the address would lead somewhere else.",
      ]);
      if (right !== undefined) {
        const { text: written } = page.render({ first_name: right, approved: false });
        expect(written.endsWith(`<a href="/files/${right}`)).toBeTrue();
      }
    }
  });

  test.each([
    `<p>{{first_name}}</p>${"<i>{{first_name}}-{{nickname}}</i>".repeat(3)}.`,
    `<p>{{first_name}}</p>${"<b>{{nickname}}</b>".repeat(4)}<a href="/s/{{first_name}}/edit">x</a>`,
    '<a href="/s/{{first_name}}">x</a>{{nickname}}',
    '{{each s in students}}<a href="/s/{{s.name}}/x">{{s.name}}</a>{{/each}}{{first_name}}',
  ])("many texts, and one in an address, are written alike at each use: %s", (source) => {
    const students = [{ name: "a b" }, { name: "c" }];
    const all = [
      { first_name: "Ann", nickname: "bo", students },
      { first_name: "a & <b>'", nickname: "é/", students },
      { first_name: "..", nickname: "x", students },
      { first_name: "", nickname: "x", students },
      { first_name: "x", students: [{ name: "." }, {}] },
      { first_name: 5, nickname: "x", students },
    ];
    for (const values of all) {
      const most = engine("html").compile(source).render(values).text?.length ?? 60;
      for (const output of [1_000_000, most, most - 1, most - 9]) {
        const page = engine("html", { limits: { output } }).compile(source);
        const first = page.render(values);
        for (let use = 0; use < 6; use++) {
          expect(page.render(values)).toEqual(first);
        }
      }
    }
  });

  test("no text is read behind the limit when there are many", () => {
    const page = engine("html", { limits: { output: 20 } }).compile(
      "{{first_name}}{{first_name}}{{first_name}}{{first_name}}{{nickname}}",
    );
    for (let use = 0; use < 8; use++) {
      let reads = 0;
      const values = {
        first_name: "12345678",
        get nickname(): string {
          reads++;
          return "x";
        },
      };
      expect(page.render(values).problems[0].code).toBe("too-much");
      expect(reads).toBe(0);
    }
  });

  test("the text before an address stays when a branch before had an address of its own", () => {
    const source =
      '<a href="/{{if approved}}"><img src="/a.png">{{else}}{{first_name}}">go</a>{{/if}}<a href="/{{first_name}}">';
    const page = engine("html").compile(source);
    for (let use = 0; use < 6; use++) {
      expect(page.render({ approved: false, first_name: "ok" }).text).toBe(
        '<a href="/ok">go</a><a href="/ok">',
      );
    }
  });

  test("a path that does not start with / can go up behind an empty block", () => {
    const page = engine("html").compile('<a href="x{{if approved}}{{/if}}/../p">');
    for (let use = 0; use < 6; use++) {
      expect(page.render({ approved: true }).text).toBe('<a href="x/../p">');
    }
  });

  test("a link that is too long is wrong", () => {
    const site = (length: number): string => "https://school.example/".padEnd(length, "x");
    expect(text("{{site}}", { site: site(10_000) })).toHaveLength(10_000);
    expect(messages("{{site}}", { site: site(10_001) })).toEqual([
      'The value of "site" is not an address.',
    ]);
  });

  test("a link with a host name that is too long is wrong", () => {
    expect(text("{{site}}", { site: "https://学校.example/x" })).toBe("https://学校.example/x");
    const longest = `${"a.".repeat(126)}a`;
    for (const port of ["", ":443", ":65535"]) {
      expect(isLink(`https://${longest}${port}/x`)).toBeTrue();
      expect(isLink(`https://${longest}a${port}/x`)).toBeFalse();
    }
    expect(isLink(`https://${"学".repeat(254)}`)).toBeFalse();
    expect(isLink("https://[2001:db8::1]:8080/x")).toBeTrue();
    expect(messages("{{site}}", { site: `https://${"学".repeat(1000)}` })).toEqual([
      'The value of "site" is not an address.',
    ]);
  });

  test("many addresses are written quickly", () => {
    const page = engine("html").compile(
      '{{each s in students}}{{each p in s.papers}}<a href="/{{first_name}}">{{/each}}{{/each}}',
    );
    const papers = Array.from({ length: 220 }, () => "x");
    const students = papers.map((name) => ({ name, papers }));
    const start = performance.now();
    for (let use = 0; use < 4; use++) {
      const { length } = page.render({ first_name: "a b", students }).text;
      expect(length).toBe(220 * 220 * '<a href="/a%20b">'.length);
    }
    // Each takes some milliseconds, and more than a second when every address copies the text before it.
    expect(performance.now() - start).toBeLessThan(1000);
  });

  test("the text before an address counts for the length of the result", () => {
    const more = { limits: { output: 30 } };
    const page = engine("html", more).compile('{{first_name}}<a href="/x/{{nickname}}">');
    for (let use = 0; use < 6; use++) {
      const first_name = "x".repeat(15);
      expect(page.render({ first_name, nickname: "y" }).text).toHaveLength(30);
      expect(page.render({ first_name, nickname: "yy" }).problems[0].code).toBe("too-much");
    }
  });

  test("two items of a list cannot make a link to another site", () => {
    const list = { links: { list: { open: "yes-no" } }, v: "text" } as const;
    const page = templates({ ...place, names: list, output: "html" }).compile(
      '<a href="/safe{{each i in links}}{{if i.open}}"><a href="/{{else}}/{{/if}}{{/each}}{{v}}">',
    );
    for (let use = 0; use < 6; use++) {
      const values = { links: [{ open: true }, { open: false }], v: "school" };
      expect(page.render(values).ok).toBe(false);
      expect(page.render({ ...values, links: [{ open: true }] }).ok).toBe(true);
    }
  });

  test("a long host", () => {
    const start = (length: number): string =>
      `https://school.example:${"443".padStart(length - 23, "0")}/`;
    expect(start(300)).toHaveLength(301);
    for (const length of [299, 300, 301, 1999, 2000]) {
      const source = `${start(length)}{{first_name}}`;
      expect(text(source, { first_name: "x" }, "url")).toBe(`${start(length)}x`);
      expect(text(`<a href="${source}">`, { first_name: "x" }, "html")).toContain("/x");
    }
    expect(engine("url").check(`${start(2001)}{{first_name}}`).ok).toBe(false);
  });

  test("dots elsewhere in an address are fine", () => {
    const source = "https://school.example/{{first_name}}/x";
    expect(text(source, {}, "url", { missing: "empty" })).toBe("https://school.example//x");
    expect(text("/s/{{first_name}} ?a=1", { first_name: ".." }, "url")).toBe("/s/.. ?a=1");
    expect(text("/s?a=/{{first_name}}", { first_name: ".." }, "url")).toBe("/s?a=/..");
    expect(text("/s/a{{first_name}}?x={{first_name}}", { first_name: ".." }, "url")).toBe(
      "/s/a..?x=..",
    );
    expect(text("/s/{{first_name}}", { first_name: "\ud800" }, "url")).toBe("/s/%EF%BF%BD");
  });

  test("both ways to escape write the same", () => {
    const parts = ["&", "<", ">", '"', "'", "a", "é", "😀", "plain text ", ""];
    for (let round = 0; round < 2000; round++) {
      const one = Array.from({ length: round % 40 }, () => parts[Math.floor(Math.random() * 10)]);
      expect(escapeInJs(one.join(""))).toBe(escapeHtml(one.join("")));
    }
  });
});

describe("limits", () => {
  const students = Array.from({ length: 1000 }, () => ({ name: "x", papers: [] }));
  test("steps, also with nothing in the list", () => {
    const source = "{{each a in students}}{{each b in students}}{{/each}}{{/each}}";
    expect(messages(source, { students })).toEqual([
      "This template does more than 100000 steps with these values.",
    ]);
    const papers = Array.from({ length: 200_000 }, () => "x");
    expect(messages('{{papers as "list"}}', { papers })).toHaveLength(1);
  });

  test("a step is a tag that runs or an item that is visited", () => {
    const one = { limits: { steps: 1 } };
    expect(text("Hi {{first_name}}!", { first_name: "A" }, "text", one)).toBe("Hi A!");
    const source = "{{if approved}}{{else if waiting}}{{/if}}";
    expect(messages(source, { approved: false, waiting: true }, "text", one)).toHaveLength(1);
  });

  test("each fallback that is needed is a step", () => {
    const template = (steps: number): any =>
      engine("text", { limits: { steps } }).compile('{{nickname or first_name or "x"}}');
    for (let use = 0; use < 6; use++) {
      expect(template(1).render({ nickname: "a", first_name: "" }).text).toBe("a");
      expect(template(3).render({ first_name: "" }).text).toBe("x");
      expect(template(2).render({ first_name: "" }).problems[0].code).toBe("too-much");
    }
  });

  test("a list that is too long is not put together first", () => {
    const papers = ["x".repeat(6), "y".repeat(6)];
    expect(
      messages('{{papers as "list"}}', { papers }, "text", { limits: { output: 11 } }),
    ).toEqual(["The text has more than 11 characters."]);
  });

  test("the length of the result", () => {
    const more = { limits: { output: 10 } };
    const message = "The text has more than 10 characters.";
    expect(text("{{first_name}}", { first_name: "x".repeat(10) }, "text", more)).toHaveLength(10);
    expect(messages("{{first_name}}", { first_name: "x".repeat(11) }, "text", more)).toEqual([
      message,
    ]);
    expect(messages("{{first_name}}", { first_name: "&&&" }, "html", more)).toEqual([message]);
    expect(messages("12345678901", {}, "text", more)).toEqual([message]);
  });
});

describe("the engine", () => {
  test("check gives the template or the mistakes", () => {
    const good = engine("text").check("{{first_name}}");
    expect([good.ok, good.template.uses, good.warnings]).toEqual([true, ["first_name"], []]);
    const bad = engine("text").check("{{frist_name}}");
    expect([bad.ok, bad.mistakes[0].suggestion]).toEqual([false, "first_name"]);
  });

  test("compile throws with every mistake", () => {
    const compile = (): unknown => engine("text").compile("{{x}}\n{{y}}");
    expect(compile).toThrow(TemplateError);
    expect(compile).toThrow('1:3 There is no "x".\n2:3 There is no "y".');
  });

  test("one template can be rendered many times", () => {
    const template = engine("text").compile("{{each p in papers}}{{p}}{{/each}}");
    expect(template.render({ papers: ["a", "b"] }).text).toBe("ab");
    expect(template.render({ papers: ["c"] }).text).toBe("c");
  });

  test("wrong options throw", () => {
    expect(() => engine("text", { limits: { steps: 0 } })).toThrow(RangeError);
    expect(() => engine("text", { timeZone: "Moon" })).toThrow(RangeError);
    const plain = { names: { n: "number" }, output: "text", timeZone: "UTC" } as const;
    expect(() => templates({ ...plain, locale: "bad_locale" })).toThrow(RangeError);
    expect(() => engine("HTML" as Output)).toThrow('"output" is "HTML"');
    expect(() => engine("text", { missing: "reprot" })).toThrow('"missing" is "reprot"');
    expect(() => engine("text", { timeZone: undefined })).toThrow('"timeZone" is missing.');
    expect(() => engine("text", { locale: undefined })).toThrow('"locale" is missing.');
    expect(() => engine("text", { limits: { step: 1 } })).toThrow('There is no limit "step".');
    const forGroup = { formats: { all: { for: "group", write: String } } };
    expect(() => engine("text", forGroup)).toThrow('The format "all" is for group');
    const noWriter = { formats: { money: { for: "number" } } };
    for (const formats of [noWriter.formats, { money: null }, { money: undefined }]) {
      expect(() => engine("text", { formats })).toThrow(
        'The format "money" has no function "write".',
      );
    }
    const write = (): string => "";
    expect(() => engine("text", { formats: { date: { for: "date", write } } })).toThrow(TypeError);
    expect(() => engine("text", { formats: { 'a"b': { for: "date", write } } })).toThrow(TypeError);
  });

  test("no item is looked at when the steps are used up", () => {
    let looks = 0;
    const day = new Proxy(new Date(0), {
      get: () => {
        looks++;
        return () => 0;
      },
    });
    const template = templates({
      ...place,
      names: { days: { list: "date" } },
      output: "text",
      limits: { steps: 1 },
    }).compile("{{each day in days}}x{{/each}}");
    for (let use = 0; use < 10; use++) {
      expect(template.render({ days: [day] }).ok).toBe(false);
    }
    expect(looks).toBe(0);
  });

  test("no item is read when the steps are used up", async () => {
    const { source, steps, setup } = Made.partsOf(
      templates({
        ...place,
        names: { list: { list: "text" } },
        output: "text",
        limits: { steps: 3 },
      }).compile("{{each one in list}}{{/each}}"),
    )!;
    let reads = 0;
    const list = Object.defineProperties([], {
      length: { value: 60, writable: true },
    }) as string[];
    for (let index = 0; index < 60; index++) {
      Object.defineProperty(list, index, { get: () => (reads++, "x") });
    }
    const template = templates({
      ...place,
      names: { list: { list: "text" } },
      output: "text",
      limits: { steps: 3 },
    }).compile("{{each one in list}}{{/each}}");
    expect(renderOrdinary(source, steps, setup, { list }).ok).toBe(false);
    // One step is for the list itself.
    expect(reads).toBe(2);
    for (let use = 0; use < 8; use++) {
      reads = 0;
      expect(template.render({ list }).ok).toBe(false);
      // The functions leave, and the ordinary renderer says what is wrong: each reads two.
      expect(reads).toBeLessThanOrEqual(4);
    }
  });

  test("a template in use without functions keeps its steps", async () => {
    const template = engine("text").compile('{{papers as "list"}}');
    for (let use = 0; use < 6; use++) {
      template.render({ papers: ["a"] });
    }
    const { steps } = Made.partsOf(template)!;
    const before = new WeakSet([steps]);
    await Bun.sleep(1);
    Bun.gc(true);
    expect(before.has(Made.partsOf(template)!.steps)).toBe(true);
  });

  test("a list in one tag does not make other work run twice", () => {
    let written = 0;
    const formats = { count: { for: "text", write: (value: string) => (written++, value) } };
    const template = engine("text", { formats }).compile(
      '{{each s in students}}{{s.name as "count"}}{{/each}}{{papers as "list"}}',
    );
    for (let use = 1; use < 10; use++) {
      const values = { students: [{ name: "a", papers: [] }], papers: ["b"] };
      expect(template.render(values)).toEqual({ ok: true, text: "ab" });
      expect(written).toBe(use);
    }
    const students = Array.from({ length: 60 }, () => ({ name: "a", papers: [] }));
    const long = engine("text", { formats }).compile(
      '{{first_name as "count"}}{{each s in students}}{{s.name}}{{/each}}{{papers as "list"}}',
    );
    written = 0;
    expect(long.render({ first_name: "x", students, papers: ["b"] }).ok).toBe(true);
    expect(written).toBe(1);
  });

  test.each([
    ['{{first_name as "count"}}{{nickname or ""}}', "x"],
    ['{{first_name as "count"}}{{if approved}}{{nickname or ""}}{{/if}}', "x"],
    ['{{first_name as "count"}}{{each s in students}}{{s.note or ""}}{{/each}}', "x"],
    [
      '{{first_name as "count"}}{{each s in students}}{{s.name}}{{s.note or ""}}{{/each}}',
      `x${"a".repeat(60)}`,
    ],
  ])("an empty fallback does not make other work run twice: %s", (source, text) => {
    let written = 0;
    const optional = { kind: "text", optional: true } as const;
    const template = templates({
      names: {
        first_name: "text",
        nickname: optional,
        approved: "yes-no",
        students: { list: { name: "text", note: optional } },
      },
      output: "html",
      locale: "en-US",
      timeZone: "UTC",
      formats: { count: { for: "text", write: (value: string) => (written++, value) } },
    }).compile(source);
    const students = Array.from({ length: 60 }, () => ({ name: "a" }));
    for (let use = 1; use < 10; use++) {
      expect(template.render({ first_name: "x", approved: true, students })).toEqual({
        ok: true,
        text,
      });
      expect(written).toBe(use);
    }
  });

  test("nothing of the host runs more than twice in one render", () => {
    const names = {
      first_name: "text",
      nickname: "text",
      students: { list: { name: "text", papers: { list: { name: "text" } } } },
    } as const;
    const source =
      "{{first_name}}{{each s in students}}{{s.name}}{{each p in s.papers}}{{p.name}}{{/each}}{{/each}}{{nickname}}";
    // The last name is missing at the end, in the list, or in the list in it.
    for (const wrong of ["end", "list", "inner list"]) {
      for (const [outer, inner] of [
        [49, 1],
        [51, 1],
        [2, 51],
        [51, 51],
      ] as const) {
        const counts = { prefix: 0, list: 0, item: 0, inner: 0 };
        const papers = Array.from({ length: inner }, (_, index) => ({
          get name() {
            counts.inner++;
            return wrong === "inner list" && index === inner - 1 ? "" : "p";
          },
        }));
        const students = Array.from({ length: outer }, (_, index) => ({
          get name() {
            counts.item++;
            return wrong === "list" && index === outer - 1 ? "" : "s";
          },
          papers: index === outer - 1 ? papers : [{ name: "p" }],
        }));
        const values = {
          get first_name() {
            counts.prefix++;
            return "x";
          },
          nickname: wrong === "end" ? "" : "y",
          get students() {
            counts.list++;
            return students;
          },
        };
        // A new template each time, so that it is the first use.
        const first = templates({ names, output: "text", ...place }).compile(source);
        const result = first.render(values);
        expect(result.ok ? [] : result.problems.map((one) => one.code)).toEqual(["missing-value"]);
        expect(counts.prefix).toBe(1);
        expect(counts.list).toBe(1);
        expect(counts.item).toBeLessThanOrEqual(2 * outer);
        expect(counts.inner).toBeLessThanOrEqual(2 * inner);
      }
    }
  });

  test("functions for a long list in another list are made once", () => {
    const template = engine("html").compile(
      "{{each s in students}}{{each p in s.papers}}{{p}}{{/each}}{{/each}}",
    );
    const { source, steps, setup } = Made.partsOf(template)!;
    for (const [count, wanted] of [
      [50, 0],
      [51, 1],
    ] as const) {
      const papers = Array.from({ length: count }, () => "a&b");
      const values = { students: Array.from({ length: 30 }, () => ({ name: "x", papers })) };
      let made = 0;
      const { rendered } = renderLong(source, steps, setup, values, (step, how, isInAddress) => {
        made++;
        return makeLongList(step, how, isInAddress);
      });
      expect(made).toBe(wanted);
      expect(rendered).toEqual(renderOrdinary(source, steps, setup, values));
    }
  });

  test.each([
    '<a href="/s{{each s in students}}">xxxxxxxxxxxxxxxxxxxx<a href="/s{{/each}}',
    '<a href="/s{{each s in students}}"><a href="/x{{/each}}{{first_name}}',
  ])("all text counts when a list ends an address and starts another one: %s", (source) => {
    const students = Array.from({ length: 60 }, () => ({ name: "x" }));
    const values = { students, first_name: "z".repeat(400) };
    const [exact, short] = [0, 1].map((less) => {
      const all = text(source, values, "html").length;
      return engine("html", { limits: { output: all - less } }).compile(source);
    });
    for (let use = 0; use < 8; use++) {
      expect(exact.render(values).ok).toBeTrue();
      expect(short.render(values).problems[0].code).toBe("too-much");
    }
  });

  test.each(["{{s.name}}", "ab"])("no item is read behind the limit in an address: %s", (body) => {
    const source = `0123456789<a href="/{{each s in students}}${body}{{/each}}">`;
    const template = engine("html", { limits: { output: 23 } }).compile(source);
    for (const length of [4, 60]) {
      for (let use = 0; use < 8; use++) {
        let last = 0;
        const students = Array.from({ length }, () => ({ name: "ab" }));
        const seen = new Proxy(students, {
          get: (all, key) => {
            last = Math.max(last, typeof key === "string" && /^\d+$/.test(key) ? Number(key) : 0);
            return Reflect.get(all, key);
          },
        });
        expect(template.render({ students: seen }).problems[0].code).toBe("too-much");
        expect(last).toBe(1);
      }
    }
  });

  test("a long list is written like a short one, whatever is around it", () => {
    const sources = [
      "{{first_name}}{{each s in students}}<b>{{s.name}}</b>{{/each}}{{nickname}}",
      '<a href="https://school.example/{{first_name}}?x={{each s in students}}{{s.name}}.{{/each}}{{nickname}}">x</a>',
      '<a href="https://school.example/{{each s in students}}{{s.name}}/{{/each}}">{{nickname or "-"}}</a>',
      '{{if approved}}{{each s in students}}<a href="https://school.example/{{s.name}}">{{first_name}}</a>{{/each}}{{else}}x{{/if}}',
      '{{each s in students}}{{s.papers as "list"}}{{/each}}{{each s in students}}{{s.name}}{{/each}}',
      "{{each s in students}}{{s.name}}{{each t in students}}{{t.name}}{{s.name}}{{/each}}{{/each}}",
      "{{nickname}}{{each s in students}}{{s.name}}{{/each}}{{nickname}}",
    ];
    for (const source of sources) {
      for (const limits of [{}, { steps: 100 }, { output: 300 }, { steps: 6000, output: 9000 }]) {
        for (const missing of ["report", "empty"] as const) {
          const make = () => engine("html", { limits, missing }).compile(source);
          const { source: text, setup, steps } = Made.partsOf(make())!;
          for (const odd of ["Ann", "a&b c", "..", "", 1]) {
            for (const count of [50, 51, 70]) {
              const students = Array.from({ length: count }, (_, index) => ({
                name: index === count - 2 ? odd : "Bob",
                papers: ["p"],
              }));
              const values = { first_name: "Eve", approved: true, students };
              const wanted = renderOrdinary(text, steps, setup, values);
              const template = make();
              expect(template.render(values)).toEqual(wanted);
              expect(template.render(values)).toEqual(wanted);
            }
          }
        }
      }
    }
  });

  test("a number is compared as a number", () => {
    const source = "{{grade}} {{if grade is 1}}student{{else}}students{{/if}}";
    const template = engine("text").compile(source);
    const zero = engine("text").compile("{{if grade is not 0}}some{{else}}none{{/if}}");
    const less = engine("text").compile("{{if grade is -0.5}}half{{/if}}");
    for (let use = 0; use < 6; use++) {
      expect(template.render({ grade: 1 }).text).toBe("1 student");
      expect(template.render({ grade: 2 }).text).toBe("2 students");
      expect(zero.render({ grade: 0 }).text).toBe("none");
      expect(zero.render({ grade: -0 }).text).toBe("none");
      expect(zero.render({ grade: 3 }).text).toBe("some");
      expect(less.render({ grade: -0.5 }).text).toBe("half");
      // Text is never taken for a number.
      expect(zero.render({ grade: "0" }).problems[0].code).toBe("wrong-value");
    }
  });

  test("everything in a group that is missing is missing", () => {
    const template = engine("text").compile('{{family.teacher.name or "nobody"}}');
    for (let use = 0; use < 6; use++) {
      for (const family of [undefined, null, ""]) {
        expect(template.render({ family })).toEqual({ ok: true, text: "nobody" });
      }
      expect(template.render({ family: "x" }).ok).toBe(false);
    }
  });

  test("a long link is looked at once, however often it is used", () => {
    const host = Array.from({ length: 250 }, (_, at) => String.fromCodePoint(0x4e00 + at * 71));
    const links = [host.join(""), host.toReversed().join("")].map((one) => `https://${one}/`);
    const names = { items: { list: "text" }, site: "link", other: "link" };
    const template = engine("text", { names }).compile(
      `{{each item in items}}${"{{if site}}{{/if}}{{if other}}{{/if}}".repeat(300)}{{/each}}`,
    );
    const items = Array.from({ length: 100 }, () => "a");
    const start = performance.now();
    for (let use = 0; use < 3; use++) {
      const values = { items, site: links[0], other: links[1] };
      expect(template.render(values)).toEqual({ ok: true, text: "" });
      // What one render knows does not make another link right.
      expect(template.render({ ...values, site: `${links[0]} x` }).ok).toBe(false);
    }
    // Looking at them each time takes more than 20 seconds.
    expect(performance.now() - start).toBeLessThan(2000);
  });

  test("nothing of a link stays when a format throws", () => {
    let isBroken = false;
    const loud = {
      for: "text",
      write: (value: string) => {
        if (isBroken) {
          throw new Error("broken");
        }
        return value;
      },
    };
    const names = { site: "link", name: "text" };
    const template = engine("text", { names, formats: { loud } }).compile(
      '{{site}}{{name as "loud"}}',
    );
    const values = { site: "mailto:ann@example.org", name: "Ann" };
    const parsed = spyOn(URL, "canParse");
    try {
      for (let use = 0; use < 6; use++) {
        isBroken = true;
        expect(() => template.render(values)).toThrow("broken");
        isBroken = false;
        parsed.mockClear();
        expect(template.render(values).ok).toBe(true);
        expect(parsed).toHaveBeenCalledTimes(1);
      }
    } finally {
      parsed.mockRestore();
    }
  });

  test("a comparison with a long text counts its length", () => {
    const long = "x".repeat(5000);
    const steps = (most: number) =>
      engine("text", { limits: { steps: most } })
        .compile(`{{if first_name is "${long}" or "y"}}a{{/if}}`)
        .render({ first_name: "y" }).ok;
    expect([steps(6), steps(7)]).toEqual([false, true]);
  });

  test("a very wide template gets its functions without trouble", () => {
    const wide = engine("text", { limits: { source: 1_000_000 } }).compile(
      "{{grade}}".repeat(60_000),
    );
    const start = performance.now();
    for (let use = 0; use < 6; use++) {
      expect(wide.render({ grade: 1 })).toEqual({ ok: true, text: "1".repeat(60_000) });
    }
    expect(performance.now() - start).toBeLessThan(1000);
  });

  test.each([
    "abc{{nickname}}",
    "{{first_name}}{{nickname}}",
    "abc{{if approved}}{{/if}}",
    "abc{{each s in students}}{{/each}}",
  ])("nothing is read when the text is too long already: %s", (source) => {
    const template = engine("html", { limits: { output: 5 } }).compile(`>>>${source}`);
    const late = (): never => {
      throw new Error("read too late");
    };
    const values = {
      first_name: "&",
      get nickname() {
        return late();
      },
      get approved() {
        return late();
      },
      get students() {
        return late();
      },
    };
    for (let use = 0; use < 10; use++) {
      expect(template.render(values).problems[0].code).toBe("too-much");
    }
  });

  test("a template that kept only its text reads it again", async () => {
    const all = Array.from({ length: 200 }, (_, index) =>
      engine("text").compile(`{{first_name}} ${index}`),
    );
    // What a `WeakRef` holds stays until the running work is done.
    await Bun.sleep(1);
    Bun.gc(true);
    for (const [index, template] of all.entries()) {
      expect(template.render({ first_name: "Ann" })).toEqual({ ok: true, text: `Ann ${index}` });
      expect(template.render({}).ok).toBe(false);
    }
  });

  test("a template that is not in use lets go of its steps", async () => {
    const all = Array.from({ length: 200 }, (_, index) =>
      engine("text").compile(`{{if approved}}{{first_name}}{{/if}} ${index}`),
    );
    const before = new WeakSet(
      all.map((template) => {
        template.render({ first_name: "Ann", approved: true });
        return Made.partsOf(template)!.steps;
      }),
    );
    await Bun.sleep(1);
    Bun.gc(true);
    // One or two can still be on the stack.
    const kept = all.filter((template) => before.has(Made.partsOf(template)!.steps));
    expect(kept.length).toBeLessThan(20);
  });

  test("the types of the values follow the names", () => {
    const template = templates({ names, output: "text", ...place }).compile("x");
    const values = {
      first_name: "x",
      approved: true,
      start_date: new Date(0),
      grade: 1,
      status: "paid",
      site: "https://school.example",
      body: "",
      papers: [],
      students: [{ name: "x", papers: ["y"] }],
    } as const;
    expect(template.render(values).ok).toBe(true);
    // @ts-expect-error a choice that was not declared
    template.render({ ...values, status: "gone" });
    // @ts-expect-error an item without its name
    template.render({ ...values, students: [{ papers: [] }] });
    const formats = { upper: { for: "number", write: (value: string) => value } } as const;
    // @ts-expect-error a format that wants another kind than it is for
    templates({ names, output: "text", ...place, formats });
    // @ts-expect-error a name that is left out
    template.render({ first_name: "x" });
  });
});
