/**
 * Сборка автономной главной страницы:
 * вшивает шрифты, стили, скрипты, полный текст романа и дублёры
 * вспомогательных разделов в index.html (из scripts/index.template.html),
 * чтобы издание читалось даже когда сервер отдаёт один файл.
 * Запуск: node scripts/bake-index.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

let html = read('scripts/index.template.html');

/* ---------- шрифты + стили ---------- */

const fontsCss = read('public/assets/fonts.css')
  .replace(/url\('fonts\//g, "url('assets/fonts/");

const styleCss = read('public/assets/style.css')
  .replace(/@import\s+url\('fonts\.css'\);\s*/, '');

html = html.replace(
  '<link rel="stylesheet" href="assets/style.css">',
  () => `<style>\n${fontsCss}\n${styleCss}\n</style>`,
);

/* ---------- скрипты + текст романа ---------- */

const chaptersJs = read('public/assets/chapters.js');
const appJs = read('public/assets/app.js');
const bookText = read('scripts/.book-text.json')
  .replace(/<\//g, '<\\/'); // защита от преждевременного закрытия тега

const inlineScripts = `<script>
window.SS_TEXT = ${bookText};
</script>
<script>
${chaptersJs}
</script>
<script>
${appJs}
</script>`;

html = html.replace('</body>', () => `${inlineScripts}\n</body>`);

/* убрать внешние скрипты из head — их роль берут на себя встроенные */
html = html.replace(
  /<script src="assets\/chapters\.js" defer><\/script>\s*\n?\s*<script src="assets\/app\.js" defer><\/script>\s*\n?/,
  () => '',
);

/* ---------- дублёры вспомогательных разделов ---------- */

function extractDoc(file) {
  const src = read(file);
  const m = src.match(/<main class="(?:doc|reader)">([\s\S]*?)<\/main>/);
  if (!m) throw new Error(`Не найден .doc в ${file}`);
  return m[1];
}
for (const [file, id] of [
  ['public/personazhi.html', 'ov-personazhi'],
  ['public/o-knige.html', 'ov-o-knige'],
  ['public/notes.html', 'ov-notes'],
]) {
  const content = extractDoc(file);
  const needle = `<div id="${id}" hidden></div>`;
  if (!html.includes(needle)) throw new Error(`В шаблоне нет ${needle}`);
  html = html.replace(needle, () => `<div id="${id}" hidden>${content}</div>`);
}

fs.writeFileSync(path.join(ROOT, 'index.html'), html, 'utf8');

console.log('index.html собран:', Math.round(html.length / 1024), 'KB');
console.log('стили:', html.includes('<style>') ? 'вшиты' : 'НЕТ!',
  '| текст романа:', html.includes('SS_TEXT') ? 'вшит' : 'НЕТ!',
  '| дублёры:', (html.match(/<div id="ov-[a-z-]+" hidden>/g) || []).length === 0 ? 'вшиты' : 'НЕ ВШИТЫ');
