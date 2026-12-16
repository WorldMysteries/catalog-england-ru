import { PAGE_META_LIST, PAGE_META_MAP, TOC_GROUPS, TOTAL_READING_CHAPTERS, getPrevNext } from './meta';
import { PART_1_CONTENT } from './part1';
import { PART_2_CONTENT } from './part2';
import { PART_3_CONTENT } from './part3';
import { REFERENCE_CONTENT } from './reference';
import type { BookPageFull } from './types';

export { PAGE_META_LIST, PAGE_META_MAP, TOC_GROUPS, TOTAL_READING_CHAPTERS, getPrevNext };

const ALL_BODY_CONTENT = {
  ...PART_1_CONTENT,
  ...PART_2_CONTENT,
  ...PART_3_CONTENT,
  ...REFERENCE_CONTENT
};

export const FULL_PAGES: Record<string, BookPageFull> = Object.fromEntries(
  PAGE_META_LIST.map((meta) => {
    const content = ALL_BODY_CONTENT[meta.slug] || { bodyHtml: '' };
    return [
      meta.slug,
      {
        ...meta,
        bodyHtml: content.bodyHtml,
        footnotes: content.footnotes
      }
    ];
  })
);

export const HERO_SVG_HTML = `
<svg viewBox="0 0 420 270" role="img" aria-label="Сцена Друри-Лейн: театральный занавес, ширма, канделябр и перо">
  <rect x="0" y="0" width="420" height="270" rx="6" fill="var(--svg-sky)" />
  <!-- Georgian proscenium arch and panelling -->
  <path d="M22 246 V48 Q210 12 398 48 V246" fill="none" stroke="var(--svg-ink)" stroke-width="2" opacity="0.7" />
  <path d="M36 246 V58 Q210 26 384 58 V246 Z" fill="var(--bg-elevated)" stroke="var(--svg-arch)" stroke-width="1.5" />
  <!-- Stage floor boards -->
  <path d="M36 218 H384 V246 H36 Z" fill="var(--svg-arch)" opacity="0.55" />
  <line x1="36" y1="218" x2="384" y2="218" stroke="var(--svg-ink)" stroke-width="1.5" opacity="0.7" />
  <line x1="115" y1="218" x2="88" y2="246" stroke="var(--svg-ink)" stroke-width="1" opacity="0.3" />
  <line x1="210" y1="218" x2="210" y2="246" stroke="var(--svg-ink)" stroke-width="1" opacity="0.3" />
  <line x1="305" y1="218" x2="332" y2="246" stroke="var(--svg-ink)" stroke-width="1" opacity="0.3" />
  <!-- Famous Three-Panel Folding Screen (Centerpiece of Act IV Sc 3) -->
  <g stroke="var(--svg-ink)" stroke-width="1.5">
    <polygon points="158,108 196,100 196,214 158,218" fill="var(--bg-subtle)" />
    <polygon points="196,100 236,108 236,218 196,214" fill="var(--bg)" />
    <polygon points="236,108 272,102 272,214 236,218" fill="var(--bg-subtle)" />
    <rect x="164" y="116" width="26" height="86" fill="none" stroke="var(--svg-gold)" stroke-width="1" opacity="0.8" />
    <rect x="202" y="114" width="28" height="90" fill="none" stroke="var(--svg-gold)" stroke-width="1" opacity="0.8" />
    <rect x="242" y="116" width="24" height="86" fill="none" stroke="var(--svg-gold)" stroke-width="1" opacity="0.8" />
  </g>
  <!-- Silhouette peeking / slipper shadow beside the screen -->
  <path d="M272 214 q14 -2 19 -14 q-8 2 -19 4 Z" fill="var(--svg-ink)" opacity="0.65" />
  <!-- Georgian Tea Table & Candlestick + Quill on the right -->
  <g>
    <line x1="322" y1="176" x2="322" y2="218" stroke="var(--svg-ink)" stroke-width="2" />
    <path d="M308 218 Q322 212 336 218" fill="none" stroke="var(--svg-ink)" stroke-width="2" />
    <ellipse cx="322" cy="176" rx="28" ry="5" fill="var(--bg-subtle)" stroke="var(--svg-ink)" stroke-width="1.4" />
    <!-- Candlestick -->
    <rect x="319" y="156" width="6" height="19" fill="var(--svg-gold)" />
    <rect x="314" y="173" width="16" height="3" rx="1" fill="var(--svg-gold)" />
    <rect x="320.5" y="142" width="3" height="14" fill="var(--bg-elevated)" stroke="var(--svg-ink)" stroke-width="0.8" />
    <path d="M322 132 q4 5 0 9 q-4 -4 0 -9 Z" fill="var(--svg-accent)" />
    <!-- Inkwell and feather quill -->
    <path d="M300 173 L305 166 H311 L314 173 Z" fill="var(--svg-ink)" />
    <path d="M307 167 Q313 148 326 140 Q318 153 310 167 Z" fill="var(--svg-accent)" opacity="0.85" />
  </g>
  <!-- Parted Theatre Curtains -->
  <path d="M36 58 Q92 92 78 164 Q64 202 36 218 Z" fill="var(--svg-accent)" opacity="0.88" />
  <path d="M384 58 Q328 92 342 164 Q356 202 384 218 Z" fill="var(--svg-accent)" opacity="0.88" />
  <path d="M36 58 Q130 78 210 56 Q290 78 384 58 L384 48 Q210 24 36 48 Z" fill="var(--svg-accent)" />
  <!-- Proscenium Crest -->
  <circle cx="210" cy="46" r="10" fill="var(--bg-elevated)" stroke="var(--svg-gold)" stroke-width="1.5" />
  <text x="210" y="49.5" text-anchor="middle" font-family="Georgia, serif" font-size="9" font-weight="bold" fill="var(--svg-accent)">1777</text>
</svg>
`;
