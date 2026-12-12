import type { ModelUpload } from '../data/projectPages';

const MAX_UPLOAD_BYTES = 1024 * 1024;

export async function readGlbFile(file: File): Promise<ModelUpload> {
  if (!file.name.toLowerCase().endsWith('.glb')) throw new Error('Choose a binary glTF (.glb) file.');
  if (file.size > MAX_UPLOAD_BYTES) throw new Error('This file is over 1 MB. Use a public HTTPS model link for larger files.');
  if (file.size < 20) throw new Error('This file is not a valid GLB model.');

  const buffer = await file.arrayBuffer();
  const view = new DataView(buffer);
  if (view.getUint32(0, true) !== 0x46546c67 || view.getUint32(4, true) !== 2 || view.getUint32(8, true) !== file.size) {
    throw new Error('Export the model as a self-contained glTF 2.0 binary (.glb) and try again.');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('The model file could not be read.'));
    reader.readAsDataURL(new Blob([buffer], { type: 'model/gltf-binary' }));
  });

  return { name: file.name, dataUrl };
}