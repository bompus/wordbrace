// Memory of one engine in its own process: `bun memory.ts <engine> peak|heap`. Prints bytes.
import { heapStats } from "bun:jsc";
import { DATA } from "./cases.ts";
import { ENGINES } from "./engines.ts";

const [name, what] = process.argv.slice(2);
const engine = ENGINES.find((one) => one.name === name);
if (name !== "none" && engine === undefined) {
  throw new Error(`there is no engine "${name}"`);
}
const heap = (): number => {
  Bun.gc(true);
  return heapStats().heapSize;
};

if (what === "peak") {
  const source = engine?.templates.list1000;
  if (engine !== undefined && source !== undefined) {
    const render = engine.read(source, "list1000");
    for (let turn = 0; turn < 2000; turn++) {
      const text = render(DATA.list1000);
      text.charCodeAt(text.length >> 1);
    }
  }
  console.log(process.resourceUsage().maxRSS * (process.platform === "darwin" ? 1 : 1024));
} else {
  const source = engine?.templates.condition;
  const kept: unknown[] = [];
  const before = heap();
  if (engine !== undefined && source !== undefined) {
    for (let turn = 0; turn < 1000; turn++) {
      const render = engine.read(`${source}<p>${turn}</p>`, "condition");
      render(DATA.condition);
      kept.push(render);
    }
  }
  console.log(heap() - before);
  if (kept.length === -1) {
    console.log(kept);
  }
}
