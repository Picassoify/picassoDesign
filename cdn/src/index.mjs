const KINDS = new Set([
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
]);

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

function hasTerm(text, term) {
  if (!text || !term) return false;
  const escaped = String(term).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|[^a-z0-9+])${escaped}(?:[^a-z0-9+]|$)`, "i").test(String(text));
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "referrer-policy": "no-referrer",
    },
  });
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

function publicPath(asset) {
  const rel = String(asset.open || asset.path || "").replace(/^\/+/, "");
  if (isSnippet(asset) && !/\.[a-z0-9]+$/i.test(String(asset.path || ""))) {
    return asset.open || `${String(asset.path).replace(/^\/+/, "")}/dist/index.html`;
  }
  return rel;
}

function tokens(query) {
  return query
    .toLowerCase()
    .split(/[^a-z0-9+]+/)
    .filter(Boolean);
}

function expandTerms(terms) {
  const expanded = [];
  const seen = new Set();
  for (const term of terms) {
    if (!seen.has(term)) {
      expanded.push({ term, weight: 1 });
      seen.add(term);
    }
    for (const alias of SYNONYMS[term] || []) {
      if (!seen.has(alias)) {
        expanded.push({ term: alias, weight: 0.45 });
        seen.add(alias);
      }
    }
  }
  return expanded;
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

function haystack(asset) {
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
    asset.set,
    asset.source,
    ...(asset.tags || []),
    ...(asset.files || []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function score(asset, terms) {
  const text = haystack(asset);
  const name = (asset.name || asset.family || asset.title || "").toLowerCase();
  const description = (asset.description || "").toLowerCase();
  const pathText = (asset.path || "").toLowerCase();
  const tags = (asset.tags || []).map((tag) => String(tag).toLowerCase());
  let s = 0;
  let hits = 0;
  for (const { term, weight } of expandTerms(terms)) {
    let hit = false;
    if (hasTerm(text, term)) {
      s += 2 * weight;
      hit = true;
    }
    if (name === term || name.startsWith(`${term}.`) || name.startsWith(`${term}-`) || name.startsWith(`${term}_`)) {
      s += 8 * weight;
    } else if (hasTerm(name, term)) {
      s += 3 * weight;
    }
    if (hasTerm(description, term)) s += 4 * weight;
    if (hasTerm(pathText, term)) s += 2 * weight;
    if (tags.includes(term) || tags.some((tag) => hasTerm(tag, term))) s += 2 * weight;
    if (hit) hits += weight;
  }
  if (
    hits >= Math.min(terms.length, 1) &&
    terms.every((term) => hasTerm(text, term) || (SYNONYMS[term] || []).some((alias) => hasTerm(text, alias)))
  ) {
    s += 6;
  }
  const originalHits = terms.filter((term) => hasTerm(text, term) || hasTerm(name, term) || hasTerm(pathText, term)).length;
  if (terms.length) s += 8 * (originalHits / terms.length);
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
  s -= Math.min(name.length, 40) / 40;
  return s;
}

function familyKey(asset) {
  const rel = String(asset.path || asset.name || "");
  const parts = rel.split(/[\\/]/);
  const stem = String(parts.at(-1) || "").replace(/\.[^.]+$/, "");
  if (/^\d+$/.test(stem)) return parts.slice(0, -1).join("/");
  return `${parts.slice(0, -1).join("/")}/${stem.replace(/[-_]?\d+$/, "")}`;
}

function diversify(ranked, limit) {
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

function diversifyKinds(ranked, limit) {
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

async function loadAssets(env, origin) {
  const response = await env.ASSETS.fetch(new URL("/catalog/assets.json", origin));
  if (!response.ok) throw new Error("catalog/assets.json missing from CDN");
  return response.json();
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "access-control-allow-origin": "*",
          "access-control-allow-methods": "GET, HEAD, OPTIONS",
        },
      });
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      return json({ ok: false, error: "GET or HEAD only" }, 405);
    }

    try {
      if (url.pathname === "/health") {
        const index = await env.ASSETS.fetch(new URL("/catalog/index.json", url.origin));
        return json({
          ok: index.ok,
          name: "picasso-design",
          catalog: index.ok,
        });
      }

      if (url.pathname === "/search" || url.pathname === "/api/search") {
        const query = (url.searchParams.get("q") || "").trim();
        const kind = url.searchParams.get("kind");
        const limit = Number(url.searchParams.get("limit") || 8);
        if (!query) return json({ ok: false, error: "q is required" }, 400);
        if (kind && !KINDS.has(kind)) return json({ ok: false, error: `kind: ${[...KINDS].join(", ")}` }, 400);
        if (!Number.isInteger(limit) || limit < 1 || limit > 40) {
          return json({ ok: false, error: "limit must be an integer from 1 to 40" }, 400);
        }
        const terms = tokens(query);
        let rankedRows = (await loadAssets(env, url.origin))
          .filter((asset) => matchesKind(asset, kind))
          .map((asset) => ({ asset, score: score(asset, terms) }))
          .filter((row) => row.score > 0)
          .sort((a, b) => b.score - a.score || String(a.asset.name || "").localeCompare(String(b.asset.name || "")));
        if (terms.includes("hero")) {
          const focused = rankedRows.filter((row) => {
            const file = `${row.asset.name || ""} ${row.asset.path || ""}`;
            const label = `${file} ${row.asset.description || ""}`;
            if (/hero/i.test(file)) return true;
            if (/button/i.test(file)) return false;
            return !/(menu|nav|section|footer|logo|\/assets\/|not a hero)/i.test(label);
          });
          if (focused.length) rankedRows = focused;
        }
        const ranked = (kind ? diversify(rankedRows, limit) : diversifyKinds(rankedRows, limit)).map(({ asset, score: s }) => {
          const open = publicPath(asset);
          const look = asset.look || asset.description || asset.title || "";
          const row = {
            score: s,
            id: asset.id,
            kind: groupOf(asset),
            rel: open,
            url: new URL(`/${open}`, url.origin).href,
            open: new URL(`/${open}`, url.origin).href,
            name: asset.name || asset.family || asset.title,
            description: asset.description || asset.title || "",
            look,
          };
          if (isSnippet(asset)) {
            row.sources = snippetSources(asset).map((file) => new URL(`/${file}`, url.origin).href);
            row.reuse = "Read sources. Extract the mechanism. Rebuild with this project's copy, type, and color. Do not paste demo chrome.";
          }
          return row;
        });
        return json({ query, kind, count: ranked.length, results: ranked });
      }

      return env.ASSETS.fetch(request);
    } catch (error) {
      return json({ ok: false, error: error.message || String(error) }, 500);
    }
  },
};
