import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { introChapters } from './data/intro.mjs';
import { part1aChapters } from './data/part1a.mjs';
import { part1bChapters } from './data/part1b.mjs';
import { part2aChapters } from './data/part2a.mjs';
import { part2bChapters } from './data/part2b.mjs';
import { part3aChapters } from './data/part3a.mjs';
import { part3bChapters } from './data/part3b.mjs';
import { glossaryGroups, timelineEvents } from './data/reference.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const SRC_DIR = path.join(ROOT, 'src');

fs.mkdirSync(path.join(PUBLIC_DIR, 'js'), { recursive: true });
fs.mkdirSync(path.join(PUBLIC_DIR, 'css'), { recursive: true });
fs.mkdirSync(path.join(SRC_DIR, 'images'), { recursive: true });

const chapters = [
  ...introChapters,
  ...part1aChapters,
  ...part1bChapters,
  ...part2aChapters,
  ...part2bChapters,
  ...part3aChapters,
  ...part3bChapters
];

const GROUPS = [
  {
    id: 'intro',
    title: 'Предисловие и письма',
    meta: '5 страниц · Роберт Уолтон и вступление автора',
    short: 'Предисловие и письма'
  },
  {
    id: 'part1',
    title: 'Часть I. Замысел и падение',
    meta: 'Главы I–VIII · Женева и Ингольштадт',
    short: 'Часть I'
  },
  {
    id: 'part2',
    title: 'Часть II. Голос отвергнутого',
    meta: 'Главы IX–XVI · Шамони и хижина Де Лейси',
    short: 'Часть II'
  },
  {
    id: 'part3',
    title: 'Часть III. Договор и лёд',
    meta: 'Главы XVII–XXIV · от Рейна до Арктики',
    short: 'Часть III'
  },
  {
    id: 'outro',
    title: 'Послесловие',
    meta: '1 страница · судьба текста и мифа',
    short: 'Послесловие'
  }
];

const GROUP_MAP = Object.fromEntries(GROUPS.map((g) => [g.id, g]));

const VOICE_SHORT = {
  author: 'Мэри Шелли',
  walton: 'Уолтон',
  victor: 'Виктор',
  creature: 'Существо',
  'walton-victor': 'Виктор и Уолтон',
  editor: 'редакция'
};

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatRich(str) {
  let out = esc(str);
  // {{fn:N}} -> interactive superscript footnote button
  out = out.replace(/\{\{fn:(\d+)\}\}/g, (_, n) =>
    `<button type="button" class="fn-ref" data-fn="${n}" aria-expanded="false" aria-label="Примечание ${n}">${n}</button>`
  );
  // **bold** and *italic*
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return out;
}

const FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='10' fill='%23244857'/%3E%3Ctext x='32' y='45' text-anchor='middle' font-family='Georgia,serif' font-size='38' fill='%23f7f4ee'%3E%D0%A4%3C/text%3E%3C/svg%3E";

const ANTI_FOUC_SCRIPT = `<script>(function(){try{var p=JSON.parse(localStorage.getItem('fr_prefs_v1')||'{}');var r=document.documentElement;if(p.theme)r.dataset.theme=p.theme;if(p.font)r.dataset.font=p.font;if(p.focus)r.dataset.focus='on';if(p.size)r.style.setProperty('--reader-size',p.size+'px');if(p.leading)r.style.setProperty('--reader-leading',String(p.leading));if(p.measure)r.style.setProperty('--reader-measure',String(p.measure));}catch(e){}})();</script>`;

const ICON_MENU = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="15" y2="17"/></svg>`;
const ICON_CLOSE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>`;
const ICON_BOOKMARK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h12v16l-6-4-6 4V4z"/></svg>`;
const ICON_CHECK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="5 13 10 18 19 7"/></svg>`;

function renderChrome(pageSlug, isChapter) {
  return `
  <a class="skip-link" href="#main-content">Перейти к тексту</a>
  <div class="progress-ribbon" aria-hidden="true"><div class="progress-ribbon__bar" id="progress-bar"></div></div>

  <header class="site-header" id="site-header">
    <div class="site-header__inner">
      <div class="header-left">
        <button type="button" class="icon-btn" id="drawer-btn" aria-expanded="false" aria-controls="toc-drawer" aria-label="Открыть оглавление" title="Оглавление (M)">
          ${ICON_MENU}
          <span class="icon-btn__label">Оглавление</span>
        </button>
        <a class="brand-link" href="index.html">Франкенштейн</a>
      </div>

      <div class="header-center" id="header-center" aria-live="polite"></div>

      <div class="header-right">
        <nav class="header-nav" aria-label="Разделы издания">
          <a href="personazhi.html"${pageSlug === 'personazhi.html' ? ' aria-current="page"' : ''}>Герои</a>
          <a href="khronologiya.html"${pageSlug === 'khronologiya.html' ? ' aria-current="page"' : ''}>Хронология</a>
          <a href="o-knige.html"${pageSlug === 'o-knige.html' ? ' aria-current="page"' : ''}>О романе</a>
          <a href="zakladki.html"${pageSlug === 'zakladki.html' ? ' aria-current="page"' : ''}>Закладки <span class="bookmark-count-badge" data-bookmark-count hidden>0</span></a>
        </nav>

        <button type="button" class="icon-btn" id="header-bookmark-btn"${isChapter ? '' : ' hidden'} aria-pressed="false" aria-label="Добавить страницу в закладки" title="Закладка (B)">
          ${ICON_BOOKMARK}
        </button>

        <div class="settings-anchor">
          <button type="button" class="icon-btn" id="settings-btn" aria-expanded="false" aria-controls="settings-panel" aria-label="Настройки чтения" title="Настройки чтения (T)">
            <span class="icon-btn__aa" aria-hidden="true">Aa</span>
          </button>

          <div class="settings-panel" id="settings-panel" role="dialog" aria-label="Настройки чтения" hidden>
            <div class="settings-panel__head">
              <span class="settings-panel__title">Вид страницы</span>
            </div>

            <div class="settings-group">
              <div class="settings-label"><span>Тема оформления</span></div>
              <div class="theme-grid">
                <button type="button" class="theme-swatch theme-swatch--paper" data-pref-theme="paper" aria-pressed="true">
                  <span class="theme-swatch__sample">Аа</span>
                  <span>Бумага</span>
                </button>
                <button type="button" class="theme-swatch theme-swatch--sepia" data-pref-theme="sepia" aria-pressed="false">
                  <span class="theme-swatch__sample">Аа</span>
                  <span>Сепия</span>
                </button>
                <button type="button" class="theme-swatch theme-swatch--night" data-pref-theme="night" aria-pressed="false">
                  <span class="theme-swatch__sample">Аа</span>
                  <span>Ночь</span>
                </button>
              </div>
            </div>

            <div class="settings-group">
              <div class="settings-label"><span>Размер шрифта</span></div>
              <div class="size-stepper">
                <button type="button" data-size-step="-1" aria-label="Уменьшить шрифт">−</button>
                <span data-size-value>19 пт</span>
                <button type="button" data-size-step="1" aria-label="Увеличить шрифт">+</button>
              </div>
            </div>

            <div class="settings-group">
              <div class="settings-label"><span>Гарнитура</span></div>
              <div class="seg-group">
                <button type="button" class="seg-btn" data-pref-font="serif" aria-pressed="true">Антиква</button>
                <button type="button" class="seg-btn" data-pref-font="classic" aria-pressed="false">Классика</button>
                <button type="button" class="seg-btn" data-pref-font="sans" aria-pressed="false">Гротеск</button>
              </div>
            </div>

            <div class="settings-group">
              <div class="settings-label"><span>Интерлиньяж</span></div>
              <div class="seg-group">
                <button type="button" class="seg-btn" data-pref-leading="1.58" aria-pressed="false">Плотный</button>
                <button type="button" class="seg-btn" data-pref-leading="1.74" aria-pressed="true">Книжный</button>
                <button type="button" class="seg-btn" data-pref-leading="1.92" aria-pressed="false">Воздушный</button>
              </div>
            </div>

            <div class="settings-group">
              <div class="settings-label"><span>Ширина строки</span></div>
              <div class="seg-group">
                <button type="button" class="seg-btn" data-pref-measure="35em" aria-pressed="false">Узкая</button>
                <button type="button" class="seg-btn" data-pref-measure="40em" aria-pressed="true">Средняя</button>
                <button type="button" class="seg-btn" data-pref-measure="47em" aria-pressed="false">Широкая</button>
              </div>
            </div>

            <div class="settings-group">
              <button type="button" class="settings-toggle" data-pref-focus aria-pressed="false">
                <span>Режим фокуса</span>
                <span class="settings-toggle__pill">выкл</span>
              </button>
            </div>

            <button type="button" class="settings-reset" id="settings-reset-btn">Сбросить настройки</button>
          </div>
        </div>
      </div>
    </div>
  </header>

  <div class="drawer-backdrop" id="drawer-backdrop" hidden></div>
  <aside class="toc-drawer" id="toc-drawer" aria-label="Оглавление книги" hidden>
    <div class="toc-drawer__head">
      <div>
        <h2 class="toc-drawer__title">Франкенштейн</h2>
        <div class="toc-drawer__sub" id="toc-drawer-sub">30 страниц чтения</div>
      </div>
      <button type="button" class="icon-btn" id="drawer-close" aria-label="Закрыть оглавление">${ICON_CLOSE}</button>
    </div>
    <div class="toc-drawer__search-wrap">
      <input type="search" class="toc-drawer__search" id="toc-drawer-search" placeholder="Быстрый переход к главе…" aria-label="Поиск главы в оглавлении">
    </div>
    <div class="toc-drawer__body" id="toc-drawer-body"></div>
    <nav class="toc-drawer__foot" aria-label="Справочные страницы">
      <a href="index.html">Титульная</a>
      <a href="personazhi.html">Герои и места</a>
      <a href="khronologiya.html">Хронология</a>
      <a href="zakladki.html">Закладки <span class="bookmark-count-badge" data-bookmark-count hidden>0</span></a>
      <a href="o-knige.html">О романе</a>
    </nav>
  </aside>

  <button type="button" class="focus-exit" id="focus-exit-btn">Выйти из фокуса</button>
  <div class="toast" id="book-toast" role="status" aria-live="polite"></div>`;
}

function renderFooter() {
  return `
  <footer class="site-footer">
    <div class="site-footer__inner">
      <p><strong>«Франкенштейн, или Современный Прометей»</strong> — Мэри Шелли (1818, переработанное издание 1831). Многостраничное читательское издание: предисловие, четыре письма Роберта Уолтона, двадцать четыре главы в трёх частях и послесловие.</p>
      <p>Английский оригинал находится в общественном достоянии. Страницы издания содержат подробное литературное изложение каждой главы, сверенное с редакцией 1831 года (с примечаниями об отличиях текста 1818 года), и авторские переводы ключевых сцен. Настройки чтения, прогресс и закладки сохраняются локально в вашем браузере.</p>
      <nav class="footer-nav" aria-label="Навигация в подвале">
        <a href="index.html">оглавление</a>
        <a href="predislovie.html">начало чтения</a>
        <a href="personazhi.html">герои и места</a>
        <a href="khronologiya.html">хронология и голоса</a>
        <a href="zakladki.html">закладки</a>
        <a href="o-knige.html">о романе</a>
      </nav>
    </div>
  </footer>`;
}

function wrapDocument({ slug, title, description, kind, headerLabel, mainHtml, isRootEntry = false }) {
  const headAssets = isRootEntry
    ? `<script type="module" src="/src/main.tsx"></script>
  <script>if(location.protocol==='file:'){var l=document.createElement('link');l.rel='stylesheet';l.href='css/book.css';document.head.appendChild(l);var s=document.createElement('script');s.src='js/book.js';s.defer=true;document.head.appendChild(s);}</script>`
    : `<link rel="stylesheet" href="css/book.css">
  <script src="js/book.js" defer></script>`;

  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="icon" href="${FAVICON}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,500;0,7..72,600;1,7..72,400&family=PT+Sans:wght@400;700&display=swap" rel="stylesheet">
  ${ANTI_FOUC_SCRIPT}
  ${headAssets}
</head>
<body data-page="${esc(slug)}" data-kind="${esc(kind)}" data-header-label="${esc(headerLabel || '')}">
  ${renderChrome(slug, kind === 'chapter')}

  <main id="main-content" tabindex="-1">
${mainHtml}
  </main>

  ${renderFooter()}
</body>
</html>
`;
}

/* ---------- Генерация главной страницы (index.html) ---------- */

function buildHomeMain() {
  let seq = 0;
  const groupsHtml = GROUPS.map((grp) => {
    const rows = chapters
      .filter((ch) => ch.group === grp.id)
      .map((ch) => {
        seq++;
        const num = String(seq).padStart(2, '0');
        return `          <li class="toc-row" data-slug="${esc(ch.slug)}">
            <a class="toc-link" href="${esc(ch.slug)}">
              <span class="toc-link__num">${num}</span>
              <span class="toc-link__main">
                <span class="toc-link__title">${esc(ch.tocTitle)}</span>
                <span class="toc-link__desc">${esc(ch.summary)}</span>
              </span>
              <span class="toc-link__side">
                <span class="toc-tag"><span class="voice-dot voice-dot--${esc(ch.narrator)}"></span>${esc(VOICE_SHORT[ch.narrator] || ch.narratorLabel)}</span>
                <span class="toc-status">
                  <span>~${ch.readMin} мин</span>
                  <span class="toc-status__bm" aria-label="В закладках">● закладка</span>
                  <span class="toc-status__read" aria-label="Прочитано">✓ прочитано</span>
                </span>
              </span>
            </a>
          </li>`;
      })
      .join('\n');

    return `      <section class="toc-group" data-group="${esc(grp.id)}">
        <div class="toc-group__head">
          <h3 class="toc-group__title">${esc(grp.title)}</h3>
          <span class="toc-group__meta">${esc(grp.meta)}</span>
        </div>
        <ol class="toc-list">
${rows}
        </ol>
      </section>`;
  }).join('\n\n');

  return `    <div class="page-wrap">
      <section class="hero">
        <div class="hero-grid">
          <div class="hero__copy">
            <p class="hero__eyebrow">Мэри Шелли · 1818 / 1831</p>
            <h1 class="hero__title">Франкенштейн</h1>
            <p class="hero__subtitle">или Современный Прометей</p>
            <p class="hero__lead">Многостраничное читательское издание знаменитого романа: предисловие о вилле Диодати, четыре письма Роберта Уолтона, двадцать четыре главы — от женевского детства и ноябрьской ночи в Ингольштадте до ледника Мер-де-Глас и арктических льдов — и послесловие о судьбе текста. Тридцать страниц чтения, словарь героев и мест, хронология голосов, закладки и три темы оформления.</p>
            <blockquote class="hero__epigraph">
              <p>«Просил ли я тебя, Создатель, из глины вылепить меня и сделать человеком? Просил ли я тебя из тьмы меня призвать?»</p>
              <cite>— Джон Мильтон, «Потерянный рай», кн. X</cite>
            </blockquote>
            <div class="hero__actions">
              <a class="btn btn--primary" id="hero-primary-cta" href="predislovie.html">Начать чтение</a>
              <a class="btn btn--subtle" id="hero-start-fresh" href="predislovie.html" hidden>С начала</a>
              <a class="btn btn--ghost" href="#toc">К оглавлению</a>
              <a class="btn btn--ghost" href="personazhi.html">Герои и места</a>
            </div>
          </div>

          <figure class="frontispiece">
            <div class="frontispiece__frame">
              <img class="engraving" src="images/cover-frontispiece.jpg" alt="Гравюра: заснеженная вершина Монблана, извилистый ледник и тонкий серп луны в грозовых облаках" width="1080" height="714">
            </div>
            <figcaption>Монблан и альпийские ледники · фронтиспис издания</figcaption>
          </figure>
        </div>
      </section>

      <section class="book-progress-strip" aria-label="Прогресс чтения и легенда голосов">
        <div class="progress-meter">
          <div class="progress-meter__track" aria-hidden="true">
            <div class="progress-meter__fill" id="home-progress-fill"></div>
          </div>
          <span class="progress-meter__text" id="home-progress-text">Прочитано <strong>0 из 30</strong> страниц</span>
        </div>
        <div class="voice-legend" aria-label="Обозначение рассказчиков">
          <span class="voice-legend__item"><span class="voice-dot voice-dot--walton"></span>Роберт Уолтон</span>
          <span class="voice-legend__item"><span class="voice-dot voice-dot--victor"></span>Виктор Франкенштейн</span>
          <span class="voice-legend__item"><span class="voice-dot voice-dot--creature"></span>Существо</span>
        </div>
      </section>

      <section class="toc-section" id="toc" aria-labelledby="toc-heading">
        <div class="toc-toolbar">
          <h2 class="toc-toolbar__heading" id="toc-heading">Оглавление</h2>
          <div class="filter-controls">
            <input type="search" class="search-input" id="toc-search" placeholder="Найти главу, героя или место…" aria-label="Поиск по оглавлению">
          </div>
        </div>

        <div class="pill-bar" role="group" aria-label="Фильтр по частям">
          <button type="button" class="pill-btn" data-toc-filter="all" aria-pressed="true">Все (30)</button>
          <button type="button" class="pill-btn" data-toc-filter="intro" aria-pressed="false">Предисловие и письма</button>
          <button type="button" class="pill-btn" data-toc-filter="part1" aria-pressed="false">Часть I</button>
          <button type="button" class="pill-btn" data-toc-filter="part2" aria-pressed="false">Часть II</button>
          <button type="button" class="pill-btn" data-toc-filter="part3" aria-pressed="false">Часть III</button>
          <button type="button" class="pill-btn" data-toc-filter="unread" aria-pressed="false">Непрочитанные</button>
        </div>

${groupsHtml}

        <div class="toc-empty" id="toc-empty" hidden>По выбранному фильтру глав не найдено. Попробуйте изменить запрос.</div>

        <div class="ref-strip" aria-label="Справочные разделы">
          <a class="ref-card" href="personazhi.html">
            <span class="ref-card__title">Герои и места</span>
            <span class="ref-card__desc">${glossaryGroups.reduce((a, g) => a + g.items.length, 0)} статьи: три рассказчика, семья, география и ключевые книги романа.</span>
          </a>
          <a class="ref-card" href="khronologiya.html">
            <span class="ref-card__title">Хронология и голоса</span>
            <span class="ref-card__desc">Схема «шкатулочного» повествования и последовательность всех событий.</span>
          </a>
          <a class="ref-card" href="o-knige.html">
            <span class="ref-card__title">О романе</span>
            <span class="ref-card__desc">Лето 1816 года, сравнение редакций 1818 и 1831 годов, об издании.</span>
          </a>
          <a class="ref-card" href="zakladki.html">
            <span class="ref-card__title">Закладки и прогресс</span>
            <span class="ref-card__desc">Сохранённые страницы, список прочитанного и оставшееся время чтения.</span>
          </a>
        </div>

        <p class="toc-footnote">Структура из двадцати четырёх глав следует канонической редакции 1831 года; группировка на три части помогает ориентироваться в смене рассказчиков и перекликается с трёхтомным замыслом первого издания 1818 года. Каждая страница объединяет подробное литературное изложение, свежепереведённую ключевую сцену из оригинала, пояснения и ссылки на словарь героев и мест.</p>
      </section>
    </div>`;
}

/* ---------- Генерация страницы главы ---------- */

function buildChapterMain(ch, index) {
  const grp = GROUP_MAP[ch.group];
  const prev = index > 0 ? chapters[index - 1] : null;
  const next = index < chapters.length - 1 ? chapters[index + 1] : null;

  const plateHtml = ch.plate
    ? `      <figure class="chapter-plate">
        <img class="engraving" src="${esc(ch.plate.src)}" alt="${esc(ch.plate.alt)}" width="1080" height="608">
        <figcaption>${esc(ch.plate.caption)}</figcaption>
      </figure>\n`
    : '';

  const paragraphsHtml = ch.paragraphs
    .map((p, i) => `        <p${i === 0 ? ' class="has-dropcap"' : ''}>${formatRich(p)}</p>`)
    .join('\n');

  const sceneHtml = ch.scene
    ? `      <section class="key-scene" aria-label="${esc(ch.scene.label)}">
        <p class="key-scene__label">${esc(ch.scene.label)}</p>
        <blockquote>
${ch.scene.quote.map((q) => `          <p>${formatRich(q)}</p>`).join('\n')}
        </blockquote>
        <p class="key-scene__source">${esc(ch.scene.source)}</p>
      </section>\n`
    : '';

  const commentaryHtml = ch.commentary
    ? `      <aside class="editorial-note" aria-label="Заметка редакции">
        <p class="editorial-note__label">Заметка редакции</p>
        <p>${formatRich(ch.commentary)}</p>
      </aside>\n`
    : '';

  const footnotesHtml = ch.footnotes && ch.footnotes.length
    ? `      <section class="footnotes-box" aria-label="Примечания к странице">
        <h2 class="footnotes-box__title">Примечания</h2>
        <ol>
${ch.footnotes.map((fn) => `          <li id="fn-text-${fn.id}">${esc(fn.text)}</li>`).join('\n')}
        </ol>
      </section>\n`
    : '';

  const refsHtml = ch.refs && ch.refs.length
    ? `      <div class="ref-tags" aria-label="Упомянутые герои и места">
        <span class="ref-tags__label">В этой главе:</span>
${ch.refs.map((r) => `        <a class="ref-tag" href="personazhi.html#${esc(r.id)}">${esc(r.label)}</a>`).join('\n')}
      </div>\n`
    : '';

  const prevHtml = prev
    ? `        <a class="pager__link pager__link--prev" href="${esc(prev.slug)}">
          <span class="pager__dir">← Предыдущая</span>
          <span class="pager__title">${esc(prev.tocTitle)}</span>
        </a>`
    : `        <span class="pager__spacer" aria-hidden="true"></span>`;

  const nextHtml = next
    ? `        <a class="pager__link pager__link--next" href="${esc(next.slug)}">
          <span class="pager__dir">Следующая →</span>
          <span class="pager__title">${esc(next.tocTitle)}</span>
        </a>`
    : `        <a class="pager__link pager__link--next" href="personazhi.html">
          <span class="pager__dir">Справочник →</span>
          <span class="pager__title">Герои и места романа</span>
        </a>`;

  return `    <article class="reader-article">
      <nav class="breadcrumb" aria-label="Навигационная цепочка">
        <a href="index.html">Оглавление</a>
        <span aria-hidden="true">/</span>
        <a href="index.html#toc">${esc(grp.short)}</a>
        <span aria-hidden="true">/</span>
        <span>${esc(ch.shortLabel)}</span>
      </nav>

      <header class="chapter-head">
        <p class="chapter-head__kicker">${esc(ch.kicker)}</p>
        <h1 class="chapter-head__title">${esc(ch.title)}</h1>
        <div class="chapter-head__meta">
          <span class="meta-item"><span class="voice-dot voice-dot--${esc(ch.narrator)}"></span>Голос: ${esc(ch.narratorLabel)}</span>
          <span class="meta-sep" aria-hidden="true">·</span>
          <span class="meta-item">${esc(ch.setting)}</span>
          <span class="meta-sep" aria-hidden="true">·</span>
          <span class="meta-item">~${ch.readMin} мин чтения</span>
        </div>
        <div class="ornament" aria-hidden="true"><span class="ornament__glyph">◆</span></div>
      </header>

${plateHtml}      <div class="prose">
${paragraphsHtml}
      </div>

${sceneHtml}${commentaryHtml}${footnotesHtml}${refsHtml}      <div class="chapter-actions">
        <div class="chapter-actions__btns">
          <button type="button" class="action-chip" data-toggle-bookmark aria-pressed="false">
            ${ICON_BOOKMARK}
            <span data-btn-text>Добавить в закладки</span>
          </button>
          <button type="button" class="action-chip" data-toggle-read aria-pressed="false">
            ${ICON_CHECK}
            <span data-btn-text>Отметить прочитанной</span>
          </button>
        </div>
        <span class="kbd-hint"><kbd>←</kbd> <kbd>→</kbd> перелистывание · <kbd>B</kbd> закладка · <kbd>T</kbd> вид</span>
      </div>

      <nav class="pager" aria-label="Переход между главами">
${prevHtml}
${nextHtml}
      </nav>

      <div class="pager-home">
        <a href="index.html">Вернуться к оглавлению</a>
      </div>
    </article>`;
}

/* ---------- Генерация справочных страниц ---------- */

function buildGlossaryMain() {
  const totalItems = glossaryGroups.reduce((acc, g) => acc + g.items.length, 0);
  const pills = [
    `<button type="button" class="pill-btn" data-glossary-filter="all" aria-pressed="true">Все (${totalItems})</button>`,
    ...glossaryGroups.map((g) => `<button type="button" class="pill-btn" data-glossary-filter="${esc(g.id)}" aria-pressed="false">${esc(g.title)}</button>`)
  ].join('\n        ');

  const sections = glossaryGroups.map((g) => {
    const cards = g.items.map((item) => `          <article class="glossary-card" id="${esc(item.id)}">
            <div class="glossary-card__head">
              <h3 class="glossary-card__name">${esc(item.name)}</h3>
              <span class="glossary-card__tag">${esc(item.tag)}</span>
            </div>
            <p class="glossary-card__body">${esc(item.summary)}</p>
            <p class="glossary-card__refs">Где встречается: ${esc(item.chapters)}</p>
          </article>`).join('\n');

    return `      <section class="glossary-group" data-group="${esc(g.id)}">
        <h2 class="glossary-group__title">${esc(g.title)}</h2>
        <p class="glossary-group__sub">${esc(g.subtitle)}</p>
        <div class="glossary-grid">
${cards}
        </div>
      </section>`;
  }).join('\n\n');

  return `    <div class="ref-page">
      <nav class="breadcrumb" aria-label="Навигационная цепочка">
        <a href="index.html">Оглавление</a>
        <span aria-hidden="true">/</span>
        <span>Герои и места</span>
      </nav>

      <header class="ref-page__head">
        <p class="ref-page__kicker">Справочник издания</p>
        <h1 class="ref-page__title">Герои, места и мотивы</h1>
        <p class="ref-page__lead">Путеводитель по действующим лицам, городам и ключевым культурным опорам романа «Франкенштейн, или Современный Прометей». Воспользуйтесь поиском или перейдите к нужному разделу.</p>
      </header>

      <div class="toc-toolbar" style="margin-bottom: 16px;">
        <div class="filter-controls" style="justify-content: flex-start;">
          <input type="search" class="search-input" id="glossary-search" placeholder="Найти имя, город или мотив…" aria-label="Поиск по словарю героев и мест">
        </div>
      </div>

      <div class="pill-bar" role="group" aria-label="Разделы словаря">
        ${pills}
      </div>

${sections}

      <div class="toc-empty" id="glossary-empty" hidden>Ни одной статьи не найдено. Попробуйте другой запрос.</div>

      <p class="toc-footnote">Имена и события приведены по редакции 1831 года с указанием основных расхождений с первым изданием 1818 года. На каждой странице главы внизу размещены прямые ссылки на нужные статьи этого словаря.</p>
    </div>`;
}

function buildTimelineMain() {
  const items = timelineEvents.map((ev) => `        <li class="timeline__item">
          <span class="timeline__dot timeline__dot--${esc(ev.voice)}" aria-hidden="true"></span>
          <div class="timeline__meta">
            <span class="timeline__period">${esc(ev.period)}</span>
            <span>·</span>
            <span>рассказывает: ${esc(ev.voiceLabel)}</span>
          </div>
          <h3 class="timeline__title">${esc(ev.title)}</h3>
          <p class="timeline__text">${esc(ev.text)}</p>
          <a class="timeline__link" href="${esc(ev.link)}">Читать: ${esc(ev.linkLabel)} →</a>
        </li>`).join('\n');

  return `    <div class="ref-page">
      <nav class="breadcrumb" aria-label="Навигационная цепочка">
        <a href="index.html">Оглавление</a>
        <span aria-hidden="true">/</span>
        <span>Хронология и голоса</span>
      </nav>

      <header class="ref-page__head">
        <p class="ref-page__kicker">Устройство романа</p>
        <h1 class="ref-page__title">Хронология и голоса</h1>
        <p class="ref-page__lead">«Франкенштейн» выстроен как тройная шкатулка: одна история вложена внутрь другой. Здесь показано, как сменяются рассказчики и в каком порядке события происходили на самом деле.</p>
      </header>

      <section class="voices-box-wrap" aria-labelledby="voices-heading">
        <h2 class="section-heading" id="voices-heading">Кто говорит: шкатулка рассказчиков</h2>
        <p class="section-intro">Каждая следующая исповедь передаётся через слова предыдущего слушателя. Это заставляет читателя спрашивать себя: кому можно доверять больше — честолюбивому учёному, его отверженному творению или их восхищённому летописцу?</p>

        <div class="nested-frame nested-frame--walton">
          <div class="nested-frame__top">
            <span class="nested-frame__title">1. Письма Роберта Уолтона к сестре Маргарет Сэвилл</span>
            <span class="nested-frame__span">Письма I–IV и финал главы XXIV</span>
          </div>
          <p class="nested-frame__desc">Внешняя рамка книги: арктический дневник мореплавателя. Уолтон записывает рассказ спасённого Виктора, а Виктор успевает просмотреть и поправить его тетради.</p>

          <div class="nested-frame nested-frame--victor">
            <div class="nested-frame__top">
              <span class="nested-frame__title">2. Исповедь Виктора Франкенштейна</span>
              <span class="nested-frame__span">Главы I–X и XVII–XXIV</span>
            </div>
            <p class="nested-frame__desc">Учёный рассказывает свою жизнь в каюте корабля — как предостережение Уолтону от гордыни и одновременно как попытку оправдать собственные решения.</p>

            <div class="nested-frame nested-frame--creature">
              <div class="nested-frame__top">
                <span class="nested-frame__title">3. Исповедь Существа</span>
                <span class="nested-frame__span">Главы XI–XVI</span>
              </div>
              <p class="nested-frame__desc">Смысловой центр романа: на леднике Мер-де-Глас создание само берёт слово, чтобы рассказать о пробуждении, одиночестве, языке и боли отвержения.</p>

              <div class="nested-frame nested-frame--core">
                <div class="nested-frame__top">
                  <span class="nested-frame__title">Сердцевина: история Де Лейси и Сафи</span>
                  <span class="nested-frame__span">Глава XIV</span>
                </div>
                <p class="nested-frame__desc">Повесть о несправедливом суде, изгнании и верной любви — зеркало, в котором отражаются судьбы и Жюстины, и самого Существа.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="chrono-heading">
        <h2 class="section-heading" id="chrono-heading">Порядок событий во времени</h2>
        <p class="section-intro">При первом чтении мы сначала встречаем Виктора во льдах, затем узнаём о гибели Уильяма и лишь позже слышим, как Существо провело предыдущий год в хижине Де Лейси. Ниже события выстроены строго по времени.</p>
        <ol class="timeline">
${items}
        </ol>
      </section>
    </div>`;
}

function buildAboutMain() {
  return `    <div class="ref-page">
      <nav class="breadcrumb" aria-label="Навигационная цепочка">
        <a href="index.html">Оглавление</a>
        <span aria-hidden="true">/</span>
        <span>О романе</span>
      </nav>

      <header class="ref-page__head">
        <p class="ref-page__kicker">История и контекст</p>
        <h1 class="ref-page__title">О романе «Франкенштейн»</h1>
        <p class="ref-page__lead">Как восемнадцатилетняя Мэри Годвин летом 1816 года сочинила одну из самых влиятельных книг Нового времени — и чем отличаются две её прижизненные редакции.</p>
      </header>

      <section class="essay-block">
        <h2>Автор</h2>
        <p>Мэри Уолстонкрафт Шелли (урождённая Годвин; 1797, Лондон — 1851, Лондон) выросла в кругу самых смелых мыслителей английского Просвещения и романтизма. Её отец, Уильям Годвин, был знаменитым политическим философом и романистом; её мать, Мэри Уолстонкрафт, — основоположницей борьбы за права женщин (она умерла через одиннадцать дней после рождения дочери). С детства Мэри читала в библиотеке отца и слушала у камина речи Кольриджа, Лэма и Хазлитта.</p>
        <p>В 1814 году она уехала в Европу с поэтом Перси Биши Шелли. Когда в июне 1816 года родился замысел «Франкенштейна», ей было всего восемнадцать лет; к выходу книги в январе 1818 года — двадцать. Позже она написала ещё несколько романов (включая знаменитую антиутопию «Последний человек», 1826), повести, путевые очерки и издала полное собрание стихотворений погибшего мужа.</p>
      </section>

      <section class="essay-block">
        <h2>Вилла Диодати и «год без лета»</h2>
        <p>В апреле 1815 года в Индонезии произошло грандиозное извержение вулкана Тамбора. Облака пепла заслонили солнце над всем Северным полушарием, и лето 1816 года вошло в историю как «год без лета» — с нескончаемыми дождями, холодными бурями и летними грозами. Именно эта непогода заперла на берегу Женевского озера компанию из пяти человек: Мэри, Перси Шелли, Клэр Клермонт, лорда Байрона и его врача Джона Полидори.</p>
        <p>Чтение вслух немецких страшных историй и споры о природе жизни, опытах Эразма Дарвина и гальванизме привели к знаменитому пари Байрона. Результатом того дождливого лета стали сразу два великих мифа современной культуры: «Франкенштейн» Мэри Шелли и «Вампир» Полидори (вышедший в 1819 году и вдохновивший позже «Дракулу» Брэма Стокера).</p>
      </section>

      <section class="essay-block">
        <h2>Две редакции: 1818 и 1831</h2>
        <p>При жизни Мэри Шелли роман прошёл через заметную авторскую переработку. Первое издание 1818 года вышло анонимно в трёх томах; в 1823 году впервые появилось имя автора; а в 1831 году писательница выпустила пересмотренный однотомник с 24 главами и новым предисловием. Именно эта структура наиболее известна читателям по всему миру.</p>

        <div class="compare-table-wrap">
          <table class="compare-table">
            <thead>
              <tr>
                <th>Особенность</th>
                <th>Издание 1818 года</th>
                <th>Издание 1831 года</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Авторство и объём</strong></td>
                <td>Анонимно, три тома, 23 главы. Посвящено Уильяму Годвину.</td>
                <td>С именем Мэри Шелли, один том, 24 главы (первая разделена на две).</td>
              </tr>
              <tr>
                <td><strong>Вступление</strong></td>
                <td>Краткое предисловие, написанное Перси Шелли от лица автора.</td>
                <td>Добавлено большое авторское введение о вилле Диодати и ночном видении.</td>
              </tr>
              <tr>
                <td><strong>Кем приходится Элизабет</strong></td>
                <td>Родная кузина Виктора (дочь сестры Альфонса).</td>
                <td>Приёмная сирота — дочь миланского дворянина, взятая у озера Комо.</td>
              </tr>
              <tr>
                <td><strong>Эпизод с молнией</strong></td>
                <td>Об электричестве Виктору рассказывает сам отец (опыт с воздушным змеем).</td>
                <td>Закон электричества объясняет гостивший в доме учёный-естествоиспытатель.</td>
              </tr>
              <tr>
                <td><strong>Свобода воли и рок</strong></td>
                <td>Выбор Виктора выглядит более свободным и осознанным; острее просвещенческая критика.</td>
                <td>Усилены интонации неумолимой судьбы и трагического предопределения.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="essay-block">
        <h2>Научный и философский фон</h2>
        <p>В начале XIX века граница между химией, медициной и натурфилософией ещё не застыла. Опыты Луиджи Гальвани и его племянника Джованни Альдини, пропускавшего электрический ток через тела казнённых преступников в Лондоне (1803), потрясли публику и заставили всерьёз спорить, не является ли «жизненная искра» родственной электричеству. Мэри Шелли знала и лекции великого химика Гемфри Дэви, чьи патетические речи о власти науки над природой отчётливо слышатся в монологе профессора Вальдмана.</p>
        <p>Вместе с тем роман далёк от простого страха перед прогрессом. Его главная тревога — этическая: в духе Руссо, Локка и Годвина писательница показывает, что зло не рождается само по себе. Оно возникает там, где знание оторвано от сострадания, где создатель стыдится собственного творения, а общество судит человека по внешности и происхождению.</p>
      </section>

      <section class="essay-block">
        <h2>Об этом издании</h2>
        <p>Перед вами многостраничное читательское издание, состоящее из тридцати страниц чтения (предисловие, четыре письма Уолтона, двадцать четыре главы и послесловие) и справочных разделов. На каждой странице представлен связный, подробный литературный пересказ главы, сверенный с английским оригиналом 1831 года (с примечаниями о варианте 1818 года), а также свежепереведённая ключевая сцена из текста Мэри Шелли — без воспроизведения охраняемых переводов.</p>
        <p>Для удобства чтения предусмотрены три цветовые темы (бумага, сепия, ночь), настройка размера шрифта, гарнитуры, интерлиньяжа и ширины строки, режим фокуса, закладки, автоматический учёт прочитанных страниц и управление с клавиатуры. Все настройки хранятся исключительно в вашем браузере.</p>
      </section>

      <div class="hero__actions" style="margin-top: 28px;">
        <a class="btn btn--primary" href="predislovie.html">Перейти к чтению</a>
        <a class="btn btn--ghost" href="index.html">Вернуться к оглавлению</a>
      </div>
    </div>`;
}

function buildBookmarksMain() {
  return `    <div class="ref-page">
      <nav class="breadcrumb" aria-label="Навигационная цепочка">
        <a href="index.html">Оглавление</a>
        <span aria-hidden="true">/</span>
        <span>Закладки и прогресс</span>
      </nav>

      <header class="ref-page__head">
        <p class="ref-page__kicker">Личная полка читателя</p>
        <h1 class="ref-page__title">Закладки и прогресс</h1>
        <p class="ref-page__lead">Здесь собраны ваши сохранённые страницы и статистика чтения. Данные хранятся локально в этом браузере.</p>
      </header>

      <div class="stats-row">
        <div class="stat-box">
          <div class="stat-box__val" id="stat-read">0 / 30</div>
          <div class="stat-box__label">прочитано страниц</div>
        </div>
        <div class="stat-box">
          <div class="stat-box__val" id="stat-bookmarks">0</div>
          <div class="stat-box__label">в закладках</div>
        </div>
        <div class="stat-box">
          <div class="stat-box__val" id="stat-remaining">~${chapters.reduce((a, c) => a + c.readMin, 0)} мин</div>
          <div class="stat-box__label">осталось ориентировочно</div>
        </div>
      </div>

      <div class="progress-meter" style="margin-bottom: 34px;">
        <div class="progress-meter__track" style="max-width: none; height: 7px;">
          <div class="progress-meter__fill" id="bm-progress-fill"></div>
        </div>
      </div>

      <section aria-labelledby="bm-heading" style="margin-bottom: 36px;">
        <h2 class="section-heading" id="bm-heading">Сохранённые закладки</h2>
        <div id="bookmarks-list"></div>
      </section>

      <section aria-labelledby="rd-heading">
        <h2 class="section-heading" id="rd-heading">Прочитанные страницы</h2>
        <div id="read-list"></div>
      </section>

      <div class="reset-zone">
        <span>Очистить историю чтения, отметки и все закладки?</span>
        <div>
          <button type="button" class="btn btn--ghost" id="reset-progress-trigger">Сбросить прогресс</button>
          <span class="confirm-bar" id="reset-confirm-bar" hidden>
            <button type="button" class="btn btn--danger" id="reset-progress-confirm">Подтвердить сброс</button>
            <button type="button" class="btn btn--subtle" id="reset-progress-cancel">Отмена</button>
          </span>
        </div>
      </div>
    </div>`;
}

/* ---------- Проверка ссылок и сборка файлов ---------- */

const validGlossaryIds = new Set(glossaryGroups.flatMap((g) => g.items.map((i) => i.id)));
const missingRefs = [];
for (const ch of chapters) {
  for (const r of ch.refs || []) {
    if (!validGlossaryIds.has(r.id)) missingRefs.push(`${ch.slug} -> #${r.id}`);
  }
}
if (missingRefs.length) {
  console.error('Missing glossary anchor IDs:', missingRefs);
  process.exit(1);
}

// 1. Собираем CATALOG и book.js
const catalog = chapters.map((ch) => ({
  slug: ch.slug,
  group: ch.group,
  shortLabel: ch.shortLabel,
  tocTitle: ch.tocTitle,
  title: ch.title,
  kicker: ch.kicker,
  narrator: ch.narrator,
  narratorLabel: ch.narratorLabel,
  readMin: ch.readMin
}));

const runtimeSrc = fs.readFileSync(path.join(__dirname, 'book-runtime-source.js'), 'utf8');
const runtimeBuilt = runtimeSrc.replace('/* __CATALOG__ */[]', JSON.stringify(catalog));
fs.writeFileSync(path.join(PUBLIC_DIR, 'js', 'book.js'), runtimeBuilt, 'utf8');
fs.writeFileSync(path.join(SRC_DIR, 'book-runtime.js'), runtimeBuilt, 'utf8');

// 2. Синхронизируем CSS и копии иллюстраций в src/ (для автономной сборки dist/index.html)
const cssContent = fs.readFileSync(path.join(PUBLIC_DIR, 'css', 'book.css'), 'utf8');
fs.writeFileSync(path.join(SRC_DIR, 'book.css'), cssContent, 'utf8');

const imgFiles = fs.readdirSync(path.join(PUBLIC_DIR, 'images')).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
for (const f of imgFiles) {
  fs.copyFileSync(path.join(PUBLIC_DIR, 'images', f), path.join(SRC_DIR, 'images', f));
}

// 3. Собираем все 35 страниц
const pagesBundle = {};
const generatedPages = [];

const homeMain = buildHomeMain();
const homeMeta = {
  slug: 'index.html',
  title: 'Франкенштейн, или Современный Прометей — Мэри Шелли',
  description: 'Многостраничное читательское издание романа Мэри Шелли «Франкенштейн, или Современный Прометей»: предисловие, письма Уолтона, 24 главы, послесловие и словарь героев и мест.',
  kind: 'home',
  headerLabel: ''
};
fs.writeFileSync(path.join(ROOT, 'index.html'), wrapDocument({ ...homeMeta, mainHtml: homeMain, isRootEntry: true }), 'utf8');
pagesBundle['index.html'] = { ...homeMeta, main: homeMain };
generatedPages.push({ slug: 'index.html', main: homeMain, title: homeMeta.title, description: homeMeta.description });

chapters.forEach((ch, idx) => {
  const mainHtml = buildChapterMain(ch, idx);
  const meta = {
    slug: ch.slug,
    title: `${ch.tocTitle} — Франкенштейн — Мэри Шелли`,
    description: ch.summary,
    kind: 'chapter',
    headerLabel: `${ch.shortLabel} · ${idx + 1} / ${chapters.length}`
  };
  fs.writeFileSync(path.join(PUBLIC_DIR, ch.slug), wrapDocument({ ...meta, mainHtml }), 'utf8');
  pagesBundle[ch.slug] = { ...meta, main: mainHtml };
  generatedPages.push({ slug: ch.slug, main: mainHtml, title: meta.title, description: meta.description });
});

const refPages = [
  {
    slug: 'personazhi.html',
    title: 'Герои и места — Франкенштейн — Мэри Шелли',
    description: 'Словарь персонажей, географических мест и ключевых культурных мотивов романа Мэри Шелли «Франкенштейн».',
    kind: 'glossary',
    headerLabel: 'Герои и места',
    main: buildGlossaryMain()
  },
  {
    slug: 'khronologiya.html',
    title: 'Хронология и голоса — Франкенштейн — Мэри Шелли',
    description: 'Схема вложенных рассказчиков и хронологический порядок событий романа «Франкенштейн, или Современный Прометей».',
    kind: 'timeline',
    headerLabel: 'Хронология и голоса',
    main: buildTimelineMain()
  },
  {
    slug: 'o-knige.html',
    title: 'О романе — Франкенштейн — Мэри Шелли',
    description: 'История создания «Франкенштейна» на вилле Диодати, сравнение редакций 1818 и 1831 годов и сведения об издании.',
    kind: 'about',
    headerLabel: 'О романе',
    main: buildAboutMain()
  },
  {
    slug: 'zakladki.html',
    title: 'Закладки и прогресс — Франкенштейн — Мэри Шелли',
    description: 'Личные закладки и статистика чтения романа «Франкенштейн, или Современный Прометей».',
    kind: 'bookmarks',
    headerLabel: 'Закладки и прогресс',
    main: buildBookmarksMain()
  }
];

for (const rp of refPages) {
  fs.writeFileSync(path.join(PUBLIC_DIR, rp.slug), wrapDocument({ ...rp, mainHtml: rp.main }), 'utf8');
  pagesBundle[rp.slug] = { slug: rp.slug, title: rp.title, kind: rp.kind, headerLabel: rp.headerLabel, main: rp.main };
  generatedPages.push({ slug: rp.slug, main: rp.main, title: rp.title, description: rp.description });
}

fs.writeFileSync(path.join(SRC_DIR, 'pages-bundle.json'), JSON.stringify(pagesBundle), 'utf8');

// 4. Валидация качества видимого текста
const issues = [];
for (const p of generatedPages) {
  const plain = `${p.title} ${p.description} ${p.main.replace(/<[^>]+>/g, ' ')}`;
  if (/\{\{fn:\d+\}\}/.test(plain)) issues.push(`${p.slug}: unparsed footnote token`);
  if (/\*[^\s*]+\*/.test(plain)) issues.push(`${p.slug}: raw asterisk left`);
  if (/\b(html|javascript|react|tailwind|vite|jsx|tsx)\b/i.test(plain)) {
    const m = plain.match(/\b(html|javascript|react|tailwind|vite|jsx|tsx)\b/i);
    issues.push(`${p.slug}: forbidden tech word "${m[0]}" in visible text`);
  }
}

if (issues.length) {
  console.error('Content validation issues:', issues);
  process.exit(1);
}

console.log(`Generated ${generatedPages.length} pages (1 root index.html + ${generatedPages.length - 1} in public/), synced CSS/JS and ${imgFiles.length} images.`);
