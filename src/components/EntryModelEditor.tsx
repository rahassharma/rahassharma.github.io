import { useId, useState } from 'react';
import type { EntryKind } from '../data/entryPages';
import { getEntryModel } from '../data/entryModels';
import type { EntryModelMode, EntryModelSettings } from '../data/siteData';
import { readGlbFile } from '../utils/modelUpload';

const inputClass =
  'w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none';

interface Props {
  kind: EntryKind;
  model?: EntryModelSettings;
  onChange: (model: EntryModelSettings) => void;
}

/**
 * "3D exhibit" admin control for a honor or publication's dedicated page —
 * ported from the reference design's RecordModelEditor. Offers the same
 * sources (illustration / upload / public URL), minus the authored-JS-scene
 * mode, which needs a bespoke Three.js renderer rather than the shared
 * <model-viewer>-based ProjectModelViewer already used across this site.
 */
export function EntryModelEditor({ kind, model = { mode: 'none' }, onChange }: Props) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const sourceId = useId();
  const urlId = useId();
  const captionId = useId();
  const available = getEntryModel(kind, model);

  async function upload(file: File) {
    setUploading(true);
    setError('');
    try {
      const upload = await readGlbFile(file);
      onChange({ ...model, mode: 'upload', upload });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The model could not be added.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-3 border-t border-[var(--border)] pt-3.5">
      <p className="font-mono-meta text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
        3D exhibit
      </p>
      <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
        Optional interactive model on the dedicated {kind === 'honors' ? 'honor' : 'publication'} page. The viewer loads only when requested.
      </p>

      <div className="space-y-1.5">
        <label htmlFor={sourceId} className="block font-mono-meta text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
          3D model source
        </label>
        <select
          id={sourceId}
          className={inputClass}
          value={model.mode}
          onChange={(event) => {
            const mode = event.target.value as EntryModelMode;
            setError('');
            onChange({ ...model, mode });
          }}
        >
          <option value="none">No model</option>
          {kind === 'honors' && <option value="illustration">Built-in honor seal (illustration)</option>}
          <option value="upload">Upload a GLB file</option>
          <option value="url">Use a public model link</option>
        </select>
      </div>

      {model.mode === 'upload' && (
        <div className="space-y-2">
          <label className="block font-mono-meta text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]" htmlFor={`${sourceId}-file`}>
            GLB file (up to 1 MB)
          </label>
          <input
            id={`${sourceId}-file`}
            type="file"
            accept=".glb,model/gltf-binary"
            className={`${inputClass} file:mr-3 file:cursor-pointer file:font-medium file:text-[var(--accent)]`}
            disabled={uploading}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              if (file) void upload(file);
              event.currentTarget.value = '';
            }}
          />
          {uploading && <p role="status" className="text-xs text-[var(--text-secondary)]">Reading model file...</p>}
          {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
          {model.upload && <p className="break-all text-xs text-[var(--text-secondary)]">{model.upload.name}</p>}
        </div>
      )}

      {model.mode === 'url' && (
        <div className="space-y-1.5">
          <label htmlFor={urlId} className="block font-mono-meta text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
            Public model URL (HTTPS)
          </label>
          <input
            id={urlId}
            type="url"
            className={inputClass}
            placeholder="https://example.com/model.glb"
            value={model.url ?? ''}
            onChange={(event) => onChange({ ...model, url: event.target.value })}
          />
          <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
            Use a direct GLB link with browser CORS access, not a preview page.
          </p>
        </div>
      )}

      {model.mode !== 'none' && (
        <div className="space-y-1.5">
          <label htmlFor={captionId} className="block font-mono-meta text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
            Model caption
          </label>
          <input
            id={captionId}
            className={inputClass}
            value={model.caption ?? ''}
            onChange={(event) => onChange({ ...model, caption: event.target.value })}
          />
        </div>
      )}

      <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
        {available.src ? 'A 3D exhibit is configured for this page.' : 'No 3D exhibit will be shown.'} Publish your draft to make changes public.
      </p>
    </div>
  );
}
