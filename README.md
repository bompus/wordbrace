<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/bompus/wordbrace/HEAD/docs/assets/banner-dark.svg?v=1">
    <img src="docs/assets/banner-light.svg?v=1" alt="Wordbrace: Templates that people can write and programs can trust" width="100%">
  </picture>
</h1>

<p align="center">
  <a href="https://github.com/bompus/wordbrace/actions/workflows/ci.yml"><img src="https://github.com/bompus/wordbrace/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <a href="LICENSE"><img src="https://badgen.net/badge/license/MIT/blue" alt="MIT license"></a>
</p>

Wordbrace is a small template engine for text that people write: e-mails, messages, labels and titles. It knows
which names a template may use, so mistakes show when the template is saved, not when it is sent.

**It is not on npm yet.** Checking and rendering work; a build step for templates in code comes next.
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

On five test templates that were used again and again, Wordbrace was the fastest of the engines tested that escape
HTML and need no generated code: 1.2 to 2.9 times as fast as Mustache, and 2.4 to 7.8 times as fast as LiquidJS, in
Bun, in a compiled Bun program and in `workerd`. Tempura, which generates code and cannot run stored templates in a
Worker, was 1.2 to 3.4 times as fast as Wordbrace in Bun.

Wordbrace is 12 kB (minified and gzip), larger than Mustache (2.8 kB) and smaller than LiquidJS (25.5 kB), and it
keeps more memory for each template than Mustache does. [All results](docs/benchmarks.md) have the versions, the
computer and every test that Wordbrace loses.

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
