/* Проверка собранного сайта dist/: существование всех локальных ссылок
   и наличия ключевых элементов, нужных общему скрипту. */
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
const voidTags = new Set(['meta', 'link', 'img', 'br', 'hr', 'input', 'source', 'path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse', 'use', 'stop']);

function walk(dir) {
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) out.push(...walk(p));
    else if (name.endsWith('.html')) out.push(p);
  }
  return out;
}

const pages = walk(DIST);
let errors = 0;
const err = (f, msg) => { errors++; console.log('✗', path.relative(DIST, f), '—', msg); };

for (const file of pages) {
  const html = fs.readFileSync(file, 'utf8');
  const rel = path.relative(DIST, file);

  // 1) локальные ссылки и ресурсы
  const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  for (let r of refs) {
    if (/^(?:[a-z]+:)?\/\//i.test(r) || r.startsWith('data:') || r.startsWith('mailto:') || r.startsWith('#')) continue;
    r = r.split('#')[0].split('?')[0];
    if (!r) continue;
    const target = path.resolve(path.dirname(file), decodeURIComponent(r));
    if (!fs.existsSync(target)) err(file, `битая ссылка/ресурс: ${r}`);
  }

  // 2) базовые элементы оболочки
  for (const id of ['drawer', 'drawer-nav', 'drawer-open', 'drawer-close', 'drawer-overlay', 'progress-bar', 'to-top', 'site-header', 'fs-up', 'fs-down']) {
    if (!html.includes(`id="${id}"`)) err(file, `нет #${id}`);
  }
  if (!/data-set-theme="paper"/.test(html) || !/book\.css/.test(html)) err(file, 'нет тем/стилей');
  if (!/assets\/js\/book\.js/.test(html)) err(file, 'не подключён book.js');

  // 3) баланс тегов (грубый стек, SVG-самозакрывающиеся учтены)
  const tokens = html.match(/<\/?[a-zA-Z][^>]*?\/?>/g) || [];
  const stack = [];
  for (const t of tokens) {
    const m = t.match(/^<(\/)?([a-zA-Z0-9]+)([^>]*?)(\/?)>$/);
    if (!m) continue;
    const closing = m[1] === '/';
    const tag = m[2].toLowerCase();
    const selfClose = m[4] === '/' || voidTags.has(tag);
    if (closing) {
      if (stack[stack.length - 1] === tag) stack.pop();
      else {
        // найдём ближайшее совпадение
        const idx = stack.lastIndexOf(tag);
        if (idx === -1) { /* лишний закрывающий — пропускаем (мог быть void) */ }
        else { while (stack.length > idx) stack.pop(); stack.pop(); }
      }
    } else if (!selfClose) {
      stack.push(tag);
    }
  }
  const leftover = stack.filter((t) => !['html', 'body'].includes(t));
  if (leftover.length) err(file, `незакрытые теги: ${[...new Set(leftover)].slice(0, 6).join(', ')}`);

  // 4) страницезависимые элементы
  const bodyPage = (html.match(/<body[^>]*data-page="([^"]+)"/) || [])[1];
  if (bodyPage === 'reader') {
    for (const id of ['chapter-text', 'bm-toggle-2', 'tts-toggle', 'chapter-endmark']) {
      if (!html.includes(`id="${id}"`) && !html.includes(`class="chapter-endmark"`)) {
        if (id === 'chapter-endmark' && html.includes('chapter-endmark')) continue;
        err(file, `reader: нет #${id}`);
      }
    }
  }
  if (bodyPage === 'search') {
    for (const id of ['search-input', 'search-results', 'search-status']) if (!html.includes(`id="${id}"`)) err(file, `search: нет #${id}`);
    if (!/search-index\.js/.test(html)) err(file, 'search: нет search-index.js');
  }
  if (bodyPage === 'bookmarks') {
    for (const id of ['bm-stats', 'bm-list', 'read-list', 'bm-empty', 'clear-bm', 'clear-read']) if (!html.includes(`id="${id}"`)) err(file, `bookmarks: нет #${id}`);
  }
  if (bodyPage === 'glossary') {
    if (!html.includes('id="gloss-input"') || !html.includes('class="term"')) err(file, 'glossary: нет поиска/терминов');
  }
  if (bodyPage === 'toc') {
    for (const id of ['toc-progress-fill', 'continue-banner']) if (!html.includes(`id="${id}"`)) err(file, 'toc: нет прогресса');
  }
}

console.log(`Проверено HTML-страниц в dist: ${pages.length}`);
if (errors) { console.log(`Найдено проблем: ${errors}`); process.exit(1); }
console.log('Все внутренние ссылки и ключевая разметка в порядке.');
