import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cli = path.join(root, "scripts", "design.mjs");

function run(args, env = {}) {
  return spawnSync(process.execPath, [cli, ...args], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, ...env },
  });
}

test("doctor passes", () => {
  const result = run(["doctor"]);
  assert.equal(result.status, 0, result.stderr + result.stdout);
  const payload = JSON.parse(result.stdout);
  assert.equal(payload.ok, true);
  assert.equal(payload.counts.ui, 100);
  assert.equal(payload.counts.svg, 31);
  assert.ok(payload.counts.knowledge >= 20);
});

test("search finds the interface production note", () => {
  const result = run(["search", "interface footer hover", "--kind", "knowledge", "--limit", "4"]);
  assert.equal(result.status, 0, result.stderr);
  const payload = JSON.parse(result.stdout);
  assert.ok(payload.results.some((row) => row.rel === "knowledge/interface.md" || row.path?.endsWith("knowledge/interface.md")));
});

test("ui and svg kinds stay separate", () => {
  const ui = JSON.parse(run(["search", "tabs", "--kind", "ui", "--limit", "4"]).stdout);
  const svg = JSON.parse(run(["search", "svg", "--kind", "svg", "--limit", "4"]).stdout);
  assert.ok(ui.results.every((row) => row.kind === "ui"));
  assert.ok(svg.results.every((row) => row.kind === "svg"));
  assert.ok(ui.results.some((row) => row.name.includes("tabs")));
});

test("invalid PICASSO_DESIGN fails", () => {
  const result = run(["root"], { PICASSO_DESIGN: path.join(root, "missing-design") });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Invalid PICASSO_DESIGN/);
});

test("unknown flag fails", () => {
  const result = run(["search", "tabs", "--nope"]);
  assert.notEqual(result.status, 0);
});

test("discouragement stays out of catalog", () => {
  const assets = JSON.parse(fs.readFileSync(path.join(root, "catalog", "assets.json"), "utf8"));
  assert.equal(assets.some((asset) => String(asset.path).includes("discouragement")), false);
});

test("get returns an existing inspiration file", () => {
  const result = run(["get", "inspiration/ui/food/farmish/farmish.webp"]);
  assert.equal(result.status, 0, result.stderr);
  const payload = JSON.parse(result.stdout);
  assert.equal(payload.exists, true);
});

test("cdn worker keeps the same interface search synonyms as local search", () => {
  const local = fs.readFileSync(path.join(root, "scripts", "search.mjs"), "utf8");
  const worker = fs.readFileSync(path.join(root, "cdn", "src", "index.mjs"), "utf8");
  for (const key of ["interface", "sticky", "footer", "hamburger", "accordion", "palette", "hover"]) {
    assert.match(local, new RegExp(`${key}:`));
    assert.match(worker, new RegExp(`${key}:`));
  }
});

test("spec og resolves Open Graph, not Google Play", () => {
  const og = run(["spec", "og"]);
  assert.equal(og.status, 0, og.stderr + og.stdout);
  const ogPayload = JSON.parse(og.stdout);
  assert.deepEqual(ogPayload.map((row) => row.file), ["open-graph.json"]);
  const play = JSON.parse(run(["spec", "play"]).stdout);
  assert.deepEqual(play.map((row) => row.file), ["google-play.json"]);
  const missing = run(["spec", "zz"]);
  assert.notEqual(missing.status, 0);
});

test("search finds food heroes, UI clicks and whoosh aliases", () => {
  const food = JSON.parse(run(["search", "food hero", "--kind", "inspiration", "--limit", "4"]).stdout);
  const click = JSON.parse(run(["search", "punchy mechanical impact", "--kind", "sfx", "--limit", "6"]).stdout);
  const whoosh = JSON.parse(run(["search", "whoosh", "--kind", "sfx", "--limit", "6"]).stdout);
  assert.ok(food.results.some((row) => row.rel.includes("food")));
  assert.ok(food.results[0].open);
  assert.ok(food.results[0].look);
  assert.ok(click.results.length > 0);
  assert.ok(click.results.some((row) => /button|tap|click|industrial/i.test(`${row.name} ${row.rel} ${row.description}`)));
  assert.ok(whoosh.results.length > 0);
  assert.ok(whoosh.results.some((row) => /swipe|transition|riser|whoosh/i.test(`${row.name} ${row.rel} ${row.description}`)));
});

test("search keeps saas heroes ahead of menus and diversifies near-duplicates", () => {
  const saas = JSON.parse(run(["search", "saas hero", "--kind", "inspiration", "--limit", "6"]).stdout);
  assert.ok(saas.results.some((row) => /hero/i.test(row.rel)));
  assert.equal(saas.results.some((row) => /mobile-nav-menu|mobile-menu/.test(row.rel)), false);
  const food = JSON.parse(run(["search", "food hero", "--kind", "inspiration", "--limit", "6"]).stdout);
  const beer = food.results.filter((row) => /farmish-beer/.test(row.rel));
  assert.ok(beer.length <= 1);
  const og = JSON.parse(run(["search", "og card", "--kind", "inspiration", "--limit", "4"]).stdout);
  assert.ok(og.results.some((row) => row.rel.includes("inspiration/og/")));
  const toggle = JSON.parse(run(["search", "toggle", "--kind", "ui", "--limit", "3"]).stdout);
  assert.ok(toggle.results[0].open.endsWith(`${path.sep}dist${path.sep}index.html`) || toggle.results[0].open.endsWith("/dist/index.html"));
});

test("empty inspiration search stays empty instead of inventing hits", () => {
  const dashboard = JSON.parse(run(["search", "dashboard", "--kind", "inspiration", "--limit", "6"]).stdout);
  assert.equal(dashboard.count, 0);
});
