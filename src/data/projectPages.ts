import type { Project } from './siteData';

export const CONNECTION_TYPES = ['precursor', 'successor', 'merged-with'] as const;
export type ConnectionType = typeof CONNECTION_TYPES[number];

export const CONNECTION_LABELS: Record<ConnectionType, string> = {
  precursor: 'Precursor',
  successor: 'Successor',
  'merged-with': 'Merged with',
};

const REVERSE_CONNECTION: Record<ConnectionType, ConnectionType> = {
  precursor: 'successor',
  successor: 'precursor',
  'merged-with': 'merged-with',
};

export interface ProjectConnection {
  id: string;
  projectId: string;
  type: ConnectionType;
  note: string;
}

export interface ProjectRecognition {
  id: string;
  title: string;
  year: string;
  status: string;
  description: string;
  link?: string;
}

export interface ModelUpload {
  name: string;
  dataUrl: string;
}

export interface ProjectModelSettings {
  mode: 'interactive' | 'illustration' | 'upload' | 'url' | 'none';
  url?: string;
  upload?: ModelUpload;
  caption?: string;
}

/** Projects that have a bespoke interactive HTML viewer under public/models/<slug>.html. */
const INTERACTIVE_VIEWERS = new Map<string, string>([
  ['astra', 'astra.html'],
]);

function normalizeId(projectId: string) {
  return (projectId || '').trim().toLowerCase();
}

export function hasInteractiveViewer(projectId: string) {
  return INTERACTIVE_VIEWERS.has(normalizeId(projectId));
}

function interactiveFileFor(projectId: string): string | undefined {
  const id = normalizeId(projectId);
  if (INTERACTIVE_VIEWERS.has(id)) return INTERACTIVE_VIEWERS.get(id);
  // Fallback: anything that looks like ASTRA keeps the ASTRA viewer, so the admin
  // dropdown's "Interactive viewer" option always resolves to something real on
  // this account's starter project — even after renames.
  if (/astra/.test(id)) return 'astra.html';
  return undefined;
}

export interface ProjectPageSettings {
  model: ProjectModelSettings;
  connections: ProjectConnection[];
  recognition: ProjectRecognition[];
}

const STARTER_PAGES = new Map<string, ProjectPageSettings>([
  ['astra', {
    model: { mode: 'interactive' },
    connections: [{
      id: 'astra-soilsense',
      projectId: 'soilsense',
      type: 'precursor',
      note: 'SoilSense established the low-cost sensing and calibration work that informed ASTRA.',
    }],
    recognition: [
      {
        id: 'astra-indicon',
        title: 'IEEE INDICON',
        year: '2026',
        status: 'Full technical paper accepted',
        description: 'Accepted for publication in IEEE Xplore after double-blind review. Sole author.',
        link: '#publications',
      },
      {
        id: 'astra-ncsc',
        title: "National Children's Science Congress",
        year: '2026-27',
        status: 'Active participant',
        description: 'Deploying the precision irrigation prototype for supervised agricultural field trials.',
        link: '#honors',
      },
    ],
  }],
  ['aarogya-kavach', {
    model: { mode: 'illustration' },
    connections: [],
    recognition: [
      {
        id: 'kavach-ghtc',
        title: 'IEEE Global Humanitarian Technology Conference',
        year: '2026',
        status: 'Poster accepted',
        description: 'Sole author. Attendance declined due to age and travel constraints.',
        link: '#publications',
      },
      {
        id: 'kavach-ssci',
        title: 'IEEE SSCI',
        year: '2026',
        status: 'Late-breaking paper accepted, then withdrawn',
        description: 'Withdrawn because the late-breaking track was non-archival.',
        link: '#publications',
      },
    ],
  }],
  ['soilsense', {
    model: { mode: 'illustration' },
    connections: [],
    recognition: [{
      id: 'soilsense-rsbvp',
      title: 'Rashtriya Bal Vaigyanik Pradarshani',
      year: '2024',
      status: 'National selection',
      description: 'The SoilSense hardware prototype was selected for the national science exhibition.',
      link: '#honors',
    }],
  }],
]);

const EMPTY_PAGE: ProjectPageSettings = {
  model: { mode: 'none' },
  connections: [],
  recognition: [],
};

export function hasStarterModel(projectId: string) {
  return STARTER_PAGES.has(projectId);
}

export function getProjectPage(project: Project): ProjectPageSettings {
  // Existing snapshots get starter data; an explicitly empty list stays empty.
  if (!project.page) return STARTER_PAGES.get(project.id) ?? EMPTY_PAGE;

  return {
    model: project.page.model ?? EMPTY_PAGE.model,
    recognition: Array.isArray(project.page.recognition) ? project.page.recognition : [],
    connections: Array.isArray(project.page.connections)
      ? project.page.connections.filter((entry) => entry && CONNECTION_TYPES.includes(entry.type))
      : [],
  };
}

export function projectHref(id: string) {
  return `#/projects/${encodeURIComponent(id)}`;
}

export function projectIdFromHash(hash: string): string | null {
  if (!hash.startsWith('#/projects/')) return null;
  try {
    return decodeURIComponent(hash.slice('#/projects/'.length).replace(/\/$/, ''));
  } catch {
    return '';
  }
}

export function resolveProjectLineage(project: Project, projects: Project[]) {
  const links: { project: Project; type: ConnectionType; note: string; reciprocal: boolean }[] = [];
  const seen = new Set<string>([project.id]);
  const byId = new Map(projects.map((entry) => [entry.id, entry]));

  for (const connection of getProjectPage(project).connections) {
    const linkedProject = byId.get(connection.projectId);
    if (!linkedProject || seen.has(linkedProject.id)) continue;
    seen.add(linkedProject.id);
    links.push({ project: linkedProject, type: connection.type, note: connection.note, reciprocal: false });
  }

  for (const other of projects) {
    if (seen.has(other.id)) continue;
    const reverse = getProjectPage(other).connections.find((entry) => entry.projectId === project.id);
    if (reverse) {
      seen.add(other.id);
      links.push({ project: other, type: REVERSE_CONNECTION[reverse.type], note: reverse.note, reciprocal: true });
    }
  }

  return links.sort((a, b) => CONNECTION_TYPES.indexOf(a.type) - CONNECTION_TYPES.indexOf(b.type));
}

export function getPublicHttpsUrl(value?: string) {
  if (!value?.trim()) return undefined;
  try {
    const url = new URL(value.trim());
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
  } catch {
    return undefined;
  }
}

export function getModelSource(projectId: string, model: ProjectModelSettings) {
  if (model.mode === 'interactive') {
    const file = interactiveFileFor(projectId);
    if (file) return `${import.meta.env.BASE_URL}models/${file}`;
  }
  if (model.mode === 'illustration' && hasStarterModel(projectId)) {
    return `${import.meta.env.BASE_URL}models/${projectId}.glb`;
  }
  if (model.mode === 'upload' && model.upload?.dataUrl?.startsWith('data:model/gltf-binary;base64,')) {
    return model.upload.dataUrl;
  }
  if (model.mode === 'url') return getPublicHttpsUrl(model.url);
}

export function getRecognitionLink(value?: string) {
  const link = value?.trim();
  return link === '#honors' || link === '#publications' ? link : getPublicHttpsUrl(link);
}