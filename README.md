<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.svg?v=2">
    <img src="docs/assets/banner-light.svg?v=2" alt="Wordbrace: Templates that people can write and programs can trust" width="100%">
  </picture>
</h1>

<p align="center">
  <a href="https://github.com/bompus/wordbrace/actions/workflows/ci.yml"><img src="https://github.com/bompus/wordbrace/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <a href="LICENSE"><img src="https://badgen.net/badge/license/MIT/blue" alt="MIT license"></a>
</p>

<p align="center">
  <a href="#quick-start">Check and send a template</a>&nbsp;·
  <a href="docs/guide.md#what-people-can-write">Write a template</a>&nbsp;·
  <a href="#speed">Compare speed</a>&nbsp;·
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

## Speed

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/speed-dark.svg?v=1">
  <img src="docs/assets/speed-light.svg?v=1" alt="Bar chart of e-mails per second for an e-mail with a condition, used again and again, in Bun: Wordbrace 6,830,000, Tempura 6,250,000, Eta 4,330,000, Handlebars 1,740,000, Mustache 1,680,000, LiquidJS 890,000 and Goatee 164,000. Tempura, Eta and Handlebars make code from the template." width="100%">
</picture>

This is one of 30 tests: five templates, each used again and also read and used once, in Bun, in a compiled Bun program
and in `workerd`. Of the engines that escape HTML and need no generated code, Wordbrace was the fastest in all 30. The
engines that generate code were not faster in any test, and cannot run stored templates in a Worker.

Where it loses:

- **Size and start.** Wordbrace is 17.4 kB (minified and gzip), with its checker, its safety rules and its messages.
  Mustache is 2.8 kB and LiquidJS 25.5 kB. A process that loads Wordbrace and renders one title takes 4.5 ms, with
  Mustache 3.1 ms and with LiquidJS 10.7 ms.
- **Memory of templates that are kept.** 1,000 different templates take 1.4 MB, and 0.6 MB with Goatee.
- **Perhaps a link that is read and used once, in `workerd`.** micromustache may be faster there. It has no conditions,
  lists or escaping, and it remembers names from one template to the next, so our rules allow no comparison.

[All results](docs/benchmarks.md) have every test, the versions, the computer and how to repeat them.

## Quick start

The first release is not on npm yet. Until then, clone this repository and import from its `src/index.ts`.

```ts
import { templates } from "wordbrace";

const welcome = templates({
  output: "html",
  names: { first_name: "text", start_date: "date" },
  locale: "en-US",
  timeZone: "America/Denver",
});

// When somebody saves the template
const draft = welcome.check("<p>Hello {{frist_name}}, school starts on {{start_date}}.</p>");
if (!draft.ok) {
  console.log(draft.mistakes[0]?.message); // There is no "frist_name". Did you mean "first_name"?
}

// When the e-mail is sent
const saved = welcome.compile("<p>Hello {{first_name}}, school starts on {{start_date}}.</p>");
const result = saved.render({ first_name: "Ann & Bo", start_date: "2027-01-05" });
if (result.ok) {
  console.log(result.text); // <p>Hello Ann &amp; Bo, school starts on Jan 5, 2027.</p>
}
```

You can give the engine the text from your database each time: it remembers the 500 templates that are used most.
Templates in your own code can become functions [when you build](docs/guide.md#templates-that-are-known-when-you-build).
Then the program needs only 4.1 kB of Wordbrace. [The guide](docs/guide.md) shows all of it, and
[the design](docs/design.md) says why it works as it does.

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
