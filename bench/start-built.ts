// A new process that loads one built template and renders it.
import { DATA, expected } from "./cases.ts";
// The others load the list of engines, so this one does too.
import "./engines.ts";
import { title } from "./start-templates.ts";

const result = title.render(DATA.title);
if (!result.ok || result.text !== expected("title")) {
  throw new Error("wrong text");
}
