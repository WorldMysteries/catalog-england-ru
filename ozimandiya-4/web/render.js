/* Сборка многостраничного издания: HTML-страницы, оглавление, стихотворные блоки.
   Этот модуль работает только в Node (во время сборки) и в браузер не попадает. */

import fs from "node:fs";
import path from "node:path";
import {
  SITE, CHAPTERS, EXTRAS, PAGE_MAP, ORDER, GROUPS, HOME,
  pageTitle, pageDescription,
} from "./data.js";
import { POEMS } from "./poems.js";
import { BODIES } from "./pages.js";

const ROOT = process.cwd();

/* ---------- служебное ---------- */
const esc = (s) => String(s)
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

const ICON = {
  mark: `<svg viewBox="0 0 36 44" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><path d="M10 41h17"/><path d="M12.5 41V15.5l3.2-3 3.2 3V41"/><path d="M18.9 23.5h5.4V41"/><path d="M11 9.4l3.4-4.2 5.6 2.8-1.9 3.4-7.1-2z" fill="currentColor" stroke="none"/><circle cx="30.2" cy="35" r="2" fill="currentColor" stroke="none"/></svg>`,
  toc: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 7h16M4 12h16M4 17h11"/></svg>`,
  bookmark: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 4.5h10v15l-5-3.8-5 3.8z" stroke-linejoin="round"/></svg>`,
  check: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.4 4.4L19 7.6"/></svg>`,
  arrow: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4.5 12h14.5M13 6l6 6-6 6"/></svg>`,
  chevL: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14 6l-6 6 6 6"/></svg>`,
  chevR: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M10 6l6 6-6 6"/></svg>`,
  up: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 19V5M6 11l6-6 6 6"/></svg>`,
  close: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>`,
};

const NAV_IDS = ["about", "original", "razbor", "sources"];

/* ---------- стихотворения ---------- */
function renderPoem(id) {
  const P = POEMS[id];
  if (!P) throw new Error("Неизвестное стихотворение: " + id);

  let n = 0;
  const stanzas = P.stanzas.map((stanza) => {
    const lines = stanza.map((line) => {
      n += 1;
      const note = P.notes && P.notes[n];
      const fn = note
        ? ` <a class="poem__fn" id="pl-${id}-${n}" href="#pn-${id}-${n}" aria-label="Примечание к строке ${n}" title="Примечание к строке ${n}">∗</a>`
        : "";
      const tr = P.parallel && P.parallel[n - 1]
        ? `\n<span class="poem__tr" lang="ru">${esc(P.parallel[n - 1])}</span>`
        : "";
      const lang = P.lang && P.lang !== "ru" ? ` lang="${P.lang}"` : "";
      return `  <div class="poem__line" data-line="${n}"><span class="poem__ln" aria-hidden="true">${n}</span><span class="poem__txt"${lang}>${esc(line)}${fn}</span>${tr}</div>`;
    }).join("\n");
    return `<div class="poem__stanza">\n${lines}\n</div>`;
  }).join("\n");

  let notesHtml = "";
  if (P.notes) {
    const items = Object.keys(P.notes)
      .map(Number)
      .sort((a, b) => a - b)
      .map((k) => `<li id="pn-${id}-${k}"><a class="poem-notes__ref" href="#pl-${id}-${k}" aria-label="К строке ${k}">${k}</a>${esc(P.notes[k])}</li>`)
      .join("\n");
    notesHtml = `<div class="poem-notes">\n<h3 class="poem-notes__title">Примечания к строкам</h3>\n<ul class="poem-notes__list">\n${items}\n</ul>\n</div>\n`;
  }

  const tools = [
    P.parallel ? `<button class="tool" type="button" data-parallel-toggle aria-pressed="false">Подстрочник</button>` : "",
    `<button class="tool" type="button" data-nums-toggle aria-pressed="true">Номера строк</button>`,
    `<button class="tool" type="button" data-copy="${id}">Копировать</button>`,
  ].filter(Boolean).join("\n");

  const creditParts = [`<span class="poem-credit__title">${esc(P.title)}</span>`];
  if (P.subtitle) creditParts.push(`<span>${esc(P.subtitle)}</span>`);
  if (P.byline) creditParts.push(`<span>${esc(P.byline)}</span>`);
  if (P.year) creditParts.push(`<span>${esc(String(P.year))}</span>`);
  const credit = creditParts.join('\n<span class="poem-credit__sep" aria-hidden="true">·</span>\n');

  return `<div class="poem-block" id="poem-block-${id}" data-poem-figure="${id}" data-poem-lang="${P.lang}"${P.parallel ? ' data-parallel="1"' : ""}>
<div class="poem-tools" role="group" aria-label="Вид текста">
${tools}
</div>
<div class="poem" data-poem="${id}">
${stanzas}
</div>
<p class="poem-credit">${credit}</p>
${notesHtml}</div>`;
}

function expandTokens(html) {
  return html.replace(/\[\[POEM:([a-z]+)\]\]/g, (match, id) => "\n" + renderPoem(id) + "\n");
}

function countWords(html) {
  const text = html.replace(/<[^>]*>/g, " ").replace(/&[a-zA-Z#0-9]+;/g, " ");
  const words = text.match(/[A-Za-zА-Яа-яЁё0-9]+(?:[’'\-][A-Za-zА-Яа-яЁё0-9]+)*/g);
  return words ? words.length : 0;
}

/* ---------- оглавление ---------- */
function langAttrForWork(work) {
  return /^[\x20-\x7E]+$/.test(work) ? ' lang="en"' : "";
}

function tocRow(page, opts) {
  const small = !!(opts && opts.small);
  return `<a class="toc-row${small ? " toc-row--sm" : ""}" href="${page.file}" data-chapter="${page.id}"${opts && opts.currentId === page.id ? ' aria-current="page"' : ""}>
<span class="toc-row__num" aria-hidden="true">${esc(page.roman)}</span>
<span class="toc-row__main"><span class="toc-row__title">${esc(page.nav)}${page.work ? ` <em class="toc-row__work"${langAttrForWork(page.work)}>${esc(page.work)}</em>` : ""}</span>${opts && opts.short && page.toc ? `<span class="toc-row__short">${esc(page.toc)}</span>` : ""}</span>
<span class="toc-row__mark" data-read-mark aria-hidden="true">${ICON.check}</span>
${small ? "" : `<span class="toc-row__arrow" aria-hidden="true">${ICON.arrow}</span>`}
</a>`;
}

function groupBlock(groupId, opts) {
  const group = GROUPS.find((g) => g.id === groupId);
  const rows = CHAPTERS.filter((c) => c.group === groupId).map((c) => tocRow(c, opts)).join("\n");
  return `<div class="toc-group">
<div class="toc-group__head"><h3 class="toc-group__title">${esc(group.title)}</h3><span class="toc-group__note">${esc(group.note)}</span></div>
<div class="toc-group__rows">
${rows}
</div>
</div>`;
}

function homeToc() {
  return `<div class="home-toc__col">
${groupBlock("texts", { short: true })}
</div>
<div class="home-toc__col">
${groupBlock("context", { short: true })}
${groupBlock("ref", { short: true })}
</div>`;
}

/* ---------- шапка, подвал, панель ---------- */
function renderHeader(page) {
  const nav = NAV_IDS.map((id) => {
    const p = PAGE_MAP[id];
    return `<a href="${p.file}"${page.id === id ? ' aria-current="page"' : ""}>${esc(p.nav)}</a>`;
  }).join("\n");

  const themes = [
    ["parchment", "Светлая тема"],
    ["sepia", "Тема «Сепия»"],
    ["night", "Ночная тема"],
  ].map(([id, label]) => `<button class="swatch-btn" type="button" data-theme-set="${id}" aria-pressed="${id === "parchment" ? "true" : "false"}" aria-label="${label}" title="${label}"><span class="swatch swatch--${id}" aria-hidden="true"></span></button>`).join("\n");

  const bookmark = page.kind === "home"
    ? ""
    : `\n<button class="tool-btn book-btn" type="button" data-bookmark-toggle aria-pressed="false" aria-label="Добавить страницу в закладки" title="В закладки">${ICON.bookmark}</button>`;

  return `<header class="site-head">
<div class="wrap site-head__inner">
<a class="brand" href="index.html" aria-label="Озимандия — на главную">
<span class="brand__mark">${ICON.mark}</span>
<span class="brand__text"><span class="brand__name">Озимандия</span><span class="brand__sub">Перси Биши Шелли · 1818</span></span>
</a>
<nav class="site-nav" aria-label="Разделы издания">
${nav}
</nav>
<div class="head-tools">
<button class="tool-btn toc-btn" type="button" data-toc-open aria-haspopup="dialog" aria-controls="toc" aria-expanded="false" aria-label="Содержание и оформление" title="Содержание">${ICON.toc}<span class="tool-btn__label">Содержание</span></button>
<span class="tools-sep" aria-hidden="true"></span>
<div class="sizetool" role="group" aria-label="Размер текста">
<button class="size-btn" type="button" data-size="minus" aria-label="Уменьшить размер текста" title="Мельче">A<sub>−</sub></button>
<button class="size-btn" type="button" data-size="plus" aria-label="Увеличить размер текста" title="Крупнее">A<sub>+</sub></button>
</div>
<div class="themes" role="group" aria-label="Тема оформления">
${themes}
</div>${bookmark}
</div>
</div>
</header>`;
}

function renderFooter() {
  const readLinks = ["original", "balmont", "bryusov", "smith"].map((id) => {
    const p = PAGE_MAP[id];
    return `<li><a href="${p.file}">${esc(p.nav === "Оригинал" ? "Оригинал · Ozymandias" : p.nav)}</a></li>`;
  }).join("\n");
  const editionLinks = ["about", "istoria", "mif", "razbor", "nasledie", "slovary", "sources"].map((id) => {
    const p = PAGE_MAP[id];
    return `<li><a href="${p.file}">${esc(p.kind === "preface" ? p.title : p.kind === "appendix" ? "Источники и примечания" : p.nav === "Словарь" ? "Словарь имён и слов" : p.nav)}</a></li>`;
  }).join("\n");

  return `<footer class="site-foot">
<div class="wrap foot-grid">
<div class="foot-brand">
<span class="foot-brand__mark" aria-hidden="true">${ICON.mark}</span>
<div>
<p class="foot-name">Озимандия</p>
<p class="foot-desc">Сонет Перси Биши Шелли (1818) и путеводитель по нему: оригинал, переводы, история, разбор и словарь.</p>
</div>
</div>
<nav class="foot-nav" aria-label="Чтение">
<p class="foot-title">Чтение</p>
<ul class="foot-list">
${readLinks}
</ul>
</nav>
<nav class="foot-nav" aria-label="Издание">
<p class="foot-title">Издание</p>
<ul class="foot-list">
${editionLinks}
</ul>
</nav>
</div>
<div class="wrap foot-base">
<p>Поэтические тексты — общественное достояние. Подстрочники, примечания и статьи — редакция издания.</p>
<p>Шрифты: Cormorant Garamond, Lora, Inter. Иллюстрация — генеративная графика.</p>
</div>
</footer>`;
}

function renderDrawer(page) {
  const groups = GROUPS.map((g) => groupBlock(g.id, { currentId: page.id })).join("\n");
  const extras = EXTRAS.map((e) => `<a href="${e.file}" data-extra="${e.id}"${e.id === page.id ? ' aria-current="page"' : ""}>${esc(e.kind === "appendix" ? "Источники и примечания" : e.title)}</a>`).join("\n");
  const drawerThemes = [
    ["parchment", "Светлая"],
    ["sepia", "Сепия"],
    ["night", "Ночная"],
  ].map(([id, label]) => `<button class="theme-opt" type="button" data-theme-set="${id}" aria-pressed="${id === "parchment" ? "true" : "false"}"><span class="swatch swatch--${id}" aria-hidden="true"></span>${label}</button>`).join("\n");

  return `<div class="drawer" id="toc" hidden>
<div class="drawer__scrim" data-toc-close></div>
<aside class="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="toc-title" tabindex="-1">
<div class="drawer__head">
<div><p class="eyebrow">Издание</p><h2 id="toc-title">Содержание</h2></div>
<button class="icon-btn" type="button" data-toc-close aria-label="Закрыть содержание" title="Закрыть">${ICON.close}</button>
</div>
<div class="drawer__scroll">
<div class="drawer__resume" data-resume hidden></div>
<div class="progress"><p class="progress__text" data-progress-text>Прочитано 0 из 9</p><span class="progress__track"><span class="progress__bar" data-progress-bar></span></span></div>
<nav class="toc" aria-label="Содержание издания">
${groups}
</nav>
<nav class="toc-extra-list" aria-label="Приложения">
${extras}
</nav>
<section class="drawer-design" aria-label="Оформление">
<h3 class="design-title">Оформление</h3>
<div class="design-row"><span class="design-label">Тема</span><div class="themes themes--labeled" role="group" aria-label="Тема оформления">
${drawerThemes}
</div></div>
<div class="design-row"><span class="design-label">Размер текста</span><div class="sizetool" role="group" aria-label="Размер текста">
<button class="size-btn" type="button" data-size="minus" aria-label="Уменьшить размер текста" title="Мельче">A<sub>−</sub></button>
<span class="size-meter" role="img" aria-label="Размер текста: 3 из 5"><i class="is-on"></i><i class="is-on"></i><i class="is-on"></i><i></i><i></i></span>
<button class="size-btn" type="button" data-size="plus" aria-label="Увеличить размер текста" title="Крупнее">A<sub>+</sub></button>
</div></div>
<p class="design-hint">Тема, размер шрифта, закладки и отметки о прочитанном сохраняются в вашем браузере.</p>
</section>
</div>
</aside>
</div>`;
}

/* ---------- каркас страницы ---------- */
function layout({ page, title, description, main }) {
  const boot = fs.readFileSync(path.join(ROOT, "web/bootstrap.js"), "utf8");
  const bodyClass = `page page--${page.kind}`;
  const dataAttrs = ` data-page="${page.id}" data-kind="${page.kind}"${page.n ? ` data-n="${page.n}"` : ""}`;

  return `<!doctype html>
<html lang="ru" data-theme="parchment" data-fs="3" data-linenums="on" data-parallel="off">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#f5efe4" data-theme-color>
<meta name="color-scheme" content="light dark">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preload" href="fonts/lora-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/cormorant-garamond-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<script>${boot}</script>
<link rel="stylesheet" href="assets/style.css">
</head>
<body class="${bodyClass}"${dataAttrs}>
<div id="top"></div>
<a class="skip" href="#main">Перейти к тексту</a>
<div class="site">
<div class="scrollbar" aria-hidden="true"><span data-scrollbar></span></div>
${renderHeader(page)}
<main id="main" class="main">
${main}
</main>
${renderFooter()}
${renderDrawer(page)}
<div class="toast" data-toast role="status" aria-live="polite"></div>
</div>
<script src="assets/site.js" defer></script>
</body>
</html>
`;
}

/* ---------- страницы разделов ---------- */
function crumbsHtml(page) {
  const group = page.kind === "chapter" ? GROUPS.find((g) => g.id === page.group) : null;
  const mid = group ? `<span aria-hidden="true">/</span><span>${esc(group.title)}</span>` : "";
  const label = page.kind === "chapter" ? `${page.roman} · ${page.nav}` : page.label;
  return `<nav class="crumbs" aria-label="Вы находитесь здесь"><a href="index.html">Озимандия</a>${mid}<span aria-hidden="true">/</span><span aria-current="page">${esc(label)}</span></nav>`;
}

function pageHead(page, minutes) {
  const meta = [...(page.meta || []), `≈ ${minutes} мин чтения`];
  return `<header class="page-head">
<div class="wrap"><div class="page-head__inner">
${crumbsHtml(page)}
<h1 class="page-title">${esc(page.title)}</h1>
<p class="page-deck">${esc(page.deck)}</p>
<ul class="page-meta">
${meta.map((m) => `<li>${esc(m)}</li>`).join("\n")}
</ul>
</div></div>
${page.kind === "chapter" && page.roman ? `<span class="page-head__num" aria-hidden="true">${esc(page.roman)}</span>` : ""}
</header>`;
}

function pagerBlock(page) {
  const idx = ORDER.indexOf(page.id);
  const prev = idx > 0 ? PAGE_MAP[ORDER[idx - 1]] : null;
  const next = idx >= 0 && idx < ORDER.length - 1 ? PAGE_MAP[ORDER[idx + 1]] : null;

  const prevHtml = prev
    ? `<a class="pager pager--prev" href="${prev.file}"><span class="pager__dir">${ICON.chevL}<span>Предыдущая</span></span><span class="pager__title">${prev.roman ? `<span class="pager__num">${esc(prev.roman)}</span>` : ""}${esc(prev.nav)}</span></a>`
    : `<a class="pager pager--prev pager--home" href="index.html"><span class="pager__dir">${ICON.chevL}<span>К началу</span></span><span class="pager__title">Содержание</span></a>`;

  const nextHtml = next
    ? `<a class="pager pager--next" href="${next.file}"><span class="pager__dir"><span>Следующая</span>${ICON.chevR}</span><span class="pager__title">${next.roman ? `<span class="pager__num">${esc(next.roman)}</span>` : ""}${esc(next.nav)}</span></a>`
    : `<a class="pager pager--next pager--home" href="index.html"><span class="pager__dir"><span>К содержанию</span>${ICON.chevR}</span><span class="pager__title">Оглавление</span></a>`;

  return `<nav class="chapter-nav" aria-label="Переход по изданию">
${prevHtml}
<a class="pager pager--top" href="#top"><span class="pager__dir">${ICON.up}<span>Наверх</span></span></a>
${nextHtml}
</nav>`;
}

function contentPageHtml(page) {
  const raw = BODIES[page.id];
  if (typeof raw !== "string") throw new Error("Нет текста для страницы: " + page.id);
  const bodyHtml = expandTokens(raw.trim());
  const minutes = Math.max(2, Math.round(countWords(bodyHtml) / 170));
  const sentinel = page.kind === "chapter" ? `\n<div id="article-end" class="article-end" aria-hidden="true"></div>` : "";
  const main = `${pageHead(page, minutes)}
<article class="chapter">
<div class="wrap chapter__body">
${bodyHtml}
</div>
<div class="wrap">
${pagerBlock(page)}
</div>${sentinel}
</article>`;

  return layout({
    page,
    title: pageTitle(page),
    description: pageDescription(page),
    main,
  });
}

/* ---------- главная ---------- */
function homeMainHtml() {
  const hero = `<section class="hero">
<div class="wrap hero__grid">
<div class="hero__copy">
<p class="kicker"><span>Перси Биши Шелли</span><span class="dot" aria-hidden="true"></span><span>1818</span><span class="dot" aria-hidden="true"></span><span>сонет</span></p>
<h1 class="hero__title">Озимандия</h1>
<p class="hero__latin" lang="en">Ozymandias · Sonnet</p>
<p class="hero__lead">${esc(SITE.shortDescription)}</p>
<div class="hero__actions">
<a class="btn btn--solid" href="original.html">Читать оригинал ${ICON.arrow}</a>
<a class="btn btn--line" href="#soderzhanie">Содержание</a>
</div>
<dl class="hero__stats">
<div><dt>строк в сонете</dt><dd>14</dd></div>
<div><dt>перевода</dt><dd>2</dd></div>
<div><dt>раздела</dt><dd>9</dd></div>
</dl>
</div>
<figure class="hero__art">
<div class="art-frame">
<img class="art-img" src="images/colossus.jpg" width="1024" height="1536" alt="Пустыня на закате: две исполинские каменные ноги разрушенной статуи и наполовину ушедший в песок каменный лик" decoding="async" fetchpriority="high">
<p class="art-quote" lang="en">“Look on my works, ye Mighty, and despair!”</p>
</div>
<figcaption class="art-caption"><span>Колосс в песках</span><span>Иллюстрация к изданию</span></figcaption>
</figure>
</div>
</section>`;

  const intro = `<section class="home-intro" aria-labelledby="intro-title">
<div class="wrap">
<div class="section-head">
<div><p class="eyebrow">Коротко</p><h2 class="section-title" id="intro-title">Слова, пережившие царство</h2></div>
<p class="section-note">Сонет написан в 1817 году, а читается так, будто обращён к сегодняшнему дню.</p>
</div>
<div class="intro-grid">
<div class="intro-text">
<p>«Озимандия» — четырнадцать строк о царе, от империи которого не осталось ничего, кроме надписи на разбитом памятнике. Стихотворение выросло из дружеского спора Перси Биши Шелли с Горацием Смитом, из книги греческого историка Диодора и из газетных новостей о колоссе Рамсеса II, который как раз плыл в Англию.</p>
<p>В этом издании собраны оригинал и два классических русских перевода, сонет-соперник Смита, история замысла, разбор, рассказ о реальном Рамсесе II и словарь. Читайте подряд или в любом порядке: оглавление всегда под рукой.</p>
</div>
<figure class="intro-epigraph">
<blockquote class="intro-epigraph__text">«Царь царей — Озимандия. Если кто хочет знать, сколь велик я и где лежу, пусть превзойдёт меня в моих делах».</blockquote>
<figcaption class="intro-epigraph__src">Диодор Сицилийский. Историческая библиотека, I.47</figcaption>
</figure>
</div>
</div>
</section>`;

  const contents = `<section class="home-contents" id="soderzhanie" aria-labelledby="toc-home-title">
<div class="wrap">
<div class="section-head">
<div><p class="eyebrow">Оглавление</p><h2 class="section-title" id="toc-home-title">Девять разделов и два приложения</h2></div>
<p class="section-note">Порядок — от оригинала к комментарию. Прочитанные разделы отмечаются в оглавлении автоматически.</p>
</div>
<div class="progress"><p class="progress__text" data-progress-text>Прочитано 0 из 9</p><span class="progress__track"><span class="progress__bar" data-progress-bar></span></span></div>
<div class="resume" data-resume hidden></div>
<div class="home-toc">
${homeToc()}
</div>
<div class="home-extra">
<span class="home-extra__label">К изданию</span>
<a href="about.html">Вступление «О сонете»</a>
<a href="sources.html">Источники и примечания</a>
</div>
</div>
</section>`;

  const bookmarks = `<section class="home-bookmarks" data-bookmarks hidden aria-labelledby="bookmarks-title">
<div class="wrap">
<div class="section-head">
<div><p class="eyebrow">Ваше</p><h2 class="section-title section-title--sm" id="bookmarks-title">Закладки</h2></div>
<p class="section-note">Страницы, отмеченные в этом браузере.</p>
</div>
<ul class="bookmark-list" data-bookmark-list></ul>
</div>
</section>`;

  const interlude = `<section class="interlude" aria-label="Финал сонета">
<div class="wrap interlude__inner">
<p class="interlude__label">Финал</p>
<blockquote lang="en">Nothing beside remains. Round the decay<br>Of that colossal wreck, boundless and bare<br>The lone and level sands stretch far away.</blockquote>
<p class="interlude__ru">Кроме этого, ничего не осталось. Вокруг распада этого исполинского обломка, безграничные и пустые, одинокие и ровные пески простираются вдаль.</p>
<p class="interlude__src">«Озимандия», строки 12–14 · подстрочник издания</p>
</div>
</section>`;

  const notes = `<section class="home-notes" aria-labelledby="notes-title">
<div class="wrap">
<div class="section-head">
<div><p class="eyebrow">Как читать</p><h2 class="section-title section-title--sm" id="notes-title">Читательские мелочи</h2></div>
<p class="section-note">Всё работает без регистрации и сохраняется только в вашем браузере.</p>
</div>
<div class="notes-grid">
<div class="notes-col"><h3>Три темы</h3><p>Светлая, «Сепия» и ночная. Переключатель — в шапке или в панели содержания.</p></div>
<div class="notes-col"><h3>Размер текста</h3><p>Кнопки «A−» и «A+» меняют кегль прозы и стихотворений; выбранный размер запоминается.</p></div>
<div class="notes-col"><h3>Прогресс и закладки</h3><p>Раздел считается прочитанным, когда вы доходите до его конца. Закладка ставится кнопкой с флажком.</p></div>
<div class="notes-col"><h3>Подстрочник и строки</h3><p>В оригинале можно включить буквальный перевод под каждой строкой и отключить нумерацию.</p></div>
</div>
</div>
</section>`;

  return [hero, intro, contents, bookmarks, interlude, notes].join("\n\n");
}

function homeHtml() {
  return layout({
    page: HOME,
    title: pageTitle(HOME),
    description: pageDescription(HOME),
    main: homeMainHtml(),
  });
}

/* ---------- экспорт ---------- */
export function buildBook() {
  const pages = {};
  pages["index.html"] = homeHtml();
  for (const page of [...EXTRAS, ...CHAPTERS]) pages[page.file] = contentPageHtml(page);

  const css = ["web/fonts.css", "web/style-base.css", "web/style-parts.css"]
    .map((file) => fs.readFileSync(path.join(ROOT, file), "utf8"))
    .join("\n");

  return { pages, css };
}
