import { describe, expect, test } from "bun:test";
import { templates } from "../src/index.ts";
import { Kept } from "../src/keep.ts";

const place = { locale: "en-US", timeZone: "UTC" };
const names = { first_name: "text", nickname: { kind: "text", optional: true } } as const;

/** SIEVE in the plainest way: a list with the oldest first. */
class Plain {
  readonly list: { text: string; wasUsed: boolean }[] = [];
  private hand = 0;
  private readonly most: number;
  constructor(most: number) {
    this.most = most;
  }
  has(text: string): boolean {
    const entry = this.list.find((one) => one.text === text);
    if (entry !== undefined) {
      entry.wasUsed = true;
    }
    return entry !== undefined;
  }
  add(text: string): void {
    const characters = (): number => this.list.reduce((sum, one) => sum + one.text.length, 0);
    while (this.list.length >= this.most || characters() + text.length > 2_000_000) {
      const entry = this.list[this.hand]!;
      if (entry.wasUsed) {
        entry.wasUsed = false;
        this.hand++;
      } else {
        this.list.splice(this.hand, 1);
      }
      if (this.hand === this.list.length) {
        this.hand = 0;
      }
    }
    this.list.push({ text, wasUsed: false });
  }
}

describe("templates that are kept", () => {
  test("the same are kept as by the plainest SIEVE", () => {
    let seed = 7;
    const random = (below: number): number => {
      seed = (seed * 48_271) % 2_147_483_647;
      return seed % below;
    };
    for (const most of [1, 2, 3, 10, 40]) {
      for (const long of [1, 150_000]) {
        const [kept, plain] = [new Kept<string>(most), new Plain(most)];
        for (let turn = 0; turn < 3000; turn++) {
          const which = Math.min(random(60), random(60));
          const text = `${which} `.padEnd(1 + (which % 4) * long, "x");
          const value = kept.get(text);
          expect(value !== undefined).toBe(plain.has(text));
          if (value === undefined) {
            kept.add(text, text);
            plain.add(text);
          } else {
            expect(value).toBe(text);
          }
        }
      }
    }
  });

  test("a text that is too long for all is not kept, and drops no other", () => {
    const kept = new Kept<number>(5);
    kept.add("a", 1);
    kept.add("x".repeat(2_000_001), 2);
    expect(kept.get("a")).toBe(1);
    expect(kept.get("x".repeat(2_000_001))).toBeUndefined();
  });

  test("a text is known when it comes again, and others like it are not", () => {
    const kept = new Kept<number>(5);
    const texts = Array.from({ length: 500 }, (_, index) => `<p>Dear {{first_name}},</p> ${index}`);
    const known = texts.filter((text) => kept.cameBefore(text));
    expect(known).toEqual([]);
    for (const text of ["", "a", "{{first_name}}", "x".repeat(100_000)]) {
      kept.cameBefore(text);
      expect(kept.cameBefore(text)).toBe(true);
    }
    expect(new Kept<number>(0).cameBefore("a")).toBe(false);
  });

  test("as many texts as are kept can take turns", () => {
    for (const [keep, count] of [
      [500, 2],
      [500, 500],
      [3000, 3000],
    ] as const) {
      const engine = templates({ names, output: "html", keep, ...place });
      // "Template 100" and "Template 221" are among them: a small table had one place for both.
      const sources = Array.from({ length: count }, (_, index) => `Template ${100 + index * 121}`);
      const [, second, third] = [1, 2, 3].map(() => sources.map((one) => engine.compile(one)));
      expect(third!.every((one, index) => one === second![index])).toBe(true);
    }
  });

  test("the same text gives the same template, for each engine alone", () => {
    const engine = templates({ names, output: "html", ...place });
    const other = templates({ names, output: "text", ...place });
    for (const source of ["{{first_name}}", '{{nickname or "there"}}']) {
      const template = engine.compile(source);
      expect(engine.compile(source)).not.toBe(template);
      const kept = engine.compile(source);
      expect(engine.compile(source)).toBe(kept);
      const checked = engine.check(source);
      expect(checked.ok && checked.template).toBe(kept);
      expect(other.compile(source)).not.toBe(kept);
      expect(kept.render({ first_name: "&", nickname: "&" })).toEqual({
        ok: true,
        text: "&amp;",
      });
      const text = other.compile(source).render({ first_name: "&", nickname: "&" });
      expect(text).toEqual({ ok: true, text: "&" });
    }
  });

  test("what one caller gets, no other can change", () => {
    const engine = templates({ names, output: "html", ...place });
    for (const source of ["{{first_name}}", "{{first_name}}{{if nickname}}x{{/if}}"]) {
      engine.check(source);
      const checked = engine.check(source) as any;
      expect(() => checked.template.uses.push("x")).toThrow(TypeError);
      expect(() => checked.warnings.push("x")).toThrow(TypeError);
      expect(() => (checked.template.render = () => "x")).toThrow(TypeError);
      expect(() => (checked.ok = false)).toThrow(TypeError);
      for (let use = 0; use < 8; use++) {
        expect(engine.compile(source).render({ first_name: "Ann" })).toEqual({
          ok: true,
          text: "Ann",
        });
      }
    }
  });

  test("mistakes are found each time", () => {
    const engine = templates({ names, output: "html", ...place });
    for (let turn = 0; turn < 3; turn++) {
      expect(engine.check("{{firstname}}").ok).toBe(false);
      expect(() => engine.compile("{{firstname}}")).toThrow("first_name");
    }
  });

  test("`keep` says how many, and 0 keeps none", () => {
    const none = templates({ names, output: "html", keep: 0, ...place });
    expect(none.compile("{{first_name}}")).not.toBe(none.compile("{{first_name}}"));
    const one = templates({ names, output: "html", keep: 1, ...place });
    one.compile("{{first_name}}");
    const first = one.compile("{{first_name}}");
    expect(one.compile("{{first_name}}")).toBe(first);
    for (const other of [
      "{{first_name}}!",
      "{{first_name}}!",
      "{{first_name}}?",
      "{{first_name}}?",
    ]) {
      one.compile(other);
    }
    expect(one.compile("{{first_name}}")).not.toBe(first);
    for (const keep of [-1, 1.5, Number.NaN, "5", null] as any[]) {
      expect(() => templates({ names, output: "html", keep, ...place })).toThrow(RangeError);
    }
  });
});
