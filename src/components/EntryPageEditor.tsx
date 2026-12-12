import type { ReactNode } from 'react';
import { ArrowUpRight, Plus, Trash2 } from 'lucide-react';
import type { DetailPage, Project } from '../data/siteData';
import {
  emptyDetailPage,
  entryHref,
  getEntryResourceUrl,
  hasDetailPage,
  newDetailPageLink,
  newDetailPageSection,
} from '../data/entryPages';
import type { EntryKind } from '../data/entryPages';

const inputCls =
  'w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none';
const labelCls = 'block font-mono-meta text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]';

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

/**
 * Admin editor for a Honor or Publication's optional dedicated detail page —
 * the same underlying content model as the project page editor, trimmed down
 * to what a honor/publication actually needs: an optional hero image, a
 * subtitle, free-form sections, a validated "Documents & official links"
 * list (HTTPS, or #publications / #honors / #projects section anchors —
 * same mechanism as a project's own recognition links), and related projects.
 */
export function EntryPageEditor({
  kind,
  entryId,
  entryLabel,
  page,
  projects,
  onChange,
}: {
  kind: EntryKind;
  entryId: string;
  entryLabel: string;
  page?: DetailPage;
  projects: Project[];
  onChange: (page: DetailPage | undefined) => void;
}) {
  const active = hasDetailPage(page);
  // Defensive: a page saved by an older version of this editor (or a malformed
  // cloud-sync payload) may be missing sections/links/relatedProjectIds
  // entirely. Always normalize to real arrays so .length/.map never throws.
  const value: DetailPage = {
    ...emptyDetailPage(),
    ...page,
    sections: page?.sections ?? [],
    links: page?.links ?? [],
    relatedProjectIds: page?.relatedProjectIds ?? [],
  };

  const patch = (partial: Partial<DetailPage>) => onChange({ ...value, ...partial });
  const relatedIds = value.relatedProjectIds;
  const toggleRelated = (id: string) =>
    patch({ relatedProjectIds: relatedIds.includes(id) ? relatedIds.filter((x) => x !== id) : [...relatedIds, id] });

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className={labelCls}>Full page (optional)</p>
          <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-muted)]">
            Gives this {entryLabel.toLowerCase()} its own dedicated page — same design as a project page —
            for when the list row isn't enough room to explain it properly.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {active && (
            <a
              href={entryHref(kind, entryId)}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-2.5 py-1 text-[11px] font-medium text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              Preview <ArrowUpRight className="h-3 w-3" />
            </a>
          )}
          {page ? (
            <button
              type="button"
              onClick={() => onChange(undefined)}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-muted)] hover:border-red-300 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="h-3 w-3" /> Remove page
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onChange(emptyDetailPage())}
              className="inline-flex items-center gap-1 rounded-full bg-[var(--text)] px-2.5 py-1 text-[11px] font-medium text-[var(--bg)] hover:opacity-90 cursor-pointer"
            >
              <Plus className="h-3 w-3" /> Add full page
            </button>
          )}
        </div>
      </div>

      {page && (
        <div className="mt-4 space-y-3.5 border-t border-[var(--border)] pt-3.5">
          <Field label="Subtitle (optional — shown under the title in the hero)">
            <input
              value={value.subtitle ?? ''}
              onChange={(e) => patch({ subtitle: e.target.value })}
              className={inputCls}
              placeholder="A one-line summary for the page hero"
            />
          </Field>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Hero image URL (optional)">
              <input
                value={value.heroImage ?? ''}
                onChange={(e) => patch({ heroImage: e.target.value })}
                className={inputCls}
                placeholder="/images/… or https://…"
              />
            </Field>
            <Field label="Hero image alt text">
              <input
                value={value.heroImageAlt ?? ''}
                onChange={(e) => patch({ heroImageAlt: e.target.value })}
                className={inputCls}
                placeholder="Describe the image"
              />
            </Field>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <p className={labelCls}>Sections ({value.sections.length})</p>
              <button
                type="button"
                onClick={() => patch({ sections: [...value.sections, newDetailPageSection()] })}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-2.5 py-1 text-[11px] font-medium cursor-pointer hover:border-[var(--accent)]"
              >
                <Plus className="h-3 w-3" /> Add section
              </button>
            </div>
            <div className="mt-2.5 space-y-2.5">
              {value.sections.map((section, i) => (
                <div key={section.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-meta text-[10px] text-[var(--accent)]">
                      SECTION {String(i + 1).padStart(2, '0')}
                    </span>
                    <button
                      type="button"
                      onClick={() => patch({ sections: value.sections.filter((_, x) => x !== i) })}
                      className="text-[var(--text-muted)] hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <input
                    value={section.heading}
                    onChange={(e) => {
                      const next = [...value.sections];
                      next[i] = { ...next[i], heading: e.target.value };
                      patch({ sections: next });
                    }}
                    className={`${inputCls} mt-2`}
                    placeholder="Section heading, e.g. Why this matters"
                  />
                  <textarea
                    rows={4}
                    value={section.body}
                    onChange={(e) => {
                      const next = [...value.sections];
                      next[i] = { ...next[i], body: e.target.value };
                      patch({ sections: next });
                    }}
                    className={`${inputCls} mt-2 resize-none`}
                    placeholder="Section body text"
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <p className={labelCls}>Documents &amp; official links ({value.links.length})</p>
              <button
                type="button"
                onClick={() => patch({ links: [...value.links, newDetailPageLink()] })}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-2.5 py-1 text-[11px] font-medium cursor-pointer hover:border-[var(--accent)]"
              >
                <Plus className="h-3 w-3" /> Add document link
              </button>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-muted)]">
              Optional HTTPS links to a paper, poster, certificate, or official record. Internal #publications, #honors, and #projects links also work.
            </p>
            <div className="mt-2.5 space-y-2.5">
              {value.links.map((link, i) => (
                <div key={link.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-meta text-[10px] text-[var(--accent)]">
                      LINK {String(i + 1).padStart(2, '0')}
                    </span>
                    <button
                      type="button"
                      onClick={() => patch({ links: value.links.filter((_, x) => x !== i) })}
                      className="text-[var(--text-muted)] hover:text-red-600 cursor-pointer"
                      aria-label="Remove link"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <input
                    value={link.label}
                    onChange={(e) => {
                      const next = [...value.links];
                      next[i] = { ...next[i], label: e.target.value };
                      patch({ links: next });
                    }}
                    className={`${inputCls} mt-2`}
                    placeholder="Resource label, e.g. Paper PDF, certificate, or official record"
                  />
                  <input
                    value={link.url}
                    onChange={(e) => {
                      const next = [...value.links];
                      next[i] = { ...next[i], url: e.target.value };
                      patch({ links: next });
                    }}
                    className={`${inputCls} mt-2`}
                    placeholder="https://… or #publications"
                  />
                  {link.url.trim() && !getEntryResourceUrl(link.url) && (
                    <p className="mt-1.5 text-[11px] text-red-600">
                      Use a valid HTTPS URL, or #publications / #honors / #projects.
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {projects.length > 0 && (
            <div>
              <p className={labelCls}>Related projects ({relatedIds.length})</p>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-muted)]">
                Link this {entryLabel.toLowerCase()} to project pages where relevant — shown as a "Connected projects" list at the bottom of the page.
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {projects.map((project) => {
                  const checked = relatedIds.includes(project.id);
                  return (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => toggleRelated(project.id)}
                      aria-pressed={checked}
                      className={`rounded-full border px-3 py-1.5 text-[11px] font-medium cursor-pointer transition-colors ${
                        checked
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                      }`}
                    >
                      {project.title}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
