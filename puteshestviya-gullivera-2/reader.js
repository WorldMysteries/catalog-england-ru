/* ==========================================================================
   «Путешествия Гулливера» — Джонатан Свифт (1726)
   Логика чтения, тем оформления, закладок, прогресса и поиска
   ========================================================================== */
(function () {
  'use strict';

  var STORAGE_PREFS = 'gulliver_prefs_v1';
  var STORAGE_READ = 'gulliver_read_v1';
  var STORAGE_LAST = 'gulliver_last_v1';
  var STORAGE_BM = 'gulliver_bookmarks_v1';

  var DEFAULT_PREFS = {
    theme: 'paper',
    font: 'lora',
    size: 19,
    lh: 1.75,
    width: 'normal',
    indent: 'modern'
  };

  function safeGet(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }

  function safeSet(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  }

  function safeRemove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (_) {}
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function formatDate(ts) {
    try {
      return new Date(ts).toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'short'
      });
    } catch (_) {
      return '';
    }
  }

  function pluralRu(n, one, few, many) {
    var mod10 = n % 10;
    var mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
    return many;
  }

  var prefs = Object.assign({}, DEFAULT_PREFS, safeGet(STORAGE_PREFS, {}));
  var readList = safeGet(STORAGE_READ, []);
  if (!Array.isArray(readList)) readList = [];
  var bookmarks = safeGet(STORAGE_BM, []);
  if (!Array.isArray(bookmarks)) bookmarks = [];
  var lastRead = safeGet(STORAGE_LAST, null);

  var body = document.body;
  var root = document.documentElement;
  var pageId = body.getAttribute('data-page-id') || '';
  var pageType = body.getAttribute('data-page-type') || '';
  var pageTitle = body.getAttribute('data-page-title') || document.title;
  var pagePart = body.getAttribute('data-page-part') || '';
  var pageHref = body.getAttribute('data-page-href') || (pageId ? pageId + '.html' : 'index.html');
  var prevHref = body.getAttribute('data-prev-href') || '';
  var nextHref = body.getAttribute('data-next-href') || '';

  var TOC = Array.isArray(window.GULLIVER_TOC) ? window.GULLIVER_TOC : [];
  var SEARCH_INDEX = Array.isArray(window.GULLIVER_SEARCH_INDEX) ? window.GULLIVER_SEARCH_INDEX : [];
  var TOTAL_READING_PAGES = TOC.reduce(function (acc, grp) {
    return acc + (grp.reading ? grp.items.length : 0);
  }, 0) || 18;

  /* ------------------------------------------------------------------------
     Preferences application
     ------------------------------------------------------------------------ */
  function applyPrefs(save) {
    prefs.size = Math.max(15, Math.min(24, Number(prefs.size) || 19));
    root.setAttribute('data-theme', prefs.theme);
    root.setAttribute('data-font', prefs.font);
    root.setAttribute('data-width', prefs.width);
    root.setAttribute('data-indent', prefs.indent);
    root.style.setProperty('--reader-size', prefs.size + 'px');
    root.style.setProperty('--reader-lh', String(prefs.lh));

    document.querySelectorAll('[data-set-theme]').forEach(function (el) {
      var active = el.getAttribute('data-set-theme') === prefs.theme;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-pressed', String(active));
    });
    document.querySelectorAll('[data-set-font]').forEach(function (el) {
      var active = el.getAttribute('data-set-font') === prefs.font;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-pressed', String(active));
    });
    document.querySelectorAll('[data-set-width]').forEach(function (el) {
      var active = el.getAttribute('data-set-width') === prefs.width;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-pressed', String(active));
    });
    document.querySelectorAll('[data-set-lh]').forEach(function (el) {
      var active = String(el.getAttribute('data-set-lh')) === String(prefs.lh);
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-pressed', String(active));
    });
    var sizeRange = document.getElementById('pref-size-range');
    if (sizeRange) sizeRange.value = String(prefs.size);
    var sizeLabel = document.getElementById('pref-size-val');
    if (sizeLabel) sizeLabel.textContent = prefs.size + ' пкс';
    var indentCheck = document.getElementById('pref-indent-check');
    if (indentCheck) indentCheck.checked = prefs.indent === 'book';

    if (save !== false) {
      safeSet(STORAGE_PREFS, prefs);
    }
  }

  /* ------------------------------------------------------------------------
     Toast feedback
     ------------------------------------------------------------------------ */
  var toastEl = document.createElement('div');
  toastEl.className = 'toast';
  toastEl.setAttribute('role', 'status');
  toastEl.setAttribute('aria-live', 'polite');
  body.appendChild(toastEl);
  var toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-show');
    }, 2300);
  }

  /* ------------------------------------------------------------------------
     State helpers (Read status & Bookmarks)
     ------------------------------------------------------------------------ */
  function isRead(id) {
    return readList.indexOf(id) !== -1;
  }

  function setRead(id, state, silent) {
    var idx = readList.indexOf(id);
    if (state && idx === -1) {
      readList.push(id);
      safeSet(STORAGE_READ, readList);
      if (!silent) showToast('Глава отмечена как прочитанная');
    } else if (!state && idx !== -1) {
      readList.splice(idx, 1);
      safeSet(STORAGE_READ, readList);
      if (!silent) showToast('Отметка о прочтении снята');
    }
    syncAllUI();
  }

  function hasBookmark(key) {
    return bookmarks.some(function (b) { return b.key === key; });
  }

  function pageHasAnyBookmark(id) {
    return bookmarks.some(function (b) { return b.pageId === id; });
  }

  function toggleChapterBookmark() {
    if (!pageId) return;
    var key = 'ch:' + pageId;
    var idx = bookmarks.findIndex(function (b) { return b.key === key; });
    if (idx !== -1) {
      bookmarks.splice(idx, 1);
      showToast('Глава удалена из закладок');
    } else {
      var subEl = document.querySelector('.chapter-subtitle');
      bookmarks.unshift({
        key: key,
        pageId: pageId,
        href: pageHref,
        pageTitle: pageTitle,
        part: pagePart,
        anchor: '',
        kind: 'chapter',
        excerpt: subEl ? subEl.textContent.trim().slice(0, 180) : '',
        note: '',
        ts: Date.now()
      });
      showToast('Глава добавлена в закладки');
    }
    safeSet(STORAGE_BM, bookmarks);
    syncAllUI();
  }

  function togglePassageBookmark(el) {
    if (!pageId || !el.id) return;
    var key = 'p:' + pageId + '#' + el.id;
    var idx = bookmarks.findIndex(function (b) { return b.key === key; });
    if (idx !== -1) {
      bookmarks.splice(idx, 1);
      showToast('Закладка на фрагмент снята');
    } else {
      var clone = el.cloneNode(true);
      clone.querySelectorAll('.para-bm-btn, .fn-ref, cite').forEach(function (n) { n.remove(); });
      var txt = clone.textContent.replace(/\s+/g, ' ').trim();
      if (txt.length > 200) txt = txt.slice(0, 197).trim() + '…';
      bookmarks.unshift({
        key: key,
        pageId: pageId,
        href: pageHref + '#' + el.id,
        pageTitle: pageTitle,
        part: pagePart,
        anchor: el.id,
        kind: 'passage',
        excerpt: txt,
        note: '',
        ts: Date.now()
      });
      showToast('Фрагмент сохранён в закладки');
    }
    safeSet(STORAGE_BM, bookmarks);
    syncAllUI();
  }

  function removeBookmark(key) {
    var idx = bookmarks.findIndex(function (b) { return b.key === key; });
    if (idx !== -1) {
      bookmarks.splice(idx, 1);
      safeSet(STORAGE_BM, bookmarks);
      showToast('Закладка удалена');
      syncAllUI();
    }
  }

  function updateBookmarkNote(key, note) {
    var item = bookmarks.find(function (b) { return b.key === key; });
    if (item) {
      item.note = note;
      safeSet(STORAGE_BM, bookmarks);
    }
  }

  /* ------------------------------------------------------------------------
     Build reusable overlays (Backdrop, TOC Drawer, Bookmarks Drawer,
     Settings Popover, Search Modal, Lightbox, Footnote Popover, Back-to-top)
     ------------------------------------------------------------------------ */
  var backdrop = document.createElement('div');
  backdrop.className = 'backdrop';
  backdrop.hidden = true;
  body.appendChild(backdrop);

  // Settings Popover
  var settingsPop = document.createElement('div');
  settingsPop.className = 'popover';
  settingsPop.id = 'settings-popover';
  settingsPop.setAttribute('role', 'dialog');
  settingsPop.setAttribute('aria-label', 'Настройки чтения');
  settingsPop.hidden = true;
  settingsPop.innerHTML =
    '<div class="popover-head">' +
      '<h2 class="popover-title">Оформление чтения</h2>' +
      '<button type="button" class="bm-remove" data-close-all aria-label="Закрыть">×</button>' +
    '</div>' +
    '<div class="pop-group">' +
      '<div class="pop-label"><span>Тема страницы</span></div>' +
      '<div class="seg-row">' +
        '<button type="button" class="seg-btn" data-set-theme="paper">Бумага</button>' +
        '<button type="button" class="seg-btn" data-set-theme="sepia">Сепия</button>' +
        '<button type="button" class="seg-btn" data-set-theme="night">Ночь</button>' +
      '</div>' +
    '</div>' +
    '<div class="pop-group">' +
      '<div class="pop-label"><span>Размер шрифта</span><span class="pop-val" id="pref-size-val">19 пкс</span></div>' +
      '<div class="size-row">' +
        '<button type="button" class="seg-btn" id="pref-size-dec" aria-label="Уменьшить шрифт">A−</button>' +
        '<input type="range" id="pref-size-range" min="15" max="24" step="1" value="19" aria-label="Размер шрифта">' +
        '<button type="button" class="seg-btn" id="pref-size-inc" aria-label="Увеличить шрифт">A+</button>' +
      '</div>' +
    '</div>' +
    '<div class="pop-group">' +
      '<div class="pop-label"><span>Шрифт текста</span></div>' +
      '<div class="seg-row">' +
        '<button type="button" class="seg-btn" data-set-font="lora">Антиква</button>' +
        '<button type="button" class="seg-btn" data-set-font="classic">Классика</button>' +
        '<button type="button" class="seg-btn" data-set-font="sans">Гротеск</button>' +
      '</div>' +
    '</div>' +
    '<div class="pop-group">' +
      '<div class="pop-label"><span>Межстрочный интервал</span></div>' +
      '<div class="seg-row">' +
        '<button type="button" class="seg-btn" data-set-lh="1.58">Плотный</button>' +
        '<button type="button" class="seg-btn" data-set-lh="1.75">Обычный</button>' +
        '<button type="button" class="seg-btn" data-set-lh="1.92">Свободный</button>' +
      '</div>' +
    '</div>' +
    '<div class="pop-group">' +
      '<div class="pop-label"><span>Ширина полосы</span></div>' +
      '<div class="seg-row">' +
        '<button type="button" class="seg-btn" data-set-width="narrow">Узкая</button>' +
        '<button type="button" class="seg-btn" data-set-width="normal">Книжная</button>' +
        '<button type="button" class="seg-btn" data-set-width="wide">Широкая</button>' +
      '</div>' +
    '</div>' +
    '<label class="check-row">' +
      '<span>Красная строка и выключка</span>' +
      '<input type="checkbox" id="pref-indent-check">' +
    '</label>' +
    '<button type="button" class="pop-reset" id="pref-reset">Сбросить к книжным настройкам</button>';
  body.appendChild(settingsPop);

  // TOC Drawer
  var tocDrawer = document.createElement('aside');
  tocDrawer.className = 'drawer drawer--left';
  tocDrawer.id = 'toc-drawer';
  tocDrawer.setAttribute('role', 'dialog');
  tocDrawer.setAttribute('aria-label', 'Оглавление издания');
  tocDrawer.hidden = true;
  tocDrawer.innerHTML =
    '<div class="drawer-head">' +
      '<h2 class="drawer-title">Оглавление</h2>' +
      '<button type="button" class="bm-remove" data-close-all aria-label="Закрыть оглавление">×</button>' +
    '</div>' +
    '<div class="drawer-body" id="toc-drawer-body"></div>' +
    '<div class="drawer-foot">' +
      '<span id="toc-drawer-progress">Прочитано 0 из ' + TOTAL_READING_PAGES + '</span>' +
      '<a href="index.html">На титульную →</a>' +
    '</div>';
  body.appendChild(tocDrawer);

  // Bookmarks Drawer
  var bmDrawer = document.createElement('aside');
  bmDrawer.className = 'drawer drawer--right';
  bmDrawer.id = 'bm-drawer';
  bmDrawer.setAttribute('role', 'dialog');
  bmDrawer.setAttribute('aria-label', 'Закладки');
  bmDrawer.hidden = true;
  bmDrawer.innerHTML =
    '<div class="drawer-head">' +
      '<h2 class="drawer-title">Закладки</h2>' +
      '<button type="button" class="bm-remove" data-close-all aria-label="Закрыть закладки">×</button>' +
    '</div>' +
    '<div class="drawer-body" id="bm-drawer-body"></div>' +
    '<div class="drawer-foot">' +
      '<span id="bm-drawer-count">Нет закладок</span>' +
      '<a href="zakladki.html">Открыть дневник →</a>' +
    '</div>';
  body.appendChild(bmDrawer);

  // Search Modal
  var searchModal = document.createElement('div');
  searchModal.className = 'search-modal';
  searchModal.id = 'search-modal';
  searchModal.setAttribute('role', 'dialog');
  searchModal.setAttribute('aria-label', 'Поиск по книге');
  searchModal.hidden = true;
  searchModal.innerHTML =
    '<div class="search-head">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>' +
      '<input type="search" class="search-input" id="global-search-input" placeholder="Поиск по главам, героям, цитатам и словам…" autocomplete="off">' +
      '<button type="button" class="bm-remove" data-close-all aria-label="Закрыть поиск">×</button>' +
    '</div>' +
    '<div class="search-results" id="global-search-results"></div>';
  body.appendChild(searchModal);

  // Footnote Popover
  var fnPopup = document.createElement('div');
  fnPopup.className = 'fn-popup';
  fnPopup.setAttribute('role', 'dialog');
  fnPopup.setAttribute('aria-label', 'Примечание');
  fnPopup.hidden = true;
  body.appendChild(fnPopup);
  var activeFnBtn = null;

  // Image Lightbox
  var lightbox = document.createElement('div');
  lightbox.className = 'lightbox';
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-label', 'Просмотр иллюстрации');
  lightbox.hidden = true;
  lightbox.innerHTML = '<img src="" alt=""><div class="lightbox-cap"></div>';
  body.appendChild(lightbox);

  // Back-to-top button
  var toTopBtn = document.createElement('button');
  toTopBtn.type = 'button';
  toTopBtn.className = 'to-top';
  toTopBtn.setAttribute('aria-label', 'Вернуться к началу страницы');
  toTopBtn.setAttribute('title', 'Наверх');
  toTopBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>';
  body.appendChild(toTopBtn);

  function closeFnPopup() {
    fnPopup.hidden = true;
    if (activeFnBtn) {
      activeFnBtn.setAttribute('aria-expanded', 'false');
      activeFnBtn = null;
    }
  }

  function closeAllOverlays() {
    settingsPop.hidden = true;
    tocDrawer.hidden = true;
    bmDrawer.hidden = true;
    searchModal.hidden = true;
    lightbox.hidden = true;
    backdrop.hidden = true;
    closeFnPopup();
    document.querySelectorAll('[data-open-settings], [data-open-toc], [data-open-bm], [data-open-search]').forEach(function (b) {
      b.setAttribute('aria-expanded', 'false');
    });
  }

  function openOverlay(which) {
    var wasOpen = false;
    if (which === 'settings') wasOpen = !settingsPop.hidden;
    if (which === 'toc') wasOpen = !tocDrawer.hidden;
    if (which === 'bm') wasOpen = !bmDrawer.hidden;
    if (which === 'search') wasOpen = !searchModal.hidden;

    closeAllOverlays();
    if (wasOpen) return;

    if (which === 'settings') {
      settingsPop.hidden = false;
      document.querySelectorAll('[data-open-settings]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    } else if (which === 'toc') {
      renderTocDrawer();
      tocDrawer.hidden = false;
      backdrop.hidden = false;
      document.querySelectorAll('[data-open-toc]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    } else if (which === 'bm') {
      renderBmDrawer();
      bmDrawer.hidden = false;
      backdrop.hidden = false;
      document.querySelectorAll('[data-open-bm]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    } else if (which === 'search') {
      searchModal.hidden = false;
      backdrop.hidden = false;
      document.querySelectorAll('[data-open-search]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
      var inp = document.getElementById('global-search-input');
      if (inp) {
        renderSearchResults(inp.value);
        setTimeout(function () { inp.focus(); }, 20);
      }
    }
  }

  /* ------------------------------------------------------------------------
     Render TOC Drawer & Bookmarks Drawer
     ------------------------------------------------------------------------ */
  function renderTocDrawer() {
    var container = document.getElementById('toc-drawer-body');
    if (!container) return;
    var html = '';
    TOC.forEach(function (grp) {
      html += '<div class="drawer-group-title">' + escapeHtml(grp.title) + '</div>';
      html += '<ul class="drawer-list">';
      grp.items.forEach(function (item) {
        var cur = item.id === pageId ? ' is-current' : '';
        var marks = '';
        if (isRead(item.id)) marks += '<span class="mark-read" title="Прочитано">✓</span>';
        if (pageHasAnyBookmark(item.id)) marks += '<span class="mark-bm" title="Есть закладка">◆</span>';
        html +=
          '<li class="drawer-item">' +
            '<a href="' + escapeHtml(item.href) + '" class="' + cur.trim() + '">' +
              '<span><span class="drawer-item-num">' + escapeHtml(item.num) + '</span>' + escapeHtml(item.shortTitle || item.title) + '</span>' +
              '<span class="drawer-item-marks">' + marks + '</span>' +
            '</a>' +
          '</li>';
      });
      html += '</ul>';
    });
    container.innerHTML = html;
    var prog = document.getElementById('toc-drawer-progress');
    if (prog) {
      prog.textContent = 'Прочитано ' + getReadCount() + ' из ' + TOTAL_READING_PAGES;
    }
  }

  function renderBmDrawer() {
    var container = document.getElementById('bm-drawer-body');
    var countEl = document.getElementById('bm-drawer-count');
    if (!container) return;

    var html = '';
    if (lastRead && lastRead.href) {
      html +=
        '<div class="bm-card" style="border-left-color: var(--accent);">' +
          '<div class="bm-card-meta">Последнее место чтения · ' + (lastRead.pct || 0) + '%</div>' +
          '<a class="bm-card-link" href="' + escapeHtml(lastRead.href + (lastRead.anchor ? '#' + lastRead.anchor : '')) + '">' +
            escapeHtml(lastRead.title) +
          '</a>' +
        '</div>';
    }

    if (bookmarks.length === 0) {
      html +=
        '<div class="empty-note">' +
          'Здесь появятся сохранённые главы и цитаты.<br>' +
          'Нажмите «В закладки» в заголовке главы или значок на поле любого абзаца.' +
        '</div>';
    } else {
      bookmarks.forEach(function (b) {
        var kindLabel = b.kind === 'chapter' ? 'Глава' : 'Фрагмент';
        html +=
          '<div class="bm-card">' +
            '<div class="bm-card-top">' +
              '<a class="bm-card-link" href="' + escapeHtml(b.href) + '">' + escapeHtml(b.pageTitle) + '</a>' +
              '<button type="button" class="bm-remove" data-rm-bm="' + escapeHtml(b.key) + '" aria-label="Удалить закладку">×</button>' +
            '</div>' +
            '<div class="bm-card-meta">' + kindLabel + (b.part ? ' · ' + escapeHtml(b.part) : '') + ' · ' + formatDate(b.ts) + '</div>' +
            (b.excerpt ? '<p class="bm-card-excerpt">«' + escapeHtml(b.excerpt) + '»</p>' : '') +
            (b.note ? '<div class="bm-card-meta" style="margin-top:6px;color:var(--ink);">Заметка: ' + escapeHtml(b.note) + '</div>' : '') +
          '</div>';
      });
    }
    container.innerHTML = html;

    if (countEl) {
      countEl.textContent = bookmarks.length
        ? bookmarks.length + ' ' + pluralRu(bookmarks.length, 'закладка', 'закладки', 'закладок')
        : 'Нет закладок';
    }
  }

  /* ------------------------------------------------------------------------
     Global Search
     ------------------------------------------------------------------------ */
  function renderSearchResults(rawQuery) {
    var box = document.getElementById('global-search-results');
    if (!box) return;
    var q = String(rawQuery || '').trim();
    if (q.length < 2) {
      var suggestions = ['Лилипутия', 'Глюмдальклич', 'тремексены', 'Лагадо', 'струльдбруги', 'гуигнгнмы', 'йеху', 'Флимнап'];
      box.innerHTML =
        '<div class="search-hint">' +
          'Введите слово, имя персонажа или фрагмент цитаты (не менее 2 букв).' +
          '<div class="search-chips">' +
            suggestions.map(function (s) {
              return '<button type="button" class="search-chip" data-search-suggest="' + escapeHtml(s) + '">' + escapeHtml(s) + '</button>';
            }).join('') +
          '</div>' +
        '</div>';
      return;
    }

    var lower = q.toLowerCase();
    var re = new RegExp('(' + escapeRegExp(q) + ')', 'gi');
    var hits = [];

    for (var i = 0; i < SEARCH_INDEX.length; i++) {
      var rec = SEARCH_INDEX[i];
      var tLow = rec.title.toLowerCase();
      var xLow = rec.text.toLowerCase();
      var idxTitle = tLow.indexOf(lower);
      var idxText = xLow.indexOf(lower);
      if (idxTitle !== -1 || idxText !== -1) {
        var score = idxTitle !== -1 ? 0 : 1;
        hits.push({ rec: rec, idx: idxText, score: score });
      }
    }

    hits.sort(function (a, b) { return a.score - b.score; });

    if (hits.length === 0) {
      box.innerHTML = '<div class="empty-note">По запросу «' + escapeHtml(q) + '» ничего не найдено. Попробуйте более короткое слово или корень.</div>';
      return;
    }

    var maxShow = Math.min(hits.length, 28);
    var html = '<div class="search-hint" style="padding-bottom:6px;">Найдено совпадений: <strong>' + hits.length + '</strong>' + (hits.length > maxShow ? ' (показаны первые ' + maxShow + ')' : '') + '</div>';

    for (var j = 0; j < maxShow; j++) {
      var h = hits[j];
      var txt = h.rec.text;
      var snippet;
      if (h.idx === -1) {
        snippet = txt.slice(0, 170) + (txt.length > 170 ? '…' : '');
      } else {
        var start = Math.max(0, h.idx - 65);
        var end = Math.min(txt.length, h.idx + q.length + 110);
        snippet = (start > 0 ? '…' : '') + txt.slice(start, end) + (end < txt.length ? '…' : '');
      }
      var highlight = function (text) {
        var parts = String(text).split(re);
        return parts.map(function (part, idx) {
          return idx % 2 === 1 ? '<mark>' + escapeHtml(part) + '</mark>' : escapeHtml(part);
        }).join('');
      };
      var safeTitle = highlight(h.rec.title);
      var safeSnippet = highlight(snippet);
      html +=
        '<a class="search-hit" href="' + escapeHtml(h.rec.href) + '">' +
          '<div class="search-hit-top"><span>' + safeTitle + '</span><span class="search-hit-tag">' + escapeHtml(h.rec.tag || '') + '</span></div>' +
          '<div class="search-hit-text">' + safeSnippet + '</div>' +
        '</a>';
    }
    box.innerHTML = html;
  }

  /* ------------------------------------------------------------------------
     Reading count helper
     ------------------------------------------------------------------------ */
  function getReadingIds() {
    var ids = [];
    TOC.forEach(function (grp) {
      if (grp.reading) {
        grp.items.forEach(function (it) { ids.push(it.id); });
      }
    });
    return ids;
  }

  function getReadCount() {
    var valid = getReadingIds();
    if (!valid.length) return readList.length;
    return readList.filter(function (id) { return valid.indexOf(id) !== -1; }).length;
  }

  /* ------------------------------------------------------------------------
     Sync UI across current page
     ------------------------------------------------------------------------ */
  function syncAllUI() {
    // Header bookmark badge
    document.querySelectorAll('[data-bm-badge]').forEach(function (badge) {
      if (bookmarks.length > 0) {
        badge.textContent = String(bookmarks.length);
        badge.hidden = false;
      } else {
        badge.hidden = true;
      }
    });

    // Chapter bookmark button(s)
    var chSaved = hasBookmark('ch:' + pageId);
    document.querySelectorAll('[data-toggle-ch-bm]').forEach(function (btn) {
      btn.classList.toggle('is-saved', chSaved);
      btn.setAttribute('aria-pressed', String(chSaved));
      var lbl = btn.querySelector('span');
      if (lbl) lbl.textContent = chSaved ? 'В закладках' : 'В закладки';
    });

    // Chapter read button(s)
    var chDone = isRead(pageId);
    document.querySelectorAll('[data-toggle-read]').forEach(function (btn) {
      btn.classList.toggle('is-done', chDone);
      btn.setAttribute('aria-pressed', String(chDone));
      var lbl = btn.querySelector('span');
      if (lbl) lbl.textContent = chDone ? 'Прочитано ✓' : 'Отметить прочитанной';
    });

    // Paragraph bookmarks
    document.querySelectorAll('.prose [data-para-key]').forEach(function (el) {
      var key = el.getAttribute('data-para-key');
      var saved = hasBookmark(key);
      el.classList.toggle('is-bookmarked-block', saved);
      var btn = el.querySelector(':scope > .para-bm-btn');
      if (btn) {
        btn.classList.toggle('is-saved', saved);
        btn.setAttribute('aria-pressed', String(saved));
        btn.setAttribute('title', saved ? 'Снять закладку с фрагмента' : 'Сохранить фрагмент в закладки');
        var path = btn.querySelector('path');
        if (path) path.setAttribute('fill', saved ? 'currentColor' : 'none');
      }
    });

    // Index page progress ribbon & TOC badges
    syncIndexPage();

    // Drawers if visible
    if (!tocDrawer.hidden) renderTocDrawer();
    if (!bmDrawer.hidden) renderBmDrawer();

    // Bookmarks dedicated page
    if (pageType === 'bookmarks') renderBookmarksPage();
  }

  function syncIndexPage() {
    var readCount = getReadCount();
    var readEl = document.getElementById('index-read-count');
    if (readEl) readEl.textContent = readCount + ' из ' + TOTAL_READING_PAGES;
    var pctEl = document.getElementById('index-read-pct');
    if (pctEl) pctEl.textContent = Math.round((readCount / TOTAL_READING_PAGES) * 100) + '%';
    var bmEl = document.getElementById('index-bm-count');
    if (bmEl) bmEl.textContent = String(bookmarks.length);

    document.querySelectorAll('.ribbon-cell[data-id]').forEach(function (cell) {
      var id = cell.getAttribute('data-id');
      cell.classList.toggle('is-read', isRead(id));
      cell.classList.toggle('is-bookmarked', pageHasAnyBookmark(id));
      cell.classList.toggle('is-current', Boolean(lastRead && lastRead.id === id));
    });

    document.querySelectorAll('[data-toc-status]').forEach(function (slot) {
      var id = slot.getAttribute('data-toc-status');
      var html = '';
      if (isRead(id)) html += '<span class="pill-read">прочитано</span>';
      if (pageHasAnyBookmark(id)) html += '<span class="pill-bm">закладка</span>';
      slot.innerHTML = html;
    });

    var resume = document.getElementById('resume-banner');
    if (resume) {
      if (lastRead && lastRead.href) {
        resume.hidden = false;
        var rt = document.getElementById('resume-title');
        var rl = document.getElementById('resume-link');
        if (rt) {
          rt.textContent = lastRead.title + (lastRead.pct > 0 ? ' · ' + lastRead.pct + '%' : '');
        }
        if (rl) {
          rl.setAttribute('href', lastRead.href + (lastRead.anchor ? '#' + lastRead.anchor : ''));
        }
      } else {
        resume.hidden = true;
      }
    }
  }

  /* ------------------------------------------------------------------------
     Paragraph Bookmark Pins & Footnotes & Lightbox
     ------------------------------------------------------------------------ */
  function initProseTools() {
    if (pageType !== 'chapter') return;
    var blocks = document.querySelectorAll('.prose > p[id], .prose > blockquote[id]');
    blocks.forEach(function (el) {
      var key = 'p:' + pageId + '#' + el.id;
      el.setAttribute('data-para-key', key);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'para-bm-btn';
      btn.setAttribute('aria-label', 'Закладка на этот фрагмент');
      btn.setAttribute('title', 'Сохранить фрагмент в закладки');
      btn.innerHTML = '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" aria-hidden="true"><path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v17l-6-3.5L6 21V4z"/></svg>';
      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        togglePassageBookmark(el);
      });
      el.appendChild(btn);
    });

    // Inline footnotes
    document.querySelectorAll('.fn-ref[data-fn]').forEach(function (btn) {
      btn.setAttribute('aria-expanded', 'false');
      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (activeFnBtn === btn && !fnPopup.hidden) {
          closeFnPopup();
          return;
        }
        var num = btn.getAttribute('data-fn');
        var noteLi = document.getElementById('fn-' + num);
        if (!noteLi) return;
        closeFnPopup();
        activeFnBtn = btn;
        btn.setAttribute('aria-expanded', 'true');
        fnPopup.innerHTML =
          '<div class="fn-popup-head">' +
            '<span>Примечание ' + escapeHtml(num) + '</span>' +
            '<button type="button" class="fn-popup-close" aria-label="Закрыть примечание">×</button>' +
          '</div>' +
          '<div>' + noteLi.innerHTML + '</div>';
        fnPopup.hidden = false;

        var rect = btn.getBoundingClientRect();
        var popRect = fnPopup.getBoundingClientRect();
        var scrollY = window.scrollY || window.pageYOffset;
        var scrollX = window.scrollX || window.pageXOffset;
        var left = rect.left + scrollX - popRect.width / 2 + rect.width / 2;
        left = Math.max(14, Math.min(window.innerWidth - popRect.width - 14, left));
        var top = rect.bottom + scrollY + 8;
        if (rect.bottom + popRect.height + 20 > window.innerHeight) {
          top = Math.max(scrollY + 68, rect.top + scrollY - popRect.height - 8);
        }
        fnPopup.style.left = left + 'px';
        fnPopup.style.top = top + 'px';

        var cls = fnPopup.querySelector('.fn-popup-close');
        if (cls) cls.addEventListener('click', closeFnPopup);
      });
    });

    // Highlight anchor target on arrival
    function flashHash() {
      var h = window.location.hash;
      if (!h || h.length < 2) return;
      var target = document.getElementById(h.slice(1));
      if (target) {
        target.classList.remove('is-target-flash');
        void target.offsetWidth;
        target.classList.add('is-target-flash');
      }
    }
    flashHash();
    window.addEventListener('hashchange', flashHash);
  }

  function initLightbox() {
    document.querySelectorAll('.bookplate-frame').forEach(function (frame) {
      frame.addEventListener('click', function () {
        var img = frame.querySelector('img');
        if (!img) return;
        var fig = frame.closest('figure');
        var cap = fig ? fig.querySelector('figcaption') : null;
        var lbImg = lightbox.querySelector('img');
        var lbCap = lightbox.querySelector('.lightbox-cap');
        lbImg.src = img.getAttribute('src');
        lbImg.alt = img.getAttribute('alt') || '';
        lbCap.textContent = cap ? cap.textContent : '';
        lightbox.hidden = false;
      });
    });
    lightbox.addEventListener('click', function () {
      lightbox.hidden = true;
    });
  }

  /* ------------------------------------------------------------------------
     Scroll progress & automatic reading tracking
     ------------------------------------------------------------------------ */
  function initScrollTracking() {
    var fill = document.getElementById('reading-progress-fill');
    var saveTimer = null;
    var manuallyUnmarked = false;
    var autoMarked = isRead(pageId);

    document.querySelectorAll('[data-toggle-read]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = !isRead(pageId);
        if (!next) manuallyUnmarked = true;
        else { manuallyUnmarked = false; autoMarked = true; }
        setRead(pageId, next, false);
      });
    });

    function findCurrentAnchor() {
      var els = document.querySelectorAll('.prose > p[id], .prose > blockquote[id]');
      var best = '';
      for (var i = 0; i < els.length; i++) {
        var r = els[i].getBoundingClientRect();
        if (r.top <= 180) best = els[i].id;
        else break;
      }
      return best;
    }

    function updateScroll() {
      var doc = document.documentElement;
      var scrollTop = window.scrollY || doc.scrollTop || 0;
      var maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      var ratio = Math.max(0, Math.min(1, scrollTop / maxScroll));
      var pct = Math.round(ratio * 100);

      if (fill) fill.style.width = pct + '%';
      toTopBtn.classList.toggle('is-visible', scrollTop > 420);

      if (pageType === 'chapter' && pageId) {
        if (ratio >= 0.88 && !autoMarked && !manuallyUnmarked && doc.scrollHeight > window.innerHeight + 120) {
          autoMarked = true;
          setRead(pageId, true, false);
        }
        clearTimeout(saveTimer);
        saveTimer = setTimeout(function () {
          lastRead = {
            id: pageId,
            href: pageHref,
            title: pageTitle,
            part: pagePart,
            pct: pct,
            anchor: pct > 6 && pct < 96 ? findCurrentAnchor() : '',
            ts: Date.now()
          };
          safeSet(STORAGE_LAST, lastRead);
        }, 260);
      }
    }

    if (pageType === 'chapter' && pageId && (!lastRead || lastRead.id !== pageId)) {
      lastRead = {
        id: pageId,
        href: pageHref,
        title: pageTitle,
        part: pagePart,
        pct: 0,
        anchor: '',
        ts: Date.now()
      };
      safeSet(STORAGE_LAST, lastRead);
    }

    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    updateScroll();

    toTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ------------------------------------------------------------------------
     Glossary Page (personazhi.html)
     ------------------------------------------------------------------------ */
  function initGlossaryPage() {
    if (pageType !== 'glossary') return;
    var tabs = document.querySelectorAll('[data-gloss-filter]');
    var input = document.getElementById('glossary-search');
    var sections = document.querySelectorAll('.glossary-section');
    var empty = document.getElementById('glossary-empty');
    var currentCat = 'all';

    function applyFilter() {
      var q = input ? input.value.trim().toLowerCase() : '';
      var totalVisible = 0;
      sections.forEach(function (sec) {
        var cat = sec.getAttribute('data-cat');
        var catMatch = currentCat === 'all' || currentCat === cat;
        var cards = sec.querySelectorAll('.glossary-card');
        var secVisible = 0;
        cards.forEach(function (card) {
          var txt = card.textContent.toLowerCase();
          var show = catMatch && (!q || txt.indexOf(q) !== -1);
          card.hidden = !show;
          if (show) { secVisible++; totalVisible++; }
        });
        sec.hidden = secVisible === 0;
      });
      if (empty) empty.hidden = totalVisible > 0;
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        currentCat = tab.getAttribute('data-gloss-filter');
        tabs.forEach(function (t) {
          var a = t === tab;
          t.classList.toggle('is-active', a);
          t.setAttribute('aria-pressed', String(a));
        });
        applyFilter();
      });
    });

    if (input) input.addEventListener('input', applyFilter);
  }

  /* ------------------------------------------------------------------------
     Atlas Page (atlas.html)
     ------------------------------------------------------------------------ */
  function initAtlasPage() {
    if (pageType !== 'atlas') return;
    var VOYAGES = {
      all: {
        title: 'Четыре плавания капитана Гулливера (1699–1715)',
        desc: 'Шестнадцать лет морских скитаний, четыре корабля и четыре зеркала, в которых Свифт отразил Европу XVIII века: от крошечной Лилипутии до страны разумных коней.',
        ship: '«Антилопа», «Приключение», «Гопуэлл»',
        dates: '4 мая 1699 — 5 декабря 1715',
        region: 'Индийский и Тихий океаны',
        scale: 'от 1:12 до 12:1',
        href: 'liliput-1.html',
        cta: 'Открыть первую часть'
      },
      p1: {
        title: 'Часть I. Путешествие в Лилипутию и Блефуску',
        desc: 'Отплыв из Бристоля на бриге «Антилопа», Гулливер терпит крушение к северо-западу от земли Ван-Димена (Тасмании). Жители и весь мир здесь ровно в двенадцать раз меньше человеческого.',
        ship: '«Антилопа» (кап. Уильям Причард)',
        dates: '4 мая 1699 — 13 апреля 1702',
        region: '30° 2′ ю. ш., Индийский океан',
        scale: '1 : 12 (объём 1 : 1728)',
        href: 'liliput-1.html',
        cta: 'Читать о Лилипутии'
      },
      p2: {
        title: 'Часть II. Путешествие в Бробдингнег',
        desc: 'Спустя два месяца после возвращения Гулливер вновь уходит в море. Шторм уносит «Приключение» к северо-западу от Калифорнии — на гигантский полуостров, населённый великанами.',
        ship: '«Приключение» (кап. Джон Николас)',
        dates: '20 июня 1702 — 3 июня 1706',
        region: 'Северная часть Тихого океана',
        scale: '12 : 1 (объём 1728 : 1)',
        href: 'brobdingnag-1.html',
        cta: 'Читать о Бробдингнеге'
      },
      p3: {
        title: 'Часть III. Лапута, Бальнибарби, Глаббдобдриб, Лаггнегг и Япония',
        desc: 'Захваченный пиратами к востоку от Тонкина, Гулливер попадает на магнитный летающий остров Лапуту, спускается в Лагадо, вызывает тени в Глаббдобдрибе, встречает бессмертных струльдбругов и уплывает через Нагасаки.',
        ship: '«Гопуэлл» (кап. Уильям Робинсон)',
        dates: '5 августа 1706 — 16 апреля 1710',
        region: 'Восточнее Японии (46° с. ш., 183° д.)',
        scale: '1 : 1 (мир идей и прожектов)',
        href: 'laputa-1.html',
        cta: 'Читать о Лапуте'
      },
      p4: {
        title: 'Часть IV. Путешествие в страну гуигнгнмов',
        desc: 'Став капитаном «Приключения», Гулливер теряет судно из-за мятежа команды и оказывается на далёком южном острове, где разумные кони-гуигнгнмы правят дикими человекоподобными йеху.',
        ship: '«Приключение» (кап. Л. Гулливер)',
        dates: '7 сентября 1710 — 5 декабря 1715',
        region: 'Южные моря, к западу от Новой Голландии',
        scale: '1 : 1 (перевёрнутая природа)',
        href: 'houyhnhnms-1.html',
        cta: 'Читать о гуигнгнмах'
      }
    };

    var tabs = document.querySelectorAll('[data-voyage]');
    var routes = document.querySelectorAll('.atlas-route');
    var detail = document.getElementById('atlas-detail');

    function selectVoyage(key) {
      tabs.forEach(function (t) {
        var a = t.getAttribute('data-voyage') === key;
        if (t.classList.contains('filter-tab')) {
          t.classList.toggle('is-active', a);
          t.setAttribute('aria-pressed', String(a));
        }
      });
      routes.forEach(function (r) {
        var rk = r.getAttribute('data-route');
        r.classList.toggle('is-active', key === 'all' || rk === key);
      });
      var v = VOYAGES[key] || VOYAGES.all;
      if (detail) {
        detail.innerHTML =
          '<div>' +
            '<h3>' + escapeHtml(v.title) + '</h3>' +
            '<p>' + escapeHtml(v.desc) + '</p>' +
            '<a class="btn btn--primary btn--small" href="' + escapeHtml(v.href) + '">' + escapeHtml(v.cta) + ' →</a>' +
          '</div>' +
          '<ul class="atlas-facts">' +
            '<li><span>Судно</span><strong>' + escapeHtml(v.ship) + '</strong></li>' +
            '<li><span>Даты</span><strong>' + escapeHtml(v.dates) + '</strong></li>' +
            '<li><span>Область</span><strong>' + escapeHtml(v.region) + '</strong></li>' +
            '<li><span>Масштаб</span><strong>' + escapeHtml(v.scale) + '</strong></li>' +
          '</ul>';
      }
    }

    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        selectVoyage(t.getAttribute('data-voyage'));
      });
    });
    selectVoyage('all');

    // Scale comparator (1:12 / 1:1 / 12:1)
    var scaleInput = document.getElementById('scale-cm-input');
    var scaleRange = document.getElementById('scale-cm-range');
    var scalePresetBtns = document.querySelectorAll('[data-scale-cm]');
    var outLil = document.getElementById('scale-out-lil');
    var outEng = document.getElementById('scale-out-eng');
    var outBro = document.getElementById('scale-out-bro');
    var outName = document.getElementById('scale-obj-name');

    function fmtLen(cm) {
      if (cm < 1) return (cm * 10).toFixed(1).replace('.', ',') + ' мм';
      if (cm < 100) return cm.toFixed(1).replace(/\.0$/, '').replace('.', ',') + ' см';
      return (cm / 100).toFixed(2).replace(/\.?0+$/, '').replace('.', ',') + ' м';
    }

    function updateScale(cm, label) {
      var val = Math.max(1, Math.min(3000, Number(cm) || 175));
      if (scaleInput) scaleInput.value = String(val);
      if (scaleRange) scaleRange.value = String(Math.min(1000, val));
      if (outLil) outLil.textContent = fmtLen(val / 12);
      if (outEng) outEng.textContent = fmtLen(val);
      if (outBro) outBro.textContent = fmtLen(val * 12);
      if (label && outName) outName.textContent = label;
    }

    scalePresetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        scalePresetBtns.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
        updateScale(btn.getAttribute('data-scale-cm'), btn.textContent.trim());
      });
    });
    if (scaleInput) {
      scaleInput.addEventListener('input', function () {
        updateScale(scaleInput.value, 'Произвольный предмет');
      });
    }
    if (scaleRange) {
      scaleRange.addEventListener('input', function () {
        updateScale(scaleRange.value, 'Произвольный предмет');
      });
    }
    updateScale(175, 'Рост человека (Гулливер)');
  }

  /* ------------------------------------------------------------------------
     Bookmarks & Reader Notebook Page (zakladki.html)
     ------------------------------------------------------------------------ */
  var bmFilter = 'all';
  var confirmResetPending = false;

  function renderBookmarksPage() {
    var sRead = document.getElementById('stat-read');
    var sPct = document.getElementById('stat-pct');
    var sBm = document.getElementById('stat-bm');
    var rc = getReadCount();
    if (sRead) sRead.textContent = rc + ' / ' + TOTAL_READING_PAGES;
    if (sPct) sPct.textContent = Math.round((rc / TOTAL_READING_PAGES) * 100) + '%';
    if (sBm) sBm.textContent = String(bookmarks.length);

    var listEl = document.getElementById('bm-page-list');
    if (listEl) {
      var filtered = bookmarks.filter(function (b) {
        return bmFilter === 'all' || b.kind === bmFilter;
      });
      if (!filtered.length) {
        listEl.innerHTML =
          '<div class="empty-note">' +
            (bookmarks.length === 0
              ? 'У вас пока нет сохранённых закладок. Откройте <a href="liliput-1.html">первую главу</a>, чтобы отметить интересную мысль или страницу.'
              : 'В выбранной категории закладок пока нет.') +
          '</div>';
      } else {
        listEl.innerHTML = filtered.map(function (b) {
          var kindLabel = b.kind === 'chapter' ? 'Закладка на главу' : 'Выделенный фрагмент';
          return (
            '<article class="bm-card" style="padding:16px 18px;margin-bottom:14px;">' +
              '<div class="bm-card-top">' +
                '<a class="bm-card-link" style="font-family:var(--font-display);font-size:21px;" href="' + escapeHtml(b.href) + '">' + escapeHtml(b.pageTitle) + '</a>' +
                '<button type="button" class="bm-remove" data-rm-bm="' + escapeHtml(b.key) + '" aria-label="Удалить закладку">×</button>' +
              '</div>' +
              '<div class="bm-card-meta">' + kindLabel + (b.part ? ' · ' + escapeHtml(b.part) : '') + ' · ' + formatDate(b.ts) + '</div>' +
              (b.excerpt ? '<p class="bm-card-excerpt" style="font-size:15px;margin-bottom:6px;">«' + escapeHtml(b.excerpt) + '»</p>' : '') +
              '<textarea class="bm-note-input" rows="1" data-note-key="' + escapeHtml(b.key) + '" placeholder="Добавить личную заметку к этой закладке…">' + escapeHtml(b.note || '') + '</textarea>' +
            '</article>'
          );
        }).join('');
      }
    }

    var progEl = document.getElementById('bm-progress-list');
    if (progEl) {
      var html = '';
      TOC.forEach(function (grp) {
        if (!grp.reading) return;
        var doneInGrp = grp.items.filter(function (it) { return isRead(it.id); }).length;
        html +=
          '<div style="margin-bottom:14px;padding:12px 14px;background:var(--bg-elevated);border:1px solid var(--rule);border-radius:4px;font-family:var(--font-ui);font-size:13.5px;">' +
            '<div style="display:flex;justify-content:space-between;margin-bottom:6px;">' +
              '<strong>' + escapeHtml(grp.title) + '</strong>' +
              '<span style="color:var(--ink-faint);font-variant-numeric:tabular-nums;">' + doneInGrp + ' из ' + grp.items.length + '</span>' +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
              grp.items.map(function (it) {
                var done = isRead(it.id);
                return '<a href="' + escapeHtml(it.href) + '" class="entity-tag" style="' + (done ? 'background:var(--ok-soft);border-color:var(--ok);color:var(--ok);' : '') + '">' +
                  (done ? '✓ ' : '') + escapeHtml(it.shortTitle || it.title) +
                '</a>';
              }).join('') +
            '</div>' +
          '</div>';
      });
      progEl.innerHTML = html;
    }
  }

  function initBookmarksPage() {
    if (pageType !== 'bookmarks') return;
    document.querySelectorAll('[data-bm-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        bmFilter = btn.getAttribute('data-bm-filter');
        document.querySelectorAll('[data-bm-filter]').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        renderBookmarksPage();
      });
    });

    var exportBtn = document.getElementById('bm-export-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', function () {
        if (!bookmarks.length) {
          showToast('Нет закладок для экспорта');
          return;
        }
        var lines = ['Джонатан Свифт — «Путешествия Гулливера»', 'Дневник закладок и заметок', '====================================', ''];
        bookmarks.forEach(function (b, idx) {
          lines.push((idx + 1) + '. ' + b.pageTitle + (b.part ? ' (' + b.part + ')' : ''));
          if (b.excerpt) lines.push('   «' + b.excerpt + '»');
          if (b.note) lines.push('   Заметка: ' + b.note);
          lines.push('');
        });
        var blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'gulliver-zakladki.txt';
        a.click();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        showToast('Файл с закладками сохранён');
      });
    }

    var resetBtn = document.getElementById('bm-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (!confirmResetPending) {
          confirmResetPending = true;
          resetBtn.textContent = 'Нажмите ещё раз для сброса';
          resetBtn.style.borderColor = 'var(--rubric)';
          resetBtn.style.color = 'var(--rubric)';
          setTimeout(function () {
            confirmResetPending = false;
            resetBtn.textContent = 'Очистить прогресс и закладки';
            resetBtn.style.borderColor = '';
            resetBtn.style.color = '';
          }, 4000);
          return;
        }
        confirmResetPending = false;
        readList = [];
        bookmarks = [];
        lastRead = null;
        safeRemove(STORAGE_READ);
        safeRemove(STORAGE_BM);
        safeRemove(STORAGE_LAST);
        resetBtn.textContent = 'Очистить прогресс и закладки';
        resetBtn.style.borderColor = '';
        resetBtn.style.color = '';
        showToast('Прогресс и закладки очищены');
        syncAllUI();
      });
    }

    renderBookmarksPage();
  }

  /* ------------------------------------------------------------------------
     Global Event Listeners
     ------------------------------------------------------------------------ */
  document.addEventListener('click', function (ev) {
    var t = ev.target;

    var themeBtn = t.closest('[data-set-theme]');
    if (themeBtn) {
      prefs.theme = themeBtn.getAttribute('data-set-theme');
      applyPrefs(true);
      return;
    }

    var fontBtn = t.closest('[data-set-font]');
    if (fontBtn) {
      prefs.font = fontBtn.getAttribute('data-set-font');
      applyPrefs(true);
      return;
    }

    var widthBtn = t.closest('[data-set-width]');
    if (widthBtn) {
      prefs.width = widthBtn.getAttribute('data-set-width');
      applyPrefs(true);
      return;
    }

    var lhBtn = t.closest('[data-set-lh]');
    if (lhBtn) {
      prefs.lh = Number(lhBtn.getAttribute('data-set-lh'));
      applyPrefs(true);
      return;
    }

    if (t.closest('[data-open-settings]')) { openOverlay('settings'); return; }
    if (t.closest('[data-open-toc]')) { openOverlay('toc'); return; }
    if (t.closest('[data-open-bm]')) { openOverlay('bm'); return; }
    if (t.closest('[data-open-search]')) { openOverlay('search'); return; }
    if (t.closest('[data-close-all]') || t === backdrop) { closeAllOverlays(); return; }
    if (t.closest('[data-toggle-ch-bm]')) { toggleChapterBookmark(); return; }

    var rmBtn = t.closest('[data-rm-bm]');
    if (rmBtn) {
      removeBookmark(rmBtn.getAttribute('data-rm-bm'));
      return;
    }

    var chip = t.closest('[data-search-suggest]');
    if (chip) {
      var inp = document.getElementById('global-search-input');
      if (inp) {
        inp.value = chip.getAttribute('data-search-suggest');
        renderSearchResults(inp.value);
        inp.focus();
      }
      return;
    }

    // Close popover / footnote if clicked outside
    if (!settingsPop.hidden && !t.closest('#settings-popover') && !t.closest('[data-open-settings]')) {
      settingsPop.hidden = true;
      document.querySelectorAll('[data-open-settings]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    }
    if (!fnPopup.hidden && !t.closest('.fn-popup') && !t.closest('.fn-ref')) {
      closeFnPopup();
    }
  });

  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (t.id === 'pref-size-range') {
      prefs.size = Number(t.value);
      applyPrefs(true);
    } else if (t.id === 'global-search-input') {
      renderSearchResults(t.value);
    } else if (t.hasAttribute('data-note-key')) {
      updateBookmarkNote(t.getAttribute('data-note-key'), t.value);
    }
  });

  document.getElementById('pref-size-dec').addEventListener('click', function () {
    prefs.size = Math.max(15, prefs.size - 1);
    applyPrefs(true);
  });
  document.getElementById('pref-size-inc').addEventListener('click', function () {
    prefs.size = Math.min(24, prefs.size + 1);
    applyPrefs(true);
  });
  document.getElementById('pref-indent-check').addEventListener('change', function (ev) {
    prefs.indent = ev.target.checked ? 'book' : 'modern';
    applyPrefs(true);
  });
  document.getElementById('pref-reset').addEventListener('click', function () {
    prefs = Object.assign({}, DEFAULT_PREFS);
    applyPrefs(true);
    showToast('Настройки чтения сброшены');
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') {
      closeAllOverlays();
      return;
    }
    var tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : '';
    var typing = tag === 'input' || tag === 'textarea' || tag === 'select' || (ev.target && ev.target.isContentEditable);
    if (typing) return;

    if (ev.key === '/' && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
      ev.preventDefault();
      openOverlay('search');
      return;
    }

    if (pageType === 'chapter' && !ev.ctrlKey && !ev.metaKey && !ev.altKey && searchModal.hidden && tocDrawer.hidden && bmDrawer.hidden) {
      if (ev.key === 'ArrowLeft' && prevHref) {
        window.location.href = prevHref;
      } else if (ev.key === 'ArrowRight' && nextHref) {
        window.location.href = nextHref;
      }
    }
  });

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  applyPrefs(false);
  initProseTools();
  initLightbox();
  initScrollTracking();
  initGlossaryPage();
  initAtlasPage();
  initBookmarksPage();
  syncAllUI();
})();
