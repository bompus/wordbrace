// The same engines in a Worker. "prepare" reads a template and checks what it writes, which is not measured. After that,
// one request renders many times; "none" shows what a request costs.
import { CASES, DATA } from "./cases.ts";
import type { Reader, Render } from "./engines.ts";
import { absence, engineOf, prepare, readerOf } from "./engines.ts";

interface Ready {
  readonly read: Reader;
  readonly render: Render;
  readonly source: string;
}
const ready = new Map<string, Ready>();

export default {
  async fetch(request: Request): Promise<Response> {
    const query = new URL(request.url).searchParams;
    const what = query.get("what");
    if (what === "none") {
      return new Response("ok");
    }
    const name = CASES.find((one) => one === query.get("case"));
    if (name === undefined) {
      return new Response("there is no such case", { status: 404 });
    }
    const key = `${query.get("engine")} ${name}`;
    if (what === "prepare") {
      const engine = engineOf(query.get("engine") ?? "");
      const reason = absence(engine, name, query.get("mode") ?? "");
      const read = await readerOf(engine);
      const made = reason ?? prepare(engine, read, name);
      if (typeof made === "string") {
        return new Response(made, { status: 501 });
      }
      ready.set(key, { read, ...made });
      return new Response("ok");
    }
    const one = ready.get(key);
    if (one === undefined) {
      return new Response("not prepared", { status: 409 });
    }
    const { read, render, source } = one;
    const data = DATA[name];
    const turns = Number(query.get("turns"));
    let used = 0;
    if (query.get("mode") === "first") {
      for (let turn = 0; turn < turns; turn++) {
        const text = read(source, name)(data);
        used += text.charCodeAt(text.length >> 1);
      }
    } else {
      for (let turn = 0; turn < turns; turn++) {
        const text = render(data);
        used += text.charCodeAt(text.length >> 1);
      }
    }
    return new Response(used > 0 ? "ok" : "nothing was written", { status: used > 0 ? 200 : 500 });
  },
};
