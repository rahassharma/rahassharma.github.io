import type { CertificateFile } from '../data/siteData';

// Certificates are stored as base64 data URLs inside the same localStorage
// blob as everything else, so the cap is tighter than a typical PDF scan —
// keep it modest and tell the admin to compress/re-scan a bigger file.
const MAX_BYTES = 2 * 1024 * 1024; // 2 MB
const PDF_MIME = 'application/pdf';

/** Read a user-picked .pdf file into a CertificateFile (name + data URL),
 *  suitable for storing in DetailPage.certificate or a LevelEntry.certificate.
 *  Validates extension, size, and the "%PDF" magic header so a wrong file type
 *  is rejected before it's saved. */
export async function readPdfFile(file: File): Promise<CertificateFile> {
  if (!file) throw new Error('No file was selected.');
  const name = file.name || 'certificate.pdf';
  if (!/\.pdf$/i.test(name)) {
    throw new Error('The file must be a .pdf document.');
  }
  if (file.size === 0) throw new Error('The certificate file is empty.');
  if (file.size > MAX_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(2);
    throw new Error(`The certificate is ${mb} MB. The limit is 2 MB — try re-scanning at a lower resolution or compressing it.`);
  }

  // Read the first 4 bytes as a magic-number sanity check.
  const header = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  const magic = String.fromCharCode(...header);
  if (magic !== '%PDF') {
    throw new Error('The file does not look like a PDF (missing "%PDF" magic header).');
  }

  // Read the whole file as a base64 data URL.
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error ?? new Error('Could not read the certificate file.'));
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Unexpected reader result type.'));
        return;
      }
      if (result.startsWith('data:' + PDF_MIME + ';base64,')) {
        resolve(result);
      } else {
        const marker = ';base64,';
        const i = result.indexOf(marker);
        if (i < 0) {
          reject(new Error('The certificate could not be encoded as base64.'));
          return;
        }
        resolve('data:' + PDF_MIME + marker + result.slice(i + marker.length));
      }
    };
    reader.readAsDataURL(file);
  });

  return { name, dataUrl };
}
