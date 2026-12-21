# videoInspiration

Reference films for picassoVideo. Agents read the derived sheets and notes, not the raw MP4s.

Approved refs live in `refs/<id>/`. New ingest from picassoVideo writes derived sheets to Video scratch and leaves this library untouched. Promote a ref here only after review.

```bash
node ../picassoVideo/src/cli.mjs ingest
```

Each approved ref contains:

- `sheet.jpg` contact sheet
- `frames/` one frame per second
- `notes.md` what to steal and reject
- `meta.json` duration, size, source

`discouragement/` holds reject copies. Do not treat those files as positive references.

Match-cut refs teach locked subjects and archive stills. Launch refs teach short type and real product UI.
