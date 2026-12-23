# Changelog

## Unreleased

### Added

- Check a template against declared names, with the place, the reason and a suggestion for every mistake.
- Render checked templates as text, as one line, as HTML and as a web address, with limits on work and length.
- A build step that turns templates in code into functions, with a plugin for `Bun.build`.
- Conditions, lists, fallbacks and formats for dates, numbers and lists, and formats that the host adds.
- Wrong options throw when the engine is made, also in JavaScript without types. The time zone is checked when
  there are dates or formats that the host adds, which can use it.
- A wrong value in a condition is a problem, and neither the condition nor its opposite is true.
- An address with a value in it is written plainly: without backslashes, tabs and line breaks, and in HTML with `&amp;`
  as the only character by its name or number. A browser could read others as the end of the host.
- The fixed start of an address can have 2,000 characters in front of the "/" after its host.
- A list with values in an address needs the start of the address before it, and the end behind it.
- An address may have `//` behind its host, as in `https://school.example//x`. Only at the start it leads elsewhere.
