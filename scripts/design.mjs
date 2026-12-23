#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { rank, tokens } from "./search.mjs";

const scriptRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const KINDS = [
  "inspiration",
  "snippet",
  "ui",
  "svg",
  "font",
  "icon",
  "texture",
  "knowledge",
  "spec",
  "video",
  "sfx",
  "lut",
  "video-asset",
];

function existsDir(p) {
  try {
    return fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
}

function fail(message, code = 1) {
  console.error(JSON.stringify({ ok: false, error: message }, null, 2));
  process.exit(code);
}

function resolveRoot() {
  if (process.env.PICASSO_DESIGN) {
    const env = path.resolve(process.env.PICASSO_DESIGN);
    if (!existsDir(env) || !fs.existsSync(path.join(env, "catalog", "index.json"))) {
      fail(`Invalid PICASSO_DESIGN: ${env}`);
    }
    return env;
  }
  if (existsDir(scriptRoot) && fs.existsSync(path.join(scriptRoot, "catalog", "index.json"))) {
    return scriptRoot;
  }
  let dir = process.cwd();
  for (let i = 0; i < 8; i++) {
    const candidate = path.join(dir, "picassoDesign");
    if (existsDir(candidate) && fs.existsSync(path.join(candidate, "catalog", "index.json"))) {
      return candidate;
    }
    if (path.basename(dir) === "picassoDesign" && fs.existsSync(path.join(dir, "catalog", "index.json"))) {
      return dir;
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  fail("picassoDesign not found. Set PICASSO_DESIGN to the library folder, or run this from a Picasso workspace.");
}

function loadJson(file, missing) {
  if (!fs.existsSync(file)) fail(missing);
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function loadAssets(root) {
  return loadJson(
    path.join(root, "catalog", "assets.json"),
    "catalog/assets.json missing. Run: node scripts/build-catalog.mjs"
  );
}

function groupOf(asset) {
  if (asset.kind === "ui" || asset.kind === "svg") return asset.kind;
  if (asset.kind === "snippet") return String(asset.id || "").split(":")[1] || "snippet";
  return asset.kind;
}

function matchesKind(asset, kind) {
  if (!kind) return true;
  if (kind === "snippet") return groupOf(asset) === "ui" || groupOf(asset) === "svg" || asset.kind === "snippet";
  return groupOf(asset) === kind || asset.kind === kind;
}

function print(data) {
  process.stdout.write(`${JSON.stringify(data, null, 2)}\n`);
}

function parseArgs(argv) {
  const args = { _: [], limit: 8, kind: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--limit") {
      args.limit = Number(argv[++i]);
      if (!Number.isInteger(args.limit) || args.limit < 1 || args.limit > 40) {
        fail("--limit must be an integer from 1 to 40");
      }
    } else if (a === "--kind") {
      args.kind = argv[++i];
      if (!KINDS.includes(args.kind)) fail(`--kind: ${KINDS.join(", ")}`);
    } else if (a.startsWith("--")) {
      fail(`Unknown flag ${a}`);
    } else args._.push(a);
  }
  return args;
}

function isSnippet(asset) {
  return asset.kind === "snippet" || asset.kind === "ui" || asset.kind === "svg" || asset.hasDist;
}

function snippetSources(asset) {
  const files = (asset.files || []).filter((file) => /\/(src|dist)\/[^/]+\.(js|ts|css|scss|html|svg|jsx|tsx)$/i.test(file));
  const dist = files.filter((file) => /\/dist\//i.test(file));
  const src = files.filter((file) => /\/src\//i.test(file));
  return [...dist, ...src].slice(0, 8);
}

function openRel(asset) {
  if (asset.open) return asset.open;
  if (asset.notes) return asset.path;
  if (isSnippet(asset) && !/\.[a-z0-9]+$/i.test(asset.path || "")) {
    return `${asset.path}/dist/index.html`;
  }
  return asset.path;
}

function resultRow(root, asset, s) {
  const open = openRel(asset);
  const look = asset.look || asset.description || asset.title || "";
  const row = {
    score: s,
    id: asset.id,
    kind: groupOf(asset),
    path: path.join(root, asset.path),
    rel: asset.path,
    open: path.join(root, open),
    name: asset.name || asset.family || asset.title,
    description: asset.description || asset.title || "",
    look,
    source: asset.source || undefined,
  };
  if (asset.notes) row.notes = path.join(root, asset.notes);
  if (isSnippet(asset)) {
    row.sources = snippetSources(asset).map((file) => path.join(root, file));
    row.reuse = "Read sources. Extract the mechanism. Rebuild with this project's copy, type, and color. Do not paste demo chrome.";
  }
  return row;
}

const SPEC_ALIASES = {
  og: "open-graph",
  opengraph: "open-graph",
  "open-graph": "open-graph",
  play: "google-play",
  google: "google-play",
  "google-play": "google-play",
  favicon: "favicon",
  youtube: "youtube",
  apple: "apple-app-store",
  ios: "apple-app-store",
  "app-store": "apple-app-store",
  chrome: "chrome-web-store",
  cws: "chrome-web-store",
  social: "social",
};

function matchSpecs(files, key) {
  if (!key) return files;
  const alias = SPEC_ALIASES[key] || key;
  const stemOf = (file) => file.toLowerCase().replace(/\.json$/i, "");
  const exact = files.filter((file) => stemOf(file) === alias || file.toLowerCase() === alias);
  if (exact.length) return exact;
  const prefix = files.filter((file) => stemOf(file).startsWith(alias) || file.toLowerCase().startsWith(alias));
  if (prefix.length) return prefix;
  if (alias.length >= 4) return files.filter((file) => file.toLowerCase().includes(alias));
  return [];
}

function doctor(root) {
  const issues = [];
  const indexFile = path.join(root, "catalog", "index.json");
  const assetsFile = path.join(root, "catalog", "assets.json");
  if (!fs.existsSync(indexFile)) issues.push("catalog/index.json missing");
  if (!fs.existsSync(assetsFile)) issues.push("catalog/assets.json missing");
  const index = fs.existsSync(indexFile) ? JSON.parse(fs.readFileSync(indexFile, "utf8")) : { collections: {} };
  const assets = fs.existsSync(assetsFile) ? JSON.parse(fs.readFileSync(assetsFile, "utf8")) : [];
  const counts = {};
  for (const asset of assets) {
    const kind = groupOf(asset);
    counts[kind] = (counts[kind] || 0) + 1;
  }
  const expected = {
    inspiration: index.collections?.inspiration?.count,
    ui: index.collections?.uiSnippets?.count,
    svg: index.collections?.svgSnippets?.count,
    font: index.collections?.fonts?.count,
    icon: index.collections?.icons?.count,
    texture: index.collections?.textures?.count,
    knowledge: index.collections?.knowledge?.count,
    spec: index.collections?.specs?.count,
    video: index.collections?.videoInspiration?.count,
  };
  for (const [kind, count] of Object.entries(expected)) {
    if (count != null && counts[kind] !== count) {
      issues.push(`catalog ${kind} count ${counts[kind] || 0} != index ${count}`);
    }
  }
  const missing = assets.filter((asset) => !fs.existsSync(path.join(root, asset.path))).slice(0, 8);
  if (missing.length) issues.push(`missing files: ${missing.map((a) => a.path).join(", ")}`);
  const brokenSnippets = assets
    .filter((asset) => (asset.kind === "ui" || asset.kind === "svg") && asset.open && !fs.existsSync(path.join(root, asset.open)))
    .slice(0, 8);
  if (brokenSnippets.length) issues.push(`snippet open missing: ${brokenSnippets.map((a) => a.open).join(", ")}`);
  const silentSources = assets.filter((asset) => asset.kind === "ui" || asset.kind === "svg").filter((asset) => snippetSources(asset).length === 0);
  if (silentSources.length) issues.push(`snippets missing reusable sources: ${silentSources.slice(0, 6).map((a) => a.name).join(", ")}`);
  const personal = assets.filter((asset) => /instatools|motto-|starface|lotl-logo|motto-player/i.test(`${asset.path} ${asset.name}`));
  if (personal.length) issues.push(`personal project files still cataloged: ${personal.map((a) => a.path).join(", ")}`);
  const fonts = loadJson(path.join(root, "catalog", "fonts.json"), "catalog/fonts.json missing");
  for (const font of fonts) {
    for (const file of font.files || []) {
      if (!fs.existsSync(path.join(root, file))) issues.push(`missing font file ${file}`);
    }
    if (!font.license || !fs.existsSync(path.join(root, font.license))) {
      issues.push(`missing font license for ${font.family}`);
    }
  }
  if (assets.some((asset) => String(asset.path || "").includes("discouragement"))) {
    issues.push("discouragement copies must stay out of the searchable catalog");
  }
  const required = [
    "scripts/build-catalog.mjs",
    "skills/picasso-design/SKILL.md",
    "fonts/manrope/Manrope[wght].ttf",
    "videoInspiration/refs",
    "videoEssentials/videoSfx",
    "videoDemo/curated-archive",
  ];
  for (const rel of required) {
    if (!fs.existsSync(path.join(root, rel))) issues.push(`missing ${rel}`);
  }
  return {
    ok: issues.length === 0,
    root,
    version: index.version || null,
    generatedAt: index.generatedAt || null,
    assets: assets.length,
    counts,
    issues,
  };
}

function verify(root) {
  const report = doctor(root);
  const refs = path.join(root, "videoInspiration", "refs");
  const missingSheets = [];
  if (fs.existsSync(refs)) {
    for (const dir of fs.readdirSync(refs, { withFileTypes: true })) {
      if (!dir.isDirectory()) continue;
      for (const name of ["sheet.jpg", "notes.md", "meta.json"]) {
        const file = path.join(refs, dir.name, name);
        if (!fs.existsSync(file)) missingSheets.push(`videoInspiration/refs/${dir.name}/${name}`);
      }
    }
  }
  if (missingSheets.length) report.issues.push(...missingSheets);
  report.ok = report.issues.length === 0;
  return report;
}

const args = parseArgs(process.argv.slice(2));
const cmd = args._[0] || "help";
const root = resolveRoot();

try {
  if (cmd === "root") {
    print({ ok: true, root });
  } else if (cmd === "index") {
    print(loadJson(path.join(root, "catalog", "index.json"), "catalog/index.json missing"));
  } else if (cmd === "list") {
    const kind = args._[1] || args.kind;
    if (kind && !KINDS.includes(kind)) fail(`--kind: ${KINDS.join(", ")}`);
    const collections = loadJson(path.join(root, "catalog", "index.json"), "catalog/index.json missing");
    if (!kind) print(collections);
    else {
      const assets = loadAssets(root).filter((a) => matchesKind(a, kind));
      print(
        assets.slice(0, args.limit).map((a) => ({
          id: a.id,
          kind: groupOf(a),
          path: a.path,
          name: a.name || a.family || a.title,
          description: a.description || a.title || "",
        }))
      );
    }
  } else if (cmd === "search") {
    const query = args._.slice(1).join(" ").trim();
    if (!query) fail('usage: node scripts/design.mjs search "food hero"');
    const ranked = rank(
      loadAssets(root).filter((asset) => matchesKind(asset, args.kind)),
      query,
      groupOf,
      args.limit,
      !args.kind
    ).map(({ asset, score: s }) => resultRow(root, asset, s));
    print({ query, kind: args.kind, terms: tokens(query), count: ranked.length, results: ranked });
  } else if (cmd === "reuse") {
    const key = args._.slice(1).join(" ").trim();
    if (!key) fail("usage: node scripts/design.mjs reuse <id-or-path>");
    const assets = loadAssets(root);
    const normalized = key.replace(/\\/g, "/");
    const hit =
      assets.find((a) => a.id === key) ||
      assets.find((a) => a.path === normalized) ||
      assets.find((a) => a.name === key);
    if (!hit) fail(`no asset matched: ${key}`);
    if (!isSnippet(hit)) fail(`reuse is for ui and svg snippets: ${key}`);
    const sources = snippetSources(hit).map((file) => {
      const abs = path.join(root, file);
      const text = fs.existsSync(abs) ? fs.readFileSync(abs, "utf8") : "";
      return { file: abs, rel: file, exists: fs.existsSync(abs), excerpt: text.slice(0, 1200) };
    });
    print({
      id: hit.id,
      kind: groupOf(hit),
      name: hit.name,
      look: hit.look || hit.description || hit.title,
      open: path.join(root, openRel(hit)),
      reuse: "Read sources. Extract the mechanism. Rebuild with this project's copy, type, and color. Do not paste demo chrome.",
      sources,
    });
  } else if (cmd === "get") {
    const key = args._.slice(1).join(" ").trim();
    if (!key) fail("usage: node scripts/design.mjs get <id-or-path>");
    const assets = loadAssets(root);
    const normalized = key.replace(/\\/g, "/");
    const hit =
      assets.find((a) => a.id === key) ||
      assets.find((a) => a.path === normalized) ||
      assets.find((a) => a.name === key || a.family === key);
    if (!hit) fail(`no asset matched: ${key}`);
    const abs = path.join(root, hit.path);
    print({ ...hit, kind: groupOf(hit), abs, exists: fs.existsSync(abs) });
  } else if (cmd === "font") {
    const key = (args._[1] || "").toLowerCase();
    const fonts = loadJson(path.join(root, "catalog", "fonts.json"), "catalog/fonts.json missing");
    const hits = key ? fonts.filter((f) => f.family.includes(key) || f.id.includes(key)) : fonts;
    print(
      hits.map((f) => ({
        ...f,
        abs: f.files.map((file) => path.join(root, file)),
      }))
    );
  } else if (cmd === "spec") {
    const key = (args._[1] || "").toLowerCase();
    const dir = path.join(root, "specs");
    const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));
    const hits = matchSpecs(files, key);
    if (key && !hits.length) fail(`no spec matched: ${key}`);
    print(
      hits.map((f) => ({
        file: f,
        abs: path.join(dir, f),
        spec: JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")),
      }))
    );
  } else if (cmd === "doctor") {
    const report = doctor(root);
    print(report);
    if (!report.ok) process.exit(1);
  } else if (cmd === "verify") {
    const report = verify(root);
    print(report);
    if (!report.ok) process.exit(1);
  } else if (cmd === "cdn") {
    const metaFile = path.join(root, "catalog", "cdn.json");
    const meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, "utf8")) : {};
    const base = (process.env.PICASSO_DESIGN_CDN || meta.url || "").replace(/\/$/, "");
    if (!base) fail("CDN URL missing. Deploy picassoDesign/cdn, then write catalog/cdn.json.");
    const health = await fetch(`${base}/health`);
    const payload = await health.json();
    print({ ok: health.ok && payload.ok, url: base, health: payload });
    if (!health.ok || !payload.ok) process.exit(1);
  } else {
    print({
      commands: {
        root: "print library root",
        index: "print catalog index",
        list: "list collections, or list --kind ui",
        search: `search "query" [--kind ${KINDS.join("|")}] [--limit 8]`,
        reuse: "reuse <ui-or-svg-snippet-id>  print source files and excerpts",
        get: "get <id-or-relative-path>",
        font: "font [family]",
        spec: "spec [platform]",
        doctor: "check catalog, fonts, and required files",
        verify: "doctor plus video reference sheets and notes",
        cdn: "check the deployed Design CDN",
      },
    });
  }
} catch (error) {
  fail(error.message || String(error));
}
