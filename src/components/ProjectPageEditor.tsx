import { cloneElement, useEffect, useId, useRef, useState, type ReactElement } from 'react';
import { ArrowUpRight, ChevronDown, Plus, Trash2 } from 'lucide-react';
import {
  CONNECTION_LABELS,
  CONNECTION_TYPES,
  getModelSource,
  getProjectPage,
  getPublicHttpsUrl,
  getRecognitionLink,
  hasInteractiveViewer,
  hasStarterModel,
  projectHref,
  resolveProjectLineage,
  type ConnectionType,
  type ProjectConnection,
  type ProjectModelSettings,
  type ProjectPageSettings,
  type ProjectRecognition,
} from '../data/projectPages';
import type { Project } from '../data/siteData';
import { readGlbFile } from '../utils/modelUpload';

const inputClass = 'min-w-0 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none';
const addClass = 'inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full border border-[var(--border-strong)] px-3 py-1 text-xs hover:border-[var(--accent)] disabled:opacity-40';
const removeClass = 'inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] text-[var(--text-secondary)] hover:text-red-600';

function EditorField({ label, children }: { label: string; children: ReactElement<{ id?: string }> }) {
  const id = useId();
  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={id} className="block text-xs font-medium text-[var(--text-secondary)]">{label}</label>
      {cloneElement(children, { id })}
    </div>
  );
}

interface Props {
  project: Project;
  projects: Project[];
  onChange: (page: ProjectPageSettings) => void;
  onSelectProject: (id: string) => void;
  projectsSavedLocally: boolean;
}

export function ProjectPageEditor({ project, projects, onChange, onSelectProject, projectsSavedLocally }: Props) {
  const settings = getProjectPage(project);
  const model = settings.model;
  const others = projects.filter(({ id }) => id !== project.id);
  const reciprocal = resolveProjectLineage(project, projects).filter((link) => link.reciprocal);
  const linkedIds = new Set(reciprocal.map((entry) => entry.project.id));
  const uploadVersion = useRef(0);
  const latest = useRef({ settings, onChange });
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  useEffect(() => { latest.current = { settings, onChange }; }, [settings, onChange]);
  useEffect(() => () => { uploadVersion.current++; }, []);

  function changeMode(mode: ProjectModelSettings['mode']) {
    uploadVersion.current++;
    setUploading(false);
    setUploadError('');
    onChange({ ...settings, model: { ...model, mode } });
  }

  async function uploadFile(file: File) {
    const thisUpload = ++uploadVersion.current;
    setUploading(true);
    setUploadError('');
    try {
      const upload = await readGlbFile(file);
      if (thisUpload === uploadVersion.current) {
        const { settings: current, onChange: save } = latest.current;
        save({ ...current, model: { ...current.model, mode: 'upload', upload } });
      }
    } catch (error) {
      if (thisUpload === uploadVersion.current) setUploadError(error instanceof Error ? error.message : 'The model could not be added.');
    } finally {
      if (thisUpload === uploadVersion.current) setUploading(false);
    }
  }

  function updateConnection(id: string, patch: Partial<ProjectConnection>) {
    onChange({ ...settings, connections: settings.connections.map((entry) => entry.id === id ? { ...entry, ...patch } : entry) });
  }

  function updateRecognition(id: string, patch: Partial<ProjectRecognition>) {
    onChange({ ...settings, recognition: settings.recognition.map((entry) => entry.id === id ? { ...entry, ...patch } : entry) });
  }

  return (
    <details className="group/project-settings rounded-xl border border-[var(--border)] bg-[var(--surface)]">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-medium [&::-webkit-details-marker]:hidden">
        <span>Project page settings</span>
        <ChevronDown size={17} className="text-[var(--text-muted)] transition-transform group-open/project-settings:rotate-180" aria-hidden="true" />
      </summary>
      <div className="space-y-6 border-t border-[var(--border)] p-4">
        <a href={projectHref(project.id)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline">
          Preview project page <ArrowUpRight size={15} aria-hidden="true" />
        </a>
        {!projectsSavedLocally && (
          <p role="alert" className="rounded-lg border border-[var(--border-strong)] px-3 py-2 text-xs text-[var(--text-secondary)]">
            This project draft could not be saved on this device. Try a hosted model link or export a backup before refreshing.
          </p>
        )}

        <fieldset className="space-y-3">
          <legend className="mb-3 text-sm font-semibold">Interactive 3D model</legend>
          <EditorField label="Model source">
            <select className={inputClass} value={model.mode} onChange={(event) => changeMode(event.target.value as ProjectModelSettings['mode'])}>
              <option value="none">No model</option>
              {hasInteractiveViewer(project.id) && <option value="interactive">Interactive viewer (open-case, explode, labels)</option>}
              {hasStarterModel(project.id) && <option value="illustration">Built-in illustration (GLB)</option>}
              <option value="upload">Upload a GLB file</option>
              <option value="url">Use a public model link</option>
            </select>
          </EditorField>
          {model.mode === 'interactive' && (
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              The bespoke interactive viewer for this project. Includes the lid-open animation, exploded view, finish swatches and component labels.
            </p>
          )}
          {model.mode === 'illustration' && <p className="text-xs leading-relaxed text-[var(--text-secondary)]">The built-in model is illustrative, not a measured CAD file.</p>}
          {model.mode === 'upload' && (
            <>
              <EditorField label="GLB file (up to 1 MB)">
                <input
                  type="file"
                  accept=".glb,model/gltf-binary"
                  className={`${inputClass} file:mr-3 file:cursor-pointer file:font-medium file:text-[var(--accent)]`}
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0];
                    if (file) void uploadFile(file);
                    event.currentTarget.value = '';
                  }}
                  disabled={uploading}
                />
              </EditorField>
              {uploading && <p role="status" className="text-xs text-[var(--text-secondary)]">Reading model file...</p>}
              {uploadError && <p role="alert" className="text-xs text-red-700 dark:text-red-400">{uploadError}</p>}
              {model.upload && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="min-w-0 break-all">{model.upload.name}</span>
                  <button type="button" className="cursor-pointer underline underline-offset-2" onClick={() => onChange({ ...settings, model: { ...model, upload: undefined } })}>Remove file</button>
                </div>
              )}
            </>
          )}
          {model.mode === 'url' && (
            <>
              <EditorField label="Public model URL (HTTPS)">
                <input type="url" className={inputClass} placeholder="https://example.com/model.glb" value={model.url ?? ''} onChange={(event) => onChange({ ...settings, model: { ...model, url: event.target.value } })} />
              </EditorField>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Use a direct GLB link, not a preview page. The host must allow browsers to read the model (CORS).
              </p>
              {model.url && !getPublicHttpsUrl(model.url) && <p className="text-xs text-red-700 dark:text-red-400" role="status">Enter a valid public HTTPS URL.</p>}
            </>
          )}
          {model.mode !== 'none' && (
            <EditorField label="Model caption (optional)">
              <input className={inputClass} value={model.caption ?? ''} onChange={(event) => onChange({ ...settings, model: { ...model, caption: event.target.value } })} />
            </EditorField>
          )}
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            {getModelSource(project.id, model) ? 'The model will appear on the project page.' : 'The page shows the cover photo until a model is set.'}{' '}
            Publish your draft to make the change public.
          </p>
        </fieldset>

        <fieldset className="space-y-3 border-t border-[var(--border)] pt-3">
          <legend className="pr-2 text-sm font-semibold">Project lineage</legend>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">Choose a precursor, successor, or merged project. The reverse link is shown on the other project automatically.</p>
          {settings.connections.map((entry, index) => (
            <div key={entry.id} className="space-y-3 rounded-lg border border-[var(--border)] p-3">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-medium">Relationship {index + 1}</span>
                <button type="button" className={removeClass} aria-label={`Remove relationship ${index + 1}`} onClick={() => onChange({ ...settings, connections: settings.connections.filter(({ id }) => id !== entry.id) })}><Trash2 size={14} /></button>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <EditorField label="Linked project">
                  <select className={inputClass} value={others.some(({ id }) => id === entry.projectId) ? entry.projectId : ''} onChange={(event) => updateConnection(entry.id, { projectId: event.target.value })}>
                    <option value="">Select a project</option>
                    {others.map((other) => (
                      <option key={other.id} value={other.id} disabled={other.id !== entry.projectId && (linkedIds.has(other.id) || settings.connections.some((connection) => connection.id !== entry.id && connection.projectId === other.id))}>{other.title}</option>
                    ))}
                  </select>
                </EditorField>
                <EditorField label="Relationship type">
                  <select className={inputClass} value={entry.type} onChange={(event) => updateConnection(entry.id, { type: event.target.value as ConnectionType })}>
                    {CONNECTION_TYPES.map((type) => <option key={type} value={type}>{CONNECTION_LABELS[type]}</option>)}
                  </select>
                </EditorField>
              </div>
              <EditorField label="Relationship note (optional)">
                <textarea rows={2} className={inputClass} value={entry.note} onChange={(event) => updateConnection(entry.id, { note: event.target.value })} />
              </EditorField>
            </div>
          ))}
          {reciprocal.map((item) => (
            <p key={item.project.id} className="text-xs text-[var(--text-secondary)]">
              {CONNECTION_LABELS[item.type]}: {item.project.title}.{' '}
              <button type="button" className="cursor-pointer text-[var(--accent)] underline underline-offset-2" onClick={() => onSelectProject(item.project.id)}>Edit on {item.project.title}</button>
            </p>
          ))}
          <button
            type="button"
            className={addClass}
            disabled={settings.connections.some((entry) => !entry.projectId || !others.some(({ id }) => id === entry.projectId)) || !others.some(({ id }) => !linkedIds.has(id) && !settings.connections.some((entry) => entry.projectId === id))}
            onClick={() => onChange({ ...settings, connections: [...settings.connections, { id: `link-${Date.now()}`, projectId: '', type: 'precursor', note: '' }] })}
          >
            <Plus size={14} aria-hidden="true" /> Add relationship
          </button>
        </fieldset>

        <fieldset className="space-y-3 border-t border-[var(--border)] pt-3">
          <legend className="pr-2 text-sm font-semibold">Achievements &amp; recognition</legend>
          {settings.recognition.map((entry, index) => (
            <div key={entry.id} className="space-y-2 rounded-lg border border-[var(--border)] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium">Recognition {index + 1}</span>
                <button type="button" className={removeClass} aria-label={`Remove recognition ${index + 1}`} onClick={() => onChange({ ...settings, recognition: settings.recognition.filter(({ id }) => id !== entry.id) })}><Trash2 size={14} /></button>
              </div>
              <EditorField label="Recognition title">
                <input className={inputClass} placeholder="Conference, award, or milestone" value={entry.title} onChange={(event) => updateRecognition(entry.id, { title: event.target.value })} />
              </EditorField>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_6rem]">
                <EditorField label="Recognition status"><input className={inputClass} placeholder="e.g. Poster accepted" value={entry.status} onChange={(event) => updateRecognition(entry.id, { status: event.target.value })} /></EditorField>
                <EditorField label="Recognition year"><input className={inputClass} value={entry.year} onChange={(event) => updateRecognition(entry.id, { year: event.target.value })} /></EditorField>
              </div>
              <EditorField label="Recognition details"><textarea rows={2} className={inputClass} value={entry.description} onChange={(event) => updateRecognition(entry.id, { description: event.target.value })} /></EditorField>
              <EditorField label="Source link (optional)">
                <input className={inputClass} placeholder="HTTPS link, #publications, or #honors" value={entry.link ?? ''} onChange={(event) => updateRecognition(entry.id, { link: event.target.value })} />
              </EditorField>
              {entry.link && !getRecognitionLink(entry.link) && <p className="text-xs text-red-700 dark:text-red-400">Use an HTTPS link, #publications, or #honors.</p>}
            </div>
          ))}
          <button type="button" className={addClass} onClick={() => onChange({ ...settings, recognition: [...settings.recognition, { id: `recognition-${Date.now()}`, title: '', year: '', status: '', description: '' }] })}>
            <Plus size={14} aria-hidden="true" /> Add recognition
          </button>
        </fieldset>
      </div>
    </details>
  );
}