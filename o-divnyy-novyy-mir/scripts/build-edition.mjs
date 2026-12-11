import fs from "node:fs";
import path from "node:path";
import { PART1_CHAPTERS } from "./data-part1.mjs";
import { PART2_CHAPTERS } from "./data-part2.mjs";
import { PART3_CHAPTERS } from "./data-part3.mjs";
import { TOC_GROUPS, GLOSSARY_GROUPS, COVER_SVG, VIGNETTES } from "./data-meta.mjs";

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");
fs.mkdirSync(PUBLIC_DIR, { recursive: true });

const ALL_CHAPTERS = [...PART1_CHAPTERS, ...PART2_CHAPTERS, ...PART3_CHAPTERS];

const THEME_INIT_INLINE = `(function(){try{var p=JSON.parse(localStorage.getItem("bnw_reader_prefs_v1")||"{}");var r=document.documentElement;if(p.theme)r.setAttribute("data-theme",p.theme);if(p.font)r.setAttribute("data-font",p.font);if(typeof p.size==="number")r.style.setProperty("--read-size",p.size+"px");if(p.leading)r.style.setProperty("--read-leading",p.leading);if(p.measure)r.style.setProperty("--read-measure",p.measure);}catch(e){}})();`;

function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderProseText(raw) {
  const escaped = esc(raw);
  return escaped.replace(/\{\{term:([a-z0-9-]+)\|([^}]+)\}\}/gi, (_m, key, label) => {
    return `<button type="button" class="term-ref" data-term="${key}" aria-expanded="false">${label}</button>`;
  });
}

function renderQuote(quote) {
  const lines = quote.split("\n").map((line) => `<p>${esc(line)}</p>`).join("\n      ");
  return `    <blockquote class="motif-quote">\n      ${lines}\n    </blockquote>`;
}

function renderHeader({ crumb, navActive, showBookmark }) {
  const current = (key) => (navActive === key ? ' aria-current="page"' : "");
  const crumbMarkup = crumb
    ? `<span class="brand-sep" aria-hidden="true">/</span><span class="header-crumb">${esc(crumb)}</span>`
    : "";
  const bookmarkBtn = showBookmark
    ? `
        <button type="button" class="icon-btn" id="btn-bookmark" aria-label="Поставить закладку" aria-pressed="false" title="Поставить закладку (B)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
          </svg>
        </button>`
    : "";

  return `<header class="site-header" id="site-header">
    <div class="header-inner">
      <div class="brand-group" id="header-brand-group">
        <a class="brand-link" href="index.html">О дивный новый мир</a>
        ${crumbMarkup}
      </div>
      <nav class="header-nav" id="header-nav" aria-label="Основная навигация">
        <a href="index.html"${current("index")}>Оглавление</a>
        <a href="personazhi.html"${current("personazhi")}>Герои и понятия</a>
        <a href="o-knige.html"${current("o-knige")}>О романе</a>
      </nav>
      <div class="header-actions" id="header-actions">${bookmarkBtn}
        <button type="button" class="icon-btn btn-aa" id="btn-settings" aria-label="Настройки чтения" aria-expanded="false" aria-controls="settings-popover" title="Тема и шрифт">Аа</button>
        <button type="button" class="icon-btn" id="btn-drawer" aria-label="Открыть оглавление и закладки" aria-expanded="false" aria-controls="toc-drawer" title="Оглавление и закладки (M)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
            <line x1="4" y1="7" x2="20" y2="7"></line>
            <line x1="4" y1="12" x2="20" y2="12"></line>
            <line x1="4" y1="17" x2="15" y2="17"></line>
          </svg>
        </button>
      </div>
    </div>
  </header>`;
}

const SHARED_CHROME_AFTER = `  <footer class="site-footer">
    <div class="footer-inner">
      <p><strong>«О дивный новый мир»</strong> — Олдос Хаксли, 1932. Многостраничное издание-путеводитель: восемнадцать глав от Центрально-лондонского инкубатория до старого маяка в Суррее и послесловие о судьбе романа.</p>
      <p>Страницы издания содержат подробный литературный пересказ глав, ключевые сцены, редакционные заметки и словарь реалий, а не полный авторский перевод романа. Выбранная тема, размер шрифта, прочитанные главы и закладки сохраняются локально на вашем устройстве.</p>
      <nav class="footer-nav" aria-label="Навигация в подвале">
        <a href="index.html">Оглавление</a>
        <a href="glava-01-inkubatorij.html">Начать чтение</a>
        <a href="posleslovie.html">Послесловие</a>
        <a href="personazhi.html">Герои и понятия</a>
        <a href="o-knige.html">О романе</a>
      </nav>
    </div>
  </footer>

  <!-- Панель настроек чтения -->
  <aside class="settings-popover" id="settings-popover" role="dialog" aria-label="Настройки оформления и шрифта" hidden>
    <div class="setting-row">
      <div class="setting-label"><span>Тема страницы</span></div>
      <div class="theme-grid">
        <button type="button" class="theme-btn" data-set-theme="paper" aria-pressed="true">
          <span class="theme-swatch theme-swatch--paper" aria-hidden="true"></span>
          <span>Бумага</span>
        </button>
        <button type="button" class="theme-btn" data-set-theme="sepia" aria-pressed="false">
          <span class="theme-swatch theme-swatch--sepia" aria-hidden="true"></span>
          <span>Сепия</span>
        </button>
        <button type="button" class="theme-btn" data-set-theme="night" aria-pressed="false">
          <span class="theme-swatch theme-swatch--night" aria-hidden="true"></span>
          <span>Ночь</span>
        </button>
      </div>
    </div>

    <div class="setting-row">
      <div class="setting-label"><span>Размер шрифта</span></div>
      <div class="stepper">
        <button type="button" class="seg-btn" data-size-step="-1" aria-label="Уменьшить шрифт">А−</button>
        <span class="stepper-val" id="font-size-val">100%</span>
        <button type="button" class="seg-btn" data-size-step="1" aria-label="Увеличить шрифт">А+</button>
      </div>
    </div>

    <div class="setting-row">
      <div class="setting-label"><span>Межстрочный интервал</span></div>
      <div class="seg-group">
        <button type="button" class="seg-btn" data-set-leading="1.58" aria-pressed="false">Плотнее</button>
        <button type="button" class="seg-btn" data-set-leading="1.74" aria-pressed="true">Классика</button>
        <button type="button" class="seg-btn" data-set-leading="1.92" aria-pressed="false">Свободно</button>
      </div>
    </div>

    <div class="setting-row">
      <div class="setting-label"><span>Ширина колонки</span></div>
      <div class="seg-group">
        <button type="button" class="seg-btn" data-set-measure="36rem" aria-pressed="false">Узкая</button>
        <button type="button" class="seg-btn" data-set-measure="41rem" aria-pressed="true">Книжная</button>
        <button type="button" class="seg-btn" data-set-measure="48rem" aria-pressed="false">Широкая</button>
      </div>
    </div>

    <div class="setting-row">
      <div class="setting-label"><span>Начертание текста</span></div>
      <div class="seg-group">
        <button type="button" class="seg-btn" data-set-font="serif" aria-pressed="true">Антиква</button>
        <button type="button" class="seg-btn" data-set-font="sans" aria-pressed="false">Гротеск</button>
      </div>
    </div>

    <button type="button" class="reset-btn" id="btn-reset-prefs">Сбросить настройки</button>
  </aside>

  <!-- Выдвижное оглавление и закладки -->
  <div class="drawer-backdrop" id="drawer-backdrop"></div>
  <aside class="drawer" id="toc-drawer" role="dialog" aria-label="Оглавление и закладки" aria-hidden="true">
    <div class="drawer-head">
      <h2 class="drawer-title">Навигация</h2>
      <button type="button" class="icon-btn" id="btn-drawer-close" aria-label="Закрыть панель">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
          <line x1="6" y1="6" x2="18" y2="18"></line>
          <line x1="18" y1="6" x2="6" y2="18"></line>
        </svg>
      </button>
    </div>
    <div class="drawer-tabs">
      <button type="button" class="seg-btn" data-drawer-tab="toc" aria-pressed="true">Главы</button>
      <button type="button" class="seg-btn" data-drawer-tab="bookmarks" aria-pressed="false">Закладки</button>
    </div>
    <div class="drawer-search-wrap" id="drawer-search-wrap">
      <input type="search" class="search-input" id="drawer-search" placeholder="Найти главу по названию…" aria-label="Поиск главы" />
    </div>
    <div class="drawer-body" id="drawer-body"></div>
    <nav class="drawer-foot" aria-label="Разделы издания">
      <a href="index.html">Обложка</a>
      <a href="personazhi.html">Герои и понятия</a>
      <a href="o-knige.html">О романе</a>
    </nav>
  </aside>

  <!-- Всплывающее пояснение термина -->
  <div class="term-tooltip" id="term-tooltip" role="dialog" aria-live="polite" hidden>
    <div class="term-tooltip-head">
      <strong data-tip-title></strong>
      <button type="button" class="term-tooltip-close" aria-label="Закрыть подсказку">×</button>
    </div>
    <p data-tip-text></p>
    <a class="term-tooltip-more" data-tip-link href="personazhi.html">Подробнее в словаре →</a>
  </div>

  <!-- Возврат к началу страницы -->
  <button type="button" class="to-top" id="btn-to-top" aria-label="Вернуться наверх" title="Наверх">
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polyline points="18 15 12 9 6 15"></polyline>
    </svg>
  </button>`;

function buildDocument({ title, description, pageId, pageKind, pageHref, crumb, navActive, showBookmark, mainHtml, isRootEntry = false }) {
  const headAssets = isRootEntry
    ? `<link rel="stylesheet" href="assets/reader.css" />
  <script type="module" src="/src/main.tsx"></script>`
    : `<link rel="stylesheet" href="assets/reader.css" />
  <script defer src="assets/reader.js"></script>`;

  return `<!doctype html>
<html lang="ru" data-theme="paper" data-font="serif">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Inter:wght@400;500;600&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,500;1,7..72,400&display=swap" rel="stylesheet" />
  <script>${THEME_INIT_INLINE}</script>
  ${headAssets}
</head>
<body data-page-id="${esc(pageId)}" data-page-kind="${esc(pageKind)}" data-page-href="${esc(pageHref)}">
  <a class="skip-link" href="#main-content">Перейти к тексту</a>
  <div class="progress-track" aria-hidden="true"><div class="progress-fill" id="progress-fill"></div></div>

  ${renderHeader({ crumb, navActive, showBookmark })}

  <main id="main-content">
${mainHtml}
  </main>

${SHARED_CHROME_AFTER}
</body>
</html>
`;
}

function buildIndexMain() {
  const groupsHtml = TOC_GROUPS.map((group) => {
    const items = ALL_CHAPTERS.filter((c) => c.partKey === group.key);
    const listItems = items
      .map(
        (c) => `        <li class="toc-item" data-toc-id="${esc(c.id)}">
          <a class="toc-link" href="${esc(c.href)}">
            <span class="toc-num" aria-hidden="true">${esc(c.tocNum)}</span>
            <span class="toc-body">
              <span class="toc-title">${esc(c.short === "Послесловие" ? c.short + ". " + c.title : c.short + ". " + c.title)}</span>
              <span class="toc-desc">${esc(c.summary)}</span>
            </span>
            <span class="toc-meta">
              <span data-toc-flags style="display:inline-flex;gap:5px;"></span>
              <span>${esc(c.readMin)}</span>
            </span>
          </a>
        </li>`
      )
      .join("\n");

    return `      <section class="toc-group" aria-labelledby="group-${group.key}">
        <h3 class="toc-group-title" id="group-${group.key}">
          <span>${esc(group.title)}</span>
          <span class="toc-group-span">${esc(group.span)}</span>
        </h3>
        <ol class="toc-list">
${listItems}
        </ol>
      </section>`;
  }).join("\n\n");

  return `    <div class="page-shell">
      <section class="hero" aria-labelledby="book-title">
        <div>
          <p class="hero-eyebrow">Олдос Хаксли · 1932</p>
          <h1 class="hero-title" id="book-title">О дивный новый мир</h1>
          <p class="hero-lead">Многостраничное издание-путеводитель по классической антиутопии: все восемнадцать глав — от Центрально-лондонского инкубатория и пустынной резервации Мальпаис до спора с Мустафой Мондом и маяка в Суррее — и послесловие о судьбе романа.</p>
          <blockquote class="hero-epigraph">
            <p>«О чудо! Сколько вижу я прекрасных созданий! Как хорош род человеческий! О дивный новый мир, где обитают такие люди!»</p>
            <footer>Уильям Шекспир, «Буря» · девиз 632 года эры Форда — «Общность, Одинаковость, Стабильность»</footer>
          </blockquote>
          <div class="hero-cta-row">
            <a class="btn-primary" href="glava-01-inkubatorij.html">Начать чтение →</a>
            <a class="btn-secondary" href="personazhi.html">Герои и понятия</a>
            <a class="btn-secondary" href="o-knige.html">О романе</a>
          </div>
        </div>
        <figure class="hero-art">
          ${COVER_SVG}
          <figcaption>632 год эры Форда · Лондон — Мальпаис</figcaption>
        </figure>
      </section>

      <div class="resume-banner" id="resume-banner" hidden>
        <div class="resume-info">
          <span class="resume-label" id="resume-label">Продолжить чтение</span>
          <strong class="resume-title" id="resume-title"></strong>
        </div>
        <div class="resume-actions">
          <button type="button" class="btn-secondary" id="resume-bookmarks-btn" hidden>Закладки</button>
          <a class="btn-primary" id="resume-link" href="glava-01-inkubatorij.html">Вернуться к главе →</a>
        </div>
      </div>

      <section class="toc-section" id="toc" aria-labelledby="toc-heading">
        <div class="toc-head">
          <h2 id="toc-heading">Оглавление</h2>
          <span class="toc-stats" id="toc-progress-stats">18 глав и послесловие · 19 страниц чтения</span>
        </div>

${groupsHtml}
      </section>

      <section class="companion-grid" aria-label="Справочные разделы">
        <a class="companion-card" href="personazhi.html">
          <span class="companion-kicker">Справочник издания</span>
          <h3>Герои, касты и словарь</h3>
          <p>Десять главных лиц, иерархия пяти каст от альф до эпсилонов, ключевые места действия и термины мира — с быстрым поиском и переходами к главам.</p>
        </a>
        <a class="companion-card" href="o-knige.html">
          <span class="companion-kicker">Контекст и история</span>
          <h3>О романе и эпохе</h3>
          <p>Биография Олдоса Хаксли, история создания книги в 1931 году, летоисчисление эры Форда и сопоставление с антиутопиями Замятина и Оруэлла.</p>
        </a>
      </section>
    </div>`;
}

function buildChapterMain(ch, index) {
  const prev = index > 0 ? ALL_CHAPTERS[index - 1] : null;
  const next = index < ALL_CHAPTERS.length - 1 ? ALL_CHAPTERS[index + 1] : null;
  const vignette = VIGNETTES[ch.vignette] || VIGNETTES.hatchery;

  const midPoint = Math.floor(ch.paragraphs.length / 2);
  const bodyBlocks = [];
  ch.paragraphs.forEach((p, idx) => {
    bodyBlocks.push(`        <p>${renderProseText(p)}</p>`);
    if (idx === midPoint - 1 && ch.quote) {
      bodyBlocks.push(renderQuote(ch.quote));
    }
  });

  const sceneHtml = ch.sceneParagraphs
    .map((p) => `        <p>${renderProseText(p)}</p>`)
    .join("\n");

  const motifsHtml = ch.motifs
    .map((m) => `          <li>${esc(m)}</li>`)
    .join("\n");

  const entitiesHtml = ch.entities
    .map((e) => `          <a class="entity-tag" href="${esc(e.href)}">${esc(e.label)}</a>`)
    .join("\n");

  const prevCard = prev
    ? `        <a class="pager-link" id="pager-prev" href="${esc(prev.href)}">
          <span class="pager-dir">← Предыдущая страница</span>
          <span class="pager-title">${esc(prev.short + ". " + prev.title)}</span>
        </a>`
    : `        <a class="pager-link" id="pager-prev" href="index.html">
          <span class="pager-dir">← К началу издания</span>
          <span class="pager-title">Обложка и оглавление</span>
        </a>`;

  const nextCard = next
    ? `        <a class="pager-link pager-link--next" id="pager-next" href="${esc(next.href)}">
          <span class="pager-dir">Следующая страница →</span>
          <span class="pager-title">${esc(next.short + ". " + next.title)}</span>
        </a>`
    : `        <a class="pager-link pager-link--next" id="pager-next" href="o-knige.html">
          <span class="pager-dir">Завершить чтение →</span>
          <span class="pager-title">О романе: история и контекст</span>
        </a>`;

  return `    <article class="page-shell page-shell--reading">
      <header class="chapter-header">
        <p class="chapter-part">${esc(ch.partLabel)}</p>
        <p class="chapter-numeral">${esc(ch.numeral)}</p>
        <h1 class="chapter-title">${esc(ch.title)}</h1>
        <p class="chapter-subtitle">${esc(ch.subtitle)}</p>
        <div class="chapter-meta-line">
          <span>Страница ${index + 1} из ${ALL_CHAPTERS.length}</span>
          <span aria-hidden="true">·</span>
          <span>Чтение: около ${esc(ch.readMin)}</span>
          <span aria-hidden="true">·</span>
          <span>Нажимайте на подчёркнутые понятия для справки</span>
        </div>
        <div class="chapter-vignette">
          ${vignette}
        </div>
      </header>

      <div class="prose">
${bodyBlocks.join("\n")}
      </div>

      <section class="scene-box" aria-labelledby="scene-heading">
        <p class="box-kicker">Ключевая сцена</p>
        <h2 class="scene-title" id="scene-heading">${esc(ch.sceneTitle)}</h2>
${sceneHtml}
      </section>

      <aside class="notes-box" aria-labelledby="notes-heading">
        <p class="box-kicker" id="notes-heading">О чём эта глава</p>
        <p>${esc(ch.commentary)}</p>
        <ul class="notes-list">
${motifsHtml}
        </ul>
      </aside>

      <section class="chapter-entities" aria-label="Упомянутые герои и понятия">
        <p class="box-kicker">Герои, места и понятия в главе</p>
        <div class="entity-tags">
${entitiesHtml}
        </div>
      </section>

      <div class="chapter-status-bar">
        <button type="button" class="status-toggle" id="btn-mark-read" aria-pressed="false">Отметить как прочитанную</button>
        <span class="kbd-hint">Листание: <kbd>←</kbd> <kbd>→</kbd> · закладка: <kbd>B</kbd> · главы: <kbd>M</kbd></span>
      </div>

      <nav class="pager" aria-label="Переход между главами">
${prevCard}
${nextCard}
      </nav>
    </article>`;
}

function buildGlossaryMain() {
  const sections = GLOSSARY_GROUPS.map((group) => {
    const cards = group.items
      .map((item) => {
        const refs = item.refs
          .map((r) => `<a href="${esc(r.href)}">${esc(r.label)}</a>`)
          .join("");
        return `          <li class="glossary-card" id="${esc(item.id)}">
            <div class="glossary-card-head">
              <h3>${esc(item.name)}</h3>
              <span class="glossary-role">${esc(item.role)}</span>
            </div>
            <p>${esc(item.text)}</p>
            <div class="glossary-refs" aria-label="Упоминания в главах">${refs}</div>
          </li>`;
      })
      .join("\n");

    return `      <section class="glossary-group" data-category="${esc(group.category)}" aria-labelledby="cat-${esc(group.category)}">
        <h2 id="cat-${esc(group.category)}">${esc(group.title)}</h2>
        <ul class="glossary-list">
${cards}
        </ul>
      </section>`;
  }).join("\n\n");

  return `    <div class="page-shell page-shell--reference">
      <header class="ref-header">
        <p class="chapter-part">Справочник издания</p>
        <h1>Герои, касты, места и словарь</h1>
        <p>Краткий путеводитель по действующим лицам и реалиям Мирового Государства 632 года эры Форда. Нажмите на метку главы в карточке, чтобы сразу перейти к нужному эпизоду.</p>
      </header>

      <div class="filter-toolbar" role="search">
        <div class="filter-tabs" aria-label="Раздел словаря">
          <button type="button" class="filter-tab" data-filter-cat="all" aria-pressed="true">Все</button>
          <button type="button" class="filter-tab" data-filter-cat="heroes" aria-pressed="false">Герои</button>
          <button type="button" class="filter-tab" data-filter-cat="castes" aria-pressed="false">Касты</button>
          <button type="button" class="filter-tab" data-filter-cat="places" aria-pressed="false">Места</button>
          <button type="button" class="filter-tab" data-filter-cat="terms" aria-pressed="false">Понятия</button>
        </div>
        <input type="search" class="search-input" id="glossary-search" placeholder="Поиск по имени или слову…" aria-label="Поиск в словаре" />
      </div>

${sections}

      <p class="empty-search" id="glossary-empty" hidden>Ничего не найдено. Попробуйте изменить запрос или выбрать раздел «Все».</p>

      <nav class="pager" aria-label="Навигация">
        <a class="pager-link" href="index.html">
          <span class="pager-dir">← Вернуться</span>
          <span class="pager-title">Обложка и оглавление</span>
        </a>
        <a class="pager-link pager-link--next" href="o-knige.html">
          <span class="pager-dir">Далее →</span>
          <span class="pager-title">О романе: история и контекст</span>
        </a>
      </nav>
    </div>`;
}

function buildAboutMain() {
  return `    <article class="page-shell page-shell--reference">
      <header class="ref-header">
        <p class="chapter-part">Контекст и справка</p>
        <h1>О романе «О дивный новый мир»</h1>
        <p>История создания книги, ключевые даты, сопоставление с главными антиутопиями XX века и сведения об устройстве этого издания.</p>
      </header>

      <section class="essay-block">
        <h2>Об авторе</h2>
        <p>Олдос Леонард Хаксли (1894, Годалминг, Суррей — 1963, Лос-Анджелес) принадлежал к одной из самых знаменитых интеллектуальных династий Британии: его дедом был биолог Томас Гексли, соратник Дарвина, а братом — эволюционист Джулиан Хаксли. Юношеская болезнь глаз едва не лишила его зрения и заставила оставить мечту о медицине ради литературы.</p>
        <p>Это двойное происхождение — взгляд учёного и слух музыканта и эссеиста — определило неповторимую интонацию «Дивного нового мира»: биологические прогнозы здесь сплетаются с тонкой социальной иронией, музыкальной композицией глав и постоянным диалогом с Уильямом Шекспиром.</p>
      </section>

      <section class="essay-block">
        <h2>Как родилась книга</h2>
        <p>Роман был написан поразительно быстро — с мая по август 1931 года на юге Франции, в Санари-сюр-Мер. Первоначально Хаксли собирался посмеяться над безоблачными научно-техническими утопиями Герберта Уэллса и впечатлениями от собственной поездки в Америку 1926 года, где его поразили культ серийного производства Генри Форда, громкая реклама, джазовые залы и голливудская индустрия грёз.</p>
        <p>Но чем точнее он продумывал общество абсолютного комфорта, тем мрачнее выходил результат. Заглавие пришло из пятого акта «Бури» Шекспира: восхищённый возглас Миранды, никогда не видевшей большого мира, превратился в горький рефрен Дикаря Джона.</p>
      </section>

      <section class="essay-block">
        <h2>Хронология и ориентиры</h2>
        <ul class="timeline">
          <li><span class="timeline-year">1908</span><span>Выход серийного автомобиля «Форд-Т» — в мире романа эта дата становится нулевым годом новой эры Форда.</span></li>
          <li><span class="timeline-year">1926</span><span>Путешествие Хаксли по США; в автобиографии «Моя жизнь и работа» Генри Форд описывает философию стандартизации.</span></li>
          <li><span class="timeline-year">1931</span><span>Четыре месяца работы над рукописью в Санари-сюр-Мер на фоне мировой Великой депрессии.</span></li>
          <li><span class="timeline-year">1932</span><span>Первая публикация в лондонском издательстве Chatto &amp; Windus; бурные споры и запреты цензуры в ряде стран.</span></li>
          <li><span class="timeline-year">1946</span><span>Знаменитое новое предисловие Хаксли, где он размышляет о «третьем пути» между утопией и резервацией.</span></li>
          <li><span class="timeline-year">1949</span><span>Выход «1984» Джорджа Оруэлла и известное письмо Хаксли своему бывшему ученику о природе мягкой власти.</span></li>
          <li><span class="timeline-year">1958</span><span>Сборник эссе «Возвращение в дивный новый мир», сравнивающий художественный прогноз с реальностью XX века.</span></li>
          <li><span class="timeline-year">2540 (632 э. Ф.)</span><span>Время действия романа: спустя больше шести столетий после появления первого конвейера.</span></li>
        </ul>
      </section>

      <section class="essay-block">
        <h2>Три главные антиутопии XX века</h2>
        <p>«О дивный новый мир» неизменно читают рядом с «Мы» Евгения Замятина (1920) и «1984» Джорджа Оруэлла (1949). При внешнем сходстве эти книги предупреждают о разных способах подчинения человека:</p>
        <div class="table-wrap">
          <table class="compare-table">
            <thead>
              <tr>
                <th>Критерий</th>
                <th>«Мы» (1920)</th>
                <th>«О дивный новый мир» (1932)</th>
                <th>«1984» (1949)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Опора власти</strong></td>
                <td>Математическая логика и стеклянная прозрачность</td>
                <td>Удовольствие, биология, привычка и сома</td>
                <td>Страх, постоянная война, слежка и боль</td>
              </tr>
              <tr>
                <td><strong>Отношение к книгам</strong></td>
                <td>Вытеснены государственной поэзией цифр</td>
                <td>Убраны за ненадобностью: людям скучно их читать</td>
                <td>Переписываются и сжигаются в «щелях памяти»</td>
              </tr>
              <tr>
                <td><strong>Наказание инакомыслящих</strong></td>
                <td>Операция по удалению фантазии</td>
                <td>Ссылка на далёкий остров к таким же одиночкам</td>
                <td>Комната 101, слом личности и расстрел</td>
              </tr>
              <tr>
                <td><strong>Главный соблазн</strong></td>
                <td>Уравнение, избавляющее от сомнений</td>
                <td>Беззаботное счастье без потерь и тревоги</td>
                <td>Слепая вера и слияние с могуществом Партии</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="essay-block">
        <h2>Об этом издании</h2>
        <p>Перед вами удобное многостраничное издание-путеводитель по роману: оглавление, восемнадцать глав в подробном литературном пересказе с выделенной ключевой сценой и комментарием, послесловие, а также словарь героев, каст, мест и понятий.</p>
        <p>Издание не воспроизводит полный текст авторского русского перевода, сохраняя точность сюжета, композиции и идейного замысла 1932 года. Цитата в эпиграфе восходит к пьесе Уильяма Шекспира «Буря» (1611).</p>
        <p>Для спокойного чтения предусмотрены три цветовые темы («Бумага», «Сепия» и «Ночь»), выбор размера шрифта, межстрочного интервала, ширины колонки и гарнитуры, автоматический учёт прочитанных глав, полоса прогресса и закладки. Все настройки хранятся только на вашем устройстве.</p>
      </section>

      <nav class="pager" aria-label="Навигация">
        <a class="pager-link" href="personazhi.html">
          <span class="pager-dir">← Справочник</span>
          <span class="pager-title">Герои, касты и словарь</span>
        </a>
        <a class="pager-link pager-link--next" href="glava-01-inkubatorij.html">
          <span class="pager-dir">Перейти к чтению →</span>
          <span class="pager-title">Глава 1. Центрально-лондонский инкубаторий</span>
        </a>
      </nav>
    </article>`;
}

const fallbackBundle = {};

// 1. Главная страница (корень проекта index.html)
const indexSpec = {
  title: "О дивный новый мир — Олдос Хаксли",
  description: "Многостраничное издание-путеводитель по роману Олдоса Хаксли «О дивный новый мир» (1932): 18 глав, послесловие, словарь героев и понятий, три темы оформления и закладки.",
  pageId: "index",
  pageKind: "index",
  pageHref: "index.html",
  crumb: "",
  navActive: "index",
  showBookmark: false,
  mainHtml: buildIndexMain()
};

fs.writeFileSync(
  path.join(ROOT, "index.html"),
  buildDocument({ ...indexSpec, isRootEntry: true }),
  "utf8"
);
fallbackBundle["index.html"] = {
  title: indexSpec.title,
  pageId: indexSpec.pageId,
  pageKind: indexSpec.pageKind,
  pageHref: indexSpec.pageHref,
  crumb: indexSpec.crumb,
  navActive: indexSpec.navActive,
  showBookmark: indexSpec.showBookmark,
  mainHtml: indexSpec.mainHtml
};

// 2. Все 18 глав + послесловие в public/*.html
ALL_CHAPTERS.forEach((ch, idx) => {
  const spec = {
    title: `${ch.short}. ${ch.title} — О дивный новый мир — Олдос Хаксли`,
    description: ch.summary,
    pageId: ch.id,
    pageKind: "chapter",
    pageHref: ch.href,
    crumb: `${ch.short} · ${idx + 1}/${ALL_CHAPTERS.length}`,
    navActive: "",
    showBookmark: true,
    mainHtml: buildChapterMain(ch, idx)
  };
  fs.writeFileSync(path.join(PUBLIC_DIR, ch.href), buildDocument(spec), "utf8");
  fallbackBundle[ch.href] = {
    title: spec.title,
    pageId: spec.pageId,
    pageKind: spec.pageKind,
    pageHref: spec.pageHref,
    crumb: spec.crumb,
    navActive: spec.navActive,
    showBookmark: spec.showBookmark,
    mainHtml: spec.mainHtml
  };
});

// 3. Словарь героев, каст, мест и понятий
const glossarySpec = {
  title: "Герои и понятия — О дивный новый мир — Олдос Хаксли",
  description: "Справочник персонажей, пяти каст, мест действия и терминов романа Олдоса Хаксли «О дивный новый мир» с поиском и переходами к главам.",
  pageId: "personazhi",
  pageKind: "reference",
  pageHref: "personazhi.html",
  crumb: "Герои и понятия",
  navActive: "personazhi",
  showBookmark: false,
  mainHtml: buildGlossaryMain()
};
fs.writeFileSync(path.join(PUBLIC_DIR, "personazhi.html"), buildDocument(glossarySpec), "utf8");
fallbackBundle["personazhi.html"] = {
  title: glossarySpec.title,
  pageId: glossarySpec.pageId,
  pageKind: glossarySpec.pageKind,
  pageHref: glossarySpec.pageHref,
  crumb: glossarySpec.crumb,
  navActive: glossarySpec.navActive,
  showBookmark: glossarySpec.showBookmark,
  mainHtml: glossarySpec.mainHtml
};

// 4. О романе
const aboutSpec = {
  title: "О романе — О дивный новый мир — Олдос Хаксли",
  description: "Биография Олдоса Хаксли, история создания романа «О дивный новый мир», хронология эры Форда и сравнение с «Мы» и «1984».",
  pageId: "o-knige",
  pageKind: "reference",
  pageHref: "o-knige.html",
  crumb: "О романе",
  navActive: "o-knige",
  showBookmark: false,
  mainHtml: buildAboutMain()
};
fs.writeFileSync(path.join(PUBLIC_DIR, "o-knige.html"), buildDocument(aboutSpec), "utf8");
fallbackBundle["o-knige.html"] = {
  title: aboutSpec.title,
  pageId: aboutSpec.pageId,
  pageKind: aboutSpec.pageKind,
  pageHref: aboutSpec.pageHref,
  crumb: aboutSpec.crumb,
  navActive: aboutSpec.navActive,
  showBookmark: aboutSpec.showBookmark,
  mainHtml: aboutSpec.mainHtml
};

// 5. Запись синхронизированного резервного каталога для изолированного single-file предпросмотра
const srcOut = path.join(ROOT, "src", "generated-pages.ts");
const banner = `// Автоматически сгенерировано из scripts/build-edition.mjs\nexport interface PagePayload {\n  title: string;\n  pageId: string;\n  pageKind: string;\n  pageHref: string;\n  crumb: string;\n  navActive: string;\n  showBookmark: boolean;\n  mainHtml: string;\n}\n\nexport const PAGES: Record<string, PagePayload> = ${JSON.stringify(fallbackBundle)};\n`;
fs.writeFileSync(srcOut, banner, "utf8");
fs.copyFileSync(path.join(PUBLIC_DIR, "assets", "reader.css"), path.join(ROOT, "src", "index.css"));
fs.copyFileSync(path.join(PUBLIC_DIR, "assets", "reader.js"), path.join(ROOT, "src", "reader-core.js"));

console.log(`Собрано страниц: ${Object.keys(fallbackBundle).length} (index.html + ${Object.keys(fallbackBundle).length - 1} файлов в public/)`);
