import * as fs from "node:fs";
import * as path from "node:path";

const repoRoot = path.dirname(new URL(import.meta.url).pathname);
const targetDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
fs.mkdirSync(targetDir, { recursive: true });
fs.copyFileSync(
  path.join(repoRoot, "entry.png"),
  path.join(targetDir, "entry.png"),
);
