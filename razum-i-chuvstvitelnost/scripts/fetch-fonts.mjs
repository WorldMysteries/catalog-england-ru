/**
 * Одноразовый инструмент: скачивает woff2-файлы (кириллица + латиница)
 * для Playfair Display и Literata и пишет public/assets/fonts.css
 * с локальными путями. Запуск: node scripts/fetch-fonts.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const FONTS_DIR = path.join(ROOT, 'public', 'assets', 'fonts');
const css = fs.readFileSync('/tmp/fonts/css.txt', 'utf8');

// Разбираем блоки @font-face вместе с комментариями-подмножествами
const blocks = [];
const re = /\/\*\s*([a-z-]+)\s*\*\/\s*@font-face\s*{([^}]+)}/g;
for (const m of css.matchAll(re)) {
  const subset = m[1];
  const body = m[2];
  if (!['cyrillic', 'latin'].includes(subset)) continue;
  const get = (k) => (body.match(new RegExp(`${k}:\\s*([^;]+);`)) || [])[1]?.trim();
  const family = get('font-family').replace(/['"]/g, '');
  const style = get('font-style');
  const weight = get('font-weight');
  const url = get('src').match(/url\((https:[^)]+)\)/)[1];
  blocks.push({ subset, family, style, weight, url });
}

console.log('Подходящих начертаний:', blocks.length);
fs.mkdirSync(FONTS_DIR, { recursive: true });

let out = `/* Самодостаточные шрифты издания (woff2, локально) */\n`;
const seen = new Map();
for (const b of blocks) {
  const slug = `${b.family.toLowerCase().replace(/\s+/g, '-')}-${b.weight}-${b.style}-${b.subset}`;
  const file = `${slug}.woff2`;
  const dest = path.join(FONTS_DIR, file);
  if (!seen.has(file)) {
    const res = await fetch(b.url);
    if (!res.ok) throw new Error(`HTTP ${res.status} для ${b.url}`);
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(dest, buf);
    seen.set(file, buf.length);
  }
  out += `@font-face{font-family:'${b.family}';font-style:${b.style};font-weight:${b.weight};font-display:swap;src:url('fonts/${file}') format('woff2');unicode-range:${b.subset === 'cyrillic' ? 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116' : 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'};}\n`;
}
fs.writeFileSync(path.join(ROOT, 'public', 'assets', 'fonts.css'), out, 'utf8');
console.log('Скачано файлов:', seen.size);
console.log('Общий размер шрифтов:', Math.round([...seen.values()].reduce((a, b) => a + b, 0) / 1024), 'KB');
