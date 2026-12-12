import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import type { DetailPage } from '../data/siteData';
import { ScrollReveal } from './AppleMotion';
import '../projectPages.css';

export interface EntryPageProps {
  /** e.g. "Honor" or "Publication" — shown as the hero kicker. */
  kicker: string;
  /** Short meta line after the kicker, e.g. "2026 · Applicant" or "[1] · 2026". */
  meta: string;
  title: string;
  /** Falls back to this when the detail page itself sets no subtitle. */
  subtitle?: string;
  /** Optional credential line (DOI, application/registration ID, verification
   *  code, …) — shown as a labeled "Credential" fact, same as a project's facts row. */
  credential?: string;
  page: DetailPage;
  author: string;
  backHref: string;
  backLabel: string;
}

/** A dedicated detail page for a Honor or Publication entry — the same hero,
 *  typography and section rhythm as a project's dedicated page (project-page.css). */
export function EntryPage({ kicker, meta, title, subtitle, credential, page, author, backHref, backLabel }: EntryPageProps) {
  const sections = (page.sections || []).filter((s) => s.heading.trim() || s.body.trim());
  const links = (page.links || []).filter((l) => l.label.trim() && l.url.trim());
  const subtitleText = page.subtitle?.trim() || subtitle;

  return (
    <article className="project-page" aria-labelledby="project-page-title">
      <section className="project-hero" aria-labelledby="project-page-title">
        {page.heroImage && (
          <div className="project-hero__media">
            <img src={page.heroImage} alt={page.heroImageAlt || title} style={{ objectFit: 'cover' }} />
          </div>
        )}
        <div className="project-shell project-hero__layout">
          <a className="project-hero__back" href={backHref}><ArrowLeft size={15} aria-hidden="true" /> {backLabel}</a>
          <div className="project-hero__copy">
            <p className="project-kicker">{kicker} <span aria-hidden="true">/</span> {meta}</p>
            <h1 id="project-page-title" tabIndex={-1} className="font-serif-display project-hero__title">{title}</h1>
            {subtitleText && <p className="project-hero__subtitle">{subtitleText}</p>}
          </div>
        </div>
      </section>

      {credential && (
        <section className="project-section" aria-labelledby="entry-credential-title">
          <div className="project-shell project-columns">
            <ScrollReveal>
              <p className="project-kicker">Credential</p>
              <h2 id="entry-credential-title" className="project-title">Verification.</h2>
            </ScrollReveal>
            <ScrollReveal delay={70}>
              <dl className="project-overview__facts">
                <div><dt>Credential</dt><dd>{credential}</dd></div>
              </dl>
            </ScrollReveal>
          </div>
        </section>
      )}

      {sections.map((section, index) => (
        <section
          key={section.id}
          className={`project-section ${index % 2 === 1 ? 'project-section--soft' : ''}`}
          aria-labelledby={`entry-section-${section.id}`}
        >
          <div className="project-shell">
            <ScrollReveal>
              <p className="project-kicker">{String(index + 1).padStart(2, '0')} /</p>
              <h2 id={`entry-section-${section.id}`} className="project-title">
                {section.heading || 'Untitled section'}
              </h2>
              <p className="project-copy mt-4" style={{ whiteSpace: 'pre-line', maxWidth: '42rem' }}>
                {section.body}
              </p>
            </ScrollReveal>
          </div>
        </section>
      ))}

      {links.length > 0 && (
        <section className="project-section" aria-labelledby="entry-links-title">
          <div className="project-shell">
            <ScrollReveal>
              <p className="project-kicker">Further reading</p>
              <h2 id="entry-links-title" className="project-title">Links.</h2>
              <div className="project-ledger mt-6" style={{ maxWidth: '42rem' }}>
                {links.map((link) => {
                  const external = /^https?:\/\//i.test(link.url);
                  return (
                    <div key={link.id} className="project-recognition-row">
                      <a
                        href={link.url}
                        target={external ? '_blank' : undefined}
                        rel={external ? 'noopener noreferrer' : undefined}
                        className="project-inline-link"
                      >
                        {link.label} <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    </div>
                  );
                })}
              </div>
            </ScrollReveal>
          </div>
        </section>
      )}

      <footer className="project-footer">
        <div className="project-shell flex flex-wrap items-center justify-between gap-4">
          <a className="project-inline-link" href={backHref}><ArrowLeft size={15} aria-hidden="true" /> {backLabel}</a>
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
