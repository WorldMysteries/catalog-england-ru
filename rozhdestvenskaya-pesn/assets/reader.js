/* ============================================================
   «Рождественская песнь в прозе» — Движок чтения
   Темы, шрифт, ширина строки, закладки, прогресс, оглавление
   ============================================================ */
(function () {
  'use strict';

  var STORAGE_KEY = 'dickens_carol_reader_v1';

  var BOOK_PAGES = [
    { href: 'stave-1.html', num: 'I', title: 'Призрак Марли', group: 'staves', time: '9 мин' },
    { href: 'stave-2.html', num: 'II', title: 'Первый из трёх духов', group: 'staves', time: '9 мин' },
    { href: 'stave-3.html', num: 'III', title: 'Второй из трёх духов', group: 'staves', time: '10 мин' },
    { href: 'stave-4.html', num: 'IV', title: 'Последний из духов', group: 'staves', time: '9 мин' },
    { href: 'stave-5.html', num: 'V', title: 'Конец истории', group: 'staves', time: '7 мин' },
    { href: 'afterword.html', num: 'П', title: 'Послесловие: философия сказки', group: 'extra', time: '6 мин' },
    { href: 'characters.html', num: 'Г', title: 'Герои и места Лондона', group: 'extra', time: 'справочник' },
    { href: 'glossary.html', num: 'С', title: 'Словарь эпохи', group: 'extra', time: 'справочник' },
    { href: 'about.html', num: 'О', title: 'Об издании', group: 'extra', time: 'памятка' }
  ];

  var DEFAULT_STATE = {
    theme: 'light',
    fontSize: 19,
    fontFamily: 'serif',
    measure: 'normal',
    snow: false,
    visited: {},
    completed: {},
    bookmarks: [],
    lastPage: null,
    lastTitle: null
  };

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_STATE);
      var parsed = JSON.parse(raw);
      return {
        theme: parsed.theme || 'light',
        fontSize: clamp(Number(parsed.fontSize) || 19, 15, 24),
        fontFamily: parsed.fontFamily === 'sans' ? 'sans' : 'serif',
        measure: (parsed.measure === 'narrow' || parsed.measure === 'wide') ? parsed.measure : 'normal',
        snow: Boolean(parsed.snow),
        visited: parsed.visited && typeof parsed.visited === 'object' ? parsed.visited : {},
        completed: parsed.completed && typeof parsed.completed === 'object' ? parsed.completed : {},
        bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
        lastPage: parsed.lastPage || null,
        lastTitle: parsed.lastTitle || null
      };
    } catch (e) {
      return clone(DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      /* ignore quota errors */
    }
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function getCurrentFile() {
    var path = window.location.pathname || '';
    var parts = path.split('/');
    var name = parts[parts.length - 1];
    return name || 'index.html';
  }

  var state = loadState();
  var currentFile = getCurrentFile();
  var pageMeta = {
    href: currentFile,
    title: document.body.getAttribute('data-page-title') || document.title,
    label: document.body.getAttribute('data-page-label') || '',
    type: document.body.getAttribute('data-page-type') || 'home',
    prev: document.body.getAttribute('data-prev') || '',
    next: document.body.getAttribute('data-next') || '',
    excerpt: document.body.getAttribute('data-excerpt') || ''
  };

  /* Apply preferences immediately */
  function applyPrefs() {
    var root = document.documentElement;
    root.setAttribute('data-theme', state.theme);
    root.setAttribute('data-font', state.fontFamily);
    root.setAttribute('data-measure', state.measure);
    root.setAttribute('data-snow', state.snow ? 'on' : 'off');
    root.style.setProperty('--reader-size', state.fontSize + 'px');
    syncSettingsUI();
  }

  /* Record page visit */
  if (pageMeta.type === 'stave' || pageMeta.type === 'article') {
    state.visited[currentFile] = Date.now();
    state.lastPage = currentFile;
    state.lastTitle = pageMeta.label ? (pageMeta.label + ' — ' + pageMeta.title) : pageMeta.title;
    saveState();
  }

  /* Toast helper */
  var toastEl = null;
  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'reader-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2400);
  }

  /* Icons (crisp inline SVGs) */
  var ICONS = {
    holly: '<svg class="brand-holly" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 12c-1.5-3.5-5-5-8-4 .5 3 2.5 5.5 6 6"/><path d="M12 12c1.5-3.5 5-5 8-4-.5 3-2.5 5.5-6 6"/><path d="M12 12c-2.5 2.5-3.5 6-2 9 3-1 4.5-3.5 4-7"/><path d="M12 12c2.5 2.5 3.5 6 2 9"/><circle cx="12" cy="11.5" r="1.7" fill="currentColor"/><circle cx="9.6" cy="13.5" r="1.3" fill="currentColor"/><circle cx="14.4" cy="13.5" r="1.3" fill="currentColor"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
    bookmarkFilled: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>'
  };

  /* Build Shared Header, Progress Rail, Settings Popover, Drawer, Back-to-Top */
  var headerHost = document.getElementById('siteHeader');
  var settingsPanel = null;
  var settingsBtn = null;
  var bookmarkBtn = null;
  var drawerPanel = null;
  var drawerBackdrop = null;
  var drawerBody = null;
  var activeDrawerTab = 'toc';

  function buildChrome() {
    /* Progress Rail */
    var rail = document.createElement('div');
    rail.className = 'progress-rail';
    rail.setAttribute('aria-hidden', 'true');
    var fill = document.createElement('div');
    fill.className = 'progress-fill';
    fill.id = 'readProgressFill';
    rail.appendChild(fill);
    document.body.insertBefore(rail, document.body.firstChild);

    /* Ambient Snow Canvas */
    var canvas = document.createElement('canvas');
    canvas.id = 'snowCanvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(canvas, document.body.firstChild);

    /* Header */
    if (headerHost) {
      headerHost.className = 'site-header';
      var crumbHtml = pageMeta.type !== 'home'
        ? '<span class="header-crumb"><span class="header-crumb-sep">/</span><span>' + escapeHtml(pageMeta.label || pageMeta.title) + '</span></span>'
        : '<span class="header-crumb"><span class="header-crumb-sep">·</span><span>Чарльз Диккенс, 1843</span></span>';

      var showBookmark = pageMeta.type === 'stave' || pageMeta.type === 'article';

      headerHost.innerHTML =
        '<div class="header-inner">' +
          '<div class="brand-group">' +
            '<a class="brand-link" href="index.html">' + ICONS.holly + '<span>Рождественская песнь</span></a>' +
            crumbHtml +
          '</div>' +
          '<div class="header-actions">' +
            (showBookmark
              ? '<button type="button" class="tool-btn" id="bmToggleBtn" aria-pressed="false" title="Добавить в закладки (клавиша B)">' +
                  '<span id="bmIconHost">' + ICONS.bookmark + '</span>' +
                  '<span class="tool-label">Закладка</span>' +
                '</button>'
              : '') +
            '<div class="settings-anchor">' +
              '<button type="button" class="tool-btn" id="settingsToggleBtn" aria-expanded="false" aria-controls="settingsPanel" title="Оформление и шрифт">' +
                '<span style="font-family:var(--font-display);font-weight:700;font-size:17px;line-height:1;">Aa</span>' +
              '</button>' +
              '<div class="settings-panel" id="settingsPanel" role="dialog" aria-label="Настройки чтения">' +
                '<div class="settings-row">' +
                  '<div class="settings-label"><span>Тема чтения</span><span style="font-weight:500;text-transform:none;letter-spacing:0;">клавиша T</span></div>' +
                  '<div class="seg-group">' +
                    '<button type="button" class="seg-btn" data-set-theme="light"><span class="theme-dot light"></span>Светлая</button>' +
                    '<button type="button" class="seg-btn" data-set-theme="sepia"><span class="theme-dot sepia"></span>Сепия</button>' +
                    '<button type="button" class="seg-btn" data-set-theme="dark"><span class="theme-dot dark"></span>Ночь</button>' +
                  '</div>' +
                '</div>' +
                '<div class="settings-row">' +
                  '<div class="settings-label"><span>Размер текста</span></div>' +
                  '<div class="size-stepper">' +
                    '<button type="button" class="step-btn" id="fontDecBtn" aria-label="Уменьшить шрифт">A−</button>' +
                    '<div class="size-readout" id="fontSizeReadout">19 px</div>' +
                    '<button type="button" class="step-btn" id="fontIncBtn" aria-label="Увеличить шрифт">A+</button>' +
                  '</div>' +
                '</div>' +
                '<div class="settings-row">' +
                  '<div class="settings-label"><span>Гарнитура</span></div>' +
                  '<div class="seg-group two">' +
                    '<button type="button" class="seg-btn" data-set-font="serif">С засечками</button>' +
                    '<button type="button" class="seg-btn" data-set-font="sans">Без засечек</button>' +
                  '</div>' +
                '</div>' +
                '<div class="settings-row">' +
                  '<div class="settings-label"><span>Ширина строки</span></div>' +
                  '<div class="seg-group">' +
                    '<button type="button" class="seg-btn" data-set-measure="narrow">Узкая</button>' +
                    '<button type="button" class="seg-btn" data-set-measure="normal">Средняя</button>' +
                    '<button type="button" class="seg-btn" data-set-measure="wide">Широкая</button>' +
                  '</div>' +
                '</div>' +
                '<div class="settings-row">' +
                  '<div class="switch-row">' +
                    '<span>Лёгкий зимний снег</span>' +
                    '<button type="button" class="switch-btn" id="snowToggleBtn" role="switch" aria-checked="false" aria-label="Включить зимний снег"></button>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="tool-btn" id="drawerOpenBtn" aria-label="Открыть оглавление">' +
              ICONS.list +
              '<span class="tool-label">Оглавление</span>' +
            '</button>' +
          '</div>' +
        '</div>';
    }

    /* Drawer */
    drawerBackdrop = document.createElement('div');
    drawerBackdrop.className = 'drawer-backdrop';
    drawerBackdrop.addEventListener('click', closeDrawer);
    document.body.appendChild(drawerBackdrop);

    drawerPanel = document.createElement('aside');
    drawerPanel.className = 'drawer-panel';
    drawerPanel.setAttribute('role', 'dialog');
    drawerPanel.setAttribute('aria-modal', 'true');
    drawerPanel.setAttribute('aria-label', 'Оглавление и закладки');
    drawerPanel.innerHTML =
      '<div class="drawer-head">' +
        '<div>' +
          '<h2 class="drawer-title">Рождественская песнь</h2>' +
          '<p class="drawer-sub">Чарльз Диккенс · Издание для чтения</p>' +
        '</div>' +
        '<button type="button" class="icon-close" id="drawerCloseBtn" aria-label="Закрыть">×</button>' +
      '</div>' +
      '<div class="drawer-tabs" role="tablist">' +
        '<button type="button" class="drawer-tab active" data-tab="toc" role="tab" aria-selected="true">Оглавление</button>' +
        '<button type="button" class="drawer-tab" data-tab="bookmarks" role="tab" aria-selected="false">Закладки (<span id="bmCountTab">0</span>)</button>' +
      '</div>' +
      '<div class="drawer-body" id="drawerBody"></div>' +
      '<div class="drawer-foot">' +
        '<span id="drawerProgressText">Прочитано: 0 из 5 строф</span>' +
        '<a href="index.html" style="color:var(--accent);text-decoration:none;font-weight:600;">На титул</a>' +
      '</div>';
    document.body.appendChild(drawerPanel);

    /* Back to Top */
    var toTop = document.createElement('button');
    toTop.type = 'button';
    toTop.className = 'to-top-btn';
    toTop.id = 'toTopBtn';
    toTop.setAttribute('aria-label', 'Вернуться к началу страницы');
    toTop.innerHTML = ICONS.up;
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    document.body.appendChild(toTop);

    /* Wire up controls */
    settingsPanel = document.getElementById('settingsPanel');
    settingsBtn = document.getElementById('settingsToggleBtn');
    bookmarkBtn = document.getElementById('bmToggleBtn');
    drawerBody = document.getElementById('drawerBody');

    if (settingsBtn && settingsPanel) {
      settingsBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var isOpen = settingsPanel.classList.toggle('open');
        settingsBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
      settingsPanel.addEventListener('click', function (e) {
        e.stopPropagation();
      });
      document.addEventListener('click', function () {
        settingsPanel.classList.remove('open');
        settingsBtn.setAttribute('aria-expanded', 'false');
      });

      settingsPanel.querySelectorAll('[data-set-theme]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.theme = btn.getAttribute('data-set-theme');
          saveState();
          applyPrefs();
        });
      });

      settingsPanel.querySelectorAll('[data-set-font]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.fontFamily = btn.getAttribute('data-set-font');
          saveState();
          applyPrefs();
        });
      });

      settingsPanel.querySelectorAll('[data-set-measure]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.measure = btn.getAttribute('data-set-measure');
          saveState();
          applyPrefs();
        });
      });

      var decBtn = document.getElementById('fontDecBtn');
      var incBtn = document.getElementById('fontIncBtn');
      if (decBtn) {
        decBtn.addEventListener('click', function () {
          state.fontSize = clamp(state.fontSize - 1, 15, 24);
          saveState();
          applyPrefs();
        });
      }
      if (incBtn) {
        incBtn.addEventListener('click', function () {
          state.fontSize = clamp(state.fontSize + 1, 15, 24);
          saveState();
          applyPrefs();
        });
      }

      var snowBtn = document.getElementById('snowToggleBtn');
      if (snowBtn) {
        snowBtn.addEventListener('click', function () {
          state.snow = !state.snow;
          saveState();
          applyPrefs();
          if (state.snow) startSnow();
        });
      }
    }

    if (bookmarkBtn) {
      bookmarkBtn.addEventListener('click', toggleCurrentBookmark);
    }

    var openBtn = document.getElementById('drawerOpenBtn');
    var closeBtn = document.getElementById('drawerCloseBtn');
    if (openBtn) openBtn.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);

    drawerPanel.querySelectorAll('.drawer-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        activeDrawerTab = tab.getAttribute('data-tab');
        drawerPanel.querySelectorAll('.drawer-tab').forEach(function (t) {
          var active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        renderDrawerBody();
      });
    });

    syncBookmarkButton();
    syncSettingsUI();
    renderDrawerBody();
    hydrateHomeWidgets();
  }

  function syncSettingsUI() {
    if (!settingsPanel) return;
    settingsPanel.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-set-theme') === state.theme);
    });
    settingsPanel.querySelectorAll('[data-set-font]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-set-font') === state.fontFamily);
    });
    settingsPanel.querySelectorAll('[data-set-measure]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-set-measure') === state.measure);
    });
    var readout = document.getElementById('fontSizeReadout');
    if (readout) readout.textContent = state.fontSize + ' px';
    var dec = document.getElementById('fontDecBtn');
    var inc = document.getElementById('fontIncBtn');
    if (dec) dec.disabled = state.fontSize <= 15;
    if (inc) inc.disabled = state.fontSize >= 24;
    var snowBtn = document.getElementById('snowToggleBtn');
    if (snowBtn) snowBtn.setAttribute('aria-checked', state.snow ? 'true' : 'false');
  }

  function isBookmarked(href) {
    return state.bookmarks.some(function (b) { return b.href === href; });
  }

  function toggleCurrentBookmark() {
    if (isBookmarked(currentFile)) {
      state.bookmarks = state.bookmarks.filter(function (b) { return b.href !== currentFile; });
      showToast('Закладка удалена');
    } else {
      state.bookmarks.unshift({
        href: currentFile,
        title: pageMeta.label ? (pageMeta.label + '. ' + pageMeta.title) : pageMeta.title,
        excerpt: pageMeta.excerpt || 'Сохранено для повторного чтения',
        savedAt: new Date().toLocaleDateString('ru-RU')
      });
      showToast('Страница сохранена в закладки');
    }
    saveState();
    syncBookmarkButton();
    renderDrawerBody();
    hydrateHomeWidgets();
  }

  function syncBookmarkButton() {
    if (!bookmarkBtn) return;
    var saved = isBookmarked(currentFile);
    bookmarkBtn.setAttribute('aria-pressed', saved ? 'true' : 'false');
    var host = document.getElementById('bmIconHost');
    if (host) host.innerHTML = saved ? ICONS.bookmarkFilled : ICONS.bookmark;
  }

  function openDrawer() {
    if (!drawerPanel) return;
    renderDrawerBody();
    drawerPanel.classList.add('open');
    drawerBackdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    if (!drawerPanel) return;
    drawerPanel.classList.remove('open');
    drawerBackdrop.classList.remove('open');
    document.body.style.overflow = '';
  }

  function renderDrawerBody() {
    if (!drawerBody) return;
    var bmCountEl = document.getElementById('bmCountTab');
    if (bmCountEl) bmCountEl.textContent = String(state.bookmarks.length);

    var stavesDone = ['stave-1.html', 'stave-2.html', 'stave-3.html', 'stave-4.html', 'stave-5.html']
      .filter(function (h) { return state.completed[h]; }).length;
    var progText = document.getElementById('drawerProgressText');
    if (progText) progText.textContent = 'Прочитано: ' + stavesDone + ' из 5 строф';

    if (activeDrawerTab === 'bookmarks') {
      if (state.bookmarks.length === 0) {
        drawerBody.innerHTML =
          '<div class="empty-state">' +
          'Закладок пока нет.<br><br>На любой странице строфы нажмите кнопку «Закладка» в верхней панели или клавишу <kbd>B</kbd>.' +
          '</div>';
        return;
      }
      drawerBody.innerHTML = state.bookmarks.map(function (b) {
        return '<div class="bookmark-card">' +
          '<a href="' + escapeAttr(b.href) + '">' + escapeHtml(b.title) + '</a>' +
          '<p>' + escapeHtml(b.excerpt) + '</p>' +
          '<div class="bookmark-card-foot">' +
            '<span>' + escapeHtml(b.savedAt || '') + '</span>' +
            '<button type="button" class="bm-remove" data-remove-bm="' + escapeAttr(b.href) + '">Убрать</button>' +
          '</div>' +
        '</div>';
      }).join('');
      drawerBody.querySelectorAll('[data-remove-bm]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var target = btn.getAttribute('data-remove-bm');
          state.bookmarks = state.bookmarks.filter(function (b) { return b.href !== target; });
          saveState();
          syncBookmarkButton();
          renderDrawerBody();
          hydrateHomeWidgets();
        });
      });
      return;
    }

    var staves = BOOK_PAGES.filter(function (p) { return p.group === 'staves'; });
    var extras = BOOK_PAGES.filter(function (p) { return p.group === 'extra'; });

    function listHtml(items) {
      return '<ul class="drawer-list">' + items.map(function (item) {
        var isCurr = item.href === currentFile;
        var done = Boolean(state.completed[item.href]);
        var bm = isBookmarked(item.href);
        return '<li>' +
          '<a class="drawer-link' + (isCurr ? ' current' : '') + '" href="' + item.href + '">' +
            '<span><strong>' + item.num + '.</strong> ' + escapeHtml(item.title) + '</span>' +
            '<span class="drawer-link-meta">' +
              (bm ? '<span title="В закладках" style="color:var(--accent);">★</span>' : '') +
              (done ? '<span class="read-dot" title="Прочитано"></span>' : '') +
              '<span>' + item.time + '</span>' +
            '</span>' +
          '</a>' +
        '</li>';
      }).join('') + '</ul>';
    }

    drawerBody.innerHTML =
      '<div class="drawer-section-label">Пять строф повести</div>' +
      listHtml(staves) +
      '<div class="drawer-section-label">Приложение и справочник</div>' +
      listHtml(extras);
  }

  /* Update index.html reading progress, badges, resume banner */
  function hydrateHomeWidgets() {
    var staveHrefs = ['stave-1.html', 'stave-2.html', 'stave-3.html', 'stave-4.html', 'stave-5.html'];
    var doneCount = staveHrefs.filter(function (h) { return state.completed[h]; }).length;
    var pct = Math.round((doneCount / staveHrefs.length) * 100);

    var bar = document.getElementById('homeProgressBar');
    var label = document.getElementById('homeProgressLabel');
    if (bar) bar.style.width = pct + '%';
    if (label) label.textContent = doneCount + ' из 5 строф (' + pct + '%)';

    var resume = document.getElementById('resumeBanner');
    if (resume && state.lastPage && state.lastTitle) {
      resume.hidden = false;
      var textEl = document.getElementById('resumeText');
      var linkEl = document.getElementById('resumeLink');
      if (textEl) textEl.textContent = state.lastTitle;
      if (linkEl) linkEl.setAttribute('href', state.lastPage);
    }

    document.querySelectorAll('[data-toc-href]').forEach(function (card) {
      var href = card.getAttribute('data-toc-href');
      var badgeHost = card.querySelector('.toc-dynamic-badges');
      if (!badgeHost) return;
      var html = '';
      if (state.completed[href]) {
        html += '<span class="toc-badge done">✓ Прочитано</span>';
      } else if (state.visited[href]) {
        html += '<span class="toc-badge">Открыто</span>';
      }
      if (isBookmarked(href)) {
        html += '<span class="toc-badge bookmarked">★ Закладка</span>';
      }
      badgeHost.innerHTML = html;
    });
  }

  /* Reading Scroll Progress & Auto-Complete Detection */
  function onScroll() {
    var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var pct = docHeight > 0 ? clamp((scrollTop / docHeight) * 100, 0, 100) : 0;

    var fill = document.getElementById('readProgressFill');
    if (fill) fill.style.width = pct.toFixed(1) + '%';

    var toTop = document.getElementById('toTopBtn');
    if (toTop) toTop.classList.toggle('visible', scrollTop > 420);

    if (pageMeta.type === 'stave' && pct >= 82 && !state.completed[currentFile]) {
      state.completed[currentFile] = true;
      saveState();
      var progText = document.getElementById('drawerProgressText');
      if (progText) {
        var cnt = ['stave-1.html', 'stave-2.html', 'stave-3.html', 'stave-4.html', 'stave-5.html']
          .filter(function (h) { return state.completed[h]; }).length;
        progText.textContent = 'Прочитано: ' + cnt + ' из 5 строф';
      }
    }
  }

  /* Keyboard shortcuts */
  function onKeyDown(e) {
    var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === 'Escape') {
      closeDrawer();
      if (settingsPanel) {
        settingsPanel.classList.remove('open');
        if (settingsBtn) settingsBtn.setAttribute('aria-expanded', 'false');
      }
    } else if (e.key === 'ArrowRight' && pageMeta.next) {
      window.location.href = pageMeta.next;
    } else if (e.key === 'ArrowLeft' && pageMeta.prev) {
      window.location.href = pageMeta.prev;
    } else if ((e.key === 'b' || e.key === 'B' || e.key === 'и' || e.key === 'И') && bookmarkBtn) {
      toggleCurrentBookmark();
    } else if (e.key === 't' || e.key === 'T' || e.key === 'е' || e.key === 'Е') {
      var order = ['light', 'sepia', 'dark'];
      var nextIdx = (order.indexOf(state.theme) + 1) % order.length;
      state.theme = order[nextIdx];
      saveState();
      applyPrefs();
      var names = { light: 'Светлая тема', sepia: 'Тема «Сепия»', dark: 'Ночная тема' };
      showToast(names[state.theme]);
    }
  }

  /* Character filter pills on characters.html */
  function initFilters() {
    var pills = document.querySelectorAll('[data-filter-group]');
    if (!pills.length) return;
    pills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        var group = pill.getAttribute('data-filter-group');
        pills.forEach(function (p) { p.classList.toggle('active', p === pill); });
        document.querySelectorAll('[data-entry-cat]').forEach(function (card) {
          var cat = card.getAttribute('data-entry-cat');
          card.hidden = group !== 'all' && cat !== group;
        });
      });
    });
  }

  /* Live glossary search on glossary.html */
  function initGlossarySearch() {
    var input = document.getElementById('glossarySearch');
    if (!input) return;
    input.addEventListener('input', function () {
      var q = input.value.trim().toLowerCase();
      document.querySelectorAll('[data-glossary-item]').forEach(function (item) {
        var hay = (item.textContent || '').toLowerCase();
        item.hidden = q.length > 0 && hay.indexOf(q) === -1;
      });
    });
  }

  /* Gentle opt-in snowfall animation */
  var snowRunning = false;
  function startSnow() {
    if (snowRunning || !state.snow) return;
    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    var canvas = document.getElementById('snowCanvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    snowRunning = true;

    var w = canvas.width = window.innerWidth;
    var h = canvas.height = window.innerHeight;
    window.addEventListener('resize', function () {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });

    var flakes = [];
    for (var i = 0; i < 42; i++) {
      flakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2.2 + 0.7,
        speed: Math.random() * 0.65 + 0.25,
        drift: Math.random() * 0.4 - 0.2,
        alpha: Math.random() * 0.45 + 0.18
      });
    }

    function tick() {
      if (!state.snow) {
        ctx.clearRect(0, 0, w, h);
        snowRunning = false;
        return;
      }
      ctx.clearRect(0, 0, w, h);
      var isDark = state.theme === 'dark';
      ctx.fillStyle = isDark ? 'rgba(235, 224, 204, 0.72)' : 'rgba(130, 114, 96, 0.34)';
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.speed;
        f.x += f.drift + Math.sin(f.y * 0.01) * 0.15;
        if (f.y > h + 6) {
          f.y = -6;
          f.x = Math.random() * w;
        }
        if (f.x > w + 6) f.x = -6;
        if (f.x < -6) f.x = w + 6;
        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(tick);
    }
    tick();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escapeAttr(str) {
    return escapeHtml(str);
  }

  /* Init */
  applyPrefs();
  buildChrome();
  initFilters();
  initGlossarySearch();
  if (state.snow) startSnow();
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('keydown', onKeyDown);
  onScroll();
})();
