#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {optionalMaster} from "./catalog.mjs";
import {tasteSkill} from "./taste.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalogDir = path.join(root, "catalog");

function readJson(file, fallback) {
  if (!fs.existsSync(file)) return fallback;
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function card(look, use, avoid, fits, verdict) {
  return { look, use, avoid, fits, verdict };
}

function verdictToken(value) {
  const text = String(value || "").toUpperCase();
  if (text.startsWith("USE")) return "USE";
  if (text.startsWith("ADAPT")) return "ADAPT";
  if (text.startsWith("REJECT")) return "REJECT";
  if (text.startsWith("STUDY")) return "STUDY";
  return "STUDY";
}

function parseUiIndex(file) {
  const rows = new Map();
  if (!fs.existsSync(file)) return rows;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    if (!line.startsWith("| `")) continue;
    const parts = line.split("|").map((x) => x.trim());
    const slug = (parts[1] || "").replaceAll("`", "");
    if (!slug || slug === "Snippet") continue;
    rows.set(slug, {
      pattern: parts[2] || slug,
      verdict: verdictToken(parts[3]),
      notes: parts[4] || "",
    });
  }
  return rows;
}

function parseSvgIndex(file) {
  const rows = new Map();
  if (!fs.existsSync(file)) return rows;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    if (!line.startsWith("| `")) continue;
    const parts = line.split("|").map((x) => x.trim());
    const slug = (parts[1] || "").replaceAll("`", "");
    if (!slug || slug === "Snippet" || /lives in UI snippets/i.test(slug)) continue;
    rows.set(slug, {
      pattern: slug.replaceAll("-", " "),
      verdict: verdictToken(parts[2]),
      notes: parts[3] || "",
    });
  }
  return rows;
}

function snippetDirs(kind) {
  const dir = path.join(root, kind === "svg" ? "svgSnippets/svg" : "uiSnippets/ui");
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
}

const looks = readJson(path.join(catalogDir, "looks.json"), {});
const mediaLooks = readJson(path.join(catalogDir, "media-looks.json"), null);
const phosphor = readJson(path.join(catalogDir, "phosphor.json"), {});
const notes = readJson(path.join(catalogDir, "notes.json"), { assets: {} });
if (!mediaLooks) throw new Error("catalog/media-looks.json missing");
const PLACEHOLDER = /Shared video or demo asset\.|color grade LUT\./i;
const references=path.join(tasteSkill(root),"references");
const tasteUi = parseUiIndex(path.join(references, "ui-snippets-index.md"));
const tasteSvg = parseSvgIndex(path.join(references, "svg-snippets-index.md"));
if (!tasteUi.size || !tasteSvg.size) throw new Error("Missing reviewed snippet indexes in "+references);

const cards = {};

for (const [rel, row] of Object.entries(looks)) {
  if (!row?.look || !row?.use) throw new Error(`looks.json incomplete: ${rel}`);
  cards[rel] = card(row.look, row.use, row.avoid || "Do not reuse the source skin.", row.fits || "", row.verdict || "STUDY");
}

const fontCards = {
  manrope: card("Geometric sans with a variable weight axis.", "Default UI family. Load the local file.", "Do not fall back to Arial.", "ui, product, labels", "USE"),
  librefranklin: card("Franklin gothic revival with a variable weight axis.", "Product UI and labels.", "Do not use as a display serif.", "ui, product, labels", "USE"),
  newsreader: card("Optical-size serif with italic companion.", "Editorial headlines and long reading.", "Do not use as the only UI sans.", "editorial, headlines, reading", "USE"),
  dmserifdisplay: card("High-contrast display serif with italic.", "Headlines only.", "Do not set body copy in this family.", "headlines, editorial", "USE"),
  spacegrotesk: card("Quirky grotesque with a variable weight axis.", "Sharper tech voice when the brand wants it.", "Do not use as the default for every product.", "tech, product, headlines", "USE"),
  barlowcondensed: card("Condensed gothic in regular and bold.", "Tight labels, tickets, and condensed UI.", "Do not set long reading copy in condensed type.", "labels, tickets, condensed ui", "USE"),
  ibmplexmono: card("Monospace in regular and semibold.", "Code, IDs, and technical labels.", "Do not use as the page body family.", "code, ids, technical labels", "USE"),
};
for (const [family, row] of Object.entries(fontCards)) cards[`fonts/${family}`] = row;

for (const name of fs.readdirSync(path.join(root, "icons", "phosphor-thin")).filter((n) => n.endsWith(".svg"))) {
  const stem = name.replace(/-thin\.svg$/, "").replace(/\.svg$/, "");
  const meta = phosphor[stem];
  if (!meta) throw new Error(`phosphor.json missing ${stem}`);
  const cats = (meta.categories || []).join(", ") || "interface";
  const tags = (meta.tags || []).slice(0, 8).join(", ");
  const action = (meta.tags && meta.tags[0]) || stem.replaceAll("-", " ");
  cards[`icons/phosphor-thin/${name}`] = card(
    `Phosphor thin ${stem}. ${cats}. Tags: ${tags || stem}.`,
    `Use for ${action}. Compare the SVG with nearby strokes at actual size.`,
    "Do not mix icon weights on one screen. Add a text label when meaning depends on context.",
    cats,
    "USE"
  );
}

for (const slug of snippetDirs("ui")) {
  const rel = `uiSnippets/ui/${slug}`;
  const decision = tasteUi.get(slug);
  const note = notes.assets?.[rel];
  const look = note || (decision ? `${decision.pattern}. ${decision.notes}`.trim() : `${slug.replaceAll("-", " ")}. Reuse the mechanism, not the demo chrome.`);
  const verdict = decision?.verdict || "STUDY";
  const use = verdict === "REJECT"
    ? "Skip for production UI. Search still returns it so the reject is visible."
    : verdict === "USE"
      ? "Reuse the mechanism. Rebuild with this project's text, type, and color."
      : verdict === "ADAPT"
        ? "Keep the structure and interaction. Rebuild the visuals with project tokens."
        : "Study the mechanism. Do not paste demo chrome.";
  cards[rel] = card(look.replace(/\s+/g, " ").trim(), use, "Do not paste demo chrome, glow, or another brand's skin.", decision?.pattern || slug, verdict);
}

for (const slug of snippetDirs("svg")) {
  const rel = `svgSnippets/svg/${slug}`;
  const decision = tasteSvg.get(slug);
  const look = decision ? `${decision.pattern}. ${decision.notes}`.trim() : `${slug.replaceAll("-", " ")}. SVG motion study.`;
  const verdict = decision?.verdict || "STUDY";
  cards[rel] = card(
    look.replace(/\s+/g, " ").trim(),
    verdict === "REJECT" ? "Skip for production UI." : "Study the SVG technique. Prefer real text and short motion in product UI.",
    "Do not paste demo chrome or decorative spectacle into product UI.",
    "svg, motion",
    verdict
  );
}

const videoRoot = path.join(root, "videoInspiration", "refs");
if (fs.existsSync(videoRoot)) {
  for (const dir of fs.readdirSync(videoRoot, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    const meta = readJson(path.join(videoRoot, dir.name, "meta.json"), {});
    const steal = (meta.steal || []).join("; ");
    const reject = (meta.reject || []).join("; ");
    cards[`videoInspiration/refs/${dir.name}/sheet.jpg`] = card(
      meta.summary || meta.title || dir.name,
      steal ? `Steal: ${steal}. Read notes.md and sheet.jpg.` : "Read notes.md and sheet.jpg. Do not try to watch the MP4.",
      reject ? `Reject: ${reject}.` : "Do not reuse the exact sequence.",
      meta.kind || "video",
      "STUDY"
    );
  }
}

function mediaCard(rel) {
  const row = mediaLooks[rel];
  if (!row?.look || !row?.use) throw new Error(`Missing media look: ${rel}`);
  if (PLACEHOLDER.test(`${row.look} ${row.use} ${row.avoid || ""}`)) throw new Error(`Placeholder media look: ${rel}`);
  return card(row.look, row.use, row.avoid || "Open the file before placing it.", row.fits || "video", row.verdict || "STUDY");
}

function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

for (const folder of ["videoEssentials/videoSfx", "videoEssentials/memes", "videoEssentials/fxpacks", "videoDemo", "curationExamples"]) {
  for (const file of walk(path.join(root, folder))) {
    const ext = path.extname(file).toLowerCase();
    if (![".mp3", ".wav", ".mp4", ".cube", ".png", ".jpg", ".jpeg", ".webp", ".ttf"].includes(ext)) continue;
    const rel = path.relative(root, file).split(path.sep).join("/");
    if (!cards[rel]) cards[rel] = mediaCard(rel);
  }
}
for (const rel of Object.keys(mediaLooks)) {
  if (cards[rel]) continue;
  if (optionalMaster(rel) && !fs.existsSync(path.join(root,rel))) continue;
  if (!fs.existsSync(path.join(root, rel))) throw new Error(`Media look file missing: ${rel}`);
  cards[rel] = mediaCard(rel);
}

const missingLooks = [];
for (const folder of ["inspiration", "textures", "knowledge"]) {
  for (const file of walk(path.join(root, folder))) {
    const ext = path.extname(file).toLowerCase();
    if (folder !== "knowledge" && ![".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".ico"].includes(ext)) continue;
    const rel = path.relative(root, file).split(path.sep).join("/");
    if (!cards[rel]?.look || !cards[rel]?.use) missingLooks.push(rel);
  }
}
if (missingLooks.length) {
  throw new Error(`Missing cards for ${missingLooks.length} files: ${missingLooks.slice(0, 12).join(", ")}`);
}

fs.writeFileSync(path.join(catalogDir, "cards.json"), JSON.stringify(cards));
console.log(JSON.stringify({ cards: Object.keys(cards).length, looks: Object.keys(looks).length }));
