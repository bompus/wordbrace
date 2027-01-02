// Renders one case many times, for scripts/count.ts, which counts the instructions of this process. Runs in Bun and in
// Node, with the dist/ of any version: `<dist> <case> <first|again|built> <renders>`. With 0 renders, it does only
// what comes before them.
import { CASES, load } from "./count-cases.ts";

const [dist = "", name = "", mode = "", renders = "0"] = process.argv.slice(2);
const found = Object.entries(CASES).find(([one]) => one === name)?.[1];
const render = found && (await load(dist, found))[mode];
if (render === undefined) {
  throw new Error(`There is no case "${name}", ${mode}.`);
}
// In 100 parts, so that the runtime can compile the code between them.
let used = 0;
for (let part = 0; part < 100; part++) {
  for (let turn = 0; turn < Number(renders) / 100; turn++) {
    used += render().charCodeAt(3);
  }
  await new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
}
if (used === 0 && Number(renders) > 0) {
  throw new Error("nothing was rendered");
}
