import { cloneElement, useId, type ReactElement } from 'react';
import { ArrowUpRight, ChevronDown, Plus, Trash2 } from 'lucide-react';
import type { DetailPage, Project } from '../data/siteData';
import {
  entryHref,
  getDetailPage,
  getEntryResourceUrl,
  newDetailPageLink,
  newDetailPageSection,
  newLevelEntry,
} from '../data/entryPages';
import type { EntryKind } from '../data/entryPages';
import { CertificateEditor } from './CertificateEditor';
import { EntryModelEditor } from './EntryModelEditor';

const inputCls =
  'min-w-0 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none';
const addCls =
  'inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full border border-[var(--border-strong)] px-3 py-1 text-xs hover:border-[var(--accent)]';

function Field({ label, children }: { label: string; children: ReactElement<{ id?: string }> }) {
  const id = useId();
  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={id} className="block text-xs font-medium text-[var(--text-secondary)]">{label}</label>
      {cloneElement(children, { id })}
    </div>
  );
}

/**
 * Admin editor for a Honor or Publication's optional dedicated detail page —
 * ported from the reference design's RecordPageEditor so the mechanism (an
 * "Optional full page settings" panel with an enable checkbox, a 3D exhibit
 * picker, free-form detail sections, related projects, and validated
 * documents/official links) matches 1:1.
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
  onChange: (page: DetailPage) => void;
}) {
  const enabledId = useId();
  const label = entryLabel.toLowerCase();
  // Defensive: a page saved by an older editor version (or a malformed
  // cloud-sync payload) may be missing keys entirely. getDetailPage always
  // returns real arrays so .length/.map never throws.
  const value = getDetailPage(page);
  const patch = (partial: Partial<DetailPage>) => onChange({ ...value, ...partial });

  function updateSection(id: string, field: 'heading' | 'body', text: string) {
    patch({ sections: value.sections.map((s) => (s.id === id ? { ...s, [field]: text } : s)) });
  }

  function updateLink(id: string, field: 'label' | 'url', text: string) {
    patch({ links: value.links.map((l) => (l.id === id ? { ...l, [field]: text } : l)) });
  }

  function updateLevelLabel(id: string, text: string) {
    patch({ levels: value.levels.map((l) => (l.id === id ? { ...l, label: text } : l)) });
  }

  function updateLevelCertificate(id: string, certificate: DetailPage['certificate']) {
    patch({ levels: value.levels.map((l) => (l.id === id ? { ...l, certificate } : l)) });
  }

  return (
    <details className="group/entry-settings rounded-xl border border-[var(--border)] bg-[var(--surface)]">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-medium [&::-webkit-details-marker]:hidden">
        <span>Optional full page settings</span>
        <ChevronDown size={17} className="text-[var(--text-muted)] transition-transform group-open/entry-settings:rotate-180" aria-hidden="true" />
      </summary>
      <div className="space-y-6 border-t border-[var(--border)] p-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <input
              id={enabledId}
              type="checkbox"
              checked={value.enabled}
              onChange={(e) => patch({ enabled: e.target.checked })}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            <label htmlFor={enabledId} className="text-sm font-medium">Enable dedicated full page</label>
          </div>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            The existing {label} summary remains on the home page. Turn this off to remove its full-page link and route.
          </p>
          {value.enabled && (
            <a
              href={entryHref(kind, entryId)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline"
            >
              Preview {label} page <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          )}
        </div>

        <fieldset className="space-y-3 border-t border-[var(--border)] pt-3">
          <legend className="pr-2 text-sm font-semibold">Certificate</legend>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Upload the award letter, participation certificate, or other proof document for this {label}. Shown as a "View certificate" link on the home page row and the full page.
          </p>
          <CertificateEditor certificate={value.certificate} onChange={(certificate) => patch({ certificate })} />
        </fieldset>

        <fieldset className="space-y-3 border-t border-[var(--border)] pt-3">
          <legend className="pr-2 text-sm font-semibold">Levels</legend>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Optional. For a competition reached in stages (e.g. School → Zonal → State → National), add one entry per level
            reached, each with its own certificate. Every level's label also shows as its own badge on the home page row,
            alongside the main distinction badge above.
          </p>
          {value.levels.map((level, index) => (
            <div key={level.id} className="space-y-2 rounded-lg border border-[var(--border)] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium">Level {index + 1}</span>
                <button
                  type="button"
                  aria-label={`Remove level ${index + 1}`}
                  onClick={() => patch({ levels: value.levels.filter(({ id }) => id !== level.id) })}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text-secondary)] hover:text-red-600 cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <Field label="Level badge label">
                <input
                  className={inputCls}
                  placeholder="e.g. Zonal Level, State Level"
                  value={level.label}
                  onChange={(e) => updateLevelLabel(level.id, e.target.value)}
                />
              </Field>
              <CertificateEditor
                label="Level certificate (PDF)"
                certificate={level.certificate}
                onChange={(certificate) => updateLevelCertificate(level.id, certificate)}
              />
            </div>
          ))}
          <button type="button" className={addCls} onClick={() => patch({ levels: [...value.levels, newLevelEntry()] })}>
            <Plus size={14} aria-hidden="true" /> Add a level section
          </button>
        </fieldset>

        <EntryModelEditor kind={kind} model={value.model} onChange={(model) => patch({ model })} />

        <fieldset className="space-y-3 border-t border-[var(--border)] pt-3">
          <legend className="pr-2 text-sm font-semibold">Additional detail sections</legend>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Optional. Add methods, background, milestones, evidence, or other notes without changing the original summary.
          </p>
          {value.sections.map((section, index) => (
            <div key={section.id} className="space-y-2 rounded-lg border border-[var(--border)] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium">Section {index + 1}</span>
                <button
                  type="button"
                  aria-label={`Remove detail section ${index + 1}`}
                  onClick={() => patch({ sections: value.sections.filter(({ id }) => id !== section.id) })}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text-secondary)] hover:text-red-600 cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <Field label="Section title">
                <input className={inputCls} value={section.heading} onChange={(e) => updateSection(section.id, 'heading', e.target.value)} />
              </Field>
              <Field label="Section body">
                <textarea rows={4} className={inputCls} value={section.body} onChange={(e) => updateSection(section.id, 'body', e.target.value)} />
              </Field>
            </div>
          ))}
          <button type="button" className={addCls} onClick={() => patch({ sections: [...value.sections, newDetailPageSection()] })}>
            <Plus size={14} aria-hidden="true" /> Add detail section
          </button>
        </fieldset>

        <fieldset className="space-y-3 border-t border-[var(--border)] pt-3">
          <legend className="pr-2 text-sm font-semibold">Related projects</legend>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">Link this {label} to project pages where relevant.</p>
          {projects.length > 0 ? (
            <div className="grid gap-2 sm:grid-cols-2">
              {projects.map((project) => {
                const checkboxId = `related-${entryId}-${project.id}`;
                const checked = value.relatedProjectIds.includes(project.id);
                return (
                  <label key={project.id} htmlFor={checkboxId} className="flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-sm">
                    <input
                      id={checkboxId}
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        patch({
                          relatedProjectIds: checked
                            ? value.relatedProjectIds.filter((id) => id !== project.id)
                            : [...value.relatedProjectIds, project.id],
                        })
                      }
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                    <span>{project.title}</span>
                  </label>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-[var(--text-secondary)]">Add a project first to create a related-work link.</p>
          )}
        </fieldset>

        <fieldset className="space-y-3 border-t border-[var(--border)] pt-3">
          <legend className="pr-2 text-sm font-semibold">Documents &amp; official links</legend>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Optional HTTPS links to a paper, poster, certificate, or official record. Internal #publications, #honors, and #projects links also work.
          </p>
          {value.links.map((link, index) => (
            <div key={link.id} className="space-y-2 rounded-lg border border-[var(--border)] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium">Link {index + 1}</span>
                <button
                  type="button"
                  aria-label={`Remove resource ${index + 1}`}
                  onClick={() => patch({ links: value.links.filter(({ id }) => id !== link.id) })}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text-secondary)] hover:text-red-600 cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <Field label="Resource label">
                <input className={inputCls} placeholder="Paper PDF, certificate, or official record" value={link.label} onChange={(e) => updateLink(link.id, 'label', e.target.value)} />
              </Field>
              <Field label="Resource URL">
                <input className={inputCls} placeholder="https://… or #publications" value={link.url} onChange={(e) => updateLink(link.id, 'url', e.target.value)} />
              </Field>
              {link.url && !getEntryResourceUrl(link.url) && (
                <p role="status" className="text-xs text-red-600">Use a valid HTTPS URL or an allowed section link.</p>
              )}
            </div>
          ))}
          <button type="button" className={addCls} onClick={() => patch({ links: [...value.links, newDetailPageLink()] })}>
            <Plus size={14} aria-hidden="true" /> Add document link
          </button>
        </fieldset>
      </div>
    </details>
  );
}
