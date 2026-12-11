import fs from 'node:fs';
import path from 'node:path';
import { ILLUSTRATIONS } from '../book-data/illustrations.mjs';
import { CHAPTERS_1_4 } from '../book-data/chapters-1-4.mjs';
import { CHAPTERS_5_8 } from '../book-data/chapters-5-8.mjs';
import { CHAPTERS_9_12 } from '../book-data/chapters-9-12.mjs';
import {
  AFTERWORD,
  CAST_GROUPS,
  ABOUT_TIMELINE,
  WORDPLAY_TABLE,
  SHORTCUTS
} from '../book-data/extras.mjs';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const SRC_DIR = path.join(ROOT, 'src');

const CHAPTERS = [...CHAPTERS_1_4, ...CHAPTERS_5_8, ...CHAPTERS_9_12];

const CHAPTER_BY_ID = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]));

const FAVICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%23f7f3eb'/%3E%3Cpath d='M16 6a6 6 0 0 0-3.3 11L11 26h10l-1.7-9A6 6 0 0 0 16 6Z' fill='%23862d2c'/%3E%3C/svg%3E";

const ANTI_FLASH_SCRIPT = `<script>(function(){try{var p=JSON.parse(localStorage.getItem('alice_book_prefs_v1')||'{}');var r=document.documentElement;if(p.theme==='sepia'||p.theme==='night'||p.theme==='paper')r.setAttribute('data-theme',p.theme);if(p.font==='classic'||p.font==='sans'||p.font==='serif')r.setAttribute('data-font',p.font);if(p.indent==='book'||p.indent==='airy')r.setAttribute('data-indent',p.indent);if(typeof p.size==='number')r.style.setProperty('--font-size',Math.min(25,Math.max(15,p.size))+'px');if(p.leading)r.style.setProperty('--line-height',String(p.leading));if(p.measure)r.style.setProperty('--measure',p.measure+'ch');}catch(e){}})();</script>`;

function escAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function renderInlineFootnotes(text) {
  return text.replace(/\[\[fn:(\d+)\]\]/g, (_, num) => {
    return `<button type="button" class="fn-ref" data-fn="${num}" aria-expanded="false" aria-label="Примечание ${num}">${num}</button>`;
  });
}

function renderDrawer(currentId) {
  const chapterItems = CHAPTERS.map((ch) => {
    const isCurrent = ch.id === currentId;
    return `          <li>
            <a class="drawer-link${isCurrent ? ' is-current' : ''}" href="${ch.id}.html" data-nav-id="${ch.id}"${isCurrent ? ' aria-current="page"' : ''}>
              <span class="drawer-num">${ch.roman}</span>
              <span class="drawer-title">${ch.title}</span>
              <span class="drawer-status" aria-hidden="true"></span>
            </a>
          </li>`;
  }).join('\n');

  const cur = (id) => (id === currentId ? ' is-current' : '');
  const aria = (id) => (id === currentId ? ' aria-current="page"' : '');

  return `  <div class="drawer-backdrop" id="drawer-backdrop" hidden></div>
  <aside class="book-drawer" id="book-drawer" role="dialog" aria-modal="true" aria-label="Оглавление и закладки" hidden>
    <div class="drawer-head">
      <div class="drawer-tabs" role="tablist">
        <button type="button" class="drawer-tab is-active" role="tab" aria-selected="true" data-drawer-tab="toc">Оглавление</button>
        <button type="button" class="drawer-tab" role="tab" aria-selected="false" data-drawer-tab="bookmarks">Закладки<span id="drawer-bm-count"></span></button>
      </div>
      <button type="button" class="drawer-close" id="drawer-close" aria-label="Закрыть панель">&times;</button>
    </div>

    <div class="drawer-body">
      <nav id="drawer-panel-toc" role="tabpanel" aria-label="Разделы книги">
        <ul class="drawer-list">
          <li>
            <a class="drawer-link${cur('index')}" href="index.html" data-nav-id="index"${aria('index')}>
              <span class="drawer-num">❦</span>
              <span class="drawer-title">Титульный лист</span>
            </a>
          </li>
        </ul>

        <div class="drawer-section-label">Двенадцать глав</div>
        <ul class="drawer-list">
${chapterItems}
        </ul>

        <div class="drawer-section-label">Дополнения</div>
        <ul class="drawer-list">
          <li>
            <a class="drawer-link${cur('posleslovie')}" href="posleslovie.html" data-nav-id="posleslovie"${aria('posleslovie')}>
              <span class="drawer-num">·</span>
              <span class="drawer-title">Послесловие. Золотой полдень</span>
              <span class="drawer-status" aria-hidden="true"></span>
            </a>
          </li>
          <li>
            <a class="drawer-link${cur('personazhi')}" href="personazhi.html" data-nav-id="personazhi"${aria('personazhi')}>
              <span class="drawer-num">·</span>
              <span class="drawer-title">Герои и места</span>
            </a>
          </li>
          <li>
            <a class="drawer-link${cur('o-knige')}" href="o-knige.html" data-nav-id="o-knige"${aria('o-knige')}>
              <span class="drawer-num">·</span>
              <span class="drawer-title">О книге и игре слов</span>
            </a>
          </li>
        </ul>
      </nav>

      <div id="drawer-panel-bookmarks" role="tabpanel" hidden></div>
    </div>

    <div class="drawer-progress-note">
      <div id="drawer-progress-text">Прочитано 0 из 13 разделов</div>
      <div class="drawer-progress-bar"><span id="drawer-progress-fill" style="width:0%"></span></div>
    </div>
  </aside>`;
}

function renderShell({
  id,
  kind,
  docTitle,
  shortTitle,
  description,
  headerLocation,
  mainHTML,
  isRootEntry = false
}) {
  const headAssets = isRootEntry
    ? `  <link rel="stylesheet" href="/src/vanilla-book.css">
  <script type="module" src="/src/vanilla-book.js"></script>`
    : `  <link rel="stylesheet" href="./assets/book.css">
  <script src="./assets/reader.js" defer></script>`;

  return `<!doctype html>
<html lang="ru" data-theme="paper" data-font="serif" data-indent="airy">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${docTitle}</title>
  <meta name="description" content="${escAttr(description)}">
  <link rel="icon" type="image/svg+xml" href="${FAVICON}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,400;1,500&family=Inter:wght@400;500;600;700&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,500;0,7..72,600;1,7..72,400&display=swap" rel="stylesheet">
  ${ANTI_FLASH_SCRIPT}
${headAssets}
</head>
<body data-page="${id}" data-kind="${kind}" data-short-title="${escAttr(shortTitle)}">
  <a class="skip-link" href="#main-content">Перейти к тексту</a>

  <div class="progress-rail" aria-hidden="true">
    <div class="progress-fill" id="progress-fill"></div>
  </div>

  <header class="site-header">
    <div class="header-inner">
      <a class="brand-link" href="index.html">
        <svg class="brand-mark" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3a5.2 5.2 0 0 0-2.9 9.5L7.6 21h8.8l-1.5-8.5A5.2 5.2 0 0 0 12 3Z" fill="currentColor"/>
        </svg>
        <span>Алиса</span>
      </a>

      <div class="header-location" id="header-location">${headerLocation}</div>

      <div class="header-actions">
        <button type="button" class="tool-btn" id="toc-btn" aria-expanded="false" aria-controls="book-drawer" aria-label="Открыть оглавление">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
            <line x1="4" y1="6.5" x2="20" y2="6.5"/>
            <line x1="4" y1="12" x2="20" y2="12"/>
            <line x1="4" y1="17.5" x2="15" y2="17.5"/>
          </svg>
          <span class="tool-label">Оглавление</span>
        </button>

        <button type="button" class="tool-btn" id="bookmark-btn" aria-label="Закладка">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
            <path d="M6.5 4.5h11a1 1 0 0 1 1 1v14.8l-6.5-4.1-6.5 4.1V5.5a1 1 0 0 1 1-1Z"/>
          </svg>
          <span class="tool-label">Закладка</span>
          <span class="bookmark-dot" id="bookmark-count"></span>
        </button>

        <div class="popover-wrap">
          <button type="button" class="tool-btn tool-btn--serif" id="settings-btn" aria-expanded="false" aria-controls="settings-popover" aria-label="Настройки чтения">Аа</button>
          <div class="settings-popover" id="settings-popover" role="dialog" aria-label="Оформление текста" hidden>
            <div class="setting-group">
              <div class="setting-label">Тема страницы</div>
              <div class="theme-grid">
                <button type="button" class="theme-chip" data-set-theme="paper" aria-pressed="true">
                  <span class="theme-swatch theme-swatch--paper"></span>
                  <span>Бумага</span>
                </button>
                <button type="button" class="theme-chip" data-set-theme="sepia" aria-pressed="false">
                  <span class="theme-swatch theme-swatch--sepia"></span>
                  <span>Сепия</span>
                </button>
                <button type="button" class="theme-chip" data-set-theme="night" aria-pressed="false">
                  <span class="theme-swatch theme-swatch--night"></span>
                  <span>Ночь</span>
                </button>
              </div>
            </div>

            <div class="setting-group">
              <div class="setting-label">
                <span>Размер шрифта</span>
                <span class="setting-value" data-size-value>19 пт</span>
              </div>
              <div class="size-row">
                <button type="button" class="step-btn" data-size-step="-1" aria-label="Уменьшить шрифт">А−</button>
                <div class="size-meter"><div class="size-meter-fill" data-size-fill style="width:40%"></div></div>
                <button type="button" class="step-btn" data-size-step="1" aria-label="Увеличить шрифт">А+</button>
              </div>
            </div>

            <div class="setting-group">
              <div class="setting-label">Гарнитура</div>
              <div class="segmented">
                <button type="button" class="seg-btn" data-set-font="serif" aria-pressed="true">Антиква</button>
                <button type="button" class="seg-btn" data-set-font="classic" aria-pressed="false">Книжная</button>
                <button type="button" class="seg-btn" data-set-font="sans" aria-pressed="false">Гротеск</button>
              </div>
            </div>

            <div class="setting-group">
              <div class="setting-label">Межстрочный интервал</div>
              <div class="segmented">
                <button type="button" class="seg-btn" data-set-leading="1.56" aria-pressed="false">Плотный</button>
                <button type="button" class="seg-btn" data-set-leading="1.74" aria-pressed="true">Книжный</button>
                <button type="button" class="seg-btn" data-set-leading="1.94" aria-pressed="false">Широкий</button>
              </div>
            </div>

            <div class="setting-group">
              <div class="setting-label">Ширина строки</div>
              <div class="segmented">
                <button type="button" class="seg-btn" data-set-measure="56" aria-pressed="false">Узкая</button>
                <button type="button" class="seg-btn" data-set-measure="64" aria-pressed="true">Обычная</button>
                <button type="button" class="seg-btn" data-set-measure="74" aria-pressed="false">Широкая</button>
              </div>
            </div>

            <div class="setting-group">
              <div class="setting-label">Абзацы</div>
              <div class="segmented segmented--two">
                <button type="button" class="seg-btn" data-set-indent="airy" aria-pressed="true">С отступом</button>
                <button type="button" class="seg-btn" data-set-indent="book" aria-pressed="false">Красная строка</button>
              </div>
            </div>

            <button type="button" class="reset-settings" id="reset-settings">Вернуть исходные настройки</button>
          </div>
        </div>
      </div>
    </div>
  </header>

${renderDrawer(id)}

  <main class="page-main" id="main-content">
${mainHTML}
  </main>

  <footer class="site-footer">
    <div class="footer-inner">
      <p><strong>«Алиса в Стране чудес»</strong> (<em>Alice’s Adventures in Wonderland</em>) — Льюис Кэрролл, 1865. Полное двенадцатиглавое издание с послесловием, примечаниями к игре слов и словарём героев.</p>
      <p>Английский оригинал 1865 года находится в общественном достоянии; для настоящего издания подготовлено самостоятельное литературное переложение на русском языке. Выбранная тема, настройки шрифта, прогресс и закладки хранятся только в вашем браузере.</p>
      <nav class="footer-nav" aria-label="Нижняя навигация">
        <a href="index.html">Оглавление</a>
        <a href="glava-01.html">Начать чтение</a>
        <a href="posleslovie.html">Послесловие</a>
        <a href="personazhi.html">Герои и места</a>
        <a href="o-knige.html">О книге</a>
      </nav>
    </div>
  </footer>

  <div class="reader-toast" id="reader-toast" role="status" aria-live="polite"></div>
</body>
</html>
`;
}

function buildIndexMain() {
  const chapterRows = CHAPTERS.map((ch) => `          <li class="toc-item">
            <a class="toc-link" href="${ch.id}.html" data-chapter-id="${ch.id}">
              <span class="toc-roman">${ch.roman}</span>
              <span class="toc-item-body">
                <span class="toc-item-title">${ch.title}</span>
                <span class="toc-item-desc">${ch.summary}</span>
              </span>
              <span class="toc-item-meta">
                <span>${ch.readTime}</span>
                <span class="toc-dynamic"></span>
              </span>
            </a>
          </li>`).join('\n');

  return `    <div class="cover-shell">
      <section class="cover-hero" aria-labelledby="book-title">
        <div>
          <p class="cover-author">Льюис Кэрролл · 1865</p>
          <h1 class="cover-title" id="book-title">Алиса в Стране чудес</h1>
          <p class="cover-lead">
            Полное многостраничное издание знаменитой сказки: двенадцать глав — от кроличьей норы и Безумного чаепития до суда над Валетом Червей — послесловие о золотом полдне на Темзе, словарь героев и пояснения к игре слов.
          </p>
          <blockquote class="cover-epigraph">
            <p>«Что толку в книжке, — подумала Алиса, — если в ней нет ни картинок, ни разговоров?»</p>
          </blockquote>
          <div class="cover-actions">
            <a class="btn-primary" href="glava-01.html">Начать чтение</a>
            <a class="btn-secondary" href="personazhi.html">Герои и места</a>
          </div>
        </div>

        <figure class="cover-plate">
          ${ILLUSTRATIONS.cover.trim()}
          <figcaption>Фронтиспис · Сад за маленькой дверцей</figcaption>
        </figure>
      </section>

      <div class="resume-banner" id="resume-banner" hidden>
        <div class="resume-meta"></div>
        <a class="resume-cta" href="glava-01.html">Продолжить чтение →</a>
      </div>

      <section class="toc-block" id="toc" aria-label="Оглавление">
        <div class="toc-group">
          <div class="toc-group-head">
            <h2 class="toc-heading">Сказка в двенадцати главах</h2>
            <span class="toc-counter" id="toc-read-counter">12 глав и послесловие</span>
          </div>
          <ol class="toc-list">
${chapterRows}
          </ol>
        </div>

        <div class="toc-group">
          <div class="toc-group-head">
            <h2 class="toc-heading">Послесловие</h2>
          </div>
          <ol class="toc-list">
            <li class="toc-item">
              <a class="toc-link" href="posleslovie.html" data-chapter-id="posleslovie">
                <span class="toc-roman">❦</span>
                <span class="toc-item-body">
                  <span class="toc-item-title">${AFTERWORD.title}</span>
                  <span class="toc-item-desc">${AFTERWORD.summary}</span>
                </span>
                <span class="toc-item-meta">
                  <span>${AFTERWORD.readTime}</span>
                  <span class="toc-dynamic"></span>
                </span>
              </a>
            </li>
          </ol>
        </div>

        <div class="toc-group">
          <div class="toc-group-head">
            <h2 class="toc-heading">Справочник читателя</h2>
          </div>
          <div class="toc-ref-grid">
            <a class="ref-card" href="personazhi.html">
              <span class="ref-card-title">Герои и места</span>
              <span class="ref-card-desc">Указатель всех персонажей и уголков Страны чудес с быстрым поиском и переходами в нужные главы.</span>
            </a>
            <a class="ref-card" href="o-knige.html">
              <span class="ref-card-title">О книге и игре слов</span>
              <span class="ref-card-desc">Жизнь Чарльза Доджсона, хронология 1862–1898 годов, таблица английских каламбуров и клавиши для чтения.</span>
            </a>
          </div>
        </div>

        <p class="toc-editorial-note">
          Внутри каждой главы встречаются номерные отметки примечаний — нажмите на цифру, чтобы раскрыть пояснение к кэрролловскому каламбуру или викторианскому обычаю прямо в тексте, не теряя строки. В верхней панели можно выбрать тему («Бумага», «Сепия» или «Ночь»), гарнитуру, размер шрифта и поставить закладку на текущий абзац.
        </p>
      </section>
    </div>`;
}

function buildChapterMain(ch, index) {
  let pCounter = 0;
  const bodyHTML = ch.blocks
    .map((block) => {
      if (block.type === 'p') {
        pCounter += 1;
        const classes = [];
        if (block.opening && !block.text.trim().startsWith('—')) classes.push('is-opening');
        if (block.noIndent || block.opening) classes.push('no-indent');
        const clsAttr = classes.length ? ` class="${classes.join(' ')}"` : '';
        return `        <p id="p-${pCounter}"${clsAttr}>${renderInlineFootnotes(block.text)}</p>`;
      }
      if (block.type === 'break') {
        return `        <div class="scene-break" aria-hidden="true">· · ·</div>`;
      }
      if (block.type === 'verse') {
        const stanzas = block.stanzas
          .map((lines) => {
            const inner = lines
              .map((line, i) => `<span class="verse-line${i % 2 === 1 ? ' verse-line--indent' : ''}">${line}</span>`)
              .join('\n            ');
            return `          <div class="verse-stanza">\n            ${inner}\n          </div>`;
          })
          .join('\n');
        return `        <div class="verse">\n${stanzas}\n        </div>`;
      }
      if (block.type === 'tail') {
        const lines = block.lines
          .map(
            (item) =>
              `          <span class="tail-line" style="padding-left:${item.indent}%;font-size:${item.size}em;">${item.text}</span>`
          )
          .join('\n');
        return `        <figure class="mouse-tail" aria-label="Фигурное стихотворение Мыши в форме извивающегося хвоста">\n${lines}\n        </figure>`;
      }
      return '';
    })
    .join('\n');

  const notesHTML = ch.notes
    .map((note) => `          <li id="fn-${note.n}">${note.text}</li>`)
    .join('\n');

  const castHTML = ch.cast
    .map((person) => `          <a class="cast-chip" href="personazhi.html#${person.id}">${person.name}</a>`)
    .join('\n');

  const prev =
    index === 0
      ? { href: 'index.html', dir: '← Назад', name: 'Оглавление книги' }
      : {
          href: `${CHAPTERS[index - 1].id}.html`,
          dir: `← Глава ${CHAPTERS[index - 1].roman}`,
          name: CHAPTERS[index - 1].title
        };

  const next =
    index === CHAPTERS.length - 1
      ? { href: 'posleslovie.html', dir: 'Далее →', name: AFTERWORD.title }
      : {
          href: `${CHAPTERS[index + 1].id}.html`,
          dir: `Глава ${CHAPTERS[index + 1].roman} →`,
          name: CHAPTERS[index + 1].title
        };

  return `    <article class="article-shell">
      <nav class="breadcrumbs" aria-label="Путь">
        <a href="index.html">Оглавление</a>
        <span aria-hidden="true">/</span>
        <span>Глава ${ch.roman}</span>
      </nav>

      <header class="chapter-header">
        <div class="chapter-vignette">
          ${ILLUSTRATIONS[ch.id].trim()}
        </div>
        <p class="chapter-kicker">Глава ${ch.roman} из XII</p>
        <h1 class="chapter-title">${ch.title}</h1>
        <p class="chapter-original">${ch.original}</p>
        <div class="chapter-meta">
          <span>Время чтения: ${ch.readTime}</span>
          <span aria-hidden="true">·</span>
          <span>Примечаний: ${ch.notes.length}</span>
        </div>
        <div class="chapter-divider" aria-hidden="true"></div>
      </header>

      <blockquote class="chapter-epigraph">
        <p>${ch.epigraph}</p>
      </blockquote>

      <div class="prose">
${bodyHTML}
      </div>

      <div class="chapter-fin" aria-hidden="true">◇ ♥ ◇</div>

      <section class="chapter-notes" aria-labelledby="notes-heading">
        <h2 class="apparatus-title" id="notes-heading">Примечания к главе</h2>
        <ol class="notes-list">
${notesHTML}
        </ol>
      </section>

      <section class="chapter-cast" aria-labelledby="cast-heading">
        <h2 class="apparatus-title" id="cast-heading">Упомянутые герои и места</h2>
        <div class="cast-chips">
${castHTML}
        </div>
      </section>

      <div class="read-toggle-row">
        <button type="button" class="read-toggle-btn" id="read-toggle-btn" aria-pressed="false">Отметить страницу прочитанной</button>
      </div>

      <nav class="pager" aria-label="Переход между главами">
        <a class="pager-link pager-link--prev" href="${prev.href}">
          <span class="pager-dir">${prev.dir}</span>
          <span class="pager-name">${prev.name}</span>
        </a>
        <a class="pager-link pager-link--next" href="${next.href}">
          <span class="pager-dir">${next.dir}</span>
          <span class="pager-name">${next.name}</span>
        </a>
      </nav>
    </article>`;
}

function buildAfterwordMain() {
  let pCounter = 0;
  const sectionsHTML = AFTERWORD.sections
    .map((sec, sIdx) => {
      const paras = sec.paragraphs
        .map((text, pIdx) => {
          pCounter += 1;
          const opening = sIdx === 0 && pIdx === 0 ? ' class="is-opening"' : '';
          return `        <p id="p-${pCounter}"${opening}>${text}</p>`;
        })
        .join('\n');
      return `        <h2>${sec.heading}</h2>\n${paras}`;
    })
    .join('\n\n');

  return `    <article class="article-shell">
      <nav class="breadcrumbs" aria-label="Путь">
        <a href="index.html">Оглавление</a>
        <span aria-hidden="true">/</span>
        <span>Послесловие</span>
      </nav>

      <header class="chapter-header">
        <div class="chapter-vignette">
          ${ILLUSTRATIONS.posleslovie.trim()}
        </div>
        <p class="chapter-kicker">Послесловие</p>
        <h1 class="chapter-title">${AFTERWORD.title}</h1>
        <p class="chapter-original">О создании, печати и судьбе сказки</p>
        <div class="chapter-meta">
          <span>Время чтения: ${AFTERWORD.readTime}</span>
        </div>
        <div class="chapter-divider" aria-hidden="true"></div>
      </header>

      <blockquote class="chapter-epigraph">
        <p>${AFTERWORD.epigraph}</p>
      </blockquote>

      <div class="prose">
${sectionsHTML}
      </div>

      <div class="chapter-fin" aria-hidden="true">❦</div>

      <div class="read-toggle-row">
        <button type="button" class="read-toggle-btn" id="read-toggle-btn" aria-pressed="false">Отметить страницу прочитанной</button>
      </div>

      <nav class="pager" aria-label="Переход между разделами">
        <a class="pager-link pager-link--prev" href="glava-12.html">
          <span class="pager-dir">← Глава XII</span>
          <span class="pager-name">Свидетельствует Алиса</span>
        </a>
        <a class="pager-link pager-link--next" href="personazhi.html">
          <span class="pager-dir">Справочник →</span>
          <span class="pager-name">Герои и места Страны чудес</span>
        </a>
      </nav>
    </article>`;
}

function buildCharactersMain() {
  const pills = [
    `<button type="button" class="pill-btn is-active" data-cast-filter="all" aria-pressed="true">Все</button>`,
    ...CAST_GROUPS.map(
      (g) => `<button type="button" class="pill-btn" data-cast-filter="${g.key}" aria-pressed="false">${g.title}</button>`
    )
  ].join('\n          ');

  const groupsHTML = CAST_GROUPS.map((group) => {
    const cards = group.items
      .map((item) => {
        const links = item.chapters
          .map((chId) => {
            const ch = CHAPTER_BY_ID[chId];
            return ch ? `<a href="${ch.id}.html" title="${escAttr(ch.title)}">Гл. ${ch.roman}</a>` : '';
          })
          .join('');
        return `          <li class="cast-card" id="${item.id}">
            <h3>${item.name}</h3>
            <div class="cast-card-en">${item.en}</div>
            <p>${item.desc}</p>
            <div class="cast-card-links" aria-label="Появляется в главах">${links}</div>
          </li>`;
      })
      .join('\n');

    return `      <section class="cast-group" data-group="${group.key}">
        <h2 class="cast-group-title">${group.title}</h2>
        <ul class="cast-grid">
${cards}
        </ul>
      </section>`;
  }).join('\n\n');

  return `    <div class="article-shell article-shell--wide">
      <nav class="breadcrumbs" aria-label="Путь">
        <a href="index.html">Оглавление</a>
        <span aria-hidden="true">/</span>
        <span>Герои и места</span>
      </nav>

      <header class="chapter-header">
        <p class="chapter-kicker">Словарь издания</p>
        <h1 class="chapter-title">Герои и места Страны чудес</h1>
        <p class="chapter-original">Кто есть кто под землёй — и в каких главах их искать</p>
        <div class="chapter-divider" aria-hidden="true"></div>
      </header>

      <div class="filter-bar">
        <label class="sr-only" for="cast-search">Поиск по имени или описанию</label>
        <input type="search" id="cast-search" class="search-input" placeholder="Найти героя или место, например: Чеширский, крокет, Дина…" autocomplete="off">
        <div class="filter-pills" role="group" aria-label="Фильтр по разделам">
          ${pills}
        </div>
      </div>

${groupsHTML}

      <p class="filter-empty" id="cast-empty" hidden>По вашему запросу ничего не найдено. Попробуйте другое слово или выберите «Все».</p>

      <nav class="pager" aria-label="Навигация">
        <a class="pager-link pager-link--prev" href="index.html">
          <span class="pager-dir">← Книга</span>
          <span class="pager-name">Вернуться к оглавлению</span>
        </a>
        <a class="pager-link pager-link--next" href="o-knige.html">
          <span class="pager-dir">Далее →</span>
          <span class="pager-name">О книге и игре слов</span>
        </a>
      </nav>
    </div>`;
}

function buildAboutMain() {
  const timelineHTML = ABOUT_TIMELINE.map(
    (item) => `          <li><span class="timeline-year">${item.year}</span>${item.text}</li>`
  ).join('\n');

  const punRows = WORDPLAY_TABLE.map(
    (row) => `            <tr>
              <td><a href="${row.chapter}.html">${row.label}</a></td>
              <td><em>${row.en}</em></td>
              <td>${row.meaning}</td>
            </tr>`
  ).join('\n');

  const kbdRows = SHORTCUTS.map(
    (item) => `          <div class="kbd-row">
            <span>${item.desc}</span>
            <kbd>${item.key}</kbd>
          </div>`
  ).join('\n');

  return `    <article class="article-shell">
      <nav class="breadcrumbs" aria-label="Путь">
        <a href="index.html">Оглавление</a>
        <span aria-hidden="true">/</span>
        <span>О книге</span>
      </nav>

      <header class="chapter-header">
        <p class="chapter-kicker">Справочный раздел</p>
        <h1 class="chapter-title">О книге и игре слов</h1>
        <p class="chapter-original">Автор, вехи истории и тайны английских каламбуров</p>
        <div class="chapter-divider" aria-hidden="true"></div>
      </header>

      <div class="prose">
        <h2>Об авторе</h2>
        <p>Под именем Льюиса Кэрролла писал Чарльз Лютвидж Доджсон (1832–1898) — оксфордский математик, логик, изобретатель головоломок и один из лучших портретных фотографов викторианской Англии. Коллеги знали его как сдержанного, аккуратного учёного, автора трактатов по алгебре и символической логике; дети же открывали в нём неиссякаемого выдумщика, готового часами сочинять сказки, шифрованные письма и настольные игры.</p>

        <h2>Основные даты</h2>
        <ul class="timeline">
${timelineHTML}
        </ul>

        <h2>Каламбуры оригинала</h2>
        <p>Половина обаяния «Алисы» строится на омофонах — словах, которые звучат одинаково, но значат разное. Перенести такую двойную игру в другой язык без потерь почти невозможно, поэтому самые любопытные находки вынесены и в примечания к главам, и в эту краткую таблицу.</p>
        <div class="table-scroll">
          <table class="editorial-table">
            <thead>
              <tr>
                <th>Глава</th>
                <th>В оригинале</th>
                <th>Смысл игры</th>
              </tr>
            </thead>
            <tbody>
${punRows}
            </tbody>
          </table>
        </div>

        <h2>Об этом издании</h2>
        <p>Все двенадцать глав разбиты на отдельные страницы чтения, к ним добавлены послесловие, словарь персонажей и примечания к каждой главе. Английский текст 1865 года давно перешёл в общественное достояние; представленный русский текст является самостоятельным литературным переложением, выполненным специально для этого издания с бережной опорой на сюжет, интонацию и стихи подлинника.</p>
        <p>Ваша тема оформления, размер и гарнитура шрифта, межстрочный интервал, ширина колонки, прочитанные главы и точные абзацные закладки сохраняются локально в браузере и не требуют подключения к учётным записям.</p>

        <h2>Горячие клавиши</h2>
        <div class="kbd-grid">
${kbdRows}
        </div>
      </div>

      <nav class="pager" aria-label="Навигация">
        <a class="pager-link pager-link--prev" href="personazhi.html">
          <span class="pager-dir">← Справочник</span>
          <span class="pager-name">Герои и места</span>
        </a>
        <a class="pager-link pager-link--next" href="glava-01.html">
          <span class="pager-dir">К первой главе →</span>
          <span class="pager-name">Вниз по кроличьей норе</span>
        </a>
      </nav>
    </article>`;
}

/* Assemble all 16 pages */
const pages = [
  {
    id: 'index',
    kind: 'cover',
    docTitle: 'Алиса в Стране чудес — Льюис Кэрролл',
    shortTitle: 'Оглавление',
    description: 'Льюис Кэрролл. «Алиса в Стране чудес» — удобное многостраничное издание с двенадцатью главами, послесловием, словарём героев, примечаниями и тремя темами для чтения.',
    headerLocation: 'Льюис Кэрролл · 1865',
    mainHTML: buildIndexMain()
  },
  ...CHAPTERS.map((ch, idx) => ({
    id: ch.id,
    kind: 'reading',
    docTitle: `Глава ${ch.roman}. ${ch.title} — Алиса в Стране чудес`,
    shortTitle: `Глава ${ch.roman}. ${ch.title}`,
    description: ch.summary,
    headerLocation: `Глава ${ch.roman} · ${ch.title}`,
    mainHTML: buildChapterMain(ch, idx)
  })),
  {
    id: 'posleslovie',
    kind: 'reading',
    docTitle: 'Послесловие. Золотой полдень — Алиса в Стране чудес',
    shortTitle: 'Послесловие. Золотой полдень',
    description: AFTERWORD.summary,
    headerLocation: 'Послесловие · Золотой полдень',
    mainHTML: buildAfterwordMain()
  },
  {
    id: 'personazhi',
    kind: 'reference',
    docTitle: 'Герои и места — Алиса в Стране чудес — Льюис Кэрролл',
    shortTitle: 'Герои и места',
    description: 'Полный словарь героев и ключевых мест «Алисы в Стране чудес» с быстрым поиском и переходами по главам.',
    headerLocation: 'Словарь · Герои и места',
    mainHTML: buildCharactersMain()
  },
  {
    id: 'o-knige',
    kind: 'reference',
    docTitle: 'О книге и игре слов — Алиса в Стране чудес — Льюис Кэрролл',
    shortTitle: 'О книге',
    description: 'Об авторе, истории создания, хронологии и английской игре слов в «Алисе в Стране чудес».',
    headerLocation: 'Справка · О книге',
    mainHTML: buildAboutMain()
  }
];

fs.mkdirSync(PUBLIC_DIR, { recursive: true });
fs.mkdirSync(SRC_DIR, { recursive: true });

for (const page of pages) {
  if (page.id === 'index') {
    const rootHTML = renderShell({ ...page, isRootEntry: true });
    fs.writeFileSync(path.join(ROOT, 'index.html'), rootHTML, 'utf8');
  } else {
    const standaloneHTML = renderShell({ ...page, isRootEntry: false });
    fs.writeFileSync(path.join(PUBLIC_DIR, `${page.id}.html`), standaloneHTML, 'utf8');
  }
}

/* Prepare pure-vanilla CSS & JS entry consumed when bundling index.html */
const bookCSS = fs.readFileSync(path.join(PUBLIC_DIR, 'assets', 'book.css'), 'utf8');
const readerJS = fs.readFileSync(path.join(PUBLIC_DIR, 'assets', 'reader.js'), 'utf8');

const registry = Object.fromEntries(
  pages.map((p) => [
    p.id,
    {
      id: p.id,
      kind: p.kind,
      docTitle: p.docTitle,
      shortTitle: p.shortTitle,
      headerLocation: p.headerLocation,
      mainHTML: p.mainHTML
    }
  ])
);

const safeRegistryJSON = JSON.stringify(registry).replace(/<\/script/gi, '<\\/script');

fs.writeFileSync(path.join(SRC_DIR, 'vanilla-book.css'), bookCSS, 'utf8');
fs.writeFileSync(
  path.join(SRC_DIR, 'vanilla-book.js'),
  `window.__ALICE_PAGES__ = ${safeRegistryJSON};\n${readerJS}`,
  'utf8'
);

console.log(`Generated ${pages.length} standalone book pages successfully.`);
