#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { localSources, optionalMaster } from "./catalog.mjs";
import { imagePath, validMeasurement, visionRule, visionTokens } from "./bills.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalogDir = path.join(root, "catalog");

const IMAGE_EXT = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".ico"]);
const FONT_EXT = new Set([".ttf", ".otf", ".woff", ".woff2"]);

function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

function rel(file) {
  return path.relative(root, file).split(path.sep).join("/");
}

function slug(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function readJson(file, fallback) {
  if (!fs.existsSync(file)) return fallback;
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function usefulSnippetLine(line) {
  if (!line || line.startsWith("#")) return false;
  if (/^a pen created/i.test(line)) return false;
  if (/^original url/i.test(line)) return false;
  if (/^original source/i.test(line)) return false;
  if (/unsection block study/i.test(line)) return false;
  if (/tailwind play cdn/i.test(line)) return false;
  if (/^downloaded from unsection/i.test(line)) return false;
  return true;
}

function snippetMeta(dir) {
  const readme = path.join(dir, "README.md");
  const folderName = path.basename(dir);
  let title = folderName;
  let source = "";
  let description = title;
  if (fs.existsSync(readme)) {
    const text = fs.readFileSync(readme, "utf8");
    const heading = text.match(/^#\s+(.+)$/m);
    if (heading) title = heading[1].trim();
    const url = text.match(/https?:\/\/[^\s\])"']+/);
    if (url) source = url[0].replace(/[).,]+$/, "");
    const body = text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(usefulSnippetLine);
    description = (body[0] || title).slice(0, 280);
  }
  const files = walk(dir).map(rel);
  const group = path.basename(path.dirname(dir));
  const kind = group === "svg" ? "svg" : "ui";
  const folder = rel(dir);
  const hasDist = fs.existsSync(path.join(dir, "dist", "index.html"));
  const note = notes.assets?.[folder] || notes.assets?.[`${folder}/dist/index.html`];
  const look = (note || (description === title ? `${title}. Reuse the mechanism, not the demo chrome.` : description))
    .replace(/[\u2013\u2014]/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
  const tags = [...new Set(folderName.split(/[-_]+/).filter((tag) => tag.length > 1))];
  return {
    id: `snippet:${group}:${folderName}`,
    kind,
    name: folderName,
    title,
    path: folder,
    open: hasDist ? `${folder}/dist/index.html` : folder,
    source,
    description: look,
    look,
    tags,
    hasDist,
    files: files.filter((f) => /\.(html|css|js|scss|svg|md)$/i.test(f) && !f.includes("/.codepen/")).slice(0, 24),
  };
}

function humanName(relPath) {
  return path
    .basename(relPath, path.extname(relPath))
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function collectionNote(relPath) {
  const parts = relPath.split("/");
  for (let i = parts.length - 1; i >= 1; i--) {
    const key = parts.slice(0, i).join("/");
    if (notes.collections?.[key]) return notes.collections[key];
  }
  return `${parts.slice(1, -1).join(" / ")} reference`;
}

const notes = readJson(path.join(catalogDir, "notes.json"), { collections: {}, assets: {} });
const cards = readJson(path.join(catalogDir, "cards.json"), null);
const phosphor = readJson(path.join(catalogDir, "phosphor.json"), {});
if (!cards) throw new Error("catalog/cards.json missing. Run: node scripts/write-looks.mjs && node scripts/parse-phosphor.mjs && node scripts/write-cards.mjs");

function applyCard(asset) {
  const card = cards[asset.path] || cards[asset.open] || null;
  if (!card) return asset;
  asset.look = card.look;
  asset.description = card.look;
  asset.use = card.use;
  asset.avoid = card.avoid;
  asset.fits = card.fits;
  asset.verdict = card.verdict;
  return asset;
}

function writeJson(file, data) {
  fs.writeFileSync(file, JSON.stringify(data));
}

function describe(relPath, fallback) {
  if (notes.assets?.[relPath]) return notes.assets[relPath];
  const parts = relPath.split("/");
  for (let i = parts.length; i >= 1; i--) {
    const key = parts.slice(0, i).join("/");
    if (notes.collections?.[key]) return notes.collections[key];
  }
  return fallback;
}

function mediaMeta(relPath) {
  const base = path.basename(relPath, path.extname(relPath));
  const words = base.replace(/[_-]+/g, " ").toLowerCase();
  const parts = relPath.split("/");
  const tags = [...parts.slice(0, -1), ...words.split(/\s+/).filter(Boolean)];
  let family = "media asset";
  if (parts.includes("industrial")) family = "industrial mechanical UI sound";
  else if (parts.includes("sine")) family = "clean sine UI sound";
  else if (parts.includes("effects")) family = "effect sound";
  else if (parts.includes("music")) family = "music bed";
  else if (parts.includes("life")) family = "ambience";
  else if (parts.includes("speeches")) family = "speech";
  else if (parts.includes("fxpacks")) family = "video fx pack";
  else if (parts.includes("memes")) family = "meme clip";
  const aliases = [];
  if (/\b(click|button|tap|select)\b/.test(words)) aliases.push("click tap button ui");
  if (/\b(swipe|transition|riser)\b/.test(words)) aliases.push("whoosh swipe transition");
  if (/\btoggle\b/.test(words)) aliases.push("toggle switch");
  if (/\btype\b/.test(words)) aliases.push("keyboard type");
  if (/\.cube$/i.test(relPath)) aliases.push("lut color grade");
  return {
    description: describe(relPath, `${family}: ${words}. ${aliases.join(" ")}`.trim()),
    tags: [...new Set([...tags, ...aliases.join(" ").split(/\s+/).filter(Boolean)])],
  };
}

const inspirationFiles = walk(path.join(root, "inspiration")).filter((f) =>
  IMAGE_EXT.has(path.extname(f).toLowerCase())
);
const inspiration = inspirationFiles.map((file) => {
  const r = rel(file);
  const parts = r.split("/");
  return {
    id: `inspiration:${slug(r.replace(/\.[^.]+$/, ""))}`,
    kind: "inspiration",
    path: r,
    category: parts[1] || "inspiration",
    group: parts.slice(1, -1).join("/"),
    name: path.basename(file),
    description:
      notes.assets?.[r] ||
      `${humanName(r)}. ${collectionNote(r)}`,
    open: r,
    tags: parts.slice(1, -1),
  };
}).map(applyCard);

const uiSnippets = fs.existsSync(path.join(root, "uiSnippets", "ui"))
  ? fs
      .readdirSync(path.join(root, "uiSnippets", "ui"), { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => applyCard(snippetMeta(path.join(root, "uiSnippets", "ui", d.name))))
  : [];

const svgSnippets = fs.existsSync(path.join(root, "svgSnippets", "svg"))
  ? fs
      .readdirSync(path.join(root, "svgSnippets", "svg"), { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => applyCard(snippetMeta(path.join(root, "svgSnippets", "svg", d.name))))
  : [];

const fonts = [];
if (fs.existsSync(path.join(root, "fonts"))) {
  for (const family of fs.readdirSync(path.join(root, "fonts"), { withFileTypes: true })) {
    if (!family.isDirectory()) continue;
    const dir = path.join(root, "fonts", family.name);
    const files = walk(dir);
    const fontFiles = files.filter((f) => FONT_EXT.has(path.extname(f).toLowerCase())).map(rel);
    const license = files.find((f) => /ofl|license/i.test(path.basename(f)));
    fonts.push({
      id: `font:${family.name}`,
      kind: "font",
      family: family.name,
      path: rel(dir),
      files: fontFiles,
      license: license ? rel(license) : null,
      licenseName: license ? "OFL-1.1" : "unknown",
      description: describe(`fonts/${family.name}`, `${family.name} font family`),
    });
    applyCard(fonts.at(-1));
  }
}

const icons = walk(path.join(root, "icons"))
  .filter((f) => path.extname(f).toLowerCase() === ".svg")
  .map((file) => {
    const r = rel(file);
    const name = path.basename(file, ".svg");
    const stem = name.replace(/-thin$/, "");
    const meta = phosphor[stem] || {};
    return applyCard({
      id: `icon:${name}`,
      kind: "icon",
      name,
      path: r,
      set: r.split("/")[1] || "icons",
      tags: [...new Set([...(meta.tags || []), ...(meta.categories || []), ...name.split("-")])],
    });
  });

const textures = walk(path.join(root, "textures"))
  .filter((f) => IMAGE_EXT.has(path.extname(f).toLowerCase()))
  .map((file) => {
    const r = rel(file);
    return {
      id: `texture:${slug(path.basename(file, path.extname(file)))}`,
      kind: "texture",
      name: path.basename(file),
      path: r,
      description: describe(r, "tileable or overlay texture"),
    };
  }).map(applyCard);

const knowledge = walk(path.join(root, "knowledge")).map((file) => {
  const r = rel(file);
  return {
    id: `knowledge:${slug(path.basename(file, path.extname(file)))}`,
    kind: "knowledge",
    name: path.basename(file),
    path: r,
    description: describe(
      r,
      path.extname(file).toLowerCase() === ".md"
        ? "design knowledge note"
        : "design knowledge diagram"
    ),
  };
}).map(applyCard);

const videoRefs = [];
const videoRoot = path.join(root, "videoInspiration", "refs");
if (fs.existsSync(videoRoot)) {
  for (const dir of fs.readdirSync(videoRoot, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    const metaFile = path.join(videoRoot, dir.name, "meta.json");
    const meta = readJson(metaFile, { id: dir.name, title: dir.name, summary: "video reference" });
    videoRefs.push({
      id: `video:${dir.name}`,
      kind: "video",
      name: dir.name,
      title: meta.title || dir.name,
      path: `videoInspiration/refs/${dir.name}/sheet.jpg`,
      notes: `videoInspiration/refs/${dir.name}/notes.md`,
      description: meta.summary || meta.title || dir.name,
      open: `videoInspiration/refs/${dir.name}/sheet.jpg`,
      tags: [meta.kind, "video", "inspiration"].filter(Boolean),
    });
    applyCard(videoRefs.at(-1));
  }
}

const mediaLooks = readJson(path.join(catalogDir, "media-looks.json"), {});
const videoAssets = [];
function addVideoAsset(file) {
  const r = rel(file);
  const ext = path.extname(file).toLowerCase();
  const meta = mediaMeta(r);
  const asset = {
    id: `video-asset:${slug(r)}`,
    kind: ext === ".cube" ? "lut" : r.startsWith("videoEssentials/videoSfx/") && [".mp3", ".wav"].includes(ext) ? "sfx" : "video-asset",
    name: path.basename(file),
    path: r,
    description: meta.description,
    tags: meta.tags,
  };
  if (fs.statSync(file).size > 25 * 1024 * 1024) asset.localOnly = true;
  videoAssets.push(asset);
  applyCard(asset);
}
for (const folder of ["videoEssentials/videoSfx", "videoEssentials/memes", "videoEssentials/fxpacks", "videoDemo", "curationExamples"]) {
  for (const file of walk(path.join(root, folder))) {
    const ext = path.extname(file).toLowerCase();
    if (![".mp3", ".wav", ".mp4", ".cube", ".png", ".jpg", ".jpeg", ".webp", ".ttf"].includes(ext)) continue;
    addVideoAsset(file);
  }
}
const cataloged = new Set(videoAssets.map((asset) => asset.path));
for (const r of Object.keys(mediaLooks)) {
  if (cataloged.has(r)) continue;
  const file = path.join(root, r);
  if (optionalMaster(r) && !fs.existsSync(file)) continue;
  if (!fs.existsSync(file)) throw new Error(`media look file missing: ${r}`);
  addVideoAsset(file);
}

fs.mkdirSync(catalogDir, { recursive: true });

const collections = {
  inspiration: {
    path: "inspiration",
    count: inspiration.length,
    use: "Visual references. Study structure, do not copy the skin.",
  },
  uiSnippets: {
    path: "uiSnippets/ui",
    count: uiSnippets.length,
    use: "Implementation patterns. Extract the mechanism, rebuild with project tokens.",
  },
  svgSnippets: {
    path: "svgSnippets/svg",
    count: svgSnippets.length,
    use: "SVG and motion studies. Prefer real text and simple motion in product UI.",
  },
  fonts: {
    path: "fonts",
    count: fonts.length,
    use: "Pinned OFL families. Load these files directly. Do not fall back to Arial.",
  },
  icons: {
    path: "icons/phosphor-thin",
    count: icons.length,
    use: "Phosphor thin SVG icons. Search by name, then retrieve one file.",
  },
  textures: {
    path: "textures",
    count: textures.length,
    use: "Background textures. Keep contrast readable.",
  },
  knowledge: {
    path: "knowledge",
    count: knowledge.length,
    use: "Read the markdown notes first, then open the image if needed.",
  },
  videoInspiration: {
    path: "videoInspiration/refs",
    count: videoRefs.length,
    use: "Read notes.md and sheet.jpg. Do not try to watch the MP4.",
  },
  videoEssentials: {
    path: "videoEssentials",
    count: videoAssets.filter((asset) => String(asset.path).startsWith("videoEssentials/")).length,
    use: "SFX, LUTs, memes, and FX packs for video work.",
  },
  videoDemo: {
    path: "videoDemo",
    count: videoAssets.filter((asset) => String(asset.path).startsWith("videoDemo/")).length,
    use: "Shared demo stills, plates, poses, and approved films. Files over 25 MiB stay local-only. Scratch is output only.",
  },
};

const index = {
  name: "picassoDesign",
  version: "1.0.0",
  generatedAt: new Date().toISOString(),
  resolve: [
    "PICASSO_DESIGN environment variable",
    "sibling folder named picassoDesign",
    "walk parents from the current working directory",
  ],
  howToSearch: "node scripts/design.mjs search \"food hero\" --kind inspiration --limit 8",
  howToGet: "node scripts/design.mjs get inspiration/ui/food/farmish/farmish.webp",
  howToDoctor: "node scripts/design.mjs doctor",
  collections,
};

const assets = [
  ...inspiration,
  ...uiSnippets,
  ...svgSnippets,
  ...fonts,
  ...icons,
  ...textures,
  ...knowledge,
  ...videoRefs,
  ...videoAssets,
];

const missingCards = assets.filter(asset => !["look","use","avoid","fits","verdict"].every(key => asset[key]));
if (missingCards.length) {
  throw new Error(`Missing cards for ${missingCards.length} assets: ${missingCards.slice(0, 8).map((a) => a.path).join(", ")}`);
}
const placeholders = assets.filter((asset) => /Shared video or demo asset\.|color grade LUT\./i.test(`${asset.look || ""} ${asset.description || ""}`));
if (placeholders.length) {
  throw new Error(`Placeholder cards for ${placeholders.length} assets: ${placeholders.slice(0, 8).map((a) => a.path).join(", ")}`);
}

// Keep measurement and source deduplication off the search path, including the Worker.
const requests = new Map();
// Prefer a real state change over an empty demo entry point. Never execute a snippet.
function evidence(file) {
  const full = path.join(root,file);
  if (fs.statSync(full).size > 256*1024) return {};
  const rules = /addEventListener\s*\(|classList\.|aria-(?:expanded|checked|selected)|:checked|:has\(|:focus-visible|:hover|rotate\(|translate[XY]?\(|scroll-snap|@keyframes|pointer(?:down|move|up)|requestAnimationFrame|prefers-reduced-motion/gi;
  const hits = new Map();
  for (const [i,line] of fs.readFileSync(full,"utf8").split(/\r?\n/).entries()) {
    for (const match of line.match(rules) || []) {
      if (!hits.has(match)) hits.set(match,i+1);
      if (hits.size === 4) return Object.fromEntries(hits);
    }
  }
  return Object.fromEntries(hits);
}
for (const asset of assets) {
  const file = asset.open || asset.path;
  if (imagePath(file)) requests.set(file, true);
  if (asset.kind === "ui" || asset.kind === "svg") {
    asset.sourceFiles = localSources(root,asset).map(rel);
    if (!asset.sourceFiles.length) throw new Error("Missing sources: " + file);
  }
  const sources = asset.sourceFiles?.map(path => ({path, lines:evidence(path)}));
  const source = sources?.find(item => Object.keys(item.lines).length);
  const read = asset.notes || asset.license || source?.path || (/\.(md|html)$/i.test(file) ? file : null);
  if (read) {
    requests.set(read,false);
    asset.read = source || {path:read};
  }
}
const win = process.platform === "win32";
const measured = spawnSync(win ? "py" : "python3", [...(win ? ["-3"] : []), path.join(root,"scripts","measure.py")], {
  input:JSON.stringify([...requests].map(([path,image]) => ({path,image}))), encoding:"utf8", maxBuffer:8*1024*1024,
});
if (measured.error || measured.status !== 0) {
  throw new Error("Catalog measurements require Python, Pillow and tiktoken. " + (measured.error || measured.stderr));
}
const metrics = JSON.parse(measured.stdout);
for (const asset of assets) {
  const file = asset.open || asset.path;
  if (imagePath(file)) {
    Object.assign(asset,metrics[file]);
    asset.visionTokens = visionTokens(asset.width,asset.height);
  }
  if (asset.read) Object.assign(asset.read, metrics[asset.read.path]);
  if (!validMeasurement(asset)) throw new Error("Invalid measurement: " + file);
}
index.billing = {vision:visionRule, text:"o200k_base", images:assets.filter(a=>a.visionTokens).length};
index.publicAssets = assets.filter(a=>!a.localOnly).length;
writeJson(path.join(catalogDir, "index.json"), index);
writeJson(path.join(catalogDir, "inspiration.json"), inspiration);
writeJson(path.join(catalogDir, "ui-snippets.json"), uiSnippets);
writeJson(path.join(catalogDir, "svg-snippets.json"), svgSnippets);
writeJson(path.join(catalogDir, "fonts.json"), fonts);
writeJson(path.join(catalogDir, "icons.json"), icons);
writeJson(path.join(catalogDir, "textures.json"), textures);
writeJson(path.join(catalogDir, "knowledge.json"), knowledge);
writeJson(path.join(catalogDir, "assets.json"), assets);

console.log(
  JSON.stringify(
    {
      inspiration: inspiration.length,
      uiSnippets: uiSnippets.length,
      svgSnippets: svgSnippets.length,
      fonts: fonts.length,
      icons: icons.length,
      textures: textures.length,
      knowledge: knowledge.length,
      videoRefs: videoRefs.length,
      videoAssets: videoAssets.length,
      assets: assets.length,
    },
    null,
    2
  )
);
