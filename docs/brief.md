# Wordbrace: brief

The owner, 2026-12-22: "creating a new t3 project for it, private github repo to start work on it, and
then make it the fastest and most efficient all-around that we possibly can, beating all competition in
regards to speed, efficiency, dx, ax, simplicity." Approved the same day: a project of its own, starting
with a design. The engine is built after the owner approves that design.

## What it is for

Templates that staff without programming experience write and that are stored in a database, and short
ones that developers write in a config: e-mails, announcements, labels, links and titles of records. The
first user is a CMS whose server runs on Bun and whose public site runs on Cloudflare Workers.

## Goals, in this order when they conflict

1. Safe: a template cannot run code, read what it was not given, or put unescaped values into HTML
   unless somebody asked for that. Work and output are limited, so that a template cannot stall a server.
2. Simple to write and read, for people and for agents. One obvious way to do each thing.
3. Mistakes are found early: unknown names, wrong kinds and unclosed blocks are named with their place
   when a template is checked, with a suggestion. The host says which names there are and of which kind.
4. Fast and small: no dependencies, no `eval` or `new Function` while running, because Cloudflare
   Workers do not allow it. A separate step may turn templates into JavaScript at build time.

The owner wants it to beat the others in speed. That is a goal to measure, not a claim: say only what a
benchmark in this repository shows, and say where another engine is faster.

## What the host needs from it

- A list of the names that a template uses, before it runs, so that the host can refuse hidden fields.
- A missing value can be left empty, get a fallback, or be reported, so that an e-mail is held back
  instead of sent with a gap.
- Values can be paths, such as `family.teacher.name`, and lists.
- Formats, such as for dates, that the host can add to.
- Plain text and HTML output from the same syntax.

## Draft of the syntax, not decided

The owner remembers [Goatee](https://github.com/simpleviewinc/goatee) as easy to use and understand, and
allows something better. The draft keeps the double braces, plain names and closing tags, and uses words
instead of signs:

|               | Goatee                                  | Draft                                  |
| ------------- | --------------------------------------- | -------------------------------------- |
| Value         | `{{first_name}}`                        | `{{first_name}}`                       |
| If, else      | `{{:approved}} … {{?}} … {{/approved}}` | `{{if approved}} … {{else}} … {{/if}}` |
| List          | `{{#students}} … {{/students}}`         | `{{each students}} … {{/each}}`        |
| Safe for HTML | `{{%name}}`                             | always, unless switched off            |
| Fallback      | none seen                               | `{{first_name or "there"}}`            |
| Format        | helper                                  | `{{start_date as "long date"}}`        |

Not wanted: calculations, code, nested templates that load others, more than one way to write a thing.

## First step: a design for the owner to approve

1. Syntax, with at least four real examples (an e-mail with a list, one with a condition, a title, a
   link), each in Goatee's style and in the proposed one, and what each mistake message says.
2. Comparison with at least Goatee, Mustache, Handlebars, LiquidJS, Eta and any stronger engine found:
   features, size, `eval`, safety, checking of names, maintenance. Search first for one that already
   checks templates against known names. If one is good enough, say so: not building is an allowed result.
3. Benchmark rules before any result exists: which engines and versions, which templates, first use and
   repeated use, memory, size, on Bun and in workerd, and what counts as faster.
4. The programming interface, with types.

## Name

The owner chose `wordbrace` on 2026-12-22: words inside braces. Lowercase as package, repository and in
code, "Wordbrace" in sentences and headings, never "WordBrace". On that day npm had no package and
GitHub no repository of that name; trademarks and domains were not checked.
