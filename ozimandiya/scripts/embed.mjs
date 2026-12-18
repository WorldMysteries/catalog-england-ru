/**
 * Собирает главную страницу издания в самодостаточный файл:
 * встраивает общую таблицу стилей и скрипт читальни внутрь index.html.
 * Остальные страницы подключают те же файлы снаружи.
 * Запуск: node scripts/embed.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const css = readFileSync(join(root, 'public/styles.css'), 'utf8');
const js = readFileSync(join(root, 'public/reader.js'), 'utf8');
const indexPath = join(root, 'index.html');
let html = readFileSync(indexPath, 'utf8');

const cssRe = /(<style id="edition-css">)[\s\S]*?(<\/style>)/;
const jsRe = /(<script id="edition-js">)[\s\S]*?(<\/script>)/;

if (!cssRe.test(html) || !jsRe.test(html)) {
  console.error('В index.html не найдены блоки edition-css / edition-js');
  process.exit(1);
}
if (/<\/style>/i.test(css) || /<\/script>/i.test(js)) {
  console.error('Встраиваемый код содержит закрывающие теги');
  process.exit(1);
}

html = html.replace(cssRe, (_, open, close) => `${open}\n${css}\n${close}`);
html = html.replace(jsRe, (_, open, close) => `${open}\n${js}\n${close}`);
writeFileSync(indexPath, html, 'utf8');

console.log(
  'index.html собран: CSS ' + (css.length / 1024).toFixed(1) + ' КБ, JS ' + (js.length / 1024).toFixed(1) + ' КБ'
);
