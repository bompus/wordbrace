# Make a first template

A school sends an e-mail to new families. Somebody in the office writes the text, and your program fills in the names.
You need Wordbrace [installed](../README.md#quick-start) for this.

## 1. Say which names a template may use

Save this as `welcome.mjs`:

```js
import { templates } from "wordbrace";

const welcome = templates({
  output: "html",
  names: {
    first_name: "text",
    start_date: "date",
    teacher: { kind: "text", optional: true },
  },
  locale: "en-US",
  timeZone: "America/Denver",
});
```

`output: "html"` makes every value safe to put into HTML. `optional: true` says that a family may not have a teacher yet.

## 2. Check what somebody wrote

Add this. It is what you do when a person presses "Save":

```js
function save(text) {
  const checked = welcome.check(text);
  if (checked.ok) {
    console.log("Saved."); // store the text, for example in your database
  } else {
    for (const mistake of checked.mistakes) {
      console.log(`Line ${mistake.line}: ${mistake.message}`);
    }
  }
}

save("<p>Hello {{frist_name}},</p>");
save("<p>Hello {{first_name}},</p>");
```

Run it with `bun welcome.mjs` or `node welcome.mjs`:

```text
Line 1: There is no "frist_name". Did you mean "first_name"?
Saved.
```

The messages are for the person who writes, so you can show them as they are.

## 3. Fill in the values

Add this. It is what you do when you send the e-mail:

```js
const text = `<p>Hello {{first_name}},</p>
<p>School starts on {{start_date as "long date"}}.</p>
<p>Your teacher is {{teacher or "not chosen yet"}}.</p>`;

function send(values) {
  const checked = welcome.check(text);
  if (!checked.ok) {
    throw new Error("This template has mistakes.");
  }
  const result = checked.template.render(values);
  if (result.ok) {
    console.log(result.text);
  } else {
    console.log("Not sent:", result.problems.map((problem) => problem.message).join(" "));
  }
}

send({ first_name: "Ann & Bo", start_date: "2027-01-05" });
send({ first_name: "Kay" });
```

The first family gets its e-mail. The second one has no date, so nothing half-finished goes out:

```text
<p>Hello Ann &amp; Bo,</p>
<p>School starts on January 5, 2027.</p>
<p>Your teacher is not chosen yet.</p>
Not sent: There is no value for "start_date".
```

You don't have to keep the checked template yourself. The engine remembers those that you use most.

## The words Wordbrace uses

| Word     | Meaning                                                                  |
| -------- | ------------------------------------------------------------------------ |
| Name     | Something a template may use, such as `first_name`. You declare each one |
| Kind     | What a name is: text, a number, a date, yes or no, a list and so on      |
| Format   | How a value is written, such as `as "long date"`                         |
| Fallback | What to write when a value is missing: `{{teacher or "not chosen yet"}}` |
| Mistake  | Something wrong in the template, found when you check it                 |
| Problem  | Something wrong with the values, found when you render                   |

## Next

- [What people can write](guide.md#what-people-can-write): conditions, lists and comparisons.
- [Kinds of names](guide.md#kinds-of-names) and [formats](guide.md#formats).
- [Templates that are known when you build](guide.md#templates-that-are-known-when-you-build): a smaller program.
