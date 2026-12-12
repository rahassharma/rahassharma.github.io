# Integration summary — ASTRA interactive HTML viewer

Everything in this project is already stitched together. No manual edits needed.

## What changed in your repo

### New files
- `public/models/astra.html` — the self-contained interactive viewer page
  (Open-case button, Explode view, swatches, auto-rotate, animated camera glide,
  10 HTML label callouts).
- `public/models/astra-scene.js` — ES module with embedded STLs; exports
  `buildAstraScene({ THREE, STLLoader })` and `LABELS`. Imported by `astra.html`.
- `public/models/astra.glb` — pre-generated + meshopt-compressed GLB (≈ 400 KB)
  for fallback or standalone download.
- `public/models/aarogya-kavach.glb`, `public/models/soilsense.glb` —
  regenerated from source (byte-for-byte equivalent logic, unchanged content).
- `scripts/astra-model.mjs` — procedural ASTRA builder shared between the GLB
  generator and the HTML viewer. Embeds the STLs as base64 constants.
- `scripts/compress-models.mjs` — optional post-pass that shrinks the GLBs
  with EXT_meshopt_compression + 14-bit quantization + dedup/prune.
- `CHANGES.md` — this file.

### Edited files
- `src/components/ProjectModelViewer.tsx` — added an `HtmlModelViewer` branch.
  When `src` ends in `.html` / `.htm` the component renders the viewer in a
  sandboxed `<iframe allow="fullscreen">`; everything else still goes through
  the existing `<model-viewer>` path with no behaviour change.
- `src/data/projectPages.ts` — in `getModelSource`, when a project is in
  illustration mode the file served is now `astra.html` for ASTRA and
  `{id}.glb` for the others. Two-line change, nothing else touched.
- `scripts/generate-project-models.mjs` — the `astra()` function now
  delegates to `buildAstraModel` from `scripts/astra-model.mjs`. Kavach
  and SoilSense functions are unchanged.
- `package.json` — added two npm scripts (`generate:models`,
  `compress:models`) and four devDependencies for the compressor
  (`@gltf-transform/core`, `@gltf-transform/extensions`,
  `@gltf-transform/functions`, `meshoptimizer`).

## Install

```
npm install        # picks up the new devDependencies
npm run dev        # ASTRA page now serves the interactive HTML viewer
```

That's it. Nothing else to copy, no patches to apply, no project-pages data
to edit — the ASTRA project card already resolves to `illustration` mode and
`getModelSource` now sends it to `astra.html`.

## Verified

- `node scripts/generate-project-models.mjs` ran end-to-end and emitted
  `astra.glb` (2.3 MB raw) + `aarogya-kavach.glb` + `soilsense.glb`.
- `node scripts/compress-models.mjs` compressed them to 400 / 77 / 56 KB.
- Smoke-tested `astra-scene.js` under Node: 10 labels resolve, 3 animation
  clips produced, 4 named groups attached to the model root.

## Where to tweak things

- Lid-open travel, explode distances: top of the `<script type="module">`
  block in `public/models/astra.html` — the `LID_OPEN_Y`, `LID_EXPLODE_Y`,
  `BASE_EXPLODE_Y`, `INT_EXPLODE_Y` constants.
- Finish palette: the `FINISHES` object in the same script.
- Label text or extra labels: `LABELS` array at the top of
  `public/models/astra-scene.js`.
- To switch ASTRA back to the GLB renderer temporarily, change
  `astra.html` → `astra.glb` in `getModelSource`.
