<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/bompus/wordbrace/HEAD/docs/assets/banner-dark.svg?v=2">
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

Five templates were used again and again in Bun, in a compiled Bun program and in `workerd`. Of the engines tested
that escape HTML and need no generated code, Wordbrace was the fastest in all 15 of these tests: 1.9 to 3.7 times as
fast as Mustache and 5.4 to 14.3 times as fast as LiquidJS. When a template is read and used once, one of them was
clearly faster in one of 15 tests: Goatee, 1.06 times as fast for a link in the compiled program.

Where it loses:

- **Links, against engines that do not encode the value for an address.** micromustache, which has no conditions,
  lists or escaping, was 4.7 to 5.9 times as fast for a link that is read and used once, and 1.4 to 1.6 times for one
  that is used again. In Bun, Tempura was 1.9 times and Eta 1.7 times as fast for a link that is used again; both
  generate code, and cannot run stored templates in a Worker. None of the three checks where the link leads.
- **A very long list, once.** In Bun, Tempura was 1.05 times as fast for an e-mail with 1,000 items that is read and
  used once.
- **Size and start.** Wordbrace is 15.6 kB (minified and gzip), with its checker, its safety rules and its messages.
  Mustache is 2.8 kB and LiquidJS 25.5 kB. A process that loads Wordbrace and renders one title takes 5.1 ms, with
  Mustache 3.2 ms and with LiquidJS 10.3 ms.

Templates in your own code can become functions [when you build](docs/guide.md#templates-that-are-known-when-you-build).
Then the program needs only 3.7 kB of Wordbrace and starts in 2.9 ms. In Bun and in the compiled program, 8 of these 10
tests were clearly faster too, 1.1 to 2.2 times; in `workerd`, only the link was, 1.3 times.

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
