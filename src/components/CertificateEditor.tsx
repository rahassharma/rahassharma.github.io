import { useId, useState } from 'react';
import { FileText, Trash2 } from 'lucide-react';
import type { CertificateFile } from '../data/siteData';
import { readPdfFile } from '../utils/pdfUpload';

const inputCls =
  'w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none file:mr-3 file:cursor-pointer file:font-medium file:text-[var(--accent)]';

interface Props {
  certificate?: CertificateFile;
  onChange: (certificate: CertificateFile | undefined) => void;
  label?: string;
}

/** A single uploaded-PDF certificate control — reused for both an entry's main
 *  certificate and each of its individual level certificates. Same upload
 *  mechanism as the 3D model's GLB upload, swapped for readPdfFile. */
export function CertificateEditor({ certificate, onChange, label = 'Certificate (PDF)' }: Props) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileId = useId();

  async function upload(file: File) {
    setUploading(true);
    setError('');
    try {
      const cert = await readPdfFile(file);
      onChange(cert);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The certificate could not be added.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-1.5">
      <label htmlFor={fileId} className="block text-xs font-medium text-[var(--text-secondary)]">{label}</label>
      {certificate ? (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2">
          <a
            href={certificate.dataUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-w-0 items-center gap-1.5 text-sm text-[var(--accent)] hover:underline"
          >
            <FileText size={14} className="shrink-0" aria-hidden="true" />
            <span className="truncate">{certificate.name}</span>
          </a>
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="shrink-0 text-[var(--text-muted)] hover:text-red-600 cursor-pointer"
            aria-label="Remove certificate"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ) : (
        <input
          id={fileId}
          type="file"
          accept=".pdf,application/pdf"
          disabled={uploading}
          className={inputCls}
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            if (file) void upload(file);
            event.currentTarget.value = '';
          }}
        />
      )}
      {uploading && <p role="status" className="text-xs text-[var(--text-secondary)]">Reading certificate file...</p>}
      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
