import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {createHash} from "node:crypto";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {openCatalog} from "../scripts/catalog.mjs";
import {rank,groupOf,matchesKind} from "../scripts/search.mjs";
import worker from "../cdn/src/index.mjs";
import {imagePath,validMeasurement,visionTokens} from "../scripts/bills.mjs";

const root=fileURLToPath(new URL("../",import.meta.url));
const query=openCatalog(root);
const data=fs.readFileSync(new URL("../catalog/assets.json",import.meta.url));
const publicAssets=JSON.parse(data).filter(asset=>!asset.localOnly);
const publicData=JSON.stringify(publicAssets);
const env={ASSETS:{fetch:async()=>new Response(data)}};
const publicEnv={ASSETS:{fetch:async()=>new Response(publicData)}};

test("every image and source has a measurement, independent of file size",()=>{
  assert.equal(visionTokens(1920,1080),2448);
  assert.equal(visionTokens(768,432),404);
  assert.equal(visionTokens(2880,2000),6804);
  assert.throws(()=>visionTokens(0,40));
  const assets=JSON.parse(data);
  const images=assets.filter(a=>imagePath(a.open || a.path));
  assert.ok(images.length>1900);
  for (const asset of assets) assert.ok(validMeasurement(asset),asset.id);
  for (const asset of images) assert.equal(asset.visionTokens,visionTokens(asset.width,asset.height));
  for (const asset of images.filter(a=>a.path.endsWith(".svg"))) {
    const xml=fs.readFileSync(path.join(root,asset.path),"utf8").replace(/\r\n?/g,"\n");
    assert.equal(asset.hash,createHash("sha256").update(xml).digest("hex").slice(0,20),asset.path);
  }
  const sepia=query("food hero","inspiration",1);
  assert.equal(sepia.receipt.next,sepia.results[0].open);
  assert.equal(sepia.receipt.bill.tokens,2448);
  assert.equal(sepia.receipt.bill.width,1907);
  assert.ok(!validMeasurement({...images[0],height:null}));
  assert.ok(!validMeasurement({...images[0],visionTokens:999999}));
  assert.equal(query("zzdummyxx").receipt,null);
});

test("CDN and local receipts lead to notes, then the priced sheet",async()=>{
  const local=query("muse","video",1);
  const remote=await (await worker.fetch(new Request("https://example.test/search?q=muse&kind=video&limit=1"),publicEnv)).json();
  for (const result of [local,remote]) {
    const row=result.results[0];
    assert.equal(result.receipt.next,row.notes);
    assert.match(row.open,/sheet\.jpg$/);
    assert.equal(row.bill.tokens,106);
    assert.equal(row.sheetBill.tokens,1188);
    assert.notEqual(row.bill.hash,row.sheetBill.hash);
    assert.equal(result.receipt.steal,row.use);
    assert.equal(result.receipt.leave,row.avoid);
    assert.equal(result.receipt.owner,"design");
  }
  assert.deepEqual(remote.results[0].bill,local.results[0].bill);
});

test("no unrelated collection bonuses or reject pile",()=>{
  for (const key of ["zzdummyxx","!!!","constructor","하늘빛"]) assert.equal(query(key).count,0);
  assert.equal(query("zzdummyxx","knowledge").count,0);
  assert.equal(rank([{path:"videoInspiration/discouragement/test",name:"test"}],"test",groupOf,4).length,0);
});
test("actual reference, UI, media and font files resolve",()=>{
  for (const [key,kind,part] of [
    ["switch","ui","toggle"],["mobile menu","ui","mobile-menu-icon-animations"],["elastic carousel","ui","elastic-carousel"],
    ["food hero","inspiration","food"],["interface","knowledge","interface"],
    ["manrope","font","manrope"],["click","sfx","click"],["match cut","video","match"]]) {
    const row=query(key,kind,1).results[0];
    assert.ok(row?.id.includes(part),JSON.stringify({key,found:row?.id}));
    assert.ok(fs.existsSync(row.open));
    if (row.kind==="font") assert.ok(row.files.every(f=>fs.existsSync(f)) && row.license);
    if (row.kind==="ui") {
      const files=row.sources.map(f=>fs.readFileSync(f,"utf8"));
      assert.ok(files.length>0);
      assert.equal(new Set(files).size,files.length);
    }
  }
});
test("the worker and local search agree on ordering, misses and totals",async()=>{
  for (const [key,kind] of [["mobile menu","ui"],["elastic carousel","ui"],["zzdummyxx","knowledge"],["food hero","inspiration"],["tap",null]]) {
    const url=new URL("https://example.test/search");
    url.searchParams.set("q",key);
    if (kind) url.searchParams.set("kind",kind);
    url.searchParams.set("limit","3");
    const response=await worker.fetch(new Request(url),publicEnv);
    const remote=await response.json();
    const stats={};
    const local=rank(publicAssets.filter(asset=>matchesKind(asset,kind)),key,groupOf,3,!kind,stats);
    assert.equal(response.status,200,JSON.stringify(remote));
    assert.equal(remote.matches,stats.matches);
    assert.deepEqual(remote.results.map(r=>r.id),local.map(r=>r.asset.id));
  }
});

test("search rows carry decision cards and omit duplicate description dumps",()=>{
  const row=query("food hero","inspiration",1).results[0];
  assert.ok(row.look && row.use && row.avoid && row.fits && row.verdict, JSON.stringify(row));
  assert.equal(row.description, undefined);
  assert.equal(row.path, undefined);
  const icon=query("search","icon",1).results[0];
  assert.match(icon.look,/Phosphor thin/);
  assert.ok(icon.use);
  const reject=query("rainbow button","ui",4).results.find(r=>r.verdict==="REJECT");
  assert.ok(reject, "REJECT snippets stay searchable");
});

test("video, LUT, and SFX cards are specific and reject placeholders",()=>{
  const list=JSON.parse(data);
  const media=list.filter(a=>["video-asset","lut","sfx"].includes(a.kind));
  assert.ok(media.length>200);
  for (const row of media) {
    assert.ok(row.look && row.use && row.avoid && row.verdict, row.path);
    assert.doesNotMatch(`${row.look} ${row.description||""}`, /Shared video or demo asset\.|color grade LUT\./i);
  }
  const polaroid=query("polaroid clean","video-asset",4).results.find(r=>/CLEAN/i.test(r.name||r.id));
  assert.ok(polaroid, JSON.stringify(query("polaroid clean","video-asset",4).results.map(r=>r.id)));
  assert.match(polaroid.look,/scratched paper|Polaroid/i);
  const pastry=query("wagon wheel pastry","video-asset",4).results.find(r=>/Wagon-wheel/i.test(r.name||r.id||""));
  assert.ok(pastry, "filename deception still searchable");
  assert.match(pastry.look,/pastry|chocolate/i);
  const lut=query("Amelie","lut",2).results[0];
  assert.ok(lut);
  assert.match(lut.look,/green-yellow|Pearl/i);
  const click=query("click","sfx",1).results[0];
  assert.match(click.look,/0\.3|click/i);
});

test("Design only exposes real shared effects and forwards legacy size requests to staged Taste data",async()=>{
  const list=JSON.parse(data);
  assert.ok(!list.some(a=>a.kind==="spec"));
  const effects=list.filter(a=>a.kind==="sfx");
  assert.ok(effects.length>0 && effects.every(row=>row.path.startsWith("videoEssentials/videoSfx/")));
  const res=await worker.fetch(new Request("https://example.test/search?kind=spec&q=og"),env);
  assert.equal(res.status,503);
  assert.match((await res.json()).error,/node projectPicasso spec/);
  const compat=await worker.fetch(new Request("https://example.test/search?kind=spec&q=og"),{
    ASSETS:{fetch:async url=>{
      assert.equal(url.pathname,"/catalog/platforms.json");
      return Response.json({aliases:{og:"open-graph"},platforms:["open-graph.json","youtube.json"]});
    }}
  });
  assert.equal(compat.status,200);
  assert.equal((await compat.json()).results[0].open,"https://example.test/specs/open-graph.json");
});
