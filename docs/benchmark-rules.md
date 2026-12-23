# Wordbrace: benchmark rules

These rules were committed before any engine was measured; a later change says what changed and why. A speed, memory or size claim about
Wordbrace needs a run that follows them. A number from any other run is called exploratory and backs no
claim.

## What is compared

Every engine is the newest stable release on the day of the run, with its version in the result.

| Group            | What it means                                                                           | Engines                                                                                                  |
| ---------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Stored templates | The template is text from a database, and no code is generated while running            | Wordbrace, @huggingface/jinja, LiquidJS, micromustache (titles and links only), model-language, Mustache |
| Generated code   | The template becomes JavaScript, by `new Function` while running or by an earlier build | Wordbrace's build step, Eta, Goatee, Handlebars, Tempura                                                 |
| Reference        | Not an engine: a JavaScript function written by hand for each template                  | shows how much time is left to win                                                                       |

The groups answer different questions, so a claim names its group. "The fastest template engine" without
a group is not allowed. An engine that cannot do a template is listed as "not supported", not left out.

## Templates and data

1. A title: two names and a date.
2. A link: a fixed address and one name.
3. An HTML e-mail with a condition and a fallback.
4. An HTML e-mail with a list of 10 items, and the same one with 1,000 items.

- Each engine gets the template in its own usual style, written as its documentation shows.
- Dates are formatted before the timed part, except in one separate test of formats.
- Every engine must produce the same bytes. The only characters in the data that need escaping are `&`
  and `<`, because engines write the others in different ways: LiquidJS writes `"` as `&#34;` and
  Tempura leaves `>` alone. The first version of this rule also allowed `>` and `"`; the exploratory run
  showed that this was wrong.
- An engine that cannot escape HTML is shown apart and is not compared with the others on HTML.
- HTML escaping is on in every engine, and so are its limits, if it has them. Results with the limits off
  may be added, and are labeled.

## What is measured

| Measurement  | How                                                                                                            |
| ------------ | -------------------------------------------------------------------------------------------------------------- |
| First use    | Read the template text and render it once. Caches are off or emptied.                                          |
| Repeated use | Render a template that was read before.                                                                        |
| Check        | Check a template against known names; only engines that can do it, with what each one finds stated beside it   |
| Start        | A new process that loads the engine and renders one title, timed with Hyperfine, beside one that loads nothing |
| Memory       | Peak memory of a process that renders e-mail 4 repeatedly, and heap kept by 1,000 different templates          |
| Size         | Minified and gzip-compressed bundle from `bun build`, for everything and for rendering only                    |

- Runtimes: the newest stable Bun, and the newest `workerd` run locally. Generated code that needs
  `new Function` is reported as "does not run" in a `workerd` request; it is not measured somewhere else
  instead.
- In Bun, Tinybench times the operations. The engines take turns in one process in short blocks of a few
  milliseconds, in an order that rotates and reverses, for at least 60 passes. The compared figure is the
  fastest tenth of the blocks; the median is shown beside it.
- In `workerd`, oha sends requests to a local server. One request renders the template many times, and an
  arm that renders nothing shows what the server itself costs. Clocks inside a deployed Worker stand still
  while code runs, so they are not used.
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
