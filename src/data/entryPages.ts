import type { DetailPage, DetailPageLink, DetailPageSection } from './siteData';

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

/** True when a detail page has enough real content to be worth a dedicated page. */
export function hasDetailPage(page?: DetailPage): page is DetailPage {
  if (!page) return false;
  const hasSection = (page.sections || []).some((s) => s.heading.trim() || s.body.trim());
  const hasLink = (page.links || []).some((l) => l.label.trim() && l.url.trim());
  const hasRelated = (page.relatedProjectIds || []).length > 0;
  return hasSection || hasLink || hasRelated || !!page.subtitle?.trim() || !!page.heroImage?.trim();
}

export function emptyDetailPage(): DetailPage {
  return { subtitle: '', heroImage: '', heroImageAlt: '', sections: [], links: [], relatedProjectIds: [] };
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
