import * as fs from "node:fs";
import * as path from "node:path";

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_BYTES = 1048576;
const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;

const repoRoot = path.dirname(new URL(import.meta.url).pathname);
const targetDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
fs.mkdirSync(targetDir, { recursive: true });

const sourcePath = path.join(repoRoot, "entry.png");
const data = fs.readFileSync(sourcePath);

if (data.length > MAX_BYTES) {
  console.error(`entry.png is ${data.length} bytes, over the 1 MiB limit`);
  process.exit(1);
}
if (data.length < 33 || !data.subarray(0, 8).equals(PNG_SIGNATURE)) {
  console.error("entry.png is not a PNG file");
  process.exit(1);
}
const ihdrLength = data.readUInt32BE(8);
const ihdrType = data.toString("ascii", 12, 16);
if (ihdrLength !== 13 || ihdrType !== "IHDR") {
  console.error("entry.png has no valid PNG IHDR chunk");
  process.exit(1);
}
const width = data.readUInt32BE(16);
const height = data.readUInt32BE(20);
if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
  console.error(`entry.png is ${width}x${height}, expected 1024x1024`);
  process.exit(1);
}

const destPath = path.join(targetDir, "entry.png");
fs.copyFileSync(
  sourcePath,
  destPath,
);
const copied = fs.readFileSync(destPath);
if (!copied.equals(data)) {
  console.error("copied entry.png does not match the source bytes");
  process.exit(1);
}
console.error(`entry.png: ${width}x${height} PNG, ${data.length} bytes, copied to ${targetDir}`);
