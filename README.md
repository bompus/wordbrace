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

Wordbrace is a small template engine for text that people write: e-mails, messages, labels and titles. It knows
which names a template may use, so mistakes show when the template is saved, not when it is sent.

**It is not on npm yet.** Checking, rendering and the build step work.
[The guide](docs/guide.md) shows how to use it, and [the design](docs/design.md) says why it works as it does.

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

Five templates were used again and again, and also read and used once, in Bun, in a compiled Bun program and in
`workerd`. Of the engines tested that escape HTML and need no generated code, Wordbrace was the fastest in all 30 of
these tests. For templates that are used again, it was 1.9 to 6.1 times as fast as Mustache and 5.4 to 18.7 times as fast
as LiquidJS. The engines that generate code were not faster in any test either, and cannot run stored templates in a
Worker.

The engine remembers the templates that are used most, so a program can give it the text from its database each time. For
an e-mail with a condition, that was 2.9 times as fast as Mustache, which remembers texts too. In the 30 tests, this
memory is turned off.

Where it loses:

- **Perhaps a link that is read and used once, in `workerd`.** micromustache, which has no conditions, lists or escaping
  and does not check where a link leads, may be faster there. It remembers names from one template to the next, so our
  rules allow no comparison of first use with it.
- **Size and start.** Wordbrace is 17.4 kB (minified and gzip), with its checker, its safety rules and its messages.
  Mustache is 2.8 kB and LiquidJS 25.5 kB. A process that loads Wordbrace and renders one title takes 4.5 ms, with
  Mustache 3.1 ms and with LiquidJS 10.7 ms.
- **Memory of templates that are kept.** 1,000 different templates take 1.4 MB, and 0.6 MB with Goatee.

Templates in your own code can become functions [when you build](docs/guide.md#templates-that-are-known-when-you-build).
Then the program needs only 4.1 kB of Wordbrace and starts in 3.0 ms. In Bun and in the compiled program, 9 of these 10
tests were clearly faster too: 1.1 to 1.5 times in Bun, and 1.2 to 2.3 times in the compiled program, most with lists.
One was slower: a link in the compiled program, 0.8 times as fast. In `workerd`, the e-mail with 1,000 items was 1.2
times as fast, and the others had no clear difference.

[All results](docs/benchmarks.md) have the versions, the computer and every test.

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
