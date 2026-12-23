#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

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
  if (/click|button|tap|select/.test(words)) aliases.push("click tap button ui");
  if (/swipe|transition|riser/.test(words)) aliases.push("whoosh swipe transition");
  if (/toggle/.test(words)) aliases.push("toggle switch");
  if (/type/.test(words)) aliases.push("keyboard type");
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
});

const uiSnippets = fs.existsSync(path.join(root, "uiSnippets", "ui"))
  ? fs
      .readdirSync(path.join(root, "uiSnippets", "ui"), { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => snippetMeta(path.join(root, "uiSnippets", "ui", d.name)))
  : [];

const svgSnippets = fs.existsSync(path.join(root, "svgSnippets", "svg"))
  ? fs
      .readdirSync(path.join(root, "svgSnippets", "svg"), { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => snippetMeta(path.join(root, "svgSnippets", "svg", d.name)))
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
  }
}

const icons = walk(path.join(root, "icons"))
  .filter((f) => path.extname(f).toLowerCase() === ".svg")
  .map((file) => {
    const r = rel(file);
    const name = path.basename(file, ".svg");
    return {
      id: `icon:${name}`,
      kind: "icon",
      name,
      path: r,
      set: r.split("/")[1] || "icons",
      tags: name.split("-"),
    };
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
  });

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
});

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
  }
}

const videoAssets = [];
for (const folder of ["videoEssentials/videoSfx", "videoEssentials/memes", "videoEssentials/fxpacks", "videoDemo", "curationExamples"]) {
  for (const file of walk(path.join(root, folder))) {
    const ext = path.extname(file).toLowerCase();
    if (![".mp3", ".wav", ".mp4", ".cube", ".png", ".jpg", ".jpeg", ".webp", ".ttf"].includes(ext)) continue;
    if (fs.statSync(file).size > 25 * 1024 * 1024) continue;
    const r = rel(file);
    const meta = mediaMeta(r);
    videoAssets.push({
      id: `video-asset:${slug(r)}`,
      kind: ext === ".cube" ? "lut" : [".mp3", ".wav"].includes(ext) ? "sfx" : "video-asset",
      name: path.basename(file),
      path: r,
      description: meta.description,
      tags: meta.tags,
    });
  }
}

const specs = walk(path.join(root, "specs"))
  .filter((f) => f.endsWith(".json") || f.endsWith(".md"))
  .map((file) => {
    const r = rel(file);
    return {
      id: `spec:${slug(path.basename(file, path.extname(file)))}`,
      kind: "spec",
      name: path.basename(file),
      path: r,
    };
  });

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
  specs: {
    path: "specs",
    count: specs.length,
    use: "Platform sizes and formats. Check verified date before shipping.",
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
    use: "Shared demo stills, plates, poses, and approved films under 25 MiB. Scratch is output only.",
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
  ...specs,
  ...videoRefs,
  ...videoAssets,
];

fs.writeFileSync(path.join(catalogDir, "index.json"), JSON.stringify(index, null, 2));
fs.writeFileSync(path.join(catalogDir, "inspiration.json"), JSON.stringify(inspiration, null, 2));
fs.writeFileSync(path.join(catalogDir, "ui-snippets.json"), JSON.stringify(uiSnippets, null, 2));
fs.writeFileSync(path.join(catalogDir, "svg-snippets.json"), JSON.stringify(svgSnippets, null, 2));
fs.writeFileSync(path.join(catalogDir, "fonts.json"), JSON.stringify(fonts, null, 2));
fs.writeFileSync(path.join(catalogDir, "icons.json"), JSON.stringify(icons, null, 2));
fs.writeFileSync(path.join(catalogDir, "textures.json"), JSON.stringify(textures, null, 2));
fs.writeFileSync(path.join(catalogDir, "knowledge.json"), JSON.stringify(knowledge, null, 2));
fs.writeFileSync(path.join(catalogDir, "assets.json"), JSON.stringify(assets, null, 2));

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
      specs: specs.length,
      videoRefs: videoRefs.length,
      videoAssets: videoAssets.length,
      assets: assets.length,
    },
    null,
    2
  )
);
