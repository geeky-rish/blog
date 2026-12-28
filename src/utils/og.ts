import { Resvg } from '@resvg/resvg-js';
import { SITE } from '../config/site';

interface OgCardOptions {
  title: string;
  eyebrow?: string;
  description?: string;
  footerMeta?: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapText(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else if (lines.length < maxLines - 1) {
      if (current) lines.push(current);
      current = word;
    } else {
      lines.push(current ? `${current}…` : `${word}…`);
      current = '';
      break;
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  return lines;
}

/**
 * Generates a crisp Swiss-editorial 1200x630 PNG Open Graph image at build time
 * without external font downloads or runtime services.
 */
export function renderOgImagePng(options: OgCardOptions): Uint8Array {
  const width = 1200;
  const height = 630;
  const titleLines = wrapText(options.title, 34, 3);
  const descLines = options.description ? wrapText(options.description, 64, 3) : [];

  const eyebrow = escapeXml((options.eyebrow ?? SITE.heroLabel).toUpperCase());
  const footerMeta = escapeXml(options.footerMeta ?? SITE.domain);
  const wordmark = escapeXml(SITE.wordmark);
  const identity = escapeXml(SITE.secondaryIdentity);

  const titleSize = titleLines.length >= 3 ? 56 : titleLines.length === 2 ? 64 : 70;
  const titleLineHeight = Math.round(titleSize * 1.15);
  const titleStartY = 215;

  const titleSvg = titleLines
    .map(
      (line, idx) =>
        `<text x="88" y="${titleStartY + idx * titleLineHeight}" font-family="Georgia, 'Times New Roman', serif" font-size="${titleSize}" font-weight="500" fill="#1C1B18" letter-spacing="-0.02em">${escapeXml(line)}</text>`,
    )
    .join('\n');

  const descStartY = titleStartY + titleLines.length * titleLineHeight + 22;
  const descSvg = descLines
    .map(
      (line, idx) =>
        `<text x="88" y="${descStartY + idx * 36}" font-family="Segoe UI, Arial, sans-serif" font-size="24" fill="#5C5A52">${escapeXml(line)}</text>`,
    )
    .join('\n');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="${width}" height="${height}" fill="#FAF8F4"/>
  <rect x="44" y="44" width="${width - 88}" height="${height - 88}" fill="none" stroke="#E4E0D6" stroke-width="1.5"/>
  <rect x="88" y="96" width="38" height="3" fill="#3B5240"/>
  <text x="140" y="103" font-family="Consolas, 'Courier New', monospace" font-size="16" letter-spacing="0.14em" fill="#3B5240">${eyebrow}</text>
  ${titleSvg}
  ${descSvg}
  <line x1="88" y1="504" x2="${width - 88}" y2="504" stroke="#E4E0D6" stroke-width="1.5"/>
  <text x="88" y="546" font-family="Georgia, 'Times New Roman', serif" font-size="30" font-weight="500" fill="#1C1B18">${wordmark}</text>
  <text x="342" y="544" font-family="Segoe UI, Arial, sans-serif" font-size="18" fill="#5C5A52">${identity}</text>
  <text x="${width - 88}" y="544" text-anchor="end" font-family="Consolas, 'Courier New', monospace" font-size="17" fill="#706D64">${footerMeta}</text>
</svg>`;

  const resvg = new Resvg(svg, {
    fitTo: {
      mode: 'width',
      value: width,
    },
  });

  return resvg.render().asPng();
}
