import type { ModelUpload } from '../data/projectPages';

const MAX_BYTES = 1024 * 1024; // 1 MB, matches the editor label
const GLB_MIME = 'model/gltf-binary';

/** Read a user-picked .glb file into a ModelUpload (name + data URL) suitable for
 *  storing in ProjectModelSettings.upload. Validates extension, size, and the
 *  binary glTF magic number so a wrong file type is rejected before it's saved. */
export async function readGlbFile(file: File): Promise<ModelUpload> {
  if (!file) throw new Error('No file was selected.');
  const name = file.name || 'model.glb';
  if (!/\.glb$/i.test(name)) {
    throw new Error('The file must be a .glb (binary glTF) model.');
  }
  if (file.size === 0) throw new Error('The model file is empty.');
  if (file.size > MAX_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(2);
    throw new Error(`The model is ${mb} MB. The limit is 1 MB — try compressing it with meshopt or Draco.`);
  }

  // Read the first 4 bytes as a magic-number sanity check.
  const header = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  const magic = String.fromCharCode(...header);
  if (magic !== 'glTF') {
    throw new Error('The file does not look like a binary glTF (missing "glTF" magic header).');
  }

  // Read the whole file as a base64 data URL.
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error ?? new Error('Could not read the model file.'));
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Unexpected reader result type.'));
        return;
      }
      // Some browsers emit "data:application/octet-stream;base64,…" for .glb — rewrite
      // the mime so getModelSource's `data:model/gltf-binary;base64,` guard accepts it.
      if (result.startsWith('data:' + GLB_MIME + ';base64,')) {
        resolve(result);
      } else {
        const marker = ';base64,';
        const i = result.indexOf(marker);
        if (i < 0) {
          reject(new Error('The model could not be encoded as base64.'));
          return;
        }
        resolve('data:' + GLB_MIME + marker + result.slice(i + marker.length));
      }
    };
    reader.readAsDataURL(file);
  });

  return { name, dataUrl };
}
