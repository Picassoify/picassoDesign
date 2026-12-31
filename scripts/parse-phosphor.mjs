#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceFile = path.join(root, "scratch", "phosphor-icons.ts");
const outFile = path.join(root, "catalog", "phosphor.json");

// An ordinary checkout already has reviewed tags. Only refresh them from
// the upstream TypeScript metadata when a maintainer has supplied it.
const refresh = fs.existsSync(sourceFile);
const src = refresh ? fs.readFileSync(sourceFile, "utf8") : "";
const icons = refresh ? {} : JSON.parse(fs.readFileSync(outFile,"utf8"));
const pattern = /\{\s*name:\s*"([^"]+)"[\s\S]*?categories:\s*\[([\s\S]*?)\][\s\S]*?tags:\s*\[([\s\S]*?)\]/g;
for (const block of src.matchAll(pattern)) {
  const name = block[1];
  const categories = [...block[2].matchAll(/IconCategory\.([A-Z_]+)/g)].map((m) => m[1].toLowerCase().replaceAll("_", " "));
  const tags = [...block[3].matchAll(/"([^"]+)"/g)].map((m) => m[1]).filter((tag) => !tag.startsWith("*"));
  icons[name] = { categories, tags };
}

const local = fs
  .readdirSync(path.join(root, "icons", "phosphor-thin"))
  .filter((name) => name.endsWith(".svg"))
  .map((name) => name.replace(/-thin\.svg$/, "").replace(/\.svg$/, ""));
const missing = local.filter((name) => !icons[name]);
if (missing.length) {
  throw new Error(`Phosphor metadata missing for ${missing.length} icons: ${missing.slice(0, 8).join(", ")}`);
}

fs.mkdirSync(path.dirname(outFile), { recursive: true });
if (refresh) fs.writeFileSync(outFile, JSON.stringify(icons));
console.log(JSON.stringify({ icons: Object.keys(icons).length, local: local.length, out: "catalog/phosphor.json" }));
