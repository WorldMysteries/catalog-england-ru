import path from "node:path";

export const SITE = {
  name: "Элиот · Пруфрок",
  title: "Любовная песнь Дж. Альфреда Пруфрока",
  author: "Т. С. Элиот",
};

export const NAV = [
  { key: "song", label: "Поэма", path: "ru/song.html" },
  { key: "commentary", label: "Комментарий", path: "ru/commentary.html" },
  { key: "history", label: "Послесловие", path: "ru/history.html" },
  { key: "about", label: "Об авторе", path: "about.html" },
];

export const FOOT_NAV = [
  { label: "Оглавление", path: "index.html" },
  { label: "Поэма", path: "ru/song.html" },
  { label: "Оригинал", path: "en/poem.html" },
  { label: "Комментарий", path: "ru/commentary.html" },
  { label: "Послесловие", path: "ru/history.html" },
  { label: "Об авторе", path: "about.html" },
  { label: "Об издании", path: "colophon.html" },
];

const THEMES = [
  { id: "paper", label: "Светлая тема", icon: "sun" },
  { id: "sepia", label: "Сепия", icon: "half" },
  { id: "night", label: "Ночная тема", icon: "moon" },
];

const ICONS = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.4v2.3M12 19.3v2.3M2.4 12h2.3M19.3 12h2.3M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"/>',
  half: '<circle cx="12" cy="12" r="8.4"/><path d="M12 3.6a8.4 8.4 0 0 1 0 16.8Z" fill="currentColor" stroke="none"/>',
  moon: '<path d="M20.6 14.7A8.7 8.7 0 0 1 9.3 3.4a8.7 8.7 0 1 0 11.3 11.3Z"/>',
  arrowRight: '<path d="M4 12h15M13.4 6.4 19 12l-5.6 5.6"/>',
  arrowLeft: '<path d="M20 12H5M10.6 6.4 5 12l5.6 5.6"/>',
  bookmark: '<path d="M6.6 3.6h10.8v16.8L12 16.5l-5.4 3.9Z"/>',
  up: '<path d="M12 19V5M6.4 10.6 12 5l5.6 5.6"/>',
};

export function icon(name, cls = "") {
  const body = ICONS[name] || "";
  return `<svg class="ico${cls ? " " + cls : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
}

export function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function rel(fromDir, target) {
  const from = "/" + (fromDir ? fromDir.replace(/\/+$/, "") + "/" : "");
  const result = path.posix.relative(from, "/" + target.replace(/^\/+/, ""));
  return result === "" ? "./" : result;
}

export function makeCtx(dir, out) {
  const depth = dir ? dir.split("/").filter(Boolean).length : 0;
  return {
    dir,
    out,
    href: (target) => rel(dir, target),
    // The root page is processed by the bundler: root-absolute public URLs are kept as-is.
    asset: (name) => (depth ? "../".repeat(depth) : "/") + "static/" + name,
  };
}

const EARLY_SCRIPT = `(function(){var d=document.documentElement;d.classList.add('js');try{var t=localStorage.getItem('eliot.theme');if(!t){t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'night':'paper'}d.setAttribute('data-theme',t);var f=localStorage.getItem('eliot.fs');if(f!==null)d.setAttribute('data-fs',f);var m=document.getElementById('themeColor');if(m){var c={paper:'#F4EEE2',sepia:'#E8DCC5',night:'#12161B'};m.setAttribute('content',c[t]||c.paper)}}catch(e){d.setAttribute('data-theme','paper')}})();`;

function themesControl() {
  const buttons = THEMES.map(
    (t) =>
      `<button type="button" class="themes__btn" data-theme-set="${t.id}" aria-pressed="false" aria-label="${t.label}" title="${t.label}">${icon(t.icon)}</button>`,
  ).join("");
  return `<div class="themes" role="group" aria-label="Тема оформления">${buttons}</div>`;
}

function brandLink(ctx, cls = "brand") {
  return `<a class="${cls}" href="${ctx.href("index.html")}" aria-label="Элиот · Пруфрок — к оглавлению">
  <svg class="brand__mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M6 26.5V15.5a10 10 0 0 1 20 0v11" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/><circle cx="16" cy="20.4" r="3.1" fill="currentColor"/><path d="M9.5 26.5h13" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" opacity=".55"/></svg>
  <span class="brand__text">Элиот<i>·</i>Пруфрок</span>
</a>`;
}

function masthead(ctx, navKey, chromeLang) {
  const links = NAV.map((item) => {
    const active = item.key === navKey;
    let current = "";
    if (active) current = ctx.out === item.path ? ' aria-current="page"' : ' aria-current="true"';
    return `<a href="${ctx.href(item.path)}"${current}>${esc(item.label)}</a>`;
  }).join("");
  return `<header class="masthead"${chromeLang}>
  <div class="wrap masthead__in">
    ${brandLink(ctx)}
    <nav class="nav" aria-label="Разделы издания">${links}</nav>
    ${themesControl()}
  </div>
</header>`;
}

function footer(ctx, chromeLang) {
  const links = FOOT_NAV.map((l) => `<a href="${ctx.href(l.path)}">${esc(l.label)}</a>`).join("");
  return `<footer class="foot"${chromeLang}>
  <div class="wrap foot__in">
    <div class="foot__about">
      <p class="foot__mark">Элиот<i>·</i>Пруфрок</p>
      <p class="foot__text">«Любовная песнь Дж. Альфреда Пруфрока» — поэма Т. С. Элиота (1888–1965), впервые напечатанная в июне 1915 года. Английский текст находится в общественном достоянии; русский перевод, комментарий и оформление подготовлены для этого издания.</p>
    </div>
    <nav class="foot__nav" aria-label="Разделы издания">${links}</nav>
  </div>
  <div class="wrap foot__base">
    <span>Читательское издание · без рекламы и сбора данных</span>
    <a href="${ctx.href("colophon.html")}">Об издании и источниках</a>
  </div>
</footer>`;
}

export function page(opts) {
  const {
    ctx,
    title,
    desc,
    content,
    htmlLang = "ru",
    navKey = "",
    reader = null,
    pageName = "page",
    dock = false,
    bodyClass = "",
  } = opts;
  const chromeLang = htmlLang === "ru" ? "" : ' lang="ru"';
  const bodyAttrs = reader
    ? ` class="on-reader${bodyClass ? " " + bodyClass : ""}" data-page="reader" data-slug="${esc(reader.slug)}" data-title="${esc(reader.title)}" data-sub="${esc(reader.sub || "")}" data-href="${esc(reader.href)}"`
    : ` data-page="${esc(pageName)}"${bodyClass ? ` class="${bodyClass}"` : ""}`;
  const progress = reader
    ? `<div class="progress" aria-hidden="true"><span id="progressBar"></span></div>`
    : "";
  const dockEl = dock
    ? `<div class="dock" id="dock" hidden>
  <button class="dock__go" type="button" id="dockGo"><span class="dock__k">Далее</span><span class="dock__t" id="dockTitle"></span>${icon("arrowRight")}</button>
  <span class="dock__rule" aria-hidden="true"></span>
  <button class="dock__mark" type="button" data-bookmark aria-pressed="false" aria-label="Поставить закладку в этом месте" title="Поставить закладку в этом месте">${icon("bookmark")}</button>
</div>`
    : "";
  return `<!doctype html>
<html lang="${esc(htmlLang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" id="themeColor" content="#F4EEE2">
<meta property="og:type" content="website">
<meta property="og:locale" content="${htmlLang === "ru" ? "ru_RU" : "en_US"}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<link rel="icon" type="image/svg+xml" href="${ctx.asset("favicon.svg")}">
<script>${EARLY_SCRIPT}</script>
<link rel="stylesheet" href="${ctx.asset("style.css")}">
</head>
<body${bodyAttrs}>
<a class="skip" href="#main">Перейти к содержанию</a>
${progress}
${masthead(ctx, navKey, chromeLang)}
<main id="main">
${content}
</main>
${dockEl}
${footer(ctx, chromeLang)}
<script src="${ctx.asset("book.js")}" defer></script>
</body>
</html>
`;
}

export function readbar(ctx, { crumbs = [], lang = null, bookmark = false } = {}) {
  const crumbHtml = crumbs
    .map((c, i) => {
      const sep = i ? '<span class="crumbs__sep" aria-hidden="true">/</span>' : "";
      return (
        sep +
        (c.path
          ? `<a href="${ctx.href(c.path)}">${esc(c.label)}</a>`
          : `<span aria-current="page">${esc(c.label)}</span>`)
      );
    })
    .join("");
  const langHtml = lang
    ? `<div class="seg" role="group" aria-label="Язык текста">
      <a class="seg__item" href="${ctx.href(lang.ru)}" hreflang="ru" lang="ru"${lang.current === "ru" ? ' aria-current="true"' : ""}>Русский</a>
      <a class="seg__item" href="${ctx.href(lang.en)}" hreflang="en" lang="en"${lang.current === "en" ? ' aria-current="true"' : ""}>English</a>
    </div>`
    : "";
  const bm = bookmark
    ? `<button type="button" class="bm" data-bookmark aria-pressed="false" hidden>${icon("bookmark")}<span class="bm__label">Закладка</span></button>`
    : "";
  return `<div class="readbar" lang="ru">
  <div class="wrap readbar__in">
    <p class="crumbs">${crumbHtml}</p>
    <div class="readbar__tools">
      ${langHtml}
      <div class="seg seg--fs" role="group" aria-label="Размер основного текста">
        <button type="button" data-fs-step="-1" aria-label="Уменьшить размер текста" title="Меньше">A−</button>
        <button type="button" data-fs-step="1" aria-label="Увеличить размер текста" title="Больше">A+</button>
      </div>
      ${bm}
    </div>
  </div>
</div>`;
}

export function pager(ctx, { prev = null, next = null } = {}) {
  if (!prev && !next) return "";
  const cell = (item, direction) => {
    const isPrev = direction === "prev";
    return `<a class="pager__item pager__item--${direction}" href="${ctx.href(item.path)}" rel="${detailRel(direction)}">
      <span class="pager__k">${isPrev ? icon("arrowLeft") + " Назад" : "Далее " + icon("arrowRight")}</span>
      <span class="pager__t">${esc(item.label)}</span>
      ${item.desc ? `<span class="pager__d">${esc(item.desc)}</span>` : ""}
    </a>`;
  };
  const cls = prev && next ? "pager" : next ? "pager pager--only-next" : "pager pager--only-prev";
  return `<nav class="${cls}" aria-label="Соседние страницы издания" lang="ru">
  ${prev ? cell(prev, "prev") : ""}
  ${next ? cell(next, "next") : ""}
</nav>`;
}

function detailRel(direction) {
  return direction === "next" ? "next" : "prev";
}

export function orn(cls = "") {
  return `<span class="orn${cls ? " " + cls : ""}" aria-hidden="true"><i></i></span>`;
}

export function chapterSubnav(ctx, current) {
  const items = [
    { key: "commentary", label: "I. Как устроена поэма", path: "ru/commentary.html" },
    { key: "images", label: "II. Образы", path: "ru/images.html" },
    { key: "allusions", label: "III. Отсылки и контекст", path: "ru/allusions.html" },
  ];
  const links = items
    .map(
      (it) =>
        `<a href="${ctx.href(it.path)}"${it.key === current ? ' aria-current="page"' : ""}>${esc(it.label)}</a>`,
    )
    .join("");
  return `<nav class="subnav" aria-label="Части комментария">${links}</nav>`;
}

export function chipNav(items, label = "На этой странице") {
  const links = items
    .map((it) => {
      const num = it.numeral ? `<span class="chip__n">${esc(it.numeral)}</span>` : "";
      const range = it.range ? `<span class="chip__r">${esc(it.range)}</span>` : "";
      return `<li><a class="chip" href="#${esc(it.id)}">${num}<span class="chip__t">${esc(it.label)}</span>${range}</a></li>`;
    })
    .join("");
  return `<nav class="chips" aria-label="${esc(label)}"><p class="chips__k">${esc(label)}</p><ol>${links}</ol></nav>`;
}
