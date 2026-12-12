# Integration summary — ASTRA interactive HTML viewer + optional 3D on Honors and Publications

Everything in this project is already stitched together. No manual edits needed.

## TL;DR

- **Admin panel** has a new **"Interactive viewer (open-case, explode, labels)"**
  option in the project page editor's "Model source" dropdown. It only shows for
  projects that have a bespoke HTML viewer (ASTRA currently). Picking it saves
  `mode: 'interactive'` and the project page loads `/models/astra.html`.
- **Project pages** (ASTRA): the project page now serves the full interactive
  HTML viewer (Open-case, Explode, labels, swatches) via
  `public/models/astra.html`.
- **Honors**: each `HonorItem` can optionally carry `modelUrl`,
  `modelCaption`, `modelPoster`. If set, the honor row shows a
  "View 3D model" button that expands the same `ProjectModelViewer`.
  Setting `modelUrl` to `/models/astra.html` makes the honor row embed the
  interactive viewer. GLB URLs still work too.
- **Publications**: `Publication` now carries the same three optional fields.
  Each publication card shows a "View 3D model" button next to BibTeX when
  `modelUrl` is set, and expands to the same viewer.

Because `ProjectModelViewer` auto-detects `.html` sources and routes them
through an iframe, a single URL field works for both GLB and the full
interactive viewer on all three places.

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
- `src/components/PublicationsSection.tsx` — added the same expandable
  "View 3D model" affordance as `HonorsSection`: shown only when the
  publication has `modelUrl`, opens/closes per-card, and mounts
  `<ProjectModelViewer>` lazily. BibTeX button is untouched.
- `src/data/siteData.ts` — added three optional fields on `Publication`
  (`modelUrl`, `modelCaption`, `modelPoster`). Mirrors what `HonorItem`
  already carried.
- `src/data/projectPages.ts` — added `mode: 'interactive'` to
  `ProjectModelSettings`, exported `hasInteractiveViewer(projectId)`, made
  ASTRA's starter page default to `mode: 'interactive'`, and `getModelSource`
  returns `/models/{id}.html` when the mode is `'interactive'` and the project
  has one. All the other modes are unchanged.
- `src/components/ProjectPageEditor.tsx` — the admin dropdown now lists
  "Interactive viewer (open-case, explode, labels)" as an option for projects
  that have one, with a one-line helper under the dropdown when selected.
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

## Adding a 3D model to a specific honor or publication

Open `src/data/siteData.ts` and set the three optional fields on the
`HonorItem` / `Publication` you want to attach a model to.

```ts
// A publication showing the interactive ASTRA viewer
{
  id: 'astra-indicon',
  // …title, venue, etc.
  modelUrl: '/models/astra.html',
  modelCaption: 'Instrument described in this paper',
  modelPoster: '/images/astra-poster.jpg', // optional
}

// A publication showing a static GLB
{
  id: 'some-other-paper',
  modelUrl: '/models/aarogya-kavach.glb',
  modelCaption: 'Reconstruction of the wearable prototype',
}

// Or an external URL
{
  modelUrl: 'https://example.com/path/to/model.glb',
}
```

Same three fields work on `HonorItem`. The "View 3D model" button only
appears when `modelUrl` is set, so the field stays truly optional.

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
