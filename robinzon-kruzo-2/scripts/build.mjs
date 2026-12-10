#!/usr/bin/env node
// Сборка издания: content/* + src/site/* → public/* (отдельные страницы) и index.html (точка входа).
// Запуск: node scripts/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const P = (...a) => path.join(ROOT, ...a);
const read = f => fs.readFileSync(P(f), 'utf8');
const book = JSON.parse(read('content/book.json'));
const part1 = JSON.parse(read('content/part1.json'));
const preface = JSON.parse(read('content/preface.json'));

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const plain = h => h.replace(/<[^>]+>/g, '').replace(/\u00a0/g, ' ');
const words = t => (t.trim().match(/\S+/g) || []).length;
const minutes = w => Math.max(1, Math.round(w / 180));
const num = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
const plural = (n, f) => { const m = n % 100, n1 = n % 10; if (m > 10 && m < 20) return f[2]; if (n1 > 1 && n1 < 5) return f[1]; if (n1 === 1) return f[0]; return f[2]; };
const blockText = b => b.type === 'table' ? b.rows.flat().map(plain).join(' ') : plain(b.html || '');
const PLATE_H = { 'plate-01': 1082, 'plate-02': 1065, 'plate-03': 1077, 'plate-04': 1083, 'plate-05': 1089, 'plate-06': 1069, 'plate-07': 1072, 'plate-08': 1064, 'plate-09': 1012, 'plate-10': 1060, 'plate-11': 1074 };

/* ---------- текст → разметка ---------- */
function renderBlocks(blocks, notes) {
  const used = new Set();
  let out = '';
  for (const b of blocks) {
    if (b.type === 'p') {
      b.html.replace(/href="#fn-(\d+)"/g, (m, n) => { used.add(+n); return m; });
      out += `<p${b.cls ? ` class="${b.cls}"` : ''}>${b.html}</p>\n`;
    } else if (b.type === 'table') {
      const head = b.rows[0].every(c => plain(c).length <= 12);
      const row = (cells, tag) => '<tr>' + cells.map(c => `<${tag}>${c}</${tag}>`).join('') + '</tr>';
      out += '<table>' + (head ? '<thead>' + row(b.rows[0], 'th') + '</thead>' : '') +
        '<tbody>' + (head ? b.rows.slice(1) : b.rows).map(r => row(r, 'td')).join('') + '</tbody></table>\n';
    } else if (b.type === 'sig') {
      out += `<p class="sig">${b.html}</p>\n`;
    }
  }
  const ns = notes.filter(n => used.has(n.n));
  if (ns.length) {
    out += '<section class="notes"><h2>Примечания</h2><ol>' +
      ns.map(n => `<li id="fn-${n.n}">${n.html} <a href="#fnref-${n.n}" aria-label="Назад к тексту">↩</a></li>`).join('') +
      '</ol></section>\n';
  }
  return out;
}

/* ---------- страницы чтения ---------- */
const pages = [];
book.preface.forEach((p, i) => {
  const bs = preface.blocks.slice(p.from, p.to);
  pages.push({
    slug: p.slug, kind: 'preface', part: null, n: 0, title: p.title, short: p.title, sub: p.sub,
    html: renderBlocks(bs, preface.notes), words: words(bs.map(blockText).join(' ')), lead: false,
  });
});
book.parts.forEach(part => part.chapters.forEach(n => {
  const i = book.chapters.findIndex(c => c.n === n), c = book.chapters[i];
  const bs = part1.blocks.slice(c.start, i + 1 < book.chapters.length ? book.chapters[i + 1].start : part1.blocks.length);
  pages.push({
    slug: 'glava-' + n, kind: 'chapter', part, n, title: `Глава ${n}. ${c.title}`, short: c.title, sub: c.sub,
    html: renderBlocks(bs, part1.notes), words: words(bs.map(blockText).join(' ')),
    lead: bs[0].type === 'p' && !bs[0].cls, img: c.img, alt: c.alt, caption: c.caption,
  });
}));

const label = p => p.kind === 'chapter' ? `Глава ${p.n}` : 'Предисловие';
function readerMain(p, i) {
  const prev = pages[i - 1], next = pages[i + 1];
  const where = p.kind === 'chapter'
    ? `<a href="index.html">Робинзон Крузо</a> · <a href="index.html#${p.part.id}">Часть ${p.part.num}. ${esc(p.part.title)}</a> · Глава ${p.n} из ${book.chapters.length}`
    : `<a href="index.html">Робинзон Крузо</a> · <a href="index.html#toc">Предисловие</a> · страница ${book.preface.findIndex(x => x.slug === p.slug) + 1} из ${book.preface.length}`;
  const plate = p.img
    ? `<figure class="plate"><img src="images/${p.img}.webp" alt="${esc(p.alt)}" width="760" height="${PLATE_H[p.img]}" loading="lazy"><figcaption>${esc(p.caption)} · А. Ф. Лидон, 1865</figcaption></figure>\n`
    : '';
  const pager = '<nav class="pager" aria-label="Следующая и предыдущая страницы">' +
    (prev ? `<a class="prev" href="${prev.slug}.html" rel="prev"><small>← ${label(prev)}</small><span>${esc(prev.short)}</span></a>`
      : '<a class="prev" href="index.html"><small>← Назад</small><span>К оглавлению</span></a>') +
    (next ? `<a class="next" href="${next.slug}.html" rel="next"><small>${label(next)} →</small><span>${esc(next.short)}</span></a>`
      : '<a class="next" href="geroi-i-mesta.html"><small>Дальше →</small><span>Герои и места</span></a>') +
    `<a class="up" href="index.html${p.part ? '#' + p.part.id : '#toc'}"><small>К оглавлению</small></a></nav>`;
  return `<main class="reader" id="main">
<article class="ch">
<p class="where">${where}</p>
<h1>${esc(p.title)}</h1>
<p class="sub">${esc(p.sub)}</p>
<div class="ch-meta"><span>≈ ${minutes(p.words)} мин чтения</span><span>${num(p.words)} ${plural(p.words, ['слово', 'слова', 'слов'])}</span><button type="button" id="bm" aria-pressed="false">В закладки</button></div>
${plate}<div class="text${p.lead ? ' lead' : ''}">
${p.html}</div>
</article>
${pager}
</main>`;
}

/* ---------- общие части ---------- */
function drawerHtml() {
  const item = p => `<li><a href="${p.slug}.html" data-slug="${p.slug}" data-title="${esc(p.title)}"><span class="n">${p.n || '·'}</span><span class="tt">${esc(p.short)}</span></a></li>`;
  let h = '<h3>Предисловие</h3><ol>' + pages.filter(p => p.kind === 'preface').map(item).join('') + '</ol>';
  for (const part of book.parts) h += `<h3>Часть ${part.num}. ${esc(part.title)}</h3><ol>` + pages.filter(p => p.part === part).map(item).join('') + '</ol>';
  return `<dialog class="toc" id="toc-drawer" aria-label="Оглавление"><div class="toc-box"><header><span>Оглавление</span><button type="button" id="toc-close">Закрыть ✕</button></header><div class="toc-list" id="toc-list">${h}</div></div></dialog>`;
}

const ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v13"/><path d="M12 4l6 9h-6"/><path d="M12 7l-4.5 6H12"/><path d="M4 16h16l-2.5 4h-11z"/><path d="M2 21.5c1.5 0 1.5-1 3-1s1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1"/></svg>`;
const HEADER = `<header class="top">
<a class="brand" href="index.html">${ICON}<span>Робинзон Крузо</span></a>
<nav class="links" aria-label="Разделы">
<a href="index.html" data-nav="toc">Оглавление</a>
<a href="glava-1.html" data-nav="read">Читать</a>
<a href="geroi-i-mesta.html" data-nav="people">Герои и места</a>
<a href="o-knige.html" data-nav="about">О книге</a>
</nav>
<div class="tools">
<button type="button" class="tool-btn" id="toc-open" aria-haspopup="dialog" aria-controls="toc-drawer">☰ <span>Оглавление</span></button>
<div class="seg" role="group" aria-label="Тема оформления">
<button type="button" data-set-theme="paper" aria-pressed="false" title="Светлая тема"><i class="dot d-paper"></i><span class="lbl">Светлая</span></button>
<button type="button" data-set-theme="sepia" aria-pressed="false" title="Тёплая тема"><i class="dot d-sepia"></i><span class="lbl">Тёплая</span></button>
<button type="button" data-set-theme="night" aria-pressed="false" title="Ночная тема"><i class="dot d-night"></i><span class="lbl">Ночь</span></button>
</div>
<div class="seg" role="group" aria-label="Размер шрифта">
<button type="button" id="fs-down" aria-label="Уменьшить шрифт">А−</button>
<button type="button" id="fs-up" aria-label="Увеличить шрифт">А+</button>
</div>
</div>
</header>`;
const FOOTER = `<footer class="foot">
<p>«Робинзон Крузо» — Даниэль Дефо, 1719. Перевод М. А. Шишмарёвой, издание 1935 года под редакцией А. А. Франковского. Текст романа и предисловие — общественное достояние; источник — Викитека.</p>
<p>Названия глав, аннотации и схема острова добавлены редакцией издания. Темы оформления, размер шрифта, закладки и прогресс чтения сохраняются в вашем браузере. Навигация: <a href="index.html">оглавление</a>, <a href="glava-1.html">начало чтения</a>, <a href="geroi-i-mesta.html">герои и места</a>, <a href="o-knige.html">о книге</a>.</p>
</footer>`;
const BOOT = `(function(){try{var d=document.documentElement,s=localStorage,r=s.getItem('rk:theme'),f=s.getItem('rk:fs');if(!r){r=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'night':'paper'}d.setAttribute('data-theme',r);if(f!==null)d.setAttribute('data-fs',f)}catch(e){}})();`;
const FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' rx='5' fill='%231b5a63'/%3E%3Cpath d='M12 4v11M12 5l5 7h-5M12 8l-4 4h4M5 15h14l-2 3H7z' fill='none' stroke='%23f4efe2' stroke-width='1.5' stroke-linejoin='round' stroke-linecap='round'/%3E%3C/svg%3E";

function layout(o) {
  const css = o.single ? '<link rel="stylesheet" href="/src/site/site.css">' : '<link rel="stylesheet" href="css/site.css">';
  const js = o.single ? '<script type="module" src="/src/site/main.js"></script>' : '<script src="js/site.js" defer></script>';
  const html = `<!DOCTYPE html>
<html lang="ru" data-theme="paper" data-fs="2">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(o.docTitle)}</title>
<meta name="description" content="${esc(o.desc)}">
<meta name="page" content="${o.slug}">
<link rel="icon" href="${FAVICON}">
<script>${BOOT}</script>
${css}
</head>
<body class="${o.cls}" data-slug="${o.slug}" data-kind="${o.kind}" data-nav="${o.nav}" data-title="${esc(o.navTitle)}">
<a class="skip" href="#main">Перейти к содержанию</a>
<div class="progress" aria-hidden="true"><span id="bar"></span></div>
${HEADER}
${o.main}
${FOOTER}
${drawerHtml()}
${js}
</body>
</html>
`;
  return { ...o, html };
}

/* ---------- главная ---------- */
function homeMain() {
  const card = p => {
    const n = p.kind === 'chapter' ? `<span class="n">${p.n}</span>` : '';
    return `<li><a href="${p.slug}.html" data-slug="${p.slug}"><span class="t">${n}${esc(p.short)}</span><span class="s">${esc(p.sub)}</span><span class="k">≈ ${minutes(p.words)} мин · ${num(p.words)} ${plural(p.words, ['слово', 'слова', 'слов'])}</span></a></li>`;
  };
  const group = (id, title, sub, list) => `<section class="toc-group" data-group="${id}"${id === 'pre' ? '' : ` id="${id}"`}><h3>${title}</h3><p class="gsub">${sub}</p><ol>${list.map(card).join('')}</ol></section>`;
  const chips = [['all', 'Всё'], ['pre', 'Предисловие'], ...book.parts.map(p => [p.id, 'Часть ' + p.num])]
    .map(([id, t], i) => `<button type="button" class="chip" data-filter="${id}" aria-pressed="${i ? 'false' : 'true'}">${t}</button>`).join('');
  const groups = [group('pre', 'Предисловие', 'А. А. Франковский, 1935: как была написана книга и как она пришла к русскому читателю.', pages.filter(p => p.kind === 'preface'))]
    .concat(book.parts.map(part => group(part.id, `Часть ${part.num}. ${esc(part.title)}`, esc(part.sub), pages.filter(p => p.part === part)))).join('\n');
  const total = pages.reduce((s, p) => s + p.words, 0);
  return `<main class="home" id="main">
<section class="hero">
<div class="hero-text">
<p class="author">Даниэль Дефо · 1719</p>
<h1>Робинзон Крузо</h1>
<p class="lead">Многостраничное издание романа в переводе М. А. Шишмарёвой: ${book.chapters.length} глав в ${book.parts.length} частях, предисловие редактора, словарь героев и мест. Лента прогресса, закладки, три темы оформления и настройка шрифта. Работает автономно в любом браузере.</p>
<blockquote class="epi">
<p>Я родился в 1632 году в городе Йорке в зажиточной семье иностранного происхождения…</p>
<footer>первые строки романа · перевод М. А. Шишмарёвой</footer>
</blockquote>
<div class="cta">
<a class="btn main" href="glava-1.html">Читать с начала</a>
<a class="btn" href="#toc">К оглавлению</a>
<a class="btn" href="geroi-i-mesta.html">Герои и места</a>
<a class="btn" href="o-knige.html">О книге</a>
</div>
</div>
<figure class="hero-plate">
<img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" data-src="images/plate-04.webp" alt="Робинзон с ружьём и собакой стоит на склоне холма, оглядывая зелёный остров" width="760" height="1083">
<figcaption>А. Ф. Лидон. «Робинзон Крузо осматривает остров», 1865</figcaption>
</figure>
</section>
<section id="resume" class="resume" hidden></section>
<section id="mine" class="mine" hidden><h2>Ваши закладки</h2><ul id="bm-list"></ul></section>
<section id="toc" class="toc" aria-labelledby="toc-h">
<div class="toc-head"><h2 id="toc-h">Оглавление</h2><div class="chips" role="group" aria-label="Фильтр оглавления">${chips}</div></div>
${groups}
<p class="note-about">Деление на главы — редакционное: в оригинале романа глав нет, а в издании 1935 года текст идёт без заголовков. Названия глав и краткие аннотации составлены редакцией этого издания; текст романа и предисловие А. А. Франковского приводятся без изменений по публикации на Викитеке. Иллюстрации — цветные литографии А. Ф. Лидона из лондонского издания 1865 года. Всего в книге ${num(total)} ${plural(total, ['слово', 'слова', 'слов'])}.</p>
</section>
</main>`;
}

/* ---------- запись файлов ---------- */
fs.rmSync(P('public'), { recursive: true, force: true });
for (const d of ['css', 'js', 'fonts', 'images']) fs.mkdirSync(P('public', d), { recursive: true });
fs.writeFileSync(P('public/css/site.css'), read('src/site/site.css').replace(/url\("fonts\//g, 'url("../fonts/'));
fs.copyFileSync(P('src/site/site.js'), P('public/js/site.js'));
for (const f of fs.readdirSync(P('src/site/fonts'))) fs.copyFileSync(P('src/site/fonts', f), P('public/fonts', f));
for (const f of fs.readdirSync(P('src/site/images'))) if (f.endsWith('.webp')) fs.copyFileSync(P('src/site/images', f), P('public/images', f));

const all = [];
pages.forEach((p, i) => {
  all.push(layout({
    file: p.slug + '.html', slug: p.slug, kind: p.kind, nav: 'read', cls: 'page-reader',
    docTitle: `${p.title} — Робинзон Крузо`, navTitle: p.title, desc: p.sub, main: readerMain(p, i),
  }));
});
const info = [
  { file: 'geroi-i-mesta.html', slug: 'geroi-i-mesta', nav: 'people', src: 'src/site/content/people.html', docTitle: 'Герои и места — Робинзон Крузо', navTitle: 'Герои и места', desc: 'Действующие лица романа «Робинзон Крузо» и места, где разворачиваются события. Схема острова.' },
  { file: 'o-knige.html', slug: 'o-knige', nav: 'about', src: 'src/site/content/about.html', docTitle: 'О книге — Робинзон Крузо', navTitle: 'О книге', desc: 'О романе Даниэля Дефо «Робинзон Крузо», его переводе на русский язык и об этом издании.' },
];
for (const x of info) {
  const main = read(x.src);
  const h1 = (main.match(/<h1>([\s\S]*?)<\/h1>/) || [, x.navTitle])[1];
  all.push(layout({ ...x, kind: 'info', cls: 'page-text', navTitle: h1, main }));
}
for (const p of all) fs.writeFileSync(P('public', p.file), p.html);

const home = layout({
  file: 'index.html', slug: 'index', kind: 'home', nav: 'toc', cls: 'page-home', single: true,
  docTitle: 'Робинзон Крузо — Даниэль Дефо', navTitle: 'Робинзон Крузо',
  desc: 'Многостраничное издание романа Даниэля Дефо «Робинзон Крузо» в переводе М. А. Шишмарёвой: 48 глав, предисловие, герои и места.',
  main: homeMain(),
});
fs.writeFileSync(P('index.html'), home.html);
all.push(home);

/* ---------- модули для однофайловой сборки ---------- */
const jsonText = s => JSON.stringify(s).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const json = s => JSON.stringify(jsonText(s)); // строка с JSON внутри
const map = {};
for (const p of all) {
  const m = p.html.match(/<main\b[\s\S]*<\/main>/);
  map[p.file] = { t: p.docTitle, d: p.desc, c: p.cls, s: p.slug, k: p.kind, v: p.nav, n: p.navTitle, m: m ? m[0] : '' };
}
fs.writeFileSync(P('src/site/pages.generated.js'), '// Создаётся scripts/build.mjs — не редактировать вручную.\nexport const PAGES_JSON = ' + json(map) + ';\n');
const imgs = {};
for (const f of fs.readdirSync(P('src/site/images/lo'))) imgs['images/' + f] = 'data:image/webp;base64,' + fs.readFileSync(P('src/site/images/lo', f)).toString('base64');
fs.writeFileSync(P('src/site/images.generated.js'), '// Создаётся scripts/build.mjs — не редактировать вручную.\nexport const IMAGES_JSON = ' + json(imgs) + ';\n');

const kb = f => Math.round(fs.statSync(P(f)).size / 1024) + ' КБ';
const total = pages.reduce((s, p) => s + p.words, 0);
console.log(`Страниц чтения: ${pages.length} (глав ${book.chapters.length}, предисловие ${book.preface.length}); слов: ${total}`);
console.log(`Всего файлов страниц: ${all.length}; public/: ${kb('public/js/site.js')} js, ${kb('public/css/site.css')} css`);
console.log(`pages.generated.js: ${kb('src/site/pages.generated.js')}; images.generated.js: ${kb('src/site/images.generated.js')}`);
