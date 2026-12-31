import { KINDS, tokens, missingTerms, isSnippet, snippetSources, groupOf, matchesKind, rank } from "../../scripts/search.mjs";
import {price, searchReport} from "../../scripts/bills.mjs";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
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

function publicPath(asset) {
  const rel = String(asset.open || asset.path || "").replace(/^\/+/, "");
  if (isSnippet(asset) && !/\.[a-z0-9]+$/i.test(String(asset.path || ""))) {
    return asset.open || `${String(asset.path).replace(/^\/+/, "")}/dist/index.html`;
  }
  return rel;
}

let cachedAssets = null;
let cachedOrigin = null;

async function loadAssets(env, origin) {
  if (cachedAssets && cachedOrigin === origin) return cachedAssets;
  const response = await env.ASSETS.fetch(new URL("/catalog/assets.json", origin));
  if (!response.ok) throw new Error("catalog/assets.json missing from CDN");
  cachedAssets = await response.json();
  cachedOrigin = origin;
  return cachedAssets;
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
        if (kind && !KINDS.includes(kind)) return json({ ok: false, error: `kind: ${[...KINDS].join(", ")}` }, 400);
        if (!Number.isInteger(limit) || limit < 1 || limit > 40) {
          return json({ ok: false, error: "limit must be an integer from 1 to 40" }, 400);
        }
        const terms = tokens(query);
        const locate = file => new URL("/"+file.split("/").map(encodeURIComponent).join("/"),url.origin).href;
        if (kind==="spec") {
          const payload=await env.ASSETS.fetch(new URL("/catalog/platforms.json",url.origin));
          const index=payload.ok ? await payload.json() : null;
          if (!Array.isArray(index?.platforms)) return json({ok:false,error:"Use node projectPicasso spec <platform> for Taste sizes."},503);
          const key=terms.join("-");
          const name=Object.hasOwn(index.aliases,key) ? index.aliases[key] : key;
          const files=index.platforms.filter(file=>file.includes(name));
          const results=files.slice(0,limit).map(file=>{
            const rel="specs/"+file;
            const open=new URL("/"+rel,url.origin).href;
            return {id:"spec:"+file.slice(0,-5),owner:"taste",kind:"spec",rel,name:file,open,url:open,bill:index.decisions?.[file]?.bill};
          });
          const pick=results[0], decision=index.decisions?.[pick?.name];
          return json({query,kind,terms,matches:files.length,count:results.length,results,
            receipt:decision ? {...decision,next:pick.open} : null});
        }
        const assets = (await loadAssets(env, url.origin)).filter(asset => matchesKind(asset, kind) && !asset.localOnly);
        const stats = {};
        const ranked = rank(assets, query, groupOf, limit, !kind, stats).map(({ asset, score: s }) => {
          const open = publicPath(asset);
          const look = asset.look || asset.description || asset.title || "";
          const row = {
            score: s,
            id: asset.id,
            kind: groupOf(asset),
            rel: asset.path,
            url: locate(open),
            open: locate(open),
            name: asset.name || asset.family || asset.title,
            look,
          };
          if (asset.use) row.use = asset.use;
          if (asset.avoid) row.avoid = asset.avoid;
          if (asset.fits) row.fits = asset.fits;
          if (asset.verdict) row.verdict = asset.verdict;
          const missing = missingTerms(asset,terms);
          if (missing.length) row.missingTerms = missing;
          if (asset.notes) row.notes = locate(asset.notes);
          if (asset.source) row.source = asset.source;
          if (asset.licenseName) row.license = asset.licenseName;
          if (asset.kind === "font") row.files = (asset.files||[]).map(locate);
          if (isSnippet(asset)) {
            row.sources = snippetSources(asset).map(locate);
            row.reuse = "Read sources. Extract the mechanism. Rebuild with this project's copy, type, and color. Do not paste demo chrome.";
          }
          return price(row,asset,locate);
        });
        return json(searchReport(query,kind,terms,stats.matches,ranked));
      }

      return env.ASSETS.fetch(request);
    } catch (error) {
      return json({ ok: false, error: error.message || String(error) }, 500);
    }
  },
};
