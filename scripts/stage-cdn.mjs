#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "cdn", "public");
const MAX = 25 * 1024 * 1024;
const SKIP_DIRS = new Set(["cdn", "tests", "scripts", "node_modules", ".git"]);

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      if (entry.name === "discouragement") continue;
      walk(full, acc);
    } else acc.push(full);
  }
  return acc;
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const skipped = [];
let copied = 0;
for (const file of walk(root)) {
  const rel = path.relative(root, file);
  const stat = fs.statSync(file);
  if (stat.size > MAX) {
    skipped.push({ path: rel.split(path.sep).join("/"), bytes: stat.size, reason: "over 25 MiB" });
    continue;
  }
  const dest = path.join(out, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(file, dest);
  copied += 1;
}

const index = {
  name: "picassoDesign",
  cdn: true,
  stagedAt: new Date().toISOString(),
  copied,
  skipped,
  search: "/search?q=food%20hero&kind=inspiration&limit=6",
  health: "/health",
};
fs.writeFileSync(path.join(out, "cdn.json"), JSON.stringify(index, null, 2));
fs.writeFileSync(
  path.join(out, "_headers"),
  `/*
  Access-Control-Allow-Origin: *
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
`
);
fs.writeFileSync(
  path.join(out, ".assetsignore"),
  `.gitignore
.DS_Store
Thumbs.db
`
);
fs.writeFileSync(
  path.join(out, "index.html"),
  `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>picassoDesign</title>
<body>
<h1>picassoDesign</h1>
<p>Shared Picasso library. Search first, then open a few files.</p>
<ul>
<li><a href="/health">/health</a></li>
<li><a href="/catalog/index.json">/catalog/index.json</a></li>
<li><a href="/search?q=food%20hero&amp;kind=inspiration&amp;limit=6">/search?q=food hero</a></li>
<li><a href="/cdn.json">/cdn.json</a></li>
</ul>
</body>
</html>
`
);

console.log(JSON.stringify({ copied, skipped: skipped.length, out }, null, 2));
