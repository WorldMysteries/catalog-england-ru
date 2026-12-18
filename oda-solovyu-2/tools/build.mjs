// Сборка многостраничного издания: tools/*.mjs → index.html + public/*.html
// Никаких фреймворков: на выходе только разметка, стили и один скрипт.

import fs from 'node:fs';
import path from 'node:path';
import { CHAPTERS_A } from './chapters-1-4.mjs';
import { CHAPTERS_B } from './chapters-5-8.mjs';
import { GLOSSARY, AFTERWORDS, CHRONOLOGY, ABOUT, HOME } from './pages.mjs';

const ROOT = process.cwd();
const PUBLIC = path.join(ROOT, 'public');
const READING = [...CHAPTERS_A, ...CHAPTERS_B, ...AFTERWORDS];
const GLOSS = new Map(GLOSSARY.map((g) => [g.id, g]));

/* ───────────── служебное ───────────── */

const esc = (s = '') =>
  String(s)
    .replace(/&(?!#?\w+;)/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
const strip = (s = '') => String(s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const words = (s) => strip(s).split(/\s+/).filter(Boolean).length;
const dt = (t) => `${t} — Джон Китс. Ода соловью`;

const NAV = [
  { key: 'strofy', label: 'Строфы', href: 'index.html#soderzhanie' },
  { key: 'solovey', label: 'Соловей', href: 'solovey-i-legenda.html' },
  { key: 'perevody', label: 'Переводы', href: 'o-perevodah.html' },
  { key: 'slovar', label: 'Словарь', href: 'slovar.html' },
  { key: 'hronologiya', label: 'Хронология', href: 'hronologiya.html' },
  { key: 'izdanie', label: 'Об издании', href: 'ob-izdanii.html' },
];

const APPENDIX = [
  {
    file: 'slovar.html',
    title: 'Словарь: имена, мифы и слова',
    desc: 'Имена, мифы и слова, без которых ода остаётся тёмной: от Леты и Гиппокрены до дёрна и «обманчивого эльфа».',
    meta: `${GLOSSARY.length} статей`,
  },
  {
    file: 'hronologiya.html',
    title: 'Хронология: жизнь Китса и судьба оды',
    desc: 'Жизнь поэта, история текста и посмертная судьба оды — в датах и коротких справках.',
    meta: `${CHRONOLOGY.length} дат`,
  },
  {
    file: 'ob-izdanii.html',
    title: 'Об издании: как оно устроено',
    desc: 'Замысел, принципы работы с текстом, оформление и навигация.',
    meta: 'о книге',
  },
];

const FAVICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' rx='5' fill='%230b1110'/%3E%3Cpath d='M12 3.4c.6 4.4 3.6 7.4 8.2 8.6-4.6 1.2-7.6 4.2-8.2 8.6-.6-4.4-3.6-7.4-8.2-8.6C8.4 10.8 11.4 7.8 12 3.4Z' fill='%23c8a76a'/%3E%3C/svg%3E";

/* ───────────── каркас страницы ───────────── */

function header(activeNav) {
  const links = NAV.map(
    (n) =>
      `<a href="${n.href}"${activeNav === n.key ? ' aria-current="page"' : ''}>${n.label}</a>`
  ).join('');
  return `
<header class="site-header">
  <div class="header-inner">
    <a class="brand" href="index.html" aria-label="Ода соловью — к оглавлению">
      <svg class="brand-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 1.6c.7 5.4 4.4 9.1 10.4 10.4-6 1.3-9.7 5-10.4 10.4C11.3 17 7.6 13.3 1.6 12 7.6 10.7 11.3 7 12 1.6Z" fill="currentColor"/></svg>
      <span class="brand-text"><span class="brand-name">Джон Китс</span><span class="brand-book">Ода соловью</span></span>
    </a>
    <nav class="site-nav" aria-label="Разделы издания">${links}</nav>
    <div class="controls">
      <label class="theme-control">
        <span class="visually-hidden">Тема оформления</span>
        <select class="theme-select" data-theme-select aria-label="Тема оформления">
          <option value="night">Ночной сад</option>
          <option value="paper">Бумага</option>
          <option value="dusk">Сумерки</option>
        </select>
      </label>
      <div class="font-controls" role="group" aria-label="Размер шрифта">
        <button type="button" class="font-btn" data-font-smaller aria-label="Уменьшить размер шрифта">A−</button>
        <button type="button" class="font-btn" data-font-larger aria-label="Увеличить размер шрифта">A+</button>
      </div>
    </div>
  </div>
</header>`;
}

function footer() {
  return `
<footer class="site-footer">
  <div class="wrap">
    <div class="footer-grid">
      <div>
        <p class="footer-title display">Джон Китс. <em>Ода соловью</em></p>
        <p>Май 1819 года. Текст оды — общественное достояние; подстрочник, статьи и оформление сделаны для этого издания.</p>
      </div>
      <div>
        <p class="eyebrow">Разделы</p>
        <ul class="footer-links">
          <li><a href="index.html">Оглавление</a></li>
          ${NAV.map((n) => `<li><a href="${n.href}">${n.label}</a></li>`).join('')}
        </ul>
      </div>
    </div>
    <p class="footer-note">Джон Китс. «Ода соловью» (<span lang="en">Ode to a Nightingale</span>), 1819. Издание для медленного чтения.</p>
  </div>
</footer>`;
}

function shell({ page, title, description, main, activeNav = '', chapterId = null }) {
  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="color-scheme" content="dark light">
<link rel="icon" href="${FAVICON}">
<link rel="stylesheet" href="./assets/css/fonts.css">
<link rel="stylesheet" href="./assets/css/book.css">
<script>
(function(){try{var d=document.documentElement,s=window.localStorage;
var t=s.getItem('keats.theme');if(t==='night'||t==='paper'||t==='dusk'){d.setAttribute('data-theme',t);}
if(s.getItem('keats.showEn')!=='1'){d.classList.add('en-hidden');}
var f=parseInt(s.getItem('keats.font'),10);if(!isNaN(f)&&f>=0&&f<=5){d.style.fontSize=[15,16,17,18,19,20][f]+'px';}
}catch(e){}})();
</script>
<script src="./assets/js/book.js" defer></script>
</head>
<body data-page="${esc(page)}"${chapterId ? ` data-chapter="${esc(chapterId)}"` : ''}>
<a class="skip-link" href="#main">Перейти к содержанию</a>
<div class="top-progress" aria-hidden="true"><span data-top-progress></span></div>
${header(activeNav)}
<main id="main">
${main}
</main>
${footer()}
</body>
</html>
`;
}

/* ───────────── общие блоки ───────────── */

function crumbs(section) {
  return `<nav class="crumbs" aria-label="Хлебные крошки"><a href="index.html#soderzhanie">Оглавление</a><span aria-hidden="true">/</span><span>${section}</span></nav>`;
}

function renderQuote(q) {
  const en = q.en.map((l) => esc(l)).join('<br>');
  return `<figure class="pullquote">
  <blockquote><p class="pq-en" lang="en">${en}</p><p class="pq-ru">${q.ru}</p></blockquote>
  ${q.src ? `<figcaption class="pq-src">${q.src}</figcaption>` : ''}
</figure>`;
}

function renderBlocks(blocks = []) {
  return blocks
    .map((b) => {
      switch (b.t) {
        case 'p':
          return `<p>${b.x}</p>`;
        case 'h2':
          return `<h2>${b.x}</h2>`;
        case 'h3':
          return `<h3>${b.x}</h3>`;
        case 'list':
          return `<ul class="prose-list">${b.items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
        case 'table':
          return `<div class="table-wrap"><table class="word-table">
<thead><tr>${b.head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>
<tbody>${b.rows
            .map((r) => `<tr>${r.map((c, i) => (i === 0 ? `<th scope="row" lang="en">${c}</th>` : `<td>${c}</td>`)).join('')}</tr>`)
            .join('')}</tbody>
</table></div>`;
        case 'quote':
          return renderQuote(b);
        default:
          return '';
      }
    })
    .join('\n');
}

const PLATE = `<figure class="plate">
  <img src="./assets/images/nightingale-engraving.jpg" alt="Соловей с раскрытым клювом на цветущей ветке боярышника; гравюра" width="900" height="1200" loading="lazy" decoding="async">
  <figcaption>Соловей на ветке боярышника. Иллюстрация к изданию.</figcaption>
</figure>`;

function termsCard(ids) {
  if (!ids || !ids.length) return '';
  const items = ids
    .map((id) => GLOSS.get(id))
    .filter(Boolean)
    .map(
      (g) => `<div class="term">
  <dt><span class="term-en" lang="en">${g.term}</span> <span class="term-ru">— ${g.ru}</span></dt>
  <dd>${g.brief}</dd>
</div>`
    )
    .join('\n');
  return `<section class="aside-card" aria-label="Слова и имена">
  <h2 class="aside-title">Слова и имена</h2>
  <dl class="terms">${items}</dl>
  <a class="aside-link" href="slovar.html">Весь словарь</a>
</section>`;
}

function observeCard(items) {
  if (!items || !items.length) return '';
  return `<section class="aside-card" aria-label="Присмотритесь">
  <h2 class="aside-title">Присмотритесь</h2>
  <ul class="observe">${items.map((i) => `<li>${i}</li>`).join('')}</ul>
</section>`;
}

function pager(prev, next) {
  const cards = [];
  if (prev)
    cards.push(
      `<a class="pager-card prev" href="${prev.file}"><span class="dir">← Назад</span><span class="pt">${esc(prev.full)}</span></a>`
    );
  if (next)
    cards.push(
      `<a class="pager-card next" href="${next.file}"><span class="dir">Далее →</span><span class="pt">${esc(next.full)}</span></a>`
    );
  return `<nav class="pager${cards.length === 1 ? ' pager-single' : ''}" aria-label="Соседние страницы">
${cards.join('\n')}
</nav>`;
}

function endCard() {
  return `<aside class="end-card" aria-label="Конец чтения">
  <p class="eyebrow">Конец чтения</p>
  <h2>Вы дочитали оду</h2>
  <p>Теперь можно вернуться к началу, заглянуть в словарь или посмотреть, как сложилась судьба этих строк.</p>
  <div class="end-actions">
    <a class="btn btn-primary" href="index.html#soderzhanie">К оглавлению</a>
    <a class="btn btn-outline" href="slovar.html">Словарь</a>
    <a class="btn btn-outline" href="hronologiya.html">Хронология</a>
  </div>
</aside>`;
}

/* ───────────── главная ───────────── */

function tocReadingItem(item) {
  return `<li class="toc-item" data-toc-item="${item.id}">
  <span class="toc-num" aria-hidden="true">${item.tocNum}</span>
  <a class="toc-link" href="${item.file}">
    <span class="toc-main"><span class="toc-title">${esc(item.full)}</span><span class="toc-desc">${esc(item.tocDesc)}</span></span>
    <span class="toc-meta"><span class="toc-read" data-read-dot="${item.id}" aria-hidden="true"></span><span>${item.type === 'stanza' ? '10 строк' : 'послесловие'}</span></span>
  </a>
</li>`;
}

function tocAppendixItem(item) {
  return `<li class="toc-item toc-item-appendix">
  <span class="toc-num toc-num-dash" aria-hidden="true">—</span>
  <a class="toc-link" href="${item.file}">
    <span class="toc-main"><span class="toc-title">${esc(item.title)}</span><span class="toc-desc">${esc(item.desc)}</span></span>
    <span class="toc-meta"><span>${esc(item.meta)}</span></span>
  </a>
</li>`;
}

function renderHome() {
  const hero = `<section class="hero" aria-labelledby="hero-title">
  <div class="hero-shade" aria-hidden="true"></div>
  <div class="hero-inner">
    <p class="hero-kicker">${esc(HOME.heroKicker)}</p>
    <h1 class="hero-title" id="hero-title"><span class="hero-line">${esc(HOME.heroTitle[0])}</span><span class="hero-line">${esc(HOME.heroTitle[1])}</span></h1>
    <p class="hero-alt" lang="en">${esc(HOME.heroAlt)}</p>
    <p class="hero-lead">${esc(HOME.heroLead)}</p>
    <div class="hero-actions">
      <a class="btn btn-primary" href="strofa-1.html">Начать чтение <span aria-hidden="true">→</span></a>
      <a class="btn btn-outline" href="#soderzhanie">Оглавление</a>
    </div>
  </div>
</section>`;

  const intro = `<section class="section section-intro" aria-label="О оде">
  <div class="wrap">
    <div class="intro-grid">
      <div class="intro-text">
        ${HOME.intro.map((p, i) => `<p${i === 0 ? ' class="lead-p"' : ''}>${p}</p>`).join('\n        ')}
        <div class="reading-state" data-reading-state hidden>
          <div class="rs-main">
            <p class="eyebrow">Ваш путь</p>
            <p class="rs-line"><a class="rs-resume" href="strofa-1.html" data-resume-link>Начать чтение</a></p>
            <div class="rs-bar" role="progressbar" aria-label="Прочитано страниц" aria-valuemin="0" aria-valuemax="${READING.length}" aria-valuenow="0" data-progress-track><span data-progress-bar></span></div>
            <p class="rs-note" data-progress-text>Прочитано 0 из ${READING.length}</p>
          </div>
          <div class="rs-side">
            <p class="eyebrow">Закладка</p>
            <p class="rs-line" data-bookmark-text>Закладок пока нет</p>
            <p class="rs-note">Всё сохраняется в вашем браузере.</p>
          </div>
        </div>
      </div>
      <aside class="passport" aria-label="Паспорт оды">
        <h2>Паспорт оды</h2>
        <dl class="passport-list">${HOME.passport.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      </aside>
    </div>
  </div>
</section>`;

  const toc = `<section class="section" id="soderzhanie" aria-labelledby="toc-title">
  <div class="wrap">
    <div class="section-head">
      <div><p class="eyebrow">Читать</p><h2 class="section-title" id="toc-title">Содержание</h2></div>
      <p class="section-note">Ода — восемь строф и два послесловия. В приложениях — словарь, хронология и рассказ о том, как устроена эта книга.</p>
    </div>
    <div class="toc-group">
      <h3 class="toc-group-title"><span class="eyebrow">Ода</span><span class="toc-rule" aria-hidden="true"></span><span class="toc-count">8 строф</span></h3>
      <ol class="toc">${READING.filter((i) => i.type === 'stanza').map(tocReadingItem).join('\n')}</ol>
    </div>
    <div class="toc-group">
      <h3 class="toc-group-title"><span class="eyebrow">Послесловие</span><span class="toc-rule" aria-hidden="true"></span><span class="toc-count">2 статьи</span></h3>
      <ol class="toc">${AFTERWORDS.map(tocReadingItem).join('\n')}</ol>
    </div>
    <div class="toc-group">
      <h3 class="toc-group-title"><span class="eyebrow">Приложения</span><span class="toc-rule" aria-hidden="true"></span><span class="toc-count">справочный аппарат</span></h3>
      <ol class="toc">${APPENDIX.map(tocAppendixItem).join('\n')}</ol>
    </div>
  </div>
</section>`;

  const features = `<section class="section" id="kak-chitat" aria-labelledby="feat-title">
  <div class="wrap">
    <div class="section-head">
      <div><p class="eyebrow">Пока вы читаете</p><h2 class="section-title" id="feat-title">Как читать</h2></div>
      <p class="section-note">Издание помнит, где вы остановились, и подстраивается под ваш способ чтения. Ничего не нужно устанавливать или регистрировать.</p>
    </div>
    <div class="features">
      ${HOME.features.map((f) => `<section class="feature"><span class="feature-k" aria-hidden="true">${f.k}</span><h3>${esc(f.t)}</h3><p>${esc(f.x)}</p></section>`).join('\n      ')}
    </div>
  </div>
</section>`;

  return shell({
    page: 'home',
    title: 'Джон Китс. Ода соловью — издание в восьми строфах',
    description:
      '«Ода соловью» Джона Китса: восемь строф с подстрочником и пояснениями, послесловие, словарь, хронология и три темы оформления.',
    main: `${hero}\n${intro}\n${toc}\n${features}`,
  });
}

/* ───────────── страницы строф и послесловий ───────────── */

function chaptersAside(item) {
  return `${termsCard(item.terms)}${observeCard(item.observe)}`;
}

function renderChapterPage(item, index) {
  const prev = READING[index - 1];
  const next = READING[index + 1];
  const isStanza = item.type === 'stanza';
  const number = isStanza ? item.startLine + item.lines.length - 1 : 0;
  const bodyBlocks = item.essay || item.blocks || [];
  const bodyText = bodyBlocks
    .map((b) => b.x || (b.items ? b.items.join(' ') : '') || (b.rows ? b.rows.flat().join(' ') : '') || b.ru || '')
    .join(' ');
  const minutes = Math.max(2, Math.ceil((words(item.lead) + words(bodyText) + words(item.quote?.ru || '')) / 170));

  let article;
  if (isStanza) {
    const lines = item.lines
      .map(
        ([en, ru], i) =>
          `<li class="poem-line"><span class="ln" aria-hidden="true">${item.startLine + i}</span><span class="line-body"><span class="line-ru">${esc(ru)}</span><span class="line-en" lang="en">${esc(en)}</span></span></li>`
      )
      .join('\n');
    article = `
<header class="chapter-head">
  ${crumbs('Ода')}
  <p class="eyebrow">${esc(item.eyebrow)}</p>
  <h1 class="chapter-title">${esc(item.title)}</h1>
  <p class="chapter-lead">${esc(item.lead)}</p>
  <div class="chapter-bar">
    <p class="chapter-meta"><span>Строфа ${item.roman}</span><span>строки ${item.startLine}–${number}</span><span>${minutes} мин чтения</span><span class="read-flag" data-read-flag>✓ прочитано</span></p>
    <div class="chapter-tools">
      <button type="button" class="tool" data-bookmark="${item.id}" aria-pressed="false"><span class="tool-star" aria-hidden="true">☆</span><span data-bookmark-label>Сохранить закладку</span></button>
      <button type="button" class="tool" data-toggle-en aria-pressed="false"><span data-en-label>Показать оригинал</span></button>
    </div>
  </div>
</header>
<div class="reader">
  <div class="reader-main">
    <section class="poem" aria-label="Текст строфы">
      <div class="poem-head"><span class="eyebrow">Оригинал и подстрочник</span><span class="poem-source">Строфа ${item.roman} · строки ${item.startLine}–${number}</span></div>
      <ol class="poem-lines" start="${item.startLine}">
${lines}
      </ol>
    </section>
    <div class="essay">
${renderBlocks(item.essay)}
${renderQuote(item.quote)}
    </div>
  </div>
  <aside class="reader-aside is-sticky" aria-label="Примечания к строфе">
    ${chaptersAside(item)}
  </aside>
</div>`;
  } else {
    const aside = item.aside
      ? `<aside class="reader-aside" aria-label="Иллюстрация и примечания">
    ${item.aside.plate ? PLATE : ''}
    ${termsCard(item.aside.terms)}
  </aside>`
      : '';
    article = `
<header class="chapter-head">
  ${crumbs('Послесловие')}
  <p class="eyebrow">${esc(item.eyebrow)}</p>
  <h1 class="chapter-title">${esc(item.title)}</h1>
  <p class="chapter-lead">${esc(item.lead)}</p>
  <div class="chapter-bar">
    <p class="chapter-meta"><span>${esc(item.eyebrow)}</span><span>${minutes} мин чтения</span><span class="read-flag" data-read-flag>✓ прочитано</span></p>
    <div class="chapter-tools">
      <button type="button" class="tool" data-bookmark="${item.id}" aria-pressed="false"><span class="tool-star" aria-hidden="true">☆</span><span data-bookmark-label>Сохранить закладку</span></button>
    </div>
  </div>
</header>
${aside ? `<div class="reader">
  <div class="reader-main"><div class="essay essay-long">
${renderBlocks(item.blocks)}
  </div></div>
  ${aside}
</div>` : `<div class="reader-single"><div class="essay essay-long">
${renderBlocks(item.blocks)}
</div></div>`}`;
  }

  const main = `<article class="chapter wrap" data-chapter-id="${item.id}">
${article}
<div class="chapter-end" data-chapter-end aria-hidden="true"></div>
${pager(prev, next)}
${next ? '' : endCard()}
<p class="dash-nav"><a class="aside-link" href="index.html#soderzhanie">Вернуться к содержанию</a></p>
</article>`;

  return shell({
    page: item.id,
    title: dt(item.full),
    description: item.tocDesc,
    main,
    chapterId: item.id,
    activeNav:
      item.id === 'solovey-i-legenda' ? 'solovey' : item.id === 'o-perevodah' ? 'perevody' : '',
  });
}

/* ───────────── словарь ───────────── */

function sortedGlossary() {
  return [...GLOSSARY].sort((a, b) => a.term.toLowerCase().localeCompare(b.term.toLowerCase(), 'en'));
}

function renderGlossary() {
  const sorted = sortedGlossary();
  const groups = [];
  for (const g of sorted) {
    const letter = g.term[0].toUpperCase();
    let last = groups[groups.length - 1];
    if (!last || last.letter !== letter) {
      last = { letter, items: [] };
      groups.push(last);
    }
    last.items.push(g);
  }
  const list = groups
    .map(
      (grp) => `<section class="g-group" data-glossary-group>
  <h2 class="g-letter" aria-label="Буква ${grp.letter}">${grp.letter}</h2>
  <div class="g-items">
${grp.items
        .map(
          (g) => `<article class="g-entry" id="${g.id}" data-glossary-item>
  <h3 class="g-term"><span class="g-en" lang="en">${g.term}</span> <span class="g-ru">— ${g.ru}</span></h3>
  <p class="g-full">${g.full}</p>
</article>`
        )
        .join('\n')}
  </div>
</section>`
    )
    .join('\n');

  const main = `<article class="page wrap">
  <header class="page-head">
    ${crumbs('Приложение')}
    <p class="eyebrow">Приложение</p>
    <h1 class="chapter-title">Словарь</h1>
    <p class="chapter-lead">Имена, мифы и слова, без которых ода остаётся тёмной: от Леты и Гиппокрены до дёрна и «обманчивого эльфа».</p>
  </header>
  <div class="glossary-tools" data-glossary-tools hidden>
    <label class="filter-label" for="glossary-filter">Найти слово или имя</label>
    <input class="filter-input" id="glossary-filter" type="search" data-glossary-filter placeholder="Например, forlorn или Лета" autocomplete="off" spellcheck="false">
    <button type="button" class="filter-reset" data-glossary-reset hidden>Сбросить</button>
  </div>
  <p class="glossary-status" data-glossary-count aria-live="polite">${GLOSSARY.length} статей</p>
  <div class="glossary">
${list}
  </div>
  <p class="dash-nav"><a class="aside-link" href="index.html#soderzhanie">Вернуться к содержанию</a></p>
</article>`;

  return shell({
    page: 'slovar',
    title: dt('Словарь'),
    description: 'Словарь к «Оде соловью»: античные имена, мифы и слова, без которых текст остаётся тёмным.',
    main,
    activeNav: 'slovar',
  });
}

/* ───────────── хронология ───────────── */

function renderChronology() {
  const items = CHRONOLOGY.map(
    ([date, text]) => `<li class="tl-item"><span class="tl-date">${date}</span><div class="tl-text">${text}</div></li>`
  ).join('\n');
  const main = `<article class="page wrap">
  <header class="page-head">
    ${crumbs('Приложение')}
    <p class="eyebrow">Приложение</p>
    <h1 class="chapter-title">Хронология</h1>
    <p class="chapter-lead">Жизнь Китса, история оды и её посмертная судьба — в датах и коротких справках.</p>
  </header>
  <ol class="timeline">
${items}
  </ol>
  <div class="essay essay-after">
    <h2>Текст и его судьба</h2>
    <p>Ода дошла до нас в двух основных публикациях: журнальной (<span lang="en">Annals of the Fine Arts</span>, 1819) и книжной (сборник 1820 года). В этом издании английский текст печатается по сборнику 1820 года.</p>
    <p>При жизни Китса его поэзия не получила широкого признания; слава пришла посмертно, во многом благодаря друзьям и биографам — Чарльзу Брауну, Чарльзу Уэнтворту Дилку и Ричарду Монктону Милнсу. Сегодня «Ода соловью» — один из самых читаемых текстов английского романтизма, и её последний вопрос — «я бодрствую или сплю?» — звучит так же открыто, как в 1819 году.</p>
  </div>
  <p class="dash-nav"><a class="aside-link" href="index.html#soderzhanie">Вернуться к содержанию</a></p>
</article>`;

  return shell({
    page: 'hronologiya',
    title: dt('Хронология'),
    description: 'Хронология жизни Джона Китса и судьбы «Оды соловью»: 1795–1848 годы и немного о тексте.',
    main,
    activeNav: 'hronologiya',
  });
}

/* ───────────── об издании ───────────── */

function renderAbout() {
  const main = `<article class="page wrap">
  <header class="page-head">
    ${crumbs('Приложение')}
    <p class="eyebrow">Приложение</p>
    <h1 class="chapter-title">Об издании</h1>
    <p class="chapter-lead">${esc(ABOUT.lead)}</p>
  </header>
  <div class="essay essay-long">
${renderBlocks(ABOUT.blocks)}
    <p class="dash-nav"><a class="aside-link" href="index.html#soderzhanie">Вернуться к содержанию</a></p>
  </div>
</article>`;

  return shell({
    page: 'ob-izdanii',
    title: dt('Об издании'),
    description: 'Об издании «Оды соловью»: замысел, принципы подстрочника, оформление и навигация.',
    main,
    activeNav: 'izdanie',
  });
}

/* ───────────── запись ───────────── */

const written = [];
function write(relFile, html) {
  const target = relFile === 'index.html' ? path.join(ROOT, relFile) : path.join(PUBLIC, relFile);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, html);
  written.push(relFile);
}

write('index.html', renderHome());
READING.forEach((item, i) => write(item.file, renderChapterPage(item, i)));
write('slovar.html', renderGlossary());
write('hronologiya.html', renderChronology());
write('ob-izdanii.html', renderAbout());

console.log(`Собрано страниц: ${written.length}`);
console.log(written.join(' · '));
console.log(`Строф: ${READING.filter((i) => i.type === 'stanza').length}, статей словаря: ${GLOSSARY.length}, дат: ${CHRONOLOGY.length}`);
