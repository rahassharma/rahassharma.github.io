import { useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Box } from 'lucide-react';
import {
  CONNECTION_LABELS,
  getModelSource,
  getProjectPage,
  getPublicHttpsUrl,
  getRecognitionLink,
  projectHref,
  resolveProjectLineage,
} from '../data/projectPages';
import type { Project } from '../data/siteData';
import { ScrollReveal } from './AppleMotion';
import { ProjectModelViewer } from './ProjectModelViewer';
import '../projectPages.css';

function scrollToSection(element: HTMLElement | null) {
  if (!element) return;
  const minimize = document.documentElement.dataset.motion === 'minimal' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  element.focus({ preventScroll: true });
  element.scrollIntoView({ behavior: minimize ? 'instant' : 'smooth', block: 'start' });
}

export function ProjectPage({ project, projects, author }: { project: Project; projects: Project[]; author: string }) {
  const settings = getProjectPage(project);
  const lineage = resolveProjectLineage(project, projects);
  const recognition = settings.recognition.filter((entry) => entry?.title?.trim());
  const modelSrc = getModelSource(project.id, settings.model);
  const repoUrl = getPublicHttpsUrl(project.repoUrl);
  const overview = useRef<HTMLElement>(null);
  const exhibit = useRef<HTMLElement>(null);
  const [modelEnabled, setModelEnabled] = useState(false);

  function openModel() {
    setModelEnabled(true);
    scrollToSection(exhibit.current);
  }

  return (
    <article className="project-page" aria-labelledby="project-page-title">
      <section className="project-hero" aria-labelledby="project-page-title">
        <div className="project-hero__media">
          <img
            src={project.image}
            alt={project.imageAlt ?? `${project.title} hardware concept`}
            fetchPriority="high"
            style={{
              objectPosition: project.imagePosition || '50% 50%',
              objectFit: project.imageFit === 'contain' ? 'contain' : 'cover',
              scale: String(Math.max(1, Number(project.imageZoom) || 1)),
            }}
          />
        </div>
        <div className="project-shell project-hero__layout">
          <a className="project-hero__back" href="#projects"><ArrowLeft size={15} aria-hidden="true" /> All projects</a>
          <div className="project-hero__copy">
            <p className="project-kicker">{project.code} <span aria-hidden="true">/</span> {project.year}</p>
            <h1 id="project-page-title" tabIndex={-1} className="font-serif-display project-hero__title">{project.title}</h1>
            <p className="project-hero__subtitle">{project.subtitle}</p>
            <div className="project-hero__actions">
              {modelSrc && (
                <button type="button" className="project-action project-action--primary" onClick={openModel}>
                  <Box size={17} aria-hidden="true" /> Explore in 3D
                </button>
              )}
              <button
                type="button"
                className={`project-action ${modelSrc ? 'project-action--outline' : 'project-action--primary'}`}
                onClick={() => scrollToSection(overview.current)}
              >
                Technical details <ArrowDown size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section ref={overview} tabIndex={-1} className="project-section project-overview" aria-labelledby="project-overview-title">
        <div className="project-shell project-columns">
          <ScrollReveal>
            <p className="project-kicker">01 / Overview</p>
            <h2 id="project-overview-title" className="project-title">The project.</h2>
            <p className="project-overview__lead">{project.summary}</p>
            <h3 className="project-small-heading">The problem</h3>
            <p className="project-copy">{project.problem}</p>
          </ScrollReveal>
          <ScrollReveal delay={70}>
            <dl className="project-overview__facts">
              <div><dt>Research area</dt><dd>{project.domain || project.category}</dd></div>
              {project.statusBadge && <div><dt>Project status</dt><dd>{project.statusBadge}</dd></div>}
              {project.outcomes.map(({ label, value }, index) => (
                <div key={`${label}-${index}`}><dt>{label}</dt><dd>{value}</dd></div>
              ))}
            </dl>
          </ScrollReveal>
        </div>
      </section>

      {modelSrc && (
        <section ref={exhibit} tabIndex={-1} className="project-section project-exhibit" aria-labelledby="project-model-title">
          <div className="project-shell">
            <div className="project-section-heading">
              <div>
                <p className="project-kicker">Hardware exhibit</p>
                <h2 id="project-model-title" className="project-title">The 3D model.</h2>
              </div>
              <p className="project-copy">Rotate the model to explore the hardware from different angles.</p>
            </div>
            <ProjectModelViewer key={settings.model.mode} src={modelSrc} title={project.title} poster={project.image} enabled={modelEnabled} onEnable={() => setModelEnabled(true)} illustrative={settings.model.mode === 'illustration'} caption={settings.model.caption} />
          </div>
        </section>
      )}

      {(project.specs.length > 0 || project.stack.length > 0 || repoUrl) && (
        <section className="project-section" aria-labelledby="project-design-title">
          <div className="project-shell project-columns">
            <ScrollReveal>
              <p className="project-kicker">Engineering notes</p>
              <h2 id="project-design-title" className="project-title">How it works.</h2>
              {project.stack.length > 0 && <p className="project-stack font-mono-meta">{project.stack.join(' / ')}</p>}
              {repoUrl && <a className="project-inline-link mt-6" href={repoUrl} target="_blank" rel="noopener noreferrer">Source on GitHub <ArrowUpRight size={16} aria-hidden="true" /></a>}
            </ScrollReveal>
            <div className="project-ledger">
              {project.specs.map((spec, index) => (
                <ScrollReveal key={`${spec.label}-${index}`}>
                  <div className="project-spec-row">
                    <span aria-hidden="true" className="project-kicker">{String(index + 1).padStart(2, '0')}</span>
                    <div><h3 className="project-item-title">{spec.label}</h3><p className="project-copy">{spec.content}</p></div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {recognition.length > 0 && (
        <section className="project-section project-section--soft" aria-labelledby="project-recognition-title">
          <div className="project-shell project-columns">
            <ScrollReveal>
              <p className="project-kicker">Milestones</p>
              <h2 id="project-recognition-title" className="project-title">Recognition.</h2>
            </ScrollReveal>
            <div className="project-ledger">
              {recognition.map((item) => {
                const href = getRecognitionLink(item.link);
                const external = href?.startsWith('https:');
                return (
                  <ScrollReveal key={item.id}>
                    <div className="project-recognition-row">
                      {item.year && <p className="project-kicker">{item.year}</p>}
                      <h3 className="project-item-title">{item.title}</h3>
                      {item.status && <p className="project-recognition-status">{item.status}</p>}
                      {item.description && <p className="project-copy">{item.description}</p>}
                      {href && <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined} className="project-inline-link mt-3" aria-label={`Related record: ${item.title}`}>Related record <ArrowUpRight size={14} aria-hidden="true" /></a>}
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {lineage.length > 0 && (
        <section className="project-section" aria-labelledby="project-lineage-title">
          <div className="project-shell project-columns">
            <ScrollReveal>
              <p className="project-kicker">Related work</p>
              <h2 id="project-lineage-title" className="project-title">Project lineage.</h2>
              <p className="project-copy">The work this project builds on, leads to, or combines with.</p>
            </ScrollReveal>
            <ol className="project-lineage-list">
              {lineage.map(({ project: related, type, note }) => (
                <li key={related.id}>
                  <ScrollReveal>
                    <a className="project-lineage-link" href={projectHref(related.id)}>
                      <div>
                        <p className="project-kicker">{CONNECTION_LABELS[type]} {related.year && ` / ${related.year}`}</p>
                        <h3 className="project-item-title">{related.title}</h3>
                        <p className="project-copy">{note || related.subtitle}</p>
                      </div>
                      <ArrowRight size={19} aria-hidden="true" />
                    </a>
                  </ScrollReveal>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <footer className="project-footer">
        <div className="project-shell flex flex-wrap items-center justify-between gap-4">
          <a className="project-inline-link" href="#projects"><ArrowLeft size={15} aria-hidden="true" /> Back to all projects</a>
          <a className="project-kicker" href="#top">{author}</a>
        </div>
      </footer>
    </article>
  );
}

export function ProjectPageUnavailable({ loading, showProjects }: { loading: boolean; showProjects: boolean }) {
  return (
    <section className="project-shell project-unavailable">
      <p className="project-kicker">Engineering portfolio</p>
      <h1 id="project-page-title" tabIndex={-1} className="project-title">{loading ? 'Loading project...' : 'Project not found.'}</h1>
      {!loading && <p className="project-copy">This project may have been removed or the link may be incorrect.</p>}
      <a href={showProjects ? '#projects' : '#top'} className="project-inline-link mt-5"><ArrowLeft size={16} aria-hidden="true" /> {showProjects ? 'All projects' : 'Back home'}</a>
    </section>
  );
}