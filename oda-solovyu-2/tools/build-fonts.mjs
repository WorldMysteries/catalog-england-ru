// Собирает fonts.css из пакетов @fontsource: только кириллица и латиница,
// только те начертания, которые есть в public/assets/fonts.
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const fontsDir = path.join(root, 'public/assets/fonts');
const jobs = [
  ['lora', 'Lora', ['400', '400-italic', '500', '600']],
  ['cormorant-garamond', 'Cormorant Garamond', ['400', '500', '600', '400-italic', '500-italic']],
  ['inter', 'Inter', ['400', '500', '600']],
];
let out = '/* Шрифты издания. Файлы лежат рядом, в ../fonts; внешние запросы не нужны. */\n';
let count = 0;
for (const [pkg, family, weights] of jobs) {
  for (const w of weights) {
    const cssPath = path.join(root, 'node_modules/@fontsource', pkg, `${w}.css`);
    if (!fs.existsSync(cssPath)) { console.warn('нет файла', cssPath); continue; }
    const css = fs.readFileSync(cssPath, 'utf8');
    const re = /\/\*\s*([a-z-]+)-([a-z]+)-(\d+)-([a-z]+)\s*\*\/\s*@font-face\s*\{([\s\S]*?)\}/g;
    let m;
    while ((m = re.exec(css))) {
      const [, , subset, weight, style, body] = m;
      if (!['cyrillic', 'latin'].includes(subset)) continue;
      const file = `${pkg}-${subset}-${weight}-${style}.woff2`;
      if (!fs.existsSync(path.join(fontsDir, file))) continue;
      const range = /unicode-range:\s*([^;]+);/.exec(body)?.[1]?.trim();
      out += `@font-face{font-family:'${family}';font-style:${style === 'italic' ? 'italic' : 'normal'};font-display:swap;font-weight:${weight};src:url('../fonts/${file}') format('woff2');${range ? `unicode-range:${range};` : ''}}\n`;
      count++;
    }
  }
}
fs.writeFileSync(path.join(root, 'public/assets/css/fonts.css'), out);
console.log('fonts.css: правил', count, '·', (out.length / 1024).toFixed(1), 'КБ');
