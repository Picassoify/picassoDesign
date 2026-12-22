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
};

export function tokens(query) {
  return query
    .toLowerCase()
    .split(/[^a-z0-9+]+/)
    .filter(Boolean);
}

export function expandTerms(terms) {
  const expanded = [];
  const seen = new Set();
  for (const term of terms) {
    if (!seen.has(term)) {
      expanded.push({ term, weight: 1, source: term });
      seen.add(term);
    }
    for (const alias of SYNONYMS[term] || []) {
      if (!seen.has(alias)) {
        expanded.push({ term: alias, weight: 0.45, source: term });
        seen.add(alias);
      }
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
    asset.set,
    asset.source,
    ...(asset.tags || []),
    ...(asset.files || []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export function score(asset, terms, groupOf) {
  const text = haystack(asset, groupOf);
  const name = (asset.name || asset.family || asset.title || "").toLowerCase();
  const description = (asset.description || "").toLowerCase();
  const pathText = (asset.path || "").toLowerCase();
  const tags = (asset.tags || []).map((tag) => String(tag).toLowerCase());
  let s = 0;
  let hits = 0;
  for (const { term, weight } of expandTerms(terms)) {
    let hit = false;
    if (text.includes(term)) {
      s += 2 * weight;
      hit = true;
    }
    if (name === term || name.startsWith(`${term}.`) || name.startsWith(`${term}-`) || name.startsWith(`${term}_`)) {
      s += 8 * weight;
    } else if (name.includes(term)) {
      s += 3 * weight;
    }
    if (description.includes(term)) s += 4 * weight;
    if (pathText.includes(term)) s += 2 * weight;
    if (tags.includes(term) || tags.some((tag) => tag.includes(term))) s += 2 * weight;
    if (hit) hits += weight;
  }
  if (hits >= Math.min(terms.length, 1) && terms.every((term) => text.includes(term) || (SYNONYMS[term] || []).some((alias) => text.includes(alias)))) {
    s += 6;
  }
  const originalHits = terms.filter((term) => text.includes(term) || name.includes(term) || pathText.includes(term)).length;
  if (terms.length) s += 8 * (originalHits / terms.length);
  if (terms.includes("hero")) {
    const label = `${name} ${pathText}`;
    if (!label.includes("hero") && /(section|menu|nav|footer|cards?|logo|\/assets\/)/.test(label)) s -= 14;
  }
  if (terms.some((term) => ["hero", "menu", "footer", "page"].includes(term)) && /\/assets\//.test(pathText)) {
    s -= 10;
  }
  if (terms.includes("saas") && pathText.includes("/saas/")) s += 6;
  if (terms.includes("saas") && !pathText.includes("/saas/") && !pathText.includes("sass")) s -= 10;
  if (terms.includes("food") && pathText.includes("/food/")) s += 6;
  if (terms.includes("food") && !pathText.includes("/food/")) s -= 10;
  if (asset.kind === "knowledge" && String(asset.path || "").endsWith(".md")) s += 8;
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

export function rank(assets, query, groupOf, limit) {
  const terms = tokens(query);
  let ranked = assets
    .map((asset) => ({ asset, score: score(asset, terms, groupOf) }))
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || String(a.asset.name || "").localeCompare(String(b.asset.name || "")));
  if (terms.includes("hero")) {
    const focused = ranked.filter((row) => {
      const file = `${row.asset.name || ""} ${row.asset.path || ""}`;
      const label = `${file} ${row.asset.description || ""}`;
      if (/hero/i.test(file)) return true;
      if (/button/i.test(file)) return false;
      return !/(menu|nav|section|footer|logo|\/assets\/|not a hero)/i.test(label);
    });
    if (focused.length) ranked = focused;
  }
  return diversify(ranked, limit);
}
