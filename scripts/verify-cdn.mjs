#!/usr/bin/env node
// Exercise the staged Worker or its public endpoint. Never print the catalogs.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import worker from "../cdn/src/index.mjs";
import {openCatalog} from "./catalog.mjs";

const root=fileURLToPath(new URL("../",import.meta.url));
const mode=process.argv[2] || "--staged";
if (!["--preview","--staged","--live"].includes(mode)) throw new Error("Use --preview, --staged or --live");
const base=path.join(root,mode==="--preview" ? "scratch/worker-preview" : "cdn/public");
const local=name=>JSON.parse(fs.readFileSync(path.join(root,"catalog",name+".json"),"utf8"));
const origin=mode==="--live" ? process.env.PICASSO_DESIGN_CDN || local("cdn").url : "https://preview.test";
const env={ASSETS:{fetch:async input=>{
  const url=new URL(input.url || input);
  const file=path.resolve(base,"."+decodeURIComponent(url.pathname));
  assert.ok(file.startsWith(base+path.sep));
  return fs.statSync(file,{throwIfNoEntry:false})?.isFile() ?
    new Response(fs.readFileSync(file)) : new Response(null,{status:404});
}}};
async function read(route) {
  const url=new URL(route,origin);
  const response=mode==="--live" ? await fetch(url,{signal:AbortSignal.timeout(20000)}) :
    await worker.fetch(new Request(url),env);
  assert.equal(response.status,200,route);
  return response.json();
}

const index=local("index"), expected=local("assets").filter(a=>!a.localOnly);
const remote=await read("/catalog/index.json");
assert.equal(remote.generatedAt,index.generatedAt,"Stale public index");
assert.ok((await read("/health")).ok);
const assets=await read("/catalog/assets.json");
const cards=await read("/catalog/cards.json");
assert.equal(assets.length,expected.length);
assert.equal(Object.keys(cards).length,expected.length);
assert.equal(remote.billing.images,expected.filter(a=>a.visionTokens).length);
for (const [i,asset] of expected.entries()) {
  assert.deepEqual(assets[i],asset,asset.id);
  for (const key of ["look","use","avoid","fits","verdict"]) {
    assert.ok(asset[key] && cards[asset.path]?.[key]===asset[key],asset.id+" "+key);
  }
}

const find=openCatalog(root);
const cases=[["food hero","inspiration"],["mobile menu","ui"],["interface","knowledge"],
  ["muse","video"],["manrope","font"],["click","sfx"],["search","icon"],["grain","texture"],
  ["elastic carousel","ui"],["zzdummyxx","knowledge"]];
const urlFor=file=>new URL("/"+path.relative(root,file).split(path.sep).map(encodeURIComponent).join("/"),origin).href;
for (const [q,kind] of cases) {
  const localResult=find(q,kind,3);
  const result=await read("/search?"+new URLSearchParams({q,kind,limit:3}));
  assert.deepEqual(result.results.map(r=>r.id),localResult.results.map(r=>r.id),q+" ranking");
  for (const [i,row] of localResult.results.entries()) {
    const actual=result.results[i];
    for (const key of ["look","use","avoid","fits","verdict","bill","sheetBill","lines","missingTerms"]) {
      assert.deepEqual(actual[key],row[key],q+" "+key);
    }
    assert.equal(actual.open,urlFor(row.open));
    if (row.sources) assert.deepEqual(actual.sources,row.sources.map(urlFor));
  }
  const receipt=localResult.receipt;
  assert.deepEqual(result.receipt,receipt && {...receipt,next:urlFor(receipt.next)},q+" receipt");
  if (mode==="--live" && receipt && receipt.bill.tokens!==null) {
    const response=await fetch(result.receipt.next,{method:"HEAD",signal:AbortSignal.timeout(10000)});
    assert.ok(response.ok,q+" next file returned HTTP "+response.status);
  }
}
assert.equal((await read("/search?kind=spec&q=og")).results[0].id,"spec:open-graph");
for (const [name,kind] of [["ui-snippets","ui"],["svg-snippets","svg"],["inspiration","inspiration"]]) {
  const collection=await read("/catalog/"+name+".json");
  assert.deepEqual(collection.map(row=>row.id),expected.filter(a=>a.kind===kind).map(row=>row.id),name);
}
const refs=await read("/videoInspiration/index.json");
assert.deepEqual(refs.map(r=>r.id).sort(),expected.filter(a=>a.kind==="video").map(a=>a.name).sort());
const previews=refs.filter(item=>item.file);
for (const item of refs) {
  const file=path.join(root,"videoInspiration",item.id+".mp4");
  const available=fs.statSync(file).size<=25*1024*1024;
  assert.equal(item.file,available ? path.basename(file) : null);
  if (mode==="--preview") continue;
  for (const rel of [item.sheet,item.notes,...(available ? ["videoInspiration/"+item.file] : [])]) {
    if (mode==="--live") {
      const response=await fetch(new URL("/"+rel,origin),{method:"HEAD",signal:AbortSignal.timeout(10000)});
      assert.ok(response.ok,"Missing "+rel);
    } else assert.ok(fs.statSync(path.join(base,rel)).isFile());
  }
}
console.log(JSON.stringify({ok:true,mode,generatedAt:index.generatedAt,assets:assets.length,
  images:remote.billing.images,searches:cases.length,spec:true,references:refs.length,previews:previews.length}));
