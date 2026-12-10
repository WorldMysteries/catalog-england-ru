/**
 * Сборка многостраничного издания «Разум и чувствительность».
 * Парсит scripts/book_raw.html (windows-1251) и генерирует:
 *   public/chapters/chapter-01.html … chapter-50.html
 *   public/notes.html            — примечания переводчика
 *   public/assets/chapters.js    — манифест глав для интерфейса
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PUB = path.join(ROOT, 'public');
const CHAPTERS_DIR = path.join(PUB, 'chapters');

const raw = fs.readFileSync(path.join(ROOT, 'scripts', 'book_raw.html'));
const html = new TextDecoder('windows-1251').decode(raw);

/* ---------- 1. Найти заголовки глав ---------- */

const headRe =
  /<h2 align="center">\s*<a name="TOC_\w+"><\/a>\s*Глава\s*([\d\u0417]+)\s*<br>\s*<\/h2>/g;

const heads = [];
for (const m of html.matchAll(headRe)) {
  const numStr = m[1].replace(/\u0417/g, '3'); // «З1» -> «31»
  heads.push({ num: parseInt(numStr, 10), start: m.index, end: m.index + m[0].length });
}
heads.sort((a, b) => a.start - b.start);

/* Глава 10: заголовок потерян, он внутри тела главы 9 обычным текстом */
const ch9 = heads.find((h) => h.num === 9);
const ch11 = heads.find((h) => h.num === 11);
if (!ch9 || !ch11) throw new Error('Не найдены главы 9 или 11');
const between9and11 = html.slice(ch9.end, ch11.start);
const inline10 = between9and11.search(/Глава\s*10\s*<br>/i);
if (inline10 < 0) throw new Error('Не найден встроенный заголовок главы 10');
heads.push({ num: 10, start: ch9.end + inline10, end: ch9.end + inline10 });
heads.sort((a, b) => a.start - b.start);

if (heads.length !== 50) throw new Error(`Найдено ${heads.length} глав вместо 50`);

/* ---------- 2. Тело каждой главы -> абзацы ---------- */

function cleanText(s) {
  return s
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, '\u00a0')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;/g, "'");
}

function toParagraphs(body) {
  const t = cleanText(body);
  return t
    .split('\u00a0\u00a0\u00a0')
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter((s) => s.length > 1 && !/^Глава\s*\d+$/i.test(s));
}

const chapters = [];
for (let i = 0; i < heads.length; i++) {
  const cur = heads[i];
  const nxt = heads[i + 1];
  const stop = nxt ? nxt.start : html.length;
  let body = html.slice(cur.end, stop);

  if (cur.num === 9) {
    // отрезать хвост: встроенный заголовок главы 10 и артефакт «Джейн Остин»
    const cut = body.search(/Глава\s*10\s*<br>/i);
    if (cut >= 0) body = body.slice(0, cut);
    body = body.replace(/Джейн\s*Остин\s*<br>\s*$/i, '<br>');
  }
  if (cur.num === 50) {
    // тело главы 50 заканчивается перед примечаниями
    const cut = body.search(/<a name="n\d+"|<strong>\s*\d+\s*<br>/i);
    if (cut >= 0) body = body.slice(0, cut);
  }

  const paras = toParagraphs(body);
  if (paras.length < 5) throw new Error(`Глава ${cur.num}: слишком мало абзацев (${paras.length})`);
  chapters.push({ num: cur.num, paras });
}
chapters.sort((a, b) => a.num - b.num);
if (chapters.length !== 50) throw new Error('Итоговое число глав != 50');

/* ---------- 3. Примечания переводчика ---------- */

const ch50 = heads.find((h) => h.num === 50);
let notesText = '';
for (const m of html.slice(ch50.end).matchAll(/<strong>\s*(\d+)\s*(?:<br>\s*)?<\/strong>\s*<div>([\s\S]*?)<\/div>/g)) {
  const t = cleanText(m[2]).replace(/\s+/g, ' ').trim();
  if (t.length > 5) notesText += `${m[1]}|${t}\n`;
}
const notes = notesText
  .trim()
  .split('\n')
  .map((line) => {
    const i = line.indexOf('|');
    return { n: line.slice(0, i), text: line.slice(i + 1) };
  });

/* ---------- 4. Вспомогательные данные ---------- */

const ROMANS = [
  '', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
  'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX',
  'XXI', 'XXII', 'XXIII', 'XXIV', 'XXV', 'XXVI', 'XXVII', 'XXVIII', 'XXIX', 'XXX',
  'XXXI', 'XXXII', 'XXXIII', 'XXXIV', 'XXXV', 'XXXVI', 'XXXVII', 'XXXVIII', 'XXXIX', 'XL',
  'XLI', 'XLII', 'XLIII', 'XLIV', 'XLV', 'XLVI', 'XLVII', 'XLVIII', 'XLIX', 'L',
];
const roman = (n) => ROMANS[n] || String(n);
const volume = (n) => (n <= 22 ? 1 : n <= 36 ? 2 : 3);
const volumeName = (v) =>
  ['Книга первая', 'Книга вторая', 'Книга третья'][v - 1];
const volumeRange = (v) =>
  ['Главы 1–22', 'Главы 23–36', 'Главы 37–50'][v - 1];

const pad = (n) => String(n).padStart(2, '0');
const esc = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ---------- 5. Шаблон страницы главы ---------- */

const HEAD_TMPL = (title, desc, base = '../') => `<!doctype html>
<html lang="ru" data-theme="paper">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${desc}">
<title>${title}</title>
<script>try{var d=document.documentElement;d.dataset.theme=localStorage.getItem('ss_theme')||'paper';d.dataset.fs=localStorage.getItem('ss_fs')||'m'}catch(e){}</script>
<link rel="stylesheet" href="${base}assets/style.css">
<script src="${base}assets/chapters.js" defer></script>
<script src="${base}assets/app.js" defer></script>
</head>`;

const ORNAMENT = `<svg class="orn" viewBox="0 0 240 24" fill="none" aria-hidden="true"><path d="M120 4c-6 0-10 3-14 8-4-5-8-8-14-8 5 3 8 6 10 8-2 2-5 5-10 8 6 0 10-3 14-8 4 5 8 8 14 8-5-3-8-6-10-8 2-2 5-5 10-8Z" fill="currentColor" opacity=".55"/><path d="M4 12h78M158 12h78" stroke="currentColor" stroke-width="1" opacity=".4"/></svg>`;

function chapterPage(ch) {
  const n = ch.num;
  const prev = n > 1 ? `chapter-${pad(n - 1)}.html` : null;
  const next = n < 50 ? `chapter-${pad(n + 1).replace('chapter-', 'chapter-')}` : null;
  const nextFile = n < 50 ? `chapter-${pad(n + 1)}.html` : null;
  const vol = volume(n);
  const lead = ch.paras[0];
  const rest = ch.paras.slice(1);

  const parasHtml =
    `<p class="lead">${esc(lead)}</p>\n` +
    rest.map((p) => `<p>${esc(p)}</p>`).join('\n');

  const prevLink = prev
    ? `<a class="pn prev" href="${prev}" rel="prev"><span class="pn-dir">Предыдущая</span><span class="pn-title">Глава ${n - 1}</span></a>`
    : `<a class="pn prev is-disabled" href="../index.html"><span class="pn-dir">К началу</span><span class="pn-title">Оглавление</span></a>`;

  const nextLink = nextFile
    ? `<a class="pn next" href="${nextFile}" rel="next"><span class="pn-dir">Следующая</span><span class="pn-title">Глава ${n + 1}</span></a>`
    : `<a class="pn next" href="../notes.html"><span class="pn-dir">После романа</span><span class="pn-title">Примечания</span></a>`;

  return `${HEAD_TMPL(`Глава ${n} — Разум и чувствительность`, `Глава ${n} романа Джейн Остин «Разум и чувствительность», ${volumeName(vol).toLowerCase()}.`)}
<body class="page-chapter" data-chapter="${n}" data-volume="${vol}">
<div class="ribbon" aria-hidden="true"><div class="ribbon-bar"></div></div>

<header class="topbar">
  <div class="topbar-in">
    <a class="brand" href="../index.html">
      <svg class="brand-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 4.5C4 3.7 4.7 3 5.5 3H11a2 2 0 0 1 2 2v15a2 2 0 0 0-2-2H5.5a1.5 1.5 0 0 1-1.5-1.5v-12Z" stroke="currentColor" stroke-width="1.4"/><path d="M20 4.5c0-.8-.7-1.5-1.5-1.5H13a2 2 0 0 0-2 2v15a2 2 0 0 1 2-2h5.5a1.5 1.5 0 0 0 1.5-1.5v-12Z" stroke="currentColor" stroke-width="1.4"/></svg>
      <span>Читальня</span>
    </a>
    <nav class="topnav" aria-label="Разделы издания">
      <a href="../index.html">Оглавление</a>
      <a href="../personazhi.html">Герои</a>
      <a href="../o-knige.html">О книге</a>
      <a href="../notes.html">Примечания</a>
    </nav>
    <div class="reader-tools">
      <div class="fs-ctl" role="group" aria-label="Размер шрифта">
        <button type="button" data-fs="dec" aria-label="Уменьшить шрифт">А−</button>
        <button type="button" data-fs="inc" aria-label="Увеличить шрифт">А+</button>
      </div>
      <button type="button" class="theme-btn" aria-label="Сменить тему оформления" title="Сменить тему">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4.4" stroke="currentColor" stroke-width="1.5"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
      </button>
    </div>
  </div>
</header>

<main class="reader">
  <article class="chapter" id="chapter-top">
    <header class="chapter-head">
      <p class="kicker"><span class="kicker-vol">${volumeName(vol)}</span><span class="kicker-sep" aria-hidden="true">·</span><span>Джейн Остин</span></p>
      <div class="chapter-numeral" aria-hidden="true">${roman(n)}</div>
      <h1 class="chapter-title">Глава ${n}</h1>
      ${ORNAMENT}
    </header>
    <div class="chapter-body" id="chapter-body">
${parasHtml}
    </div>
    <footer class="chapter-end">${ORNAMENT}</footer>

    <div class="chapter-tools">
      <button type="button" class="mark-btn" id="mark-btn">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.2L5 21V4a1 1 0 0 1 1-1Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>
        <span class="mark-label">Заложить закладку</span>
      </button>
    </div>

    <nav class="pn-nav" aria-label="Навигация по главам">
      ${prevLink}
      <a class="pn toc-link" href="../index.html"><span class="pn-dir">Оглавление</span><span class="pn-title">Все главы</span></a>
      ${nextLink}
    </nav>
  </article>
</main>

<footer class="foot">
  <div class="foot-in">
    <p class="foot-title">Джейн Остин · Разум и чувствительность</p>
    <p class="foot-note">Роман в трёх томах, 1811 · Издание для домашнего чтения</p>
  </div>
</footer>
</body>
</html>
`;
}

/* ---------- 6. Запись файлов ---------- */

fs.mkdirSync(CHAPTERS_DIR, { recursive: true });
for (const ch of chapters) {
  fs.writeFileSync(
    path.join(CHAPTERS_DIR, `chapter-${pad(ch.num)}.html`),
    chapterPage(ch),
    'utf8',
  );
}

/* Примечания */
const notesHtml = `${HEAD_TMPL('Примечания — Разум и чувствительность', 'Примечания переводчика к роману Джейн Остин «Разум и чувствительность».','')}
<body class="page-notes" data-chapter="0">
<div class="ribbon" aria-hidden="true"><div class="ribbon-bar"></div></div>
<header class="topbar">
  <div class="topbar-in">
    <a class="brand" href="index.html">
      <svg class="brand-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 4.5C4 3.7 4.7 3 5.5 3H11a2 2 0 0 1 2 2v15a2 2 0 0 0-2-2H5.5a1.5 1.5 0 0 1-1.5-1.5v-12Z" stroke="currentColor" stroke-width="1.4"/><path d="M20 4.5c0-.8-.7-1.5-1.5-1.5H13a2 2 0 0 0-2 2v15a2 2 0 0 1 2-2h5.5a1.5 1.5 0 0 0 1.5-1.5v-12Z" stroke="currentColor" stroke-width="1.4"/></svg>
      <span>Читальня</span>
    </a>
    <nav class="topnav" aria-label="Разделы издания">
      <a href="index.html">Оглавление</a>
      <a href="personazhi.html">Герои</a>
      <a href="o-knige.html">О книге</a>
      <a href="notes.html">Примечания</a>
    </nav>
    <div class="reader-tools">
      <div class="fs-ctl" role="group" aria-label="Размер шрифта">
        <button type="button" data-fs="dec" aria-label="Уменьшить шрифт">А−</button>
        <button type="button" data-fs="inc" aria-label="Увеличить шрифт">А+</button>
      </div>
      <button type="button" class="theme-btn" aria-label="Сменить тему оформления" title="Сменить тему">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4.4" stroke="currentColor" stroke-width="1.5"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
      </button>
    </div>
  </div>
</header>
<main class="reader">
  <article class="chapter">
    <header class="chapter-head">
      <p class="kicker"><span class="kicker-vol">После романа</span><span class="kicker-sep" aria-hidden="true">·</span><span>Джейн Остин</span></p>
      <h1 class="chapter-title">Примечания переводчика</h1>
      ${ORNAMENT}
    </header>
    <div class="chapter-body notes-body">
      <p class="lead-note">Реалии эпохи, географические и бытовые подробности, поясняемые в русском переводе. Номера повторяют нумерацию примечаний классического издания.</p>
${notes.map((nt) => `<div class="note"><span class="note-n">${nt.n}</span><p>${esc(nt.text)}</p></div>`).join('\n')}
    </div>
    <nav class="pn-nav">
      <a class="pn prev" href="chapters/chapter-50.html"><span class="pn-dir">Предыдущая</span><span class="pn-title">Глава 50</span></a>
      <a class="pn toc-link" href="index.html"><span class="pn-dir">Оглавление</span><span class="pn-title">Все главы</span></a>
      <span class="pn next is-disabled"><span class="pn-dir">Конец издания</span><span class="pn-title">·</span></span>
    </nav>
  </article>
</main>
<footer class="foot">
  <div class="foot-in">
    <p class="foot-title">Джейн Остин · Разум и чувствительность</p>
    <p class="foot-note">Роман в трёх томах, 1811 · Издание для домашнего чтения</p>
  </div>
</footer>
</body>
</html>
`;
fs.writeFileSync(path.join(PUB, 'notes.html'), notesHtml, 'utf8');

/* Полный текст романа (для автономной читалки на главной) */
const bookText = {};
for (const ch of chapters) bookText[ch.num] = ch.paras;
fs.writeFileSync(
  path.join(ROOT, 'scripts', '.book-text.json'),
  JSON.stringify(bookText),
  'utf8',
);

/* Манифест глав */
fs.mkdirSync(path.join(PUB, 'assets'), { recursive: true });
const manifest = `// Автосгенерированный список глав издания
window.SS_BOOK = {
  title: 'Разум и чувствительность',
  author: 'Джейн Остин',
  volumes: ${JSON.stringify([volumeName(1), volumeName(2), volumeName(3)])},
  chapters: [
${chapters.map((c) => `    { n: ${c.num}, file: 'chapters/chapter-${pad(c.num)}.html', roman: '${roman(c.num)}', volume: ${volume(c.num)}, paras: ${c.paras.length} },`).join('\n')}
  ],
};
`;
fs.writeFileSync(path.join(PUB, 'assets', 'chapters.js'), manifest, 'utf8');

/* ---------- 7. Отчёт ---------- */
const sizes = chapters.map((c) => c.paras.join(' ').length);
console.log('Глав сгенерировано:', chapters.length);
console.log('Абзацев всего:', chapters.reduce((a, c) => a + c.paras.length, 0));
console.log('Символов текста:', sizes.reduce((a, b) => a + b, 0));
console.log('Глава 1: абзацев', chapters[0].paras.length, '| Глава 50: абзацев', chapters[49].paras.length);
console.log('Примечаний:', notes.length);
const noDash = chapters.filter((c) => c.paras.some((p) => /\s-\s/.test(p))).length;
console.log('Глав с дефисами вместо тире в диалогах:', noDash);
