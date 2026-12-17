import fs from "node:fs";
import path from "node:path";
import { PART_1 } from "../book-data/part1-letters-vol1.mjs";
import { PART_2 } from "../book-data/part2-vol2.mjs";
import { PART_3 } from "../book-data/part3-vol3-epilogue.mjs";
import { CHARACTERS_DATA, ABOUT_DATA } from "../book-data/reference-pages.mjs";

const ALL_CHAPTERS = [...PART_1, ...PART_2, ...PART_3];

function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const FONT_LINKS = `<link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Inter:wght@400;500;600&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,500;0,7..72,600;1,7..72,400&display=swap" rel="stylesheet" />`;

const INLINE_THEME_HEAD = `<script>
    (function () {
      try {
        var raw = localStorage.getItem("frankenstein_prefs_v1");
        if (!raw) return;
        var p = JSON.parse(raw);
        var r = document.documentElement;
        if (p.theme) r.setAttribute("data-theme", p.theme);
        if (p.font) r.setAttribute("data-font", p.font);
        if (p.leading) r.setAttribute("data-leading", p.leading);
        if (p.size) r.style.setProperty("--reader-size", Math.min(23, Math.max(16, Number(p.size) || 19)) + "px");
      } catch (e) {}
    })();
  </script>`;

function renderChromeTop(activeNav, showBookmarkBtn) {
  const isIndex = activeNav === "index";
  const isChars = activeNav === "characters";
  const isAbout = activeNav === "about";

  return `<div class="read-progress" aria-hidden="true"><div class="read-progress__fill" id="read-progress-fill"></div></div>

  <header class="site-header">
    <div class="site-header__inner">
      <a class="site-brand" href="index.html">
        <span class="site-brand__mark">Франкенштейн</span>
        <span class="site-brand__author">Мэри Шелли</span>
      </a>

      <div class="header-actions">
        <nav class="header-nav" aria-label="Разделы издания">
          <a class="nav-link" href="index.html"${isIndex ? ' aria-current="page"' : ""}>Оглавление</a>
          <a class="nav-link" href="characters.html"${isChars ? ' aria-current="page"' : ""}>Герои и места</a>
          <a class="nav-link" href="about.html"${isAbout ? ' aria-current="page"' : ""}>О романе</a>
        </nav>

        <button type="button" class="icon-btn" data-open-drawer aria-label="Открыть содержание">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="14" y2="18"/></svg>
          <span class="icon-btn__label">Содержание</span>
        </button>

        <button type="button" class="icon-btn" data-toggle-bookmark data-header-bookmark${showBookmarkBtn ? "" : " hidden"} aria-pressed="false" aria-label="Добавить в закладки">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
          <span class="icon-btn__label" data-bm-label>В закладки</span>
        </button>

        <button type="button" class="icon-btn" data-popover-target="bookmarks-popover" aria-expanded="false" aria-label="Мои закладки">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 4h11a2 2 0 0 1 2 2v14l-7.5-4.5L3 20V6a2 2 0 0 1 2-2z"/></svg>
          <span class="icon-btn__label">Закладки</span>
        </button>

        <button type="button" class="icon-btn" data-popover-target="settings-popover" aria-expanded="false" aria-label="Настройки чтения">
          <span style="font-family: var(--display-font); font-weight: 700; font-size: 0.95rem;">Тт</span>
          <span class="icon-btn__label">Вид</span>
        </button>
      </div>
    </div>
  </header>

  <div class="reader-popover" id="settings-popover" role="dialog" aria-label="Настройки чтения">
    <p class="popover-title">Настройки чтения</p>
    <div class="setting-row">
      <span class="setting-label">Тема страницы</span>
      <div class="segmented">
        <button type="button" class="seg-btn" data-set-theme="paper"><span class="theme-chip"><span class="theme-dot theme-dot--paper"></span>Бумага</span></button>
        <button type="button" class="seg-btn" data-set-theme="sepia"><span class="theme-chip"><span class="theme-dot theme-dot--sepia"></span>Сепия</span></button>
        <button type="button" class="seg-btn" data-set-theme="night"><span class="theme-chip"><span class="theme-dot theme-dot--night"></span>Ночь</span></button>
      </div>
    </div>
    <div class="setting-row">
      <span class="setting-label">Размер шрифта</span>
      <div class="font-size-bar">
        <button type="button" class="seg-btn" data-size-delta="-1" aria-label="Уменьшить шрифт">A−</button>
        <span class="font-size-val" id="font-size-val">19 px</span>
        <button type="button" class="seg-btn" data-size-delta="1" aria-label="Увеличить шрифт">A+</button>
      </div>
    </div>
    <div class="setting-row">
      <span class="setting-label">Шрифт текста</span>
      <div class="segmented">
        <button type="button" class="seg-btn" data-set-font="serif">Антиква</button>
        <button type="button" class="seg-btn" data-set-font="sans">Гротеск</button>
      </div>
    </div>
    <div class="setting-row">
      <span class="setting-label">Междустрочный интервал</span>
      <div class="segmented">
        <button type="button" class="seg-btn" data-set-leading="compact">Компактный</button>
        <button type="button" class="seg-btn" data-set-leading="relaxed">Свободный</button>
      </div>
    </div>
  </div>

  <div class="reader-popover" id="bookmarks-popover" role="dialog" aria-label="Сохранённые закладки">
    <p class="popover-title">Сохранённые закладки</p>
    <ul class="bookmark-list" id="bookmark-list"></ul>
  </div>

  <div class="drawer-backdrop" id="drawer-backdrop"></div>
  <aside class="toc-drawer" id="toc-drawer" aria-hidden="true" aria-label="Содержание книги">
    <div class="toc-drawer__head">
      <h2 class="toc-drawer__title">Содержание</h2>
      <button type="button" class="icon-btn" data-close-drawer aria-label="Закрыть содержание">✕</button>
    </div>
    <div class="toc-drawer__body" id="toc-drawer-body"></div>
  </aside>`;
}

const CHROME_FOOTER = `<footer class="site-footer">
    <div class="site-footer__inner">
      <div>«Франкенштейн, или Современный Прометей» — Мэри Шелли (1818 / 1831). Издание в четырёх письмах, двадцати четырёх главах и послесловии.</div>
      <div class="site-footer__links">
        <a href="index.html">Оглавление</a>
        <a href="letter-1.html">Начать чтение</a>
        <a href="characters.html">Герои и места</a>
        <a href="about.html">О романе</a>
        <a href="epilogue.html">Послесловие</a>
      </div>
      <div>Настройки темы, шрифт, закладки и лента прогресса сохраняются локально в вашем браузере и работают автономно.</div>
    </div>
  </footer>`;

function renderChapterMain(chapter, index) {
  const prev = index > 0 ? ALL_CHAPTERS[index - 1] : null;
  const next = index < ALL_CHAPTERS.length - 1 ? ALL_CHAPTERS[index + 1] : null;

  const parasHtml = chapter.paragraphs
    .map((p, i) => `<p${i === 0 ? ' class="has-dropcap"' : ""}>${esc(p)}</p>`)
    .join("\n        ");

  const castHtml = chapter.cast
    .map((c) => `<a class="cast-chip" href="${esc(c.href)}">${esc(c.label)}</a>`)
    .join("\n            ");

  const prevCard = prev
    ? `<a class="pager-card pager-card--prev" data-nav="prev" href="${esc(prev.href)}">
          <span class="pager-card__dir">← Предыдущая</span>
          <span class="pager-card__label">${esc(prev.shortTitle)}</span>
        </a>`
    : `<span class="pager-placeholder"></span>`;

  const nextCard = next
    ? `<a class="pager-card pager-card--next" data-nav="next" href="${esc(next.href)}">
          <span class="pager-card__dir">Следующая →</span>
          <span class="pager-card__label">${esc(next.shortTitle)}</span>
        </a>`
    : `<a class="pager-card pager-card--next" data-nav="next" href="characters.html">
          <span class="pager-card__dir">Справочник →</span>
          <span class="pager-card__label">Герои и места романа</span>
        </a>`;

  return `<main class="page-main" data-page="${esc(chapter.id)}">
    <article class="chapter-shell">
      <div class="chapter-crumbs">
        <div class="chapter-crumbs__path">
          <a href="index.html">Оглавление</a>
          <span aria-hidden="true">/</span>
          <span>${esc(chapter.groupLabel)}</span>
        </div>
        <div class="chapter-meta-pills">
          <span class="toc-badge">${esc(chapter.readTime)}</span>
          <span class="toc-badge">${chapter.pageNum} из ${chapter.totalPages}</span>
        </div>
      </div>

      <header class="chapter-head">
        <p class="chapter-kicker">${esc(chapter.groupLabel)}</p>
        <h1 class="chapter-title">${esc(chapter.title)}</h1>
        <p class="chapter-dateline">${esc(chapter.dateline)}</p>
        <blockquote class="chapter-epigraph">${esc(chapter.epigraph)}</blockquote>
      </header>

      <div class="reading-prose">
        ${parasHtml}
      </div>

      <div class="chapter-ornament" aria-hidden="true">✦ ✦ ✦</div>

      <section class="chapter-extras" aria-label="Материалы к главе">
        <div class="extra-box">
          <h2 class="extra-box__title">Ключевая сцена</h2>
          <p>${esc(chapter.keyScene)}</p>
        </div>

        <div class="extra-box">
          <h2 class="extra-box__title">Действующие лица и места</h2>
          <div class="cast-chips">
            ${castHtml}
          </div>
        </div>

        <div class="extra-box">
          <h2 class="extra-box__title">Заметка на полях</h2>
          <p>${esc(chapter.note)}</p>
        </div>
      </section>

      <div class="chapter-actions-bar">
        <div class="chapter-actions-bar__group">
          <button type="button" class="icon-btn" data-toggle-bookmark aria-pressed="false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
            <span data-bm-label>В закладки</span>
          </button>
          <button type="button" class="icon-btn" data-toggle-read aria-pressed="false">
            <span data-read-label>Отметить прочитанной</span>
          </button>
        </div>
        <button type="button" class="icon-btn" data-open-drawer>Открыть содержание</button>
      </div>

      <nav class="chapter-pager" aria-label="Переход между главами">
        ${prevCard}
        <a class="pager-card pager-card--center" href="index.html">Оглавление</a>
        ${nextCard}
      </nav>

      <p class="kbd-hint">Клавиши: <kbd>←</kbd> <kbd>→</kbd> перелистывание, <kbd>B</kbd> закладка, <kbd>Esc</kbd> закрыть панель</p>
    </article>
  </main>`;
}

function renderCharactersMain() {
  const sectionsHtml = CHARACTERS_DATA.sections
    .map((sec) => {
      const itemsHtml = sec.items
        .map(
          (item) => `<li class="ref-card" id="${esc(item.id)}">
          <span class="ref-card__role">${esc(item.role)}</span>
          <h3>${esc(item.name)}</h3>
          <p>${esc(item.desc)}</p>
        </li>`
        )
        .join("\n        ");

      return `<section class="ref-section">
      <h2>${esc(sec.title)}</h2>
      <ul class="ref-grid">
        ${itemsHtml}
      </ul>
    </section>`;
    })
    .join("\n\n    ");

  return `<main class="page-main" data-page="characters">
    <div class="ref-header">
      <div class="chapter-crumbs">
        <div class="chapter-crumbs__path">
          <a href="index.html">Оглавление</a>
          <span aria-hidden="true">/</span>
          <span>Герои и места</span>
        </div>
      </div>
      <h1>Герои, места и понятия романа</h1>
      <p>${esc(CHARACTERS_DATA.lead)}</p>
    </div>

    ${sectionsHtml}

    <div class="ref-section">
      <nav class="chapter-pager" aria-label="Навигация">
        <a class="pager-card" href="index.html">
          <span class="pager-card__dir">← В начало</span>
          <span class="pager-card__label">Оглавление книги</span>
        </a>
        <a class="pager-card pager-card--center" href="letter-1.html">Начать чтение</a>
        <a class="pager-card pager-card--next" href="about.html">
          <span class="pager-card__dir">Далее →</span>
          <span class="pager-card__label">О романе и изданиях</span>
        </a>
      </nav>
    </div>
  </main>`;
}

function renderAboutMain() {
  const sectionsHtml = ABOUT_DATA.sections
    .map((sec) => {
      const pHtml = sec.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("\n      ");
      return `<h2>${esc(sec.title)}</h2>\n      ${pHtml}`;
    })
    .join("\n\n      ");

  return `<main class="page-main" data-page="about">
    <div class="ref-header">
      <div class="chapter-crumbs">
        <div class="chapter-crumbs__path">
          <a href="index.html">Оглавление</a>
          <span aria-hidden="true">/</span>
          <span>О романе</span>
        </div>
      </div>
      <h1>О романе «Франкенштейн»</h1>
      <p>${esc(ABOUT_DATA.lead)}</p>
    </div>

    <article class="about-prose">
      ${sectionsHtml}
    </article>

    <div class="ref-section" style="margin-top: 2.5rem;">
      <nav class="chapter-pager" aria-label="Навигация">
        <a class="pager-card" href="characters.html">
          <span class="pager-card__dir">← Справочник</span>
          <span class="pager-card__label">Герои и места</span>
        </a>
        <a class="pager-card pager-card--center" href="index.html">Оглавление</a>
        <a class="pager-card pager-card--next" href="letter-1.html">
          <span class="pager-card__dir">К тексту →</span>
          <span class="pager-card__label">Письмо I. Петербург</span>
        </a>
      </nav>
    </div>
  </main>`;
}

function renderIndexMain() {
  const groups = [
    { key: "letters", title: "Пролог в письмах — послания Роберта Уолтона", meta: "4 письма" },
    { key: "vol1", title: "Том I · Становление, Ингольштадт и первые утраты", meta: "Главы I–VIII" },
    { key: "vol2", title: "Том II · Альпы и исповедь Создания", meta: "Главы IX–XVI" },
    { key: "vol3", title: "Том III · Оркнейские острова, брачная ночь и Арктика", meta: "Главы XVII–XXIV" },
    { key: "afterword", title: "Послесловие и справочник", meta: "История и указатель" }
  ];

  const sectionsHtml = groups
    .map((grp) => {
      let items = ALL_CHAPTERS.filter((c) => c.group === grp.key);
      let cardsHtml = items
        .map(
          (item) => `<li class="toc-card" data-page-id="${esc(item.id)}" data-default-badge="${esc(item.badge)}">
          <a href="${esc(item.href)}">
            <div>
              <span class="toc-card__title">${esc(item.shortTitle)}</span>
              <span class="toc-card__desc">${esc(item.synopsis)}</span>
            </div>
            <span class="toc-card__foot">
              <span>${esc(item.readTime)}</span>
              <span class="toc-badge toc-badge--status">${esc(item.badge)}</span>
            </span>
          </a>
        </li>`
        )
        .join("\n        ");

      if (grp.key === "afterword") {
        cardsHtml += `\n        <li class="toc-card">
          <a href="characters.html">
            <div>
              <span class="toc-card__title">Герои, места и понятия</span>
              <span class="toc-card__desc">Указатель всех действующих лиц — от Виктора, Создания и семьи Де Ласи до Женевы, Ингольштадта, гальванизма и мифа о Прометее.</span>
            </div>
            <span class="toc-card__foot">
              <span>Справочник</span>
              <span class="toc-badge">указатель</span>
            </span>
          </a>
        </li>
        <li class="toc-card">
          <a href="about.html">
            <div>
              <span class="toc-card__title">О романе и истории текста</span>
              <span class="toc-card__desc">Лето 1816 года на вилле Диодати, сравнение редакций 1818 и 1831 годов и устройство композиции из трёх голосов.</span>
            </div>
            <span class="toc-card__foot">
              <span>Очерк</span>
              <span class="toc-badge">справка</span>
            </span>
          </a>
        </li>`;
      }

      return `<section class="toc-section" data-toc-group="${esc(grp.key)}">
      <div class="toc-section__header">
        <h2 class="toc-section__title">${esc(grp.title)}</h2>
        <span class="toc-section__meta">${esc(grp.meta)}</span>
      </div>
      <ol class="toc-list">
        ${cardsHtml}
      </ol>
    </section>`;
    })
    .join("\n\n    ");

  const svgFrontispiece = `<figure class="hero-frontispiece">
        <svg viewBox="0 0 420 290" role="img" aria-label="Полярный корабль среди альпийских и арктических льдов под ночным небом">
          <rect width="420" height="290" fill="var(--svg-sky)"/>
          <!-- Звёзды и полумесяц -->
          <g fill="var(--svg-dark)" opacity="0.35">
            <circle cx="52" cy="38" r="1.5"/>
            <circle cx="114" cy="24" r="1.2"/>
            <circle cx="176" cy="48" r="1.6"/>
            <circle cx="268" cy="30" r="1.4"/>
            <circle cx="348" cy="42" r="1.8"/>
            <circle cx="386" cy="70" r="1.2"/>
          </g>
          <path d="M84 36 a24 24 0 1 0 22 34 a20 20 0 1 1 -22 -34 Z" fill="var(--accent)" opacity="0.82"/>
          <!-- Молния и северное сияние -->
          <path d="M120 26 Q230 10 340 58" fill="none" stroke="var(--accent-alt)" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.7"/>
          <path d="M292 22 L276 62 L292 64 L272 104" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.75"/>
          <!-- Горные пики на горизонте -->
          <path d="M0 176 L58 108 L104 146 L168 78 L234 152 L288 102 L346 144 L390 112 L420 148 V192 H0 Z" fill="var(--svg-ice)"/>
          <path d="M168 78 L190 132 L162 122 L145 148 Z" fill="var(--bg)" opacity="0.55"/>
          <path d="M288 102 L310 136 L284 128 L268 148 Z" fill="var(--bg)" opacity="0.45"/>
          <!-- Ледяное море -->
          <path d="M0 186 Q105 178 210 186 T420 186 V290 H0 Z" fill="var(--accent-alt)" opacity="0.2"/>
          <!-- Корабль Уолтона -->
          <g transform="translate(158,108)" stroke="var(--svg-dark)" stroke-linecap="round" stroke-linejoin="round">
            <line x1="48" y1="68" x2="48" y2="8" stroke-width="2.2"/>
            <line x1="22" y1="68" x2="22" y2="24" stroke-width="1.8"/>
            <line x1="74" y1="68" x2="74" y2="26" stroke-width="1.8"/>
            <path d="M48 12 L28 38 L48 36 Z" fill="var(--bg)" stroke-width="1.4"/>
            <path d="M48 16 L68 44 L48 42 Z" fill="var(--bg)" stroke-width="1.4"/>
            <path d="M22 28 L8 50 L22 48 Z" fill="var(--bg)" stroke-width="1.2"/>
            <path d="M74 30 L92 52 L74 50 Z" fill="var(--bg)" stroke-width="1.2"/>
            <path d="M8 68 L92 68 L80 84 L20 84 Z" fill="var(--svg-dark)" stroke-width="1.8"/>
          </g>
          <!-- Передние торосы льда -->
          <path d="M0 226 L68 206 L128 228 L174 214 L224 236 L142 290 H0 Z" fill="var(--bg)" stroke="var(--border-strong)" stroke-width="1.2"/>
          <path d="M214 242 L288 212 L348 230 L420 208 V290 H196 Z" fill="var(--svg-ice)" stroke="var(--border-strong)" stroke-width="1.2"/>
          <path d="M268 262 L322 246 L378 266 L420 250 V290 H248 Z" fill="var(--bg)" opacity="0.8"/>
        </svg>
        <figcaption>Судно Уолтона во льдах и тень Монблана</figcaption>
      </figure>`;

  return `<main class="page-main" data-page="index">
    <section class="hero-edition">
      <div>
        <p class="hero-kicker">Мэри Шелли · Роман 1818 / 1831</p>
        <h1 class="hero-title">
          Франкенштейн
          <span class="hero-subtitle-line">или Современный Прометей</span>
        </h1>
        <p class="hero-lead">Полная композиция романа в тридцати двух страницах чтения: четыре письма полярного мореплавателя Роберта Уолтона, двадцать четыре главы трёх томов, послесловие о вилле Диодати и указатель героев. Удобный крупный набор, три темы оформления, закладки и лента прогресса.</p>
        <blockquote class="hero-epigraph">
          «Просил ли я тебя, Творец, из праха<br />Меня создать и человеком сделать?»
          <cite>Джон Мильтон, «Потерянный рай» (эпиграф романа)</cite>
        </blockquote>
        <div class="hero-cta-row">
          <a class="btn-primary" href="letter-1.html">Начать чтение с Письма I →</a>
          <a class="btn-secondary" id="resume-reading-btn" href="letter-1.html" hidden>Продолжить чтение</a>
          <a class="btn-secondary" href="characters.html">Герои и места</a>
        </div>
      </div>
      ${svgFrontispiece}
    </section>

    <div class="reading-status-bar" aria-label="Прогресс по книге">
      <div class="status-meter">
        <div class="status-meter__label">
          <span id="overall-progress-text">Прочитано глав и писем: 0 из 29</span>
          <strong id="overall-progress-pct">0%</strong>
        </div>
        <div class="status-meter__track">
          <div class="status-meter__bar" id="overall-progress-bar"></div>
        </div>
      </div>
      <a class="icon-btn" href="about.html">О романе</a>
    </div>

    <div class="toc-toolbar" aria-label="Поиск и фильтр по главам">
      <div class="toc-search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input type="search" id="toc-search-input" placeholder="Поиск по главам, героям, городам…" aria-label="Поиск по оглавлению" />
      </div>
      <div class="toc-filter-pills" role="group" aria-label="Разделы романа">
        <button type="button" class="filter-pill is-active" data-toc-filter="all">Все разделы</button>
        <button type="button" class="filter-pill" data-toc-filter="letters">Письма</button>
        <button type="button" class="filter-pill" data-toc-filter="vol1">Том I</button>
        <button type="button" class="filter-pill" data-toc-filter="vol2">Том II</button>
        <button type="button" class="filter-pill" data-toc-filter="vol3">Том III</button>
        <button type="button" class="filter-pill" data-toc-filter="afterword">Справка</button>
      </div>
    </div>

    ${sectionsHtml}

    <p class="toc-empty-note" id="toc-empty-note">По вашему запросу ничего не найдено. Попробуйте очистить поиск или выбрать «Все разделы».</p>

    <aside class="toc-editorial-note">
      Каждая страница посвящена отдельному письму или главе в подробном литературном изложении, сверенном с текстом романа (1818 / 1831), и сопровождается ключевой сценой, перечнем действующих лиц и заметками на полях. Навигация между главами открывается как с этой страницы, так и с любой страницы чтения.
    </aside>
  </main>`;
}

function wrapFullHtml({ title, description, activeNav, showBookmarkBtn, mainHtml, isRootIndex = false }) {
  const styleTag = isRootIndex
    ? ""
    : `<link rel="stylesheet" href="styles/book.css" />`;
  const scriptTag = isRootIndex
    ? `<script type="module" src="/src/main.tsx"></script>`
    : `<script src="js/reader.js" defer></script>`;

  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  ${FONT_LINKS}
  ${INLINE_THEME_HEAD}
  ${styleTag}
</head>
<body>
  ${renderChromeTop(activeNav, showBookmarkBtn)}
  ${mainHtml}
  ${CHROME_FOOTER}
  ${scriptTag}
</body>
</html>
`;
}

// 1. Записываем все 31 страницу в public/
const fallbackMap = {};

ALL_CHAPTERS.forEach((ch, idx) => {
  const mainHtml = renderChapterMain(ch, idx);
  const fullHtml = wrapFullHtml({
    title: `${ch.shortTitle} — Франкенштейн — Мэри Шелли`,
    description: ch.synopsis,
    activeNav: ch.id,
    showBookmarkBtn: true,
    mainHtml,
    isRootIndex: false
  });
  fs.writeFileSync(path.join("public", ch.href), fullHtml, "utf8");
  fallbackMap[ch.href] = {
    title: `${ch.shortTitle} — Франкенштейн — Мэри Шелли`,
    mainHtml
  };
});

// characters.html
const charsMain = renderCharactersMain();
fs.writeFileSync(
  path.join("public", "characters.html"),
  wrapFullHtml({
    title: "Герои и места — Франкенштейн — Мэри Шелли",
    description: CHARACTERS_DATA.lead,
    activeNav: "characters",
    showBookmarkBtn: false,
    mainHtml: charsMain
  }),
  "utf8"
);
fallbackMap["characters.html"] = {
  title: "Герои и места — Франкенштейн — Мэри Шелли",
  mainHtml: charsMain
};

// about.html
const aboutMain = renderAboutMain();
fs.writeFileSync(
  path.join("public", "about.html"),
  wrapFullHtml({
    title: "О романе — Франкенштейн — Мэри Шелли",
    description: ABOUT_DATA.lead,
    activeNav: "about",
    showBookmarkBtn: false,
    mainHtml: aboutMain
  }),
  "utf8"
);
fallbackMap["about.html"] = {
  title: "О романе — Франкенштейн — Мэри Шелли",
  mainHtml: aboutMain
};

// index.html (корень Vite) + fallback запись для index.html
const indexMain = renderIndexMain();
fallbackMap["index.html"] = {
  title: "Франкенштейн, или Современный Прометей — Мэри Шелли",
  mainHtml: indexMain
};

fs.writeFileSync(
  "index.html",
  wrapFullHtml({
    title: "Франкенштейн, или Современный Прометей — Мэри Шелли",
    description:
      "Мэри Шелли — «Франкенштейн, или Современный Прометей». Удобное многостраничное издание романа: четыре письма Уолтона, двадцать четыре главы, послесловие, словарь героев, темы оформления и закладки.",
    activeNav: "index",
    showBookmarkBtn: false,
    mainHtml: indexMain,
    isRootIndex: true
  }),
  "utf8"
);

// Синхронизируем стили и движок чтения для корневой сборки Vite без предупреждений о /public
fs.copyFileSync(path.join("public", "styles", "book.css"), path.join("src", "book.css"));
fs.copyFileSync(path.join("public", "js", "reader.js"), path.join("src", "reader-runtime.js"));

// Генерируем src/generated-pages.ts (резервный источник только для single-file среды)
const tsContent = `// Автоматически сгенерировано scripts/build-book.mjs
export interface FallbackPageEntry {
  title: string;
  mainHtml: string;
}

export const FALLBACK_PAGES: Record<string, FallbackPageEntry> = ${JSON.stringify(fallbackMap, null, 2)};
`;
fs.writeFileSync(path.join("src", "generated-pages.ts"), tsContent, "utf8");

console.log(`Generated ${Object.keys(fallbackMap).length} pages cleanly.`);
