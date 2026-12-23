<p align="center">
  <img src="assets/ip-wordmark.svg" alt="Picasso" width="320">
</p>

# picassoDesign

Shared design library for Picasso. Agents start at [projectPicasso](https://github.com/Picassoify/projectPicasso).

```bash
git clone https://github.com/Picassoify/projectPicasso.git
node projectPicasso/bin/picasso.mjs search "food hero" --kind inspiration --limit 6
git clone https://github.com/Picassoify/picassoDesign.git
```

Search uses the public CDN. Clone this repo when you need a file over 25 MiB, or set `PICASSO_DESIGN` to this folder. Agents treat this folder as a read-only catalog: search, inspect a few results, then retrieve the files they need.

Taste, Curation, Essentials, and Video should read shared assets from here instead of keeping private copies.

## What is inside

| Path | Contents |
|---|---|
| `inspiration/` | UI, brand, grain, OG, and identity references |
| `uiSnippets/ui/` | UI implementation studies |
| `svgSnippets/svg/` | SVG and motion studies |
| `knowledge/` | Design notes plus the source diagrams |
| `fonts/` | Pinned OFL families |
| `icons/phosphor-thin/` | Phosphor thin SVG icons |
| `textures/` | Background textures |
| `specs/` | Platform sizes and formats |
| `videoInspiration/` | Reference films plus sheets, frames, and notes |
| `videoEssentials/` | SFX, FX, LUTs, iOS components, memes |
| `videoDemo/` | Shared demo stills, plates, poses, and approved films |
| `curationExamples/` | Public OG preview cards |
| `catalog/` | Machine-readable indexes |
| `scripts/design.mjs` | Search and retrieve |

## Agent loop

1. Check the library: `node scripts/design.mjs doctor`
2. Resolve the library: `node scripts/design.mjs root`
3. Read `catalog/index.json`
4. Search: `node scripts/design.mjs search "farm hero" --kind inspiration --limit 6`
   Also search sounds with aliases: `node scripts/design.mjs search "whoosh" --kind sfx --limit 6`
   For a page that fails in the browser: `node scripts/design.mjs search "interface footer hover" --kind knowledge --limit 4`
5. Open only the 2 or 3 files you will actually use
6. Retrieve with `node scripts/design.mjs get <id-or-path>`

Do not dump the whole catalog into context.

## Resolve the root

The library is found in this order:

1. `PICASSO_DESIGN`
2. this folder, when the script lives here
3. a parent or sibling named `picassoDesign`

## Rules for use

- Study references. Do not copy another brand's skin or marks.
- Snippets are mechanisms, not finished UI.
- Load fonts from `fonts/`. Do not silently fall back to Arial.
- Write project output to a scratch folder, never back into this library.
- Keep license and source notes with the asset.

## Rebuild the catalog

```bash
node scripts/build-catalog.mjs
```

Run that after adding, renaming, or removing files.

## CDN

Public library: https://picasso-design.nic-58f.workers.dev

Users do not deploy. Maintainers follow the workspace `DEPLOY.md`. The Worker serves catalog search and files under 25 MiB. Larger packs stay in this local library. The Polaroid 4K master is over GitHub's 100 MB file cap, so that one file stays on the maintainer machine.

```bash
node scripts/design.mjs cdn
```
<p align="right">
  <img src="https://github.com/Picassoify/.github/blob/main/ip.png?raw=true" alt="Picassoify Mark" width="36" />
</p>
