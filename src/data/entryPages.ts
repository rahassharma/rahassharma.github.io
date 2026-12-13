import type { DetailPage, DetailPageLink, DetailPageSection, LevelEntry } from './siteData';
import { getPublicHttpsUrl } from './projectPages';

/** The two list sections that can carry an optional dedicated detail page. */
export type EntryKind = 'honors' | 'publications';

export const ENTRY_KIND_LABEL: Record<EntryKind, string> = {
  honors: 'Honor',
  publications: 'Publication',
};

export const ENTRY_KIND_BACK_HREF: Record<EntryKind, string> = {
  honors: '#honors',
  publications: '#publications',
};

export const ENTRY_KIND_BACK_LABEL: Record<EntryKind, string> = {
  honors: 'All honors',
  publications: 'All publications',
};

export function entryHref(kind: EntryKind, id: string) {
  return `#/${kind}/${encodeURIComponent(id)}`;
}

export function entryRouteFromHash(hash: string): { kind: EntryKind; id: string } | null {
  const match = /^#\/(honors|publications)\/(.+)$/.exec(hash);
  if (!match) return null;
  const kind = match[1] as EntryKind;
  try {
    return { kind, id: decodeURIComponent(match[2].replace(/\/$/, '')) };
  } catch {
    return { kind, id: '' };
  }
}

/** True when a page has enough real content to be worth a dedicated page on
 *  its own — used only to pick a sensible default for data saved before the
 *  "Enable dedicated full page" checkbox existed (see {@link getDetailPage}). */
function hasLegacyContent(page?: DetailPage): boolean {
  if (!page) return false;
  const hasSection = (page.sections || []).some((s) => s.heading.trim() || s.body.trim());
  const hasLink = (page.links || []).some((l) => l.label.trim() && l.url.trim());
  const hasRelated = (page.relatedProjectIds || []).length > 0;
  return hasSection || hasLink || hasRelated;
}

/**
 * Normalizes a possibly-partial/legacy stored DetailPage into a complete one —
 * every array present, `model` present, and `enabled` resolved. This is the
 * single place that guards against a page saved by an older editor version (or
 * a malformed cloud-sync payload that strips empty arrays before persisting)
 * being missing keys entirely, so `.length`/`.map` elsewhere never throws.
 *
 * Back-compat: a stored page with no `enabled` flag yet (saved before this
 * checkbox existed) defaults to enabled exactly when it already had real
 * content, so existing honors/publications that already show "View full page"
 * keep doing so without any manual migration.
 */
export function getDetailPage(page?: DetailPage): DetailPage {
  return {
    enabled: page?.enabled ?? hasLegacyContent(page),
    sections: page?.sections ?? [],
    links: page?.links ?? [],
    relatedProjectIds: page?.relatedProjectIds ?? [],
    model: page?.model ?? { mode: 'none' },
    certificate: page?.certificate,
    levels: page?.levels ?? [],
  };
}

export function emptyDetailPage(): DetailPage {
  return {
    enabled: false,
    sections: [],
    links: [],
    relatedProjectIds: [],
    model: { mode: 'none' },
    levels: [],
  };
}

function randomId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function newDetailPageSection(): DetailPageSection {
  return { id: randomId('section'), heading: '', body: '' };
}

export function newDetailPageLink(): DetailPageLink {
  return { id: randomId('link'), label: '', url: '' };
}

export function newLevelEntry(): LevelEntry {
  return { id: randomId('level'), label: '' };
}

/**
 * A "document / official link" on a honor or publication's detail page may be
 * a public HTTPS URL, or one of the site's own section anchors — the same
 * validated set a project's recognition links accept (see getRecognitionLink
 * in projectPages.ts). Anything else is rejected rather than linked blindly.
 */
export function getEntryResourceUrl(value?: string): string | undefined {
  const url = value?.trim();
  if (url === '#publications' || url === '#honors' || url === '#projects') return url;
  return getPublicHttpsUrl(url);
}
