# Wordbrace: design

Status: approved by the owner on 2026-12-23, and on npm since 2026-12-24. [The brief](brief.md) has the goals, and the
name, which is settled.

## Summary

- **Build it.** No engine that was found does all of what the brief asks. The closest finished
  alternative is LiquidJS with a checker of our own. For the e-mails of one CMS that would be good enough;
  it falls short on simplicity, on clear messages, on size and on speed.
- **Syntax:** double braces, plain names and words instead of signs. A list names its item,
  `{{each student in students}}`.
- **Safety:** a template can only reach names that the host declared. Escaping follows the output and
  cannot be switched off inside a template.
- **Speed:** a throwaway experiment without `new Function` was faster than the engines tested that also
  work without it, and slower than Tempura, which generates code, at repeated use.

## 1. Syntax

There are four tags. Everything else is plain text.

| Tag                    | Written as                                                   |
| ---------------------- | ------------------------------------------------------------ |
| Value                  | `{{first_name}}`, `{{family.teacher.name}}`                  |
| Value with more to say | `{{start_date as "long date"}}`, `{{first_name or "there"}}` |
| Condition              | `{{if approved}} … {{else if waiting}} … {{else}} … {{/if}}` |
| List                   | `{{each student in students}} … {{else}} … {{/each}}`        |

Rules:

- `if` asks one question: is this yes, or is it filled in? `{{if not approved}}` turns it around.
- `{{if status is "paid"}}` and `{{if status is not "paid"}}` compare with one fixed text, and `{{if count is 1}}` with
  one fixed number, so that a text can say "1 student" and "2 students".
- `{{if status is "paid" or "free"}}` compares with some texts or numbers, and one of them is enough. With `is not`, it is
  true when the value is none of them. There is no "and", no "or" between conditions and no greater-than: the host gives
  such an answer a name.
- `as` comes before `or`: `{{start_date as "long date" or "a date we will send you"}}`. After `or` comes
  text in quotes or another name, and more can follow: `{{nickname or first_name or "there"}}`.
- `{{else}}` in a list is used when the list is empty.
- A line that holds only `if`, `else`, `each` or a closing tag leaves no empty line behind.
- To print braces, put them in quotes: `{{"{{"}}`.
- [The exact rules](#the-exact-rules) say the rest.

Left out on purpose: calculations, templates that load others, comments, variables made in a template, and
a tag that turns escaping off.

### Why a list names its item

The draft had `{{each students}}` with `{{name}}` inside, as Goatee does. Then `{{name}}` means the student
inside the list and possibly the family outside it, and a copied line changes its meaning without a
warning. With `{{each student in students}}` a name means the same everywhere, lists inside lists need no
special sign, and a list of plain texts works the same way: `{{each paper in papers}}{{paper}}{{/each}}`.
The cost is a few more letters.

### Example 1: an e-mail with a list

Goatee:

```html
<p>Hello {{:first_name}}{{%first_name}}{{?}}there{{/first_name}},</p>
<ul>
  {{#students}}
  <li>{{%name}}, grade {{%grade}}, with {{%teacher.name}}</li>
  {{/students}}
</ul>
```

Proposed:

```html
<p>Hello {{first_name or "there"}},</p>
<ul>
  {{each student in students}}
  <li>{{student.name}}, grade {{student.grade}}, with {{student.teacher.name}}</li>
  {{/each}}
</ul>
```

In Goatee, forgetting one `%` puts unescaped text into the page.

### Example 2: an e-mail with a condition

Goatee:

```text
{{:approved}}
Your place is confirmed. School starts on {{start_date}}.
{{?}}
We still need: {{#missing_papers}}{{@data}}{{!@last}}, {{/last}}{{/missing_papers}}.
{{/approved}}
```

Proposed:

```text
{{if approved}}
Your place is confirmed. School starts on {{start_date as "long date"}}.
{{else}}
We still need: {{missing_papers as "list"}}.
{{/if}}
```

`"list"` writes "birth certificate and photo".

### Example 3: the title of a record

Goatee: `{{last_name}}, {{first_name}} ({{grade}})`

Proposed: `{{last_name}}, {{first_name}} ({{grade}})`

They are the same. A plain value needs nothing new.

### Example 4: a link

Goatee: `https://school.example/search?name={{%%last_name}}`

Proposed: `https://school.example/search?name={{last_name}}`

The host says that this template makes a web address, so the value is encoded: `O'Neil & Lee` becomes
`O%27Neil%20%26%20Lee`. The same happens inside `href="…"` in an HTML template.

### What the mistakes say

Every mistake has a line, a column, a code for programs and a sentence for people. All mistakes are
reported together. "Goatee" is what version 2.0.2 does with the same mistake in its own style; an empty cell has no
equivalent.

| Written                                  | Message                                                                              | Goatee                       |
| ---------------------------------------- | ------------------------------------------------------------------------------------ | ---------------------------- |
| `{{frist_name}}`                         | There is no "frist_name". Did you mean "first_name"?                                 | Prints nothing               |
| `{{student.nmae}}` in the list           | "student" has no "nmae". Did you mean "student.name"?                                | Prints nothing               |
| `{{name}}` in the list                   | There is no "name" here. Did you mean "student.name"?                                | Correct in Goatee            |
| `{{student.name}}` after `{{/each}}`     | "student" only exists between {{each student in students}} and its {{/each}}.        | Prints nothing               |
| `{{if approved}}` and no end             | This {{if approved}} is never closed. Add {{/if}} where it should end.               | Accepted                     |
| `{{each student in students}} … {{/if}}` | This closes an "if", but the open block is {{each student in students}} from line 2. | Accepted                     |
| `{{students}}`                           | "students" is a list. Use {{each student in students}} … {{/each}}.                  | Prints nothing               |
| `{{approved}}`                           | "approved" is yes or no and cannot be printed. Use {{if approved}} … {{/if}}.        | Prints "true"                |
| `{{first_name as "long date"}}`          | "long date" is for dates, and "first_name" is text.                                  |                              |
| `{{start_date as "longdate"}}`           | There is no format "longdate". Did you mean "long date"?                             |                              |
| `{{if status is "payed"}}`               | "status" is never "payed". It can be "open" or "paid". Did you mean "paid"?          |                              |
| `{{first name}}`                         | "first name" is two words. A name is one word.                                       | Prints the name in odd signs |
| `{{first_name` and no end                | This tag is never closed. Add }} after first_name.                                   | Prints the name in odd signs |
| `{{nickname}}`, which can be missing     | Warning: "nickname" can be missing. Add a fallback, such as {{nickname or "…"}}.     |                              |
| `<a href={{link}}>`                      | Put quotes around the value of "href".                                               |                              |
| `<script>` with a name inside            | Names cannot be used inside `<script>`.                                              |                              |

A warning does not block. It is not given inside `{{if nickname}}`, because there the name is filled in.

### The exact rules

**Tags.** A tag starts with `{{` and ends at the first `}}` outside quotes, on the same line. Quoted text
stands between two `"` and can hold anything except `"` and a line break; curly quotes from a word
processor are a mistake with its own message. A name is a letter or `_`, then letters, digits and `_`, from
the English alphabet. Capitals matter. These words cannot be names: `if`, `else`, `each`, `in`, `as`, `or`,
`is`, `not`. A host that declares one gets an error when it makes the engine.

**Conditions.** `is` works only for text and choice, with a text in quotes, and for a number, with a number such as `2`,
`-1` or `0.5`. For other kinds it is a mistake, and so is a number that is too large for JavaScript. More texts or
numbers can follow, each after `or`, and each is checked.

| Kind             | `{{if name}}` is true when                                 | `is` |
| ---------------- | ---------------------------------------------------------- | ---- |
| yes-no           | the value is `true`                                        | no   |
| text, choice     | it is not empty; the text "no" is filled in, so it is true | yes  |
| number           | there is a number, and 0 is one                            | yes  |
| date, link, html | there is a value                                           | no   |
| list             | it has at least one item                                   | no   |
| group            | the group is there                                         | no   |

**Missing** means absent, `null` or empty text. A name inside a missing group is missing.

| Where                 | What a missing value does                                                                          |
| --------------------- | -------------------------------------------------------------------------------------------------- |
| Printed, with `or`    | The next one is used. If all are missing, it counts as printed without `or`.                       |
| Printed, without `or` | `missing: "report"` gives a problem and no text; `missing: "empty"` prints nothing.                |
| In `if`               | Counts as no; `is not` is then true. A yes-no that is not `optional` is reported, as when printed. |
| In `each`             | Uses `{{else}}`. A list that is absent and not `optional` is reported, as when printed.            |

`optional` changes the type of the values, the warning when a template is checked, and those last two rows.
Text in quotes is always there, so `{{nickname or ""}}` says that nothing may stand there.
A format after `as` is used for the first name only; a name after `or` is written in its kind's usual way.

**List items.** The item's name exists only between `{{each …}}` and its `{{else}}` or `{{/each}}`. It must
differ from every declared top-level name and from the items of the lists around it.

**`uses`** holds the full declared path of every name in the template, in every branch, condition, list and
fallback, once each, in alphabetical order. An item counts as its list. For example:

```text
{{each child in children}}{{child.name or family_name}}:
{{each paper in child.papers}}{{paper}}{{/each}}{{/each}}
```

uses `["children", "children.name", "children.papers", "family_name"]`. `{{children.name as "list"}}` uses
`["children", "children.name"]`.

## 2. Existing engines

Checked on 2026-12-22, in the newest versions. Sizes were measured here: minified by `bun build`, then
gzip, with everything the package exports. Downloads are npm's for one week. Alphabetical.

| Engine                         | Runs in a Worker from stored text | Checks known names                              | Escapes HTML   | Limits on work      | Size          | Last release | Downloads  |
| ------------------------------ | --------------------------------- | ----------------------------------------------- | -------------- | ------------------- | ------------- | ------------ | ---------- |
| @huggingface/jinja 0.5.13      | yes                               | no                                              | no             | none seen           | 15.4 kB       | 2026-11      | 6,126,102  |
| bonsai-js 1.4.1                | yes                               | **yes**, with suggestions and kinds             | no             | yes                 | 75.1 kB       | 2026-11      | 284        |
| Eta 4.6.1                      | no                                | no                                              | yes            | no: runs JavaScript | 5.1 kB        | 2026-12      | 12,600,489 |
| Goatee 2.0.2                   | yes, except function calls        | no                                              | only with `%`  | no: runs JavaScript | 3.5 kB        | 2023-07      | 116        |
| Handlebars 4.7.10              | no; yes if compiled in a build    | when it runs, with `strict`                     | yes            | none seen           | 32.3 kB       | 2026-10      | 60,315,096 |
| LiquidJS 10.31.1               | yes                               | lists the names; the host compares them         | with a setting | yes, with settings  | 25.6 kB       | 2026-12      | 4,633,348  |
| MiniJinja (minijinja-js 3.1.0) | not tried                         | lists the names                                 | with a setting | yes, with a setting | 326 kB (WASM) | 2026-11      | 6,908      |
| model-language 1.1.0           | yes                               | **yes**, with suggestions, but not inside lists | no             | none seen           | 9.5 kB        | 2026-07      | 65         |
| Mustache 4.2.0                 | yes                               | no                                              | yes            | none seen           | 2.8 kB        | 2021-03      | 26,685,729 |
| Tempura 1.0.1                  | no; yes if compiled in a build    | no                                              | yes, not `>`   | no: runs JavaScript | 2.5 kB        | 2026-10      | 303,729    |

"Runs in a Worker" was tried in `workerd` 1.20261217.1 with a template that arrives in a request.

Four came close:

- **model-language** was made for text for AI models, by people without programming experience. Its syntax
  is almost our draft, and it suggests the right name. It is not safe or strict enough: a mistyped name
  inside a list is not reported, `{{constructor}}` prints JavaScript's own `Object`, HTML is not escaped,
  a stray `{{/if}}` and an unfinished tag are printed as text without a mistake, and three nested lists of
  300 items produced 270 million characters. One company makes it, and its repository has had no change
  since July.
- **bonsai-js** has the best checker that was found. It is a language for calculations. A list is
  `${students.map("- " + .name).join("\n")}`, which staff will not write. It does not escape HTML.
- **LiquidJS** is the strongest finished engine: well maintained, with limits, and with a list of the names
  that a template uses. A checker would still be ours: it has to follow list items to their list, know the
  kinds, suggest names, and refuse most tags and filters. `{{ first name }}` is accepted and prints nothing.
- **Templane**, which adds checks to Handlebars, was read about and not tried. Its documentation describes
  checking the data against a schema before rendering, and Handlebars itself generates code.

### If we do not build

LiquidJS with a small checker would be the choice. It is safe enough with its settings, and proven. We
would keep its syntax (`{% for student in students %}`, `{{ first_name | default: "there" }}`), its 25.6 kB,
and a checker that depends on a part of LiquidJS that its documentation calls experimental.

## 3. Speed

[The benchmark rules](benchmark-rules.md) were committed before anything was measured. What follows
is from before the engine was built.

### Exploratory run

This run shows how much there is to win. It does not follow all the rules: two templates, Bun only, no
memory, and LiquidJS without its limits. The throwaway is about 60 lines that only know values, `or`,
`if` and `each`. It has a limit on work, and it does not check names or follow HTML context, so the real
engine will do more work than it does.

Renders per second, one at a time; the middle of 3 runs. Bun 1.5.0, Intel Core Ultra 7 270K Plus.
Ordered by the last column, best first.

| Engine                  | Works without `new Function` | Title, repeated ↑ | Title, first use ↑ | List of 10, first use ↑ | List of 10, repeated ↑ |
| ----------------------- | ---------------------------- | ----------------- | ------------------ | ----------------------- | ---------------------- |
| **Throwaway**           | yes                          | 6,700,000         | 1,570,000          | 377,000                 | 731,000                |
| _Hand-written function_ | not an engine                | 16,100,000        |                    |                         | 1,290,000              |
| Tempura                 | no                           | 8,160,000         | 903,000            | 312,000                 | 1,050,000              |
| Eta                     | no                           | 4,960,000         | 636,000            | 237,000                 | 758,000                |
| Mustache                | yes                          | 3,310,000         | 563,000            | 137,000                 | 427,000                |
| Handlebars              | no                           | 2,470,000         | 35,600             | 10,200                  | 415,000                |
| LiquidJS                | yes                          | 1,840,000         | 409,000            | 79,100                  | 160,000                |
| Goatee                  | yes                          | 552,000           | 534,000            | 123,000                 | 123,000                |

Goatee generates code only for tags that call a function, and these templates have none.
model-language and @huggingface/jinja did not escape HTML, so they did less work and are not in the table.
Even so, the throwaway was faster than both in all four columns. The throwaway ran twice under two names,
and the two differed by up to 3%.

An earlier version of this table had higher numbers. Bun can return a long text as a chain of pieces and join
them only when somebody reads it, and that joining was not timed. Now every engine has to finish its text.

What it shows:

- Without `new Function` there is room to be faster than the engines that also work without it: here about
  1.7 times as fast as Mustache and 4.6 times as fast as LiquidJS for the repeated list.
- At repeated use, generated code stays ahead: Tempura was 1.4 times as fast as the throwaway for the list,
  and Eta was about equal. [The build step](#templates-that-are-known-when-the-program-is-built) closes that gap.
- At first use, the throwaway was the fastest in both templates.
- A speed goal that we can state honestly is "the fastest for stored templates, where no code can be
  generated", and "as fast as Tempura" for templates that are built.

### Ideas from Rust engines

Sailfish, Askama, Maud and Markup turn templates into Rust while the program is built, so most of their
speed belongs to our build step. Ramhorns, MiniJinja and TinyTemplate read templates while running, as
Wordbrace must. Their sources were read, and what can exist in JavaScript was tried in the throwaway.

| Idea                                                                | From                              | Result here            | Use it?                                  |
| ------------------------------------------------------------------- | --------------------------------- | ---------------------- | ---------------------------------------- |
| Keep the text before a tag together with that tag                   | Ramhorns                          | no clear change alone  | yes, the next three build on it          |
| Do not escape values that cannot need it, such as numbers           | Askama                            | part of the gain below | yes: the host already gives the kinds    |
| Join the end of a list item with the start of the next              | Sailfish                          | part of the gain below | yes                                      |
| Short and long texts are searched for `&` and `<` in different ways | Sailfish                          | part of the gain below | yes                                      |
| One flat list of steps in place of functions in functions           | Ramhorns, MiniJinja, TinyTemplate | no gain                | no                                       |
| Count work in steps and in characters, with one budget              | MiniJinja                         | not timed              | yes, as the limits here do               |
| Reserve room for the result, and compare 8 to 32 characters at once | Sailfish, Askama                  | JavaScript cannot      | in Bun, `Bun.escapeHTML` does the second |

All ideas marked "part of the gain", with two values written at once, against the first throwaway. Middle of 3
runs, per second:

|                         | First throwaway | With the ideas | Change     |
| ----------------------- | --------------- | -------------- | ---------- |
| Title, repeated ↑       | 7,250,000       | 7,910,000      | 9% faster  |
| Title, first use ↑      | 1,620,000       | 1,450,000      | 11% slower |
| List of 10, repeated ↑  | 782,000         | 877,000        | 12% faster |
| List of 10, first use ↑ | 361,000         | 331,000        | 8% slower  |

First use is slower because the template is first read into a tree. The real engine needs that tree to check
names, so its first use will be closer to the second column.

The largest find is not from Rust. For a text of about 1,000 characters, `Bun.escapeHTML` was about 1.6 times as
fast as the best JavaScript function tried when nothing needed escaping, and about 2.5 times when much did.
Wordbrace can use it in Bun and its own function elsewhere. Both must write `'` as `&#x27;`, so that the result
is the same everywhere.

### Templates that are known when the program is built

A template in a config or in code does not change until the next build. Then the build can turn each one into
its own JavaScript function, with only the checks, escaping and formats that this template needs. No template
is read while running, and `new Function` is not used. A template that staff change in a database is not known
at that time and is read while running. Both ways use the same syntax, the same checker and the same tests, and
must give the same text.

This was tried with a throwaway that writes such functions. They keep the check for own properties and the
limits. Repeated use, per second, the middle of 3 runs. The compiled program was made with
`bun build --compile --aot` and does not allow code from text.

|                                     | Title, Bun ↑ | List of 10, Bun ↑ | Title, compiled program ↑ | List of 10, compiled program ↑ |
| ----------------------------------- | ------------ | ----------------- | ------------------------- | ------------------------------ |
| **Function from the build**         | 9,690,000    | 1,230,000         | 8,860,000                 | 1,330,000                      |
| Read while running, with the ideas  | 8,740,000    | 957,000           | 9,460,000                 | 1,070,000                      |
| Read while running, first throwaway | 6,730,000    | 807,000           | 7,800,000                 | 898,000                        |
| Mustache                            | 3,350,000    | 452,000           | 4,850,000                 | 497,000                        |
| LiquidJS                            | 1,940,000    | 165,000           | 1,120,000                 | 123,000                        |

- For the list, the built function was 1.2 to 1.3 times as fast as the better throwaway that reads while
  running. For the title in the compiled program it was 6% slower than that one.
- In a separate run in Bun, it was about as fast as Tempura for the list, and 1.1 times as fast for the title.
- The other gains are not in the table: nothing is read at first use, and a program with only built templates
  does not contain the reader and the checker.

Cloudflare can also load new code while a Worker runs, with Dynamic Workers. That starts another Worker for the
template and is billed apart, which is too much for a short text. It is not part of this design.

## 4. The programming interface

One function makes an engine from the names, and one method checks a template. What it returns can render.

```ts
import { templates } from "wordbrace";

const welcome = templates({
  output: "html",
  names: {
    first_name: { kind: "text", optional: true },
    approved: "yes-no",
    start_date: "date",
    status: { kind: "choice", of: ["open", "paid"] },
    students: {
      list: { name: "text", grade: "number", teacher: { name: "text" } },
    },
  },
  locale: "en-US",
  timeZone: "America/Denver",
});

// When somebody saves the template
const checked = welcome.check(source);
if (!checked.ok) return checked.mistakes;

// Which names it uses, before it runs: ["first_name", "students", "students.name"]
checked.template.uses;

// When the e-mail is sent
const result = checked.template.render(values);
if (!result.ok) holdBack(result.problems);
else send(result.text);
```

```ts
declare function templates<const N extends Names>(options: Options<N>): Engine<N>;

type Kind = "text" | "number" | "yes-no" | "date" | "link" | "html";

type NameSpec =
  | Kind
  | { kind: Kind; optional?: boolean }
  | { kind: "choice"; of: readonly string[]; optional?: boolean }
  | { list: NameSpec; optional?: boolean } // a list of anything
  | { group: Names; optional?: boolean } // names behind a dot
  | Names; // short for a group that is always there

interface Names {
  readonly [name: string]: NameSpec;
}

interface Options<N extends Names> {
  names: N;
  output: "text" | "line" | "html" | "url";
  locale: string;
  timeZone: string;
  missing?: "report" | "empty"; // default: "report"
  formats?: Record<string, Format>;
  limits?: Partial<Limits>;
  keep?: number; // templates that the engine remembers: 500
}

interface Format {
  for: Kind | "list"; // "list": a list of text, numbers or choices, never of groups
  write(value: unknown, context: { locale: string; timeZone: string }): string;
}

interface Limits {
  source: number; // characters in a template: 100,000
  depth: number; // blocks inside blocks: 10
  steps: number; // tags run and list items visited in one render: 100,000
  output: number; // characters in a result: 1,000,000
}

interface Engine<N extends Names> {
  check(source: string): Checked<N>;
  compile(source: string): Template<N>; // throws; for templates in code
}

type Checked<N extends Names> =
  | { ok: true; template: Template<N>; warnings: Problem[] }
  | { ok: false; mistakes: Problem[]; warnings: Problem[] };

interface Template<N extends Names> {
  readonly uses: readonly string[];
  render(values: ValuesOf<N>): { ok: true; text: string } | { ok: false; problems: Problem[] };
}

// The values that go with the names
type ValuesOf<N> = { [K in Exclude<keyof N, Optional<N>>]: ValueOf<N[K]> } & {
  [K in Optional<N>]?: ValueOf<N[K]> | null;
};
type Optional<N> = { [K in keyof N]: N[K] extends { optional: true } ? K : never }[keyof N];
type ValueOf<S> = S extends Kind
  ? KindValues[S]
  : S extends { kind: "choice"; of: readonly (infer C)[] }
    ? C
    : S extends { kind: infer K extends Kind }
      ? KindValues[K]
      : S extends { list: infer L }
        ? readonly ValueOf<L>[]
        : S extends { group: infer G }
          ? ValuesOf<G>
          : ValuesOf<S>;
interface KindValues {
  text: string;
  number: number;
  "yes-no": boolean;
  date: Date | string; // a string is "2027-01-05" or a full ISO time with its offset
  link: string;
  html: string;
}

interface Problem {
  code: string; // "unknown-name", "wrong-kind", "not-closed", "missing-value", "too-much", …
  message: string; // for people
  start: number; // where it is in the template, from 0
  length: number;
  line: number; // the same place for people, from 1
  column: number;
  name?: string;
  suggestion?: string; // text that can replace the marked part
}
```

- **Names are plain data**, so a CMS can make them from its own fields and send them to a browser.
  `ValuesOf<N>` gives the type of the values when the names are written in code. A field that is itself
  called `kind`, `list` or `group` is written inside `{ group: … }`.
- **`render` does not throw** for a missing value or a limit. A mistake in the host's own set-up, such as a
  name that is a word of the language, throws when the engine is made.
- **A value of the wrong kind**, such as text where the names say number, is a problem with the code
  `wrong-value`, never a guess. Stored data does not always follow its types.
- **Outputs.** `line` is for titles and subjects: in the finished text, every line break and control
  character becomes a space, wherever it came from, so nothing can add a header to an e-mail. `url` makes one
  web address, by the rules below.
- **Formats that are there:** `"date"`, `"long date"`, `"time"`, `"date and time"`, `"number"`, `"list"` and `"lines"`.
  A date without a format uses `"date"`. The host adds others, such as for money. A date without a time,
  such as `2027-01-05`, never moves to another day because of a time zone.
  `"lines"` keeps the line breaks of a text: in HTML each of them becomes `<br>`, and other outputs change nothing.
- **One name of each item.** Before a format for lists, a path may go through one list of groups:
  `{{students.name as "list"}}` is the list of their names. Elsewhere, such a path is a mistake that names `each`.
  An item without the name is left out when the name, or a group around it, is `optional`. Otherwise it is a missing
  value, so that a sentence never leaves somebody out in silence.
- **The number of items.** `{{students.count}}` is a number, for a list of any kind, and stands wherever a number can. An
  `optional` list that is missing has 0 items; another list that is missing, or one in a missing group, makes it a missing
  value. `{{if students.count}}`
  is a mistake, because 0 is a number too. In `uses` it is its list. A name `count` that the items declare comes first.
- **Stored templates** are kept as text and checked again when loaded, which also finds names that no longer
  exist. The engine remembers the templates that are used most by their text, up to 500 of them and 2,000,000
  characters, so a host can give it the same text each time. A text is
  remembered when it comes the second time. `keep` changes the number, and 0 turns it off. A text with
  a mistake is not remembered. The checked form of a template goes when memory is needed and is read again. Only a template
  that is in use and writes a whole list in one tag keeps it. There is no second stored form.
- **The build step** is `wordbrace/build`, for templates that are known at build time. A file exports checked
  templates by name, and a plugin for `Bun.build` puts a function in the place of each. [The guide](guide.md) shows
  how. `compile` is `check` for templates in code: it returns the template, and throws with all mistakes if there is
  one. The code that uses a template stays as it is, and works without the build step too. A mistake in a template
  stops the build. The text of a template gets into the code only as quoted text. A host that makes its templates from
  other data, such as a config, calls `toModule(templates)` and gets the module as text. Formats from the host come
  from a module of the host, because functions cannot be written into the result.
- **One behavior.** The function of a template, made by the build step or while the program runs, does only
  ordinary work. As soon as a value is missing or wrong or a limit is reached, it stops, and the ordinary renderer does
  all of it and says what is wrong. A random test compares both ways.

### Safety

- A template reaches only declared names, and only values that the object itself holds. `constructor` and
  `__proto__` are unknown names like any other. A format gets one checked value, or a list of plain values. It
  never gets a group, so it cannot print a field that is not in `uses`.
- **HTML.** Values may stand in two places: in the text between tags, and in an attribute with quotes. They are
  escaped there. Refused: tag and attribute names, attributes without quotes, comments, `script`, `style` and
  other elements whose text is not HTML, attributes that start with `on` or have signs in their name, and those
  that hold a style, a document or an address. In attributes of SVG that can load an address, such as `fill` and `mask`,
  only a number, a date, yes or no, or a choice may stand. The same holds for `sandbox`, `allow` and `csp`, which say what
  a frame may do, for `type` and `language` of a `script`, which say whether it runs, and for `rel` of a `link`, which
  says whether it is a stylesheet. An address may stand only in `href` of `a` and `area`, and in `src` of `img`, `source`, `video`, `audio` and `track`: in others, such as `script`
  and `iframe`, it would load what runs in the page. `meta`, `param` and SVG animations take no values. All branches of an `if` must end in the
  same kind of place, and a list item must end where it began; otherwise the check says so. A block may add
  whole attributes, as in `<option{{if chosen}} selected{{/if}}>`.
- **Finished HTML.** Only the host can say that a value is finished HTML, with the kind `html`, and it may stand
  only between tags. A template cannot switch escaping off.
- **Line breaks.** The format `"lines"` puts `<br>` into a value after it is escaped, so nothing in the value can be a
  tag. It may stand only between tags. After an `<svg>` or `<math>` it is refused, because a browser ends those at a
  `<br>`, and a value would change what stands around it.
- **Two ways to read the same HTML.** A browser passes over the start of a `<style>` in SVG, MathML, a `<select>`, a
  `<frameset>`, or a `<template>` behind a `<col>`, and without scripts it reads a `<noscript>` as HTML. Where that could
  end in another place, no value may stand behind it.
- **Web addresses**, in those attributes and in the output `url`, have two forms. Either one value of the kind `link` is
  the whole address; it must be a valid `http`, `https`, `mailto` or `tel` address when it is used, and it stays
  as it is. Or the template itself writes the start, up to and including the first `/`, `?` or `#` after the host, or
  `mailto:`, `tel:`, or a single `/`, `?` or `#`; every value after that is encoded, and a part of the path
  that becomes `.` or `..` is a problem. A value can never choose the host. An
  address with a value in it may not have a backslash, a tab, a line break, or in HTML a character by its name or
  number other than `&amp;`, because a browser reads them as something else. A
  list with values inside an address stands between its decided start and its end. In HTML, the address is then escaped.
- **Limits.** Every tag and every list item counts, also items with nothing in them and items that a format
  visits. A condition counts once for each text or number after its `is`. The size of the output is watched while a value is escaped, not afterwards. Formats from the host are
  trusted code: the engine checks how long their result is, and cannot stop them while they run.
- **What it does not do:** it does not clean the template's own HTML. Someone who may write an HTML template
  can write a `<script>` in it. A host that does not trust its authors that far must clean the template or
  give them text output.

## 5. Order of building, after approval

1. Reading and checking templates, with every message above as a test.
2. Rendering: text, line, URL and HTML, with formats and limits.
3. The benchmark, following its rules, and work on speed until the numbers are good.
4. The build step, for templates in a config or in code.

The CMS can start using it after step 2.
