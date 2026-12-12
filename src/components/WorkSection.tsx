import React, { useState } from 'react';
import { ArrowUpRight, Cpu } from 'lucide-react';
import { projectHref } from '../data/projectPages';
import { Project, ProjectCategory } from '../data/siteData';
import {
  AnimatedMetric,
  ParallaxImageBox,
  Scroll3DStage,
  ScrollReveal,
  TiltCard,
} from './AppleMotion';

interface WorkSectionProps {
  projects: Project[];
}

const CATEGORIES: ProjectCategory[] = [
  'All',
  'Precision Agriculture',
  'Humanitarian Wearables',
];

export const WorkSection: React.FC<WorkSectionProps> = ({
  projects,
}) => {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');

  const filtered =
    activeCategory === 'All'
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  return (
    <section
      id="projects"
      className="relative mx-auto max-w-6xl border-t border-[var(--border)] px-6 py-20 sm:px-8 sm:py-28"
    >
      <ScrollReveal variant="up">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.16em] text-[var(--accent)]">
              03 / Engineering Projects
            </p>
            <h2 className="mt-3 font-serif-display text-4xl leading-[1.08] text-[var(--text)] sm:text-5xl">
              Technical portfolio &{' '}
              <span className="apple-shimmer-accent italic">hardware</span>{' '}
              systems
            </h2>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="Filter projects by domain"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'scale-[1.03] bg-[var(--text)] text-[var(--bg)] shadow-md'
                      : 'border border-[var(--border)] bg-transparent text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text)]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </ScrollReveal>

      <div className="mt-12 space-y-12">
        {filtered.map((project, idx) => (
          <Scroll3DStage key={project.id} intensity={1}>
            <ScrollReveal variant="scale" delay={idx * 110}>
              <TiltCard
                maxTilt={6.5}
                glowBorder
                className="apple-hover-lift project-index-card group grid cursor-pointer grid-cols-1 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]/95 lg:grid-cols-12"
              >
                <div className="relative aspect-[16/11] w-full overflow-hidden bg-[var(--surface-subtle)] lg:col-span-5 lg:aspect-auto lg:min-h-[340px]">
                  <ParallaxImageBox speed={48} className="h-full w-full">
                    <img
                      src={project.image}
                      alt={
                        project.imageAlt || `${project.title} — ${project.subtitle}`
                      }
                      loading="lazy"
                      style={{
                        objectPosition: project.imagePosition || '50% 50%',
                        transform:
                          project.imageZoom && project.imageZoom !== 1
                            ? `scale(${project.imageZoom})`
                            : undefined,
                      }}
                      className={`h-full w-full transition-transform duration-700 ease-out ${
                        project.imageFit === 'contain'
                          ? 'object-contain'
                          : 'object-cover'
                      } ${
                        !project.imageZoom || project.imageZoom === 1
                          ? 'group-hover:scale-[1.06]'
                          : ''
                      }`}
                    />
                  </ParallaxImageBox>
                  <span className="absolute left-4 top-4 z-10 rounded-full border border-white/25 bg-black/55 px-3 py-1 font-mono-meta text-[10px] uppercase tracking-wider text-white backdrop-blur-md">
                    {project.statusBadge}
                  </span>
                </div>

                <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-mono-meta text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                        <span className="text-[var(--accent)]">
                          {project.code}
                        </span>
                        <span>·</span>
                        <span>{project.domain}</span>
                      </div>
                      <span className="font-mono-meta text-xs text-[var(--text-muted)]">
                        {project.year}
                      </span>
                    </div>

                    <h3 className="mt-3 font-serif-display text-3xl leading-tight text-[var(--text)] transition-colors duration-300 group-hover:text-[var(--accent)] sm:text-4xl">
                      {project.title}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-[var(--text-secondary)]">
                      {project.subtitle}
                    </p>

                    <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
                      {project.summary}
                    </p>

                    {project.outcomes.length > 0 && (
                      <div className="mt-6 grid grid-cols-3 gap-3 border-y border-[var(--border)] py-4">
                        {project.outcomes.map((item) => (
                          <div key={item.label}>
                            <p className="font-mono-meta text-sm font-semibold text-[var(--text)] sm:text-base">
                              <AnimatedMetric value={item.value} />
                            </p>
                            <p className="mt-0.5 font-mono-meta text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                              {item.label}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap gap-1.5">
                      {project.stack.slice(0, 4).map((item) => (
                        <span
                          key={item}
                          className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5 font-mono-meta text-[11px] text-[var(--text-secondary)] transition-colors group-hover:border-[var(--border-strong)]"
                        >
                          {item}
                        </span>
                      ))}
                      {project.stack.length > 4 && (
                        <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5 font-mono-meta text-[11px] text-[var(--text-muted)]">
                          +{project.stack.length - 4} more
                        </span>
                      )}
                    </div>

                    <a
                      className="project-index-link inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)]"
                      href={projectHref(project.id)}
                      aria-label={`View project: ${project.title}`}
                    >
                      <Cpu className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-12" />
                      <span>View Project</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                  </div>
                </div>
              </TiltCard>
            </ScrollReveal>
          </Scroll3DStage>
        ))}
      </div>
    </section>
  );
};
