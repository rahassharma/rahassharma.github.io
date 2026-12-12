// Optional: shrink the generated GLBs with EXT_meshopt_compression + 14-bit position
// quantization + dedup. Run after `node scripts/generate-project-models.mjs`:
//     node scripts/compress-models.mjs
// Expects @gltf-transform/core, @gltf-transform/extensions, @gltf-transform/functions
// and meshoptimizer as devDependencies.
import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { dedup, prune, weld, resample, quantize, meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import { readdir, stat } from 'node:fs/promises';
import { URL } from 'node:url';

await MeshoptEncoder.ready;
await MeshoptDecoder.ready;

const dir = new URL('../public/models/', import.meta.url);
const names = (await readdir(dir)).filter((f) => f.endsWith('.glb'));

const io = new NodeIO()
  .registerExtensions(KHRONOS_EXTENSIONS)
  .registerExtensions([EXTMeshoptCompression])
  .registerDependencies({
    'meshopt.decoder': MeshoptDecoder,
    'meshopt.encoder': MeshoptEncoder,
  });

for (const name of names) {
  const path = new URL(name, dir);
  const before = (await stat(path)).size;
  const doc = await io.read(path.pathname);
  await doc.transform(
    dedup(),
    prune(),
    weld({ tolerance: 0.001 }),
    resample(),
    quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 }),
    meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
  );
  await io.write(path.pathname, doc);
  const after = (await stat(path)).size;
  console.log(`${name}: ${Math.round(before / 1024)} KB -> ${Math.round(after / 1024)} KB`);
}
