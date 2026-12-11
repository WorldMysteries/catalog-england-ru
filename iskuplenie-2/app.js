/* ПЕРЕПЛЁТ — общая логика издания */
(function () {
  'use strict';

  const CHAPTERS = [
    {
      n: 1, file: 'chapter-01.html', title: 'Дом в конце лета',
      part: 'Часть I · Англия, 1935',
      group: 'Часть I. Англия, 1935',
      dek: 'Толлисы собираются в загородном доме. Брайони пишет пьесу, а взрослые привозят с собой будущую катастрофу.'
    },
    {
      n: 2, file: 'chapter-02.html', title: 'Фонтан и письмо',
      part: 'Часть I · Англия, 1935',
      group: 'Часть I. Англия, 1935',
      dek: 'Ссора у фонтана, неотправленное признание и лист бумаги, который попадает не в те руки.'
    },
    {
      n: 3, file: 'chapter-03.html', title: 'Библиотека',
      part: 'Часть I · Англия, 1935',
      group: 'Часть I. Англия, 1935',
      dek: 'Одно случайно увиденное объятие превращается в доказательство вины — в глазах тринадцатилетней свидетельницы.'
    },
    {
      n: 4, file: 'chapter-04.html', title: 'Ночь в парке',
      part: 'Часть I · Англия, 1935',
      group: 'Часть I. Англия, 1935',
      dek: 'Пропадают близнецы, в темноте происходит преступление, и детская уверенность становится приговором.'
    },
    {
      n: 5, file: 'chapter-05.html', title: 'Дорога к морю',
      part: 'Часть II · Франция, 1940',
      group: 'Часть II. Франция, 1940',
      dek: 'Робби Тёрнер, бывший заключённый, идёт с армией к Дюнкерку. Война отмеряет всё, кроме надежды.'
    },
    {
      n: 6, file: 'chapter-06.html', title: 'Госпиталь',
      part: 'Часть III · Лондон, 1940',
      group: 'Часть III. Лондон, 1940',
      dek: 'Брайони выбирает сестринский халат вместо Кембриджа. Работа не даёт забыть о том, что она сделала.'
    },
    {
      n: 7, file: 'chapter-07.html', title: 'Свадьба и встреча',
      part: 'Часть III · Лондон, 1940',
      group: 'Часть III. Лондон, 1940',
      dek: 'На свадьбе Лолы Брайони видит прошлое без прикрас — и решает прийти к Сесилии и Робби с правдой.'
    },
    {
      n: 8, file: 'chapter-08.html', title: 'Епилог',
      part: 'Епилог · Лондон, 1999',
      group: 'Епилог. Лондон, 1999',
      dek: 'Спустя шестьдесят лет Брайони рассказывает, зачем написала эту книгу — и что в ней было придумано.'
    }
  ];

  const NAV = [
    { href: 'index.html', label: 'Издание', key: 'home' },
    { href: 'contents.html', label: 'Оглавление', key: 'contents' },
    { href: 'characters.html', label: 'Герои и места', key: 'characters' },
    { href: 'themes.html', label: 'Темы', key: 'themes' },
    { href: 'about.html', label: 'О романе', key: 'about' },
    { href: 'library.html', label: 'Моя полка', key: 'library' }
  ];

  const ICONS = {
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7"/></svg>',
    arrowLeft: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5m7 7-7-7 7-7"/></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    half: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4v16" fill="currentColor" stroke="none"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4V4z"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"/></svg>',
    type: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M9 6v13M15 6v13M6 19h6M12 19h6"/></svg>',
    print: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4a2 2 0 01-2-2v-4a2 2 0 012-2h16a2 2 0 012 2v4a2 2 0 01-2 2h-2M6 14h12v7H6z"/></svg>',
    list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    feather: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4c-4-1-8 1-11 4l-4 4 4 1 1 4 4-4c3-3 5-7 4-11zM4 20l6-6M10 18l2-2"/></svg>',
    bookmarkBig: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4V4z"/></svg>',
    book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 016.5 3H20v18H6.5A2.5 2.5 0 014 18.5v-13zM4 18.5A2.5 2.5 0 016.5 16H20"/></svg>',
    quote: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6H5a2 2 0 00-2 2v4a2 2 0 002 2h3l-1 4M20 6h-4a2 2 0 00-2 2v4a2 2 0 002 2h3l-1 4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15.2A8.5 8.5 0 018.8 4 8.5 8.5 0 1020 15.2z"/></svg>',
    location: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.1 7-11a7 7 0 10-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>'
  };

  const STORE = {
    theme: 'pereplet-theme',
    font: 'pereplet-font',
    completed: 'pereplet-completed',
    last: 'pereplet-last',
    bookmarks: 'pereplet-bookmarks'
  };

  function read(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : JSON.parse(value);
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* no storage available */ }
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  function chapterByNumber(n) { return CHAPTERS.find(c => c.n === Number(n)); }
  function bookmarkList() { const b = read(STORE.bookmarks, []); return Array.isArray(b) ? b : []; }

  function getCompleted() {
    const value = read(STORE.completed, []);
    return Array.isArray(value) ? value.filter(n => Number.isInteger(n) && n >= 1 && n <= 8) : [];
  }
  function setCompleted(list) { write(STORE.completed, [...new Set(list)].sort((a, b) => a - b)); }

  function getLast() {
    const value = read(STORE.last, null);
    if (!value || !Number.isInteger(value.n) || !chapterByNumber(value.n)) return null;
    return value;
  }

  function applyPreferences() {
    const theme = read(STORE.theme, 'paper');
    document.documentElement.dataset.theme = ['paper', 'sepia', 'night'].includes(theme) ? theme : 'paper';
    const font = Number(read(STORE.font, 19));
    const safeFont = Number.isFinite(font) ? Math.min(23, Math.max(17, font)) : 19;
    document.documentElement.style.setProperty('--reader-size', safeFont + 'px');
  }

  function themeCycle() {
    const order = ['paper', 'sepia', 'night'];
    const current = document.documentElement.dataset.theme || 'paper';
    const next = order[(order.indexOf(current) + 1) % order.length];
    document.documentElement.dataset.theme = next;
    write(STORE.theme, next);
    updateThemeButtons();
    const labels = { paper: 'Светлая тема', sepia: 'Сепия', night: 'Ночная тема' };
    showToast(labels[next]);
  }

  function fontStep(delta) {
    const current = Number(read(STORE.font, 19));
    const next = Math.min(23, Math.max(17, current + delta));
    write(STORE.font, next);
    document.documentElement.style.setProperty('--reader-size', next + 'px');
    document.querySelectorAll('[data-font-display]').forEach(el => { el.textContent = next; });
    showToast('Размер текста: ' + next + ' px');
  }

  function updateThemeButtons() {
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      const theme = document.documentElement.dataset.theme || 'paper';
      const name = theme === 'night' ? 'Ночная тема — переключить' : theme === 'sepia' ? 'Сепия — переключить' : 'Светлая тема — переключить';
      btn.setAttribute('aria-label', name);
      btn.setAttribute('title', name);
    });
  }

  function showToast(message) {
    let toast = document.querySelector('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
  }

  function renderHeader() {
    const mount = document.getElementById('site-header');
    if (!mount) return;
    const page = document.body.dataset.page || '';
    const nav = NAV.map(item => {
      const current = page === item.key ? ' aria-current="page"' : '';
      return `<a href="${item.href}"${current}>${item.label}</a>`;
    }).join('');
    const mobileNav = NAV.map(item => `<a href="${item.href}"><span>${pad(NAV.indexOf(item) + 1)}</span>${item.label}</a>`).join('') +
      `<a href="${getLast() ? getLast().file : 'chapter-01.html'}"><span>↗</span>${getLast() ? 'Продолжить чтение' : 'Начать чтение'}</a>`;
    mount.innerHTML = `
      <a class="skip-link" href="#main">Перейти к содержанию</a>
      <header class="site-header">
        <div class="container header-inner">
          <a class="brand" href="index.html" aria-label="Переплёт — на главную">
            <span class="brand-mark" aria-hidden="true">П</span>
            <span class="brand-text">
              <span class="brand-name">ПЕРЕПЛЁТ</span>
              <span class="brand-sub">издания для неспешного чтения</span>
            </span>
          </a>
          <nav class="main-nav" aria-label="Основная навигация">${nav}</nav>
          <div class="header-actions">
            <button class="icon-btn" type="button" data-theme-toggle aria-label="Переключить тему">${ICONS.half}</button>
            <a class="btn btn-sm" href="${getLast() ? getLast().file : 'chapter-01.html'}">Читать ${ICONS.arrow}</a>
            <button class="icon-btn menu-btn" type="button" aria-label="Открыть меню" aria-expanded="false" data-menu-btn>${ICONS.menu}</button>
          </div>
        </div>
      </header>
      <div class="mobile-nav" id="mobile-nav">
        ${mobileNav}
        <div class="mobile-nav-foot">Редакционное издание · Иэн Макьюэн · 2001</div>
      </div>`;
    updateThemeButtons();
    mount.querySelectorAll('[data-theme-toggle]').forEach(btn => btn.addEventListener('click', themeCycle));
    const menuBtn = mount.querySelector('[data-menu-btn]');
    const mobile = mount.querySelector('#mobile-nav');
    if (menuBtn && mobile) {
      menuBtn.addEventListener('click', () => {
        const open = mobile.classList.toggle('is-open');
        menuBtn.setAttribute('aria-expanded', String(open));
        menuBtn.innerHTML = open ? ICONS.close : ICONS.menu;
        document.body.style.overflow = open ? 'hidden' : '';
      });
      mobile.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
        mobile.classList.remove('is-open');
        document.body.style.overflow = '';
      }));
    }
  }

  function renderFooter() {
    const mount = document.getElementById('site-footer');
    if (!mount) return;
    mount.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-top">
            <div class="footer-brand">
              <a class="brand" href="index.html" aria-label="Переплёт — на главную">
                <span class="brand-mark" aria-hidden="true">П</span>
                <span class="brand-text">
                  <span class="brand-name">ПЕРЕПЛЁТ</span>
                  <span class="brand-sub">издания для неспешного чтения</span>
                </span>
              </a>
              <p class="footer-statement">Книги, которые стоит читать медленно. С комментариями, картой героев и тишиной для собственных мыслей.</p>
            </div>
            <div class="footer-col">
              <h3>Издание</h3>
              <a href="contents.html">Оглавление</a>
              <a href="chapter-01.html">Начать чтение</a>
              <a href="library.html">Моя полка</a>
              <a href="about.html">О романе и авторе</a>
              <a href="themes.html">Темы и мотивы</a>
            </div>
            <div class="footer-col">
              <h3>Справочник</h3>
              <a href="characters.html">Герои</a>
              <a href="characters.html#places">Места</a>
              <a href="about.html#edition">Об этом издании</a>
              <a href="contents.html#progress">Ваш прогресс</a>
            </div>
          </div>
          <div class="footer-bottom">
            <p class="footer-note">«Искупление» Иэна Макьюэна (2001) — редакционное издание: пересказ ключевых эпизодов и комментарии. Текст романа не воспроизводится. Издание создано для неспешного знакомства с книгой и её темами.</p>
            <span class="footer-mark">Переплёт · MMXXVI</span>
          </div>
        </div>
      </footer>`;
  }

  function renderTOCRail() {
    const rail = document.getElementById('reader-toc');
    if (!rail) return;
    const current = Number(document.body.dataset.chapter || 0);
    const completed = getCompleted();
    const groups = [...new Set(CHAPTERS.map(c => c.group))];
    const links = groups.map(group => {
      const linksInGroup = CHAPTERS.filter(c => c.group === group).map(c => `
        <a class="toc-link ${c.n === current ? 'is-current' : ''} ${completed.includes(c.n) ? 'is-read' : ''}" href="${c.file}" ${c.n === current ? 'aria-current="page"' : ''}>
          <span class="num">${completed.includes(c.n) ? '✓' : pad(c.n)}</span>
          <span>${c.title}</span>
        </a>`).join('');
      return `<div class="toc-group"><p class="toc-group-label">${group}</p>${linksInGroup}</div>`;
    }).join('');
    rail.innerHTML = `
      <div class="toc-small-head"><span>Содержание</span><a href="contents.html">всё</a></div>
      <p class="toc-book">Искупление</p>
      <p class="toc-author">Иэн Макьюэн</p>
      <div class="toc-progress">
        <div class="toc-progress-top"><strong data-toc-percent>${Math.round((completed.length / CHAPTERS.length) * 100)}%</strong><span>прочитано</span></div>
        <div class="toc-bar"><span style="width:${(completed.length / CHAPTERS.length) * 100}%"></span></div>
      </div>
      ${links}
      <div class="toc-rail-foot">
        <a href="characters.html">Герои и места <span>${ICONS.arrow}</span></a>
        <a href="themes.html">Темы и мотивы <span>${ICONS.arrow}</span></a>
        <a href="about.html">О романе <span>${ICONS.arrow}</span></a>
      </div>`;
  }

  function renderReaderDrawer() {
    const mount = document.getElementById('reader-drawer-mount');
    if (!mount) return;
    const railMarkup = document.getElementById('reader-toc');
    const source = railMarkup ? railMarkup.innerHTML : '';
    mount.innerHTML = `
      <div class="drawer-overlay" data-drawer-overlay></div>
      <aside class="reader-drawer" id="reader-drawer" aria-label="Содержание издания" aria-hidden="true">
        <div class="drawer-head"><strong>Содержание</strong><button class="drawer-close" type="button" data-drawer-close aria-label="Закрыть содержание">${ICONS.close}</button></div>
        ${source}
      </aside>`;
    const drawer = mount.querySelector('.reader-drawer');
    const overlay = mount.querySelector('[data-drawer-overlay]');
    const close = () => {
      drawer.classList.remove('is-open');
      overlay.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };
    const open = () => {
      drawer.classList.add('is-open');
      overlay.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    };
    const trigger = document.querySelector('[data-drawer-open]');
    if (trigger) trigger.addEventListener('click', open);
    mount.querySelectorAll('[data-drawer-close]').forEach(el => el.addEventListener('click', close));
    overlay.addEventListener('click', close);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }

  function renderReaderTools() {
    const mount = document.getElementById('reader-tools');
    if (!mount) return;
    const n = Number(document.body.dataset.chapter);
    const saved = bookmarkList().includes(n);
    mount.innerHTML = `
      <div class="tools-left">
        <button class="tool-btn" type="button" data-drawer-open aria-label="Открыть содержание">
          ${ICONS.list}<span class="tool-label">Содержание</span>
        </button>
        <span class="tool-divider" aria-hidden="true"></span>
        <button class="tool-btn font-size-btn" type="button" data-font-down aria-label="Уменьшить размер текста">A−</button>
        <span class="tool-btn font-size-btn" aria-hidden="true"><span data-font-display>${Number(read(STORE.font, 19))}</span></span>
        <button class="tool-btn font-size-btn" type="button" data-font-up aria-label="Увеличить размер текста">A+</button>
      </div>
      <div class="tools-right">
        <button class="tool-btn ${saved ? 'is-saved' : ''}" type="button" data-bookmark="${n}" aria-pressed="${saved}" aria-label="${saved ? 'Убрать закладку' : 'Поставить закладку'}">
          ${ICONS.bookmark}<span class="tool-label">${saved ? 'В закладках' : 'В закладки'}</span>
        </button>
        <button class="tool-btn theme-dot-btn" type="button" data-theme-toggle aria-label="Сменить тему">
          <span class="theme-dot" aria-hidden="true"></span><span class="tool-label">Тема</span>
        </button>
        <button class="tool-btn" type="button" data-print aria-label="Распечатать страницу">
          ${ICONS.print}<span class="tool-label">Печать</span>
        </button>
      </div>`;
    mount.querySelector('[data-font-down]')?.addEventListener('click', () => fontStep(-1));
    mount.querySelector('[data-font-up]')?.addEventListener('click', () => fontStep(1));
    mount.querySelectorAll('[data-theme-toggle]').forEach(btn => btn.addEventListener('click', themeCycle));
    mount.querySelector('[data-print]')?.addEventListener('click', () => window.print());
    mount.querySelector('[data-bookmark]')?.addEventListener('click', e => {
      const button = e.currentTarget;
      const number = Number(button.dataset.bookmark);
      let bookmarks = bookmarkList();
      const exists = bookmarks.includes(number);
      bookmarks = exists ? bookmarks.filter(item => item !== number) : [...bookmarks, number];
      write(STORE.bookmarks, bookmarks);
      button.classList.toggle('is-saved', !exists);
      button.setAttribute('aria-pressed', String(!exists));
      button.setAttribute('aria-label', exists ? 'Поставить закладку' : 'Убрать закладку');
      button.innerHTML = `${ICONS.bookmark}<span class="tool-label">${exists ? 'В закладки' : 'В закладках'}</span>`;
      showToast(exists ? 'Закладка убрана' : 'Страница сохранена в закладках');
    });
    updateThemeButtons();
  }

  function renderChapterNav() {
    const mount = document.getElementById('chapter-nav');
    if (!mount) return;
    const n = Number(document.body.dataset.chapter);
    const prev = chapterByNumber(n - 1);
    const next = chapterByNumber(n + 1);
    const prevCard = prev ? `
      <a class="next-card" href="${prev.file}">
        <span class="next-eyebrow">${ICONS.arrowLeft} Предыдущий эпизод</span>
        <h4>${prev.title}</h4>
        <span class="next-num">${pad(prev.n)}</span>
      </a>` : '<div class="next-card is-empty" aria-hidden="true"></div>';
    const nextCard = next ? `
      <a class="next-card next-right" href="${next.file}">
        <span class="next-eyebrow">Следующий эпизод ${ICONS.arrow}</span>
        <h4>${next.title}</h4>
        <span class="next-num">${pad(next.n)}</span>
      </a>` : `
      <a class="next-card next-right" href="contents.html">
        <span class="next-eyebrow">Вернуться к оглавлению ${ICONS.arrow}</span>
        <h4>Все эпизоды издания</h4>
        <span class="next-num">↩</span>
      </a>`;
    mount.innerHTML = prevCard + nextCard;
  }

  function renderMarkRead() {
    const mount = document.querySelector('[data-mark-read]');
    if (!mount) return;
    const n = Number(document.body.dataset.chapter);
    const isRead = getCompleted().includes(n);
    mount.classList.toggle('is-read', isRead);
    mount.setAttribute('aria-pressed', String(isRead));
    mount.innerHTML = `${ICONS.check} ${isRead ? 'Эпизод прочитан' : 'Отметить прочитанным'}`;
  }

  function initReadingPage() {
    if (!document.body.classList.contains('reading')) return;
    const n = Number(document.body.dataset.chapter);
    const chapter = chapterByNumber(n);
    if (!chapter) return;

    const completed = getCompleted();
    renderTOCRail();
    renderReaderTools();
    renderReaderDrawer();
    renderChapterNav();
    renderMarkRead();

    const article = document.querySelector('.chapter-body');
    if (article) {
      const words = article.textContent.trim().split(/\s+/).length;
      const minutes = Math.max(4, Math.round(words / 170));
      document.querySelectorAll('[data-reading-time]').forEach(el => { el.textContent = '≈ ' + minutes + ' мин'; });
    }

    const bar = document.querySelector('#page-progress span');
    const last = { n, file: chapter.file, title: chapter.title, updated: Date.now() };
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const root = document.documentElement;
        const max = root.scrollHeight - window.innerHeight;
        const percent = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 100;
        if (bar) bar.style.width = percent + '%';
        const savedLast = getLast();
        saveLast({ ...last, scroll: Math.round(percent) });
        if (percent > 93 && !getCompleted().includes(n)) {
          const list = getCompleted();
          list.push(n);
          setCompleted(list);
          renderMarkRead();
          renderTOCRail();
          showToast('Эпизод отмечен прочитанным');
        }
        ticking = false;
      });
    };
    function saveLast(payload) {
      const previous = read(STORE.last, null);
      if (!previous || previous.n !== n || Math.abs((previous.scroll || 0) - (payload.scroll || 0)) > 2) {
        write(STORE.last, payload);
      }
    }
    write(STORE.last, last);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const markRead = document.querySelector('[data-mark-read]');
    if (markRead) markRead.addEventListener('click', () => {
      const list = getCompleted();
      const isRead = list.includes(n);
      setCompleted(isRead ? list.filter(item => item !== n) : [...list, n]);
      renderMarkRead();
      renderTOCRail();
      showToast(isRead ? 'Отметка снята' : 'Эпизод отмечен прочитанным');
    });

    document.addEventListener('keydown', e => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      if (e.key === 'ArrowLeft' && chapterByNumber(n - 1)) window.location.href = chapterByNumber(n - 1).file;
      if (e.key === 'ArrowRight' && chapterByNumber(n + 1)) window.location.href = chapterByNumber(n + 1).file;
    });
  }

  function initContinuePanels() {
    const last = getLast();
    const completed = getCompleted();
    const percent = Math.round((completed.length / CHAPTERS.length) * 100);
    document.querySelectorAll('[data-continue-link]').forEach(a => {
      a.href = last ? last.file : 'chapter-01.html';
      const title = a.querySelector('[data-continue-title]');
      const kicker = a.querySelector('[data-continue-kicker]');
      if (title) title.textContent = last ? 'Продолжить: ' + last.title : 'Дом в конце лета';
      if (kicker) kicker.textContent = last ? 'Вы остановились здесь' : 'Начните с первого эпизода';
      const label = a.querySelector('[data-continue-label]');
      if (label) label.textContent = last ? 'Продолжить чтение' : 'Начать чтение';
    });
    document.querySelectorAll('[data-progress-percent]').forEach(el => { el.textContent = percent + '%'; });
    document.querySelectorAll('[data-progress-bar]').forEach(el => { el.style.width = percent + '%'; });
    document.querySelectorAll('[data-progress-label]').forEach(el => {
      el.textContent = completed.length ? `Прочитано ${completed.length} из ${CHAPTERS.length}` : 'Вы ещё не начали читать';
    });
    document.querySelectorAll('[data-completed-count]').forEach(el => { el.textContent = completed.length; });
    document.querySelectorAll('[data-resume-title]').forEach(el => {
      el.textContent = last ? last.title : 'Начните с первой страницы';
    });
    document.querySelectorAll('[data-last-chapter]').forEach(el => {
      el.textContent = last ? 'Эпизод ' + pad(last.n) : 'Эпизод 01';
      el.href = last ? last.file : 'chapter-01.html';
    });
    const next = CHAPTERS.find(c => !completed.includes(c.n)) || CHAPTERS[0];
    document.querySelectorAll('[data-next-unread]').forEach(el => {
      el.textContent = next.title;
      el.href = next.file;
    });
  }

  function initEpisodeListState() {
    const completed = getCompleted();
    const last = getLast();
    document.querySelectorAll('[data-episode]').forEach(row => {
      const n = Number(row.dataset.episode);
      const state = row.querySelector('.episode-state');
      if (!state) return;
      if (completed.includes(n)) {
        state.textContent = 'Прочитано';
        state.classList.add('is-read');
      } else if (last && last.n === n) {
        state.textContent = 'Продолжить';
        state.classList.add('is-current');
      }
      if (last && last.n === n) row.classList.add('is-current-row');
    });
    document.querySelectorAll('[data-toc-link]').forEach(link => {
      if (completed.includes(Number(link.dataset.tocLink))) link.classList.add('is-read');
    });
  }

  function renderLibraryPage() {
    const list = document.getElementById('library-list');
    const marks = document.getElementById('library-bookmarks');
    if (!list && !marks) return;
    const completed = getCompleted();
    const bookmarks = bookmarkList();
    const last = getLast();
    document.querySelectorAll('[data-bookmark-count]').forEach(el => { el.textContent = bookmarks.length; });

    if (list) {
      list.innerHTML = CHAPTERS.map(c => {
        const isDone = completed.includes(c.n);
        const isLast = last && last.n === c.n;
        return `
          <a class="library-row ${isDone ? 'is-done' : ''}" href="${c.file}">
            <span class="library-check" aria-hidden="true">${isDone ? '✓' : pad(c.n)}</span>
            <span class="library-copy">
              <span class="library-title">${c.title}</span>
              <span class="library-meta">${c.part} · ${isDone ? 'прочитано' : isLast ? 'вы остановились здесь' : 'ещё не прочитано'}</span>
            </span>
            <span class="library-action">${isDone ? 'Перечитать' : isLast ? 'Продолжить' : 'Читать'} →</span>
          </a>`;
      }).join('');
    }

    if (marks) {
      if (!bookmarks.length) {
        marks.innerHTML = `
          <div class="library-empty">
            Пока пусто. Нажмите на значок закладки в начале главы — и страница появится здесь.
            <a class="text-link" href="chapter-01.html" style="margin-top:16px;">Начать чтение</a>
          </div>`;
      } else {
        marks.innerHTML = bookmarks.sort((a, b) => a - b).map(n => {
          const c = chapterByNumber(n);
          if (!c) return '';
          return `
            <a class="bookmark-row" href="${c.file}">
              <span class="bookmark-num">${pad(c.n)}</span>
              <span class="bookmark-copy"><span class="library-title">${c.title}</span><span class="library-meta">${c.part}</span></span>
            </a>`;
        }).join('');
      }
    }
    const clearMarks = document.querySelector('[data-clear-bookmarks]');
    if (clearMarks) clearMarks.disabled = bookmarks.length === 0;
  }

  function initGlobal() {
    applyPreferences();
    renderHeader();
    renderFooter();
    initReadingPage();
    renderLibraryPage();
    initContinuePanels();
    initEpisodeListState();
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      if (!btn.closest('#site-header') && !btn.closest('#reader-tools')) btn.addEventListener('click', themeCycle);
    });
    document.addEventListener('click', e => {
      const clearProgress = e.target.closest('[data-clear-progress]');
      if (clearProgress) {
        setCompleted([]);
        write(STORE.last, null);
        renderLibraryPage();
        initContinuePanels();
        showToast('Прогресс чтения сброшен');
      }
      const clearMarks = e.target.closest('[data-clear-bookmarks]');
      if (clearMarks) {
        write(STORE.bookmarks, []);
        renderLibraryPage();
        showToast('Закладки очищены');
      }
    });
    document.querySelectorAll('[data-current-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGlobal);
  } else {
    initGlobal();
  }
})();
