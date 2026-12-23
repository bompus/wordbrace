import type { Rules, Step } from "./check.ts";
import { check } from "./check.ts";
import { makeFast, writeLongList } from "./fast.ts";
import type { KnownFormat } from "./formats.ts";
import type { Rendered, Setup } from "./render.ts";
import { render, renderLong } from "./render.ts";

/** What all templates of one engine share. */
export interface Shared {
  readonly rules: Rules;
  readonly setup: Setup;
  /** The formats that the host added. */
  readonly added: ReadonlyMap<string, KnownFormat>;
}

/** What a template is made of. The build step needs it, and users do not. */
export interface Parts extends Shared {
  readonly source: string;
  readonly uses: readonly string[];
  readonly steps: readonly Step[];
}

/** After this many uses, a template gets functions of its own. For fewer, making them takes longer than they save. */
const FEW = 4;

/** A checked template. */
export class Made {
  readonly source: string;
  readonly uses: readonly string[];
  readonly render: (values: unknown) => Rendered;
  readonly #shared: Shared;
  /**
   * Reading a template takes a few thousandths of a millisecond, so one that is not in use keeps only its text: the
   * steps go when the memory is needed, and are read again.
   */
  #steps: WeakRef<readonly Step[]> | undefined;
  #fast: ((values: unknown) => string | undefined) | undefined;
  #kept: readonly Step[] | undefined = undefined;
  #times = 0;

  /** Of a template that has its function already, the steps are read when somebody asks for them. */
  constructor(
    source: string,
    uses: readonly string[],
    shared: Shared,
    made: readonly Step[] | ((values: unknown) => Rendered | undefined),
  ) {
    this.source = source;
    this.uses = uses;
    this.#shared = shared;
    // Both also work without their template, as in `const { render } = template`. They are made in methods of their
    // own: a function made here would keep `made`, and with it the steps.
    if (typeof made === "function") {
      this.render = this.#rendersWith(made);
    } else {
      this.#steps = new WeakRef(made);
      this.render = this.#renders();
    }
  }

  #rendersWith(write: (values: unknown) => Rendered | undefined): Made["render"] {
    return (values) => write(values) ?? this.#explain(values);
  }

  #renders(): Made["render"] {
    return (values) => this.#render(values);
  }

  #render(values: unknown): Rendered {
    if (this.#times <= FEW) {
      if (++this.#times <= FEW) {
        const { setup } = this.#shared;
        const { rendered, hasLongList } = renderLong(
          this.source,
          this.#read(),
          setup,
          values,
          writeLongList,
        );
        if (hasLongList) {
          // Functions for all of it are worth it at the next use.
          this.#times = FEW;
        }
        return rendered;
      }
      const steps = this.#read();
      this.#fast = makeFast(steps, this.#shared.setup);
      // A template that is in use without functions keeps its steps.
      this.#kept = this.#fast === undefined ? steps : undefined;
    }
    const text = this.#fast?.(values);
    return text === undefined ? this.#explain(values) : { ok: true, text };
  }

  /** The ordinary renderer writes every template, and says what is wrong. */
  #explain(values: unknown): Rendered {
    return render(this.source, this.#read(), this.#shared.setup, values);
  }

  #read(): readonly Step[] {
    let steps = this.#kept ?? this.#steps?.deref();
    if (steps === undefined) {
      ({ steps } = check(this.source, this.#shared.rules));
      this.#steps = new WeakRef(steps);
    }
    return steps;
  }

  static partsOf(template: unknown): Parts | undefined {
    if (typeof template !== "object" || template === null || !(#shared in template)) {
      return undefined;
    }
    const { source, uses } = template;
    return { ...template.#shared, source, uses, steps: template.#read() };
  }
}
