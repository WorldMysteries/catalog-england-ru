(function () {
  'use strict';

  const DATA = window.BYRON_DATA;
  const root = document.documentElement;
  const body = document.body;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEYS = { settings: 'byron.settings.v1', bookmarks: 'byron.bookmarks.v1', recent: 'byron.recent.v1', read: 'byron.read.v1' };

  function readStore(key, fallback) {
    try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
    catch (_) { return fallback; }
  }
  function writeStore(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (_) { toast('Браузер не разрешил локальное сохранение'); return false; }
  }
  function escapeHTML(value) {
    return String(value == null ? '' : value).replace(/[&<>'"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[c]));
  }
  function cantoUrl(id) { return id === 'dedication' ? 'posvyashchenie.html' : 'pesn-' + id + '.html'; }
  function getCanto(id) { return DATA.cantos.find(c => c.id === String(id)); }
  function characterIndex(name) { return DATA.characters.findIndex(c => c.name === name); }
  function characterUrl(name) { return 'personazhi.html#char-' + characterIndex(name); }
  function formatDate(value) {
    try { return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(value)); }
    catch (_) { return ''; }
  }
  const icons = {
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"></circle><path d="m16 16 5 5"></path></svg>',
    bookmark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3.5h11v17L12 17l-5.5 3.5z"></path></svg>',
    sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"></path></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"></path></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"></path></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M14 6l6 6-6 6"></path></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg>',
    minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"></path></svg>',
    width: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"></path></svg>',
    lines: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6h14M5 12h14M5 18h14"></path></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"></path></svg>',
    link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.2 1.2M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.2-1.2"></path></svg>',
    print: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V3h10v6M7 17H4V9h16v8h-3M7 14h10v7H7z"></path></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14M10 11v6M14 11v6"></path></svg>',
    top: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 10 6-6 6 6M12 4v16"></path></svg>'
  };

  const settings = Object.assign({ theme: 'light', fontSize: 20, leading: 1.75, measure: 690 }, readStore(KEYS.settings, {}));
  function applySettings() {
    root.dataset.theme = settings.theme;
    root.style.setProperty('--reader-size', settings.fontSize + 'px');
    root.style.setProperty('--reader-leading', settings.leading);
    root.style.setProperty('--reader-measure', settings.measure + 'px');
    document.querySelectorAll('[data-theme-choice]').forEach(btn => btn.classList.toggle('is-active', btn.dataset.themeChoice === settings.theme));
    document.querySelectorAll('.font-size-value').forEach(el => el.textContent = settings.fontSize + ' px');
    document.querySelectorAll('.measure-value').forEach(el => el.textContent = settings.measure === 620 ? 'узкая' : settings.measure === 780 ? 'широкая' : 'средняя');
    document.querySelectorAll('.leading-value').forEach(el => el.textContent = String(settings.leading).replace('.', ','));
    const themeButton = document.querySelector('[data-action="cycle-theme"]');
    if (themeButton) themeButton.setAttribute('aria-label', 'Тема: ' + ({ light: 'светлая', sepia: 'сепия', dark: 'тёмная' }[settings.theme]) + '. Сменить');
  }
  function saveSettings() { writeStore(KEYS.settings, settings); applySettings(); }
  applySettings();

  function pageIs(name) { return body.dataset.page === name; }
  function currentNav(name) { return body.dataset.nav === name ? ' aria-current="page"' : ''; }
  function buildHeader() {
    const host = document.getElementById('site-header');
    if (!host) return;
    host.innerHTML = `
      <a class="skip-link" href="#main-content">К содержанию</a>
      <div class="scroll-progress" aria-hidden="true"><span></span></div>
      <header class="site-header">
        <div class="header-inner">
          <a class="brand" href="index.html" aria-label="Дон Жуан — главная">
            <span class="brand-mark">B</span>
            <span class="brand-name">Байрон · Дон Жуан<small>Читательское издание</small></span>
          </a>
          <nav class="main-nav" aria-label="Основная навигация">
            <a href="index.html#contents"${currentNav('contents')}>Оглавление</a>
            <a href="personazhi.html"${currentNav('characters')}>Персонажи</a>
            <a href="o-poeme.html"${currentNav('about')}>О поэме</a>
            <a href="putevoditel.html"${currentNav('guide')}>Как читать</a>
          </nav>
          <div class="header-actions">
            <button class="icon-btn" type="button" data-action="open-search" aria-label="Поиск по изданию" title="Поиск · Ctrl K">${icons.search}</button>
            <a class="icon-btn bookmark-header" href="zakladki.html" aria-label="Мои закладки" title="Мои закладки">${icons.bookmark}<span class="count bookmark-count" hidden>0</span></a>
            <button class="icon-btn" type="button" data-action="cycle-theme" aria-label="Сменить тему" title="Сменить тему">${icons.sun}</button>
            <button class="icon-btn menu-button" type="button" data-action="open-menu" aria-label="Открыть меню">${icons.menu}</button>
          </div>
        </div>
      </header>`;
  }
  function buildFooter() {
    const host = document.getElementById('site-footer');
    if (!host) return;
    host.innerHTML = `<footer class="site-footer"><div class="container">
      <div class="footer-grid">
        <div class="footer-brand"><span class="brand-mark">B</span><h2>Дон Жуан</h2>
          <p>Многостраничный русскоязычный путеводитель по незавершённой эпопее Джорджа Гордона Байрона: подробные синопсисы, английские октавы, смысловые переводы и контекст.</p></div>
        <div class="footer-col"><h3>Чтение</h3><a href="posvyashchenie.html">Начать с посвящения</a><a href="pesn-1.html">Песнь первая</a><a href="index.html#contents">Все песни</a><a href="zakladki.html">Мои закладки</a></div>
        <div class="footer-col"><h3>Путеводитель</h3><a href="o-poeme.html">История и форма</a><a href="personazhi.html">Персонажи</a><a href="putevoditel.html">Как устроено издание</a><a href="pesn-17.html">Открытый финал</a></div>
      </div>
      <div class="footer-bottom"><span>Byron · 1819—1824 · Ottava rima</span><span>Это путеводитель, а не полный русский текст поэмы</span><span>Настройки хранятся только в вашем браузере</span></div>
    </div></footer>`;
  }

  function buildOverlays() {
    const search = document.createElement('div');
    search.className = 'overlay search-overlay'; search.id = 'search-overlay'; search.setAttribute('aria-hidden', 'true');
    search.innerHTML = `<button class="overlay-backdrop" data-action="close-overlay" aria-label="Закрыть поиск"></button>
      <section class="search-panel" role="dialog" aria-modal="true" aria-labelledby="search-title">
        <h2 class="sr-only" id="search-title">Поиск по изданию</h2>
        <div class="search-head">${icons.search}<input id="global-search" type="search" autocomplete="off" placeholder="Герой, место, мотив или сцена…" aria-label="Поисковый запрос"><button class="search-close" data-action="close-overlay" aria-label="Закрыть">${icons.close}</button></div>
        <div class="search-results" id="search-results"><div class="search-hint"><span>18 страниц чтения · 20 персонажей</span><span>Esc — закрыть</span></div><div class="search-empty">Начните вводить хотя бы две буквы.<br>Например: «Аидея», «Измаил» или «маскарад».</div></div>
      </section>`;
    body.appendChild(search);

    const drawer = document.createElement('div');
    drawer.className = 'overlay drawer-overlay'; drawer.id = 'drawer-overlay'; drawer.setAttribute('aria-hidden', 'true');
    drawer.innerHTML = `<button class="overlay-backdrop" data-action="close-overlay" aria-label="Закрыть меню"></button>
      <aside class="drawer-panel" role="dialog" aria-modal="true" aria-label="Меню издания">
        <div class="drawer-head"><h2>Навигация</h2><button class="icon-btn" data-action="close-overlay" aria-label="Закрыть">${icons.close}</button></div>
        <nav class="drawer-nav"><a href="index.html#contents">Оглавление <span>18</span></a><a href="personazhi.html">Персонажи <span>20</span></a><a href="o-poeme.html">О поэме <span>↗</span></a><a href="putevoditel.html">Как читать <span>↗</span></a><a href="zakladki.html">Мои закладки <span class="bookmark-count-text">0</span></a>
          <div class="drawer-cantos">${DATA.cantos.map(c => `<a href="${cantoUrl(c.id)}"><span>${c.roman}</span><span>${escapeHTML(c.shortTitle)}</span></a>`).join('')}</div>
        </nav></aside>`;
    body.appendChild(drawer);
  }

  let activeOverlay = null;
  let previousFocus = null;
  function openOverlay(id) {
    closeOverlay(false);
    const el = document.getElementById(id); if (!el) return;
    previousFocus = document.activeElement; activeOverlay = el;
    el.classList.add('is-open'); el.setAttribute('aria-hidden', 'false'); body.classList.add('no-scroll');
    if (id === 'search-overlay') {
      renderSearch('');
      setTimeout(() => document.getElementById('global-search').focus(), reducedMotion ? 0 : 220);
    } else setTimeout(() => { const btn = el.querySelector('button, a'); if (btn) btn.focus(); }, 100);
  }
  function closeOverlay(restore = true) {
    if (!activeOverlay) return;
    activeOverlay.classList.remove('is-open'); activeOverlay.setAttribute('aria-hidden', 'true');
    activeOverlay = null; body.classList.remove('no-scroll');
    if (restore && previousFocus && previousFocus.focus) previousFocus.focus();
  }

  const searchCorpus = [];
  DATA.cantos.forEach(c => {
    searchCorpus.push({ title: c.number + '. ' + c.title, roman: c.roman, place: c.place, url: cantoUrl(c.id), text: [c.dek, c.motifs.join(' '), c.characters.join(' '), c.stanza.translation].join(' ') });
    c.episodes.forEach((e, i) => searchCorpus.push({ title: e.title, roman: c.roman, place: c.number, url: cantoUrl(c.id) + '#episode-' + (i + 1), text: e.text }));
  });
  DATA.characters.forEach((c, i) => searchCorpus.push({ title: c.name, roman: 'Π', place: c.type, url: 'personazhi.html#char-' + i, text: c.text + ' ' + c.place }));
  searchCorpus.push({ title: 'Октава и голос рассказчика', roman: '§', place: 'О поэме', url: 'o-poeme.html#forma', text: 'ottava rima октава рифма ABABABCC публикация история перевод Ньюстед' });

  function normalize(s) { return String(s).toLocaleLowerCase('ru-RU').replace(/ё/g, 'е'); }
  function snippet(text, query) {
    const plain = String(text); const pos = normalize(plain).indexOf(normalize(query));
    if (pos < 0) return escapeHTML(plain.slice(0, 145)) + (plain.length > 145 ? '…' : '');
    const start = Math.max(0, pos - 55); const end = Math.min(plain.length, pos + query.length + 95);
    const selected = plain.slice(start, end); const re = new RegExp('(' + query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
    return (start ? '…' : '') + escapeHTML(selected).replace(re, '<mark>$1</mark>') + (end < plain.length ? '…' : '');
  }
  function renderSearch(query) {
    const host = document.getElementById('search-results'); if (!host) return;
    const q = query.trim();
    if (q.length < 2) {
      host.innerHTML = '<div class="search-hint"><span>18 страниц чтения · 20 персонажей</span><span>Esc — закрыть</span></div><div class="search-empty">Начните вводить хотя бы две буквы.<br>Например: «Аидея», «Измаил» или «маскарад».</div>';
      return;
    }
    const nq = normalize(q);
    const results = searchCorpus.map(item => {
      const title = normalize(item.title); const text = normalize(item.text); let score = 0;
      if (title.includes(nq)) score += 8;
      if (title.startsWith(nq)) score += 5;
      if (text.includes(nq)) score += 2;
      if (normalize(item.place).includes(nq)) score += 3;
      return { item, score };
    }).filter(r => r.score > 0).sort((a,b) => b.score - a.score).slice(0, 12);
    host.innerHTML = `<div class="search-hint"><span>Найдено: ${results.length}</span><span>Enter — открыть</span></div>` + (results.length ? results.map(({item}) => `<a class="search-result" href="${item.url}"><span class="result-num">${item.roman}</span><span><h3>${escapeHTML(item.title)}</h3><p>${snippet(item.text, q)}</p></span><span class="result-place">${escapeHTML(item.place)}</span></a>`).join('') : `<div class="search-empty">Ничего не найдено.<br>Попробуйте более короткий запрос.</div>`);
  }

  function getBookmarks() { return readStore(KEYS.bookmarks, []); }
  function updateBookmarkUI() {
    const marks = getBookmarks(); const ids = marks.map(m => m.id);
    document.querySelectorAll('.bookmark-count').forEach(el => { el.textContent = marks.length; el.hidden = !marks.length; });
    document.querySelectorAll('.bookmark-count-text').forEach(el => el.textContent = marks.length);
    document.querySelectorAll('[data-bookmark-id]').forEach(el => {
      const saved = ids.includes(el.dataset.bookmarkId); el.classList.toggle('is-saved', saved); el.classList.toggle('is-saved', saved);
      el.setAttribute('aria-pressed', String(saved));
      const label = el.querySelector('[data-save-label]'); if (label) label.textContent = saved ? 'Место сохранено' : 'Сохранить место';
    });
    document.dispatchEvent(new CustomEvent('byron:bookmarks', { detail: marks }));
  }
  function toggleBookmark(el) {
    const marks = getBookmarks(); const id = el.dataset.bookmarkId; const index = marks.findIndex(m => m.id === id);
    if (index >= 0) { const removed = marks.splice(index, 1)[0]; writeStore(KEYS.bookmarks, marks); toast('Закладка удалена'); updateBookmarkUI(); return removed; }
    const canto = getCanto(el.dataset.canto || body.dataset.canto);
    const mark = {
      id, canto: canto ? canto.id : '', page: el.dataset.page || (canto ? cantoUrl(canto.id) : location.pathname.split('/').pop()),
      roman: el.dataset.roman || (canto ? canto.roman : 'B'), title: el.dataset.title || (canto ? canto.number + '. ' + canto.title : document.title),
      excerpt: el.dataset.excerpt || '', scroll: el.dataset.pageMark === 'true' ? Math.round(window.scrollY) : 0, date: new Date().toISOString()
    };
    marks.unshift(mark); writeStore(KEYS.bookmarks, marks); updateBookmarkUI(); toast('Закладка сохранена', 'Открыть', () => location.href = 'zakladki.html'); return mark;
  }

  function toast(message, actionLabel, action) {
    let stack = document.querySelector('.toast-stack');
    if (!stack) { stack = document.createElement('div'); stack.className = 'toast-stack'; stack.setAttribute('aria-live', 'polite'); body.appendChild(stack); }
    const el = document.createElement('div'); el.className = 'toast';
    const text = document.createElement('span'); text.textContent = message; el.appendChild(text);
    if (actionLabel && action) { const btn = document.createElement('button'); btn.textContent = actionLabel; btn.addEventListener('click', action); el.appendChild(btn); }
    stack.appendChild(el);
    setTimeout(() => { el.classList.add('is-leaving'); setTimeout(() => el.remove(), 400); }, actionLabel ? 6000 : 3600);
  }

  function getRead() { return readStore(KEYS.read, []); }
  function toggleRead(id) {
    const read = getRead(); const index = read.indexOf(id);
    if (index >= 0) read.splice(index, 1); else read.push(id);
    writeStore(KEYS.read, read); updateReadUI(); toast(index >= 0 ? 'Отметка о чтении снята' : 'Песнь отмечена прочитанной');
  }
  function updateReadUI() {
    const read = getRead();
    document.querySelectorAll('[data-read-canto]').forEach(el => {
      const done = read.includes(el.dataset.readCanto); el.classList.toggle('is-read', done);
      if (el.matches('button')) { el.classList.toggle('is-active', done); el.setAttribute('aria-pressed', String(done)); const label = el.querySelector('[data-read-label]'); if (label) label.textContent = done ? 'Прочитано' : 'Отметить прочитанной'; }
      const dot = el.querySelector('.read-dot'); if (dot) dot.hidden = !done;
    });
  }

  function saveRecent() {
    if (!pageIs('canto')) return;
    const c = getCanto(body.dataset.canto); if (!c) return;
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight); const percent = Math.min(100, Math.round(scrollY / max * 100));
    writeStore(KEYS.recent, { canto: c.id, page: cantoUrl(c.id), title: c.number + '. ' + c.title, roman: c.roman, scroll: Math.round(scrollY), percent, date: new Date().toISOString() });
  }
  function setupResume() {
    if (!pageIs('canto')) return;
    const recent = readStore(KEYS.recent, null); if (!recent || recent.canto !== body.dataset.canto || recent.scroll < 500 || location.hash || location.search) return;
    try { if (sessionStorage.getItem('byron.resume.dismissed') === recent.page + recent.scroll) return; } catch (_) {}
    const el = document.createElement('div'); el.className = 'resume-toast';
    el.innerHTML = `<p>Вы остановились здесь на отметке <strong>${recent.percent}%</strong>. Вернуться к сохранённой позиции?</p><div><button class="btn btn-small" data-action="restore-position" data-scroll="${recent.scroll}">Продолжить</button><button class="btn btn-small btn-outline" data-action="dismiss-resume">Остаться в начале</button></div>`;
    body.appendChild(el); setTimeout(() => el.classList.add('is-visible'), 900);
  }

  function cycleTheme() {
    const list = ['light','sepia','dark']; settings.theme = list[(list.indexOf(settings.theme) + 1) % list.length]; saveSettings();
    toast('Тема: ' + ({ light: 'светлая', sepia: 'сепия', dark: 'тёмная' }[settings.theme]));
  }
  function copyLink() {
    const url = location.href;
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(() => toast('Ссылка скопирована')).catch(() => fallbackCopy(url));
    else fallbackCopy(url);
  }
  function fallbackCopy(text) {
    const area = document.createElement('textarea'); area.value = text; area.style.position = 'fixed'; area.style.opacity = '0'; body.appendChild(area); area.select();
    try { document.execCommand('copy'); toast('Ссылка скопирована'); } catch (_) { toast('Не удалось скопировать ссылку'); }
    area.remove();
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-action], [data-theme-choice], [data-bookmark-id], [data-read-canto]');
    if (!trigger) return;
    if (trigger.hasAttribute('data-bookmark-id') && !trigger.dataset.action) { event.preventDefault(); toggleBookmark(trigger); return; }
    if (trigger.hasAttribute('data-read-canto') && trigger.tagName === 'BUTTON') { event.preventDefault(); toggleRead(trigger.dataset.readCanto); return; }
    if (trigger.dataset.themeChoice) { settings.theme = trigger.dataset.themeChoice; saveSettings(); return; }
    const action = trigger.dataset.action;
    if (!action) return;
    if (action === 'open-search') openOverlay('search-overlay');
    else if (action === 'open-menu') openOverlay('drawer-overlay');
    else if (action === 'close-overlay') closeOverlay();
    else if (action === 'cycle-theme') cycleTheme();
    else if (action === 'font-inc') { settings.fontSize = Math.min(25, settings.fontSize + 1); saveSettings(); }
    else if (action === 'font-dec') { settings.fontSize = Math.max(17, settings.fontSize - 1); saveSettings(); }
    else if (action === 'cycle-leading') { const values = [1.6,1.75,1.9]; settings.leading = values[(values.indexOf(settings.leading) + 1) % values.length] || 1.6; saveSettings(); }
    else if (action === 'cycle-measure') { const values = [620,690,780]; settings.measure = values[(values.indexOf(settings.measure) + 1) % values.length] || 620; saveSettings(); }
    else if (action === 'translation') { const panel = trigger.nextElementSibling; const open = panel && panel.classList.toggle('is-open'); trigger.setAttribute('aria-expanded', String(!!open)); trigger.textContent = open ? 'Скрыть смысловой перевод' : 'Показать смысловой перевод'; }
    else if (action === 'copy-link') copyLink();
    else if (action === 'print') window.print();
    else if (action === 'scroll-top') scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    else if (action === 'restore-position') { const target = Number(trigger.dataset.scroll || 0); trigger.closest('.resume-toast').remove(); scrollTo({ top: target, behavior: reducedMotion ? 'auto' : 'smooth' }); }
    else if (action === 'dismiss-resume') { const recent = readStore(KEYS.recent, null); try { if (recent) sessionStorage.setItem('byron.resume.dismissed', recent.page + recent.scroll); } catch (_) {} trigger.closest('.resume-toast').remove(); }
  });

  document.addEventListener('input', event => { if (event.target.id === 'global-search') renderSearch(event.target.value); });
  document.addEventListener('keydown', event => {
    const tag = document.activeElement && document.activeElement.tagName;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); openOverlay('search-overlay'); return; }
    if (event.key === '/' && !['INPUT','TEXTAREA'].includes(tag)) { event.preventDefault(); openOverlay('search-overlay'); return; }
    if (event.key === 'Escape' && activeOverlay) { closeOverlay(); return; }
    if (event.key === 'Enter' && document.activeElement && document.activeElement.id === 'global-search') { const first = document.querySelector('.search-result'); if (first) { event.preventDefault(); first.click(); } }
    if (event.key === 'Tab' && activeOverlay) {
      const nodes = Array.from(activeOverlay.querySelectorAll('a[href], button:not([disabled]), input')).filter(n => n.offsetParent !== null);
      if (!nodes.length) return; const first = nodes[0], last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  let ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight); const p = Math.max(0, Math.min(1, scrollY / max));
      const bar = document.querySelector('.scroll-progress span'); if (bar) bar.style.transform = 'scaleX(' + p + ')';
      const header = document.querySelector('.site-header'); if (header) header.classList.toggle('is-scrolled', scrollY > 30);
      document.querySelectorAll('.read-percent').forEach(el => el.textContent = Math.round(p * 100) + '%');
      ticking = false;
    });
  }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll, { passive: true });
  let recentTimer; addEventListener('scroll', () => { clearTimeout(recentTimer); recentTimer = setTimeout(saveRecent, 650); }, { passive: true });
  addEventListener('beforeunload', saveRecent);

  function setupReveals() {
    const elements = document.querySelectorAll('.reveal, .reveal-stagger');
    if (reducedMotion || !('IntersectionObserver' in window)) { elements.forEach(el => el.classList.add('is-visible')); return; }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } }), { threshold: .12, rootMargin: '0px 0px -5% 0px' });
    elements.forEach(el => observer.observe(el));
  }

  buildHeader(); buildFooter(); buildOverlays(); applySettings(); updateBookmarkUI(); updateReadUI(); onScroll();
  requestAnimationFrame(() => { body.classList.add('is-ready'); setupReveals(); setupResume(); });
  addEventListener('load', () => setTimeout(() => {
    if (!location.hash) return;
    let id = location.hash.slice(1);
    try { id = decodeURIComponent(id); } catch (_) {}
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ block: 'start', behavior: 'auto' });
  }, 80));

  window.Byron = { DATA, KEYS, icons, escapeHTML, cantoUrl, getCanto, characterIndex, characterUrl, formatDate, readStore, writeStore, getBookmarks, updateBookmarkUI, getRead, updateReadUI, toast, reducedMotion, applySettings, setupReveals, onScroll };
})();
