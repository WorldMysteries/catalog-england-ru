import {
  FULL_PAGES,
  HERO_SVG_HTML,
  PAGE_META_MAP,
  TOC_GROUPS,
  TOTAL_READING_CHAPTERS,
  getPrevNext
} from './index';
import type { BookPageFull } from './types';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderHeaderHtml(currentSlug: string, page: BookPageFull | null): string {
  const counterHtml =
    page && page.order
      ? `<span class="page-counter" aria-label="Положение в книге">${page.order} / ${page.totalChapters}</span>`
      : '';

  const bookmarkBtnHtml =
    page && page.isReadingPage
      ? `
      <button type="button" class="ctrl-btn" id="bookmark-toggle" aria-pressed="false" title="Сохранить закладку">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
        </svg>
        <span class="ctrl-label">Закладка</span>
      </button>`
      : '';

  return `
    <div class="reading-progress-track" aria-hidden="true">
      <div class="reading-progress-fill" id="progress-fill"></div>
    </div>

    <header class="site-header">
      <div class="header-inner">
        <div class="brand-group">
          <a class="brand-link" href="oglavlenie.html">
            <svg class="brand-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
            <span>Школа злословия</span>
          </a>
          <nav class="header-nav" aria-label="Разделы издания">
            <a href="oglavlenie.html" ${currentSlug === 'oglavlenie' ? 'aria-current="page"' : ''}>Оглавление</a>
            <a href="personazhi.html" ${currentSlug === 'personazhi' ? 'aria-current="page"' : ''}>Герои и места</a>
            <a href="o-piese.html" ${currentSlug === 'o-piese' ? 'aria-current="page"' : ''}>О пьесе</a>
          </nav>
        </div>

        <div class="header-controls">
          ${counterHtml}
          <button type="button" class="ctrl-btn" data-drawer-open="true" aria-label="Открыть содержание">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <line x1="4" y1="7" x2="20" y2="7" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="17" x2="14" y2="17" />
            </svg>
            <span class="ctrl-label">Содержание</span>
          </button>
          ${bookmarkBtnHtml}
          <div class="font-group" role="group" aria-label="Размер шрифта">
            <button type="button" class="font-btn" id="font-dec" title="Уменьшить шрифт" aria-label="Уменьшить шрифт">A−</button>
            <button type="button" class="font-btn" id="font-inc" title="Увеличить шрифт" aria-label="Увеличить шрифт">A+</button>
          </div>
          <div class="theme-pills" role="group" aria-label="Тема чтения">
            <button type="button" class="theme-dot" data-set-theme="light" title="Светлая бумага" aria-label="Светлая тема">А</button>
            <button type="button" class="theme-dot" data-set-theme="sepia" title="Тёплая сепия" aria-label="Сепия">А</button>
            <button type="button" class="theme-dot" data-set-theme="dark" title="Ночной режим" aria-label="Тёмная тема">А</button>
          </div>
        </div>
      </div>
    </header>
  `;
}

export function renderDrawerHtml(currentSlug: string): string {
  const groupsHtml = TOC_GROUPS.map((group) => {
    const items = group.slugs
      .map((slug) => {
        const item = PAGE_META_MAP[slug];
        if (!item) return '';
        const isCurrent = item.slug === currentSlug;
        return `
          <li>
            <a class="drawer-link ${isCurrent ? 'is-current' : ''}" href="${item.file}" data-page-slug="${item.slug}">
              <span>${escapeHtml(item.shortTitle)}</span>
              <span class="drawer-status">${escapeHtml(item.readingTime)}</span>
            </a>
          </li>`;
      })
      .join('');

    return `
      <p class="drawer-group-label">${escapeHtml(group.title)}</p>
      <ul class="drawer-links">${items}</ul>
    `;
  }).join('');

  return `
    <div class="drawer-backdrop" id="drawer-backdrop"></div>
    <aside class="toc-drawer" id="toc-drawer" aria-hidden="true" aria-label="Содержание издания">
      <div class="drawer-head">
        <h2 class="drawer-title">Содержание</h2>
        <button type="button" class="drawer-close" data-drawer-close="true" aria-label="Закрыть содержание">&times;</button>
      </div>
      <div class="drawer-body">
        <p class="drawer-group-label">Издание</p>
        <ul class="drawer-links">
          <li>
            <a class="drawer-link ${currentSlug === 'oglavlenie' ? 'is-current' : ''}" href="oglavlenie.html">
              <span>Обложка и оглавление</span>
              <span class="drawer-status">главная</span>
            </a>
          </li>
        </ul>
        ${groupsHtml}
      </div>
    </aside>
  `;
}

export function renderFooterHtml(): string {
  return `
    <footer class="site-footer">
      <div class="footer-inner">
        <p><strong>«Школа злословия»</strong> (<em>The School for Scandal</em>) — Ричард Бринсли Шеридан, 1777. Полное читальное издание комедии в пяти действиях с прологом, эпилогом, заметками на полях и справочником действующих лиц.</p>
        <p>Оригинальный английский текст находится в общественном достоянии; представленное издание включает живое русское литературное переложение сцен, исторический комментарий и аппарат примечаний. Выбранная тема оформления, размер шрифта и закладка сохраняются локально в вашем браузере.</p>
        <nav class="footer-nav" aria-label="Навигация в подвале">
          <a href="oglavlenie.html">Оглавление</a>
          <a href="prolog.html">Начало чтения</a>
          <a href="dejstvie-4-3.html">Сцена с ширмой</a>
          <a href="personazhi.html">Герои и места</a>
          <a href="o-piese.html">О пьесе</a>
        </nav>
      </div>
    </footer>

    <div class="fn-popover" id="fn-popover" role="dialog" aria-live="polite" aria-label="Примечание">
      <div class="fn-popover-head">
        <span class="fn-popover-title">Примечание</span>
        <button type="button" class="fn-popover-close" aria-label="Закрыть примечание">&times;</button>
      </div>
      <div class="fn-popover-body"></div>
    </div>

    <div class="reader-toast" id="reader-toast" role="status" aria-live="polite"></div>
  `;
}

export function renderCoverMainHtml(): string {
  const groupsMarkup = TOC_GROUPS.map((group) => {
    const cards = group.slugs
      .map((slug) => {
        const meta = PAGE_META_MAP[slug];
        if (!meta) return '';
        const orderLabel = meta.order ? `Часть ${meta.order}` : 'справочник';
        return `
          <li>
            <a class="toc-card" href="${meta.file}" data-page-slug="${meta.slug}">
              <div>
                <div class="toc-card-head">
                  <span class="toc-tag">${escapeHtml(meta.tag)}</span>
                  <span class="toc-read-badge">✓ прочитано</span>
                </div>
                <span class="toc-card-title">${escapeHtml(meta.title)}</span>
                <span class="toc-card-desc">${escapeHtml(meta.summary)}</span>
              </div>
              <div class="toc-card-meta">
                <span>${orderLabel}</span>
                <span>${escapeHtml(meta.readingTime)}</span>
              </div>
            </a>
          </li>
        `;
      })
      .join('');

    return `
      <section class="toc-group" data-group="${group.id}">
        <h2 class="toc-group-title">
          <span>${escapeHtml(group.title)}</span>
          <span class="toc-group-sub">${escapeHtml(group.subtitle)}</span>
        </h2>
        <ol class="toc-list">${cards}</ol>
      </section>
    `;
  }).join('');

  return `
    <main class="page-main">
      <section class="cover-hero">
        <div>
          <p class="cover-author">Ричард Бринсли Шеридан · 1777</p>
          <h1 class="cover-title">Школа злословия</h1>
          <p class="cover-lead">
            Комедия нравов в пяти действиях: от утренней фабрики слухов в уборной леди Снируэлл до аукциона фамильных портретов и знаменитой сцены у ширмы — семнадцать разделов чтения, словарь говорящих имён, интерактивные примечания, закладки и три спокойные темы для глаз.
          </p>
          <blockquote class="cover-quote">
            <p>«Кому нужна школа злословия? О, право же, не нашему свету: в этом искусстве каждый в Лондоне — уже магистр без наставника!»</p>
          </blockquote>
          <div class="cover-actions">
            <a class="btn-primary" href="prolog.html">Начать чтение →</a>
            <a class="btn-secondary" href="personazhi.html">Герои и места</a>
            <a class="btn-secondary" href="o-piese.html">О пьесе</a>
          </div>
          <a class="bookmark-resume" id="bookmark-resume-link" href="prolog.html" hidden>
            <span>Продолжить с закладки:</span>
            <strong data-bookmark-title></strong>
            <span>→</span>
          </a>
          <div class="cover-stats">
            <span id="reading-stats-count" data-total-chapters="${TOTAL_READING_CHAPTERS}">Прочитано разделов: 0 из ${TOTAL_READING_CHAPTERS}</span>
            <span>·</span>
            <span>Перелистывание клавишами ← и →</span>
          </div>
        </div>

        <figure class="cover-illustration">
          ${HERO_SVG_HTML}
          <figcaption class="cover-caption">Театр Друри-Лейн, ширма в библиотеке Джозефа и перо сатирика (1777)</figcaption>
        </figure>
      </section>

      <section class="toc-section" id="toc" aria-label="Оглавление комедии">
        ${groupsMarkup}
        <p class="toc-footnote">
          Разделение на сцены следует авторскому построению пятиактной комедии и дополнено прологом Дэвида Гаррика, эпилогом Джорджа Колмана, примечаниями к реалиям георгианского Лондона и разбором каждой сцены на полях.
        </p>
      </section>
    </main>
  `;
}

export function renderReadingMainHtml(page: BookPageFull): string {
  const { prev, next } = getPrevNext(page.slug);

  const metaSettingHtml = page.setting
    ? `<div class="scene-meta-row"><span class="scene-meta-label">Место действия:</span> <span class="scene-meta-value">${escapeHtml(page.setting)}</span></div>`
    : '';

  const metaCharsHtml =
    page.characters && page.characters.length > 0
      ? `<div class="scene-meta-row">
          <span class="scene-meta-label">В сцене действуют:</span>
          <div class="character-chips">
            ${page.characters
              .map(
                (ch) =>
                  `<a class="char-chip" href="personazhi.html#${escapeHtml(ch.id)}">${escapeHtml(ch.name)}</a>`
              )
              .join('')}
          </div>
        </div>`
      : '';

  const metaBoxHtml =
    metaSettingHtml || metaCharsHtml
      ? `<div class="scene-meta-box">
          ${metaSettingHtml}
          ${metaCharsHtml}
          <div class="scene-meta-row"><span class="scene-meta-label">Время чтения:</span> <span class="scene-meta-value">~${escapeHtml(page.readingTime)}</span></div>
        </div>`
      : '';

  const footnotesHtml =
    page.footnotes && page.footnotes.length > 0
      ? `<section class="footnotes-section" aria-label="Примечания к сцене">
          <h2 class="footnotes-title">Примечания к сцене</h2>
          <ol class="footnotes-list">
            ${page.footnotes
              .map((note, idx) => `<li id="fn-note-${idx + 1}">${note}</li>`)
              .join('')}
          </ol>
        </section>`
      : '';

  const prevCardHtml = prev
    ? `<a class="chapter-nav-card is-prev" href="${prev.file}">
        <span class="chapter-nav-dir">← Назад</span>
        <span class="chapter-nav-title">${escapeHtml(prev.shortTitle)}</span>
        <span class="chapter-nav-sub">${escapeHtml(prev.eyebrow)}</span>
      </a>`
    : `<span class="chapter-nav-card is-prev is-empty" aria-hidden="true"></span>`;

  const nextCardHtml = next
    ? `<a class="chapter-nav-card is-next" href="${next.file}">
        <span class="chapter-nav-dir">Далее →</span>
        <span class="chapter-nav-title">${escapeHtml(next.shortTitle)}</span>
        <span class="chapter-nav-sub">${escapeHtml(next.eyebrow)}</span>
      </a>`
    : `<a class="chapter-nav-card is-next" href="oglavlenie.html">
        <span class="chapter-nav-dir">К началу →</span>
        <span class="chapter-nav-title">Оглавление</span>
        <span class="chapter-nav-sub">Вернуться на главную страницу</span>
      </a>`;

  return `
    <main class="page-main">
      <article class="reader-article">
        <header class="article-header">
          <nav class="article-breadcrumb" aria-label="Путь чтения">
            <a href="oglavlenie.html">Оглавление</a>
            <span aria-hidden="true">/</span>
            <span>${escapeHtml(page.eyebrow)}</span>
          </nav>
          <p class="article-eyebrow">${escapeHtml(page.eyebrow)}</p>
          <h1 class="article-title">${escapeHtml(page.title)}</h1>
          ${metaBoxHtml}
        </header>

        <div class="article-body">
          ${page.bodyHtml}
        </div>

        ${footnotesHtml}

        <nav class="chapter-nav" aria-label="Переход между сценами">
          ${prevCardHtml}
          ${nextCardHtml}
        </nav>
      </article>
    </main>
  `;
}

export function buildStandaloneHtmlDocument(slug: string): string {
  const isCover = slug === 'oglavlenie';
  const page = isCover ? null : FULL_PAGES[slug];
  const title = isCover
    ? 'Школа злословия — Ричард Бринсли Шеридан'
    : `${page?.shortTitle || ''} — Школа злословия — Ричард Бринсли Шеридан`;
  const description = isCover
    ? 'Комедия нравов Ричарда Бринсли Шеридана «Школа злословия» (1777): пролог, пять действий по сценам, эпилог, действующие лица и примечания.'
    : page?.summary || '';
  const fileName = isCover ? 'oglavlenie.html' : page?.file || `${slug}.html`;
  const pageTitle = isCover ? 'Оглавление' : page?.shortTitle || title;
  const isReading = isCover ? 'false' : String(Boolean(page?.isReadingPage));

  const mainHtml = isCover ? renderCoverMainHtml() : page ? renderReadingMainHtml(page) : '';

  return `<!DOCTYPE html>
<html lang="ru" data-theme="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Inter:wght@400;500;600;700&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;0,7..72,700;1,7..72,400&display=swap" rel="stylesheet">
  <script>
    (function () {
      try {
        var t = localStorage.getItem('sheridan_theme');
        if (t === 'sepia' || t === 'dark' || t === 'light') {
          document.documentElement.setAttribute('data-theme', t);
        }
        var f = parseInt(localStorage.getItem('sheridan_font_size'), 10);
        if (!isNaN(f) && f >= 15 && f <= 23) {
          document.documentElement.style.setProperty('--reader-size', f + 'px');
        }
      } catch (e) {}
    })();
  </script>
  <link rel="stylesheet" href="assets/reader.css">
</head>
<body data-sheridan-page="${escapeHtml(slug)}" data-page-slug="${escapeHtml(slug)}" data-page-file="${escapeHtml(fileName)}" data-page-title="${escapeHtml(pageTitle)}" data-reading-page="${isReading}">
  ${renderHeaderHtml(slug, page)}
  ${renderDrawerHtml(slug)}
  ${mainHtml}
  ${renderFooterHtml()}
  <script src="assets/reader.js" defer></script>
</body>
</html>
`;
}
