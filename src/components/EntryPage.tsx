import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Award, BookMarked, Box, Download, FileCheck, FileText } from 'lucide-react';
import type { HonorItem, Project, Publication } from '../data/siteData';
import { getDetailPage, getEntryResourceUrl, type EntryKind } from '../data/entryPages';
import { getEntryModel } from '../data/entryModels';
import { projectHref } from '../data/projectPages';
import { ScrollReveal } from './AppleMotion';
import { ProjectModelViewer } from './ProjectModelViewer';
import '../projectPages.css';
import '../recordPages.css';

export interface EntryPageProps {
  kind: EntryKind;
  record: Publication | HonorItem;
  projects: Project[];
  author: string;
  backHref: string;
  backLabel: string;
}

function isPublication(kind: EntryKind, _record: Publication | HonorItem): _record is Publication {
  return kind === 'publications';
}

/** A dedicated detail page for a Honor or Publication entry — ported design: the
 *  same hero / overview / credential / resources / related-projects rhythm as
 *  project pages, plus the record-specific layout (recordPages.css). */
export function EntryPage({ kind, record, projects, author, backHref, backLabel }: EntryPageProps) {
  const paper = isPublication(kind, record) ? record : null;
  const honor = !paper ? (record as HonorItem) : null;
  const page = getDetailPage(record.page);
  const sections = page.sections.filter((s) => s.heading.trim() || s.body.trim());
  const resources = page.links.filter((l) => l.label.trim() && l.url.trim());
  const relatedProjects = projects.filter(({ id }) => page.relatedProjectIds.includes(id));
  // A hardcoded record-level modelUrl (the bespoke ASTRA viewer) wins; otherwise
  // fall back to the admin-configurable "3D exhibit" picker on the detail page.
  const configuredModel = getEntryModel(kind, page.model);
  const modelUrl = record.modelUrl?.trim() || configuredModel.src;
  const modelCaption = record.modelUrl?.trim() ? record.modelCaption : configuredModel.caption;
  const hasModel = !!modelUrl;
  const levels = page.levels.filter((l) => l.label.trim());
  const exhibitRef = useRef<HTMLElement>(null);
  const [modelEnabled, setModelEnabled] = useState(false);
  const [citationOpen, setCitationOpen] = useState(false);

  function openModel() {
    setModelEnabled(true);
    const reduced = document.documentElement.dataset.motion === 'minimal' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    exhibitRef.current?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
  }

  function downloadBibtex() {
    if (!paper?.bibtex) return;
    const blob = new Blob([paper.bibtex], { type: 'application/x-bibtex;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${record.id.replace(/[^a-z0-9_-]+/gi, '-') || 'publication'}.bib`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <article className={`record-page record-page--${kind === 'honors' ? 'honor' : 'paper'}`} aria-labelledby="project-page-title">
      <header className="record-hero">
        <div className="project-shell record-hero__inner">
          <a className="record-back" href={backHref}>
            <ArrowLeft size={15} aria-hidden="true" /> {backLabel}
          </a>
          <div className="record-hero__body">
            <div className="record-hero__icon" aria-hidden="true">
              {paper ? <FileText size={20} /> : <Award size={20} />}
            </div>
            <p className="project-kicker">
              {paper ? `${paper.indexLabel} / ${paper.statusType}` : `${honor?.year} / ${honor?.shortTag}`}
            </p>
            <h1 id="project-page-title" tabIndex={-1} className="record-title font-serif-display">
              {record.title}
            </h1>
            <p className="record-hero__status">
              {paper?.status || honor?.distinction}
              <span aria-hidden="true"> · </span>
              {paper?.year || honor?.year}
            </p>
            {paper && (
              <p className="record-hero__venue">
                <BookMarked size={17} aria-hidden="true" />
                <span>{paper.venue}{paper.location ? ` · ${paper.location}` : ''}</span>
              </p>
            )}
            {(hasModel || page.certificate) && (
              <div className="record-hero__actions">
                {page.certificate && (
                  <a
                    href={page.certificate.dataUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-action project-action--primary"
                  >
                    <FileCheck size={17} aria-hidden="true" /> View certificate
                  </a>
                )}
                {hasModel && (
                  <button type="button" className="project-action project-action--primary" onClick={openModel}>
                    <Box size={17} aria-hidden="true" /> View 3D exhibit
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <section className="record-section" aria-labelledby="record-overview-title">
        <div className="project-shell record-columns">
          <ScrollReveal>
            <p className="project-kicker">01 / {paper ? 'Research record' : 'Recognition record'}</p>
            <h2 id="record-overview-title" className="project-title">
              {paper ? 'The paper.' : 'The recognition.'}
            </h2>
          </ScrollReveal>
          <ScrollReveal delay={70}>
            <p className="record-abstract">
              {paper?.abstract || honor?.details}
            </p>
            {paper?.note && <p className="record-note"><strong>Note:</strong> {paper.note}</p>}
            {record.credentialMeta && (
              <dl className="record-credential">
                <dt>Credential</dt>
                <dd>{record.credentialMeta}</dd>
              </dl>
            )}
            {paper && (
              <dl className="record-credential">
                <dt>Author</dt>
                <dd>{author} / {paper.role}</dd>
              </dl>
            )}
          </ScrollReveal>
        </div>
      </section>

      {levels.length > 0 && (
        <section className="record-section record-section--soft" aria-labelledby="record-levels-title">
          <div className="project-shell record-columns">
            <ScrollReveal>
              <p className="project-kicker">Progression</p>
              <h2 id="record-levels-title" className="project-title">Levels reached.</h2>
            </ScrollReveal>
            <ul className="record-resources">
              {levels.map((level) => (
                <li key={level.id}>
                  {level.certificate ? (
                    <a
                      href={level.certificate.dataUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-inline-link"
                    >
                      {level.label} <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  ) : (
                    <span>{level.label}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {hasModel && (
        <section ref={exhibitRef} className="record-section record-section--soft record-exhibit" aria-labelledby="record-model-title">
          <div className="project-shell">
            <div className="project-section-heading">
              <div>
                <p className="project-kicker">Interactive exhibit</p>
                <h2 id="record-model-title" className="project-title">The 3D model.</h2>
              </div>
              <p className="project-copy">Rotate the model and use the controls to zoom in or reset the view.</p>
            </div>
            <div className="mt-6">
              <ProjectModelViewer
                src={modelUrl!}
                title={record.title}
                poster={record.modelPoster || ''}
                enabled={modelEnabled}
                onEnable={() => setModelEnabled(true)}
                illustrative
                caption={modelCaption}
              />
            </div>
          </div>
        </section>
      )}

      {((paper?.tags.length ?? 0) > 0 || resources.length > 0) && (
        <section className="record-section record-section--soft" aria-labelledby="record-resources-title">
          <div className="project-shell record-columns">
            <ScrollReveal>
              <p className="project-kicker">Sources &amp; keywords</p>
              <h2 id="record-resources-title" className="project-title">The record.</h2>
            </ScrollReveal>
            <div>
              {paper && paper.tags.length > 0 && (
                <div className="record-tags" aria-label="Research keywords">
                  {paper.tags.map((tag) => <span key={tag}>{tag}</span>)}
                </div>
              )}
              {resources.length > 0 && (
                <ul className="record-resources">
                  {resources.map((resource) => {
                    const href = getEntryResourceUrl(resource.url);
                    if (!href) return null;
                    const external = href.startsWith('https:');
                    return (
                      <li key={resource.id}>
                        <a
                          href={href}
                          target={external ? '_blank' : undefined}
                          rel={external ? 'noopener noreferrer' : undefined}
                          className="project-inline-link"
                        >
                          {resource.label} <ArrowUpRight size={15} aria-hidden="true" />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}

      {sections.map((section, index) => (
        <section key={section.id} className="record-section" aria-labelledby={`record-section-${section.id}`}>
          <div className="project-shell record-columns">
            <ScrollReveal>
              <p className="project-kicker">{String(index + 2).padStart(2, '0')} / Detail</p>
              <h2 id={`record-section-${section.id}`} className="project-title">{section.heading || 'Additional notes'}</h2>
            </ScrollReveal>
            <ScrollReveal delay={70}>
              <p className="record-abstract record-section-body">{section.body}</p>
            </ScrollReveal>
          </div>
        </section>
      ))}

      {paper?.bibtex && (
        <section className="record-section record-section--soft" aria-labelledby="record-citation-title">
          <div className="project-shell record-columns">
            <ScrollReveal>
              <p className="project-kicker">Reference</p>
              <h2 id="record-citation-title" className="project-title">Citation.</h2>
              <button type="button" className="project-inline-link mt-5 record-citation-toggle" onClick={downloadBibtex}>
                <Download size={15} aria-hidden="true" /> Download .bib
              </button>
            </ScrollReveal>
            <ScrollReveal delay={70}>
              <button
                type="button"
                className="project-inline-link record-citation-toggle"
                aria-expanded={citationOpen}
                aria-controls="record-bibtex"
                onClick={() => setCitationOpen(!citationOpen)}
              >
                {citationOpen ? 'Hide BibTeX' : 'Show BibTeX'}
              </button>
              {citationOpen && <pre id="record-bibtex" className="record-citation"><code>{paper.bibtex}</code></pre>}
            </ScrollReveal>
          </div>
        </section>
      )}

      {relatedProjects.length > 0 && (
        <section className="record-section" aria-labelledby="record-related-title">
          <div className="project-shell record-columns">
            <ScrollReveal>
              <p className="project-kicker">Related work</p>
              <h2 id="record-related-title" className="project-title">Connected projects.</h2>
            </ScrollReveal>
            <ul className="record-related-list">
              {relatedProjects.map((project) => (
                <li key={project.id}>
                  <ScrollReveal>
                    <a href={projectHref(project.id)} className="record-related-link">
                      <div>
                        <p className="project-kicker">{project.year}</p>
                        <h3 className="project-item-title">{project.title}</h3>
                        <p className="project-copy">{project.subtitle}</p>
                      </div>
                      <ArrowRight size={19} aria-hidden="true" />
                    </a>
                  </ScrollReveal>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <footer className="project-footer">
        <div className="project-shell flex flex-wrap items-center justify-between gap-4">
          <a className="project-inline-link" href={backHref}>
            <ArrowLeft size={15} aria-hidden="true" /> {backLabel}
          </a>
          <a className="project-kicker" href="#top">{author}</a>
        </div>
      </footer>
    </article>
  );
}

export function EntryPageUnavailable({
  loading,
  backHref,
  backLabel,
}: {
  loading: boolean;
  backHref: string;
  backLabel: string;
}) {
  return (
    <section className="project-shell project-unavailable">
      <p className="project-kicker">Engineering portfolio</p>
      <h1 id="project-page-title" tabIndex={-1} className="project-title">
        {loading ? 'Loading…' : 'Page not found.'}
      </h1>
      {!loading && (
        <p className="project-copy">This entry may have been removed, or the link may be incorrect.</p>
      )}
      <a href={backHref} className="project-inline-link mt-5">
        <ArrowLeft size={16} aria-hidden="true" /> {backLabel}
      </a>
    </section>
  );
}
