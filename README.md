<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/bompus/wordbrace/HEAD/docs/assets/banner-dark.svg?v=2">
    <img src="docs/assets/banner-light.svg?v=2" alt="Wordbrace: Templates that people can write and programs can trust" width="100%">
  </picture>
</h1>

<p align="center">
  <a href="https://github.com/bompus/wordbrace/actions/workflows/ci.yml"><img src="https://github.com/bompus/wordbrace/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <a href="https://www.npmjs.com/package/wordbrace"><img src="https://badgen.net/npm/v/wordbrace" alt="Latest Wordbrace version on npm"></a>
  <a href="LICENSE"><img src="https://badgen.net/badge/license/MIT/blue" alt="MIT license"></a>
</p>

<p align="center">
  <a href="https://docs.bompus.com/wordbrace/">Documentation</a>&nbsp;·
  <a href="#quick-start">Check your first template</a>&nbsp;·
  <a href="docs/benchmarks.md">Benchmarks</a>&nbsp;·
  <a href="docs/comparison.md">Feature comparison</a>&nbsp;·
  <a href="docs/guide.md#what-people-can-write">Write a template</a>&nbsp;·
  <a href="docs/guide.md">Read the guide</a>
</p>

Wordbrace is a small template engine for text that people write: e-mails, messages, labels and titles. It knows
which names a template may use, so mistakes show when the template is saved, not when it is sent.

```text
Hello {{first_name or "there"}},
{{if approved}}
Your place is confirmed. School starts on {{start_date as "long date"}}.
{{else}}
We still need: {{missing_papers as "list"}}.
{{/if}}
```

**Good fit**

- People without programming experience write the templates, and you want to tell them what is wrong.
- The templates are in a database, and run on Cloudflare Workers or another place without `eval`.

**Not a fit**

- Whole pages with layouts and components. Use the templates of your web framework.
- Calculations or code in templates. Use [Eta](https://github.com/bgub/eta) when you trust the authors.
- A syntax that others already know. Use [LiquidJS](https://github.com/harttle/liquidjs).

## Quick start

```sh
bun add wordbrace # or: npm install wordbrace
```

It needs Bun 1.4.4, Node.js 22 or a Cloudflare Worker with a compatibility date of 2025-05-05, or later.

```ts
import { templates } from "wordbrace";

const welcome = templates({
  output: "html",
  names: { first_name: "text", start_date: "date" },
  locale: "en-US",
  timeZone: "America/Denver",
});

// When somebody saves a template
const draft = welcome.check("<p>Hello {{frist_name}}!</p>");
if (!draft.ok) {
  console.log(draft.mistakes[0]?.message);
  // There is no "frist_name". Did you mean "first_name"?
}

// When you need the text of the e-mail
const saved = welcome.compile("<p>{{first_name}}, see you on {{start_date}}!</p>");
const result = saved.render({ first_name: "Ann & Bo", start_date: "2027-01-05" });
if (result.ok) {
  console.log(result.text);
  // <p>Ann &amp; Bo, see you on Jan 5, 2027!</p>
}
```

You can give the engine the text from your database each time: it remembers the 500 templates that are used most.
Templates in your own code can become functions [when you build](docs/guide.md#templates-that-are-known-when-you-build).
Then the program needs only 4.9 kB of Wordbrace.

[Make a first template](docs/first-template.md) goes through this step by step. If you get a message that you do not
understand, see [Troubleshooting](docs/troubleshooting.md).

If Wordbrace is useful to you, please [star it on GitHub](https://github.com/bompus/wordbrace). It helps other
people find it.

## Speed

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/bompus/wordbrace/HEAD/docs/assets/speed-dark.svg?v=13">
  <img src="docs/assets/speed-light.svg?v=13" alt="E-mails per second for an e-mail with a condition, used again and again, in Bun: Wordbrace 7,260,000, Tempura 6,450,000, Pug 5,390,000, Eta 4,520,000, EJS 4,320,000, Nunjucks 2,950,000, Handlebars 1,860,000, Mustache 1,720,000, LiquidJS 925,000 and Goatee 169,000. Tempura, Pug, Eta, EJS, Nunjucks and Handlebars generate code." width="100%">
</picture>

This is one of 36 tests: six templates, each used again and also read and used once, in Bun, in a compiled Bun program
and in `workerd`. Of the engines that escape HTML and need no generated code, Wordbrace was the fastest in all 36.

The engines that generate code run only in the 12 tests in Bun. Wordbrace was faster than EJS, Handlebars, Nunjucks and
Pug in all 12. Tempura and Eta come closer, and were faster for one template, as the first point below says.

Of these widely used engines, only Mustache and LiquidJS can also run a template from a database in a Worker. In the
order of the size:

| Engine        | Stored templates in a Worker | Minified and gzip, kB ↓ |
| ------------- | ---------------------------- | ----------------------: |
| **Wordbrace** | yes                          |                    24.2 |
| Mustache      | yes                          |                     2.8 |
| Eta           | no, it generates code        |                     5.3 |
| EJS           | no, it generates code        |                     7.2 |
| LiquidJS      | yes                          |                    25.5 |
| Nunjucks      | no, it generates code        |                    30.7 |
| Handlebars    | no, it generates code        |                    32.6 |
| Pug           | no, it generates code        |                   228.9 |

Where it loses:

- **Long e-mails with much HTML that are read and used once.** Wordbrace looks at all of the HTML, to know where a value
  is safe. For an e-mail with a style block and styles in its tags, it does that 121,000 times a second in Bun, where Eta
  does 212,000 and Tempura 324,000. When the e-mail is used again, no engine is faster, and there is no clear difference
  from Tempura.
- **Size and start.** Wordbrace brings its checker, its safety rules and its messages, so Mustache, Eta, EJS, Tempura and
  Goatee are smaller. A process that loads Wordbrace and renders one title takes 6.3 ms. With Mustache it takes 4.1 ms,
  and Tempura, Goatee, Eta and EJS start sooner too. With LiquidJS it takes 12.7 ms.
- **Memory of templates that are kept.** 1,000 different templates take 1.6 MB, and 0.6 MB with Goatee.
- **Titles, and some links that are read and used once.** micromustache has higher numbers there. It does not escape HTML
  and remembers names from one template to the next, so our rules do not compare it in these tests. For a
  link that is used again they do: Wordbrace is faster in Bun and in a compiled program, and there is no clear
  difference in `workerd`.

[All results](docs/benchmarks.md) have every test, the versions, the computer and how to repeat them.
[Feature comparison](docs/comparison.md) compares Workers support, escaping, save-time checking and bundle size across
all thirteen engines.

## Documentation

Read it on [docs.bompus.com](https://docs.bompus.com/wordbrace/), with search, or here: the [overview](docs/README.md) lists every page: a first template, the guide, troubleshooting, the
benchmarks, the feature comparison and the design.

## Development

To set up, test and send a change, see [CONTRIBUTING.md](CONTRIBUTING.md).

## Sponsoring

Wordbrace is built and maintained by one person. If it saves you time, you can sponsor it monthly or once
through [GitHub Sponsors](https://github.com/sponsors/bompus), or leave a tip on
[Ko-fi](https://ko-fi.com/bompus).

## Security

See [SECURITY.md](SECURITY.md).

## Code of Conduct

Participation is covered by the [Code of Conduct](CODE_OF_CONDUCT.md), which is the Contributor Covenant under
CC BY 4.0.

## License

[MIT](LICENSE)
