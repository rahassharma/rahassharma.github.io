import type { EntryKind } from './entryPages';
import type { EntryModelSettings } from './siteData';
import { getPublicHttpsUrl } from './projectPages';

/**
 * Resolves a Honor or Publication's dedicated-page `EntryModelSettings` into an
 * actual viewer source — mirrors the reference design's getRecordModel():
 *  - 'illustration' (honors only) points at the shared built-in honor-seal GLB.
 *  - 'upload' uses a previously-read data: URL (see utils/modelUpload.ts).
 *  - 'url' accepts only a public HTTPS link (same validator as everywhere else).
 * Returns {} when nothing resolves, so callers can treat "no model" uniformly.
 */
export function getEntryModel(
  kind: EntryKind,
  settings?: EntryModelSettings,
): { src?: string; caption?: string } {
  if (!settings || settings.mode === 'none') return {};
  if (settings.mode === 'illustration' && kind === 'honors') {
    return { src: `${import.meta.env.BASE_URL}models/honor-seal.glb`, caption: settings.caption };
  }
  if (settings.mode === 'upload' && settings.upload?.dataUrl?.startsWith('data:model/gltf-binary;base64,')) {
    return { src: settings.upload.dataUrl, caption: settings.caption };
  }
  if (settings.mode === 'url') {
    const src = getPublicHttpsUrl(settings.url);
    return src ? { src, caption: settings.caption } : {};
  }
  return {};
}
