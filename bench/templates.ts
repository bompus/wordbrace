// The templates of Wordbrace for the build step: `run.ts` puts functions in their place.
import { templates } from "../src/index.ts";
import { designed as write } from "./cases.ts";
import { names } from "./names.ts";

const place = { locale: "en-US", timeZone: "UTC" };
const html = templates({ names, output: "html", ...place });
const url = templates({ names, output: "url", ...place });

const list =
  "<p>Hello {{first_name}},</p><ul>{{each student in students}}<li>{{student.name}}: grade {{student.grade}}</li>{{/each}}</ul>";

export const title = html.compile("{{first_name}} at {{school}}, {{start_date}}");
export const link = url.compile("https://school.example/s/{{id}}/edit");
export const condition = html.compile(
  "<p>Hello {{nickname or first_name}},</p>{{if approved}}<p>Your place is confirmed. School starts on {{start_date}}.</p>{{else}}<p>We still wait for your papers.</p>{{/if}}<p>See you soon at {{school}}!</p>",
);
export const list10 = html.compile(list);
export const list1000 = html.compile(list);
export const designed = html.compile(write((name) => `{{${name}}}`, "{{id}}"));
