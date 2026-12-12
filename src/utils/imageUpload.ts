/** Utilities for the admin's image controls:
 *  - parsePosition: convert a CSS background-position-like string into {x, y} %.
 *  - readAndCompressImage: read a user-picked image, downscale, re-encode as
 *    WebP (falling back to JPEG) under a ~900 KB data-URL budget. */

export function parsePosition(value: string | undefined): { x: number; y: number } {
  if (!value || typeof value !== 'string') return { x: 50, y: 50 };
  const match = value.trim().match(/(-?\d+(?:\.\d+)?)\s*%\s+(-?\d+(?:\.\d+)?)\s*%/);
  if (!match) return { x: 50, y: 50 };
  const x = clamp(Number.parseFloat(match[1]), 0, 100);
  const y = clamp(Number.parseFloat(match[2]), 0, 100);
  return {
    x: Number.isFinite(x) ? x : 50,
    y: Number.isFinite(y) ? y : 50,
  };
}

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

const MAX_INPUT_BYTES = 20 * 1024 * 1024; // 20 MB source
const MAX_OUTPUT_BYTES = 900 * 1024;      // keep the base64 payload under ~1.2 MB
const MAX_DIMENSION = 1600;               // longest side cap
const SUPPORTED = /^image\/(png|jpe?g|webp|gif|bmp|avif|heic|heif)$/i;

export async function readAndCompressImage(file: File): Promise<string> {
  if (!file) throw new Error('No image was selected.');
  if (file.size === 0) throw new Error('The image file is empty.');
  if (file.size > MAX_INPUT_BYTES) throw new Error('The image is larger than 20 MB — pick a smaller one.');
  if (file.type && !SUPPORTED.test(file.type)) {
    throw new Error('Unsupported image type. Use PNG, JPEG, WebP or GIF.');
  }

  const bitmap = await decodeImage(file);
  const [w, h] = fitWithin(bitmap.width, bitmap.height, MAX_DIMENSION);

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser blocked canvas access — try a different browser.');
  ctx.drawImage(bitmap, 0, 0, w, h);
  if ('close' in bitmap && typeof (bitmap as ImageBitmap).close === 'function') (bitmap as ImageBitmap).close();

  // Try WebP first at decreasing qualities; fall back to JPEG; finally PNG.
  const tryEncodings: Array<{ type: string; qualities: number[] }> = [
    { type: 'image/webp', qualities: [0.85, 0.75, 0.65, 0.55, 0.45] },
    { type: 'image/jpeg', qualities: [0.85, 0.75, 0.65, 0.55, 0.45] },
    { type: 'image/png',  qualities: [1] },
  ];

  for (const { type, qualities } of tryEncodings) {
    for (const q of qualities) {
      const dataUrl = canvas.toDataURL(type, q);
      if (!dataUrl.startsWith('data:' + type)) break; // encoder not supported, try next type
      if (dataUrlBytes(dataUrl) <= MAX_OUTPUT_BYTES) return dataUrl;
    }
  }

  throw new Error('The image stayed too large after compression. Pick a smaller or less detailed photo.');
}

async function decodeImage(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file);
    } catch {
      /* fall through to HTMLImageElement */
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('The image could not be decoded.'));
    img.src = src;
  });
}

function fitWithin(w: number, h: number, max: number): [number, number] {
  if (w <= max && h <= max) return [w, h];
  const scale = Math.min(max / w, max / h);
  return [Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(h * scale))];
}

function dataUrlBytes(dataUrl: string): number {
  const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
  // 4 base64 chars encode 3 bytes; subtract padding.
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.floor((base64.length * 3) / 4) - padding;
}
