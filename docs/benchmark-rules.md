# Wordbrace: benchmark rules

These rules were committed before any engine was measured; a later change says what changed and why. A speed, memory or size claim about
Wordbrace needs a run that follows them. A number from any other run is called exploratory and backs no
claim.

## What is compared

Every engine is the newest stable release that is at least three days old on the day of the run, with its version in the
result. Until 2026-12-27 this rule said "the newest stable release on the day of the run". But this repository installs a
new version of a package only after three days, because a harmful one is usually found by then, so runs before that date
could also be some days behind.

| Group            | What it means                                                                           | Engines                                                                                                                                             |
| ---------------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Stored templates | The template is text from a database, and no code is generated while running            | Wordbrace, @huggingface/jinja, Goatee (templates without function calls), LiquidJS, micromustache (titles and links only), model-language, Mustache |
| Generated code   | The template becomes JavaScript, by `new Function` while running or by an earlier build | Wordbrace's build step, EJS, Eta, Handlebars, Nunjucks, Pug, Tempura                                                                                |
| Reference        | Not an engine: a JavaScript function written by hand for each template                  | shows how much time is left to win                                                                                                                  |

The groups answer different questions, so a claim names its group. "The fastest template engine" without
a group is not allowed. An engine that cannot do a template is listed as "not supported", not left out.

## Templates and data

1. A title: two names and a date.
2. A link: a fixed address and one name.
3. An HTML e-mail with a condition and a fallback.
4. An HTML e-mail with a list of 10 items, and the same one with 1,000 items.
5. A designed HTML e-mail of about 4,200 characters, as design tools write them: a style block, a comment for Outlook, tables
   with styles in their tags, a link with a value in it, and four other values. It was added on 2026-12-24, because the
   others have only tags without attributes. That had hidden how slowly Wordbrace read styles, comments and
   attributes for the first time: slower than Mustache for an e-mail like this one. It was added together with the
   change that made this faster, and with trial runs that showed Eta, Tempura and @huggingface/jinja ahead at first use.

- Each engine gets the template in its own usual style, written as its documentation shows.
- EJS, Nunjucks and Pug were added on 2026-12-24, because many programs use them. An exploratory run had shown Wordbrace
  ahead of them. EJS has `strict` on, which its documentation offers: in a trial it was about five times as fast as
  with the `with` that it uses otherwise. The designed e-mail is piped text in Pug, because tags of its own leave out
  the spaces between them.
- Dates are formatted before the timed part, except in two separate tests of formats: the same day every time, and
  20,000 times in turn. The second was added when Wordbrace began to remember the days that it wrote, because the
  first then no longer shows what it costs to write a new one.
- Every engine must produce the same bytes. The only characters in the data that need escaping are `&`
  and `<`, because engines write the others in different ways: LiquidJS writes `"` as `&#34;` and
  Tempura leaves `>` alone. The first version of this rule also allowed `>` and `"`; the exploratory run
  showed that this was wrong.
- The timed part ends when the text is whole: one character in the middle of the result is read. Engines
  in JavaScript can return a chain of pieces that is joined only when somebody reads it. This rule was added
  after the first exploratory run, which had missed that work.
- An engine that cannot escape HTML is shown apart and is not compared with the others on HTML. The link has no HTML, so
  there it is compared.
- HTML escaping is on in every engine, and so are its limits, if it has them. Results with the limits off
  may be added, and are labeled.

Goatee moved from generated code to stored templates after the exploratory run: it generates code only for a
tag that calls a function, and no template here has one.

## What is measured

| Measurement              | How                                                                                                                                                                                                |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| First use                | From the template text to the first result: read, compile if the engine does that, and render once. Every timed repeat starts again from the text, with caches off or emptied.                     |
| First use, built earlier | Load a module that a build step made and render once, in a new process, timed with Hyperfine. Never compared with "First use".                                                                     |
| The same text again      | From the template text each time, in a new string, as from a database. Engines that remember texts do so in their usual way. Added with that memory in Wordbrace, which is off in all other tests. |
| Repeated use             | Render a template that was read before.                                                                                                                                                            |
| Check                    | Check a template against known names; only engines that can do it, with what each one finds stated beside it                                                                                       |
| Start                    | A new process that loads the engine and renders one title, timed with Hyperfine, beside one that loads nothing                                                                                     |
| Memory                   | Peak memory of a process that renders e-mail 4 repeatedly, and heap kept by 1,000 different templates                                                                                              |
| Size                     | Minified and gzip-compressed bundle from `bun build`, for everything and for rendering only                                                                                                        |

- Runtimes: the newest stable Bun, a program that it compiled with `bun build --compile --aot`, and the newest
  `workerd` that is at least three days old, run locally. Generated code that needs
  `new Function` is reported as "does not run" in a `workerd` request and in a compiled program that forbids it; it is not measured somewhere else
  instead.
- In Bun and in the compiled program, Tinybench times the operations. The engines take turns in one process in short blocks of a few
  milliseconds, in an order that rotates and reverses, for at least 60 passes. The compared figure is the
  fastest tenth of the blocks; the median is shown beside it.
- In `workerd`, oha sends requests to a local server, one at a time. For repeated use, one request renders a
  template that was read and checked before the measured time; for first use, one request reads the text again for
  every render. Both do it 1,000 times in a request, or 20 times for the e-mail with 1,000 items. (The 20 came later:
  one such e-mail is as long as 100 of the short ones, and 1,000 of them take seconds in some engines. Titles and links are rendered 10,000
  times in a request, since a built link became so fast that 1,000 of them took less time than the request itself.) An arm that
  renders nothing shows what the server itself costs. The compared figure is the median time of a request. Clocks
  inside a deployed Worker stand still while code runs, so they are not used.
- Wordbrace is run twice under two names in every test. The difference between the two is the noise.
- Each run is repeated in 3 new processes. If ranges overlap, 2 more are added. After 5 the answer is
  "no clear difference".

## What counts as faster

One engine is faster than another for one template, one measurement and one runtime when:

- both produced the same bytes, and
- the slowest of its repeated runs is faster than the fastest of the other's, and
- the difference is larger than the largest noise seen in that test, and at least 5%.

"Faster than X" without a template needs that result for every template in the same group. One loss is
named in the same sentence as the claim.

## What is published

The full table, including every row that Wordbrace loses, with versions, processor, date and the
command that repeats it. Tiny repeated work is given as a rate per second, and waiting time in
milliseconds. The page that makes a claim shows where another engine is faster.
