#!/usr/bin/env node
/**
 * Генератор статических страниц книги «Ким» (Редьярд Киплинг).
 * Читает исходный текст (lib.ru, перевод М. Клягиной-Кондратьевой),
 * разбивает на 15 глав и собирает: оглавление, страницы глав,
 * страницу «Об издании» и служебные данные для читалки.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_CHAPTERS = join(ROOT, 'public', 'chapters');
const OUT_JS = join(ROOT, 'public', 'js');
mkdirSync(OUT_CHAPTERS, { recursive: true });
mkdirSync(OUT_JS, { recursive: true });

/* ------------------------------------------------------------------ */
/* 1. Разбор исходного текста                                          */
/* ------------------------------------------------------------------ */

let raw = readFileSync(join(ROOT, 'source', 'kim-libru.html'), 'utf-8');
// В заголовках X и XIV набраны кириллической «Х» — нормализуем в латиницу
raw = raw.replace(/ГЛАВА\s+Х/g, 'ГЛАВА X');
// вырезаем скрипты/стили/счётчики
raw = raw.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');

const startIdx = raw.indexOf('<b>ГЛАВА I</b>');
if (startIdx < 0) throw new Error('Не найден заголовок первой главы');
const body = raw.slice(startIdx);

const headRe = /<b>ГЛАВА ([IVXL]+)<\/b>/g;
const heads = [];
let m;
while ((m = headRe.exec(body))) heads.push({ num: m[1], at: m.index });
if (heads.length !== 15) throw new Error(`Ожидалось 15 глав, найдено ${heads.length}`);

const PLACE_OPEN = '\u0001';
const PLACE_CLOSE = '\u0002';

function typographQuotes(s) {
  // «ёлочки» с вложенными „лапками“: открытием/закрытием управляет контекст
  const arr = [...s];
  const stack = [];
  const closingCtx = /[\p{L}\p{N}.,!?:;…—–)%»“]/u;
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] !== '"') continue;
    const prev = i > 0 ? arr[i - 1] : '';
    if (stack.length && closingCtx.test(prev)) {
      arr[i] = stack.pop();
    } else {
      arr[i] = stack.length ? '„' : '«';
      stack.push(stack.length ? '“' : '»');
    }
  }
  return arr.join('');
}

function cleanPiece(piece) {
  // сохраняем курсив, выкидываем остальную разметку
  let s = piece
    .replace(/<i>/gi, PLACE_OPEN)
    .replace(/<\/i>/gi, PLACE_CLOSE)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&laquo;/g, '«')
    .replace(/&raquo;/g, '»')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&hellip;/g, '…')
    .replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(+d))
    .replace(/&amp;/g, '&');
  s = s.replace(/--/g, '—').replace(/(^|\s)-(\s)/g, '$1—$2');
  s = s.replace(/[\t\u00a0 ]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();
  s = typographQuotes(s);
  s = s.replace(new RegExp(PLACE_OPEN, 'g'), '<em>').replace(new RegExp(PLACE_CLOSE, 'g'), '</em>');
  return s;
}

const chapters = [];
for (let i = 0; i < heads.length; i++) {
  const from = body.indexOf('</h4>', heads[i].at);
  const to = i + 1 < heads.length ? heads[i + 1].at : body.length;
  const seg = body.slice(from, to);

  // эпиграф: <div align="right">…</div> сразу после заголовка
  let epigraph = null;
  const epiM = seg.match(/<div align="right"\s*>\s*<p\s*>([\s\S]*?)<\/p>/);
  if (epiM) {
    const inner = epiM[1];
    const cites = [...inner.matchAll(/<i>([\s\S]*?)<\/i>/g)]
      .map((x) => x[1].replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    const cleanLine = (l) =>
      typographQuotes(
        l
          .replace(/<[^>]+>/g, '')
          .replace(/&nbsp;/g, ' ')
          .replace(/&laquo;/g, '«')
          .replace(/&raquo;/g, '»')
          .replace(/&mdash;/g, '—')
          .replace(/&quot;/g, '"')
          .replace(/--/g, '—')
          .replace(/\s+/g, ' ')
          .trim(),
      );
    const lines = inner
      .replace(/<i>[\s\S]*?<\/i>/g, '')
      .split(/<br\s*\/?>/i)
      .map(cleanLine)
      .filter(Boolean);
    if (lines.length) epigraph = { lines, cite: cites.length ? typographQuotes(cites.join('. ')) : null };
  }

  // абзацы: <dd>… (без закрывающего тега) до следующей главы
  const pieces = seg.split('<dd>').slice(1);
  const paras = [];
  for (let p of pieces) {
    // отрубаем служебный мусор в конце файла
    p = p.split(/<hr|<noindex|<table|<!--|<\/body|<h2|<h3|<center/i)[0];
    const hasBr = /<br\s*\/?>/i.test(p);
    const text = cleanPiece(p.replace(/<br\s*\/?>/gi, '\n'));
    if (!text || text.replace(/[^\p{L}\p{N}]/gu, '').length < 3) continue;
    paras.push({ text, verse: hasBr && text.includes('\n') });
  }
  if (!paras.length) throw new Error(`Глава ${heads[i].num}: не найдено абзацев`);

  const plain = paras.map((p) => p.text.replace(/<\/?em>/g, '')).join(' ');
  const words = plain.split(/\s+/).filter(Boolean).length;

  const firstPlain = paras[0].text.replace(/<\/?em>/g, '');
  const firstLine =
    (firstPlain.length > 108 ? firstPlain.slice(0, 108).replace(/\s+\S*$/, '') + '…' : firstPlain)
      .replace(/^—\s*/, '')
      .replace(/\s+/g, ' ');

  chapters.push({
    id: `ch-${String(i + 1).padStart(2, '0')}`,
    idx: i + 1,
    num: heads[i].num,
    epigraph,
    paras,
    words,
    minutes: Math.max(1, Math.round(words / 180)),
    firstLine,
  });
}

const totalWords = chapters.reduce((s, c) => s + c.words, 0);
const totalMinutes = chapters.reduce((s, c) => s + c.minutes, 0);
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009');
const totalHours = `${Math.floor(totalMinutes / 60)} ч ${totalMinutes % 60 ? (totalMinutes % 60) + ' мин' : ''}`.trim();

console.log(`Глав: ${chapters.length}, слов: ${totalWords}, минут: ${totalMinutes}`);

/* ------------------------------------------------------------------ */
/* 2. Графика (inline SVG)                                             */
/* ------------------------------------------------------------------ */

const WHEEL = `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="24" cy="24" r="20.5" stroke="currentColor" stroke-width="1.6"/><circle cx="24" cy="24" r="3.4" fill="currentColor"/><path stroke="currentColor" stroke-width="1.6" stroke-linecap="round" d="M24 4.5v15M24 28.5v15M4.5 24h15M28.5 24h15M10.2 10.2l10.6 10.6M27.2 27.2l10.6 10.6M37.8 10.2 27.2 20.8M20.8 27.2 10.2 37.8"/><circle cx="24" cy="24" r="15.5" stroke="currentColor" stroke-width=".9" stroke-dasharray="2.2 3.4"/></svg>`;

const LOTUS = `<svg viewBox="0 0 56 28" fill="none" aria-hidden="true"><path d="M28 24c-3.4-4.2-5.1-8.6-5.1-13.2C22.9 6.6 24.9 3.2 28 1c3.1 2.2 5.1 5.6 5.1 9.8 0 4.6-1.7 9-5.1 13.2Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M28 24c-5.8-1.6-10.4-4.5-13.7-8.6-2.6-3.2-4-6.6-4.3-10.2 3.6.4 7 1.9 10.2 4.5M28 24c5.8-1.6 10.4-4.5 13.7-8.6 2.6-3.2 4-6.6 4.3-10.2-3.6.4-7 1.9-10.2 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 24h48" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-dasharray="1 5"/></svg>`;

const ARROW_R = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 12h17m0 0-6-6m6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ARROW_L = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M21 12H4m0 0 6-6m-6 6 6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const ICON_SUN = `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4.4" stroke="currentColor" stroke-width="1.7"/><path stroke="currentColor" stroke-width="1.7" stroke-linecap="round" d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5 5l1.8 1.8M17.2 17.2 19 19M19 5l-1.8 1.8M6.8 17.2 5 19"/></svg>`;
const ICON_LAMP = `<svg viewBox="0 0 24 24" fill="none"><path d="M7 15.5c-1.6-1.5-2.5-3.4-2.5-5.5A7.5 7.5 0 0 1 19.5 10c0 2.1-.9 4-2.5 5.5H7Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M9.5 19h5M10.7 22h2.6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`;
const ICON_MOON = `<svg viewBox="0 0 24 24" fill="none"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>`;
const ICON_LIST = `<svg viewBox="0 0 24 24" fill="none"><path stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M4 6h16M4 12h10M4 18h16"/></svg>`;

const FAVICON =
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="9" fill="#1c2f27"/><g stroke="#d9a83f" fill="none" stroke-width="2.4"><circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="3" fill="#d9a83f"/><path d="M24 7v34M7 24h34M12 12l24 24M36 12 12 36"/></g></svg>`,
  );

/* ------------------------------------------------------------------ */
/* 3. Общие фрагменты                                                  */
/* ------------------------------------------------------------------ */

const FONTS = `
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Literata:ital,opsz,wght@0,7..72,300..800;1,7..72,300..800&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap" rel="stylesheet">`;

function head(title, description, cssHref) {
  return `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="icon" href="${FAVICON}">
${FONTS}
<link rel="stylesheet" href="${cssHref}">
</head>`;
}

const tocListHtml = (prefix, currentId, cls) =>
  chapters
    .map(
      (c) =>
        `<li class="${cls}__item${c.id === currentId ? ' is-current' : ''}" data-id="${c.id}"><a href="${prefix}${c.id}.html"><span class="${cls}__num">${c.num}</span><span class="${cls}__label">Глава ${c.num}</span><span class="${cls}__line">${c.firstLine}</span><span class="${cls}__meta">${c.minutes} мин</span></a></li>`,
    )
    .join('\n');

/* ------------------------------------------------------------------ */
/* 4. Страницы глав                                                    */
/* ------------------------------------------------------------------ */

for (let i = 0; i < chapters.length; i++) {
  const ch = chapters[i];
  const prev = chapters[i - 1];
  const next = chapters[i + 1];

  const parasHtml = ch.paras
    .map((p, j) => {
      const cls = j === 0 ? ' class="lead"' : p.verse ? ' class="verse"' : '';
      const txt = p.text.replace(/\n/g, '<br>');
      return `<p${cls}>${txt}</p>`;
    })
    .join('\n');

  const epiHtml = ch.epigraph
    ? `<blockquote class="epigraph">
${ch.epigraph.lines.map((l) => `<p>${l}</p>`).join('\n')}
${ch.epigraph.cite ? `<cite>${ch.epigraph.cite}</cite>` : ''}
</blockquote>`
    : '';

  const prevCard = prev
    ? `<a class="chnav__card chnav__card--prev" href="${prev.id}.html">
      <span class="chnav__dir">${ARROW_L} Предыдущая глава</span>
      <span class="chnav__num">Глава ${prev.num}</span>
      <span class="chnav__hint">${prev.firstLine}</span>
    </a>`
    : `<a class="chnav__card chnav__card--prev" href="../index.html">
      <span class="chnav__dir">${ARROW_L} К началу</span>
      <span class="chnav__num">Титульный лист</span>
      <span class="chnav__hint">Оглавление и сведения о романе</span>
    </a>`;

  const nextCard = next
    ? `<a class="chnav__card chnav__card--next" href="${next.id}.html">
      <span class="chnav__dir">Следующая глава ${ARROW_R}</span>
      <span class="chnav__num">Глава ${next.num}</span>
      <span class="chnav__hint">${next.firstLine}</span>
    </a>`
    : `<a class="chnav__card chnav__card--next" href="../index.html">
      <span class="chnav__dir">Конец романа ${ARROW_R}</span>
      <span class="chnav__num">К оглавлению</span>
      <span class="chnav__hint">Роман прочитан — вернуться к списку глав</span>
    </a>`;

  const tocPanel = `<div class="tocpop__panel" id="tocPanel" hidden>
<div class="tocpop__head">Оглавление</div>
<ol class="tocpop__list">
${chapters
  .map(
    (c) =>
      `<li${c.id === ch.id ? ' class="is-current"' : ''}><a href="${c.id}.html"><span class="tocpop__num">${c.num}</span><span class="tocpop__line">${c.firstLine}</span></a></li>`,
  )
  .join('\n')}
</ol>
</div>`;

  const page = `${head(
    `Глава ${ch.num} — Ким — Редьярд Киплинг`,
    `Редьярд Киплинг, «Ким», глава ${ch.num}. ${ch.firstLine}`,
    '../css/style.css',
  )}
<body data-chapter="${ch.id}" data-chapter-index="${i}">
<div class="progress" id="progressBar" aria-hidden="true"><i id="progressFill"></i></div>

<header class="toolbar">
  <a class="toolbar__brand" href="../index.html" aria-label="К титульному листу">
    <span class="toolbar__wheel">${WHEEL}</span>
    <span class="toolbar__book">КИМ</span>
    <span class="toolbar__author">Редьярд Киплинг</span>
  </a>
  <div class="toolbar__where" id="whereLabel">Глава ${ch.num} из XV</div>
  <nav class="toolbar__tools" aria-label="Настройки чтения">
    <button class="tool" id="fontMinus" title="Уменьшить шрифт" aria-label="Уменьшить шрифт"><span class="tool__a tool__a--sm">А</span></button>
    <button class="tool" id="fontPlus" title="Увеличить шрифт" aria-label="Увеличить шрифт"><span class="tool__a">А</span></button>
    <button class="tool" id="themeBtn" title="Сменить тему (день / лампа / ночь)" aria-label="Сменить тему">
      <span class="tool__ico tool__ico--sun">${ICON_SUN}</span><span class="tool__ico tool__ico--lamp">${ICON_LAMP}</span><span class="tool__ico tool__ico--moon">${ICON_MOON}</span>
    </button>
    <div class="tocpop">
      <button class="tool tool--wide" id="tocBtn" aria-expanded="false" aria-label="Оглавление"><span class="tool__ico tool__ico--list">${ICON_LIST}</span><span class="tool__txt">Оглавление</span></button>
      ${tocPanel}
    </div>
  </nav>
</header>

<main class="chapter">
  <article class="prose">
    <header class="chapter__head reveal">
      <div class="chapter__kicker">Редьярд Киплинг · роман «Ким»</div>
      <h1 class="chapter__title"><span class="chapter__word">Глава</span> <span class="chapter__num">${ch.num}</span></h1>
      <div class="chapter__meta">${LOTUS}<span>≈ ${ch.minutes} мин чтения · ${fmt(ch.words)} слов</span>${LOTUS}</div>
      ${epiHtml}
    </header>
    <div class="chapter__body">
${parasHtml}
    </div>
    <footer class="endmark">
      <div class="endmark__rule"></div>
      <span class="endmark__wheel">${WHEEL}</span>
      <div class="endmark__label">Конец главы ${ch.num}</div>
    </footer>
  </article>

  <nav class="chnav" aria-label="Переход по главам">
    ${prevCard}
    <a class="chnav__card chnav__card--home" href="../index.html">
      <span class="chnav__dir">Оглавление</span>
      <span class="chnav__num">XV глав</span>
      <span class="chnav__hint">Титульный лист романа</span>
    </a>
    ${nextCard}
  </nav>
</main>

<footer class="foot">
  <div class="foot__inner">
    <p>Редьярд Киплинг · «Ким» (1901) · Перевод М. Клягиной-Кондратьевой</p>
    <p class="foot__links"><a href="../index.html">Оглавление</a><a href="../about.html">Об издании</a><a href="#top" id="toTop">Наверх ↑</a></p>
  </div>
</footer>

<script src="../js/book-data.js"></script>
<script src="../js/reader.js"></script>
</body>
</html>`;

  writeFileSync(join(OUT_CHAPTERS, `${ch.id}.html`), page);
}
console.log('Страницы глав записаны:', chapters.map((c) => c.id).join(', '));

/* ------------------------------------------------------------------ */
/* 5. Данные книги для читалки и титульного листа                      */
/* ------------------------------------------------------------------ */

const bookData = `window.KIM_BOOK = ${JSON.stringify(
  {
    totalWords,
    totalMinutes,
    chapters: chapters.map((c) => ({
      id: c.id,
      num: c.num,
      words: c.words,
      minutes: c.minutes,
      firstLine: c.firstLine,
    })),
  },
  null,
  1,
)};
`;
writeFileSync(join(OUT_JS, 'book-data.js'), bookData);

/* ------------------------------------------------------------------ */
/* 6. Титульный лист (index.html)                                      */
/* ------------------------------------------------------------------ */

const QUOTES = [
  {
    text: 'В городе его прозвали Дружком Всего Мира: и очень часто, будучи гибким и незаметным, он ночью на кишевших людьми крышах исполнял поручения лощеных и блестящих молодых людей из высшего света.',
    cite: 'Глава I',
  },
  {
    text: 'Явятся Красный Бык и полковник верхом на коне, но отец говорил, что сначала придут два человека, чтобы подготовить почву.',
    cite: 'Глава I',
  },
  {
    text: 'Тогда чей-то голос крикнул: „Река! Иди к Реке!“ — и я взглянул на весь мир, который был таким, каким я видел его раньше, — единый во времени, единый в пространстве, и я ясно увидел Реку Стрелы у своих ног.',
    cite: 'Глава XV',
  },
  {
    text: 'Кто владеет Зам-Замой, этим „огнедышащим драконом“, владеет Пенджабом, ибо огромное орудие из позеленевшей бронзы всегда служит первой добычей завоевателя.',
    cite: 'Глава I',
  },
];

const contentsRows = chapters
  .map(
    (c, i) => `<li class="contents__row reveal" style="transition-delay:${Math.min(i * 45, 400)}ms" data-id="${c.id}">
  <a href="chapters/${c.id}.html">
    <span class="contents__num">${c.num}</span>
    <span class="contents__main">
      <span class="contents__label">Глава ${c.num}</span>
      <span class="contents__line">${c.firstLine}</span>
    </span>
    <span class="contents__meta"><span>${c.minutes} мин</span><span class="contents__arrow">${ARROW_R}</span></span>
  </a>
</li>`,
  )
  .join('\n');

const quoteSlides = QUOTES.map(
  (q, i) =>
    `<figure class="quotes__slide${i === 0 ? ' is-on' : ''}" data-i="${i}">
  <blockquote>${q.text}</blockquote>
  <figcaption>— ${q.cite}</figcaption>
</figure>`,
).join('\n');
const quoteDots = QUOTES.map((_, i) => `<button class="quotes__dot${i === 0 ? ' is-on' : ''}" data-i="${i}" aria-label="Цитата ${i + 1}"></button>`).join('');

const landing = `${head(
  'Ким — Редьярд Киплинг · читать онлайн',
  'Редьярд Киплинг. «Ким» (1901) — роман в пятнадцати главах. Перевод М. Клягиной-Кондратьевой. Удобное чтение онлайн: оглавление, настройки шрифта и темы.',
  'css/style.css',
)}
<body class="landing">
<div class="ambient" aria-hidden="true"><span class="ambient__wheel">${WHEEL}</span></div>

<header class="masthead">
  <span class="masthead__cell">Библиотека всемирной литературы</span>
  <span class="masthead__cell masthead__cell--mid">Английская проза · рубеж веков</span>
  <span class="masthead__cell masthead__cell--right">Том · 1901</span>
</header>

<section class="titlepage" id="top">
  <div class="titlepage__text">
    <p class="titlepage__author reveal">Джозеф Редьярд Киплинг</p>
    <h1 class="titlepage__kim reveal">КИМ<span class="titlepage__dot">.</span></h1>
    <div class="titlepage__rule reveal"><i></i><span class="titlepage__wheel">${WHEEL}</span><i></i></div>
    <p class="titlepage__subtitle reveal">Роман в пятнадцати главах</p>
    <p class="titlepage__orig reveal">Kim · Лондон, 1901 · Перевод М.&nbsp;Клягиной-Кондратьевой</p>
    <blockquote class="titlepage__epigraph reveal">
      <p>На Страшный суд идти и вам.<br>Чужой не презирайте храм,<br>Где Будде курят фимиам<br>Язычники в Камакуре!</p>
    </blockquote>
    <div class="titlepage__actions reveal">
      <a class="btn btn--solid" href="chapters/ch-01.html"><span>Читать с первой главы</span>${ARROW_R}</a>
      <a class="btn btn--ghost" id="continueBtn" href="chapters/ch-01.html" hidden><span>Продолжить чтение</span>${ARROW_R}</a>
    </div>
    <ul class="titlepage__facts reveal">
      <li><b>XV</b><span>глав</span></li>
      <li><b>${fmt(totalWords)}</b><span>слов</span></li>
      <li><b>${totalHours}</b><span>чтения</span></li>
      <li><b>1907</b><span>Нобелевская премия автору</span></li>
    </ul>
  </div>
  <div class="titlepage__cover reveal">
    <figure class="bookplate">
      <img src="images/cover.jpg" alt="Обложка романа «Ким»: мальчик и лама на Великой колёсной дороге" width="720" height="960">
      <figcaption>Ким и лама из Тешу на берегу Реки Стрелы</figcaption>
    </figure>
    <svg class="stamp" viewBox="0 0 120 120" aria-hidden="true">
      <defs><path id="stampCircle" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0"/></defs>
      <circle cx="60" cy="60" r="57" fill="none" stroke="currentColor" stroke-width="1.4"/>
      <circle cx="60" cy="60" r="33" fill="none" stroke="currentColor" stroke-width="1"/>
      <text font-size="10.5" letter-spacing="2.6"><textPath href="#stampCircle">RUDYARD KIPLING · KIM · MCMI · LAHORE ·</textPath></text>
      <g stroke="currentColor" fill="none" stroke-width="1.4"><circle cx="60" cy="60" r="12"/><path d="M60 48v24M48 60h24M51.5 51.5l17 17M68.5 51.5l-17 17"/></g>
    </svg>
  </div>
</section>

<nav class="contents section" id="contents">
  <header class="section-head reveal">
    <span class="section-head__num">I</span>
    <h2>Оглавление</h2>
    <span class="section-head__rule"></span>
    <span class="section-head__note">путь от Лахора до Гор</span>
  </header>
  <ol class="contents__list">
${contentsRows}
  </ol>
</nav>

<section class="about section">
  <header class="section-head reveal">
    <span class="section-head__num">II</span>
    <h2>О романе</h2>
    <span class="section-head__rule"></span>
    <span class="section-head__note">последний большой роман Киплинга</span>
  </header>
  <div class="about__grid">
    <div class="about__text reveal">
      <p class="about__lede">«Ким» — книга, в которой Киплинг свёл воедино две свои великие темы: дорогу и игру. По Великой колёсной дороге, через всю Индию, идут двое — мальчик-сирота Кимбол О’Хара и старый лама из Тешу, ищущий Реку Стрелы, чья вода смывает всякий грех.</p>
      <p>Ким — «Дружок Всего Мира»: сын ирландского знаменщика, выросший на улицах Лахора среди базарных мальчишек, факиров и водоносов. Он говорит на любом наречии الهندостана, носит любое платье и не знает, кто он такой. Тайная служба Британии делает его пешкой в Большой Игре — негласной войне разведок на крыше мира, — а лама ведёт его собственным путём, к Колесу Всего Сущего и свободе от него.</p>
      <p>Роман выходил частями в 1901 году и стал последним законченным романом Киплинга. Шесть лет спустя писатель получил Нобелевскую премию — первым из англоязычных авторов. «Ким» до сих пор называют лучшим, что написано об Индии на английском языке, — а Хорхе Луис Борхес включил его в свою «Личную библиотеку».</p>
    </div>
    <aside class="dossier reveal">
      <h3>Досье книги</h3>
      <dl>
        <dt>Автор</dt><dd>Редьярд Киплинг<br>(1865–1936)</dd>
        <dt>Написан</dt><dd>1900–1901</dd>
        <dt>Действие</dt><dd>Лахор — Великая колёсная дорога — Бенарес — Гималаи</dd>
        <dt>Жанр</dt><dd>Роман-странствие; «Большая игра»</dd>
        <dt>Перевод</dt><dd>М. И. Клягина-Кондратьева</dd>
        <dt>Издание</dt><dd>«Высшая школа», Москва, 1990</dd>
      </dl>
    </aside>
  </div>
  <figure class="plate reveal">
    <img src="images/trunk-road.jpg" alt="Великая колёсная дорога: караваны, повозки и путники в пыли индийского полдня" width="1600" height="760" loading="lazy">
    <figcaption>Великая колёсная дорога — «река жизни», по которой Ким и его лама идут от главы к главе</figcaption>
  </figure>
</section>

<section class="quotes section">
  <header class="section-head reveal">
    <span class="section-head__num">III</span>
    <h2>Строки из книги</h2>
    <span class="section-head__rule"></span>
    <span class="section-head__note">голоса дороги</span>
  </header>
  <div class="quotes__stage reveal" id="quoteStage">
    <span class="quotes__mark" aria-hidden="true">«</span>
    ${quoteSlides}
  </div>
  <div class="quotes__dots" id="quoteDots">${quoteDots}</div>
</section>

<footer class="foot foot--landing">
  <div class="foot__inner">
    <p>Редьярд Киплинг · «Ким» (Kim, 1901) · Перевод М.&nbsp;И.&nbsp;Клягиной-Кондратьевой, подготовка текста Б.&nbsp;А.&nbsp;Бердичевского</p>
    <p class="foot__links"><a href="#contents">Оглавление</a><a href="about.html">Об издании</a><a href="#top">Наверх ↑</a></p>
  </div>
</footer>

<script src="js/book-data.js"></script>
<script src="js/index.js"></script>
</body>
</html>`;

writeFileSync(join(ROOT, 'index.html'), landing);
console.log('index.html записан');

/* ------------------------------------------------------------------ */
/* 7. Страница «Об издании»                                            */
/* ------------------------------------------------------------------ */

const about = `${head(
  'Об издании — Ким — Редьярд Киплинг',
  'Сведения о тексте, переводе и оформлении издания романа «Ким» Редьярда Киплинга.',
  'css/style.css',
)}
<body class="landing">
<div class="ambient" aria-hidden="true"><span class="ambient__wheel">${WHEEL}</span></div>

<header class="masthead">
  <span class="masthead__cell"><a class="masthead__home" href="index.html">← К титульному листу</a></span>
  <span class="masthead__cell masthead__cell--mid">Редьярд Киплинг · «Ким»</span>
  <span class="masthead__cell masthead__cell--right">Том · 1901</span>
</header>

<main class="docpage section" id="top">
  <header class="section-head reveal">
    <span class="section-head__num">✦</span>
    <h2>Об этом издании</h2>
    <span class="section-head__rule"></span>
    <span class="section-head__note">колофон</span>
  </header>

  <div class="docpage__body reveal">
    <h3>Текст</h3>
    <p>Редьярд Киплинг. «Ким» (Kim). Роман, 1901. Перевод с английского Мелитины Ивановны Клягиной-Кондратьевой. Текст воспроизводится по изданию: Киплинг&nbsp;Р. «Ким». — М.: Высшая школа, 1990; электронная подготовка и правка Б.&nbsp;А.&nbsp;Бердичевского (библиотека lib.ru). Орфография перевода сохранена; тире и кавычки приведены к единому типографскому виду.</p>

    <h3>Оформление</h3>
    <p>Заголовки набраны гарнитурой <em>Playfair Display</em>, основной текст — <em>Literata</em>: пара, выдерживающая и крупную титульную надпись, и долгие часы мелкого чтения. Предусмотрены три темы — «день», «лампа» и «ночь», — а также пять ступеней кегля (от 15 до 24&nbsp;пунктов). Выбор запоминается и действует на всех страницах книги.</p>

    <h3>Чтение</h3>
    <ul class="docpage__list">
      <li>Полоса вверху страницы показывает, сколько книги уже прочитано, — счёт идёт по всем пятнадцати главам.</li>
      <li>Клавиши <kbd>←</kbd> и <kbd>→</kbd> перелистывают главы; <kbd>T</kbd> переключает тему.</li>
      <li>Кнопка «Продолжить чтение» на титульном листе возвращает к последней открытой главе.</li>
      <li>В оглавлении каждой главы подписано примерное время чтения (из расчёта 180 слов в минуту).</li>
    </ul>

    <h3>Книга</h3>
    <p>«Ким» печатался частями в журналах <em>McClure’s Magazine</em> и <em>Cassell’s Magazine</em> в 1900–1901 годах; отдельным изданием вышел в октябре 1901-го. Каждая глава романа предваряется стихотворным эпиграфом — в настоящем издании эпиграфы сохранены.</p>
  </div>

  <p class="docpage__back reveal"><a class="btn btn--solid" href="index.html"><span>К оглавлению</span>${ARROW_R}</a></p>
</main>

<footer class="foot foot--landing">
  <div class="foot__inner">
    <p>Редьярд Киплинг · «Ким» (Kim, 1901) · Перевод М.&nbsp;И.&nbsp;Клягиной-Кондратьевой</p>
    <p class="foot__links"><a href="index.html">Титульный лист</a><a href="#top">Наверх ↑</a></p>
  </div>
</footer>

<script src="js/index.js"></script>
</body>
</html>`;

writeFileSync(join(ROOT, 'public', 'about.html'), about);
console.log('about.html записан');
console.log('Готово.');
