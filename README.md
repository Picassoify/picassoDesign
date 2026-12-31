<p align="center">
  <img src="assets/ip-wordmark.svg" alt="Picasso" width="320">
</p>

# picassoDesign

Shared design library for Picasso. Search, the local CDN worker source, Taste and the current Video CLI share one ranking implementation. Local snippet results omit byte-identical source copies, and font results include usable files and license metadata. Use `node projectPicasso study "food hero" --ui "mobile menu" --limit 1` to see Taste guidance with a reference. Agents start at [projectPicasso](https://github.com/Picassoify/projectPicasso).

```bash
git clone https://github.com/Picassoify/projectPicasso.git
node projectPicasso search "food hero" --kind inspiration --limit 6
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
| `node scripts/design.mjs spec og` | Compatibility lookup for Taste sizes. The portable command is `node projectPicasso spec og`. |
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
5. Read `look`, `use`, `avoid`, and `verdict`. Open a file only when the card still leaves a real question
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

## Cost of the next file

Read the card before opening a file. The search receipt gives one next path. For video references the notes come first and `sheetBill` prices the contact sheet separately. The content hash uses the first 20 hexadecimal characters of SHA-256. Rebuild after editing any source to refresh its hash, bill and implementation lines.

Every catalog image includes `width`, `height` and `visionTokens`. The study board estimate is `ceil(ceil(width / 32) * ceil(height / 32) * 1.2)`. SVG dimensions use pixels or the rounded-up viewBox. A 1920 by 1080 frame costs 2,448 under this rule and a 768 by 432 proxy costs 404. Actual model billing varies. Text counts use `o200k_base` after newline normalization.

## Rebuild the catalog

Search needs only Node. For a maintainer rebuild, place Taste or projectPicasso beside Design. Install Pillow and tiktoken with `python3 -m pip install Pillow tiktoken` or `py -3 -m pip install Pillow tiktoken`. The first run may download encoding data. The checked-in icon tags work without a scratch directory.

```bash
node scripts/write-looks.mjs
node scripts/parse-phosphor.mjs
node scripts/write-cards.mjs
node scripts/build-catalog.mjs
node scripts/design.mjs verify
```

Run those after adding, renaming, or removing files. Video, LUT, and SFX cards come from `catalog/media-looks.json`.

## CDN

Public library: https://picasso-design.nic-58f.workers.dev

Users do not deploy. Maintainers follow [DEPLOY.md](DEPLOY.md). The Worker serves catalog search and files under 25 MiB. Larger packs stay in this local library. The Polaroid 4K master is over GitHub's 100 MB file cap, so that one file stays on the maintainer machine.

```bash
node scripts/design.mjs cdn
```

For maintainers, `node scripts/stage-cdn.mjs --plan` lists the eligible collections and byte count without writing files. `--preview` builds only catalogs and compatibility data under scratch for a Wrangler dry run. Release staging reads platform JSON from the sibling Taste checkout or the installed skill. Legacy spec URLs are generated from that source. Scratch projects, skill instructions and the reject collection stay out of the release.

<p align="right">
  <img src="https://github.com/Picassoify/.github/blob/main/ip.png?raw=true" alt="Picassoify Mark" width="36" />
</p>
