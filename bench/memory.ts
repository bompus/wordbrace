// Memory of one engine in its own process: `bun memory.ts <engine> peak|heap`. Prints bytes, or "not supported".
import { heapStats } from "bun:jsc";
import { DATA } from "./cases.ts";
import { engineOf } from "./engines.ts";

const [name, what] = process.argv.slice(2);
const engine = name === "none" ? undefined : engineOf(name ?? "");
const read = await engine?.load();
const templates = engine?.templates();
const source = what === "peak" ? templates?.list1000 : templates?.condition;
if (engine !== undefined && source === undefined) {
  console.log("not supported");
  process.exit(0);
}
const heap = (): number => {
  Bun.gc(true);
  return heapStats().heapSize;
};

if (what === "peak") {
  if (read !== undefined && source !== undefined) {
    const render = read(source, "list1000");
    const data = DATA.list1000;
    for (let turn = 0; turn < 2000; turn++) {
      const text = render(data);
      text.charCodeAt(text.length >> 1);
    }
  }
  // Not `resourceUsage().maxRSS`: on Linux, a new process starts with the peak of the one that started it.
  const status = await Bun.file("/proc/self/status").text();
  console.log(Number(/VmHWM:\s+(\d+) kB/.exec(status)?.[1]) * 1024);
} else {
  const kept: unknown[] = [];
  const before = heap();
  if (read !== undefined && source !== undefined) {
    for (let turn = 0; turn < 1000; turn++) {
      const render = read(`${source}<p>${turn}</p>`, "condition");
      render(DATA.condition);
      kept.push(render);
    }
  }
  // What a `WeakRef` holds stays until the running work is done.
  await Bun.sleep(1);
  console.log(heap() - before);
  if (kept.length === -1) {
    console.log(kept);
  }
}
