// Runs a file with templates in a process of its own, so that every build reads the files as they are now.
// The module goes behind a zero character, because the file may print something itself.
import { toModule } from "./build.ts";

const [file = "", options = "{}"] = process.argv.slice(2);
const templates = (await import(file)) as Readonly<Record<string, unknown>>;
process.stdout.write(
  `\0${toModule(templates, JSON.parse(options) as Parameters<typeof toModule>[1])}`,
);
