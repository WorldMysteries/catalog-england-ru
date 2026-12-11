import fs from 'node:fs';
import path from 'node:path';
import { CHAPTERS_PART_1 } from './chapters-part1.mjs';
import { CHAPTERS_PART_2 } from './chapters-part2.mjs';
import { CHAPTERS_PART_3 } from './chapters-part3.mjs';
import { AFTERWORD, EPILOGUE, GLOSSARY_GROUPS, TIMELINE_ITEMS } from './chapters-extra.mjs';
import { COVER_SVG, VIGNETTES } from './svg-art.mjs';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const SRC_DIR = path.join(ROOT, 'src');

fs.mkdirSync(PUBLIC_DIR, { recursive: true });
fs.mkdirSync(SRC_DIR, { recursive: true });

function estimateMinutes(ch) {
  const texts = ch.sections
    ? ch.sections.flatMap((s) => s.paragraphs)
    : ch.blocks.filter((b) => b !== '***');
  const plain = texts
    .join(' ')
    .replace(/\{\{note:[^|]+\|([^|]+)\|[^|]+\|[^}]*\}\}/g, '$1')
    .trim();
  const words = plain.split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.round(words / 155));
}

const READING_PAGES = [
  ...CHAPTERS_PART_1,
  ...CHAPTERS_PART_2,
  ...CHAPTERS_PART_3,
  EPILOGUE,
  AFTERWORD
].map((ch) => {
  const mins = estimateMinutes(ch);
  return { ...ch, minuteCount: mins, minutes: `${mins} мин` };
});

const TOTAL_MINUTES = READING_PAGES.reduce((sum, ch) => sum + ch.minuteCount, 0);

function pluralMinutes(n) {
  const mod100 = n % 100;
  const mod10 = n % 10;
  if (mod100 >= 11 && mod100 <= 14) return `${n} минут`;
  if (mod10 === 1) return `${n} минута`;
  if (mod10 >= 2 && mod10 <= 4) return `${n} минуты`;
  return `${n} минут`;
}

const TOC_GROUPS = [
  { id: 'london', title: 'Часть первая · Ричмонд, 1895 год — спор и отбытие' },
  { id: 'eloi', title: 'Часть вторая · 802 701 год — верхний мир и Уина' },
  { id: 'underground', title: 'Часть третья · Подземелье, музей и ночь новолуния' },
  { id: 'end', title: 'Часть четвёртая · Край времён и возвращение' },
  { id: 'after', title: 'Послесловие' }
];

const PREFS_INLINE_SCRIPT = `<script>(function(){try{var r=localStorage.getItem('tm1895_prefs_v1');if(!r)return;var p=JSON.parse(r),d=document.documentElement;if(p.theme&&p.theme!=='paper')d.setAttribute('data-theme',p.theme);if(p.font&&p.font!=='serif')d.setAttribute('data-font',p.font);if(p.leading&&p.leading!=='normal')d.setAttribute('data-leading',p.leading);if(p.measure&&p.measure!=='normal')d.setAttribute('data-measure',p.measure);if(p.scale)d.style.setProperty('--reading-scale',(Math.min(135,Math.max(85,Number(p.scale)))/100).toFixed(2));}catch(e){}})();</script>`;

const FONTS_LINK = `<link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Inter:wght@400;500;600&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;1,7..72,400&display=swap" rel="stylesheet">`;

const ICON_BRAND = `<svg class="brand-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <circle cx="12" cy="12" r="9.5" stroke="currentColor" stroke-width="1.5"/>
  <circle cx="12" cy="12" r="1.6" fill="currentColor"/>
  <path d="M12 6.2V12L16.1 14.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;

const ICON_BOOKMARK = `<svg class="icon-bookmark" viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <path d="M6.5 4.2h11a1 1 0 0 1 1 1v15.1l-6.5-4.1-6.5 4.1V5.2a1 1 0 0 1 1-1Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
</svg>`;

const ICON_BOOKMARKS_LIST = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <path d="M5 6.5h14M5 12h14M5 17.5h9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
</svg>`;

const ICON_MENU = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <path d="M4.5 7h15M4.5 12h15M4.5 17h15" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
</svg>`;

const ICON_UP = `<svg viewBox="0 0 24 24" fill="none" width="18" height="18" aria-hidden="true">
  <path d="M12 18V6M6.5 11.5 12 6l5.5 5.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderInlineNotes(text) {
  const tokenRe = /\{\{note:([^|]+)\|([^|]+)\|([^|]+)\|([^}]*)\}\}/g;
  let out = '';
  let lastIndex = 0;
  let match;
  while ((match = tokenRe.exec(text)) !== null) {
    out += esc(text.slice(lastIndex, match.index));
    const [, term, display, explanation, ref] = match;
    out += `<button type="button" class="note-ref" aria-expanded="false" data-note-term="${esc(term)}" data-note-text="${esc(explanation)}"${ref ? ` data-note-ref="${esc(ref)}"` : ''}>${esc(display)}</button>`;
    lastIndex = match.index + match[0].length;
  }
  out += esc(text.slice(lastIndex));
  return out;
}

function renderChromeBody({
  file,
  kind,
  pageTitle,
  crumb,
  navActive,
  mainHtml,
  showQuickBookmark
}) {
  const navItems = [
    { href: 'index.html', label: 'Оглавление', key: 'index' },
    { href: 'geroi-i-mesta.html', label: 'Герои и места', key: 'glossary' },
    { href: 'hronologiya.html', label: 'Шкала времени', key: 'timeline' },
    { href: 'o-knige.html', label: 'О книге', key: 'about' }
  ];

  const desktopNav = navItems
    .map(
      (item) =>
        `<a href="${item.href}"${navActive === item.key ? ' aria-current="page"' : ''}>${item.label}</a>`
    )
    .join('');

  const drawerNav = navItems
    .map(
      (item) =>
        `<li><a href="${item.href}"${navActive === item.key ? ' aria-current="page"' : ''}>${item.label}</a></li>`
    )
    .join('');

  const drawerChapters = READING_PAGES.map(
    (ch) =>
      `<li><a href="${ch.file}"${file === ch.file ? ' aria-current="page"' : ''}>${esc(ch.shortTitle)}</a></li>`
  ).join('');

  return `<a class="skip-link" href="#content">Перейти к тексту</a>
  <div class="progress-track" id="progress-track" role="progressbar" aria-label="Прогресс чтения" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
    <div class="progress-fill" id="progress-fill"></div>
  </div>

  <header class="site-header">
    <div class="header-inner">
      <div class="brand-group">
        <a class="brand-link" href="index.html">
          ${ICON_BRAND}
          <span>Машина времени</span>
        </a>
        ${crumb ? `<span class="header-crumb"><span>${esc(crumb)}</span></span>` : ''}
      </div>

      <nav class="header-nav" aria-label="Основная навигация">
        ${desktopNav}
      </nav>

      <div class="header-tools">
        ${
          showQuickBookmark
            ? `<button type="button" class="tool-btn" id="btn-bookmark-quick" aria-pressed="false" aria-label="Поставить закладку" title="Поставить закладку здесь (B)">${ICON_BOOKMARK}</button>`
            : ''
        }
        <button type="button" class="tool-btn" id="btn-bookmarks" aria-expanded="false" aria-controls="popover-bookmarks" aria-label="Сохранённые закладки" title="Закладки">
          ${ICON_BOOKMARKS_LIST}
          <span class="bookmark-count" id="bookmark-count" hidden>0</span>
        </button>
        <button type="button" class="tool-btn" id="btn-settings" aria-expanded="false" aria-controls="popover-settings" aria-label="Настройки чтения" title="Вид текста и тема (T)">
          <span class="tool-aa">Аа</span>
        </button>
        <button type="button" class="tool-btn menu-btn" id="btn-menu" aria-expanded="false" aria-controls="mobile-drawer" aria-label="Открыть меню и оглавление">
          ${ICON_MENU}
        </button>
      </div>
    </div>
  </header>

  <section class="popover" id="popover-settings" role="dialog" aria-label="Настройки чтения" hidden>
    <div class="popover-head">
      <h2 class="popover-title">Оформление текста</h2>
      <button type="button" class="popover-close" data-close-popover aria-label="Закрыть настройки">×</button>
    </div>

    <div class="setting-group">
      <div class="setting-label"><span>Тема страницы</span></div>
      <div class="seg-row" role="group" aria-label="Выбор темы">
        <button type="button" class="seg-btn" data-set-theme="paper" aria-pressed="true"><span class="theme-dot theme-dot--paper"></span>Бумага</button>
        <button type="button" class="seg-btn" data-set-theme="sepia" aria-pressed="false"><span class="theme-dot theme-dot--sepia"></span>Сепия</button>
        <button type="button" class="seg-btn" data-set-theme="night" aria-pressed="false"><span class="theme-dot theme-dot--night"></span>Ночь</button>
      </div>
    </div>

    <div class="setting-group">
      <div class="setting-label"><span>Размер шрифта</span></div>
      <div class="scale-row">
        <button type="button" class="seg-btn" data-scale-step="-1" aria-label="Уменьшить шрифт">А−</button>
        <span class="scale-value" id="scale-value">100%</span>
        <button type="button" class="seg-btn" data-scale-step="1" aria-label="Увеличить шрифт">А+</button>
      </div>
    </div>

    <div class="setting-group">
      <div class="setting-label"><span>Шрифт</span></div>
      <div class="seg-row seg-row--two" role="group" aria-label="Выбор шрифта">
        <button type="button" class="seg-btn" data-set-font="serif" aria-pressed="true">Книжный</button>
        <button type="button" class="seg-btn" data-set-font="sans" aria-pressed="false">Гладкий</button>
      </div>
    </div>

    <div class="setting-group">
      <div class="setting-label"><span>Межстрочный интервал</span></div>
      <div class="seg-row" role="group" aria-label="Межстрочный интервал">
        <button type="button" class="seg-btn" data-set-leading="compact" aria-pressed="false">Плотный</button>
        <button type="button" class="seg-btn" data-set-leading="normal" aria-pressed="true">Обычный</button>
        <button type="button" class="seg-btn" data-set-leading="airy" aria-pressed="false">Широкий</button>
      </div>
    </div>

    <div class="setting-group">
      <div class="setting-label"><span>Ширина строки</span></div>
      <div class="seg-row" role="group" aria-label="Ширина колонки">
        <button type="button" class="seg-btn" data-set-measure="narrow" aria-pressed="false">Узкая</button>
        <button type="button" class="seg-btn" data-set-measure="normal" aria-pressed="true">Книжная</button>
        <button type="button" class="seg-btn" data-set-measure="wide" aria-pressed="false">Широкая</button>
      </div>
    </div>

    <div class="setting-footer">
      <button type="button" class="link-btn" id="btn-reset-prefs">Сбросить по умолчанию</button>
    </div>
  </section>

  <section class="popover" id="popover-bookmarks" role="dialog" aria-label="Закладки" hidden>
    <div class="popover-head">
      <h2 class="popover-title">Закладки</h2>
      <button type="button" class="popover-close" data-close-popover aria-label="Закрыть закладки">×</button>
    </div>
    ${
      kind === 'chapter'
        ? `<div class="bookmarks-actions"><button type="button" class="btn btn-secondary btn-small" id="btn-bookmark-add-here" style="width:100%">Сохранить текущее место</button></div>`
        : ''
    }
    <ul class="bookmarks-list" id="bookmarks-list"></ul>
    <p class="bookmarks-empty" id="bookmarks-empty">Закладок пока нет. Откройте любую главу и нажмите на значок флажка — место чтения сохранится в памяти вашего браузера.</p>
    <div class="setting-footer">
      <button type="button" class="link-btn link-btn--danger" id="btn-clear-bookmarks">Очистить список</button>
    </div>
  </section>

  <div class="drawer-backdrop" id="drawer-backdrop" hidden></div>
  <aside class="mobile-drawer" id="mobile-drawer" role="dialog" aria-label="Навигация по книге" hidden>
    <div class="popover-head">
      <h2 class="popover-title">Разделы книги</h2>
      <button type="button" class="popover-close" id="btn-drawer-close" aria-label="Закрыть меню">×</button>
    </div>
    <ul class="drawer-links">
      ${drawerNav}
    </ul>
    <p class="drawer-subhead">Главы</p>
    <ol class="drawer-chapters">
      ${drawerChapters}
    </ol>
  </aside>

  <main class="page-main" id="content" tabindex="-1">
    ${mainHtml}
  </main>

  <div class="note-popover" id="note-popover" role="dialog" aria-labelledby="note-popover-term" hidden>
    <div class="note-popover-head">
      <h3 class="note-popover-term" id="note-popover-term"></h3>
      <button type="button" class="popover-close" id="btn-note-close" aria-label="Закрыть примечание">×</button>
    </div>
    <p class="note-popover-body" id="note-popover-body"></p>
    <a class="note-popover-link" id="note-popover-link" href="geroi-i-mesta.html" hidden>Подробнее в словаре →</a>
  </div>

  <footer class="site-footer">
    <div class="footer-inner">
      <p><strong>«Машина времени»</strong> (<em>The Time Machine</em>) — Герберт Джордж Уэллс, 1895. Многостраничное издание романа: двенадцать глав, эпилог и послесловие о замысле и научном контексте книги.</p>
      <p>Оригинальное произведение находится в общественном достоянии; издание содержит современную литературную редакцию на русском языке с примечаниями, словарём и хронологией. Тема оформления, шрифт, прогресс чтения и закладки сохраняются локально в вашем браузере.</p>
      <nav class="footer-links" aria-label="Ссылки в подвале">
        <a href="index.html">Оглавление</a>
        <a href="glava-01-vvedenie.html">Начало чтения</a>
        <a href="geroi-i-mesta.html">Герои и места</a>
        <a href="hronologiya.html">Шкала времени</a>
        <a href="posleslovie.html">Послесловие</a>
        <a href="o-knige.html">О книге</a>
      </nav>
    </div>
  </footer>

  <button type="button" class="to-top" id="btn-to-top" aria-label="Вернуться к началу страницы" title="Наверх">
    ${ICON_UP}
  </button>
  <div class="toast" id="reader-toast" role="status" aria-live="polite"></div>`;
}

function buildDocument({ title, description, file, kind, pageTitle, prev, next, bodyHtml, isRootEntry }) {
  const styleTag = isRootEntry
    ? `<link rel="stylesheet" href="./src/styles.css">`
    : `<link rel="stylesheet" href="styles.css">`;
  const scriptTag = isRootEntry
    ? `<script type="module" src="./src/reader-boot.js"></script>`
    : `<script src="reader.js" defer></script>`;

  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  ${PREFS_INLINE_SCRIPT}
  ${FONTS_LINK}
  ${styleTag}
</head>
<body data-page-id="${esc(file)}" data-page-kind="${esc(kind)}" data-page-title="${esc(pageTitle)}"${prev ? ` data-prev="${esc(prev)}"` : ''}${next ? ` data-next="${esc(next)}"` : ''}>
  ${bodyHtml}
  ${scriptTag}
</body>
</html>
`;
}

function buildIndexMain() {
  const groupsHtml = TOC_GROUPS.map((group) => {
    const items = READING_PAGES.filter((ch) => ch.group === group.id);
    const listItems = items
      .map(
        (ch) => `<li class="toc-item">
          <a class="toc-link" href="${ch.file}" data-toc-page="${ch.file}">
            <span class="toc-num" aria-hidden="true">${esc(ch.num)}</span>
            <span class="toc-body">
              <span class="toc-chapter-name">${esc(ch.kicker)}. ${esc(ch.title)}</span>
              <span class="toc-chapter-desc">${esc(ch.tocDesc)}</span>
            </span>
            <span class="toc-tag-col">
              <span class="toc-era">${esc(ch.era)}</span>
              <span aria-hidden="true">·</span>
              <span class="toc-time">${esc(ch.minutes)}</span>
              <span class="toc-status" hidden></span>
            </span>
          </a>
        </li>`
      )
      .join('\n');

    return `<section class="toc-group" aria-labelledby="group-${group.id}">
      <h3 class="toc-group-title" id="group-${group.id}">${esc(group.title)}</h3>
      <ol class="toc-list">
        ${listItems}
      </ol>
    </section>`;
  }).join('\n');

  return `<section class="cover-hero">
    <div>
      <p class="cover-author">Герберт Джордж Уэллс · 1895</p>
      <h1 class="cover-title">Машина времени</h1>
      <p class="cover-subtitle">Многостраничное книжное издание знаменитого романа: двенадцать глав, эпилог и послесловие — от уютного камина в викторианском Ричмонде до 802&nbsp;701 года и багрового затмения на краю времён.</p>
      <blockquote class="cover-epigraph">
        <p>«Нет решительно никакой разницы между Временем и любым из трёх измерений Пространства, кроме того, что наше сознание движется вдоль него».</p>
      </blockquote>
      <div class="cover-actions">
        <a class="btn btn-primary" href="glava-01-vvedenie.html">Начать чтение →</a>
        <a class="btn btn-secondary" href="#toc">К оглавлению</a>
      </div>
      <div class="cover-meta">
        <span>12 глав, эпилог и послесловие</span>
        <span>·</span>
        <span>~${pluralMinutes(TOTAL_MINUTES)} чтения</span>
        <span>·</span>
        <span>примечания, закладки и 3 темы</span>
      </div>
    </div>
    <figure class="cover-figure">
      <div class="cover-plate">${COVER_SVG}</div>
      <figcaption class="cover-caption">Белый Сфинкс долины Темзы и солнечная дуга эпох</figcaption>
    </figure>
  </section>

  <section class="resume-bar" id="resume-bar" aria-label="Продолжение чтения" hidden>
    <div class="resume-info">
      <span class="resume-eyebrow">Вы остановились здесь</span>
      <span class="resume-title" id="resume-title"></span>
      <span class="resume-pct" id="resume-pct"></span>
    </div>
    <div class="resume-actions">
      <a class="btn btn-primary btn-small" id="resume-link" href="glava-01-vvedenie.html">Продолжить →</a>
    </div>
  </section>

  <section class="toc-section" id="toc" aria-labelledby="toc-heading">
    <div class="toc-topbar">
      <h2 class="toc-heading" id="toc-heading">Оглавление</h2>
      <div class="toc-stats">
        <span id="toc-stats-text">${READING_PAGES.length} страниц чтения</span>
        <button type="button" class="link-btn" id="btn-reset-progress" hidden>Сбросить прогресс</button>
      </div>
    </div>

    ${groupsHtml}

    <div class="toc-companions" aria-label="Справочные разделы">
      <a class="companion-card" href="geroi-i-mesta.html">
        <span class="companion-kicker">Справочник</span>
        <span class="companion-title">Герои и места</span>
        <span class="companion-desc">Гости ричмондских четвергов, элои, морлоки, Белый Сфинкс, Дворец зелёного фарфора и научные понятия с поиском.</span>
      </a>
      <a class="companion-card" href="hronologiya.html">
        <span class="companion-kicker">Путеводитель</span>
        <span class="companion-title">Шкала времени</span>
        <span class="companion-desc">Последовательная карта путешествия — от 1895 года через восемь дней 802&nbsp;701 года к +30 миллионам лет.</span>
      </a>
      <a class="companion-card" href="o-knige.html">
        <span class="companion-kicker">Справка</span>
        <span class="companion-title">О книге</span>
        <span class="companion-desc">История создания, редакции 1895 года, биография автора, советы по чтению и быстрые клавиши.</span>
      </a>
    </div>

    <p class="toc-footnote">Деление на двенадцать глав и эпилог соответствует первому лондонскому книжному изданию William Heinemann (май 1895 года). Слова, подчёркнутые тонким пунктиром внутри текста, открывают короткие пояснения без ухода со страницы.</p>
  </section>`;
}

function buildChapterMain(ch, index) {
  const prev = index > 0 ? READING_PAGES[index - 1] : null;
  const next = index < READING_PAGES.length - 1 ? READING_PAGES[index + 1] : null;
  const isAfterword = Boolean(ch.sections);
  let pCounter = 0;

  let bodyInner;
  if (isAfterword) {
    bodyInner = ch.sections
      .map((sec) => {
        const paras = sec.paragraphs
          .map((p) => {
            pCounter += 1;
            return `<p id="p-${pCounter}">${renderInlineNotes(p)}</p>`;
          })
          .join('\n');
        return `<h2>${esc(sec.heading)}</h2>\n${paras}`;
      })
      .join('\n');
  } else {
    bodyInner = ch.blocks
      .map((block) => {
        if (block === '***') {
          return `<hr class="scene-break" aria-hidden="true">`;
        }
        pCounter += 1;
        return `<p id="p-${pCounter}">${renderInlineNotes(block)}</p>`;
      })
      .join('\n');
  }

  const castChips = ch.cast
    .map(
      (item) =>
        `<a class="cast-chip" href="geroi-i-mesta.html#${esc(item.id)}">${esc(item.label)}</a>`
    )
    .join('');

  const pagerHtml = `<nav class="pager" aria-label="Переход между главами">
    ${
      prev
        ? `<a class="pager-link pager-link--prev" href="${prev.file}">
            <span class="pager-dir">← Предыдущая</span>
            <span class="pager-name">${esc(prev.kicker)}. ${esc(prev.title)}</span>
          </a>`
        : `<span class="pager-placeholder" aria-hidden="true"></span>`
    }
    ${
      next
        ? `<a class="pager-link pager-link--next" href="${next.file}">
            <span class="pager-dir">Следующая →</span>
            <span class="pager-name">${esc(next.kicker)}. ${esc(next.title)}</span>
          </a>`
        : `<a class="pager-link pager-link--next" href="index.html#toc">
            <span class="pager-dir">К началу →</span>
            <span class="pager-name">Вернуться к оглавлению</span>
          </a>`
    }
  </nav>
  <p class="pager-index-wrap"><a href="index.html#toc">Все главы и разделы</a></p>`;

  return `<article class="reading-shell">
    <header class="chapter-header">
      <div class="chapter-vignette">${VIGNETTES[ch.vignette] || ''}</div>
      <p class="chapter-kicker">${esc(ch.kicker)}</p>
      <h1 class="chapter-title">${esc(ch.title)}</h1>
      <p class="chapter-lead">${esc(ch.lead)}</p>
      <div class="chapter-meta-line">
        <span>${esc(ch.era)}</span>
        <span class="meta-sep" aria-hidden="true">·</span>
        <span>${esc(ch.minutes)} чтения</span>
        <span class="meta-sep" aria-hidden="true">·</span>
        <span>Страница ${index + 1} из ${READING_PAGES.length}</span>
      </div>
    </header>

    <div class="chapter-prose${isAfterword ? '' : ' chapter-prose--narrative'}">
      ${bodyInner}
    </div>

    <aside class="chapter-end" aria-label="Материалы к главе">
      <figure class="chapter-quote-box">
        <span class="chapter-quote-label">Строка главы</span>
        <blockquote class="chapter-quote-text">${esc(ch.quote)}</blockquote>
      </figure>

      <div class="chapter-cast">
        <span class="chapter-cast-label">Упомянуто в разделе</span>
        <div class="cast-chips">${castChips}</div>
      </div>

      <div class="chapter-end-actions">
        <button type="button" class="btn btn-secondary btn-small chapter-read-btn" id="btn-mark-read" aria-pressed="false">Отметить как прочитанную</button>
        <button type="button" class="btn btn-secondary btn-small" id="btn-chapter-bookmark">Сохранить закладку</button>
      </div>

      ${pagerHtml}
    </aside>
  </article>`;
}

function buildGlossaryMain() {
  const groupsHtml = GLOSSARY_GROUPS.map((group) => {
    const entriesHtml = group.entries
      .map((entry) => {
        const refs = entry.refs
          .map((r) => `<a href="${r.file}">${esc(r.label)}</a>`)
          .join('');
        return `<li class="glossary-entry" id="${esc(entry.id)}">
          <div class="glossary-head">
            <h3 class="glossary-term">${esc(entry.term)}</h3>
            <span class="glossary-role">${esc(entry.role)}</span>
          </div>
          <p class="glossary-desc">${esc(entry.desc)}</p>
          <div class="glossary-refs"><span>См. в тексте:</span>${refs}</div>
        </li>`;
      })
      .join('\n');

    return `<section class="glossary-group" data-group-cat="${esc(group.cat)}" aria-labelledby="cat-${esc(group.cat)}">
      <h2 class="glossary-group-title" id="cat-${esc(group.cat)}">${esc(group.title)}</h2>
      <ul class="glossary-list">
        ${entriesHtml}
      </ul>
    </section>`;
  }).join('\n');

  return `<div class="ref-shell">
    <header class="ref-header">
      <p class="ref-kicker">Справочник издания</p>
      <h1 class="ref-title">Герои, миры и понятия</h1>
      <p class="ref-lead">Все действующие лица ричмондских вечеров, обитатели далёкого будущего, ключевые места и научные идеи, на которых держится роман.</p>
    </header>

    <div class="filter-bar">
      <label class="sr-only" for="glossary-search">Поиск по словарю</label>
      <input type="search" class="search-input" id="glossary-search" placeholder="Найти героя, место или понятие…" autocomplete="off">
      <div class="filter-tabs" role="group" aria-label="Раздел словаря">
        <button type="button" class="filter-tab" data-filter-cat="all" aria-pressed="true">Все статьи</button>
        <button type="button" class="filter-tab" data-filter-cat="london" aria-pressed="false">Лондон 1895</button>
        <button type="button" class="filter-tab" data-filter-cat="future" aria-pressed="false">Обитатели будущего</button>
        <button type="button" class="filter-tab" data-filter-cat="places" aria-pressed="false">Места и предметы</button>
        <button type="button" class="filter-tab" data-filter-cat="science" aria-pressed="false">Наука и идеи</button>
      </div>
    </div>

    ${groupsHtml}

    <p class="empty-state" id="glossary-empty" hidden>По вашему запросу ничего не найдено. Попробуйте изменить слово или выбрать «Все статьи».</p>

    <p class="pager-index-wrap" style="margin-top:2.4rem"><a href="index.html">← Вернуться к оглавлению</a></p>
  </div>`;
}

function buildTimelineMain() {
  const itemsHtml = TIMELINE_ITEMS.map(
    (item) => `<li class="timeline-item${item.major ? ' timeline-item--major' : ''}" data-era="${esc(item.era)}">
      <span class="timeline-dot" aria-hidden="true"></span>
      <span class="timeline-date">${esc(item.date)}</span>
      <h2 class="timeline-title">${esc(item.title)}</h2>
      <p class="timeline-desc">${esc(item.desc)}</p>
      <a class="timeline-link" href="${item.file}">${esc(item.linkLabel)}</a>
    </li>`
  ).join('\n');

  return `<div class="ref-shell">
    <header class="ref-header">
      <p class="ref-kicker">Хронология путешествия</p>
      <h1 class="ref-title">Шкала времени</h1>
      <p class="ref-lead">Внутренняя последовательность событий романа: десять часов четверга 1895 года вмещают восемь суток в 802&nbsp;701 году и рывок к тридцатому миллиону лет.</p>
    </header>

    <div class="filter-bar">
      <div class="filter-tabs" role="group" aria-label="Фильтр по эпохе">
        <button type="button" class="filter-tab" data-filter-era="all" aria-pressed="true">Вся шкала</button>
        <button type="button" class="filter-tab" data-filter-era="london" aria-pressed="false">XIX век · Ричмонд</button>
        <button type="button" class="filter-tab" data-filter-era="future" aria-pressed="false">802 701 год</button>
        <button type="button" class="filter-tab" data-filter-era="far" aria-pressed="false">Миллионы лет спустя</button>
      </div>
    </div>

    <ol class="timeline-list">
      ${itemsHtml}
    </ol>

    <p class="pager-index-wrap" style="margin-top:2.4rem"><a href="index.html">← Вернуться к оглавлению</a></p>
  </div>`;
}

function buildAboutMain() {
  return `<div class="ref-shell">
    <header class="ref-header">
      <p class="ref-kicker">Справка</p>
      <h1 class="ref-title">О книге и об издании</h1>
      <p class="ref-lead">Ключевые сведения об авторе, первом лондонском издании 1895 года и возможностях удобного чтения на страницах этой книги.</p>
    </header>

    <div class="chapter-prose">
      <table class="facts-table" aria-label="Паспорт произведения">
        <tbody>
          <tr><th>Название</th><td>«Машина времени» (<em>The Time Machine: An Invention</em>)</td></tr>
          <tr><th>Автор</th><td>Герберт Джордж Уэллс (1866–1946)</td></tr>
          <tr><th>Первая публикация</th><td>Январь — май 1895 года (<em>The New Review</em>); отдельная книга — май 1895 (William Heinemann, Лондон)</td></tr>
          <tr><th>Состав издания</th><td>12 глав, эпилог, послесловие, словарь героев и понятий, шкала времени</td></tr>
          <tr><th>Правовой статус</th><td>Оригинал 1895 года находится в общественном достоянии</td></tr>
        </tbody>
      </table>

      <h2>Автор</h2>
      <p>Герберт Джордж Уэллс родился в 1866 году в Бромли, под Лондоном, в семье мелкого лавочника и бывшей горничной. Получив стипендию в Педагогической школе наук в Южном Кенсингтоне, он изучал биологию у Томаса Генри Хаксли — ближайшего последователя Чарльза Дарвина. Сочетание строгой естественнонаучной школы и яркого литературного дара позволило Уэллсу в двадцать восемь лет выпустить «Машину времени», за которой вскоре последовали «Остров доктора Моро» (1896), «Человек-невидимка» (1897) и «Война миров» (1898).</p>

      <h2>Удобство чтения</h2>
      <p>Каждая глава расположена на отдельной странице, поэтому переходы остаются мгновенными и не перегружают внимание. Нажатие на кнопку <strong>«Аа»</strong> в верхней панели позволяет выбрать одну из трёх тем оформления (<em>Бумага</em>, <em>Сепия</em>, <em>Ночь</em>), изменить размер шрифта, переключиться между книжной и гладкой гарнитурой, отрегулировать межстрочный интервал и ширину колонки.</p>
      <p>Во время чтения тонкая полоска у верхнего края окна показывает долю прочитанного, а на главной странице появляется строка возврата ровно к тому абзацу, на котором вы остановились. Любой фрагмент можно отметить закладкой. Слова, подчёркнутые тонким пунктиром, открывают короткую пояснительную карточку прямо поверх текста.</p>

      <h3>Быстрые клавиши</h3>
      <div class="keys-grid">
        <div class="key-card"><kbd>←</kbd><span>Предыдущая глава</span></div>
        <div class="key-card"><kbd>→</kbd><span>Следующая глава</span></div>
        <div class="key-card"><kbd>B</kbd><span>Поставить / снять закладку</span></div>
        <div class="key-card"><kbd>T</kbd><span>Сменить тему чтения</span></div>
        <div class="key-card"><kbd>Esc</kbd><span>Закрыть открытую панель</span></div>
      </div>

      <h2>О тексте этого издания</h2>
      <p>Английский оригинал 1895 года принадлежит общественному достоянию. Чтобы сохранить плавность и точность образов для современного читателя, страницы этого издания содержат новую литературную редакцию всех двенадцати глав и эпилога, выверенную по первому лондонскому изданию <em>William Heinemann</em>, а также справочное послесловие, словарь терминов и хронологическую шкалу.</p>
    </div>

    <div class="cover-actions" style="margin-top:2.2rem">
      <a class="btn btn-primary" href="glava-01-vvedenie.html">Начать чтение с главы I →</a>
      <a class="btn btn-secondary" href="posleslovie.html">Читать послесловие</a>
    </div>
  </div>`;
}

// Собираем все страницы
const allPages = [];

// 1. Главная страница (оглавление)
{
  const bodyHtml = renderChromeBody({
    file: 'index.html',
    kind: 'index',
    pageTitle: 'Оглавление',
    crumb: '',
    navActive: 'index',
    mainHtml: buildIndexMain(),
    showQuickBookmark: false
  });
  allPages.push({
    file: 'index.html',
    title: 'Машина времени — Герберт Уэллс',
    description:
      '«Машина времени» Герберта Уэллса (1895): двенадцать глав, эпилог, послесловие, словарь героев и понятий, шкала времени, закладки и три темы для удобного чтения.',
    kind: 'index',
    pageTitle: 'Оглавление',
    prev: '',
    next: READING_PAGES[0].file,
    bodyHtml
  });
}

// 2. 12 глав, эпилог и послесловие
READING_PAGES.forEach((ch, idx) => {
  const prev = idx > 0 ? READING_PAGES[idx - 1].file : 'index.html';
  const next = idx < READING_PAGES.length - 1 ? READING_PAGES[idx + 1].file : '';
  const bodyHtml = renderChromeBody({
    file: ch.file,
    kind: 'chapter',
    pageTitle: `${ch.kicker}. ${ch.title}`,
    crumb: ch.shortTitle,
    navActive: '',
    mainHtml: buildChapterMain(ch, idx),
    showQuickBookmark: true
  });
  allPages.push({
    file: ch.file,
    title: `${ch.kicker}. ${ch.title} — Машина времени — Герберт Уэллс`,
    description: ch.lead,
    kind: 'chapter',
    pageTitle: `${ch.kicker}. ${ch.title}`,
    prev,
    next,
    bodyHtml
  });
});

// 3. Герои, миры и понятия
{
  const bodyHtml = renderChromeBody({
    file: 'geroi-i-mesta.html',
    kind: 'reference',
    pageTitle: 'Герои, миры и понятия',
    crumb: 'Герои и места',
    navActive: 'glossary',
    mainHtml: buildGlossaryMain(),
    showQuickBookmark: false
  });
  allPages.push({
    file: 'geroi-i-mesta.html',
    title: 'Герои, миры и понятия — Машина времени — Герберт Уэллс',
    description:
      'Справочник персонажей, существ будущего, ключевых мест и научных понятий романа «Машина времени».',
    kind: 'reference',
    pageTitle: 'Герои, миры и понятия',
    prev: '',
    next: '',
    bodyHtml
  });
}

// 4. Шкала времени
{
  const bodyHtml = renderChromeBody({
    file: 'hronologiya.html',
    kind: 'reference',
    pageTitle: 'Шкала времени',
    crumb: 'Шкала времени',
    navActive: 'timeline',
    mainHtml: buildTimelineMain(),
    showQuickBookmark: false
  });
  allPages.push({
    file: 'hronologiya.html',
    title: 'Шкала времени — Машина времени — Герберт Уэллс',
    description:
      'Хронология путешествия в романе «Машина времени»: от 1895 года через 802 701 год к тридцатому миллиону лет.',
    kind: 'reference',
    pageTitle: 'Шкала времени',
    prev: '',
    next: '',
    bodyHtml
  });
}

// 5. О книге
{
  const bodyHtml = renderChromeBody({
    file: 'o-knige.html',
    kind: 'reference',
    pageTitle: 'О книге',
    crumb: 'О книге',
    navActive: 'about',
    mainHtml: buildAboutMain(),
    showQuickBookmark: false
  });
  allPages.push({
    file: 'o-knige.html',
    title: 'О книге — Машина времени — Герберт Уэллс',
    description:
      'Сведения об авторе, первом издании 1895 года, возможностях чтения и быстрых клавишах.',
    kind: 'reference',
    pageTitle: 'О книге',
    prev: '',
    next: '',
    bodyHtml
  });
}

// Записываем root index.html и все остальные .html в public/
const fallbackMap = {};

for (const page of allPages) {
  fallbackMap[page.file] = {
    title: page.title,
    kind: page.kind,
    pageTitle: page.pageTitle,
    prev: page.prev,
    next: page.next,
    bodyHtml: page.bodyHtml
  };

  if (page.file === 'index.html') {
    const rootDoc = buildDocument({ ...page, isRootEntry: true });
    fs.writeFileSync(path.join(ROOT, 'index.html'), rootDoc, 'utf8');
  } else {
    const standaloneDoc = buildDocument({ ...page, isRootEntry: false });
    fs.writeFileSync(path.join(PUBLIC_DIR, page.file), standaloneDoc, 'utf8');
  }
}

// Синхронизируем стили и логику чтения для точки входа
fs.copyFileSync(path.join(PUBLIC_DIR, 'styles.css'), path.join(SRC_DIR, 'styles.css'));
fs.copyFileSync(path.join(PUBLIC_DIR, 'reader.js'), path.join(SRC_DIR, 'reader-core.js'));

// Генерируем модуль резервного перехода на случай изолированного однофайлового предпросмотра
const fallbackSource = `// Резервная карта страниц (задействуется только если окружение не отдаёт соседние .html-файлы)\nexport const FALLBACK_PAGES = ${JSON.stringify(fallbackMap)};\n`;
fs.writeFileSync(path.join(SRC_DIR, 'fallback-pages.js'), fallbackSource, 'utf8');

console.log(`Generated ${allPages.length} pages: index.html + ${allPages.length - 1} files in public/.`);
