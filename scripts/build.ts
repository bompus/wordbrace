// Makes dist/, what the package has in it: JavaScript in a few pieces that the entries share, and the types.
import { rm } from "node:fs/promises";
import path from "node:path";

const root = path.join(import.meta.dir, "..");
const dist = path.join(root, "dist");
await rm(dist, { recursive: true, force: true });
const entries = ["index", "build", "build-worker", "runtime"].map((one) => `src/${one}.ts`);
const command = [
  "build",
  ...entries,
  "--target=node",
  "--format=esm",
  "--splitting",
  "--dts",
  "--outdir=dist",
];
const child = Bun.spawnSync([process.execPath, ...command], { cwd: root, stderr: "pipe" });
if (!child.success) {
  console.error(child.stderr.toString());
  process.exit(1);
}
