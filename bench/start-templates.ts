// The one template of start-built.ts, for the build step.
import { templates } from "../src/index.ts";
import { names } from "./names.ts";

export const title = templates({
  names,
  output: "html",
  locale: "en-US",
  timeZone: "UTC",
}).compile("{{first_name}} at {{school}}, {{start_date}}");
