# Match cut

Tooling lives in picassoVideo. Run these from the picassoVideo folder:

```bash
node src/cli.mjs board --images scratch/archive --out scratch/board
node src/cli.mjs matchcut --plan scratch/edit.json --preview --out scratch/renders/matchcut.mp4
node src/cli.mjs archive search "rose window cathedral"
```

The references lock one subject to the center and cut. Inspect the boards, author a plan, then preview before export.
