# Changelog

## Unreleased

### Added

- Check a template against declared names, with the place, the reason and often a suggestion for every
  mistake. It also says what to write in place of `{{#if}}`, `|`, `==` and other signs of other template languages.
- Render checked templates as text, as one line, as HTML and as a web address, with limits on work and length.
- A build step that turns templates in code into functions, with a plugin for `Bun.build`.
- A line with only block tags leaves nothing behind, also when such lines follow each other.
- Compare a text, a choice or a number in a condition: `{{if status is "paid"}}`, `{{if count is 1}}`.
- Conditions, lists, fallbacks and formats for dates, numbers and lists, and formats that the host adds.
- A template that is used more than a few times gets functions of its own, without `eval`, and so does one with more
  than 50 items in a list at its first use. Templates of only fixed text and names, such as titles and links, get one
  when they are read, and keep it. Any other that is not in use keeps only its text when the memory is needed. A
  Cloudflare Worker needs a compatibility date of 2025-05-05 or later.
- The engine remembers the 500 templates that are used most by their text, from the second time that they come. `keep` changes
  the number, and `keep: 0` turns it off. A remembered template cannot be changed.
- A day such as `2027-01-05` is written once for each format and remembered, up to 1,000 days.
- A title or a link of the build step is written in one step.
- A function of the build step reads names, numbers and list items itself, which is much faster in a compiled program.
- Wrong options throw when the engine is made, also in JavaScript without types. The time zone is checked when
  there are dates or formats that the host adds, which can use it.
- A wrong value in a condition is a problem, and neither the condition nor its opposite is true.
- A name in a group that is an empty text is missing, as in a group that is not there.
- An address with a value in it is written plainly: without backslashes, tabs and line breaks, and in HTML with `&amp;`
  as the only character by its name or number. A browser could read others as the end of the host.
- The fixed start of an address can have 2,000 characters in front of the "/" after its host.
- A list with values in an address needs the start of the address before it, and the end behind it.
- An address may have `//` behind its host, as in `https://school.example//x`. Only at the start it leads elsewhere.
