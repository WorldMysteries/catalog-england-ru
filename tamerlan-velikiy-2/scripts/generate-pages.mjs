import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PART1_CHAPTERS } from './data/part1.mjs';
import { PART2_CHAPTERS } from './data/part2.mjs';
import {
  AFTERWORD_CHAPTER,
  DICTIONARY_SECTIONS,
  COMPARISON_ROWS,
  buildAtlasSvg
} from './data/reference.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');

const ALL_CHAPTERS = [...PART1_CHAPTERS, ...PART2_CHAPTERS, AFTERWORD_CHAPTER];

const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const stripTags = (s = '') =>
  String(s)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();

function countWords(text) {
  const clean = stripTags(text);
  return clean ? clean.split(/\s+/).length : 0;
}

function chapterReadingMinutes(ch) {
  let words = 0;
  for (const sc of ch.scenes) {
    for (const p of sc.paragraphs || []) words += countWords(p);
    for (const p of sc.paragraphsAfter || []) words += countWords(p);
    for (const ex of [...(sc.excerpts || []), ...(sc.excerptsAfter || [])]) {
      for (const sp of ex.ru || []) {
        if (sp.prose) words += countWords(sp.prose);
        if (sp.lines) words += countWords(sp.lines.join(' '));
      }
    }
    if (sc.note) words += countWords(sc.note.text);
    if (sc.timeline) for (const t of sc.timeline) words += countWords(t.text);
    if (sc.dramatis) words += sc.dramatis.length * 6;
  }
  return Math.max(3, Math.round(words / 165));
}

function pluralMin(n) {
  return `${n} мин чтения`;
}

// Компактные векторные иконки (строгий единый штрих 1.7)
const ICONS = {
  crown: `<svg class="brand__mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M3 17 5 7l4.5 4.5L12 5l2.5 6.5L19 7l2 10H3Z"/><path d="M3 20h18" stroke-linecap="round"/></svg>`,
  menu: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h11"/></svg>`,
  close: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>`,
  search: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
  bookmark: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path data-bm-fill d="M6 4h12a1 1 0 0 1 1 1v15l-7-4-7 4V5a1 1 0 0 1 1-1Z"/></svg>`,
  bookmarkSm: `<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path data-bm-fill d="M6 4h12a1 1 0 0 1 1 1v15l-7-4-7 4V5a1 1 0 0 1 1-1Z"/></svg>`,
  copy: `<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="1.5"/><path d="M5 15V5.5A1.5 1.5 0 0 1 6.5 4H15"/></svg>`,
  up: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>`
};

const FOUC_SCRIPT = `<script>(function(){try{var p=JSON.parse(localStorage.getItem('tamburlaine.v1.prefs')||'{}');var r=document.documentElement;if(p.theme==='sepia'||p.theme==='night'||p.theme==='paper')r.setAttribute('data-theme',p.theme);if(p.font==='sans')r.setAttribute('data-font','sans');if(p.leading==='relaxed')r.setAttribute('data-leading','relaxed');if(p.measure==='narrow'||p.measure==='wide')r.setAttribute('data-measure',p.measure);var sz=[16,17.5,19,21,23];if(typeof p.sizeIdx==='number'&&sz[p.sizeIdx])r.style.setProperty('--read-size',sz[p.sizeIdx]+'px');}catch(e){}})();</script>`;

function renderDrawer(activeId) {
  const renderList = (items) =>
    items
      .map(
        (ch) => `<li><a class="drawer-link" href="${ch.id}.html" data-chapter-link="${ch.id}"${
          activeId === ch.id ? ' aria-current="page"' : ''
        }><span class="drawer-link__num">${esc(ch.num)}</span><span class="drawer-link__text">${esc(
          ch.shortTitle
        )}</span><span class="drawer-link__check" aria-hidden="true">✓</span></a></li>`
      )
      .join('\n          ');

  const refLinks = [
    ['index', 'index.html', 'Титул и оглавление'],
    ['personazhi', 'personazhi.html', 'Герои, цари и места'],
    ['karta', 'karta.html', 'Карта походов и три шатра'],
    ['o-knige', 'o-knige.html', 'О трагедии и издании'],
    ['zakladki', 'zakladki.html', 'Закладки и прогресс'],
    ['poisk', 'poisk.html', 'Поиск по изданию']
  ];

  return `  <div class="backdrop" id="ui-backdrop" hidden></div>
  <aside class="toc-drawer" id="toc-drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title" hidden>
    <div class="toc-drawer__head">
      <h2 class="toc-drawer__title" id="drawer-title">Оглавление</h2>
      <button type="button" class="icon-btn" id="drawer-close" aria-label="Закрыть оглавление">${ICONS.close}</button>
    </div>
    <div class="toc-drawer__progress">
      <div data-read-count>Прочитано 0 из ${ALL_CHAPTERS.length} (0%)</div>
      <div class="mini-meter" aria-hidden="true"><div class="mini-meter__fill" data-read-meter></div></div>
    </div>
    <nav class="toc-drawer__body" aria-label="Полное оглавление издания">
      <div class="drawer-group">
        <div class="drawer-group__title">Часть первая · 1587</div>
        <ul class="drawer-list">
          ${renderList(PART1_CHAPTERS)}
        </ul>
      </div>
      <div class="drawer-group">
        <div class="drawer-group__title">Часть вторая · 1587–1588</div>
        <ul class="drawer-list">
          ${renderList(PART2_CHAPTERS)}
        </ul>
      </div>
      <div class="drawer-group">
        <div class="drawer-group__title">Послесловие</div>
        <ul class="drawer-list">
          ${renderList([AFTERWORD_CHAPTER])}
        </ul>
      </div>
      <div class="drawer-group">
        <div class="drawer-group__title">Справочник и чтение</div>
        <ul class="drawer-list">
          ${refLinks
            .map(
              ([id, href, label]) =>
                `<li><a class="drawer-link" href="${href}"${activeId === id ? ' aria-current="page"' : ''}><span class="drawer-link__text">${esc(
                  label
                )}</span>${id === 'zakladki' ? '<span class="icon-btn__count" data-bm-count hidden>0</span>' : ''}</a></li>`
            )
            .join('\n          ')}
        </ul>
      </div>
    </nav>
  </aside>`;
}

function renderSettingsPopover() {
  return `  <div class="settings-popover" id="settings-popover" role="dialog" aria-label="Настройки чтения" hidden>
    <div>
      <div class="settings-group__label"><span>Тема оформления</span></div>
      <div class="seg">
        <button type="button" class="seg__btn" data-set-theme="paper" aria-pressed="true"><span class="theme-swatch theme-swatch--paper" aria-hidden="true"></span>Бумага</button>
        <button type="button" class="seg__btn" data-set-theme="sepia" aria-pressed="false"><span class="theme-swatch theme-swatch--sepia" aria-hidden="true"></span>Сепия</button>
        <button type="button" class="seg__btn" data-set-theme="night" aria-pressed="false"><span class="theme-swatch theme-swatch--night" aria-hidden="true"></span>Ночь</button>
      </div>
    </div>
    <div>
      <div class="settings-group__label"><span>Размер шрифта</span><span class="settings-group__value" id="pref-size-val">19 пкс</span></div>
      <div class="seg">
        <button type="button" class="seg__btn" id="pref-size-dec" aria-label="Уменьшить шрифт">А−</button>
        <button type="button" class="seg__btn" id="pref-size-inc" aria-label="Увеличить шрифт">А+</button>
      </div>
    </div>
    <div>
      <div class="settings-group__label"><span>Гарнитура</span></div>
      <div class="seg">
        <button type="button" class="seg__btn" data-set-font="serif" aria-pressed="true" style="font-family:var(--font-serif)">Антиква</button>
        <button type="button" class="seg__btn" data-set-font="sans" aria-pressed="false" style="font-family:var(--font-sans)">Гротеск</button>
      </div>
    </div>
    <div>
      <div class="settings-group__label"><span>Интервал и ширина</span></div>
      <div class="seg" style="margin-bottom:6px">
        <button type="button" class="seg__btn" data-set-leading="normal" aria-pressed="true">Обычный</button>
        <button type="button" class="seg__btn" data-set-leading="relaxed" aria-pressed="false">Просторный</button>
      </div>
      <div class="seg">
        <button type="button" class="seg__btn" data-set-measure="narrow" aria-pressed="false">Узко</button>
        <button type="button" class="seg__btn" data-set-measure="normal" aria-pressed="true">Средне</button>
        <button type="button" class="seg__btn" data-set-measure="wide" aria-pressed="false">Широко</button>
      </div>
    </div>
    <label class="settings-toggle">
      <span>Оригинал 1590 г. рядом</span>
      <input type="checkbox" id="pref-parallel">
    </label>
    <button type="button" class="settings-reset" id="pref-reset">Сбросить настройки</button>
  </div>`;
}

function renderSearchModal() {
  return `  <div class="search-modal" id="search-modal" role="dialog" aria-modal="true" aria-label="Поиск по изданию" hidden>
    <div class="search-modal__bar">
      ${ICONS.search}
      <input type="search" class="search-modal__input" id="search-modal-input" placeholder="Поиск по актам, цитатам, героям и местам…" autocomplete="off">
      <button type="button" class="icon-btn" id="search-modal-close" aria-label="Закрыть поиск">${ICONS.close}</button>
    </div>
    <div class="search-modal__results" id="search-modal-results"></div>
    <div class="search-modal__foot">
      <span><kbd class="kbd">Enter</kbd> — все результаты · <kbd class="kbd">Esc</kbd> — закрыть</span>
      <a href="poisk.html">Открыть страницу поиска →</a>
    </div>
  </div>`;
}

function renderLayout({
  id,
  kind = 'page',
  title,
  shortTitle,
  description,
  headerCenter = '',
  isChapter = false,
  isRootIndex = false,
  preScripts = [],
  extraScripts = [],
  mainHtml
}) {
  // Для корневого index.html используем ссылки от корня или относительные (проверим сборкой Vite)
  const assetPrefix = isRootIndex ? '/' : '';
  const navItems = [
    ['index', 'index.html', 'Оглавление'],
    ['personazhi', 'personazhi.html', 'Герои и места'],
    ['karta', 'karta.html', 'Карта'],
    ['o-knige', 'o-knige.html', 'О трагедии']
  ];

  const centerMarkup = isChapter
    ? `<div class="header-chapter" id="header-chapter" aria-hidden="true">${esc(headerCenter || shortTitle)}</div>`
    : `<nav class="header-nav" aria-label="Основные разделы">
        ${navItems
          .map(([nid, href, label]) => `<a href="${href}"${id === nid ? ' aria-current="page"' : ''}>${label}</a>`)
          .join('\n        ')}
      </nav>`;

  const bmHeaderBtn = isChapter
    ? `<button type="button" class="icon-btn" id="header-bm-btn" data-bm-toggle data-bm-key="page:${id}" data-bm-href="${id}.html" data-bm-title="${esc(
        shortTitle
      )}" data-bm-kind="Глава" aria-pressed="false" aria-label="Добавить главу в закладки" title="В закладки (клавиша B)">${ICONS.bookmark}</button>`
    : '';

  return `<!doctype html>
<html lang="ru" data-theme="paper">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f6f2e9">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="icon" type="image/svg+xml" href="${assetPrefix}favicon.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Inter:wght@400;500;600&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,500;0,7..72,600;1,7..72,400&display=swap">
  ${FOUC_SCRIPT}
  <link rel="stylesheet" href="${assetPrefix}css/edition.css">
</head>
<body data-page="${esc(id)}" data-kind="${esc(kind)}" data-title="${esc(shortTitle || title)}">
  <a class="skip-link" href="#main">Перейти к тексту</a>
  <div class="progress-ribbon" aria-hidden="true"><div class="progress-ribbon__bar" id="progress-bar"></div></div>

  <header class="site-header">
    <div class="site-header__inner">
      <div class="header-left">
        <button type="button" class="icon-btn" id="drawer-btn" aria-expanded="false" aria-controls="toc-drawer" aria-label="Открыть оглавление" title="Оглавление">
          ${ICONS.menu}
          ${isChapter ? '<span class="icon-btn__label">Главы</span>' : ''}
        </button>
        <a class="brand" href="index.html">${ICONS.crown}<span>Тамерлан Великий</span></a>
      </div>
      ${centerMarkup}
      <div class="header-tools">
        <a class="icon-btn" href="poisk.html" data-open-search aria-label="Поиск по изданию" title="Поиск (клавиша /)">${ICONS.search}</a>
        ${bmHeaderBtn}
        <a class="icon-btn${isChapter ? ' icon-btn--bm-list' : ''}" href="zakladki.html" aria-label="Закладки и прогресс" title="Закладки и прогресс"${id === 'zakladki' ? ' aria-current="page"' : ''}>
          ${isChapter ? '<span class="icon-btn__label">Закладки</span>' : ICONS.bookmark}
          <span class="icon-btn__count" data-bm-count hidden>0</span>
        </a>
        <button type="button" class="icon-btn icon-btn--aa" id="settings-btn" aria-expanded="false" aria-controls="settings-popover" aria-label="Настройки чтения" title="Тема и шрифт">Аа</button>
      </div>
    </div>
  </header>

${renderSettingsPopover()}
${renderDrawer(id)}
${renderSearchModal()}

  <main id="main">
${mainHtml}
  </main>

  <button type="button" class="to-top" id="to-top" aria-label="Наверх" title="В начало страницы">${ICONS.up}</button>

  <footer class="site-footer">
    <div class="site-footer__inner">
      <div>
        <p><strong>«Тамерлан Великий»</strong> (<em>Tamburlaine the Great</em>) — Кристофер Марло, 1587–1588; первое печатное издание — Лондон, 1590. Многостраничное комментированное издание-путеводитель по обеим частям трагедии.</p>
        <p>Английский оригинал (по редакции Александра Дайса) находится в общественном достоянии. Страницы содержат подробное посценное изложение, новые редакционные переводы ключевых сцен и монологов с параллельным оригиналом 1590 года и комментарий; перевод 1961 года (Э.&nbsp;Л.&nbsp;Линецкая, Е.&nbsp;Г.&nbsp;Полонская) не воспроизводится. Тема, шрифт, прогресс и закладки сохраняются в вашем браузере и работают автономно.</p>
      </div>
      <ul class="footer-links" aria-label="Навигация в подвале">
        <li><a href="index.html">Оглавление</a></li>
        <li><a href="prolog-1.html">Начало чтения</a></li>
        <li><a href="personazhi.html">Герои и места</a></li>
        <li><a href="karta.html">Карта походов</a></li>
        <li><a href="o-knige.html">О трагедии</a></li>
        <li><a href="zakladki.html">Закладки</a></li>
        <li><a href="poisk.html">Поиск</a></li>
      </ul>
    </div>
  </footer>

  ${preScripts.map((s) => `<script src="${assetPrefix}${s}" defer></script>`).join('\n  ')}
  <script src="${assetPrefix}js/edition.js" defer></script>
  ${extraScripts.map((s) => `<script src="${assetPrefix}${s}" defer></script>`).join('\n  ')}
</body>
</html>
`;
}

function renderSpeechList(list) {
  return list
    .map((sp) => {
      if (sp.stage) return `<p class="stage-dir">[${esc(sp.stage)}]</p>`;
      if (sp.prose) {
        return `<div class="speech">${sp.speaker ? `<span class="speaker">${esc(sp.speaker)}</span>` : ''}<p class="excerpt__prose">${esc(sp.prose)}</p></div>`;
      }
      return `<div class="speech">${sp.speaker ? `<span class="speaker">${esc(sp.speaker)}</span>` : ''}<p class="verse">${sp.lines
        .map((ln) => `<span>${esc(ln)}</span>`)
        .join('')}</p></div>`;
    })
    .join('\n              ');
}

function renderExcerpt(ex, chapterId, chapterShort) {
  const hasEn = Array.isArray(ex.en) && ex.en.length > 0;
  return `          <figure class="excerpt" id="${esc(ex.id)}" data-view="ru" data-has-en="${hasEn}">
            <figcaption class="excerpt__head">
              <span class="excerpt__label">${esc(ex.label)}<span class="excerpt__ref">· ${esc(ex.ref)}</span></span>
              <span class="excerpt__controls">
                ${
                  hasEn
                    ? `<button type="button" class="excerpt__mode" data-excerpt-mode="ru" aria-pressed="true">Перевод</button>
                <button type="button" class="excerpt__mode" data-excerpt-mode="both" aria-pressed="false">Рядом</button>
                <button type="button" class="excerpt__mode" data-excerpt-mode="en" aria-pressed="false">1590</button>`
                    : ''
                }
                <button type="button" class="excerpt__mode" data-copy-excerpt aria-label="Скопировать цитату" title="Скопировать цитату">${ICONS.copy}</button>
                <button type="button" class="bm-inline" style="width:27px;height:27px;margin:0" data-bm-toggle data-bm-key="sec:${chapterId}#${esc(
                  ex.id
                )}" data-bm-href="${chapterId}.html#${esc(ex.id)}" data-bm-title="${esc(
                  ex.label + ' — ' + chapterShort
                )}" data-bm-kind="Фрагмент" aria-pressed="false" aria-label="Сохранить фрагмент в закладки" title="В закладки">${ICONS.bookmarkSm}</button>
              </span>
            </figcaption>
            <div class="excerpt__body">
              <div class="excerpt__col excerpt__col--ru" lang="ru">
                <div class="excerpt__col-tag">Редакционный перевод</div>
                ${renderSpeechList(ex.ru)}
              </div>
              ${
                hasEn
                  ? `<div class="excerpt__col excerpt__col--en" lang="en">
                <div class="excerpt__col-tag">Оригинал · ред. А. Дайса</div>
                ${renderSpeechList(ex.en)}
              </div>`
                  : ''
              }
            </div>
            ${ex.note ? `<div class="excerpt__note">${esc(ex.note)}</div>` : ''}
          </figure>`;
}

function renderChapterPage(ch, idx) {
  const prev = idx > 0 ? ALL_CHAPTERS[idx - 1] : null;
  const next = idx < ALL_CHAPTERS.length - 1 ? ALL_CHAPTERS[idx + 1] : null;
  const mins = chapterReadingMinutes(ch);
  const excerptCount = ch.scenes.reduce(
    (acc, s) => acc + (s.excerpts ? s.excerpts.length : 0) + (s.excerptsAfter ? s.excerptsAfter.length : 0),
    0
  );

  const jumpNav =
    ch.scenes.length > 1
      ? `      <nav class="scene-jump" aria-label="Разделы этой главы">
        <span class="scene-jump__label">На этой странице</span>
        <ul class="scene-jump__list">
          ${ch.scenes.map((s) => `<li><a href="#${esc(s.id)}">${esc(s.kicker)}: ${esc(s.title)}</a></li>`).join('\n          ')}
        </ul>
      </nav>`
      : '';

  const plateHtml = ch.plate
    ? `      <figure class="chapter-plate">
        <div class="plate-frame"><img src="${esc(ch.plate.src)}" alt="${esc(ch.plate.alt)}" loading="eager" width="1280" height="720"></div>
        <figcaption class="plate-caption">${esc(ch.plate.caption)}</figcaption>
      </figure>`
    : '';

  const scenesHtml = ch.scenes
    .map((sc, sIdx) => {
      const paras = (sc.paragraphs || [])
        .map((p, pIdx) => `          <p${sIdx === 0 && pIdx === 0 ? ' class="dropcap"' : ''}>${p}</p>`)
        .join('\n');
      const ex1 = (sc.excerpts || []).map((ex) => renderExcerpt(ex, ch.id, ch.shortTitle)).join('\n');
      const parasAfter = (sc.paragraphsAfter || []).map((p) => `          <p>${p}</p>`).join('\n');
      const ex2 = (sc.excerptsAfter || []).map((ex) => renderExcerpt(ex, ch.id, ch.shortTitle)).join('\n');
      const dramatis = sc.dramatis
        ? `          <div class="dramatis">
            <ul class="dramatis__grid">
              ${sc.dramatis
                .map(
                  (d) =>
                    `<li>${
                      d.id
                        ? `<a class="dramatis__name" href="personazhi.html#${esc(d.id)}">${esc(d.name)}</a>`
                        : `<span class="dramatis__name">${esc(d.name)}</span>`
                    } — <span class="dramatis__role">${esc(d.role)}</span></li>`
                )
                .join('\n              ')}
            </ul>
          </div>`
        : '';
      const timeline = sc.timeline
        ? `          <ol class="timeline">
            ${sc.timeline
              .map((t) => `<li><span class="timeline__year">${esc(t.year)}</span>${esc(t.text)}</li>`)
              .join('\n            ')}
          </ol>`
        : '';
      const note = sc.note
        ? `          <aside class="margin-note">
            <h3 class="margin-note__title">${esc(sc.note.title)}</h3>
            <p>${sc.note.text}</p>
          </aside>`
        : '';

      return `        <section class="scene-block" id="${esc(sc.id)}">
          <div class="scene-head">
            <div>
              <span class="scene-head__kicker">${esc(sc.kicker)}</span>
              <h2 class="scene-head__title">${esc(sc.title)}</h2>
            </div>
            <button type="button" class="bm-inline" data-bm-toggle data-bm-key="sec:${ch.id}#${esc(
              sc.id
            )}" data-bm-href="${ch.id}.html#${esc(sc.id)}" data-bm-title="${esc(
              `${sc.kicker}. ${sc.title} (${ch.num})`
            )}" data-bm-kind="${esc(ch.kicker)}" aria-pressed="false" aria-label="Сохранить раздел в закладки" title="Сохранить сцену в закладки">${ICONS.bookmarkSm}</button>
          </div>
          ${sc.place ? `<p class="scene-place">${esc(sc.place)}</p>` : ''}
${paras}
${ex1}
${parasAfter}
${ex2}
${dramatis}
${timeline}
${note}
        </section>`;
    })
    .join('\n\n');

  const castHtml =
    ch.cast && ch.cast.length
      ? `        <section aria-labelledby="cast-h">
          <h2 class="appendix-title" id="cast-h">Действующие лица, места и понятия</h2>
          <ul class="cast-chips">
            ${ch.cast.map((c) => `<li><a href="personazhi.html#${esc(c.id)}">${esc(c.label)}</a></li>`).join('\n            ')}
          </ul>
        </section>`
      : '';

  const fnHtml =
    ch.footnotes && ch.footnotes.length
      ? `        <section aria-labelledby="fn-h">
          <h2 class="appendix-title" id="fn-h">Примечания</h2>
          <ol class="footnotes-list">
            ${ch.footnotes
              .map(
                (fn, i) =>
                  `<li id="fn${i + 1}">${fn}<a class="fn-back" href="#fnref${i + 1}" aria-label="Вернуться к тексту">↩</a></li>`
              )
              .join('\n            ')}
          </ol>
        </section>`
      : '';

  const mainHtml = `    <div class="reader-shell">
      <article class="reader-article">
        <header class="chapter-head">
          <div class="chapter-crumb">
            <a href="index.html">Оглавление</a>
            <span aria-hidden="true">/</span>
            <span>${esc(ch.kicker)}</span>
          </div>
          <h1 class="chapter-title">${esc(ch.title)}</h1>
          <p class="chapter-subtitle">${esc(ch.subtitle)}</p>
          <div class="chapter-meta tabular">
            <span>Страница ${idx + 1} из ${ALL_CHAPTERS.length}</span>
            <span class="chapter-meta__dot">${pluralMin(mins)}</span>
            ${excerptCount > 0 ? `<span class="chapter-meta__dot">Фрагментов с оригиналом: ${excerptCount}</span>` : ''}
          </div>
        </header>

${plateHtml}
${jumpNav}

        <div class="prose">
${scenesHtml}
        </div>

        <div class="ornament" aria-hidden="true">✦</div>

        <div class="chapter-appendix">
${castHtml}
${fnHtml}
        </div>

        <div class="chapter-actions">
          <span class="tabular" data-read-count>Прочитано 0 из ${ALL_CHAPTERS.length}</span>
          <div class="chapter-actions__btns">
            <button type="button" class="btn btn--ghost btn--sm" data-bm-toggle data-bm-key="page:${ch.id}" data-bm-href="${ch.id}.html" data-bm-title="${esc(
              ch.shortTitle
            )}" data-bm-kind="Глава" aria-pressed="false">${ICONS.bookmarkSm}<span data-bm-label>В закладки</span></button>
            <button type="button" class="btn btn--ghost btn--sm" id="mark-read-btn" aria-pressed="false">Отметить прочитанной</button>
          </div>
        </div>

        <nav class="chapter-pager" aria-label="Переход между главами">
          ${
            prev
              ? `<a class="pager-link" href="${prev.id}.html" data-nav="prev" rel="prev"><span class="pager-link__dir">← Предыдущая</span><span class="pager-link__title">${esc(
                  prev.shortTitle
                )}</span></a>`
              : `<a class="pager-link" href="index.html" data-nav="prev"><span class="pager-link__dir">← К началу</span><span class="pager-link__title">Оглавление издания</span></a>`
          }
          ${
            next
              ? `<a class="pager-link pager-link--next" href="${next.id}.html" data-nav="next" rel="next"><span class="pager-link__dir">Следующая →</span><span class="pager-link__title">${esc(
                  next.shortTitle
                )}</span></a>`
              : `<a class="pager-link pager-link--next" href="personazhi.html" data-nav="next"><span class="pager-link__dir">Справочник →</span><span class="pager-link__title">Герои, цари и места</span></a>`
          }
        </nav>
        <p class="pager-hint">Клавиши <kbd class="kbd">←</kbd> и <kbd class="kbd">→</kbd> — соседние главы · <kbd class="kbd">B</kbd> — закладка · <kbd class="kbd">/</kbd> — поиск</p>
      </article>
    </div>`;

  return renderLayout({
    id: ch.id,
    kind: 'chapter',
    title: `${ch.title} — ${ch.kicker} — Тамерлан Великий`,
    shortTitle: ch.shortTitle,
    headerCenter: `${ch.num} · ${ch.title}`,
    description: ch.tocDesc,
    isChapter: true,
    mainHtml
  });
}

function renderIndexPage() {
  const totalExcerpts = ALL_CHAPTERS.reduce(
    (sum, ch) =>
      sum +
      ch.scenes.reduce(
        (a, s) => a + (s.excerpts ? s.excerpts.length : 0) + (s.excerptsAfter ? s.excerptsAfter.length : 0),
        0
      ),
    0
  );
  const totalDict = DICTIONARY_SECTIONS.reduce((s, sec) => s + sec.items.length, 0);

  const renderTocRows = (list) =>
    list
      .map((ch) => {
        const mins = chapterReadingMinutes(ch);
        return `          <li class="toc-item">
            <a class="toc-link" href="${ch.id}.html" data-chapter-link="${ch.id}">
              <span class="toc-link__num">${esc(ch.num)}</span>
              <span>
                <span class="toc-link__title">${esc(ch.title)}</span>
                <span class="toc-link__desc">${esc(ch.tocDesc)}</span>
              </span>
              <span class="toc-link__side">
                <span>${esc(ch.tocTag)} · ${mins} мин</span>
                <span class="toc-link__status" data-chapter-status></span>
                <span class="toc-link__status toc-link__status--bm" data-chapter-bm="${ch.id}"></span>
              </span>
            </a>
          </li>`;
      })
      .join('\n');

  const mainHtml = `    <section class="hero">
      <div class="container">
        <div class="hero__grid">
          <div>
            <p class="hero__author">Кристофер Марло · 1587–1590</p>
            <h1 class="hero__title">Тамерлан Великий</h1>
            <p class="hero__orig" lang="en">Tamburlaine the Great · трагедия в двух частях</p>
            <p class="hero__lead">Многостраничное комментированное издание знаменитой елизаветинской дилогии — от скифских шатров и Персеполя до осады Дамаска, колесницы царей и последней карты мира в Вавилоне. Подробное посценное чтение, новые переводы ключевых монологов с оригиналом 1590 года, словарь героев, карта походов, закладки и три темы оформления.</p>
            <blockquote class="hero__epigraph">
              <p>«В шатёр войны мы гордый вас ведём: там скифский Тамерлан пред вами сам грозит земле высоким громом слов и царства бьёт победным остриём…»</p>
              <cite>Пролог к первой части, 1590</cite>
            </blockquote>
            <div class="hero__actions">
              <a class="btn btn--primary" href="prolog-1.html">Начать чтение</a>
              <a class="btn btn--ghost" href="#toc">К оглавлению</a>
              <a class="btn btn--ghost" href="karta.html">Карта походов</a>
            </div>
          </div>
          <figure class="hero__plate">
            <div class="plate-frame">
              <img src="/images/hero-tents.jpg" alt="Гравюра: три боевых шатра Тамерлана — белый, алый и чёрный — раскинуты в степи перед дальними стенами и колоннами Персеполя под низким солнцем" width="1280" height="960" loading="eager">
            </div>
            <figcaption class="plate-caption">Три шатра осады — белый, алый и чёрный — перед стенами восточной столицы. Иллюстрация издания.</figcaption>
          </figure>
        </div>

        <div class="resume-strip" id="resume-strip" hidden>
          <div>
            <div class="resume-strip__kicker">Продолжить чтение</div>
            <div class="resume-strip__title" id="resume-title"></div>
            <div class="resume-strip__meta" id="resume-meta"></div>
          </div>
          <a class="btn btn--primary btn--sm" id="resume-link" href="prolog-1.html">Вернуться к главе →</a>
        </div>
      </div>
    </section>

    <div class="container">
      <div class="edition-facts" aria-label="Сведения об издании">
        <div class="fact">
          <span class="fact__val">2 части · 10 актов</span>
          <span class="fact__label">35 сцен, два пролога и послесловие</span>
        </div>
        <div class="fact">
          <span class="fact__val">${ALL_CHAPTERS.length} глав</span>
          <span class="fact__label">в основной ленте чтения</span>
        </div>
        <div class="fact">
          <span class="fact__val">${totalExcerpts} фрагментов</span>
          <span class="fact__label">с параллельным оригиналом 1590 г.</span>
        </div>
        <div class="fact">
          <span class="fact__val">${totalDict} статьи</span>
          <span class="fact__label">в словаре героев, мест и понятий</span>
        </div>
      </div>
    </div>

    <section class="toc-section" id="toc">
      <div class="container">
        <div class="toc-head">
          <div>
            <h2 class="toc-head__title">Оглавление</h2>
            <p class="toc-head__sub">Нумерация актов и сцен дана по классическому изданию Александра Дайса.</p>
          </div>
          <div class="filter-tabs" role="group" aria-label="Фильтр разделов оглавления">
            <button type="button" class="filter-tab" data-toc-filter="all" aria-pressed="true">Всё издание</button>
            <button type="button" class="filter-tab" data-toc-filter="p1" aria-pressed="false">Часть I</button>
            <button type="button" class="filter-tab" data-toc-filter="p2" aria-pressed="false">Часть II</button>
            <button type="button" class="filter-tab" data-toc-filter="fin" aria-pressed="false">Приложения</button>
          </div>
        </div>

        <div class="toc-progress-bar">
          <span class="tabular" data-read-count>Прочитано 0 из ${ALL_CHAPTERS.length} (0%)</span>
          <div class="mini-meter" aria-hidden="true"><div class="mini-meter__fill" data-read-meter></div></div>
          <a href="zakladki.html">Закладки</a>
        </div>

        <section class="toc-group" data-group="p1">
          <div class="toc-group__head">
            <h3 class="toc-group__title">Часть первая — от пастушьего плаща до венца Дамаска</h3>
            <span class="toc-group__meta">1587 · 6 страниц</span>
          </div>
          <ol class="toc-list">
${renderTocRows(PART1_CHAPTERS)}
          </ol>
        </section>

        <section class="toc-group" data-group="p2">
          <div class="toc-group__head">
            <h3 class="toc-group__title">Часть вторая — «кровавые завоевания» и встреча со смертью</h3>
            <span class="toc-group__meta">1587–1588 · 6 страниц</span>
          </div>
          <ol class="toc-list">
${renderTocRows(PART2_CHAPTERS)}
          </ol>
        </section>

        <section class="toc-group" data-group="fin">
          <div class="toc-group__head">
            <h3 class="toc-group__title">Послесловие и справочный аппарат</h3>
            <span class="toc-group__meta">история, карта, словарь</span>
          </div>
          <ol class="toc-list">
${renderTocRows([AFTERWORD_CHAPTER])}
          </ol>
          <div class="companion-grid">
            <a class="companion-card" href="personazhi.html">
              <div>
                <span class="companion-card__kicker">Словарь · ${totalDict} статьи</span>
                <h4 class="companion-card__title">Герои, цари и места</h4>
                <p class="companion-card__desc">Все действующие лица обеих частей, города, моря и ключевые понятия — с фильтром по лагерям и ссылками на сцены.</p>
              </div>
            </a>
            <a class="companion-card" href="karta.html">
              <div>
                <span class="companion-card__kicker">Атлас и символика</span>
                <h4 class="companion-card__title">Карта походов и три шатра</h4>
                <p class="companion-card__desc">Интерактивный маршрут от Скифии и Дуная до Вавилона, обряд белого, алого и чёрного шатров и сравнение с реальным Тимуром.</p>
              </div>
            </a>
            <a class="companion-card" href="o-knige.html">
              <div>
                <span class="companion-card__kicker">Контекст</span>
                <h4 class="companion-card__title">О трагедии и издании</h4>
                <p class="companion-card__desc">Биография Кристофера Марло, источники XVI века (Мехия, Перондин, Ортелий, Бонфиний), белый стих и хронология.</p>
              </div>
            </a>
            <a class="companion-card" href="zakladki.html">
              <div>
                <span class="companion-card__kicker">Читательский дневник</span>
                <h4 class="companion-card__title">Закладки и заметки</h4>
                <p class="companion-card__desc">Сохранённые главы, сцены и цитаты с вашими заметками на полях, выгрузка в текстовый файл и учёт прочитанных страниц.</p>
              </div>
            </a>
          </div>
        </section>

        <p class="toc-note">Каждая глава посвящена отдельному прологу или акту трагедии и снабжена подробным посценным изложением, новым редакционным переводом ключевых сцен и монологов (с кнопкой переключения на английский оригинал 1590 года), всплывающими примечаниями и списком действующих лиц. Для удобства долгого чтения нажмите <strong>Аа</strong> в правом верхнем углу: там можно выбрать тему («Бумага», «Сепия», «Ночь»), размер шрифта, гарнитуру и ширину полосы.</p>
      </div>
    </section>`;

  return renderLayout({
    id: 'index',
    kind: 'home',
    title: 'Тамерлан Великий — Кристофер Марло — комментированное издание',
    shortTitle: 'Тамерлан Великий',
    description:
      'Многостраничное комментированное издание трагедии Кристофера Марло «Тамерлан Великий» (1587–1590): обе части, прологи, ключевые монологи с оригиналом, карта походов, словарь героев и удобный режим чтения.',
    isRootIndex: true,
    mainHtml
  });
}

function renderDictionaryPage() {
  const sectionsHtml = DICTIONARY_SECTIONS.map(
    (sec) => `      <section class="dict-section" data-cat="${esc(sec.cat)}">
        <h2 class="dict-section__title">${esc(sec.title)}</h2>
        <div class="dict-grid">
          ${sec.items
            .map(
              (it) => `<article class="dict-card" id="${esc(it.id)}" data-parts="${esc(it.parts)}">
            <div class="dict-card__head">
              <h3 class="dict-card__name">${esc(it.name)}</h3>
              <span class="dict-card__orig" lang="en">${esc(it.orig)}</span>
            </div>
            <p class="dict-card__role">${esc(it.role)}</p>
            <p class="dict-card__text">${esc(it.text)}</p>
            ${
              it.refs && it.refs.length
                ? `<div class="dict-card__refs">${it.refs
                    .map(([lbl, href]) => `<a href="${esc(href)}">${esc(lbl)}</a>`)
                    .join('')}</div>`
                : ''
            }
          </article>`
            )
            .join('\n          ')}
        </div>
      </section>`
  ).join('\n\n');

  const mainHtml = `    <div class="container" style="padding-bottom:64px">
      <header class="page-head">
        <div class="page-head__kicker">Справочник издания</div>
        <h1 class="page-head__title">Герои, цари и места</h1>
        <p class="page-head__lead">Указатель действующих лиц обеих частей «Тамерлана Великого», городов, по которым проходит его войско, и главных понятий трагедии. Имена даны в традиционной русской передаче с английским написанием из издания Александра Дайса.</p>
      </header>

      <div class="toolbar">
        <label class="sr-only" for="dict-search">Фильтр по словарю</label>
        <input type="search" id="dict-search" class="input-search" placeholder="Найти имя, город или понятие…" autocomplete="off">
        <div class="filter-tabs" role="group" aria-label="Часть трагедии">
          <button type="button" class="filter-tab" data-dict-part="all" aria-pressed="true">Обе части</button>
          <button type="button" class="filter-tab" data-dict-part="1" aria-pressed="false">Часть I</button>
          <button type="button" class="filter-tab" data-dict-part="2" aria-pressed="false">Часть II</button>
        </div>
      </div>

      <div class="toolbar" style="margin-top:-14px">
        <div class="filter-tabs" role="group" aria-label="Раздел словаря">
          <button type="button" class="filter-tab" data-dict-cat="all" aria-pressed="true">Все</button>
          <button type="button" class="filter-tab" data-dict-cat="camp" aria-pressed="false">Стан Тамерлана</button>
          <button type="button" class="filter-tab" data-dict-cat="persia" aria-pressed="false">Персия и Египет</button>
          <button type="button" class="filter-tab" data-dict-cat="ottoman" aria-pressed="false">Османы и Европа</button>
          <button type="button" class="filter-tab" data-dict-cat="places" aria-pressed="false">Места</button>
          <button type="button" class="filter-tab" data-dict-cat="terms" aria-pressed="false">Понятия</button>
        </div>
        <span id="dict-count" class="tabular" style="font-size:13px;color:var(--muted)"></span>
      </div>

${sectionsHtml}

      <div class="empty-state" id="dict-empty" hidden>
        <p>По заданному фильтру статей не найдено. Попробуйте очистить строку поиска или выбрать раздел «Все».</p>
      </div>
    </div>`;

  return renderLayout({
    id: 'personazhi',
    title: 'Герои, цари и места — Тамерлан Великий — Кристофер Марло',
    shortTitle: 'Герои и места',
    description: 'Словарь персонажей, географических названий и ключевых понятий трагедии Кристофера Марло «Тамерлан Великий» со ссылками на сцены.',
    mainHtml
  });
}

function renderMapPage() {
  const rowsHtml = COMPARISON_ROWS.map(
    (r) => `            <tr>
              <td><strong>${esc(r.aspect)}</strong></td>
              <td>${esc(r.marlowe)}</td>
              <td>${esc(r.history)}</td>
            </tr>`
  ).join('\n');

  const mainHtml = `    <div class="container" style="padding-bottom:64px">
      <header class="page-head">
        <div class="page-head__kicker">Атлас и символика</div>
        <h1 class="page-head__title">Карта походов и три шатра</h1>
        <p class="page-head__lead">Работая над пьесой, Марло буквально водил пальцем по листам атласа Абрахама Ортелия <em>Theatrum Orbis Terrarum</em> (1570). Выберите точку на карте, чтобы проследить путь героя от Скифии до Вавилона и сравнить поэтическую географию с историей.</p>
      </header>

      <div class="toolbar">
        <div class="filter-tabs" role="group" aria-label="Показать маршрут">
          <button type="button" class="filter-tab" data-atlas-filter="all" aria-pressed="true">Обе части</button>
          <button type="button" class="filter-tab" data-atlas-filter="1" aria-pressed="false">Часть I (1587)</button>
          <button type="button" class="filter-tab" data-atlas-filter="2" aria-pressed="false">Часть II (1587–1588)</button>
        </div>
        <span style="font-size:13px;color:var(--muted)">Нажмите на любую отметку или листайте точки по порядку</span>
      </div>

      <div class="atlas-wrap">
        <div class="atlas-board">
          ${buildAtlasSvg()}
          <div class="atlas-legend">
            <span class="legend-item"><span class="legend-line" aria-hidden="true"></span>Маршрут Части I (Скифия → Дамаск)</span>
            <span class="legend-item"><span class="legend-line legend-line--p2" aria-hidden="true"></span>Действие Части II (Дунай → Вавилон)</span>
          </div>
        </div>
        <aside class="atlas-panel" aria-live="polite">
          <div class="atlas-panel__kicker" id="ap-kicker">Часть I · Акт I, сцена 2</div>
          <h2 class="atlas-panel__title" id="ap-title">Скифия (степной стан)</h2>
          <p class="atlas-panel__sub" id="ap-sub">Scythia · северные и восточные пределы у Каспия</p>
          <p class="atlas-panel__text" id="ap-text">Отсюда начинает путь пастух Тамерлан с отрядом из пятисот пеших и горсти всадников. Здесь он перехватывает караван Зенократы, сбрасывает пастуший плащ и одним красноречием переманивает персидского полководца Теридама с тысячью конников.</p>
          <p class="atlas-panel__hist" id="ap-hist">История и источник: В истории Тимур происходил не из «скифских пастухов», а из знатного тюркизированного монгольского рода барлас близ Кеша (Шахрисабза) в Мавераннахре. Для европейцев XVI века «Скифия» служила общим именем степного Востока.</p>
          <a class="btn btn--primary btn--sm" id="ap-link" href="chast-1-akt-1.html#s2">Читать Акт I →</a>
          <div class="atlas-panel__nav">
            <button type="button" class="btn btn--ghost btn--sm" id="atlas-prev">← Назад</button>
            <span class="tabular" id="atlas-step" style="font-size:13px;color:var(--muted)">1 / 12</span>
            <button type="button" class="btn btn--ghost btn--sm" id="atlas-next">Далее →</button>
          </div>
        </aside>
      </div>

      <section class="tents-box" id="tents" aria-labelledby="tents-h">
        <div class="page-head__kicker">Цветовой закон осады · Часть I, акт IV</div>
        <h2 style="margin:6px 0 0;font-family:var(--font-display);font-size:32px;font-weight:600" id="tents-h">Три шатра Тамерлана</h2>
        <div class="tents-tabs" role="tablist" aria-label="Дни осады">
          <button type="button" class="tent-tab" role="tab" data-tent="white" aria-selected="true">
            <span class="tent-swatch tent-swatch--white" aria-hidden="true"></span>
            <span><span class="tent-tab__day">День первый</span><span class="tent-tab__name">Белый шатёр</span></span>
          </button>
          <button type="button" class="tent-tab" role="tab" data-tent="red" aria-selected="false">
            <span class="tent-swatch tent-swatch--red" aria-hidden="true"></span>
            <span><span class="tent-tab__day">День второй</span><span class="tent-tab__name">Алый шатёр</span></span>
          </button>
          <button type="button" class="tent-tab" role="tab" data-tent="black" aria-selected="false">
            <span class="tent-swatch tent-swatch--black" aria-hidden="true"></span>
            <span><span class="tent-tab__day">День третий</span><span class="tent-tab__name">Чёрный шатёр</span></span>
          </button>
        </div>
        <div class="tent-detail" role="tabpanel" aria-live="polite">
          <div>
            <h3 style="margin:0 0 4px;font-family:var(--font-display);font-size:24px" id="tent-title">Первый день — Белый шатёр</h3>
            <p style="margin:0 0 12px;font-size:13px;font-weight:600;color:var(--accent)" id="tent-meaning">Милосердие и пощада при немедленной сдаче</p>
            <p style="margin:0 0 10px;font-family:var(--font-serif);font-size:15.5px;line-height:1.68;color:var(--ink-soft)" id="tent-text">Когда Тамерлан впервые разбивает лагерь под стенами осаждённого города, его шатры, знамёна и плюмаж на серебряном шлеме — белоснежные. Это знак того, что завоеватель довольствуется добычей и покорностью и не прольёт крови горожан. Для Дамаска этот день прошёл впустую: наместник ждал помощи из Египта.</p>
            <p style="margin:0;font-size:13.5px;line-height:1.6;color:var(--muted)" id="tent-scene">В Части I (IV.1–2) о белых шатрах рассказывает гонец султану; в V.1 Тамерлан упрекает дамасских дев, что город не прислал их, пока реяли его «молочно-белые флаги».</p>
          </div>
          <blockquote class="tent-detail__quote">
            <p style="margin:0" id="tent-quote">«В день первый, лишь раскинет он шатры, / Белы их ткани, и на шлеме ясном / Перо, как снег с серебряной искрой, / Вещает кротость: сытый лишь добычей, / Он крови не желает…»</p>
            <cite style="display:block;margin-top:8px;font-family:var(--font-sans);font-style:normal;font-size:12px;color:var(--muted)" id="tent-cite">Часть I, акт IV, сцена 1 (редакционный перевод)</cite>
          </blockquote>
        </div>
      </section>

      <section id="history" aria-labelledby="hist-h">
        <div class="page-head__kicker">Вымысел и хроника</div>
        <h2 style="margin:6px 0 8px;font-family:var(--font-display);font-size:32px;font-weight:600" id="hist-h">Тамерлан Марло и исторический Тимур</h2>
        <p style="margin:0 0 16px;max-width:68ch;font-family:var(--font-serif);font-size:15.5px;color:var(--muted)">Марло писал не историческую биографию, а трагедию о пределах человеческой воли. Он знал о Тимуре через европейских авторов XVI века и смело менял детали, когда того требовала сцена.</p>
        <div class="table-wrap">
          <table class="ed-table">
            <thead>
              <tr>
                <th style="width:18%">Черта / сюжет</th>
                <th style="width:41%">В трагедии Марло (1587–1590)</th>
                <th style="width:41%">В истории (Амир Тимур, 1336–1405)</th>
              </tr>
            </thead>
            <tbody>
${rowsHtml}
            </tbody>
          </table>
        </div>
      </section>
    </div>`;

  return renderLayout({
    id: 'karta',
    title: 'Карта походов и три шатра — Тамерлан Великий — Кристофер Марло',
    shortTitle: 'Карта походов',
    description: 'Интерактивная карта походов Тамерлана в трагедии Кристофера Марло, символика белого, алого и чёрного шатров и сопоставление с историческим Амиром Тимуром.',
    extraScripts: ['js/atlas.js'],
    mainHtml
  });
}

function renderAboutPage() {
  const mainHtml = `    <div class="reader-shell">
      <article class="reader-article">
        <header class="chapter-head" style="text-align:left">
          <div class="chapter-crumb"><a href="index.html">Оглавление</a><span aria-hidden="true">/</span><span>О трагедии и издании</span></div>
          <h1 class="chapter-title">О трагедии «Тамерлан Великий»</h1>
          <p class="chapter-subtitle" style="margin-left:0">Автор, его книги и карты, революция белого стиха, хронология эпохи и принципы подготовки этого издания.</p>
        </header>

        <div class="prose">
          <section class="scene-block" id="author">
            <span class="scene-head__kicker">Автор</span>
            <h2>Кристофер Марло (1564–1593)</h2>
            <p class="dropcap">Кристофер Марло был ровесником Уильяма Шекспира — его крестили в Кентербери 26 февраля 1564 года, ровно за два месяца до крещения Шекспира в Стратфорде. Сын зажиточного сапожника Джона Марло, он окончил Королевскую школу в Кентербери и по стипендии архиепископа Паркера учился в колледже Корпус-Кристи в Кембридже (бакалавр искусств — 1584, магистр — 1587). Когда университет попытался задержать его магистерскую степень из-за долгих отлучек, за юношу вмешался сам Тайный совет королевы Елизаветы, сообщив, что Марло был занят «делами, касающимися блага его страны».</p>
            <p>Вся его лондонская драматургическая жизнь уложилась примерно в шесть лет. За это время он создал «Тамерлана Великого» (в двух частях), «Трагическую историю доктора Фауста», «Мальтийского еврея», «Эдуарда II», «Парижскую резню», «Дидону, царицу Карфагена» (с Томасом Нэшем) и поэму «Геро и Леандр». 30 мая 1593 года, в возрасте двадцати девяти лет, Марло погиб в доме вдовы Элеонор Булл в Дептфорде от удара кинжалом в глаз, нанесённого Ингрэмом Фрайзером — по официальному протоколу коронера, в ссоре из-за счёта за ужин. Обстоятельства этой смерти до сих пор вызывают споры историков.</p>
          </section>

          <section class="scene-block" id="sources">
            <span class="scene-head__kicker">Библиотека драматурга</span>
            <h2>Источники пьесы</h2>
            <p>«Тамерлан» вырос из огромной начитанности молодого кембриджского магистра. Марло соединил в одном тексте популярные хроники, латинскую биографию, новейший атлас, итальянский эпос и даже военный учебник:</p>
            <ul>
              <li><strong>Педро Мехия</strong>, <em>Silva de varia lección</em> (Севилья, 1540/1542) — в английском переводе (через французский) Томаса Фортескью <em>The Foreste</em> (1571). Главный источник сюжетных эпизодов первой части: происхождение героя, вражда персидских братьев, плен Баязида и три шатра.</li>
              <li><strong>Пётр Перондин</strong> (Pietro Perondino), <em>Magni Tamerlanis Scytharum Imperatoris Vita</em> (Флоренция, 1553) — латинское жизнеописание, давшее Марло суровый характер Тамерлана и его словесный портрет (кроме хромоты, которую поэт опустил).</li>
              <li><strong>Джордж Уэтстон</strong>, <em>The English Myrror</em> (1586) — английская переработка истории Тимура, вышедшая буквально накануне создания пьесы.</li>
              <li><strong>Абрахам Ортелий</strong>, <em>Theatrum Orbis Terrarum</em> (1570) — первый современный географический атлас мира, откуда взяты десятки звучных топонимов, маршруты африканских походов и сирийская Ларисса.</li>
              <li><strong>Антонио Бонфиний</strong>, <em>Rerum Ungaricarum Decades</em> (1543) — источник эпизода о нарушенной клятве Сигизмунда и Оркана (история битвы при Варне 1444 года).</li>
              <li><strong>Лудовико Ариосто</strong>, <em>«Неистовый Роланд»</em> (песнь XXIX) — основа сюжета об Олимпии и «мази неуязвимости» во второй части.</li>
              <li><strong>Пол Айвз</strong>, <em>The Practise of Fortification</em> (изд. 1589) — источник подробной лекции Тамерлана о строительстве пятиугольных крепостей (Часть II, акт III, сцена 2).</li>
            </ul>
          </section>

          <section class="scene-block" id="verse">
            <span class="scene-head__kicker">Поэтика</span>
            <h2>Революция белого стиха</h2>
            <p>До 1587 года английская публичная сцена говорила в основном громоздкими рифмованными размерами (вроде четырнадцатисложника) и прозой. Нерифмованный пятистопный ямб — белый стих — уже существовал в переводах графа Суррея и в учёной трагедии «Горбодук» (1561), но именно Марло в «Тамерлане» показал, что он может держать в напряжении тысячную толпу под открытым небом.</p>
            <p>Его секрет — в сочетании упругого ритма, неожиданных пауз, ослепительных образов космоса (сферы, кометы, солнце, четыре стихии) и музыки собственных имён: <em>Persepolis, Zenocrate, Samarcanda, Usumcasane, Bithynia, Trebizon</em>. Каждая строка у Марло звучит как удар литавр или самостоятельный афоризм — и в то же время умеет внезапно стихать до нежного шёпота или срываться в прозу, как в сцене безумия Забины.</p>
          </section>

          <section class="scene-block" id="chrono">
            <span class="scene-head__kicker">Даты</span>
            <h2>Краткая хронология</h2>
            <ol class="timeline">
              <li><span class="timeline__year">1336–1405</span>Жизнь Амира Тимура; в 1400–1401 гг. он берёт Дамаск, 20 июля 1402 г. побеждает Баязида I при Анкаре.</li>
              <li><span class="timeline__year">1444</span>Битва при Варне — исторический прообраз линии Сигизмунда и Оркана во второй части.</li>
              <li><span class="timeline__year">1564</span>26 февраля — крещение Кристофера Марло в Кентербери.</li>
              <li><span class="timeline__year">1570–1571</span>Выходят атлас Ортелия и английский перевод Мехии (Фортескью).</li>
              <li><span class="timeline__year">1587–1588</span>Марло получает степень магистра в Кембридже; труппа «Слуг лорда-адмирала» ставит обе части «Тамерлана» с Эдуардом Аллейном.</li>
              <li><span class="timeline__year">1590</span>14 августа пьеса внесена в Реестр книгоиздателей; Ричард Джонс печатает первое анонимное октаво (O1).</li>
              <li><span class="timeline__year">1592–1606</span>Переиздания в октаво (1592, 1597) и раздельные кварто Эдуарда Уайта (1605 — Часть I, 1606 — Часть II).</li>
              <li><span class="timeline__year">1593</span>30 мая — гибель Кристофера Марло в Дептфорде.</li>
              <li><span class="timeline__year">1951</span>Возвращение пьесы на большую британскую сцену («Олд Вик», реж. Тайрон Гатри).</li>
              <li><span class="timeline__year">1961</span>Первый полный русский перевод в томе «Сочинений» Марло (Э.&nbsp;Л.&nbsp;Линецкая и Е.&nbsp;Г.&nbsp;Полонская, М.: Гослитиздат).</li>
            </ol>
          </section>

          <section class="scene-block" id="edition">
            <span class="scene-head__kicker">Принципы публикации</span>
            <h2>Об этом издании</h2>
            <p>Перед вами многостраничное комментированное издание-путеводитель, созданное для спокойного и внимательного чтения. Оно включает 13 основных глав (два пролога, все десять актов обеих частей и послесловие), а также словарь героев и мест, интерактивную карту походов, поиск и страницу закладок.</p>
            <p>Текст и нумерация сцен сверены с английским оригиналом в классической редакции Александра Дайса (<em>The Works of Christopher Marlowe</em>; общественное достояние, на основе ранних октаво 1590/1592 и кварто 1605–1606 годов). Все стихотворные и прозаические фрагменты на русском языке — новые редакционные переводы, выполненные специально для этого издания; рядом с каждым из них можно открыть подлинный английский текст Марло. Канонический полный перевод 1961 года (Э.&nbsp;Л.&nbsp;Линецкая, Е.&nbsp;Г.&nbsp;Полонская) находится под охраной авторского права и здесь не воспроизводится.</p>
            <p>Издание работает автономно: выбранная тема оформления, размер и гарнитура шрифта, ширина полосы, отметки о прочитанных главах, закладки и ваши личные заметки хранятся только в вашем браузере и никуда не передаются.</p>
          </section>
        </div>
      </article>
    </div>`;

  return renderLayout({
    id: 'o-knige',
    title: 'О трагедии и издании — Тамерлан Великий — Кристофер Марло',
    shortTitle: 'О трагедии и издании',
    description: 'Кристофер Марло, источники трагедии «Тамерлан Великий», революция белого стиха, хронология и принципы этого издания.',
    mainHtml
  });
}

function renderBookmarksPage() {
  const mainHtml = `    <div class="container" style="padding-bottom:64px">
      <header class="page-head">
        <div class="page-head__kicker">Личное пространство читателя</div>
        <h1 class="page-head__title">Закладки и прогресс чтения</h1>
        <p class="page-head__lead">Здесь собраны сохранённые вами главы, сцены и монологи, а также ваши заметки на полях. Все данные хранятся локально в этом браузере.</p>
      </header>

      <div class="toolbar">
        <h2 style="margin:0;font-family:var(--font-display);font-size:28px;font-weight:600">Сохранённые закладки</h2>
        <button type="button" class="btn btn--ghost btn--sm" id="bm-export-btn">Выгрузить заметки (.txt)</button>
      </div>

      <div class="bm-list" id="bm-page-list"></div>
      <div class="empty-state" id="bm-page-empty" hidden>
        <p>Пока у вас нет ни одной закладки. Во время чтения нажмите на значок флажка в шапке страницы, рядом с заголовком сцены или у любого стихотворного фрагмента (либо клавишу <kbd class="kbd">B</kbd>).</p>
        <a class="btn btn--primary btn--sm" href="prolog-1.html">Перейти к чтению</a>
      </div>

      <section style="margin-top:48px;padding-top:32px;border-top:1px solid var(--rule)">
        <div class="toolbar" style="margin-bottom:12px">
          <div>
            <h2 style="margin:0;font-family:var(--font-display);font-size:28px;font-weight:600">Прогресс по главам</h2>
            <p style="margin:4px 0 0;font-size:13.5px;color:var(--muted)" class="tabular" data-read-count>Прочитано 0 из ${ALL_CHAPTERS.length} (0%)</p>
          </div>
          <button type="button" class="btn btn--ghost btn--sm" id="bm-clear-progress">Сбросить прогресс чтения</button>
        </div>
        <div class="mini-meter" style="height:6px;margin-bottom:18px" aria-hidden="true"><div class="mini-meter__fill" data-read-meter></div></div>
        <div class="progress-grid" id="progress-chapters-grid"></div>
      </section>
    </div>`;

  return renderLayout({
    id: 'zakladki',
    title: 'Закладки и прогресс — Тамерлан Великий — Кристофер Марло',
    shortTitle: 'Закладки и прогресс',
    description: 'Сохранённые закладки, личные заметки читателя и прогресс чтения трагедии «Тамерлан Великий».',
    mainHtml
  });
}

function renderSearchPage() {
  const mainHtml = `    <div class="container" style="padding-bottom:64px;max-width:860px">
      <header class="page-head">
        <div class="page-head__kicker">Указатель</div>
        <h1 class="page-head__title">Поиск по изданию</h1>
        <p class="page-head__lead">Ищите по всем актам, сценам, русским переводам фрагментов, английскому оригиналу 1590 года, словарю героев и послесловию.</p>
      </header>

      <div class="toolbar" style="margin-bottom:14px">
        <label class="sr-only" for="page-search-input">Поисковый запрос</label>
        <input type="search" id="page-search-input" class="input-search" style="max-width:100%;height:46px;font-size:16px" placeholder="Например: Персеполь, Зенократа, клетка, карта, beauty…" autocomplete="off">
      </div>

      <div class="toolbar">
        <div class="filter-tabs" role="group" aria-label="Область поиска">
          <button type="button" class="filter-tab" data-search-scope="all" aria-pressed="true">Везде</button>
          <button type="button" class="filter-tab" data-search-scope="p1" aria-pressed="false">Часть I</button>
          <button type="button" class="filter-tab" data-search-scope="p2" aria-pressed="false">Часть II</button>
          <button type="button" class="filter-tab" data-search-scope="quote" aria-pressed="false">Цитаты и оригинал</button>
          <button type="button" class="filter-tab" data-search-scope="dict" aria-pressed="false">Словарь</button>
          <button type="button" class="filter-tab" data-search-scope="ref" aria-pressed="false">Статьи</button>
        </div>
        <span id="page-search-count" class="tabular" style="font-size:13px;color:var(--muted)"></span>
      </div>

      <div id="page-search-results" style="display:grid;gap:8px"></div>
    </div>`;

  return renderLayout({
    id: 'poisk',
    title: 'Поиск по изданию — Тамерлан Великий — Кристофер Марло',
    shortTitle: 'Поиск',
    description: 'Мгновенный поиск по главам, сценам, цитатам, английскому оригиналу и словарю издания «Тамерлан Великий».',
    preScripts: ['js/search-index.js'],
    mainHtml
  });
}

function buildSearchIndex() {
  const entries = [];
  for (const ch of ALL_CHAPTERS) {
    const scope = ch.group === 'p1' ? 'p1' : ch.group === 'p2' ? 'p2' : 'ref';
    for (const sc of ch.scenes) {
      const bodyParts = [
        ...(sc.paragraphs || []),
        ...(sc.paragraphsAfter || []),
        sc.note ? sc.note.text : '',
        ...(sc.timeline ? sc.timeline.map((t) => `${t.year} ${t.text}`) : [])
      ];
      entries.push({
        scope,
        href: `${ch.id}.html#${sc.id}`,
        meta: `${ch.kicker} · ${sc.kicker}`,
        title: sc.title,
        text: stripTags(bodyParts.join(' '))
      });
      for (const ex of [...(sc.excerpts || []), ...(sc.excerptsAfter || [])]) {
        const ruTxt = (ex.ru || []).map((s) => s.prose || (s.lines ? s.lines.join(' / ') : s.stage || '')).join(' ');
        const enTxt = (ex.en || []).map((s) => s.prose || (s.lines ? s.lines.join(' / ') : s.stage || '')).join(' ');
        entries.push({
          scope: 'quote',
          href: `${ch.id}.html#${ex.id}`,
          meta: `Фрагмент · ${ex.ref}`,
          title: ex.label,
          text: stripTags(`${ruTxt} — ${enTxt}`)
        });
      }
    }
  }
  for (const sec of DICTIONARY_SECTIONS) {
    for (const it of sec.items) {
      entries.push({
        scope: 'dict',
        href: `personazhi.html#${it.id}`,
        meta: `Словарь · ${sec.title}`,
        title: `${it.name} (${it.orig})`,
        text: stripTags(`${it.role}. ${it.text}`)
      });
    }
  }
  entries.push({
    scope: 'ref',
    href: 'karta.html',
    meta: 'Атлас и символика',
    title: 'Карта походов, три шатра и исторический Тимур',
    text: 'Абрахам Ортелий, Скифия, Персеполь, Константинополь, Вифиния, Мемфис, Дамаск, Дунай, Варна, Ларисса, Бальсера, Вавилон, Самарканд. Белый, алый и чёрный шатры осады. Амир Тимур, барлас, Анкара 1402, Отрар 1405, Гур-Эмир, кафас.'
  });
  entries.push({
    scope: 'ref',
    href: 'o-knige.html',
    meta: 'О трагедии и издании',
    title: 'Кристофер Марло, источники и белый стих',
    text: 'Кентербери 1564, Кембридж Корпус-Кристи, Дептфорд 1593, Ингрэм Фрайзер, Педро Мехия, Томас Фортескью, Пётр Перондин, Джордж Уэтстон, Абрахам Ортелий, Антонио Бонфиний, Лудовико Ариосто, Пол Айвз, Александр Дайс, белый стих, Линецкая, Полонская 1961.'
  });
  return entries;
}

// Запись всех 19 страниц и поискового индекса
fs.mkdirSync(path.join(PUBLIC, 'js'), { recursive: true });

const written = [];
function write(relPath, content) {
  const full = path.join(ROOT, relPath);
  fs.writeFileSync(full, content, 'utf8');
  written.push(relPath);
}

write('index.html', renderIndexPage());
ALL_CHAPTERS.forEach((ch, idx) => {
  write(`public/${ch.id}.html`, renderChapterPage(ch, idx));
});
write('public/personazhi.html', renderDictionaryPage());
write('public/karta.html', renderMapPage());
write('public/o-knige.html', renderAboutPage());
write('public/zakladki.html', renderBookmarksPage());
write('public/poisk.html', renderSearchPage());

const indexData = buildSearchIndex();
write('public/js/search-index.js', `window.TAMBURLAINE_INDEX = ${JSON.stringify(indexData)};\n`);

console.log(`Generated ${written.length} files (${written.filter((f) => f.endsWith('.html')).length} .html pages, ${indexData.length} search entries).`);
