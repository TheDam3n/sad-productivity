import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = path => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("demo route boots without creating a Supabase session", async () => {
  const auth = await read("auth.js");
  assert.match(auth, /pathname\.replace/);
  assert.match(auth, /showApp\([^;]+null, \{ demo: true \}\)/);
  assert.match(auth, /isDemo: demo/);
});

test("demo data has isolated browser storage", async () => {
  const client = await read("client.js");
  assert.match(client, /ACTIVE_STORAGE_KEY = isDemo \? `\$\{STORAGE_KEY\}-demo` : STORAGE_KEY/);
  assert.match(client, /if \(isDemo\) \{\s*localStorage\.setItem\(ACTIVE_STORAGE_KEY/);
});

test("owner email and public demo rewrite are fixed in deployment config", async () => {
  const api = await read("api/auth-config.js");
  const vercel = JSON.parse(await read("vercel.json"));
  assert.match(api, /allowedEmail: "ndamenikbusiness@gmail\.com"/);
  assert.doesNotMatch(api, /process\.env\.ALLOWED_EMAIL/);
  assert.deepEqual(vercel.rewrites, [{ source: "/demo", destination: "/" }]);
});

test("service worker only caches successful same-origin web requests", async () => {
  const worker = await read("service-worker.js");
  assert.match(worker, /requestUrl\.origin !== self\.location\.origin/);
  assert.match(worker, /!\["http:", "https:"\]\.includes\(requestUrl\.protocol\)/);
  assert.match(worker, /if \(response\.ok\)/);
  assert.match(worker, /self\.skipWaiting\(\)/);
  assert.match(worker, /self\.clients\.claim\(\)/);
  assert.match(worker, /const cacheCopy = response\.clone\(\)/);
  assert.match(worker, /cache\.put\(event\.request, cacheCopy\)/);
});

test("production build includes every module imported by the client", async () => {
  const build = await read("build.mjs");
  const client = await read("client.js");
  const imports = [...client.matchAll(/from "\.\/(.+?)"/g)].map(match => match[1]);
  for (const module of imports) assert.match(build, new RegExp(`"${module.replace(".", "\\.")}"`));
});
