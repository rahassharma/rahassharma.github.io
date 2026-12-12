/** Minimal font manager for the admin's Fonts tab.
 *  Maps five font-role categories (headings / body / buttons / nav / mono) to
 *  CSS variables on :root, supports a built-in list, and accepts uploaded
 *  WOFF / WOFF2 / TTF / OTF files as base64 data URLs.
 *
 *  CSS variables (declared in src/index.css):
 *    --font-serif, --font-sans, --font-buttons, --font-nav, --font-mono
 */

export type FontCategoryKey = 'headings' | 'body' | 'buttons' | 'nav' | 'mono';

export interface FontCategory {
  key: FontCategoryKey;
  label: string;
  description: string;
  cssVar: string;          // :root CSS custom property set when this category changes
  fallbackGroup: 'Serif' | 'Sans-Serif' | 'Monospace';
}

export interface BuiltinFont {
  id: string;
  name: string;
  group: 'Serif' | 'Sans-Serif' | 'Monospace';
  stack: string;           // what gets written into the CSS variable
}

export interface UploadedFont {
  id: string;
  name: string;
  format: 'woff2' | 'woff' | 'ttf' | 'otf';
  sizeBytes: number;
  dataUrl: string;         // data: URL of the font file
  familyName: string;      // the font-family name used in @font-face / stacks
}

export interface FontSettings {
  headings: string;        // font id (built-in or uploaded)
  body: string;
  buttons: string;
  nav: string;
  mono: string;
  uploadedFonts: UploadedFont[];
}

/* ---------------- built-in list ---------------- */

export const FONT_CATEGORIES: FontCategory[] = [
  { key: 'headings', label: 'Headings',       description: 'Serif display face used for titles and project names.',
    cssVar: '--font-serif',   fallbackGroup: 'Serif' },
  { key: 'body',     label: 'Body text',      description: 'Paragraphs, descriptions and the long-form body copy.',
    cssVar: '--font-sans',    fallbackGroup: 'Sans-Serif' },
  { key: 'buttons',  label: 'Buttons',        description: 'Button and call-to-action labels.',
    cssVar: '--font-buttons', fallbackGroup: 'Sans-Serif' },
  { key: 'nav',      label: 'Navigation',     description: 'Main navigation links at the top of the page.',
    cssVar: '--font-nav',     fallbackGroup: 'Sans-Serif' },
  { key: 'mono',     label: 'Mono / meta',    description: 'Fixed-width captions, metadata and code.',
    cssVar: '--font-mono',    fallbackGroup: 'Monospace' },
];

const FALLBACK: Record<BuiltinFont['group'], string> = {
  'Serif':       'Georgia, "Times New Roman", serif',
  'Sans-Serif':  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  'Monospace':   'ui-monospace, SFMono-Regular, "JetBrains Mono", Menlo, Consolas, monospace',
};

export const BUILTIN_FONTS: BuiltinFont[] = [
  // Serif
  { id: 'instrument-serif', name: 'Instrument Serif',  group: 'Serif', stack: `'Instrument Serif', ${FALLBACK['Serif']}` },
  { id: 'playfair',         name: 'Playfair Display',  group: 'Serif', stack: `'Playfair Display', ${FALLBACK['Serif']}` },
  { id: 'crimson-pro',      name: 'Crimson Pro',       group: 'Serif', stack: `'Crimson Pro', ${FALLBACK['Serif']}` },
  { id: 'georgia',          name: 'Georgia (system)',  group: 'Serif', stack: FALLBACK['Serif'] },
  // Sans
  { id: 'plus-jakarta',     name: 'Plus Jakarta Sans', group: 'Sans-Serif', stack: `'Plus Jakarta Sans', ${FALLBACK['Sans-Serif']}` },
  { id: 'inter',            name: 'Inter',             group: 'Sans-Serif', stack: `'Inter', ${FALLBACK['Sans-Serif']}` },
  { id: 'manrope',          name: 'Manrope',           group: 'Sans-Serif', stack: `'Manrope', ${FALLBACK['Sans-Serif']}` },
  { id: 'dm-sans',          name: 'DM Sans',           group: 'Sans-Serif', stack: `'DM Sans', ${FALLBACK['Sans-Serif']}` },
  { id: 'system-sans',      name: 'System Sans',       group: 'Sans-Serif', stack: FALLBACK['Sans-Serif'] },
  // Mono
  { id: 'jetbrains-mono',   name: 'JetBrains Mono',    group: 'Monospace',  stack: `'JetBrains Mono', ${FALLBACK['Monospace']}` },
  { id: 'ibm-plex-mono',    name: 'IBM Plex Mono',     group: 'Monospace',  stack: `'IBM Plex Mono', ${FALLBACK['Monospace']}` },
  { id: 'jetbrains',        name: 'Space Mono',        group: 'Monospace',  stack: `'Space Mono', ${FALLBACK['Monospace']}` },
  { id: 'system-mono',      name: 'System Mono',       group: 'Monospace',  stack: FALLBACK['Monospace'] },
];

export const DEFAULT_FONT_SETTINGS: FontSettings = {
  headings: 'instrument-serif',
  body:     'plus-jakarta',
  buttons:  'plus-jakarta',
  nav:      'plus-jakarta',
  mono:     'jetbrains-mono',
  uploadedFonts: [],
};

/* ---------------- resolver ---------------- */

export function resolveFontStack(
  fontId: string,
  uploadedFonts: UploadedFont[] = [],
  fallbackGroup: BuiltinFont['group'] = 'Sans-Serif',
): string {
  const builtin = BUILTIN_FONTS.find((f) => f.id === fontId);
  if (builtin) return builtin.stack;
  const uploaded = uploadedFonts.find((f) => f.id === fontId);
  if (uploaded) return `'${uploaded.familyName}', ${FALLBACK[fallbackGroup]}`;
  return FALLBACK[fallbackGroup];
}

/* ---------------- apply to document ---------------- */

const UPLOAD_STYLE_ID = 'uploaded-fonts-face-rules';

export function applyFontSettingsToDocument(fonts: FontSettings | undefined | null): void {
  if (typeof document === 'undefined') return;
  const safe: FontSettings = { ...DEFAULT_FONT_SETTINGS, ...(fonts || {}) };
  safe.uploadedFonts = Array.isArray(safe.uploadedFonts) ? safe.uploadedFonts : [];

  // 1. @font-face rules for every uploaded font (idempotent — replace style tag each time).
  let styleEl = document.getElementById(UPLOAD_STYLE_ID) as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = UPLOAD_STYLE_ID;
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = safe.uploadedFonts
    .map((f) => `@font-face{font-family:'${f.familyName}';src:url(${f.dataUrl}) format('${f.format}');font-display:swap;}`)
    .join('\n');

  // 2. Push each category to its CSS variable.
  const root = document.documentElement;
  for (const cat of FONT_CATEGORIES) {
    const id = safe[cat.key];
    root.style.setProperty(cat.cssVar, resolveFontStack(id, safe.uploadedFonts, cat.fallbackGroup));
  }
}

/* ---------------- file upload ---------------- */

const MAX_FONT_BYTES = 2 * 1024 * 1024; // 2 MB
const FORMAT_FOR_EXT: Record<string, UploadedFont['format']> = {
  woff2: 'woff2',
  woff:  'woff',
  ttf:   'ttf',
  otf:   'otf',
};

export async function readFontFile(file: File): Promise<UploadedFont> {
  if (!file) throw new Error('No file was selected.');
  if (file.size === 0) throw new Error('The font file is empty.');
  if (file.size > MAX_FONT_BYTES) {
    throw new Error('The font must be under 2 MB.');
  }
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  const format = FORMAT_FOR_EXT[ext];
  if (!format) {
    throw new Error('Unsupported format. Upload a .woff2, .woff, .ttf or .otf file.');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error ?? new Error('Could not read the font file.'));
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Unexpected reader result type.'));
    };
    reader.readAsDataURL(file);
  });

  const baseName = file.name.replace(/\.[^.]+$/, '').trim() || 'Custom font';
  const id = 'uploaded-' + crypto.randomUUID().slice(0, 8);
  const familyName = baseName.replace(/[^\w ]+/g, '-').replace(/\s+/g, '-');
  return { id, name: baseName, format, sizeBytes: file.size, dataUrl, familyName };
}
