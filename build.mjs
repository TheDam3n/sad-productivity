import { cp, mkdir, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const output = join(root, "dist");
const files = [
  "index.html",
  "styles.css",
  "auth.js",
  "client.js",
  "core.js",
  "task-model.js",
  "workout-model.js",
  "reading-model.js",
  "routine-model.js",
  "demo-data.js",
  "service-worker.js",
  "manifest.webmanifest",
  "assets"
];

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await Promise.all(files.map(file => cp(join(root, file), join(output, file), { recursive: true })));
console.log(`Built ${files.length} static entries in dist/`);
