# Guide

## Check a template and render it

Say which names a template may use and what each of them is. The engine then checks what somebody wrote.

```ts
import { templates } from "wordbrace";

const welcome = templates({
  output: "html",
  names: {
    first_name: "text",
    approved: "yes-no",
    start_date: "date",
    students: { list: { name: "text", grade: "number" } },
  },
  locale: "en-US",
  timeZone: "America/Denver",
});

const checked = welcome.check(`<p>Hello {{first_name or "there"}},</p>
<ul>
{{each student in students}}
  <li>{{student.name}}, grade {{student.grade}}</li>
{{/each}}
</ul>`);

if (checked.ok) {
  const result = checked.template.render({
    first_name: "Kay",
    approved: true,
    start_date: "2027-01-05",
    students: [{ name: "Ann & Bo", grade: 3 }],
  });
  console.log(result.ok ? result.text : result.problems);
} else {
  console.log(checked.mistakes);
}
```

In a Cloudflare Worker, the compatibility date must be 2025-05-05 or later, because Wordbrace uses `WeakRef`.

A mistake has a `message` for people and a `code` for programs. It marks `length` characters of the template from
`start`, and has the same place as a `line` and a `column`. Often it has a `suggestion` that can replace what is marked:

```ts
const { start, length, suggestion } = checked.mistakes[0];
if (suggestion !== undefined) {
  const repaired = source.slice(0, start) + suggestion + source.slice(start + length);
}
```

[All codes](#codes-of-mistakes) are below.

`checked.template.uses` lists every name in the template, such as `students.name`. Compare it with what the
reader may see before you render.

You can check a text from your database each time you need it. The engine remembers the 500 templates that are used
most, by their text, from the second time on, and gives you the same template again. Change the number with `keep` beside `names`; `keep: 0`
remembers none. All callers share a remembered template, so it cannot be changed.

For a template in your own code, `welcome.compile(source)` returns the template and throws a `TemplateError` when
there is a mistake.

## What people can write

| To do this                 | Write                                                        |
| -------------------------- | ------------------------------------------------------------ |
| Print a value              | `{{first_name}}` or `{{family.teacher.name}}`                |
| Use something else instead | `{{nickname or first_name or "there"}}`                      |
| Choose a format            | `{{start_date as "long date"}}`                              |
| Keep line breaks           | `{{comment as "lines"}}`                                     |
| Write a list in a sentence | `{{papers as "list"}}` or `{{students.name as "list"}}`      |
| Say how many there are     | `{{students.count}}`                                         |
| Ask if something is there  | `{{if approved}} … {{else if waiting}} … {{else}} … {{/if}}` |
| Ask the opposite           | `{{if not approved}} … {{/if}}`                              |
| Compare with a text        | `{{if status is "paid"}}` or `{{if status is not "paid"}}`   |
| Compare with a number      | `{{if count is 1}} … {{else}} … {{/if}}`                     |
| Compare with some texts    | `{{if status is "paid" or "free"}}`                          |
| Repeat for a list          | `{{each student in students}} … {{else}} none {{/each}}`     |
| Print braces               | `{{"{{"}}`                                                   |

The check also knows what people bring from other template languages, such as `{{#if approved}}`, `{{name | upper}}` or
`{{unless approved}}`, and says what to write instead.

`{{if status is "paid" or "free"}}` is true for each of the two, and `{{if status is not "paid" or "free"}}` for neither.
Numbers work the same way: `{{if grade is 1 or 2}}`.

`{{students.count}}` is the number of items of a list, and works like any other number:
`{{if students.count is 1}} … {{/if}}`. A list that is `optional` and missing has 0 items. To ask whether there are any,
write `{{if students}}`. When the items have a name `count` of their own, `students.count` means that one.

## Codes of mistakes

| Code             | What is wrong                                                                      |
| ---------------- | ---------------------------------------------------------------------------------- |
| `bad-tag`        | a tag that cannot be read                                                          |
| `not-closed`     | a tag or a block without its end                                                   |
| `wrong-close`    | an end that does not belong to the open block                                      |
| `unknown-name`   | a name that you did not declare, or that does not exist at this place              |
| `unknown-format` | a format that does not exist                                                       |
| `wrong-kind`     | a value of a kind that cannot be used like this                                    |
| `wrong-choice`   | a text that a choice never has                                                     |
| `wrong-place`    | a place in HTML or in a web address where no value is safe                         |
| `too-much`       | more than a limit allows, when checked or when rendered                            |
| `may-be-missing` | a warning: this value can be missing, and nothing takes its place                  |
| `missing-value`  | when rendered: there is no value                                                   |
| `wrong-value`    | when rendered: a value is not of its kind, or would lead an address somewhere else |

## Kinds of names

| Kind                                 | The value                                                  |
| ------------------------------------ | ---------------------------------------------------------- |
| `"text"`                             | text                                                       |
| `"number"`                           | a number                                                   |
| `"yes-no"`                           | `true` or `false`; only for `if`                           |
| `"date"`                             | a `Date`, a day such as `"2027-01-05"`, or a full ISO time |
| `"link"`                             | an `http`, `https`, `mailto` or `tel` address              |
| `"html"`                             | HTML that you made safe; it is written as it is            |
| `{ kind: "choice", of: ["a", "b"] }` | one of these texts                                         |
| `{ list: … }`                        | a list of any kind                                         |
| `{ group: { … } }`, or only `{ … }`  | an object with names of its own                            |

Add `optional: true` when a value can be missing: `{ kind: "text", optional: true }`. The check then warns where
nothing takes its place.

## Outputs

- `"text"`: plain text.
- `"line"`: one line, for titles and subjects. Line breaks become spaces.
- `"html"`: values are escaped, and refused where no value is safe, such as in a script.
- `"url"`: one web address. Values are encoded and cannot choose the host.

Wordbrace does not clean the HTML of the template itself. Clean it when you do not trust its author.

## Missing values

A value is missing when it is absent, `null` or empty text. Without a fallback, `render` returns
`{ ok: false, problems }`, so that you can hold an e-mail back. With `missing: "empty"` it leaves nothing there.

## Formats

There are `"date"`, `"long date"`, `"time"`, `"date and time"`, `"number"`, `"list"` and `"lines"`.

`"list"` writes "Ann, Bo, and Cy", in the way of your `locale`. It takes a list of texts, numbers or choices, or one
name of each item: `{{students.name as "list"}}`. An item without that name is left out when the name is `optional`, and
is a missing value when it is not.

`"lines"` is for text that somebody wrote on several lines, such as a comment. In a template for HTML it writes `<br>`
for each line break, after the text is escaped. It can only stand between tags, and not after an `<svg>` or `<math>`. In
other templates the text stays as it is.

Add your own formats:

```ts
const invoice = templates({
  output: "text",
  names: { total: "number" },
  locale: "en-US",
  timeZone: "America/Denver",
  formats: {
    money: { for: "number", write: (value) => `$${value.toFixed(2)}` },
  },
});
invoice.compile('Total: {{total as "money"}}').render({ total: 12 });
// { ok: true, text: "Total: $12.00" }
```

A format gets a checked value, and what it returns is escaped like any other value. It can run twice for one text, so
it must only calculate. The same holds for getters in your values: a value can be read twice.

## Templates that are known when you build

Templates in your own code do not have to be read while the program runs. Put them in a file that exports only
templates:

```ts
// templates.ts
import { templates } from "wordbrace";

const titles = templates({
  names: { last_name: "text", first_name: "text" },
  output: "line",
  locale: "en-US",
  timeZone: "America/Denver",
});
export const studentTitle = titles.compile("{{last_name}}, {{first_name}}");
```

Then add the plugin to your build:

```ts
import { wordbrace } from "wordbrace/build";

await Bun.build({
  entrypoints: ["main.ts"],
  outdir: "dist",
  plugins: [wordbrace("templates.ts")],
});
```

Each template becomes its own function, and code that calls `studentTitle.render(values)` stays as it is. The
result has no `eval` or `new Function`, so it runs in a Worker and in a compiled program. A mistake in a template
stops the build. When all your templates are built, the program does not contain the reader and the checker.

- **Formats of your own** are functions, and cannot be written into the result. Export them as `formats` from a
  module, and name it: `wordbrace("templates.ts", { formats: "./formats.ts" })`. The path is read from the folder of
  `templates.ts`. Use the same module for your engines, so that a format is the same with and without the build; two
  formats of one name stop the build.
- **The file runs on its own,** in Bun, before the rest of the build. What your build puts in place of a name, with
  `define` or because of its target, does not hold there. So write no template that depends on such a name, also not
  on `process.env.NODE_ENV`; choose between two templates in the code that uses them.
- **Another build tool, or templates from a config:** `toModule({ studentTitle })` from `wordbrace/build` returns the
  module as text. Make it again when you update Wordbrace: a module works with the version that wrote it.

## Limits

A template can have 100,000 characters and 10 blocks inside each other. One render can run 100,000 tags and list
items and write 1,000,000 characters. Each fallback after an `or` that is needed counts like a tag, and so do each
1,000 characters of a text that a condition compares with. Change them with
`limits: { source, depth, steps, output }`. A link can have 10,000 characters, and its
host name 253. A format that you add is your own code, and these limits do not stop it. The templates that an engine
remembers have 2,000,000 characters together at most.
