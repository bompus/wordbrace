// The same engines in a Worker. One request renders a template many times; "none" shows what a request costs.
import type { CaseName } from "./cases.ts";
import { CASES, DATA, expected } from "./cases.ts";
import { ENGINES } from "./engines.ts";

export default {
  fetch(request: Request): Response {
    const query = new URL(request.url).searchParams;
    const name = CASES.find((one) => one === query.get("case")) ?? "title";
    const engine = ENGINES.find((one) => one.name === query.get("engine"));
    const turns = Number(query.get("turns"));
    if (engine === undefined) {
      return new Response("ok");
    }
    const source = engine.templates[name satisfies CaseName];
    if (source === undefined) {
      return new Response("not supported", { status: 501 });
    }
    try {
      let render = engine.read(source, name);
      let used = 0;
      let text = "";
      for (let turn = 0; turn < turns; turn++) {
        if (query.get("mode") === "first") {
          render = engine.read(source, name);
        }
        text = render(DATA[name]);
        used += text.charCodeAt(text.length >> 1);
      }
      const isRight = text === expected(name, engine.escapes) && used > 0;
      return new Response(isRight ? "ok" : "wrong text", { status: isRight ? 200 : 500 });
    } catch (error) {
      return new Response(`does not run: ${String(error)}`, { status: 501 });
    }
  },
};
