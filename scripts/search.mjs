export const KINDS = [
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

export function groupOf(asset) {
  if (asset.kind === "ui" || asset.kind === "svg") return asset.kind;
  if (asset.kind === "snippet") return String(asset.id || "").split(":")[1] || "snippet";
  return asset.kind;
}

export function matchesKind(asset, kind) {
  if (!kind) return true;
  if (kind === "snippet") return groupOf(asset) === "ui" || groupOf(asset) === "svg" || asset.kind === "snippet";
  return groupOf(asset) === kind || asset.kind === kind;
}

export function isSnippet(asset) {
  return asset.kind === "snippet" || asset.kind === "ui" || asset.kind === "svg" || asset.hasDist;
}

export function snippetSources(asset) {
  if (asset.sourceFiles) return asset.sourceFiles;
  const files = (asset.files || []).filter((file) => /\/(src|dist)\/[^/]+\.(js|ts|css|scss|html|svg|jsx|tsx)$/i.test(file));
  const dist = files.filter((file) => /\/dist\//i.test(file));
  const src = files.filter((file) => /\/src\//i.test(file));
  return [...dist, ...src].slice(0, 8);
}

const SYNONYMS = {
  whoosh: ["swipe", "transition", "riser", "swoosh"],
  swoosh: ["swipe", "transition", "whoosh"],
  impact: ["click", "tap", "button", "hit"],
  punchy: ["click", "button", "tap", "industrial"],
  mechanical: ["industrial", "button", "click", "tap"],
  click: ["tap", "button", "select"],
  tap: ["click", "button"],
  button: ["click", "tap", "select"],
  swipe: ["whoosh", "transition"],
  transition: ["swipe", "whoosh", "riser"],
  hero: ["landing", "header", "home"],
  landing: ["hero", "home"],
  saas: ["sass", "product", "marketing"],
  sass: ["saas"],
  sound: ["sfx", "audio"],
  sfx: ["sound", "audio"],
  audio: ["sfx", "sound"],
  grain: ["texture", "noise", "paper"],
  texture: ["grain", "pattern"],
  og: ["opengraph", "social", "card"],
  opengraph: ["og", "social"],
  favicon: ["icon", "mark"],
  mark: ["icon", "logo", "favicon"],
  logo: ["mark", "wordmark", "icon"],
  toggle: ["switch"],
  switch: ["toggle"],
  font: ["type", "family"],
  type: ["font"],
  lut: ["grade", "color"],
  ui: ["interface", "control"],
  interface: ["layout", "page", "header", "footer"],
  sticky: ["header", "fixed", "nav"],
  footer: ["page", "end"],
  hamburger: ["menu", "mobile", "nav"],
  accordion: ["faq", "disclosure"],
  palette: ["color", "cycle", "hue"],
  hover: ["pointer", "label"],
  car: ["cars", "vehicle", "automotive"],
  cars: ["car", "vehicle", "automotive"],
  vehicle: ["car", "cars", "automotive"],
};

export function tokens(query) {
  return query
    .toLowerCase()
    .split(/[^\p{L}\p{N}+]+/u)
    .filter(Boolean);
}

export function hasTerm(text, term) {
  return Boolean(text && term && tokens(String(text)).includes(term.toLowerCase()));
}

export function expandTerms(terms) {
  const seen = new Set(terms);
  const expanded = [...seen].map(term => ({ term, weight: 1, source: term }));
  for (const term of terms) {
    const synonyms = Object.hasOwn(SYNONYMS, term) ? SYNONYMS[term] : [];
    for (const alias of synonyms) {
      if (!seen.has(alias)) expanded.push({ term: alias, weight: .45, source: term });
      seen.add(alias);
    }
  }
  return expanded;
}

export function haystack(asset, groupOf) {
  return [
    asset.id,
    asset.kind,
    groupOf(asset),
    asset.name,
    asset.title,
    asset.path,
    asset.category,
    asset.group,
    asset.family,
    asset.description,
    asset.look,
    asset.use,
    asset.avoid,
    asset.fits,
    asset.verdict,
    asset.set,
    asset.source,
    ...(asset.tags || []),
    ...(asset.files || []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function covered(words, term) {
  return words.has(term) || (Object.hasOwn(SYNONYMS, term) && SYNONYMS[term].some(alias => words.has(alias)));
}

export function missingTerms(asset, terms) {
  const words = new Set(tokens(haystack(asset, groupOf)));
  return terms.filter(term => !covered(words, term));
}

export function score(asset, terms, groupOf, expanded = expandTerms(terms)) {
  if (!terms.length || /(?:^|[\\/])discouragement(?:[\\/]|$)/i.test(asset.path || "")) return 0;
  const words = new Set(tokens(haystack(asset, groupOf)));
  // Collection bonuses and penalties only break ties between actual matches.
  if (!expanded.some(({term}) => words.has(term))) return 0;
  const name = (asset.name || asset.family || asset.title || "").toLowerCase();
  const pathText = (asset.path || "").toLowerCase();
  const names = new Set(tokens(name));
  const description = new Set(tokens([asset.description, asset.look, asset.use, asset.fits].filter(Boolean).join(" ")));
  const paths = new Set(tokens(pathText));
  const tags = new Set(tokens((asset.tags || []).join(" ")));
  let s = 0;
  for (const { term, weight } of expanded) {
    if (!words.has(term)) continue;
    s += 2 * weight;
    if (name === term || [".","-","_"].some(sep => name.startsWith(term + sep))) s += 8 * weight;
    else if (names.has(term)) s += 3 * weight;
    if (description.has(term)) s += 4 * weight;
    if (paths.has(term)) s += 2 * weight;
    if (tags.has(term)) s += 2 * weight;
  }
  // A named interaction is stronger evidence than an incidental verb in demo copy.
  if (groupOf(asset)==="ui") {
    const signals=new Set([...names,...tags]);
    s += 10 * terms.filter(term=>covered(signals,term)).length / terms.length;
  }
  if (groupOf(asset)==="icon") {
    const primary = String((asset.tags || [])[0] || "").toLowerCase();
    if (terms.includes(primary)) s += 10;
  }
  const originalHits = terms.filter(term => words.has(term)).length;
  if (terms.every(term => covered(words,term))) s += 6;
  s += 8 * originalHits / terms.length;
  if (terms.includes("hero")) {
    const label = `${name} ${pathText}`;
    if (!label.includes("hero") && /(section|menu|nav|footer|cards?|logo|\/assets\/)/.test(label)) s -= 14;
  }
  if (terms.some((term) => ["hero", "menu", "footer", "page"].includes(term)) && /\/assets\//.test(pathText)) {
    s -= 10;
  }
  if (!terms.some((term) => ["logo", "mark", "favicon", "icon", "wordmark"].includes(term)) && /(logo|favicon|\/assets\/)/.test(pathText)) {
    s -= 18;
  }
  if (terms.includes("saas") && pathText.includes("/saas/")) s += 6;
  if (terms.includes("saas") && !pathText.includes("/saas/") && !pathText.includes("sass")) s -= 10;
  if (terms.includes("food") && pathText.includes("/food/")) s += 6;
  if (terms.includes("food") && !pathText.includes("/food/")) s -= 10;
  if (asset.kind === "knowledge" && String(asset.path || "").endsWith(".md")) s += 8;
  if (asset.verdict === "REJECT") s -= 4;
  else if (asset.verdict === "USE") s += 2;
  else if (asset.verdict === "ADAPT") s += 1;
  if (/ios theme only|genuinely ios/i.test(`${asset.look || ""} ${asset.fits || ""} ${asset.description || ""}`) && !terms.some((term) => ["ios", "iphone", "swift", "apple"].includes(term))) {
    s -= 8;
  }
  s -= Math.min(name.length, 40) / 40;
  return s;
}

export function familyKey(asset) {
  const rel = String(asset.path || asset.name || "");
  const parts = rel.split(/[\\/]/);
  const stem = String(parts.at(-1) || "").replace(/\.[^.]+$/, "");
  if (/^\d+$/.test(stem)) return parts.slice(0, -1).join("/");
  return `${parts.slice(0, -1).join("/")}/${stem.replace(/[-_]?\d+$/, "")}`;
}

export function diversify(ranked, limit) {
  const picked = [];
  const seen = new Set();
  for (const row of ranked) {
    const key = familyKey(row.asset);
    if (seen.has(key)) continue;
    seen.add(key);
    picked.push(row);
    if (picked.length >= limit) return picked;
  }
  for (const row of ranked) {
    if (picked.includes(row)) continue;
    picked.push(row);
    if (picked.length >= limit) break;
  }
  return picked.sort((a, b) => b.score - a.score || String(a.asset.name || "").localeCompare(String(b.asset.name || "")));
}

export function diversifyKinds(ranked, limit, groupOf) {
  const buckets = new Map();
  for (const row of ranked) {
    const kind = groupOf(row.asset);
    if (!buckets.has(kind)) buckets.set(kind, []);
    buckets.get(kind).push(row);
  }
  if (buckets.size <= 1) return diversify(ranked, limit);
  const picked = [];
  const seen = new Set();
  while (picked.length < limit) {
    let added = false;
    for (const list of buckets.values()) {
      while (list.length) {
        const row = list.shift();
        const key = familyKey(row.asset);
        if (seen.has(key)) continue;
        seen.add(key);
        picked.push(row);
        added = true;
        break;
      }
      if (picked.length >= limit) break;
    }
    if (!added) break;
  }
  return picked.sort((a, b) => b.score - a.score || String(a.asset.name || "").localeCompare(String(b.asset.name || "")));
}

export function rank(assets, query, groupOf, limit, mixKinds = false, stats = {}) {
  const terms = [...new Set(tokens(query))];
  const expanded = expandTerms(terms);
  let ranked = assets
    .map((asset) => ({ asset, score: score(asset, terms, groupOf, expanded) }))
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || String(a.asset.name || "").localeCompare(String(b.asset.name || "")));
  if (terms.includes("hero")) {
    const focused = ranked.filter((row) => {
      const file = `${row.asset.name || ""} ${row.asset.path || ""}`;
      const label = `${file} ${row.asset.description || ""} ${row.asset.look || ""}`;
      if (/hero/i.test(file)) return true;
      if (/button/i.test(file)) return false;
      return !/(menu|nav|section|footer|logo|\/assets\/|not a hero)/i.test(label);
    });
    if (focused.length) ranked = focused;
  }
  stats.matches = ranked.length;
  return mixKinds ? diversifyKinds(ranked, limit, groupOf) : diversify(ranked, limit);
}
