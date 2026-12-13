import React, { useState } from 'react';
import { ArrowUpRight, BookMarked, Box, ChevronDown, FileCheck, FileText, Info } from 'lucide-react';
import { Publication } from '../data/siteData';
import { entryHref, getDetailPage } from '../data/entryPages';
import { getEntryModel } from '../data/entryModels';
import { Scroll3DStage, ScrollReveal, TiltCard } from './AppleMotion';
import { ProjectModelViewer } from './ProjectModelViewer';

interface PublicationsSectionProps {
  publications: Publication[];
}

export const PublicationsSection: React.FC<PublicationsSectionProps> = ({
  publications,
}) => {
  const [openBibtexId, setOpenBibtexId] = useState<string | null>(null);
  const [openModelId, setOpenModelId] = useState<string | null>(null);
  const [enabledModels, setEnabledModels] = useState<Record<string, boolean>>({});

  return (
    <section
      id="publications"
      className="relative mx-auto max-w-6xl border-t border-[var(--border)] px-6 py-20 sm:px-8 sm:py-28"
    >
      <ScrollReveal variant="up">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.16em] text-[var(--accent)]">
              02 / Peer-Reviewed Publications
            </p>
            <h2 className="mt-3 font-serif-display text-4xl leading-[1.08] text-[var(--text)] sm:text-5xl">
              Accepted <span className="apple-shimmer-accent italic">IEEE</span>{' '}
              research
            </h2>
          </div>
          <p className="max-w-xs text-sm text-[var(--text-secondary)]">
            Independent sole-author manuscripts reviewed under international IEEE
            conference standards.
          </p>
        </div>
      </ScrollReveal>

      <div className="mt-12 space-y-6">
        {publications.map((pub, idx) => {
          const isBibOpen = openBibtexId === pub.id;
          const detailPage = getDetailPage(pub.page);
          // A hardcoded record-level modelUrl (the bespoke ASTRA viewer) wins;
          // otherwise fall back to the admin-configurable "3D exhibit" picker.
          const configuredModel = getEntryModel('publications', detailPage.model);
          const modelSrc = pub.modelUrl?.trim() || configuredModel.src;
          const modelCaption = pub.modelUrl?.trim() ? pub.modelCaption : configuredModel.caption;
          const hasModel = !!modelSrc;
          const isModelOpen = openModelId === pub.id;
          const hasFullPage = detailPage.enabled;
          const levels = detailPage.levels.filter((l) => l.label.trim());

          return (
            <Scroll3DStage key={pub.id} intensity={0.85}>
              <ScrollReveal variant="scale" delay={idx * 110}>
                <TiltCard
                  maxTilt={6}
                  glowBorder
                  className="apple-hover-lift rounded-2xl border border-[var(--border)] bg-[var(--surface)]/95 p-6 shadow-[0_26px_64px_-28px_rgba(0,0,0,0.2)] sm:p-8"
                >
                  <article>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono-meta text-sm font-semibold text-[var(--accent)]">
                          {pub.indexLabel}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 font-mono-meta text-[11px] font-medium text-[var(--accent)]">
                          <FileText className="h-3 w-3" />
                          {pub.status}
                        </span>
                        <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 font-mono-meta text-[11px] text-[var(--text-secondary)]">
                          {pub.role}
                        </span>
                        {levels.map((level) => (
                          <span
                            key={level.id}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 font-mono-meta text-[11px] font-medium text-[var(--accent)]"
                          >
                            <FileText className="h-3 w-3" />
                            {level.label}
                          </span>
                        ))}
                        {pub.credentialMeta && (
                          <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 font-mono-meta text-[11px] text-[var(--text-secondary)]">
                            {pub.credentialMeta}
                          </span>
                        )}
                      </div>
                      <span className="font-mono-meta text-xs text-[var(--text-muted)]">
                        {pub.year}
                      </span>
                    </div>

                    <h3 className="mt-5 font-serif-display text-2xl leading-[1.2] text-[var(--text)] sm:text-3xl">
                      {pub.title}
                    </h3>

                    <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-[var(--text-secondary)]">
                      <BookMarked className="h-4 w-4 text-[var(--accent)]" />
                      <span>{pub.venue}</span>
                      {pub.location && (
                        <>
                          <span className="text-[var(--text-muted)]">·</span>
                          <span className="text-[var(--text-muted)]">
                            {pub.location}
                          </span>
                        </>
                      )}
                    </p>

                    <p className="mt-4 text-sm leading-[1.78] text-[var(--text-secondary)] sm:text-[15px]">
                      {pub.abstract}
                    </p>

                    {pub.note && (
                      <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                        <span>
                          <strong className="font-medium text-[var(--text)]">
                            Note:
                          </strong>{' '}
                          {pub.note}
                        </span>
                      </div>
                    )}

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-5">
                      <div className="flex flex-wrap gap-2">
                        {pub.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5 font-mono-meta text-[11px] text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {hasFullPage && (
                          <a
                            href={entryHref('publications', pub.id)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono-meta text-[11px] font-medium text-[var(--text)] transition-all duration-200 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                          >
                            Full write-up <ArrowUpRight className="h-3 w-3" />
                          </a>
                        )}
                        {detailPage.certificate && (
                          <a
                            href={detailPage.certificate.dataUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono-meta text-[11px] font-medium text-[var(--text)] transition-all duration-200 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                          >
                            <FileCheck className="h-3 w-3" />
                            View certificate
                          </a>
                        )}
                        {hasModel && (
                          <button
                            type="button"
                            onClick={() => setOpenModelId(isModelOpen ? null : pub.id)}
                            aria-expanded={isModelOpen}
                            aria-controls={`pub-model-${pub.id}`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono-meta text-[11px] font-medium text-[var(--text)] transition-all duration-200 hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
                          >
                            <Box className="h-3 w-3" />
                            {isModelOpen ? 'Hide 3D model' : 'View 3D model'}
                            <ChevronDown className={`h-3 w-3 transition-transform duration-200 ${isModelOpen ? 'rotate-180' : ''}`} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setOpenBibtexId(isBibOpen ? null : pub.id)}
                          className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 font-mono-meta text-[11px] text-[var(--text-secondary)] transition-all duration-300 hover:scale-[1.04] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
                        >
                          {isBibOpen ? 'Hide BibTeX' : 'BibTeX'}
                        </button>
                      </div>
                    </div>

                    {isBibOpen && (
                      <pre className="apple-modal-enter mt-4 overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 font-mono-meta text-xs leading-relaxed text-[var(--text-secondary)]">
                        <code>{pub.bibtex}</code>
                      </pre>
                    )}

                    {hasModel && isModelOpen && (
                      <div id={`pub-model-${pub.id}`} className="mt-4">
                        <ProjectModelViewer
                          src={modelSrc!}
                          title={pub.title}
                          poster={pub.modelPoster || ''}
                          enabled={!!enabledModels[pub.id]}
                          onEnable={() => setEnabledModels((prev) => ({ ...prev, [pub.id]: true }))}
                          illustrative
                          caption={modelCaption}
                        />
                      </div>
                    )}
                  </article>
                </TiltCard>
              </ScrollReveal>
            </Scroll3DStage>
          );
        })}
      </div>
    </section>
  );
};
