# Troubleshooting

Wordbrace reports three kinds of errors, at different times:

- **Mistakes** in a template come from `check`. Show their `message` to the person who wrote it.
- **Problems** with the values come from `render`. They are for you.
- **A thrown error** means that the engine itself is set up wrong, or that `compile` got a template with a mistake.

[All codes](guide.md#codes-of-mistakes) are in the guide. Below are the ones that need an explanation.

## Mistakes in a template

### `There is no "…"`

The template uses a name that you did not declare. Either it is a typing mistake, and the message suggests the right one,
or you need to add the name to `names`.

### `… is yes or no and cannot be printed`

Use it in a condition: `{{if approved}} … {{/if}}`.

### `… is a list`

Repeat something for each item: `{{each paper in papers}} … {{/each}}`. To write the items in one sentence, use
`{{papers as "list"}}`, or `{{students.name as "list"}}` for one name of each item. The number of items is
`{{papers.count}}`.

### `Names cannot be used inside <script>`

No value is safe there, whatever it is. Put the value into the text of the page or into an attribute, and let your script
read it from there.

### `Put quotes around the value of "…"`

Write `<a href="{{site}}">`, not `<a href={{site}}>`. Without quotes, a value with a space would change the HTML.

### `… can be missing`

This is a warning, so the template still works. If the value is missing, the render fails. Write what should be there
instead, `{{teacher or "your teacher"}}`, or put the sentence into `{{if teacher}} … {{/if}}`.

`{{if trip.paid}}` and `{{each stop in trip.stops}}` need a value too. When there may be no trip at all, put
`{{if trip}} … {{/if}}` around them.

### `"lines" writes <br> …`

The format `"lines"` can only stand between tags, such as in `<p>{{comment as "lines"}}</p>`. In an attribute or a
`<title>`, write the name without the format. After an `<svg>` or `<math>` it is refused too. Put the text before it.

### `A text in "fill" could make a browser load something`

In some attributes of SVG, a text such as `url(https://…)` is an address. Declare the name as a choice, with the colors
that you allow: `{ kind: "choice", of: ["red", "#00aa55"] }`.

`sandbox`, `allow` and `csp` of a frame, `type` and `language` of a `<script>`, and `rel` of a `<link>` need a choice too.
A text there could give the frame more rights, or make a browser run data as a script or load a stylesheet.

## Problems with the values

### `There is no value for "…"`

The value is absent, `null` or empty text. Give one, let the template have a fallback, or set `missing: "empty"` to leave
nothing there.

### `The value of "…" is not a date`

A date is a `Date`, a day such as `"2027-01-05"`, or a full ISO time. `"01/05/2027"` is not accepted, because it can mean
two different days.

### `The value of "…" is not text`

Numbers are not turned into text by themselves. Declare the name as `"number"`, or pass `String(value)`.

## Errors that are thrown

### `"timeZone" is missing`

`locale` and `timeZone` are required, so that a date never depends on the computer that runs the program. Use a name such
as `"America/Denver"` or `"UTC"`.

### `invalid time zone`

The name must be a full one from the time zone list: `"America/Denver"`, not `"Denver"`. Node.js words this message
differently.

### `… is not a kind`

`names` has a kind that does not exist, such as `"string"`. The word is `"text"`. The guide has [all
kinds](guide.md#kinds-of-names).

### `TemplateError`

`compile` throws when a template has a mistake, and is meant for templates in your own code. For text that people wrote,
use `check`, which returns the mistakes.

### It fails in a Cloudflare Worker

Set the compatibility date to 2025-05-05 or later. Wordbrace uses `WeakRef`, which older dates don't have.

## The result has `&amp;` in it

The value was made safe for HTML, which is right for HTML. For a subject line use `output: "line"`, and for plain text
`output: "text"`. If you see `&amp;amp;`, the value was escaped before you gave it to Wordbrace.

## Still stuck?

[Open an issue](https://github.com/bompus/wordbrace/issues) with the smallest template and names that show it, the
message, and the runtime with its version.
