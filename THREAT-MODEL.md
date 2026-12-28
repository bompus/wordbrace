# Threat model: Wordbrace

<!-- threat-model-format: 1 -->

## System

A dependency-free TypeScript template engine, published on npm and used as a library in Bun, Node 22+, browsers and
Cloudflare Workers. A host declares names, an output (text, line, html or url), a locale and limits, then checks and renders
templates that people wrote. `wordbrace/build` writes checked templates as a JavaScript module at build time.
`bench/`, `test/`, `scripts/` and `docs/` do not ship; `dist/` is built from `src/` by the publish workflow.

## Principals

- P1 Value author: anybody whose data becomes a value (a form field, a name, a link). Controls: every value, including
  text, link and list contents, but not values of kind html (the host cleans those). Trusted for: nothing.
- P2 Template author: staff who write templates. Controls: the full template source. Trusted for: the fixed text and HTML
  of their own template, including `<script>` in an HTML template. Not trusted for: names the host did not declare, host
  code, or more work than the limits allow.
- P3 Host developer: declares names, formats, options and limits, and runs the build step. Trusted for: everything.
- P4 Pull request author on GitHub: controls the contents of a pull request. Trusted for: nothing until merged.

## Assets

- A1 The page, message or address that the output goes into: script execution or a changed destination harms its reader.
- A2 Host data that was not declared as a name.
- A3 Host processing time and memory, which customers may share.
- A4 The npm package and its publish permission.

## Wanted

- W1 A value that leaves its place in HTML (text, quoted attribute) or in an address (other host, scheme, path climb). Where: S2, S3.
- W2 A template that reads something other than a declared name, such as a prototype property. Where: S1, S3.
- W3 A small template, or a value of ordinary size, that takes very long or uses much memory despite the limits, including
  slow regular expressions. Where: S1, S2, S3.
- W4 A template source or value that becomes code in a module written by the build step. Where: S4.
- W5 A way to publish a package that was not built from a reviewed commit on main. Where: S5.
- W6 One render or engine that changes or shows the values, templates or results of another. Where: S1, S3.

## Not wanted

- N1 HTML or a `<script>` that the template author wrote as fixed template text. Reason: trusted for their own HTML. Source: SECURITY.md.
- N2 What a format that the host added returns or does. Reason: the host's own code. Source: SECURITY.md.
- N3 A wrong message or wrong text without a security effect. Reason: an ordinary bug. Source: SECURITY.md.

## Validation

- V1 A finding gives the smallest template, names and values, the output that results, and why a browser reads it as harmful.
- V2 A resource finding gives the size of the input and how the work grows with it, and names the limit that does not stop it.

## Surfaces

### S1 Reading and checking a template

- paths: `src/index.ts`, `src/scan.ts`, `src/parse.ts`, `src/tree.ts`, `src/check.ts`, `src/words.ts`, `src/steps.ts`, `src/plain.ts`, `src/names.ts`, `src/problem.ts`, `src/suggest.ts`, `src/keep.ts`
- reached by: P2
- input: the template source
- invariants:
  - I1 A source longer than `limits.source` is refused before it is read. Enforced: `src/index.ts` `templates`, `src/check.ts` `check`.
  - I2 Every name in an accepted template was declared by the host. Enforced: `src/check.ts` `check`.
  - I3 An object that the engine keeps for the next caller is frozen. Enforced: `src/index.ts` `remember`.
- sinks: the steps that rendering trusts

### S2 Where a value stands in HTML or an address

- paths: `src/place.ts`, `src/doubts.ts`, `src/address.ts`, `src/escape.ts`
- reached by: P1, P2
- input: fixed template HTML and the values between it
- invariants:
  - I4 A value is accepted only in a place for which its escaping is enough. Enforced: `src/place.ts`.
  - I5 The fixed start of an address decides its host, or the whole value passes `isLink`. Enforced: `src/address.ts` `decidesPlace`, `isLink`, `staysInPlace`.
- sinks: HTML text, attributes, addresses

### S3 Rendering

- paths: `src/render.ts`, `src/values.ts`, `src/parts.ts`, `src/filled.ts`, `src/formats.ts`, `src/fast.ts`, `src/runtime.ts`
- reached by: P1
- input: the values of one render
- invariants:
  - I6 Rendering stops at `limits.steps` and `limits.output`. Enforced: `src/render.ts`, `src/fast.ts`.
  - I7 The fast path writes the same text and applies the same checks as the ordinary one. Enforced: `src/fast.ts`.
- sinks: the output text

### S4 Build step

- paths: `src/build.ts`, `src/build-worker.ts`, `src/write.ts`
- reached by: P2, P3
- input: checked templates and their names
- invariants:
  - I8 Template text enters the written module only as a JavaScript literal. Enforced: `src/build.ts` `toModule`, `src/write.ts` `writeFast`.
- sinks: JavaScript source that the host runs

### S5 Checks and publishing

- paths: `.github/workflows/*.yml`, `scripts/*`, `package.json`, `bun.lock`
- reached by: P4
- input: pull request contents, tags
- invariants:
  - I9 The job that can publish installs without dependency scripts and builds from a tagged commit that is on main. Enforced: `.github/workflows/publish.yml`.
- sinks: `npm publish`
