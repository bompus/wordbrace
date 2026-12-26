# Contributing to Wordbrace

Bug reports and pull requests are welcome. For a larger change, open an issue first so that we can agree on the
scope. [docs/design.md](docs/design.md) says what Wordbrace promises and what it leaves out on purpose.

## Setup

You need [Bun](https://bun.sh) 1.4.4 or later.

```sh
bun install --frozen-lockfile
bun run check
```

`bun run check` runs, in this order:

1. `bun fmt --no-script --check`: the format. `bun fmt --no-script` fixes it.
2. `oxlint --deny-warnings .`: lint rules that know the types.
3. `bun --check --tsconfig-override tsconfig.json`: the types.
4. `bun test`: the tests. `bun test test/<name>.test.ts` runs one file.
5. `bun bench/report.ts --check`: the benchmark document and the chart. `bun bench/report.ts` writes both.
6. `bun run check:package`: builds the package, installs it in an empty project, and uses it in Bun, Node, `workerd` and
   with the types.

## Pull requests

- Keep a change to one topic. A bug fix has a test that fails before the fix.
- Wordbrace has no dependencies and uses no `eval` or `new Function`. Both stay that way.
- A template and its values can come from anybody. A change to where or how a value is written says why it is
  safe, and has a test with a value that tries to break out.
- A claim about speed, memory or size follows [docs/benchmark-rules.md](docs/benchmark-rules.md).
- A change that users will notice since the last release gets a line under `Unreleased` in [CHANGELOG.md](CHANGELOG.md),
  or changes the line it belongs to. Before the first release, only a new feature does.
- Never commit credentials, customer data, or the names or paths of private projects.

## How changes land

The maintainer lands pull requests, and your commits keep you as their author.

## Conduct

Participation is covered by the [Code of Conduct](CODE_OF_CONDUCT.md).
