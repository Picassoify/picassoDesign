# Fonts

Pinned OFL families for Picasso. Load these files directly in headless capture and product UI.

| Family | Folder | Role |
|---|---|---|
| Manrope | `manrope/` | Default UI sans, variable weight |
| Libre Franklin | `librefranklin/` | Product UI and labels |
| Newsreader | `newsreader/` | Editorial reading and headlines |
| DM Serif Display | `dmserifdisplay/` | Display headlines |
| Space Grotesk | `spacegrotesk/` | Sharper tech grotesque |
| Barlow Condensed | `barlowcondensed/` | Tight labels and condensed UI |
| IBM Plex Mono | `ibmplexmono/` | Code and technical labels |

Each family folder includes `OFL.txt`.

```bash
node scripts/design.mjs font
node scripts/design.mjs font newsreader
```

If a required font file is missing, stop and fix the path. Do not fall back to Arial.
