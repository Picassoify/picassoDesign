---
name: picasso-design
description: >-
  Find and retrieve shared Picasso design assets from picassoDesign.
  Use when an agent needs UI references, snippets, fonts, icons, textures,
  design knowledge, or platform size specs, or when the user mentions
  picassoDesign, design library, inspiration, or asset lookup.
  UI and SVG search returns sources. Read those files and reuse the mechanism.
---

# Picasso Design

First install is [projectPicasso](https://github.com/Picassoify/projectPicasso): `npx picassoify setup`. This file is the layer guide once `picassoDesign` is on disk. `npx picassoify search` uses the CDN when it is not.

Use this skill to find resources. Use picassoTaste to decide how a page should look and how to build it.

## Resolve

```bash
node scripts/design.mjs doctor
node scripts/design.mjs root
```

If that fails, set `PICASSO_DESIGN` to the `picassoDesign` folder.

## Search, then open a few files

```bash
node scripts/design.mjs index
node scripts/design.mjs search "saas hero" --kind inspiration --limit 6
node scripts/design.mjs search "toggle" --kind ui --limit 6
node scripts/design.mjs search "whoosh" --kind sfx --limit 6
node scripts/design.mjs search "interface footer hover" --kind knowledge --limit 4
node scripts/design.mjs search "copy AI vocabulary" --kind knowledge --limit 4
node scripts/design.mjs font manrope
node scripts/design.mjs spec play
```

Open 2 or 3 results from `open` or `url`. Read `look` first. For UI and SVG, read every path in `sources`. `look` is not enough. Run `node scripts/design.mjs reuse <id>` when you need excerpts. You choose the search queries from the brief you wrote. If `count` is 0, say so and search a neighboring kind. Do not invent a reference. Do not read the entire catalog into context.

## Retrieve

```bash
node scripts/design.mjs get inspiration/ui/food/farmish/farmish.webp
```

Copy files into the project scratch or app folder. Do not edit the library.

## Read next

- Library map: `README.md`
- Knowledge notes: `knowledge/README.md`
- Copy rules: `knowledge/copy.md`
- Platform sizes: `specs/README.md`
