// A new process that loads one engine and renders one title: `bun start.ts <engine>`.
import { DATA } from "./cases.ts";

const data = DATA.title;
const source = "{{first_name}} at {{school}}, {{start_date}}";

async function render(name: string): Promise<string> {
  switch (name) {
    case "Wordbrace": {
      const { templates } = await import("../src/index.ts");
      const names = { first_name: "text", school: "text", start_date: "text" } as const;
      const html = templates({ names, output: "html", locale: "en-US", timeZone: "UTC" });
      const result = html.compile(source).render(data);
      return result.ok ? result.text : "";
    }
    case "LiquidJS": {
      const { Liquid } = await import("liquidjs");
      return String(new Liquid({ outputEscape: "escape" }).parseAndRenderSync(source, data));
    }
    case "Mustache":
      return (await import("mustache")).default.render(source, data);
    case "Handlebars":
      return (await import("handlebars")).default.compile(source)(data);
    case "Eta": {
      const { Eta } = await import("eta");
      const text = "<%= it.first_name %> at <%= it.school %>, <%= it.start_date %>";
      return new Eta().renderString(text, data);
    }
    case "Tempura": {
      const { compile } = await import("tempura");
      return String(compile(`{{#expect first_name,school,start_date}}${source}`)(data));
    }
    case "Goatee":
      return (await import("goatee")).default.fill(source.replaceAll("{{", "{{%"), data);
    default:
      return "Ann &amp; Bo at North &lt;Hill, January 5, 2027";
  }
}

const text = await render(process.argv[2] ?? "none");
if (text !== "Ann &amp; Bo at North &lt;Hill, January 5, 2027") {
  throw new Error(`wrong text: ${text}`);
}
