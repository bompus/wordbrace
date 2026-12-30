# Feature comparison

What each JavaScript template engine in the benchmark cohort supports, read from its package metadata and benchmark source on 2026-12-29. [Benchmarks](benchmarks.md) measures speed, memory, startup and bundle size for the same 12 packages pinned in `bench/package.json`. Each table lists Wordbrace first, then the other engines in alphabetical order.

## Safety and Workers

An engine that compiles templates with `eval` or `new Function` at runtime cannot render database-stored templates in Cloudflare Workers, strict CSP environments or binaries built with `bun build --compile --aot --disallow-code-generation-from-strings=strict`.

| Engine             | Stored templates in Workers      | HTML escaping                      | URL encoding           | Built-in resource limits        |
| ------------------ | -------------------------------- | ---------------------------------- | ---------------------- | ------------------------------- |
| **Wordbrace**      | Yes                              | Context-aware                      | Yes, with scheme check | Parse, render and output limits |
| EJS                | No (generates code)              | Yes (`<%= %>`)                     | No                     | No                              |
| Eta                | No (generates code)              | Yes (`<%= %>`)                     | No                     | No                              |
| Goatee             | Yes (without function-call tags) | Opt-in (`{{%x}}`)                  | Opt-in (`{{%%x}}`)     | No                              |
| Handlebars         | No (generates code)              | Yes (`{{x}}`)                      | No                     | No                              |
| @huggingface/jinja | Yes                              | No                                 | No                     | No                              |
| LiquidJS           | Yes                              | Opt-in (`outputEscape`)            | Filter (`url_encode`)  | Parse, render and memory limits |
| micromustache      | Yes                              | No                                 | No                     | No                              |
| model-language     | Yes                              | No                                 | No                     | No                              |
| Mustache           | Yes                              | Yes (`{{x}}`)                      | No                     | No                              |
| Nunjucks           | No (generates code)              | Yes (default; `autoescape` option) | Filter (`urlencode`)   | No                              |
| Pug                | No (generates code)              | Yes (`#{x}`)                       | No                     | No                              |
| Tempura            | No (generates code)              | Yes (`{{x}}`)                      | No                     | No                              |

Goatee generates code only for a tag that calls a function, so stored Goatee templates run in Workers only when they contain no function-call tags. Handlebars and Wordbrace can also precompile fixed templates at build time (`handlebars/runtime` is 6.4 kB min+gzip; `wordbrace/build` precompiles templates for `wordbrace/runtime`, which is 4.9 kB min+gzip without template code). Precompiled templates run in Workers, but templates stored in a database cannot be precompiled ahead of time.

## Checking and language

| Engine             | Checks names before render             | Conditionals and loops | Built-in date format | Arbitrary JS in templates                      |
| ------------------ | -------------------------------------- | ---------------------- | -------------------- | ---------------------------------------------- |
| **Wordbrace**      | Names, types, formats and HTML context | Yes                    | Yes                  | No                                             |
| EJS                | No                                     | Yes                    | No                   | Yes                                            |
| Eta                | No                                     | Yes                    | No                   | Yes                                            |
| Goatee             | No                                     | Yes                    | No                   | Function-call tags only                        |
| Handlebars         | No                                     | Yes                    | No                   | No (custom helpers)                            |
| @huggingface/jinja | No                                     | Yes                    | No                   | No                                             |
| LiquidJS           | Lists top-level names (host checks)    | Yes                    | Yes (`date` filter)  | No                                             |
| micromustache      | No                                     | No                     | No                   | No                                             |
| model-language     | Top-level names only                   | Yes                    | No                   | No                                             |
| Mustache           | No                                     | Sections only          | No                   | No                                             |
| Nunjucks           | No                                     | Yes                    | No                   | Yes (unsandboxed expressions; trusted authors) |
| Pug                | No                                     | Yes                    | No                   | Yes                                            |
| Tempura            | No (`#expect` declares params only)    | Yes                    | No                   | Yes (expressions)                              |

Wordbrace also reports typos with their line, column and suggested name, and lets the host decide whether a missing value renders empty, uses a fallback or holds the message back. See [Guide](guide.md) for the template language and checking API.

## Package and size

Bundle sizes come from [Benchmarks § Size](benchmarks.md#size) (browser bundle built with `bun build`).

| Engine             | Version | Direct deps ↓ | Minified + gzip, kB ↓ | License      |
| ------------------ | ------- | ------------: | --------------------: | ------------ |
| **Wordbrace**      | 0.2.3   |             0 |                  23.7 | MIT          |
| EJS                | 7.0.2   |             0 |                   7.2 | Apache-2.0   |
| Eta                | 4.6.1   |             0 |                   5.1 | MIT          |
| Goatee             | 2.0.2   |             0 |                   3.5 | MIT          |
| Handlebars         | 4.7.10  |             5 |                  32.6 | MIT          |
| @huggingface/jinja | 0.5.13  |             0 |                  15.3 | MIT          |
| LiquidJS           | 10.31.1 |             1 |                  25.5 | MIT          |
| micromustache      | 8.0.3   |             0 |                   2.2 | MIT          |
| model-language     | 1.1.0   |             0 |                   9.4 | MIT          |
| Mustache           | 4.2.0   |             0 |                   2.8 | MIT          |
| Nunjucks           | 3.2.4   |             3 |                  30.7 | BSD-2-Clause |
| Pug                | 3.0.4   |             8 |                 228.8 | MIT          |
| Tempura            | 1.0.1   |             0 |                   2.6 | MIT          |

## When another engine fits better

- Use `Eta`, `EJS`, `Tempura`, `Nunjucks` or `Pug` when developers write trusted templates, you want JavaScript expressions or full page layouts, and you do not render user-stored templates in Workers.
- Use `Mustache` or `Goatee` when you want a smaller bundle without save-time schema checking or context-aware HTML rules.
- Use `LiquidJS` when your authors already write Shopify-compatible Liquid templates and filters.
- Use `Wordbrace` when non-developers edit stored templates for e-mails, messages or titles, and you want mistakes caught on save with Workers safety and no `eval`.
