# Interface production

Taste owns the full checklist in `picassoTaste/skills/picasso-taste/references/interface-production.md`. This note is the Design-side reminder an agent can search for when a page looks finished and still fails in the browser.

## Page

- The page ends at the footer. Empty scroll under the footer is leftover space.
- Measure a full-page canvas from the footer bottom. A canvas sized from document scroll height grows the page.
- Adjacent sections that should meet need an opaque join. Transparent padding shows the layer behind as a line.
- A subpage centers its block under the header, then the footer follows.

## Header and menu

- A fixed header stays visible while scrolling and while a mobile menu locks scroll.
- Pad the page by the header height.
- The open menu keeps the header, locks scroll, and keeps focus inside.

## Hover and layers

- Hit-test the visible rectangle when 3D or overflow makes element hover miss.
- Keep a hover label reachable, and hide it on scroll and on leave.
- Pointer-following marks stay under cards, buttons, and FAQ items.

## Color and surfaces

- If media drives the palette, remap leftover source hues in the art, including fringe pixels.
- Type on lined paper follows measured line pitch and scales with the paper.
- Desktop and mobile share the film's end state unless the brief splits them.

Search `knowledge` for `interface`, `footer`, `sticky`, `hover`, or `palette` and open this note plus `color.md` and `space.md`.
