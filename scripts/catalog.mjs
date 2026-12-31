import fs from 'node:fs';
import path from 'node:path';
import {price, searchReport} from './bills.mjs';
import { KINDS, isSnippet, snippetSources, rank, tokens, missingTerms, matchesKind, groupOf } from './search.mjs';

const catalogCache = new Map();

// This one master exceeds GitHub's regular file limit and is intentionally ignored.
export const optionalMaster = file => file.endsWith("/@TINYTAPES POLAROID FX PACK 4K.psd");

export function localSources(root, asset) {
  const seen = new Map();
  const files = [];
  const library = fs.realpathSync.native(root) + path.sep;
  const dirs = new Set();
  const base = path.resolve(root, asset.path);
  if (!base.startsWith(path.resolve(root) + path.sep)) return files;
  for (const file of snippetSources(asset)) {
    const abs = path.resolve(root, file);
    if (!abs.startsWith(base + path.sep)) continue;
    const stat = fs.lstatSync(abs,{throwIfNoEntry:false});
    if (!stat?.isFile() || !stat.size) continue;
    const dir = path.dirname(abs);
    if (!dirs.has(dir)) {
      if (!(fs.realpathSync.native(dir) + path.sep).startsWith(library)) continue;
      dirs.add(dir);
    }
    // Many archives have both source and compiled files. Read only potential duplicates.
    if (stat.size <= 512 * 1024) {
      const key = path.extname(file) + ":" + stat.size;
      const candidates = seen.get(key) || [];
      if (candidates.length) {
        const content = fs.readFileSync(abs);
        if (candidates.some(other => fs.readFileSync(other).equals(content))) continue;
      }
      candidates.push(abs);
      seen.set(key,candidates);
    }
    files.push(abs);
  }
  return files;
}

export function openRel(asset) {
  if (asset.open) return asset.open;
  if (asset.notes) return asset.path;
  if (isSnippet(asset) && !/\.[a-z0-9]+$/i.test(asset.path || "")) {
    return `${asset.path}/dist/index.html`;
  }
  return asset.path;
}

export function loadAssets(root) {
  const file = path.join(root, "catalog", "assets.json");
  const mtime = fs.statSync(file).mtimeMs;
  const hit = catalogCache.get(root);
  if (hit && hit.mtime === mtime) return hit.assets;
  const assets = JSON.parse(fs.readFileSync(file, "utf8")).filter(asset=>
    !optionalMaster(asset.path) || fs.existsSync(path.join(root,asset.path)));
  catalogCache.set(root, { mtime, assets });
  return assets;
}

export function resultRow(root, asset, s) {
  const open = openRel(asset);
  const look = asset.look || asset.description || asset.title || "";
  const row = {
    score: s,
    id: asset.id,
    kind: groupOf(asset),
    rel: asset.path,
    open: path.join(root, open),
    name: asset.name || asset.family || asset.title,
    look,
  };
  if (asset.use) row.use = asset.use;
  if (asset.avoid) row.avoid = asset.avoid;
  if (asset.fits) row.fits = asset.fits;
  if (asset.verdict) row.verdict = asset.verdict;
  if (asset.source) row.source = asset.source;
  if (asset.licenseName) row.license = asset.licenseName;
  if (asset.kind === 'font') row.files = (asset.files || []).map(f => path.join(root, f));
  if (asset.notes) row.notes = path.join(root, asset.notes);
  if (isSnippet(asset)) {
    row.sources = localSources(root, asset);
    row.reuse = "Read sources. Extract the mechanism. Rebuild with this project's copy, type, and color. Do not paste demo chrome.";
  }
  return price(row,asset,file=>path.join(root,file));
}

export function openCatalog(root) {
  const assets = loadAssets(root);
  return (query, kind = null, limit = 6) => {
    if (!query.trim() || !Number.isInteger(limit) || limit < 1 || limit > 40) throw new Error("Provide a query and a limit from 1 to 40");
    if (kind && !KINDS.includes(kind)) throw new Error("--kind: " + KINDS.join(", "));
    const stats = {};
    const ranked = rank(assets.filter(a => matchesKind(a, kind)), query, groupOf, limit, !kind, stats);
    const terms = tokens(query);
    const results = ranked.map(({asset,score}) => {
      const row = resultRow(root,asset,score);
      const missing = missingTerms(asset,terms);
      if (missing.length) row.missingTerms = missing;
      return row;
    });
    return searchReport(query,kind,terms,stats.matches,results);
  };
}
