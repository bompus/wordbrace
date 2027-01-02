# Changelog

## 0.2.4 - 2027-01-01

### Added

- The documentation has a feature comparison page (`docs/comparison.md`).

### Fixed

- A tag without its `}}`, or with one `}`, as in `{{if approved} yes {{/if}}`, no longer takes the next tag with it, so the
  block is not also reported as never closed. `{{> each}}` no longer opens a block.
- The suggestion for `'…'` or `“…”` replaces the whole text in quotes. Before, it replaced only the first quote, and the
  repaired template had another mistake.
- `||`, `!!`, `|` and parentheses in a condition get advice that works in a condition.
- `{{elseif …}}` is told to be `{{else if …}}` only where that can stand.
- The guide's example for repairing a mistake looks whether there is a suggestion.

## 0.2.3 - 2026-12-27

### Security

- A long link, or one with letters that are not English, is looked at once in a render, and not again each time it is
  used. A small template could take 20 seconds with one.
- A text or link in an attribute of SVG that can load an address is refused, as in `<path fill="{{color}}">`. A value
  such as `url(https://…)` could make a browser load it. A number or a choice can stand there.
- A value behind a `<style>` or `<title>` with a `<` in it is refused after a `<select>`, a `<frameset>`, or a
  `<template>` with a `<col>`, and also behind a `<noscript>` that ends in the middle of a tag, a comment or a style, or
  in a list that leaves one of these open in a `<noscript>`. The value could become an attribute of its own, or stand
  in a script.
- `attributionsrc`, `dynsrc` and `lowsrc` take no value, because they hold an address.
- A text or link in `sandbox`, `allow` or `csp`, in the `type` or `language` of a `<script>`, or in the `rel` of a
  `<link>`, is refused. A value could give a frame more rights, or make a browser run data as a script or load a
  stylesheet. A number or a choice can stand there.
- A template that ends inside an address, such as `<a href="/files/{{name}}`, looks at the address too. With `..` it is a
  `wrong-value` problem.
- A template with many mistakes and many lines is checked in much less time.
- A message cuts a tag or name after 100 characters. The messages for one template could have millions of characters.
- A condition that compares with a long text counts one more step for each 1,000 characters.

### Changed

- If you write modules with `toModule`, make them again after the update, so that they have these fixes.
- Designed e-mails that are used again, and long lists with a fallback or a text in an address, render faster.
- In a Worker, the first renders of an e-mail with a condition and a fallback are a little slower.
- The check of a template, once before its first render, takes a little longer.
- In a `<noscript>`, a condition or list around a whole attribute, as in `<img {{if wide}}width="600" {{/if}}src="…">`, now
  makes the values behind it refused, as everywhere else in the HTML. Put it inside the value or around the whole tag.

## 0.2.2 - 2026-12-27

### Security

- A template that has a value behind `<![CDATA[` in an `<svg>` or `<math>` is refused. The value could land in a
  `<script>`.
- A template that has a value behind a `=` after a block with the name of an attribute, as in
  `<p{{if long}} title{{/if}} ="…">`, is refused. The value could become an attribute of its own.
- An empty value or list between two `/` no longer makes an address to another host, as in
  `<a href="/{{if team}}{{team}}{{/if}}/profile">`. It is a `wrong-value` problem.
- Templates with thousands of fallbacks, many addresses or many mistakes, and very long links, take much less time.
- A link can have 10,000 characters, and its host name 253. A longer one is a `wrong-value` problem.

### Changed

- Each fallback after an `or` that is needed counts as a step for `limits.steps`.
- If you write modules with `toModule`, make them again after the update, so that they have these fixes.
- Long lists with a text in an address, such as `<a href="/people/{{person.name}}">`, render about 4 times as fast.

## 0.2.1 - 2026-12-25

### Fixed

- `check` warns when a condition or an `each` needs a name in an `optional` group or item, as in `{{if trip.paid}}`.
- `check` warns when a list can leave nothing because all of its items are `optional`, as in `{{guests as "list"}}`.
- `check` no longer warns inside an `each` for names of the group that its list is in: with an item, the group is there.

## 0.2.0 - 2026-12-25

### Added

- The documentation has an overview, a first-template page and a troubleshooting page.
- The documentation is also a website: [docs.bompus.com/wordbrace](https://docs.bompus.com/wordbrace/).
- The benchmarks also compare EJS, Nunjucks and Pug.
- The format `"lines"` keeps the line breaks of a text in HTML: `{{comment as "lines"}}`. An engine that has a format of
  its own with that name must rename it.
- `{{students.name as "list"}}` writes one name of each item: "Ann, Bo, and Cy". Formats of your own for lists get these
  names too.
- `{{students.count}}` is the number of items of a list, also in a condition: `{{if students.count is 1}}`.
- A condition can compare with some texts or numbers: `{{if status is "paid" or "free"}}`.

### Changed

- If you write modules with `toModule`, make them again after the update: a module works with the version that wrote it.

### Fixed

- `check` warns when a name of an item can be missing because the item itself is `optional`, as in
  `{{each room in rooms}}{{room.name}}{{/each}}`.

## 0.1.0 - 2026-12-24

The first release.

### Added

- Templates with names, conditions, lists, fallbacks and formats, in a syntax for people who do not program.
- A check that compares a template with the names you declare. It reports every mistake with its place, a code, a message
  for people and often a suggestion, and it knows the signs of other template languages.
- Four outputs: text, one line, HTML and a web address. Values are escaped or encoded for their place, and refused where
  no value is safe.
- Formats for dates, times, numbers and lists, and formats of your own.
- Missing and wrong values are reported instead of written. With `missing: "empty"`, a missing value leaves nothing.
- Limits on the length of a template, its nesting, the work of a render and the length of a result.
- The engine remembers the 500 templates that are used most, so you can give it the text each time. `keep` changes the
  number.
- A build step, `wordbrace/build`, that turns the templates in your code into functions, with a plugin for `Bun.build`.
- Types for the values, made from the names that you declare.
- No dependencies, no `eval` and no `new Function`. It runs in Bun, in Node.js 22 or later, and in Cloudflare Workers with
  a compatibility date of 2025-05-05 or later. The plugin of the build step needs Bun.
