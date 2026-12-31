#!/usr/bin/env node
import fs from "node:fs";
import {taste,tasteSkill} from "./taste.mjs";
import {validMeasurement} from "./bills.mjs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const preview=process.argv.includes("--preview");
const out = preview ? path.join(root,"scratch","worker-preview") : path.join(root, "cdn", "public");
const MAX = 25 * 1024 * 1024;
const dry = process.argv.includes("--plan");
const collections = ["assets","catalog","inspiration","fonts","icons","knowledge","textures",
  "uiSnippets","svgSnippets","videoEssentials","videoDemo","videoInspiration/refs","curationExamples"];
const SKIP_DIRS = new Set(["cdn", "test", "tests", "scripts", "node_modules", "scratch","__pycache__","discouragement"]);

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isSymbolicLink() || entry.name.startsWith(".")) continue;
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walk(full, acc);
    } else if (entry.isFile() && !/^(Thumbs\.db|desktop\.ini)$|\.(?:log|bak|tmp|pem|key|env)$/i.test(entry.name)) acc.push(full);
  }
  return acc;
}

if (process.argv.slice(2).some(a=>!["--plan","--preview"].includes(a))) throw new Error("Use --plan for a read-only report");
// The compatibility endpoints ship only generated release data from Taste.
const specsDir=path.join(tasteSkill(root),"specs");
const platforms=fs.readdirSync(specsDir).filter(f=>/^[a-z-]+\.json$/.test(f) && f!=="exports.json");
const {aliases}=JSON.parse(fs.readFileSync(path.join(specsDir,"exports.json"),"utf8"));
const {specSearch}=await taste(root);
const decisions={};
for (const file of platforms) {
  const data=JSON.parse(fs.readFileSync(path.join(specsDir,file),"utf8"));
  if (!Array.isArray(data.assets)) throw new Error("Invalid Taste spec "+file);
  const {next,...receipt}=specSearch(file,1).receipt;
  decisions[file]=receipt;
}
const files = collections.flatMap(folder=>{
  const dir=path.join(root,folder);
  return fs.lstatSync(dir).isDirectory() ? walk(dir) : [];
}).filter(file=>!/^catalog\/(?:media-looks|looks|phosphor)\.json$/.test(path.relative(root,file).split(path.sep).join("/")));
// Explore loads this manifest alongside the three design collections. Keep
// approved previews addressable without indexing raw footage in search.
const referenceIndex=path.join(root,"videoInspiration","index.json");
const references=JSON.parse(fs.readFileSync(referenceIndex,"utf8"));
files.push(referenceIndex,path.join(root,"LICENSE"));
for (const item of references) {
  if (!item.file) continue;
  if (!/^[a-z0-9_-]+\.mp4$/i.test(item.file)) throw new Error("Invalid reference filename");
  const file=path.join(root,"videoInspiration",item.file);
  if (!fs.lstatSync(file).isFile()) throw new Error("Missing video preview: "+item.id);
  files.push(file);
}
const publicFiles=new Set(files.filter(f=>fs.statSync(f).size<=MAX).map(f=>path.relative(root,f).split(path.sep).join("/")));
for (const item of references) {
  if (!publicFiles.has(item.sheet) || !publicFiles.has(item.notes)) throw new Error("Missing reference files: "+item.id);
  if (!publicFiles.has("videoInspiration/"+item.file)) item.file=null;
}
const catalog=name=>JSON.parse(fs.readFileSync(path.join(root,"catalog",name+".json"),"utf8"));
const assets=catalog("assets").filter(asset=>!asset.localOnly);
const cards=catalog("cards");
const publicCards={};
const catalogIndex=catalog("index");
if (!assets.length || assets.length!==catalogIndex.publicAssets) throw new Error("Rebuild the public catalog before staging");
for (const asset of assets) {
  if (!validMeasurement(asset) || !["look","use","avoid","fits","verdict"].every(key=>asset[key] && asset[key]===cards[asset.path]?.[key])) {
    throw new Error("Missing or stale card or bill: "+asset.id);
  }
  for (const file of [asset.open || (asset.kind!=="font" && asset.path),asset.read?.path,
    ...(asset.sourceFiles || []),...(asset.kind==="font" ? asset.files : [])]) {
    if (file && !publicFiles.has(file)) throw new Error("Public search would return an unavailable file: "+file);
  }
  publicCards[asset.path]=cards[asset.path];
}
if (preview && !dry) {
  fs.mkdirSync(out,{recursive:true});
} else if (!dry) {
  if (fs.realpathSync(path.dirname(out))!==path.dirname(out) || fs.lstatSync(out,{throwIfNoEntry:false})?.isSymbolicLink())
    throw new Error("Refusing linked CDN output directory");
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
}

const skipped = [];
let copied = 0, bytes = 0;
for (const file of files) {
  const rel = path.relative(root, file);
  const stat = fs.statSync(file);
  if (stat.size > MAX) {
    skipped.push({ path: rel.split(path.sep).join("/"), bytes: stat.size, reason: "over 25 MiB" });
    continue;
  }
  bytes+=stat.size;
  copied++;
  if (dry || (preview && !rel.startsWith("catalog"+path.sep))) continue;
  const dest = path.join(out, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(file, dest);
}
if (dry) {
  console.log(JSON.stringify({mode:"plan",files:copied,bytes,skipped:skipped.length,collections,platforms},null,2));
  process.exit(0);
}

fs.mkdirSync(path.join(out,"specs"),{recursive:true});
fs.mkdirSync(path.join(out,"videoInspiration"),{recursive:true});
fs.writeFileSync(path.join(out,"videoInspiration","index.json"),JSON.stringify(references));
for (const file of platforms) fs.copyFileSync(path.join(specsDir,file),path.join(out,"specs",file));
fs.writeFileSync(path.join(out,"catalog","platforms.json"),JSON.stringify({aliases,platforms,decisions}));
for (const kind of ["videoEssentials","videoDemo"]) {
  catalogIndex.collections[kind].count=assets.filter(asset=>asset.path.startsWith(kind+"/")).length;
}
catalogIndex.billing.images=assets.filter(asset=>asset.visionTokens).length;
for (const [name,value] of Object.entries({assets,cards:publicCards,index:catalogIndex})) {
  fs.writeFileSync(path.join(out,"catalog",name+".json"), JSON.stringify(value));
}
if (preview) {
  console.log(JSON.stringify({mode:"preview",out,platforms}));
  process.exit(0);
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
