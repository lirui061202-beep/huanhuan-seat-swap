import assert from "node:assert/strict";
import { lstat, readFile, readdir } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const excluded = new Set([".git", ".next", "dist", "node_modules", "docs", "tests"]);

async function sourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (excluded.has(entry.name)) continue;
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await sourceFiles(absolute)));
    else if (/\.(?:js|mjs|ts|tsx|json|md|html|css)$/.test(entry.name)) files.push(absolute);
  }
  return files;
}

test("repository guardrails keep owner identity and credentials out of the product", async () => {
  const [ignore, readme, files] = await Promise.all([
    readFile(path.join(root, ".gitignore"), "utf8"),
    readFile(path.join(root, "README.md"), "utf8"),
    sourceFiles(root),
  ]);
  const source = (await Promise.all(files.map((file) => readFile(file, "utf8")))).join("\n");

  assert.match(ignore, /^\.env\*?$/m);
  assert.match(readme, /换换/);
  assert.doesNotMatch(source, /FEISHU_|app_secret|tenant_access_token|BUILTIN_FEISHU/i);
  assert.doesNotMatch(source, /google-analytics|gtag\(|mixpanel|segment\.com/i);
  assert.doesNotMatch(source, /lirui061202|likunrui|@qq\.com|@gmail\.com/i);
  assert.doesNotMatch(source, /波纹/);
});

test("Netlify deploy contract keeps runtime state private", async () => {
  const [ignore, config, html, blobsPackage, recordsFunction, contactFunction] = await Promise.all([
    readFile(path.join(root, ".gitignore"), "utf8"),
    readFile(path.join(root, "netlify.toml"), "utf8"),
    readFile(path.join(root, "dist", "index.html"), "utf8"),
    lstat(path.join(root, "node_modules", "@netlify", "blobs")),
    import("../netlify/functions/records.mjs"),
    import("../netlify/functions/contact.mjs"),
  ]);

  assert.match(ignore, /^\.netlify\/$/m);
  assert.match(config, /publish\s*=\s*"dist"/);
  assert.match(config, /directory\s*=\s*"netlify\/functions"/);
  assert.deepEqual(recordsFunction.config, { path: "/api/records" });
  assert.deepEqual(contactFunction.config, { path: "/api/contact" });
  assert.equal(blobsPackage.isSymbolicLink(), false);
  assert.doesNotMatch(`${html}\n${config}`, /lirui061202|likunrui|@gmail\.com/i);
});
