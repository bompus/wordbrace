// A new process that loads one engine and renders one title: `bun start.ts <engine>`.
import { engineOf, prepare } from "./engines.ts";

const engine = engineOf(process.argv[2] ?? "");
// Also checks that the text is right.
if (prepare(engine, await engine.load(), "title") === "does not run") {
  throw new Error(`${engine.name} does not run`);
}
