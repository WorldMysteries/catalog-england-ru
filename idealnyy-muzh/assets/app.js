/* ==========================================================================
   «Идеальный муж» — издание для чтения
   Чистый JS: навигация, темы, размер шрифта, прогресс, закладки, меню
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Данные издания
     ------------------------------------------------------------------------ */
  const BOOK = [
    {
      roman: 'I',
      actTitle: 'Вечер на Гровенор-сквер',
      chapters: [
        { slug: 'act-1-1.html', num: 1, title: 'Светская комедия' },
        { slug: 'act-1-2.html', num: 2, title: 'Тень из Вены' },
        { slug: 'act-1-3.html', num: 3, title: 'Цена тайны' }
      ]
    },
    {
      roman: 'II',
      actTitle: 'День признаний',
      chapters: [
        { slug: 'act-2-1.html', num: 4, title: 'Мужской разговор' },
        { slug: 'act-2-2.html', num: 5, title: 'Гостья, которой не ждали' },
        { slug: 'act-2-3.html', num: 6, title: 'Слова, которые ранят' }
      ]
    },
    {
      roman: 'III',
      actTitle: 'Ночь на Керзон-стрит',
      chapters: [
        { slug: 'act-3-1.html', num: 7, title: 'Идеальный дворецкий' },
        { slug: 'act-3-2.html', num: 8, title: 'Не та женщина' },
        { slug: 'act-3-3.html', num: 9, title: 'Змея в браслете' }
      ]
    },
    {
      roman: 'IV',
      actTitle: 'Утро истины',
      chapters: [
        { slug: 'act-4-1.html', num: 10, title: 'Согласие' },
        { slug: 'act-4-2.html', num: 11, title: 'Письмо без адреса' },
        { slug: 'act-4-3.html', num: 12, title: 'Настоящая жена' }
      ]
    }
  ];

  const CHAPTERS = [];
  BOOK.forEach(function (act, actIndex) {
    act.chapters.forEach(function (chapter, indexInAct) {
      CHAPTERS.push({
        slug: chapter.slug,
        num: chapter.num,
        title: chapter.title,
        roman: act.roman,
        actTitle: act.actTitle,
        actIndex: actIndex,
        indexInAct: indexInAct,
        index: CHAPTERS.length
      });
    });
  });

  const THEMES = [
    { id: 'day', label: 'День' },
    { id: 'sepia', label: 'Сепия' },
    { id: 'night', label: 'Ночь' }
  ];
  const READ_LABELS = ['100%', '112%', '124%', '136%'];

  const KEY_THEME = 'im-theme';
  const KEY_READ = 'im-read';
  const KEY_LAST = 'im-last';
  const KEY_BOOKMARKS = 'im-bookmarks';

  const ICONS = {
    theme: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="8.3"/><path d="M12 3.7a8.3 8.3 0 0 1 0 16.6z" fill="currentColor" stroke="none"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round"><path d="M12 3.5l2.6 5.3 5.85.85-4.23 4.13 1 5.83L12 16.86l-5.22 2.75 1-5.83L3.55 9.65 9.4 8.8 12 3.5z"/></svg>'
  };

  /* ------------------------------------------------------------------------
     Утилиты
     ------------------------------------------------------------------------ */
  const root = document.documentElement;
  const body = document.body;
  const pageType = body.dataset.page || 'home';
  const isChapter = pageType === 'chapter';
  const currentSlug = body.dataset.slug || '';
  const currentChapter = findChapter(currentSlug);
  const currentAct = currentChapter ? BOOK[currentChapter.actIndex] : null;
  const currentFile = (function () {
    const parts = window.location.pathname.split('/');
    return parts[parts.length - 1] || 'index.html';
  })();

  let hasProse = false;
  let drawerOpen = false;
  let drawerTimer = null;
  let lastFocused = null;
  let suppressSave = false;
  let saveTimer = null;
  let scrollTicking = false;
  let toastEl = null;
  let toastTimer = null;

  function $(selector, context) {
    return (context || document).querySelector(selector);
  }

  function $$(selector, context) {
    return Array.prototype.slice.call((context || document).querySelectorAll(selector));
  }

  function findChapter(slug) {
    for (let i = 0; i < CHAPTERS.length; i++) {
      if (CHAPTERS[i].slug === slug) return CHAPTERS[i];
    }
    return null;
  }

  function findAct(roman) {
    for (let i = 0; i < BOOK.length; i++) {
      if (BOOK[i].roman === roman) return BOOK[i];
    }
    return null;
  }

  function pad(number) {
    return number < 10 ? '0' + number : String(number);
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function escapeHTML(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function lsGet(key, fallback) {
    try {
      const value = window.localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch (error) {
      return fallback;
    }
  }

  function lsSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch (error) {
      return false;
    }
  }

  function jsonGet(key, fallback) {
    const raw = lsGet(key, null);
    if (!raw) return fallback;
    try {
      const value = JSON.parse(raw);
      return value == null ? fallback : value;
    } catch (error) {
      return fallback;
    }
  }

  function jsonSet(key, value) {
    return lsSet(key, JSON.stringify(value));
  }

  function formatPercent(value) {
    return clamp(Math.round(value * 100), 1, 100);
  }

  function normalizePercent(value) {
    const number = Number(value);
    if (!isFinite(number)) return 0;
    return clamp(number, 0, 1);
  }

  function formatDate(timestamp) {
    try {
      return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' }).format(new Date(timestamp));
    } catch (error) {
      return '';
    }
  }

  function getTheme() {
    const value = root.dataset.theme;
    return THEMES.some(function (theme) { return theme.id === value; }) ? value : 'day';
  }

  function getReadLevel() {
    const value = parseInt(root.dataset.read, 10);
    return isNaN(value) ? 1 : clamp(value, 0, 3);
  }

  function chapterHref(chapter, percent) {
    if (!chapter) return 'index.html';
    if (typeof percent === 'number' && percent > 0.005) {
      return chapter.slug + '?pos=' + normalizePercent(percent).toFixed(3);
    }
    return chapter.slug;
  }

  function chapterContext(chapter) {
    return 'Действие ' + chapter.roman + ' · глава ' + chapter.num;
  }

  /* ------------------------------------------------------------------------
     Тема и размер шрифта
     ------------------------------------------------------------------------ */
  function applyTheme(themeId, persist) {
    const valid = THEMES.some(function (theme) { return theme.id === themeId; });
    const next = valid ? themeId : 'day';
    root.dataset.theme = next;
    if (persist !== false) lsSet(KEY_THEME, next);
    syncSettingsUI();
  }

  function cycleTheme() {
    const order = THEMES.map(function (theme) { return theme.id; });
    const next = order[(order.indexOf(getTheme()) + 1) % order.length];
    applyTheme(next);
    showToast('Оформление: ' + THEMES.filter(function (theme) { return theme.id === next; })[0].label.toLowerCase());
  }

  function applyRead(level, persist) {
    const next = clamp(parseInt(level, 10) || 0, 0, 3);
    root.dataset.read = String(next);
    if (persist !== false) lsSet(KEY_READ, String(next));
    syncSettingsUI();
  }

  function settingsMarkup() {
    const fontBlock = hasProse
      ? '<div class="setting-block font-setting">' +
          '<div class="setting-label">Размер текста</div>' +
          '<div class="font-row">' +
            '<button class="font-btn" type="button" data-action="font-dec" aria-label="Уменьшить текст">A−</button>' +
            '<span class="font-value" aria-live="polite">112%</span>' +
            '<button class="font-btn" type="button" data-action="font-inc" aria-label="Увеличить текст">A+</button>' +
            '<button class="font-reset" type="button" data-action="font-reset" aria-label="Сбросить размер текста" title="Сбросить размер">↺</button>' +
          '</div>' +
        '</div>'
      : '';
    const themeButtons = THEMES.map(function (theme) {
      return '<button class="theme-option" type="button" data-theme-choice="' + theme.id + '" aria-pressed="' +
        (getTheme() === theme.id ? 'true' : 'false') + '">' +
        '<span class="theme-swatch theme-swatch--' + theme.id + '" aria-hidden="true"></span>' +
        '<span>' + theme.label + '</span></button>';
    }).join('');
    const themeBlock = '<div class="setting-block">' +
      '<div class="setting-label">Оформление</div>' +
      '<div class="theme-options" role="group" aria-label="Тема оформления">' + themeButtons + '</div>' +
      '</div>';
    return fontBlock + themeBlock;
  }

  function fillSettings() {
    $$('[data-settings]').forEach(function (container) {
      if (container.dataset.settingsReady === '1') return;
      container.innerHTML = settingsMarkup();
      container.dataset.settingsReady = '1';
    });
    syncSettingsUI();
  }

  function syncSettingsUI() {
    const theme = getTheme();
    const read = getReadLevel();
    $$('.font-value').forEach(function (element) {
      element.textContent = READ_LABELS[read];
    });
    $$('[data-action="font-dec"]').forEach(function (button) {
      button.disabled = read <= 0;
    });
    $$('[data-action="font-inc"]').forEach(function (button) {
      button.disabled = read >= 3;
    });
    $$('[data-theme-choice]').forEach(function (button) {
      button.setAttribute('aria-pressed', button.dataset.themeChoice === theme ? 'true' : 'false');
    });
  }

  /* ------------------------------------------------------------------------
     Уведомления
     ------------------------------------------------------------------------ */
  function showToast(message) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    window.clearTimeout(toastTimer);
    window.requestAnimationFrame(function () {
      toastEl.classList.add('is-visible');
    });
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     Шапка, подвал, меню
     ------------------------------------------------------------------------ */
  function injectHeader() {
    let slot = document.getElementById('siteHeader');
    if (!slot) {
      slot = document.createElement('div');
      slot.id = 'siteHeader';
      document.body.insertBefore(slot, document.body.firstChild);
    }
    if (!document.querySelector('.skip-link')) {
      document.body.insertAdjacentHTML('afterbegin', '<a class="skip-link" href="#main">К содержанию</a>');
    }
    const nav = '<nav class="header-nav" aria-label="Основная навигация">' +
      '<a href="index.html#scenes">Оглавление</a>' +
      '<a href="persons.html"' + (currentFile === 'persons.html' ? ' aria-current="page"' : '') + '>Герои</a>' +
      '<a href="about.html"' + (currentFile === 'about.html' ? ' aria-current="page"' : '') + '>О пьесе</a>' +
      '</nav>';
    const bookmark = isChapter
      ? '<button class="icon-btn bookmark-btn" type="button" id="bookmarkToggle" aria-pressed="false" title="Добавить закладку">' +
          ICONS.bookmark + '<span class="btn-label">Закладка</span></button>'
      : '';
    slot.className = 'site-header';
    slot.innerHTML =
      '<div class="header-inner container">' +
        '<a class="brand" href="index.html" aria-label="Идеальный муж — к оглавлению">' +
          '<span class="brand-mark" aria-hidden="true">ОУ</span>' +
          '<span class="brand-text">' +
            '<span class="brand-title">Идеальный муж</span>' +
            '<span class="brand-sub">Оскар Уайльд</span>' +
          '</span>' +
        '</a>' +
        nav +
        '<div class="header-actions">' +
          '<button class="icon-btn" type="button" id="themeToggle" title="Сменить оформление" aria-label="Сменить оформление">' + ICONS.theme + '</button>' +
          bookmark +
          '<button class="icon-btn menu-btn" type="button" id="menuToggle" aria-controls="siteDrawer" aria-expanded="false">' +
            '<span class="btn-label">Меню</span>' +
            '<span class="burger" aria-hidden="true"><span></span><span></span></span>' +
          '</button>' +
        '</div>' +
        '<div class="progress" aria-hidden="true"><span id="progressBar"></span></div>' +
      '</div>';
  }

  function drawerMarkup() {
    const toc = BOOK.map(function (act) {
      const isOpen = !isChapter
        ? true
        : (currentChapter ? act.roman === currentChapter.roman : false);
      const links = act.chapters.map(function (chapter) {
        const current = currentSlug === chapter.slug;
        return '<li><a href="' + chapter.slug + '"' + (current ? ' class="is-current" aria-current="page"' : '') + '>' +
          '<span class="toc-num">' + pad(chapter.num) + '</span>' +
          '<span>' + escapeHTML(chapter.title) + '</span>' +
        '</a></li>';
      }).join('');
      return '<details' + (isOpen ? ' open' : '') + '>' +
        '<summary><span class="drawer-roman">' + act.roman + '</span><span>' + escapeHTML(act.actTitle) + '</span></summary>' +
        '<ul class="drawer-toc-list">' + links + '</ul>' +
      '</details>';
    }).join('');

    return '<div class="drawer-overlay" id="drawerOverlay" hidden></div>' +
      '<aside class="drawer" id="siteDrawer" role="dialog" aria-modal="true" aria-hidden="true" aria-label="Навигация и настройки">' +
        '<div class="drawer-head">' +
          '<span class="eyebrow">Издание</span>' +
          '<button class="drawer-close" type="button" id="drawerClose" aria-label="Закрыть меню">×</button>' +
        '</div>' +
        '<div class="drawer-scroll">' +
          '<a class="drawer-brand" href="index.html"><strong>Идеальный муж</strong><span>Оскар Уайльд · комедия в четырёх действиях</span></a>' +
          '<div class="drawer-section" id="drawerContinueSection" hidden>' +
            '<p class="drawer-label">Продолжить</p><div id="drawerContinueMount"></div>' +
          '</div>' +
          '<nav class="drawer-section" aria-label="Оглавление">' +
            '<p class="drawer-label">Оглавление</p>' + toc +
          '</nav>' +
          '<div class="drawer-section">' +
            '<p class="drawer-label">Об издании</p>' +
            '<ul class="drawer-links">' +
              '<li><a href="persons.html">Действующие лица</a></li>' +
              '<li><a href="about.html">О пьесе и переводе</a></li>' +
              '<li><a href="afterword.html">Послесловие</a></li>' +
            '</ul>' +
          '</div>' +
          '<div class="drawer-section" id="drawerBookmarksSection" hidden>' +
            '<p class="drawer-label">Закладки</p><div id="bookmarksMount"></div>' +
          '</div>' +
          '<div class="drawer-section">' +
            '<p class="drawer-label">Как читать</p><div class="settings" data-settings></div>' +
          '</div>' +
          '<p class="drawer-hint">← → перелистывают главы. Esc закрывает меню. Закладки, тема, размер шрифта и прогресс сохраняются только в вашем браузере.</p>' +
        '</div>' +
      '</aside>';
  }

  function footerMarkup() {
    return '<footer class="site-footer">' +
      '<div class="container footer-grid">' +
        '<div class="footer-brand">' +
          '<a class="brand" href="index.html" aria-label="Идеальный муж — к оглавлению">' +
            '<span class="brand-mark" aria-hidden="true">ОУ</span>' +
            '<span class="brand-text"><span class="brand-title">Идеальный муж</span><span class="brand-sub">Оскар Уайльд</span></span>' +
          '</a>' +
          '<p>Комедия о чести, шантаже и о том, что идеальный человек — всего лишь чужая удачная мысль. Читайте сцены подряд или выбирайте нужное действие в оглавлении.</p>' +
        '</div>' +
        '<div>' +
          '<p class="footer-label">Читать</p>' +
          '<div class="footer-nav">' +
            '<a href="act-1-1.html">С первой сцены</a>' +
            '<a href="index.html#scenes">Все главы</a>' +
            '<a href="afterword.html">Послесловие</a>' +
          '</div>' +
        '</div>' +
        '<div>' +
          '<p class="footer-label">Об издании</p>' +
          '<div class="footer-nav">' +
            '<a href="persons.html">Действующие лица</a>' +
            '<a href="about.html">О пьесе и переводе</a>' +
            '<a href="index.html">На главную</a>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="container footer-meta">' +
        '<p>Оригинал пьесы «An Ideal Husband» (1895) — общественное достояние. Материалы страниц — редакционный пересказ по сценам и переводы отдельных реплик, а не полный перевод. Настройки чтения, закладки и прогресс хранятся в вашем браузере.</p>' +
        '<span class="footer-up">Оскар Уайльд · 1854–1900</span>' +
      '</div>' +
    '</footer>';
  }

  function injectDrawer() {
    document.body.insertAdjacentHTML('beforeend', drawerMarkup());
  }

  function injectFooter() {
    document.body.insertAdjacentHTML('beforeend', footerMarkup());
  }

  /* ------------------------------------------------------------------------
     Меню
     ------------------------------------------------------------------------ */
  function openDrawer() {
    const drawer = document.getElementById('siteDrawer');
    const overlay = document.getElementById('drawerOverlay');
    const menuToggle = document.getElementById('menuToggle');
    const closeButton = document.getElementById('drawerClose');
    if (!drawer || !overlay || drawerOpen) return;

    lastFocused = document.activeElement;
    renderContinue();
    renderBookmarks();
    syncSettingsUI();

    drawerOpen = true;
    window.clearTimeout(drawerTimer);
    overlay.hidden = false;
    drawer.setAttribute('aria-hidden', 'false');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('drawer-open');

    window.requestAnimationFrame(function () {
      overlay.classList.add('is-visible');
      drawer.classList.add('is-open');
      if (closeButton) closeButton.focus({ preventScroll: true });
    });
  }

  function closeDrawer(restoreFocus) {
    if (!drawerOpen) return;
    const drawer = document.getElementById('siteDrawer');
    const overlay = document.getElementById('drawerOverlay');
    const menuToggle = document.getElementById('menuToggle');
    if (!drawer || !overlay) return;

    drawerOpen = false;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    overlay.classList.remove('is-visible');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');

    window.clearTimeout(drawerTimer);
    drawerTimer = window.setTimeout(function () {
      if (!drawerOpen) overlay.hidden = true;
    }, 340);

    if (restoreFocus !== false) {
      const target = (lastFocused && document.contains(lastFocused)) ? lastFocused : menuToggle;
      if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
    }
  }

  function trapFocus(event) {
    const drawer = document.getElementById('siteDrawer');
    if (!drawer) return;
    const focusable = $$('a[href], button:not([disabled]), summary, [tabindex]:not([tabindex="-1"])', drawer)
      .filter(function (el) { return el.getClientRects().length > 0; });
    if (!focusable.length) {
      event.preventDefault();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey) {
      if (active === first || !drawer.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ------------------------------------------------------------------------
     Закладки и прогресс
     ------------------------------------------------------------------------ */
  function getBookmarks() {
    const raw = jsonGet(KEY_BOOKMARKS, []);
    if (!Array.isArray(raw)) return [];
    return raw.filter(function (item) {
      return item && typeof item.slug === 'string' && findChapter(item.slug);
    }).map(function (item) {
      return {
        slug: item.slug,
        percent: normalizePercent(item.percent),
        ts: Number(item.ts) || 0
      };
    });
  }

  function saveBookmarks(bookmarks) {
    jsonSet(KEY_BOOKMARKS, bookmarks);
  }

  function getLastRead() {
    const raw = jsonGet(KEY_LAST, null);
    if (!raw || typeof raw !== 'object') return null;
    const chapter = findChapter(raw.slug);
    if (!chapter) return null;
    return {
      slug: raw.slug,
      percent: normalizePercent(raw.percent),
      ts: Number(raw.ts) || 0
    };
  }

  function scrollPercent() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    if (max <= 0) return 0;
    const top = window.scrollY || window.pageYOffset || 0;
    return clamp(top / max, 0, 1);
  }

  function scrollToFraction(fraction) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max <= 0) return;
    const top = Math.max(0, Math.round(clamp(fraction, 0, 1) * max));
    const previousBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, top);
    document.documentElement.style.scrollBehavior = previousBehavior;
    updateProgressBar();
  }

  function updateProgressBar() {
    const bar = document.getElementById('progressBar');
    if (!bar || !isChapter) return;
    bar.style.width = (scrollPercent() * 100).toFixed(2) + '%';
  }

  function saveLastRead(percent) {
    if (!currentChapter) return;
    const payload = {
      slug: currentChapter.slug,
      percent: normalizePercent(percent),
      ts: Date.now()
    };
    jsonSet(KEY_LAST, payload);
  }

  function handleScroll() {
    updateProgressBar();
    if (!isChapter || suppressSave) return;
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(function () {
      saveLastRead(scrollPercent());
    }, 420);
  }

  function bindScroll() {
    if (!isChapter) return;
    window.addEventListener('scroll', function () {
      if (scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(function () {
        scrollTicking = false;
        handleScroll();
      });
    }, { passive: true });

    window.addEventListener('resize', updateProgressBar);
  }

  function restorePositionFromURL() {
    if (!isChapter) return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('pos')) {
      updateProgressBar();
      return;
    }
    const pos = normalizePercent(params.get('pos'));
    suppressSave = true;
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

    let applied = false;
    const apply = function () {
      if (applied) return;
      applied = true;
      scrollToFraction(pos);
      window.setTimeout(function () {
        suppressSave = false;
      }, 900);
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        window.requestAnimationFrame(apply);
      });
    }
    window.setTimeout(apply, 320);
  }

  function resumeCardHTML(chapter, label) {
    const percent = formatPercent(getLastRead() ? getLastRead().percent : 0);
    const key = chapter.slug + '?' + chapter.slug + '-' + percent;
    return '<a class="resume-card" href="' + chapterHref(chapter, getLastRead() ? getLastRead().percent : 0) + '" data-resume="' + escapeHTML(key) + '">' +
      '<span class="resume-card__eyebrow">' + escapeHTML(label) + '</span>' +
      '<strong class="resume-card__title">' + escapeHTML(chapter.title) + '</strong>' +
      '<span class="resume-card__meta">' + escapeHTML(chapterContext(chapter)) + ' · ' + percent + '%</span>' +
      '<span class="resume-card__bar"><i style="width:' + Math.max(percent, 2) + '%"></i></span>' +
    '</a>';
  }

  function renderContinue() {
    const last = getLastRead();
    const chapter = last ? findChapter(last.slug) : null;

    const drawerSection = document.getElementById('drawerContinueSection');
    const drawerMount = document.getElementById('drawerContinueMount');
    if (drawerSection && drawerMount) {
      if (last && chapter) {
        drawerSection.hidden = false;
        drawerMount.innerHTML = resumeCardHTML(chapter, 'Продолжить чтение');
      } else {
        drawerSection.hidden = true;
        drawerMount.innerHTML = '';
      }
    }

    const homeSection = document.getElementById('continueSection');
    if (homeSection) {
      if (!last || !chapter) {
        homeSection.hidden = true;
        return;
      }
      homeSection.hidden = false;
      const title = document.getElementById('continueTitle');
      const meta = document.getElementById('continueMeta');
      const link = document.getElementById('continueLink');
      const percent = formatPercent(last.percent);
      const copied = findChapter(last.slug);
      const chapterNumber = CHAPTERS.indexOf(copied) + 1;
      if (title) {
        title.textContent = chapter.title;
        title.setAttribute('href', chapterHref(chapter, last.percent));
      }
      if (meta) {
        meta.textContent = 'Действие ' + chapter.roman + ' · глава ' + chapter.num + ' из ' + CHAPTERS.length + ' · открыто на ' + percent + '%';
      }
      if (link) link.setAttribute('href', chapterHref(chapter, last.percent));
    }
  }

  function renderBookmarks() {
    const bookmarks = getBookmarks().slice().sort(function (a, b) { return b.ts - a.ts; });
    const section = document.getElementById('drawerBookmarksSection');
    const mount = document.getElementById('bookmarksMount');
    if (!section || !mount) return;

    if (!bookmarks.length) {
      section.hidden = true;
      mount.innerHTML = '';
      return;
    }

    section.hidden = false;
    mount.innerHTML = '<ul class="bookmark-list">' + bookmarks.map(function (bookmark) {
      const chapter = findChapter(bookmark.slug);
      const percent = formatPercent(bookmark.percent);
      return '<li class="bookmark-item">' +
        '<a href="' + chapterHref(chapter, bookmark.percent) + '">' +
          escapeHTML(chapter.title) +
          '<small>' + escapeHTML(chapterContext(chapter)) + ' · ' + percent + '% · ' + escapeHTML(formatDate(bookmark.ts)) + '</small>' +
        '</a>' +
        '<button class="bookmark-remove" type="button" data-remove-bookmark="' + escapeHTML(bookmark.slug) + '" aria-label="Удалить закладку">×</button>' +
      '</li>';
    }).join('') + '</ul>';
  }

  function updateBookmarkButton() {
    const button = document.getElementById('bookmarkToggle');
    if (!button || !currentChapter) return;
    const active = getBookmarks().some(function (bookmark) { return bookmark.slug === currentChapter.slug; });
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', active ? 'true' : 'false');
    button.title = active ? 'Снять закладку' : 'Добавить закладку';
    const label = $('.btn-label', button);
    if (label) label.textContent = active ? 'В закладках' : 'Закладка';
  }

  function toggleBookmark() {
    if (!currentChapter) return;
    const bookmarks = getBookmarks();
    const existingIndex = bookmarks.findIndex(function (bookmark) { return bookmark.slug === currentChapter.slug; });
    if (existingIndex >= 0) {
      bookmarks.splice(existingIndex, 1);
      saveBookmarks(bookmarks);
      updateBookmarkButton();
      renderBookmarks();
      showToast('Закладка снята');
      return;
    }
    const percent = scrollPercent();
    bookmarks.push({ slug: currentChapter.slug, percent: percent, ts: Date.now() });
    saveBookmarks(bookmarks);
    updateBookmarkButton();
    renderBookmarks();
    saveLastRead(percent);
    showToast('Закладка добавлена: ' + formatPercent(percent) + '%. Список — в меню.');
  }

  function removeBookmark(slug) {
    const bookmarks = getBookmarks().filter(function (bookmark) { return bookmark.slug !== slug; });
    saveBookmarks(bookmarks);
    updateBookmarkButton();
    renderBookmarks();
    showToast('Закладка удалена');
  }

  /* ------------------------------------------------------------------------
     Содержимое читательской страницы: боковая колонка и переходы
     ------------------------------------------------------------------------ */
  function injectReaderChrome() {
    if (!isChapter || !currentChapter) return;

    const pagerMount = document.getElementById('pagerMount');
    if (pagerMount) {
      const previous = currentChapter.index > 0
        ? CHAPTERS[currentChapter.index - 1]
        : null;
      const next = currentChapter.index < CHAPTERS.length - 1
        ? CHAPTERS[currentChapter.index + 1]
        : null;

      const prevHTML = previous
        ? '<a class="pager-card pager-card--prev" href="' + previous.slug + '">' +
            '<span class="pager-context">' + escapeHTML(chapterContext(previous)) + '</span>' +
            '<span class="pager-title">' + escapeHTML(previous.title) + '</span>' +
            '<span class="pager-label">← Предыдущая глава</span>' +
          '</a>'
        : '<a class="pager-card pager-card--prev" href="index.html#scenes">' +
            '<span class="pager-context">Оглавление издания</span>' +
            '<span class="pager-title">Все сцены и главы</span>' +
            '<span class="pager-label">← К оглавлению</span>' +
          '</a>';
      const nextHTML = next
        ? '<a class="pager-card pager-card--next" href="' + next.slug + '">' +
            '<span class="pager-context">' + escapeHTML(chapterContext(next)) + '</span>' +
            '<span class="pager-title">' + escapeHTML(next.title) + '</span>' +
            '<span class="pager-label">Следующая глава →</span>' +
          '</a>'
        : '<a class="pager-card pager-card--next" href="afterword.html">' +
            '<span class="pager-context">После двенадцатой главы</span>' +
            '<span class="pager-title">Послесловие</span>' +
            '<span class="pager-label">Дальше →</span>' +
          '</a>';
      pagerMount.innerHTML = prevHTML + nextHTML;
    }

    const railMount = document.getElementById('railMount');
    if (railMount) {
      const act = currentAct;
      const facts = '<div class="rail-card">' +
        '<h2 class="rail-label">В этой главе</h2>' +
        '<p class="rail-fact"><span>Место</span>' + escapeHTML(body.dataset.place || '—') + '</p>' +
        '<p class="rail-fact"><span>Время</span>' + escapeHTML(body.dataset.time || '—') + '</p>' +
        '<p class="rail-fact"><span>В центре</span>' + escapeHTML(body.dataset.focus || '—') + '</p>' +
      '</div>';

      const tocItems = act.chapters.map(function (chapter) {
        const current = chapter.slug === currentSlug;
        return '<li><a href="' + chapter.slug + '"' + (current ? ' class="is-current" aria-current="page"' : '') + '>' +
          '<span class="toc-num">' + pad(chapter.num) + '</span>' +
          '<span class="toc-title">' + escapeHTML(chapter.title) + '</span>' +
        '</a></li>';
      }).join('');
      const toc = '<div class="rail-card">' +
        '<h2 class="rail-label">Действие ' + act.roman + '</h2>' +
        '<ol class="rail-toc">' + tocItems + '</ol>' +
      '</div>';

      const settings = '<div class="rail-card"><div class="settings" data-settings></div></div>';
      railMount.innerHTML = facts + toc + settings;
    }
  }

  function goPrevious() {
    const link = $('.pager-card--prev', document.getElementById('pagerMount') || document);
    if (link) window.location.href = link.getAttribute('href');
  }

  function goNext() {
    const link = $('.pager-card--next', document.getElementById('pagerMount') || document);
    if (link) window.location.href = link.getAttribute('href');
  }

  /* ------------------------------------------------------------------------
     События
     ------------------------------------------------------------------------ */
  function bindEvents() {
    const menuToggle = document.getElementById('menuToggle');
    const themeToggle = document.getElementById('themeToggle');
    const bookmarkToggle = document.getElementById('bookmarkToggle');
    const drawer = document.getElementById('siteDrawer');
    const drawerClose = document.getElementById('drawerClose');
    const overlay = document.getElementById('drawerOverlay');

    if (menuToggle) {
      menuToggle.addEventListener('click', function () {
        if (drawerOpen) closeDrawer(); else openDrawer();
      });
    }
    if (drawerClose) drawerClose.addEventListener('click', function () { closeDrawer(); });
    if (overlay) overlay.addEventListener('click', function () { closeDrawer(); });
    if (themeToggle) themeToggle.addEventListener('click', cycleTheme);
    if (bookmarkToggle) bookmarkToggle.addEventListener('click', toggleBookmark);

    document.addEventListener('click', function (event) {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;

      const themeButton = target.closest('[data-theme-choice]');
      if (themeButton) {
        applyTheme(themeButton.dataset.themeChoice);
        return;
      }

      const actionButton = target.closest('[data-action]');
      if (actionButton) {
        const action = actionButton.dataset.action;
        const read = getReadLevel();
        if (action === 'font-dec') applyRead(read - 1);
        if (action === 'font-inc') applyRead(read + 1);
        if (action === 'font-reset') applyRead(1);
        return;
      }

      const removeButton = target.closest('[data-remove-bookmark]');
      if (removeButton) {
        removeBookmark(removeButton.dataset.removeBookmark);
      }
    });

    document.addEventListener('keydown', function (event) {
      const target = event.target instanceof Element ? event.target : null;

      if (drawerOpen) {
        if (event.key === 'Escape') {
          event.preventDefault();
          closeDrawer();
          return;
        }
        if (event.key === 'Tab') {
          trapFocus(event);
        }
        return;
      }

      if (!isChapter) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (target && target.closest('input, textarea, select, [contenteditable="true"], a, button, summary')) return;

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrevious();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      }
    });

    window.addEventListener('pageshow', function (event) {
      if (event.persisted) {
        closeDrawer(false);
        updateProgressBar();
        renderContinue();
        renderBookmarks();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Запуск
     ------------------------------------------------------------------------ */
  function init() {
    injectHeader();
    injectDrawer();
    injectFooter();
    hasProse = Boolean(document.querySelector('.prose'));

    injectReaderChrome();
    fillSettings();
    bindEvents();

    if (isChapter) {
      restorePositionFromURL();
      bindScroll();
      updateBookmarkButton();
      updateProgressBar();
    } else {
      updateProgressBar();
    }

    if (pageType === 'home') {
      renderContinue();
    }

    renderBookmarks();
    syncSettingsUI();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
