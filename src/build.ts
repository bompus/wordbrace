import type { Step } from "./check.ts";
import type { Parts } from "./parts.ts";
import { partsOf } from "./parts.ts";
import type { Built } from "./runtime.ts";
import { plainShape, writeFast } from "./write.ts";

export interface ModuleOptions {
  /** A module that exports `formats`, for templates that use formats of the host. */
  readonly formats?: string;
  /** Where the module finds the runtime. */
  readonly runtime?: string;
}

/** Writes a JavaScript module that exports these templates, each as its own function. */
export function toModule(
  templates: Readonly<Record<string, unknown>>,
  { formats, runtime = "wordbrace/runtime" }: ModuleOptions = {},
): string {
  const lines = [`import { built } from ${JSON.stringify(runtime)};`];
  if (formats !== undefined) {
    lines.push(`import { formats } from ${JSON.stringify(formats)};`);
  }
  for (const [index, [name, template]] of Object.entries(templates).entries()) {
    const parts = partsOf(template);
    if (parts === undefined) {
      throw new TypeError(
        `"${name}" is not a template that Wordbrace made. Export only templates.`,
      );
    }
    if (parts.added.length > 0 && formats === undefined) {
      const added = parts.added.join(", ");
      throw new TypeError(
        `The engine of "${name}" has formats of its own (${added}). Say in \`formats\` which module exports them.`,
      );
    }
    const data = JSON.stringify(dataOf(parts));
    const rest = parts.added.length > 0 ? ", formats" : "";
    // The name can be a word of JavaScript, such as "default", so it stands only in the export, as text.
    lines.push(
      `const t${index} = /* @__PURE__ */ built(${data}, ${writeFast(parts)}${rest});`,
      `export { t${index} as ${JSON.stringify(name)} };`,
    );
  }
  return `${lines.join("\n")}\n`;
}

function dataOf({ source, uses, steps, setup }: Parts): Built {
  const { formats: _, ...rest } = setup;
  return { source, uses, steps: plain(steps), setup: rest };
}

/** Steps that can be written as JSON. */
function plain(steps: readonly Step[]): readonly Step[] {
  return steps.map((step): Step => {
    switch (step.type) {
      case "value": {
        const parts = step.parts.map((part) =>
          typeof part === "string" ? part : { ...part, shape: plainShape(part.shape) },
        );
        return { ...step, parts };
      }
      case "if": {
        const branches = step.branches.map((branch) => ({
          ...branch,
          access: { ...branch.access, shape: plainShape(branch.access.shape) },
          body: plain(branch.body),
        }));
        return { ...step, branches, otherwise: plain(step.otherwise) };
      }
      case "each":
        return {
          ...step,
          access: { ...step.access, shape: plainShape(step.access.shape) },
          body: plain(step.body),
          otherwise: plain(step.otherwise),
        };
      case "text":
      case "address-start":
      case "address-end":
      default:
        return step;
    }
  });
}

/** The part of a Bun plugin that this one uses. */
interface Builder {
  onLoad(
    options: { readonly filter: RegExp },
    load: (file: { readonly path: string }) => Promise<{ contents: string; loader: "js" }>,
  ): unknown;
}

/**
 * A plugin for `Bun.build`. It runs a file that exports templates while building, and puts their functions in its
 * place. A mistake in a template stops the build.
 */
export function wordbrace(
  file: string,
  options: ModuleOptions = {},
): { readonly name: string; readonly setup: (build: Builder) => void } {
  const full = Bun.resolveSync(/^[./]/.test(file) ? file : `./${file}`, process.cwd());
  return {
    name: "wordbrace",
    setup(build) {
      const filter = new RegExp(`^${full.replaceAll(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`);
      build.onLoad({ filter }, async ({ path }) => {
        const worker = Bun.fileURLToPath(new URL("build-worker.ts", import.meta.url));
        const { promise, resolve, reject } = Promise.withResolvers<string>();
        const child = Bun.spawn([process.execPath, worker, path, JSON.stringify(options)], {
          stdout: "ignore",
          stderr: "pipe",
          // The module comes this way, so nothing that the file prints or leaves running gets into it.
          ipc: (message) => resolve(String(message)),
        });
        void child.exited.then(async () => {
          const problem = await new Response(child.stderr).text();
          reject(new Error(`The templates in ${path} cannot be built.\n${problem}`));
        });
        const contents = await promise;
        child.kill();
        return { contents, loader: "js" };
      });
    },
  };
}
