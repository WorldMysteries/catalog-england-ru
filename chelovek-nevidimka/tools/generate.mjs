import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parts, episodes } from "./episodes.mjs";
import { characters, places, aboutBody, editionBody } from "./meta.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const publicDir = path.join(projectRoot, "public");

const SITE = "между строк";
const BOOK = "Человек-невидимка";
const AUTHOR = "Герберт Уэллс";
const TOTAL_PAGES = episodes.length;

const bookmarkIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4.5h11v16l-5.5-3.7-5.5 3.7z"/></svg>`;
const arrowIcon = `<svg class="arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8h10M8.5 4l4 4-4 4"/></svg>`;
const prevIcon = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13.5 8h-10M7.5 4l-4 4 4 4"/></svg>`;
const nextIcon = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8h10M8.5 4l4 4-4 4"/></svg>`;
const bookmarkSmIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4.5h11v16l-5.5-3.7-5.5 3.7z"/></svg>`;
const checkIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.3 4.3L19 7"/></svg>`;
const copyIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="11" height="11" rx="1.5"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/></svg>`;
const printIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V4h10v5M7 18H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="7" y="14" width="10" height="6"/></svg>`;
const clockIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>`;
const chaptersIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4.5h9.5A2.5 2.5 0 0 1 17 7v12.5H7.5A2.5 2.5 0 0 0 5 22z"/><path d="M5 19.5A2.5 2.5 0 0 1 7.5 17H19"/></svg>`;
const bookmarkLineIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4.5h11v16l-5.5-3.7-5.5 3.7z"/></svg>`;

const fallbackNotes = {
  "epizod-06": "Марвел введён не только для комедии. Рядом с одержимым Гриффином появляется второй взгляд на тот же мир — взгляд человека, у которого нет ни власти, ни мужества, но есть упрямое желание жить. Этот контраст будет держать вторую часть романа.",
  "epizod-10": "Паб становится моделью общества: перед лицом невидимой угрозы люди действуют не по инструкции, а сообща. Их храбрость хаотична и плохо организована, но именно она впервые доказывает, что Гриффина можно остановить.",
  "epizod-13": "Уэллс проверяет фантастику на бытовую прочность. Голод, холод, сон и одежда оказываются сильнее идеи о сверхчеловеке. Это одна из самых важных глав для понимания романа: невидимость не отменяет тело и его нужды.",
  "epizod-14": "Костюм на Друри-Лейн — кульминация самообмана. Гриффин хотел исчезнуть из мира взглядов, а вместо этого создал себе маску, которую невозможно снять без разоблачения. Театральность образа подчёркивает: его трагедия — отчасти роль, которую он сам выбрал.",
  "epizod-15": "Разговор Гриффина и Кемпа — политическая притча в миниатюре. Мечта о «царстве ужаса» рождается не из голода и отчаяния, а из уверенности в собственном праве повелевать. Кемп отказывается не от науки, а от безнаказанности.",
  "epizod-17": "Осада — финал социального эксперимента. Гриффин хочет показать, что страх сильнее порядка; Кемп, полиция и соседи доказывают обратное. Победа здесь достаётся не изобретательности, а способности людей действовать вместе.",
  "epizod-18": "Уэллс не превращает финал в триумф толпы. Она действует жестоко и слепо, но иначе общество не умеет защищаться от того, чего не видит. Последний образ — проявившееся тело — возвращает роману трагическое измерение."
};

function accentTitle(title) {
  const index = title.lastIndexOf(" ");
  if (index === -1) return `<em>${title}</em>`;
  return `${title.slice(0, index)} <em>${title.slice(index + 1)}</em>`;
}

function fullTitle(title) {
  return `${title} — ${BOOK} · ${SITE}`;
}

const favicon = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='5' fill='%232c4b42'/%3E%3Cpath d='M18 14h28v36H18z' fill='none' stroke='%23eee7d4' stroke-width='1.6'/%3E%3Cpath d='M25 24h14M25 32h14M25 40h9' stroke='%23ddbd8f' stroke-width='1.6'/%3E%3C/svg%3E`;

const coverSvg = `
<svg viewBox="0 0 260 300" role="img" aria-label="Иллюстрация: человек в бинтах и шляпе">
  <defs>
    <linearGradient id="bandage" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f3ead6" stop-opacity=".95"/>
      <stop offset="1" stop-color="#c2ad86" stop-opacity=".45"/>
    </linearGradient>
    <linearGradient id="coat" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1b332b"/>
      <stop offset="1" stop-color="#0d1d17"/>
    </linearGradient>
    <radialGradient id="halo" cx="50%" cy="40%" r="60%">
      <stop offset="0" stop-color="#efe6d1" stop-opacity=".13"/>
      <stop offset="1" stop-color="#efe6d1" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="headClip">
      <ellipse cx="130" cy="118" rx="35" ry="49"/>
    </clipPath>
  </defs>
  <ellipse cx="130" cy="150" rx="110" ry="120" fill="url(#halo)"/>
  <ellipse cx="130" cy="289" rx="80" ry="8" fill="#0a1611" opacity=".5"/>
  <g stroke="#d9c7a5" fill="none">
    <path d="M42 264c16-34 42-46 88-46s72 12 88 46" stroke-opacity=".16"/>
    <path d="M55 272c15-22 38-30 75-30s60 8 75 30" stroke-opacity=".1"/>
  </g>
  <path d="M63 292c2-57 25-88 67-88s65 31 67 88z" fill="url(#coat)" stroke="#d9c7a5" stroke-opacity=".4" stroke-width="1.1"/>
  <path d="M95 207c8-12 21-18 35-18s27 6 35 18l-14 18h-42z" fill="#16291f" stroke="#d9c7a5" stroke-opacity=".3" stroke-width="1"/>
  <path d="M94 205l-10 47M166 205l10 47" stroke="#d9c7a5" stroke-opacity=".3" stroke-width="1"/>
  <path d="M105 236l25 34 25-34-12 56h-26z" fill="#0b1a14" stroke="#d9c7a5" stroke-opacity=".24" stroke-width="1"/>
  <path d="M92 199c8-17 22-25 38-25s30 8 38 25c-11 6-24 9-38 9s-27-3-38-9z" fill="#101f19" stroke="#d9c7a5" stroke-opacity=".38" stroke-width="1.1"/>
  <ellipse cx="130" cy="115" rx="35" ry="49" fill="#1c332a" stroke="#d9c7a5" stroke-opacity=".5" stroke-width="1.2"/>
  <g clip-path="url(#headClip)">
    <path d="M90 80c26 10 54 10 80 2M88 94c30 11 58 11 86 1M87 109c30 11 60 11 88 0M86 124c29 10 60 10 90 0M89 139c27 9 55 9 84 0M95 153c23 7 47 7 70 0" fill="none" stroke="url(#bandage)" stroke-width="8" stroke-linecap="round" opacity=".38"/>
    <path d="M91 86c27 9 53 9 79 0M89 102c29 10 56 10 84 0M88 118c30 10 58 10 87 0M90 134c27 9 54 9 82 0M97 149c22 7 44 7 66 0" fill="none" stroke="#0c1b15" stroke-width="1" opacity=".6"/>
  </g>
  <path d="M99 108c10-6 22-5 31 0v12c-10 5-21 4-31-1zM150 107c10-4 22-4 31 1v12c-10 5-21 5-31 1z" fill="#08140f" stroke="#efe6d1" stroke-opacity=".7" stroke-width="1.1"/>
  <path d="M129 111h21M129 113v13" stroke="#efe6d1" stroke-opacity=".5" stroke-width="1"/>
  <path d="M105 183c-5 4-9 9-11 15M158 182c4 4 7 8 9 13" fill="none" stroke="#d9c7a5" stroke-opacity=".22"/>
  <path d="M96 66c0-15 15-24 34-24s34 9 34 24z" fill="#111f1a" stroke="#d9c7a5" stroke-opacity=".55" stroke-width="1.2"/>
  <path d="M84 65c16-5 32-5 46-4 18-1 34-1 46 4-14 7-30 9-46 9s-32-2-46-9z" fill="#0d1c16" stroke="#d9c7a5" stroke-opacity=".65" stroke-width="1.2"/>
  <path d="M100 61c10-2 20-2 30-2s20 0 30 2" stroke="#d9c7a5" stroke-opacity=".28" stroke-width="1"/>
  <path d="M185 139c17-4 28 2 29 15s-9 20-26 18M75 139c-17-4-28 2-29 15s9 20 26 18" fill="none" stroke="#d9c7a5" stroke-opacity=".2" stroke-width="1"/>
  <path d="M196 238c12 6 18 14 21 24M62 246c4-9 10-16 19-21" fill="none" stroke="#d9c7a5" stroke-opacity=".15"/>
  <circle cx="211" cy="99" r="2.1" fill="#ddbd8f" opacity=".7"/>
  <circle cx="47" cy="198" r="1.5" fill="#ddbd8f" opacity=".55"/>
</svg>`;

function header(active = "home", reader = false) {
  const nav = [
    ["home", "index.html", "Каталог"],
    ["roman", "roman.html", "О романе"],
    ["characters", "personazhi.html", "Герои и места"],
    ["edition", "ob-izdanii.html", "Об издании"]
  ];
  return `
<a class="skip-link" href="#main">Перейти к содержанию</a>
<header class="site-header${reader ? " reader-head" : ""}">
  <div class="header-inner">
    <a class="brand" href="index.html" aria-label="${SITE} — на главную">
      <span class="brand-mark" aria-hidden="true">м</span>
      <span class="brand-word"><b>между <em>строк</em></b><small>избранная проза</small></span>
    </a>
    <nav class="main-nav" aria-label="Основная навигация">
      ${nav.map(([key, href, label]) => `<a href="${href}"${active === key ? ' aria-current="page"' : ""}>${label}</a>`).join("")}
    </nav>
    <div class="header-actions">
      <a class="icon-link" href="index.html#bookmarks" aria-label="Мои закладки" title="Закладки">
        ${bookmarkIcon}<span class="bm-count" data-bm-count hidden>0</span>
      </a>
      ${reader ? `<button class="icon-btn toc-toggle" type="button" data-toc-toggle aria-expanded="false" aria-controls="reader-toc" title="Оглавление" aria-label="Открыть оглавление"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg></button>` : ""}
      <button class="icon-btn aa" type="button" data-prefs-toggle aria-expanded="false" aria-controls="prefs" aria-label="Настройки чтения" title="Размер и тема">Aa</button>
      <a class="btn btn-primary btn-sm header-cta" href="epizod-01.html">${reader ? "С начала" : "Читать"}${arrowIcon}</a>
      <button class="burger" type="button" data-burger aria-expanded="false" aria-controls="mobile-nav" aria-label="Открыть меню"><span></span></button>
    </div>
  </div>
  <div class="prefs" id="prefs" hidden aria-label="Оформление чтения">
    <div class="prefs-head"><strong>Оформление</strong><button class="prefs-close" type="button" data-prefs-close aria-label="Закрыть настройки">×</button></div>
    <div class="prefs-row">
      <span>Размер текста</span>
      <div class="seg font" role="group" aria-label="Размер текста">
        <button type="button" data-font-set="0" aria-label="Мельче">A−</button>
        <button type="button" data-font-set="1" aria-label="Обычный" aria-pressed="true">A</button>
        <button type="button" data-font-set="2" aria-label="Крупнее">A+</button>
        <button type="button" data-font-set="3" aria-label="Самый крупный">A++</button>
      </div>
    </div>
    <div class="prefs-row">
      <span>Тема</span>
      <div class="swatches" role="group" aria-label="Тема оформления">
        <button type="button" class="swatch" data-theme-set="paper" aria-label="Светлая тема" title="Бумага"></button>
        <button type="button" class="swatch" data-theme-set="sepia" aria-label="Тёплая тема" title="Сепия"></button>
        <button type="button" class="swatch" data-theme-set="night" aria-label="Ночная тема" title="Ночь"></button>
      </div>
    </div>
    <p class="prefs-note">Настройки сохраняются для всех страниц издания.</p>
  </div>
</header>
<div class="mobile-nav" id="mobile-nav" aria-label="Мобильное меню">
  ${nav.map(([key, href, label], i) => `<a href="${href}"${active === key ? ' aria-current="page"' : ""}>${label}<span>0${i + 1}</span></a>`).join("")}
  <a href="index.html#contents">Оглавление<span>05</span></a>
  <a href="index.html#bookmarks">Закладки<span>06</span></a>
  <a class="btn btn-primary mobile-start" href="epizod-01.html">Начать чтение${arrowIcon}</a>
</div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>`;
}

function footer() {
  return `
<footer class="site-footer">
  <div class="shell footer-top">
    <div class="footer-brand">
      <a class="brand" href="index.html">
        <span class="brand-mark" aria-hidden="true">м</span>
        <span class="brand-word"><b>между <em>строк</em></b><small>избранная проза</small></span>
      </a>
      <p>Издание-путеводитель по роману Герберта Уэллса «Человек-невидимка»: 18 эпизодов и эпилог, герои, места и заметки о тексте. Для тех, кто любит читать медленно и возвращаться к деталям.</p>
      <div class="footer-themes" role="group" aria-label="Тема оформления">
        <button type="button" class="swatch" data-theme-set="paper" aria-label="Светлая тема" title="Бумага"></button>
        <button type="button" class="swatch" data-theme-set="sepia" aria-label="Тёплая тема" title="Сепия"></button>
        <button type="button" class="swatch" data-theme-set="night" aria-label="Ночная тема" title="Ночь"></button>
      </div>
    </div>
    <div class="footer-col">
      <h3>Издание</h3>
      <ul>
        <li><a href="index.html#contents">Оглавление</a></li>
        <li><a href="epizod-01.html">Начать чтение</a></li>
        <li><a href="roman.html">О романе</a></li>
        <li><a href="personazhi.html">Герои и места</a></li>
        <li><a href="ob-izdanii.html">Об издании</a></li>
      </ul>
    </div>
    <div class="footer-col">
      <h3>Части</h3>
      <ul>
        ${parts.map((part) => `<li><a href="${episodes.find((e) => e.part === part.id).href}">${part.roman}. ${part.title}</a></li>`).join("")}
      </ul>
    </div>
  </div>
  <div class="shell footer-bottom">
    <p>© <span data-current-year>2026</span> ${SITE} · редакционное издание. Оригинал Герберта Уэллса (1897) — в общественном достоянии.</p>
    <p><a href="ob-izdanii.html#colophon">Выходные данные</a> · <a href="index.html#bookmarks">Закладки</a> · <a href="ob-izdanii.html#faq">Вопросы</a></p>
  </div>
</footer>`;
}

function page({ title, description, active, reader = false, bodyClass = "", content }) {
  return `<!doctype html>
<html lang="ru" data-theme="paper" data-fs="1">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta name="theme-color" content="#f2ecdf">
  <meta property="og:type" content="book">
  <meta property="og:locale" content="ru_RU">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <link rel="icon" href="${favicon}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&family=Inter:wght@400;500;600&family=Literata:opsz,wght@7..72,400;7..72,500;7..72,600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="styles/main.css">
  <script>try{var t=localStorage.getItem("mezhdu-strok:theme");if(t){t=JSON.parse(t);if(t==="paper"||t==="sepia"||t==="night")document.documentElement.setAttribute("data-theme",t)}var f=localStorage.getItem("mezhdu-strok:font");if(f!==null){f=String(JSON.parse(f));if("0123".indexOf(f)>-1)document.documentElement.setAttribute("data-fs",f)}}catch(e){}</script>
</head>
<body class="${bodyClass}" data-page="${active}">
  ${reader ? `<div class="reading-progress" aria-hidden="true"><span id="reading-fill"></span></div>` : ""}
  ${header(active, reader)}
  ${content}
  ${footer()}
  <script src="scripts/app.js" defer></script>
</body>
</html>`;
}

function episodeCard(ep) {
  return `<li class="episode-item">
    <a href="${ep.href}" data-slug="${ep.slug}" data-title="${ep.title}" data-num="${ep.num}">
      <span class="ep-num" aria-hidden="true">${ep.num}</span>
      <span class="ep-body">
        <span class="ep-title">${ep.title}</span>
        <span class="ep-sub">${ep.deck}</span>
        <span class="ep-meta"><span>${ep.original}</span><i class="dot"></i><span>${ep.minutes} мин</span></span>
      </span>
      <span class="ep-state" aria-hidden="true">✓</span>
    </a>
  </li>`;
}

const homeContent = `
<main id="main">
  <section class="home-hero">
    <div class="shell">
      <div class="hero-grid">
        <div class="hero-copy">
          <nav class="breadcrumbs" aria-label="Хлебные крошки">
            <a href="index.html">Литературный архив</a><span>/</span><a href="index.html">Английская проза</a><span>/</span><span>1897</span>
          </nav>
          <p class="eyebrow">Роман · научная фантастика</p>
          <h1><span>Человек-</span><em>невидимка</em></h1>
          <p class="hero-author">Герберт Уэллс <i>· A Grotesque Romance</i></p>
          <p class="hero-lead">Незнакомец приходит в провинциальный Айпинг зимой, не снимает пальто и платит золотом. <strong>Через несколько недель деревня поймёт, что за бинтами нет лица</strong> — а человек, который хотел стать свободным от чужих взглядов, начнёт охоту на весь мир.</p>
          <blockquote class="hero-quote">
            <p>«Огонь, во имя человеческого милосердия! Комнату и огонь!»</p>
            <cite>Первые слова незнакомца · глава I</cite>
          </blockquote>
          <div class="hero-actions">
            <a class="btn btn-primary" id="hero-start" href="epizod-01.html"><span id="hero-start-label">Начать чтение</span>${arrowIcon}</a>
            <a class="btn" href="roman.html">О романе</a>
          </div>
          <div class="hero-meta" aria-label="Краткие сведения">
            <span><b>19</b> эпизодов</span>
            <span><b>28</b> глав</span>
            <span><b>1897</b> год</span>
            <span>${clockIcon}<b>80</b> минут</span>
          </div>
        </div>
        <div class="cover-stage">
          <span class="hero-ornament" aria-hidden="true">1897</span>
          <div class="book-cover">
            <div class="cover-top"><span>Herbert George Wells</span><span class="cover-line"></span><span>роман</span></div>
            <div class="cover-figure">${coverSvg}</div>
            <div class="cover-title"><span class="small">роман о невидимом человеке</span><h2>Человек-<em>невидимка</em></h2></div>
            <div class="cover-bottom"><span>Лондон · 1897</span><span>H. G. Wells</span></div>
          </div>
          <p class="cover-caption">Первое книжное издание · Pearson</p>
        </div>
      </div>
    </div>
  </section>

  <div class="archive-strip">
    <div class="shell archive-strip-inner">
      <p>Издание-путеводитель · редакционный пересказ</p>
      <div class="archive-strip-marks">
        <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h14v14H5zM9 9h6v6H9z"/></svg>18 эпизодов и эпилог</span>
        <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h16v13H4zM8 3.5v5M16 3.5v5M4 10.5h16"/></svg>Прогресс и закладки</span>
        <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5v17M4.5 8.5h15M6.5 8.5v9h11v-9"/></svg>Три темы чтения</span>
      </div>
    </div>
  </div>

  <div class="shell">
    <div class="home-lower">
      <div class="home-main">
        <section class="section" id="about">
          <div class="section-head">
            <div>
              <p class="eyebrow">О книге</p>
              <h2>Роман, который начинается <em>со снега</em></h2>
            </div>
            <span class="section-link" aria-hidden="true">1897 · Англия</span>
          </div>
          <div class="intro-grid">
            <div class="intro-text">
              <p>Герберт Уэллс берёт одно научное допущение — человек научился становиться невидимым — и помещает его в самый обычный мир: зимний трактир, счёт за комнату, любопытные соседи и запах остывшего бекона. Чем дальше, тем очевиднее: невидимость не делает героя свободным. Она отменяет лишь одно — возможность быть узнанным.</p>
              <p>Это издание — маршрут по роману. Восемнадцать эпизодов и эпилог собирают двадцать восемь глав в законченные сцены, а заметки рядом с текстом помогают увидеть, как бытовой фарс превращается в историю о власти, страхе и цене открытия.</p>
            </div>
            <div class="edition-card">
              <h3>Выходные данные</h3>
              <dl>
                <dt>Автор</dt><dd>Герберт Джордж Уэллс</dd>
                <dt>Оригинал</dt><dd><i>The Invisible Man</i></dd>
                <dt>Впервые</dt><dd>1897 · Pearson’s Magazine</dd>
                <dt>Книга</dt><dd>C. Arthur Pearson, Лондон</dd>
                <dt>Жанр</dt><dd>научная фантастика · гротескный романс</dd>
              </dl>
              <div class="stamp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.4 6.1L21 12l-6.6 2.9L12 21l-2.4-6.1L3 12l6.6-2.9z"/></svg>Читайте медленно · возвращайтесь к деталям</div>
            </div>
          </div>
        </section>

        <section class="section" id="route" style="padding-top:0">
          <div class="section-head">
            <div>
              <p class="eyebrow">Маршрут чтения</p>
              <h2>Четыре <em>движения</em></h2>
              <p>История идёт от провинциального быта к погоне в портовом городе. Начинайте с любого места — но помните, что тайна раскрывается последовательно.</p>
            </div>
          </div>
          <div class="acts">
            ${parts.map((part) => {
              const first = episodes.find((ep) => ep.part === part.id);
              const count = episodes.filter((ep) => ep.part === part.id).length;
              return `<a class="act" href="${first.href}">
                <span class="act-roman">${part.roman}</span>
                <h3>${part.title}</h3>
                <p>${part.blurb}</p>
                <span class="act-range"><span>${part.range} · ${count} стр.</span>${nextIcon}</span>
              </a>`;
            }).join("")}
          </div>
        </section>

        <section class="section" id="contents" style="padding-top:0">
          <div class="section-head">
            <div>
              <p class="eyebrow">Содержание</p>
              <h2>Восемнадцать эпизодов <em>и эпилог</em></h2>
              <p>Номера эпизодов — редакционные. Рядом с каждым указаны главы оригинала и примерное время чтения.</p>
            </div>
            <span class="section-link" aria-hidden="true">${TOTAL_PAGES} страниц</span>
          </div>
          <div class="toc-tools" role="group" aria-label="Фильтр содержания">
            <button class="chip" type="button" data-filter="all" aria-pressed="true">Все</button>
            ${parts.map((part) => `<button class="chip" type="button" data-filter="${part.id}" aria-pressed="false">${part.roman}. ${part.title}</button>`).join("")}
          </div>
          ${parts.map((part) => {
            const list = episodes.filter((ep) => ep.part === part.id);
            return `<div class="toc-group" data-toc-group="${part.id}">
              <div class="toc-group-head"><span class="part-kicker">Часть ${part.roman}</span><h3>${part.title}</h3><span class="rule"></span></div>
              <ol class="episode-list">${list.map(episodeCard).join("")}</ol>
            </div>`;
          }).join("")}
        </section>
      </div>

      <aside class="home-aside" aria-label="Ваш экземпляр">
        <section class="panel resume-panel" aria-label="Прогресс чтения">
          <p class="panel-label">Ваш экземпляр <a href="#contents">Содержание</a></p>
          <div class="resume-top">
            <div class="ring" id="resume-ring" style="--p:0"><b>0%</b></div>
            <div>
              <p class="resume-label" id="resume-label">Начать с первого эпизода</p>
              <p class="resume-title" id="resume-title" hidden></p>
            </div>
          </div>
          <div class="resume-bar"><span id="resume-fill"></span></div>
          <a class="btn btn-primary" id="resume-link" href="epizod-01.html">Начать с первого эпизода</a>
          <p style="display:flex;justify-content:space-between;gap:10px;margin:9px 0 0;font-family:var(--ui);font-size:.6rem;color:var(--faint)"><span>Прочитано</span><span id="read-count">0 из ${TOTAL_PAGES}</span></p>
        </section>

        <section class="panel" id="bookmarks" aria-label="Закладки">
          <p class="panel-label">Закладки <a href="#contents">Все эпизоды</a></p>
          <ul class="bookmark-list" id="bookmark-list"></ul>
          <p class="bookmark-empty" id="bookmark-empty">Пока пусто. Нажмите «В закладки» на странице эпизода — и он появится здесь.</p>
        </section>

        <section class="panel" aria-label="Оформление">
          <p class="panel-label">Оформление</p>
          <div class="theme-row">
            <button class="theme-option" type="button" data-theme-set="paper"><i></i>Бумага</button>
            <button class="theme-option" type="button" data-theme-set="sepia"><i></i>Сепия</button>
            <button class="theme-option night-label" type="button" data-theme-set="night"><i></i>Ночь</button>
          </div>
          <p class="bookmark-empty">Размер шрифта меняется кнопкой «Aa» в верхней панели.</p>
          <button class="btn random-btn" type="button" data-random>Открыть эпизод наугад ${arrowIcon}</button>
        </section>

        <section class="panel" aria-label="Об издании">
          <p class="panel-label">Это издание</p>
          <ul class="edition-mini">
            <li>Автор<b>Г. Дж. Уэллс</b></li>
            <li>Структура<b>28 глав</b></li>
            <li>Страниц чтения<b>${TOTAL_PAGES}</b></li>
            <li>Время<b>≈ 80 минут</b></li>
          </ul>
          <p class="bookmark-empty" style="margin-top:11px">Пересказ и комментарии. Оригинал — в общественном достоянии.</p>
          <p style="margin:10px 0 0"><a class="section-link" href="ob-izdanii.html" style="font-size:.6rem;padding-bottom:3px">Как устроено издание ${arrowIcon}</a></p>
        </section>
      </aside>
    </div>
  </div>

  <section class="quote-band">
    <div class="shell">
      <div class="quote-band-inner">
        <span class="quote-ornament left" aria-hidden="true">“</span>
        <span class="kicker">Главный парадокс книги</span>
        <blockquote>Он хотел стать невидимым, чтобы никто не мог его увидеть. Но стоило исчезнуть — и каждый начал искать его след.</blockquote>
        <cite>О романе «Человек-невидимка»</cite>
        <span class="quote-ornament right" aria-hidden="true">”</span>
      </div>
    </div>
  </section>

  <div class="shell">
    <section class="section" id="characters">
      <div class="section-head">
        <div>
          <p class="eyebrow">Персонажи</p>
          <h2>Те, кто видел <em>пустоту</em></h2>
          <p>В романе нет ни одного человека, которого невидимость оставила бы прежним. Эти четверо важнее всего для понимания истории.</p>
        </div>
        <a class="section-link" href="personazhi.html">Все герои и места ${arrowIcon}</a>
      </div>
      <div class="char-preview">
        ${[
          { name: "Гриффин", role: "Физик · невидимка", text: "Открыл формулу, которая сделала его невидимым. Не заметил, что вместе со зрением потерял способность быть человеком." },
          { name: "Томас Марвел", role: "Бродяга · спутник", text: "Первый, кого встретил Гриффин на дороге. Слабый, смешной и достаточно умный, чтобы сохранить чужие тетради." },
          { name: "Доктор Кемп", role: "Учёный · свидетель", text: "Дал невидимке кров и одежду. Единственный, кто попытался превратить знание в поступок." },
          { name: "Миссис Холл", role: "Хозяйка трактира", text: "Первая, кто задал вопрос постояльцу. Её терпение стало концом первой, самой долгой маскировки Гриффина." }
        ].map((c) => `<a class="char-mini" href="personazhi.html">
          <span class="char-monogram" aria-hidden="true">${c.name.slice(0, 1)}</span>
          <span><h3>${c.name}</h3><p>${c.text}</p><span class="role">${c.role}</span></span>
        </a>`).join("")}
      </div>
    </section>

    <section class="section" id="next" style="padding-top:0">
      <div class="section-head">
        <div>
          <p class="eyebrow">Продолжить</p>
          <h2>За пределами <em>сюжета</em></h2>
        </div>
      </div>
      <div class="explore">
        <a class="explore-card" href="roman.html"><span class="num">01 · контекст</span><h3>Роман,<br>который начинается со снега</h3><p>Наука, провинция, власть и «гротескный романс» Уэллса.</p><span class="go">О романе ${arrowIcon}</span></a>
        <a class="explore-card" href="personazhi.html"><span class="num">02 · справочник</span><h3>Герои<br>и места</h3><p>От миссис Холл до полковника Эди и дома на холме.</p><span class="go">Открыть словарь ${arrowIcon}</span></a>
        <a class="explore-card" href="ob-izdanii.html"><span class="num">03 · издание</span><h3>Как читать<br>этот экземпляр</h3><p>Структура, настройки, прогресс и принципы редакции.</p><span class="go">Об издании ${arrowIcon}</span></a>
      </div>
    </section>
  </div>
</main>`;

function readerToc(currentSlug) {
  return `<aside class="reader-toc" id="reader-toc" aria-label="Оглавление">
    <button class="toc-close" type="button" data-toc-close>Закрыть ×</button>
    <a class="toc-back" href="index.html">${prevIcon} Все эпизоды</a>
    <p class="toc-label">Человек-невидимка</p>
    ${parts.map((part) => `<div class="toc-part-label">${part.roman}. ${part.title}</div>
      <ol>${episodes.filter((ep) => ep.part === part.id).map((ep) => `<li><a href="${ep.href}"${ep.slug === currentSlug ? ' aria-current="page"' : ""} data-slug-toc="${ep.slug}"><b>${ep.num}</b><span>${ep.title}</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8h10M8.5 4l4 4-4 4"/></svg></a></li>`).join("")}</ol>`).join("")}
    <div class="toc-foot">Редакционное издание<br>18 эпизодов и эпилог</div>
  </aside>`;
}

function readerPage(ep, index) {
  const prev = episodes[index - 1] || { href: "index.html", title: "Все эпизоды" };
  const next = episodes[index + 1] || { href: "roman.html", title: "О романе и мотивах" };
  const prevDir = index === 0 ? "Обложка" : "Предыдущий эпизод";
  const nextDir = index === episodes.length - 1 ? "Послесловие" : "Следующий эпизод";
  const bodyHtml = Array.isArray(ep.body) ? ep.body.join("") : ep.body;
  const contentWithScene = bodyHtml.replace("</p>", `</p>
    <div class="scene-box">
      <div class="scene-label">Ключевая сцена <span class="scene-label-badge">${ep.original}</span></div>
      <strong>${ep.sceneTitle}</strong>
      <p>${ep.sceneText}</p>
    </div>`);
  const personChips = ep.persons.map((p) => `<span class="person-chip">${p}</span>`).join("");
  return `
<main id="main" class="reader-shell">
  ${readerToc(ep.slug)}
  <div class="reader-toc-backdrop" id="toc-backdrop"></div>
  <div class="reader-main">
    <article class="chapter" data-slug="${ep.slug}" data-title="${ep.title}" data-href="${ep.href}" data-num="${ep.num}" data-part="${ep.part}" data-total="${TOTAL_PAGES}">
      <nav class="breadcrumbs" aria-label="Хлебные крошки"><a href="index.html">Каталог</a><span>/</span><a href="index.html#contents">Человек-невидимка</a><span>/</span><span>Эпизод ${ep.num}</span></nav>
      <p class="chapter-kicker"><span>Эпизод ${ep.num}</span><span class="sep"></span><span>${ep.original}</span><span class="sep"></span><span>${ep.minutes} минут чтения</span></p>
      <h1>${accentTitle(ep.title)}</h1>
      <p class="chapter-deck">${ep.deck}</p>
      <div class="chapter-meta">
        <span>${chaptersIcon}${ep.original}</span>
        <span>${clockIcon}${ep.minutes} мин</span>
        <span class="meta-accent">Часть ${parts.find((p) => p.id === ep.part).roman} · ${parts.find((p) => p.id === ep.part).title}</span>
        <span class="meta-sep" aria-hidden="true">·</span>
        <span>Эпизод ${index + 1} из ${TOTAL_PAGES}</span>
      </div>
      <div class="chapter-body">
        ${contentWithScene}
        <p class="drop-note"><strong>Что важно заметить</strong>${ep.note || fallbackNotes[ep.slug] || ""}</p>
        <div class="chapter-end" aria-hidden="true"><span>· · ·</span></div>
      </div>
      <div class="chapter-tools">
        <button class="tool-btn" type="button" data-bookmark aria-pressed="false">${bookmarkSmIcon}<span data-bookmark-label>В закладки</span></button>
        <button class="tool-btn" type="button" data-mark-read aria-pressed="false">${checkIcon}<span data-read-label>Отметить прочитанным</span></button>
        <button class="tool-btn" type="button" data-copy-link>${copyIcon}Скопировать ссылку</button>
        <button class="tool-btn" type="button" data-print>${printIcon}Печать</button>
        <span class="spacer"></span>
        <span class="read-hint">Прогресс сохраняется в браузере</span>
      </div>
      <nav class="pager" aria-label="Переход между эпизодами">
        <a class="prev" href="${prev.href}"><span class="dir">${prevIcon}${prevDir}</span><span class="t">${prev.title}</span></a>
        <a class="next" href="${next.href}"><span class="dir">${nextDir}${nextIcon}</span><span class="t">${next.title}</span></a>
      </nav>
    </article>
  </div>
  <aside class="reader-margin" aria-label="Дополнительно к эпизоду">
    <div class="margin-card">
      <h2>Вы здесь</h2>
      <div class="mini-progress"><div class="bar"><span id="mini-fill-margin"></span></div><b id="mini-pct">0%</b></div>
      <p style="margin-top:5px">Эпизод ${index + 1} из ${TOTAL_PAGES}</p>
    </div>
    <div class="margin-card">
      <h2>В этом эпизоде</h2>
      <div class="chips">${personChips}</div>
      <p style="margin-top:8px"><a href="personazhi.html" style="font-family:var(--ui);font-size:.6rem;color:var(--muted);text-decoration:none">Все герои и места →</a></p>
    </div>
    <div class="margin-card">
      <h2>Ключевая сцена</h2>
      <p class="margin-quote">${ep.quote}</p>
      <footer>${ep.quoteSource}</footer>
    </div>
    <div class="margin-card">
      <h2>Страница</h2>
      <p>${ep.original} оригинала<br>${ep.minutes} минут чтения</p>
    </div>
    <div class="margin-nav">
      <a href="index.html#contents">${prevIcon} К оглавлению</a>
      <a href="ob-izdanii.html">${bookmarkLineIcon} Об издании</a>
    </div>
  </aside>
</main>`;
}

function factCardAbout() {
  return `<div class="fact-card">
    <h2>Выходные данные</h2>
    <ul class="fact-list">
      <li>Автор <b>Г. Дж. Уэллс</b></li>
      <li>Оригинал <b>The Invisible Man</b></li>
      <li>Впервые <b>1897</b></li>
      <li>Книга <b>Pearson, Лондон</b></li>
      <li>Глав <b>28 + эпилог</b></li>
      <li>Эпизодов здесь <b>18 + эпилог</b></li>
    </ul>
  </div>
  <div class="fact-card">
    <h2>Читать</h2>
    <p>Начните с прибытия незнакомца или откройте главу о признании, если хотите сразу услышать голос Гриффина.</p>
    <p style="margin-top:10px"><a class="section-link" href="epizod-01.html" style="font-size:.6rem">Первый эпизод ${arrowIcon}</a></p>
  </div>
  <div class="aside-cta">
    <p>Вся книга — на одной полке.</p>
    <a class="btn btn-primary" href="index.html#contents">К оглавлению</a>
  </div>`;
}

const romanContent = `
<main id="main">
  <section class="page-hero">
    <div class="shell">
      <nav class="breadcrumbs" aria-label="Хлебные крошки"><a href="index.html">Каталог</a><span>/</span><span>О романе</span></nav>
      <div class="page-hero-grid">
        <div>
          <p class="eyebrow">Контекст · темы · структура</p>
          <h1>Роман, который начинается <em>со снега</em></h1>
          <p class="page-hero-deck">Наука дала Гриффину невидимость, но не дала ему ни одного ответа на вопрос, зачем быть человеком, если тебя никто не видит. Пять заметок о романе, его героях и его времени.</p>
        </div>
        <div class="page-hero-meta" aria-label="Краткие сведения">
          <div><span>Автор</span><b>Герберт Уэллс</b></div>
          <div><span>Год</span><b>1897</b></div>
          <div><span>Жанр</span><b>научный романс</b></div>
          <div><span>Глав</span><b>28 + эпилог</b></div>
        </div>
      </div>
    </div>
  </section>
  <div class="shell prose-layout">
    <article class="prose">
      ${aboutBody}
      <div class="theme-cards">
        <div class="theme-card"><span class="n">01</span><h3>Наука без этики</h3><p>Открытие обнажает не тайны природы, а характер человека, который получил власть.</p></div>
        <div class="theme-card"><span class="n">02</span><h3>Власть и страх</h3><p>Гриффин хочет не свободы, а подчинения. Его невидимость держится на страхе других.</p></div>
        <div class="theme-card"><span class="n">03</span><h3>Одиночество</h3><p>Быть незамеченным и быть ненужным — разные вещи, но в романе их почти невозможно разделить.</p></div>
      </div>
      <h2>Хронология</h2>
      <ul class="timeline">
        <li><time>1890-е</time><p><b>Научные романсы Уэллса</b>«Машина времени», «Остров доктора Моро», «Человек-невидимка» — фантастика как лаборатория общества.</p></li>
        <li><time>1897</time><p><b>Публикация</b>Роман выходит в Pearson’s Magazine и отдельной книгой. Уэллс называет его «гротескным романсом».</p></li>
        <li><time>1933</time><p><b>Кинематограф</b>Фильм Джеймса Уэйла закрепляет образ бинтов и очков и становится классикой экранизаций.</p></li>
        <li><time>XXI век</time><p><b>Новые вопросы</b>Невидимость переходит в супергероику и цифровую анонимность, но исходный парадокс остаётся.</p></li>
      </ul>
      <div class="center-cta">
        <div><h2>Войти в <em>Айпинг</em></h2><p>Первый эпизод — четыре минуты чтения.</p></div>
        <div class="actions"><a class="btn btn-primary" href="epizod-01.html">Начать чтение ${arrowIcon}</a><a class="btn" href="personazhi.html">К героям</a></div>
      </div>
    </article>
    <aside class="prose-aside">
      ${factCardAbout()}
    </aside>
  </div>
</main>`;

const charGroups = [
  ["main", "Невидимка и его круг"],
  ["village", "Люди Айпинга"],
  ["power", "Порт-Бёрдок: власть и закон"]
];

const personazhiContent = `
<main id="main">
  <section class="page-hero">
    <div class="shell">
      <nav class="breadcrumbs" aria-label="Хлебные крошки"><a href="index.html">Каталог</a><span>/</span><span>Герои и места</span></nav>
      <div class="page-hero-grid">
        <div>
          <p class="eyebrow">Справочник · имена · сцены</p>
          <h1>Те, кто видел <em>пустоту</em></h1>
          <p class="page-hero-deck">Тринадцать человек, три лондонских квартала, две гостиницы и один порт. Краткий путеводитель по людям и местам, где разворачивается невидимая история.</p>
        </div>
        <div class="page-hero-meta" aria-label="Краткие сведения">
          <div><span>Персонажей</span><b>${characters.length}</b></div>
          <div><span>Мест</span><b>${places.length}</b></div>
          <div><span>Действие</span><b>Англия, 1897</b></div>
        </div>
      </div>
    </div>
  </section>
  <div class="shell" data-filter-root>
    <div class="filter-bar">
      <div class="chips" role="group" aria-label="Фильтр персонажей">
        <button class="chip" type="button" data-char-filter="all" aria-pressed="true">Все</button>
        ${charGroups.map(([id, title]) => `<button class="chip" type="button" data-char-filter="${id}" aria-pressed="false">${title.split(":")[0]}</button>`).join("")}
      </div>
      <div class="search-wrap">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>
        <input type="search" data-char-search placeholder="Найти героя" aria-label="Найти героя">
      </div>
    </div>
    ${charGroups.map(([id, title]) => {
      const list = characters.filter((c) => c.group === id);
      return `<section class="char-group" data-char-group>
        <div class="char-group-head"><h2>${title}</h2><span>${String(list.length).padStart(2, "0")}</span><span class="line"></span></div>
        <div class="char-grid">
          ${list.map((c) => `<article class="char-card" data-char-card data-group="${c.group}">
            <div class="char-card-top">
              <span class="char-monogram" aria-hidden="true">${c.monogram}</span>
              <div><h3>${c.name}</h3><span class="char-role">${c.role}</span></div>
            </div>
            <p>${c.text}</p>
            <div class="char-ep"><span>Впервые: эпизод ${c.debut}</span><a href="${c.link}">${c.linkTitle} →</a></div>
          </article>`).join("")}
        </div>
      </section>`;
    }).join("")}
    <p class="no-results" data-no-results>Никого не нашли. Попробуйте другое имя или выберите «Все».</p>
    <div class="char-note"><b>Обратите внимание:</b> имена и второстепенные фигуры даны в русской редакционной транскрипции. Некоторые герои появляются лишь на одну сцену, но именно их реакция — страх, любопытство, трусость или упрямство — двигает сюжет.</div>

    <section class="char-group" aria-labelledby="places-title">
      <div class="char-group-head"><h2 id="places-title">Места</h2><span>${String(places.length).padStart(2, "0")}</span><span class="line"></span></div>
      <div class="places-grid">
        ${places.map((p) => `<article class="place-card"><div class="place-top"><h3>${p.name}</h3><span>${p.type}</span></div><p>${p.text}</p></article>`).join("")}
      </div>
    </section>

    <div class="center-cta">
      <div><h2>Теперь — <em>в дорогу</em></h2><p>Все герои уже на своих местах. Осталось открыть первую дверь.</p></div>
      <div class="actions"><a class="btn btn-primary" href="epizod-01.html">Начать чтение ${arrowIcon}</a><a class="btn" href="index.html#contents">Оглавление</a></div>
    </div>
  </div>
</main>`;

const editionContent = `
<main id="main">
  <section class="page-hero">
    <div class="shell">
      <nav class="breadcrumbs" aria-label="Хлебные крошки"><a href="index.html">Каталог</a><span>/</span><span>Об издании</span></nav>
      <div class="page-hero-grid">
        <div>
          <p class="eyebrow">Принципы · навигация · выходные данные</p>
          <h1>Издание для <em>внимательного</em> чтения</h1>
          <p class="page-hero-deck">Девятнадцать страниц, которые собирают роман в маршрут: без спешки, с комментариями и памятью о том, где вы остановились.</p>
        </div>
        <div class="page-hero-meta" aria-label="Краткие сведения">
          <div><span>Страниц</span><b>${TOTAL_PAGES}</b></div>
          <div><span>Формат</span><b>пересказ + заметки</b></div>
          <div><span>Доступ</span><b>без регистрации</b></div>
          <div><span>Прогресс</span><b>в браузере</b></div>
        </div>
      </div>
    </div>
  </section>
  <div class="shell prose-layout">
    <article class="prose">
      ${editionBody}
      <div class="feature-grid">
        <div class="feature-card"><div class="feat-icon">${bookmarkSmIcon}</div><h3>Закладки</h3><p>Сохраняйте эпизоды, к которым хотите вернуться. Список собирается на главной.</p></div>
        <div class="feature-card"><div class="feat-icon">${checkIcon}</div><h3>Прогресс</h3><p>Отмечайте прочитанное и продолжайте с того места, где закрыли страницу.</p></div>
        <div class="feature-card"><div class="feat-icon">${chaptersIcon}</div><h3>Оглавление</h3><p>Все девятнадцать страниц доступны с любой точки маршрута.</p></div>
        <div class="feature-card"><div class="feat-icon">${clockIcon}</div><h3>Три темы</h3><p>Бумага, сепия и ночной режим. Размер текста меняется отдельно.</p></div>
      </div>
      <h2>Коротко: как читать</h2>
      <ol class="steps">
        <li><span class="step-n">1</span><div><h3>Выберите точку входа</h3><p>Начните с первого эпизода или откройте оглавление и найдите нужную часть.</p></div></li>
        <li><span class="step-n">2</span><div><h3>Настройте чтение</h3><p>Кнопка «Aa» в шапке меняет размер текста и тему. Настройки сохраняются.</p></div></li>
        <li><span class="step-n">3</span><div><h3>Идите по маршруту</h3><p>Переходы внизу страницы ведут к предыдущему и следующему эпизоду.</p></div></li>
        <li><span class="step-n">4</span><div><h3>Отметьте прочитанное</h3><p>Кнопка под текстом добавит эпизод в ваш прогресс; закладка сохранит его отдельно.</p></div></li>
      </ol>
      <h2 id="faq">Частые вопросы</h2>
      <details class="faq" open><summary>Это полный текст романа?</summary><p>Нет. Это редакционный пересказ с комментариями и короткими переведёнными фрагментами. Оригинал Герберта Уэллса находится в общественном достоянии и доступен отдельно. Мы рекомендуем прочитать его целиком, а наше издание использовать как карту и первый шаг.</p></details>
      <details class="faq"><summary>Почему эпизодов меньше, чем глав?</summary><p>Двадцать восемь глав оригинала собраны в 18 смысловых эпизодов и эпилог. В начале каждой страницы указано, какие главы в неё вошли. Это редакционное деление не меняет последовательность событий.</p></details>
      <details class="faq"><summary>Нужна ли регистрация?</summary><p>Нет. Для чтения, закладок и прогресса не нужны аккаунт, email или приложение.</p></details>
      <details class="faq"><summary>Где хранятся закладки и прогресс?</summary><p>В локальном хранилище вашего браузера. Мы не отправляем эти данные на сервер. Если очистить данные сайта или перейти в режим инкогнито без сохранения, список исчезнет.</p></details>
      <details class="faq"><summary>Можно ли читать с телефона?</summary><p>Да. Оглавление открывается кнопкой со значком списка в шапке, текст адаптирован для узкого экрана, а размер шрифта настраивается отдельно.</p></details>
      <h2 id="colophon">Выходные данные</h2>
      <div class="colophon">
        <h3>Редакционное издание</h3>
        <dl>
          <dt>Издание</dt><dd>«между строк» · литературный архив</dd>
          <dt>Материал</dt><dd>роман «Человек-невидимка», 1897</dd>
          <dt>Автор оригинала</dt><dd>Герберт Джордж Уэллс</dd>
          <dt>Пересказ</dt><dd>редакция, 2026</dd>
          <dt>Перевод фрагментов</dt><dd>редакция</dd>
          <dt>Оформление</dt><dd>светлая, сепия, ночная</dd>
        </dl>
      </div>
      <div class="center-cta">
        <div><h2>Начнём с <em>первого снега</em></h2><p>В Айпинге февраль. В трактире свободна комната.</p></div>
        <div class="actions"><a class="btn btn-primary" href="epizod-01.html">К первому эпизоду ${arrowIcon}</a><a class="btn" href="index.html#contents">Оглавление</a></div>
      </div>
    </article>
    <aside class="prose-aside">
      <div class="fact-card">
        <h2>В этом издании</h2>
        <ul class="fact-list">
          <li>Эпизодов <b>18 + эпилог</b></li>
          <li>Глав оригинала <b>28</b></li>
          <li>Время чтения <b>≈ 80 минут</b></li>
          <li>Иллюстрации <b>типографика</b></li>
          <li>Язык <b>русский</b></li>
        </ul>
      </div>
      <div class="fact-card">
        <h2>Настройки</h2>
        <p>Размер текста — кнопка «Aa» в шапке. Темы — «Aa» или нижний колонтитул. Всё сохраняется между страницами.</p>
      </div>
      <div class="aside-cta">
        <p>Продолжить с того места, где вы остановились.</p>
        <a class="btn btn-primary" href="index.html">На главную</a>
      </div>
    </aside>
  </div>
</main>`;

const notFound = `
<main id="main" class="page-narrow page-simple" style="min-height:60vh;padding-top:70px">
  <p class="eyebrow">Ошибка 404</p>
  <h1>Здесь никого <em>не видно</em></h1>
  <p>Страница не найдена или была перемещена. Вернитесь к оглавлению — там все девятнадцать эпизодов.</p>
  <div class="hero-actions" style="margin-top:24px"><a class="btn btn-primary" href="index.html">К каталогу ${arrowIcon}</a><a class="btn" href="index.html#contents">Оглавление</a></div>
</main>`;

function writePage(relativePath, html) {
  const target = path.join(publicDir, relativePath);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, html, "utf8");
}

// Root catalog — the entry point built by Vite.
fs.writeFileSync(path.join(projectRoot, "index.html"), page({
  title: `${BOOK} — ${AUTHOR} · ${SITE}`,
  description: "Многостраничное издание-путеводитель по роману Герберта Уэллса «Человек-невидимка»: 18 эпизодов и эпилог, герои, места, заметки и удобное чтение.",
  active: "home",
  content: homeContent
}), "utf8");

writePage("roman.html", page({
  title: fullTitle("О романе"),
  description: "Наука, власть и одиночество в романе Герберта Уэллса «Человек-невидимка»: контекст, темы, структура и хронология.",
  active: "roman",
  content: romanContent
}));

writePage("personazhi.html", page({
  title: fullTitle("Герои и места"),
  description: "Гриффин, Томас Марвел, доктор Кемп, миссис Холл и другие герои «Человека-невидимки». Справочник персонажей и мест.",
  active: "characters",
  content: personazhiContent
}));

writePage("ob-izdanii.html", page({
  title: fullTitle("Об издании"),
  description: "Как устроено издание «Человека-невидимки»: структура, темы оформления, закладки, прогресс и принципы редакции.",
  active: "edition",
  content: editionContent
}));

episodes.forEach((ep, index) => {
  writePage(ep.href, page({
    title: `Эпизод ${ep.num}. ${ep.title} — ${BOOK} · ${SITE}`,
    description: `${ep.deck} Пересказ ${ep.original} романа Герберта Уэллса «Человек-невидимка».`,
    active: "home",
    reader: true,
    bodyClass: "page-reader",
    content: readerPage(ep, index)
  }));
});

writePage("404.html", page({
  title: fullTitle("Страница не найдена"),
  description: "Страница не найдена. Вернитесь к оглавлению издания.",
  active: "",
  content: notFound
}));

console.log(`Generated index.html and ${TOTAL_PAGES + 4} pages in public/.`);
