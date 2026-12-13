import React, { useState } from 'react';
import { ArrowUpRight, Award, Box, ChevronDown, FileCheck } from 'lucide-react';
import { HonorItem } from '../data/siteData';
import { entryHref, getDetailPage } from '../data/entryPages';
import { getEntryModel } from '../data/entryModels';
import { ScrollReveal } from './AppleMotion';
import { ProjectModelViewer } from './ProjectModelViewer';

interface HonorsSectionProps {
  honors: HonorItem[];
}

/** One honor row, with an optional expandable 3D model viewer. */
const HonorRow: React.FC<{ honor: HonorItem; index: number }> = ({ honor, index }) => {
  const [expanded, setExpanded] = useState(false);
  const [modelEnabled, setModelEnabled] = useState(false);
  const detailPage = getDetailPage(honor.page);
  // A hardcoded record-level modelUrl (the bespoke ASTRA viewer) wins; otherwise
  // fall back to the admin-configurable "3D exhibit" picker on the detail page.
  const configuredModel = getEntryModel('honors', detailPage.model);
  const modelSrc = honor.modelUrl?.trim() || configuredModel.src;
  const modelCaption = honor.modelUrl?.trim() ? honor.modelCaption : configuredModel.caption;
  const hasModel = !!modelSrc;
  const hasFullPage = detailPage.enabled;
  const levels = detailPage.levels.filter((l) => l.label.trim());

  return (
    <ScrollReveal variant="up" delay={index * 90}>
      <div className="group grid grid-cols-1 items-start gap-4 rounded-xl py-7 transition-all duration-300 hover:bg-[var(--surface)]/80 hover:pl-5 sm:px-3 md:grid-cols-12 md:gap-6">
        <div className="md:col-span-3">
          <span className="font-mono-meta text-sm font-semibold text-[var(--accent)]">
            {honor.year}
          </span>
          <p className="mt-1 font-mono-meta text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
            {honor.shortTag}
          </p>
        </div>

        <div className="md:col-span-4">
          <h3 className="font-serif-display text-2xl leading-snug text-[var(--text)] transition-colors group-hover:text-[var(--accent)]">
            {honor.title}
          </h3>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono-meta text-[11px] font-medium text-[var(--accent)] transition-transform duration-300 group-hover:scale-[1.04]">
              <Award className="h-3 w-3" />
              {honor.distinction}
            </span>
            {levels.map((level) => (
              <span
                key={level.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono-meta text-[11px] font-medium text-[var(--accent)]"
              >
                <Award className="h-3 w-3" />
                {level.label}
              </span>
            ))}
            {honor.credentialMeta && (
              <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 font-mono-meta text-[11px] text-[var(--text-secondary)]">
                {honor.credentialMeta}
              </span>
            )}
          </div>
        </div>

        <div className="md:col-span-5">
          <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
            {honor.details}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
          {hasFullPage && (
            <a
              href={entryHref('honors', honor.id)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-mono-meta text-[11px] font-medium text-[var(--text)] transition-all duration-200 hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              Full story <ArrowUpRight className="h-3 w-3" />
            </a>
          )}
          {detailPage.certificate && (
            <a
              href={detailPage.certificate.dataUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-mono-meta text-[11px] font-medium text-[var(--text)] transition-all duration-200 hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <FileCheck className="h-3 w-3" />
              View certificate
            </a>
          )}
          {hasModel && (
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-mono-meta text-[11px] font-medium text-[var(--text)] transition-all duration-200 hover:border-[var(--accent)] hover:text-[var(--accent)]"
              aria-expanded={expanded}
              aria-controls={`honor-model-${honor.id}`}
              onClick={() => setExpanded((v) => !v)}
            >
              <Box className="h-3 w-3" />
              {expanded ? 'Hide 3D model' : 'View 3D model'}
              <ChevronDown
                className={`h-3 w-3 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
              />
            </button>
          )}
          </div>
        </div>

        {hasModel && expanded && (
          <div
            id={`honor-model-${honor.id}`}
            className="md:col-span-12 mt-4"
          >
            <ProjectModelViewer
              src={modelSrc!}
              title={honor.title}
              poster={honor.modelPoster || ''}
              enabled={modelEnabled}
              onEnable={() => setModelEnabled(true)}
              illustrative
              caption={modelCaption}
            />
          </div>
        )}
      </div>
    </ScrollReveal>
  );
};

export const HonorsSection: React.FC<HonorsSectionProps> = ({ honors }) => {
  return (
    <section
      id="honors"
      className="relative mx-auto max-w-6xl border-t border-[var(--border)] px-6 py-20 sm:px-8 sm:py-28"
    >
      <ScrollReveal variant="up">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.16em] text-[var(--accent)]">
              04 / Honors, Awards & National Recognition
            </p>
            <h2 className="mt-3 font-serif-display text-4xl leading-[1.08] text-[var(--text)] sm:text-5xl">
              National recognition &{' '}
              <span className="apple-shimmer-accent italic">field</span>{' '}
              milestones
            </h2>
          </div>
          <p className="max-w-xs text-sm text-[var(--text-secondary)]">
            Awards, applications, parliamentary youth leadership, and supervised
            field trials.
          </p>
        </div>
      </ScrollReveal>

      <div className="mt-12 divide-y divide-[var(--border)] border-y border-[var(--border)]">
        {honors.map((honor, idx) => (
          <HonorRow key={honor.id} honor={honor} index={idx} />
        ))}
      </div>
    </section>
  );
};
