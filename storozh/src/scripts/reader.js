/* ==========================================================================
   Читательское приложение для издания «Сторож»
   ========================================================================== */
(function () {
  'use strict';

  var PREFS_KEY = 'storozh:prefs';
  var READ_KEY = 'storozh:read';
  var LAST_KEY = 'storozh:last';
  var BM_KEY = 'storozh:bookmarks';

  var MIN_SIZE = 15;
  var MAX_SIZE = 24;

  var memStore = Object.create(null);
  var storage = {
    get: function (key) {
      try {
        var val = window.localStorage.getItem(key);
        return val === null ? null : val;
      } catch (_e) {
        return Object.prototype.hasOwnProperty.call(memStore, key) ? memStore[key] : null;
      }
    },
    set: function (key, val) {
      memStore[key] = String(val);
      try {
        window.localStorage.setItem(key, String(val));
      } catch (_e) {
        /* работа без постоянного хранилища */
      }
    }
  };

  function readJSON(key, fallback) {
    try {
      var raw = storage.get(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch (_e) {
      return fallback;
    }
  }

  function defaultSize() {
    return window.innerWidth <= 640 ? 17 : 19;
  }

  function defaultPrefs() {
    return {
      theme: 'paper',
      size: null,
      font: 'serif',
      leading: 'normal',
      width: 'normal'
    };
  }

  function getPrefs() {
    var saved = readJSON(PREFS_KEY, {});
    var base = defaultPrefs();
    return {
      theme: saved.theme === 'sepia' || saved.theme === 'night' ? saved.theme : base.theme,
      size: typeof saved.size === 'number' && saved.size >= MIN_SIZE && saved.size <= MAX_SIZE ? saved.size : null,
      font: saved.font === 'sans' ? 'sans' : base.font,
      leading: saved.leading === 'compact' || saved.leading === 'airy' ? saved.leading : base.leading,
      width: saved.width === 'narrow' || saved.width === 'wide' ? saved.width : base.width
    };
  }

  function savePrefs(prefs) {
    storage.set(PREFS_KEY, JSON.stringify(prefs));
  }

  function applyPrefs(prefs) {
    var root = document.documentElement;
    root.setAttribute('data-theme', prefs.theme);
    root.setAttribute('data-font', prefs.font);
    root.setAttribute('data-leading', prefs.leading);
    root.setAttribute('data-width', prefs.width);
    if (prefs.size === null) {
      root.style.removeProperty('--read-size');
    } else {
      root.style.setProperty('--read-size', prefs.size + 'px');
    }
  }

  function getReadSet() {
    var arr = readJSON(READ_KEY, []);
    var set = Object.create(null);
    if (Array.isArray(arr)) {
      for (var i = 0; i < arr.length; i++) {
        if (typeof arr[i] === 'string') set[arr[i]] = true;
      }
    }
    return set;
  }

  function saveReadSet(set) {
    storage.set(READ_KEY, JSON.stringify(Object.keys(set)));
  }

  function getBookmarks() {
    var obj = readJSON(BM_KEY, {});
    return obj && !Array.isArray(obj) ? obj : {};
  }

  function saveBookmarks(obj) {
    storage.set(BM_KEY, JSON.stringify(obj));
  }

  function getLast() {
    var obj = readJSON(LAST_KEY, null);
    return obj && typeof obj.id === 'string' ? obj : null;
  }

  function saveLast(obj) {
    storage.set(LAST_KEY, JSON.stringify(obj));
  }

  function normalize(str) {
    return String(str || '').toLowerCase().replace(/ё/g, 'е');
  }

  function escapeHTML(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getData() {
    return window.STOROZH_DATA || { catalog: [], glossary: {}, roomPoints: [] };
  }

  function findPage(id) {
    var list = getData().catalog;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  var cleanupFns = [];
  var toastTimer = null;
  var scrollSaveTimer = null;
  var shortPageTimer = null;
  var activeTermBtn = null;
  var drawerTab = 'toc';

  function on(el, ev, fn, opts) {
    if (!el) return;
    el.addEventListener(ev, fn, opts);
    cleanupFns.push(function () {
      el.removeEventListener(ev, fn, opts);
    });
  }

  function showToast(msg) {
    var el = document.getElementById('reader-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.classList.remove('is-visible');
    }, 2200);
  }

  function destroy() {
    for (var i = 0; i < cleanupFns.length; i++) {
      try { cleanupFns[i](); } catch (_e) {}
    }
    cleanupFns = [];
    window.clearTimeout(scrollSaveTimer);
    window.clearTimeout(shortPageTimer);
    activeTermBtn = null;
    document.body.classList.remove('drawer-open');
  }

  function init() {
    destroy();

    var pageId = document.body.getAttribute('data-page') || 'index';
    var pageInfo = findPage(pageId);
    var isReading = !!(pageInfo && pageInfo.isReading);
    var data = getData();

    /* 1. Настройки внешнего вида */
    var prefs = getPrefs();
    applyPrefs(prefs);

    var settingsBtn = document.getElementById('btn-settings');
    var settingsPop = document.getElementById('settings-popover');
    var sizeLabel = document.getElementById('setting-size-val');
    var sizeDecBtn = settingsPop ? settingsPop.querySelector('[data-size-delta="-1"]') : null;
    var sizeIncBtn = settingsPop ? settingsPop.querySelector('[data-size-delta="1"]') : null;

    function syncSettingsUI() {
      if (!settingsPop) return;
      var effectiveSize = prefs.size === null ? defaultSize() : prefs.size;
      if (sizeLabel) sizeLabel.textContent = effectiveSize + ' пт';
      if (sizeDecBtn) sizeDecBtn.disabled = effectiveSize <= MIN_SIZE;
      if (sizeIncBtn) sizeIncBtn.disabled = effectiveSize >= MAX_SIZE;

      var themeBtns = settingsPop.querySelectorAll('[data-theme-opt]');
      for (var i = 0; i < themeBtns.length; i++) {
        themeBtns[i].setAttribute('aria-pressed', String(themeBtns[i].getAttribute('data-theme-opt') === prefs.theme));
      }
      var fontBtns = settingsPop.querySelectorAll('[data-font-opt]');
      for (var j = 0; j < fontBtns.length; j++) {
        fontBtns[j].setAttribute('aria-pressed', String(fontBtns[j].getAttribute('data-font-opt') === prefs.font));
      }
      var leadBtns = settingsPop.querySelectorAll('[data-leading-opt]');
      for (var k = 0; k < leadBtns.length; k++) {
        leadBtns[k].setAttribute('aria-pressed', String(leadBtns[k].getAttribute('data-leading-opt') === prefs.leading));
      }
      var widthBtns = settingsPop.querySelectorAll('[data-width-opt]');
      for (var m = 0; m < widthBtns.length; m++) {
        widthBtns[m].setAttribute('aria-pressed', String(widthBtns[m].getAttribute('data-width-opt') === prefs.width));
      }
    }

    function setSettingsOpen(open) {
      if (!settingsPop || !settingsBtn) return;
      settingsPop.classList.toggle('is-open', open);
      settingsPop.setAttribute('aria-hidden', String(!open));
      settingsBtn.setAttribute('aria-expanded', String(open));
      if (open) closeTermPopover();
    }

    syncSettingsUI();

    on(settingsBtn, 'click', function (e) {
      e.stopPropagation();
      var open = !settingsPop.classList.contains('is-open');
      setSettingsOpen(open);
    });

    if (settingsPop) {
      on(settingsPop, 'click', function (e) {
        var btn = e.target.closest('button');
        if (!btn) return;
        if (btn.hasAttribute('data-theme-opt')) {
          prefs.theme = btn.getAttribute('data-theme-opt');
        } else if (btn.hasAttribute('data-font-opt')) {
          prefs.font = btn.getAttribute('data-font-opt');
        } else if (btn.hasAttribute('data-leading-opt')) {
          prefs.leading = btn.getAttribute('data-leading-opt');
        } else if (btn.hasAttribute('data-width-opt')) {
          prefs.width = btn.getAttribute('data-width-opt');
        } else if (btn.hasAttribute('data-size-delta')) {
          var cur = prefs.size === null ? defaultSize() : prefs.size;
          var next = cur + parseInt(btn.getAttribute('data-size-delta'), 10);
          prefs.size = Math.max(MIN_SIZE, Math.min(MAX_SIZE, next));
        } else if (btn.hasAttribute('data-settings-reset')) {
          prefs = defaultPrefs();
          showToast('Настройки сброшены');
        } else {
          return;
        }
        applyPrefs(prefs);
        savePrefs(prefs);
        syncSettingsUI();
      });
    }

    /* 2. Выдвижное оглавление, закладки и поиск */
    var tocBtn = document.getElementById('btn-toc');
    var drawer = document.getElementById('toc-drawer');
    var backdrop = document.getElementById('drawer-backdrop');
    var drawerClose = document.getElementById('btn-drawer-close');
    var drawerBody = document.getElementById('drawer-body');
    var searchInput = document.getElementById('drawer-search-input');
    var searchClear = document.getElementById('drawer-search-clear');
    var searchBox = document.getElementById('drawer-search-box');
    var tabToc = document.getElementById('drawer-tab-toc');
    var tabBm = document.getElementById('drawer-tab-bm');

    function updateBmTabCount() {
      if (!tabBm) return;
      var count = Object.keys(getBookmarks()).length;
      tabBm.textContent = count > 0 ? 'Закладки (' + count + ')' : 'Закладки';
    }

    function renderDrawerTOC() {
      if (!drawerBody) return;
      var readSet = getReadSet();
      var bms = getBookmarks();
      var groups = [
        { key: 'act1', title: 'Акт первый · Ночь зимой' },
        { key: 'act2', title: 'Акт второй · Спустя секунды' },
        { key: 'act3', title: 'Акт третий · Две недели спустя' },
        { key: 'extra', title: 'Послесловие и справочник' }
      ];

      var html = '';
      for (var g = 0; g < groups.length; g++) {
        var grp = groups[g];
        var items = data.catalog.filter(function (p) { return p.group === grp.key; });
        if (!items.length) continue;
        html += '<section class="drawer-group">';
        html += '<h3 class="drawer-group-title">' + escapeHTML(grp.title) + '</h3>';
        html += '<ul class="drawer-list">';
        for (var i = 0; i < items.length; i++) {
          var p = items[i];
          var isCur = p.id === pageId;
          var isRead = !!readSet[p.id];
          var hasBm = !!bms[p.id];
          html += '<li><a class="drawer-link' + (isCur ? ' is-current' : '') + '" href="' + escapeHTML(p.file) + '"' + (isCur ? ' aria-current="page"' : '') + '>';
          html += '<span class="drawer-link-main">';
          html += '<span class="drawer-num">' + escapeHTML(p.numLabel || '—') + '</span>';
          html += '<span>' + escapeHTML(p.shortTitle || p.title) + '</span>';
          html += '</span>';
          html += '<span class="drawer-badges">';
          if (hasBm) {
            html += '<svg class="bm-mini" viewBox="0 0 16 16" fill="currentColor" aria-label="В закладках"><path d="M3 2a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v12.5a.5.5 0 0 1-.8.4L8 11.75 3.8 14.9a.5.5 0 0 1-.8-.4V2z"/></svg>';
          }
          if (isRead && p.isReading) {
            html += '<span class="read-dot" title="Прочитано" aria-label="Прочитано"></span>';
          }
          html += '</span>';
          html += '</a></li>';
        }
        html += '</ul></section>';
      }
      drawerBody.innerHTML = html;
    }

    function renderDrawerBookmarks() {
      if (!drawerBody) return;
      var bms = getBookmarks();
      var list = Object.keys(bms).map(function (k) { return bms[k]; }).sort(function (a, b) {
        return (b.ts || 0) - (a.ts || 0);
      });
      if (!list.length) {
        drawerBody.innerHTML = '<p class="drawer-empty">Закладок пока нет.<br>Нажмите на значок закладки в верхней панели на любой странице чтения, чтобы сохранить её.</p>';
        return;
      }
      var html = '<div>';
      for (var i = 0; i < list.length; i++) {
        var b = list[i];
        var pct = typeof b.ratio === 'number' && b.ratio > 0.03 ? ' · ' + Math.round(b.ratio * 100) + '%' : '';
        html += '<div class="bm-item">';
        html += '<a class="bm-item-link" href="' + escapeHTML(b.file) + '#bookmark" data-bm-open="' + escapeHTML(b.id) + '">';
        html += '<span class="bm-item-title">' + escapeHTML(b.title) + '</span>';
        html += '<span class="bm-item-meta">' + escapeHTML(b.meta || '') + pct + '</span>';
        html += '</a>';
        html += '<button type="button" class="bm-remove" data-bm-del="' + escapeHTML(b.id) + '" aria-label="Удалить закладку">×</button>';
        html += '</div>';
      }
      html += '</div>';
      drawerBody.innerHTML = html;
    }

    function makeSnippet(text, queryNorm) {
      var raw = String(text || '');
      var norm = normalize(raw);
      var idx = norm.indexOf(queryNorm);
      var start = idx === -1 ? 0 : Math.max(0, idx - 46);
      var end = Math.min(raw.length, start + 145);
      var slice = raw.slice(start, end).trim();
      var escaped = escapeHTML(slice);
      if (idx !== -1) {
        var relStart = idx - start;
        var before = escapeHTML(raw.slice(start, start + relStart));
        var match = escapeHTML(raw.slice(start + relStart, start + relStart + queryNorm.length));
        var after = escapeHTML(raw.slice(start + relStart + queryNorm.length, end));
        escaped = before + '<mark>' + match + '</mark>' + after;
      }
      return (start > 0 ? '…' : '') + escaped + (end < raw.length ? '…' : '');
    }

    function renderDrawerSearch(query) {
      if (!drawerBody) return;
      var q = normalize(query).trim();
      if (!q) {
        renderDrawerTOC();
        return;
      }
      var results = [];
      for (var i = 0; i < data.catalog.length; i++) {
        var p = data.catalog[i];
        var hayTitle = normalize(p.title + ' ' + (p.meta || ''));
        var hayKw = normalize(p.keywords || '');
        var hayBody = normalize((p.summary || '') + ' ' + (p.text || ''));
        var score = 0;
        if (hayTitle.indexOf(q) !== -1) score += 10;
        if (hayKw.indexOf(q) !== -1) score += 5;
        if (hayBody.indexOf(q) !== -1) score += 2;
        if (score > 0) {
          var src = hayBody.indexOf(q) !== -1 ? (p.text || p.summary) : (p.summary || p.text);
          results.push({ page: p, score: score, snippet: makeSnippet(src, q) });
        }
      }
      results.sort(function (a, b) { return b.score - a.score; });

      if (!results.length) {
        drawerBody.innerHTML = '<p class="drawer-empty">По запросу «' + escapeHTML(query.trim()) + '» ничего не найдено.</p>';
        return;
      }
      var html = '';
      for (var r = 0; r < results.length; r++) {
        var item = results[r];
        html += '<a class="search-result-item" href="' + escapeHTML(item.page.file) + '">';
        html += '<div class="search-result-meta">' + escapeHTML(item.page.meta || '') + '</div>';
        html += '<div class="search-result-title">' + escapeHTML(item.page.title) + '</div>';
        html += '<div class="search-result-snippet">' + item.snippet + '</div>';
        html += '</a>';
      }
      drawerBody.innerHTML = html;
    }

    function renderDrawer() {
      updateBmTabCount();
      if (drawerTab === 'bm') {
        if (searchBox) searchBox.style.display = 'none';
        renderDrawerBookmarks();
      } else {
        if (searchBox) searchBox.style.display = '';
        var val = searchInput ? searchInput.value : '';
        if (val.trim()) renderDrawerSearch(val);
        else renderDrawerTOC();
      }
    }

    function setDrawerTab(tab) {
      drawerTab = tab;
      if (tabToc) tabToc.setAttribute('aria-selected', String(tab === 'toc'));
      if (tabBm) tabBm.setAttribute('aria-selected', String(tab === 'bm'));
      renderDrawer();
    }

    function setDrawerOpen(open) {
      if (!drawer || !backdrop) return;
      drawer.classList.toggle('is-open', open);
      backdrop.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      backdrop.setAttribute('aria-hidden', String(!open));
      document.body.classList.toggle('drawer-open', open);
      if (tocBtn) tocBtn.setAttribute('aria-expanded', String(open));
      if (open) {
        setSettingsOpen(false);
        closeTermPopover();
        renderDrawer();
      }
    }

    on(tocBtn, 'click', function () { setDrawerOpen(true); });
    on(drawerClose, 'click', function () { setDrawerOpen(false); });
    on(backdrop, 'click', function () { setDrawerOpen(false); });
    on(tabToc, 'click', function () { setDrawerTab('toc'); });
    on(tabBm, 'click', function () { setDrawerTab('bm'); });

    on(searchInput, 'input', function () {
      var val = searchInput.value;
      if (searchClear) searchClear.classList.toggle('is-visible', val.length > 0);
      renderDrawerSearch(val);
    });

    on(searchClear, 'click', function () {
      if (!searchInput) return;
      searchInput.value = '';
      searchClear.classList.remove('is-visible');
      renderDrawerTOC();
      searchInput.focus();
    });

    on(drawerBody, 'click', function (e) {
      var del = e.target.closest('[data-bm-del]');
      if (del) {
        var id = del.getAttribute('data-bm-del');
        var bms = getBookmarks();
        delete bms[id];
        saveBookmarks(bms);
        renderDrawer();
        syncBookmarkBtn();
        syncCoverUI();
        showToast('Закладка удалена');
        return;
      }
      var bmLink = e.target.closest('[data-bm-open]');
      if (bmLink) {
        var targetId = bmLink.getAttribute('data-bm-open');
        if (targetId === pageId) {
          var bm = getBookmarks()[targetId];
          setDrawerOpen(false);
          if (bm && typeof bm.scrollY === 'number') {
            e.preventDefault();
            window.scrollTo({ top: bm.scrollY, behavior: 'smooth' });
          }
          return;
        }
      }
      if (e.target.closest('a')) {
        setDrawerOpen(false);
      }
    });

    /* 3. Кнопка закладки в шапке */
    var bmBtn = document.getElementById('btn-bookmark');

    function getScrollRatio() {
      var doc = document.documentElement;
      var max = Math.max(0, doc.scrollHeight - window.innerHeight);
      return max <= 0 ? 0 : Math.min(1, Math.max(0, window.scrollY / max));
    }

    function syncBookmarkBtn() {
      if (!bmBtn || !pageInfo) return;
      var bms = getBookmarks();
      var active = !!bms[pageId];
      bmBtn.setAttribute('aria-pressed', String(active));
      bmBtn.setAttribute('aria-label', active ? 'Убрать закладку' : 'Поставить закладку');
      bmBtn.setAttribute('title', active ? 'Убрать закладку' : 'Поставить закладку');
    }

    function toggleBookmark() {
      if (!pageInfo || pageId === 'index') return;
      var bms = getBookmarks();
      if (bms[pageId]) {
        delete bms[pageId];
        saveBookmarks(bms);
        showToast('Закладка удалена');
      } else {
        bms[pageId] = {
          id: pageInfo.id,
          file: pageInfo.file,
          title: pageInfo.title,
          meta: pageInfo.meta || '',
          scrollY: Math.round(window.scrollY),
          ratio: getScrollRatio(),
          ts: Date.now()
        };
        saveBookmarks(bms);
        showToast('Закладка сохранена');
      }
      syncBookmarkBtn();
      updateBmTabCount();
      if (drawer && drawer.classList.contains('is-open')) renderDrawer();
    }

    syncBookmarkBtn();
    on(bmBtn, 'click', toggleBookmark);

    /* 4. Кнопка «Отметить прочитанным» */
    var doneBtn = document.getElementById('btn-mark-read');

    function syncDoneBtn() {
      if (!doneBtn || !isReading) return;
      var isRead = !!getReadSet()[pageId];
      doneBtn.setAttribute('aria-pressed', String(isRead));
      var lbl = doneBtn.querySelector('[data-done-label]');
      if (lbl) lbl.textContent = isRead ? 'Эпизод прочитан' : 'Отметить прочитанным';
    }

    function markRead(val, silent) {
      if (!isReading) return;
      var set = getReadSet();
      if (val) set[pageId] = true;
      else delete set[pageId];
      saveReadSet(set);
      syncDoneBtn();
      if (!silent) showToast(val ? 'Отмечено как прочитанное' : 'Отметка снята');
    }

    syncDoneBtn();
    on(doneBtn, 'click', function () {
      var cur = !!getReadSet()[pageId];
      markRead(!cur, false);
    });

    /* 5. Главная страница: продолжить чтение, прогресс, закладки, оглавление */
    function syncCoverUI() {
      if (pageId !== 'index') return;

      var readSet = getReadSet();
      var bms = getBookmarks();
      var readingPages = data.catalog.filter(function (p) { return p.isReading; });
      var readCount = 0;
      for (var i = 0; i < readingPages.length; i++) {
        if (readSet[readingPages[i].id]) readCount++;
      }

      var meterText = document.getElementById('meter-text');
      var meterBar = document.getElementById('meter-bar');
      if (meterText) meterText.textContent = 'Прочитано ' + readCount + ' из ' + readingPages.length;
      if (meterBar) meterBar.style.width = (readingPages.length ? Math.round((readCount / readingPages.length) * 100) : 0) + '%';

      /* Кнопка «Начать / Продолжить чтение» */
      var startBtn = document.getElementById('btn-start-reading');
      var resumeHint = document.getElementById('resume-hint');
      var last = getLast();
      if (startBtn && last && findPage(last.id)) {
        startBtn.setAttribute('href', last.file + '#resume');
        startBtn.textContent = 'Продолжить чтение';
        if (resumeHint) {
          var pct = typeof last.ratio === 'number' && last.ratio > 0.04 ? ' · ' + Math.round(last.ratio * 100) + '%' : '';
          resumeHint.textContent = 'Последнее место: ' + last.title + pct;
          resumeHint.classList.add('is-visible');
        }
      }

      /* Полоса закладок */
      var bmStrip = document.getElementById('bookmarks-strip');
      var bmChips = document.getElementById('bookmarks-chips');
      if (bmStrip && bmChips) {
        var bmList = Object.keys(bms).map(function (k) { return bms[k]; }).sort(function (a, b) {
          return (b.ts || 0) - (a.ts || 0);
        });
        if (bmList.length) {
          var chipsHTML = '';
          for (var b = 0; b < bmList.length; b++) {
            var item = bmList[b];
            chipsHTML += '<a class="bm-chip" href="' + escapeHTML(item.file) + '#bookmark">';
            chipsHTML += '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3 2a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v12.5a.5.5 0 0 1-.8.4L8 11.75 3.8 14.9a.5.5 0 0 1-.8-.4V2z"/></svg>';
            chipsHTML += '<span>' + escapeHTML(item.title) + '</span></a>';
          }
          bmChips.innerHTML = chipsHTML;
          bmStrip.classList.add('is-visible');
        } else {
          bmStrip.classList.remove('is-visible');
          bmChips.innerHTML = '';
        }
      }

      /* Пометки в оглавлении */
      var tocLinks = document.querySelectorAll('.toc-link[data-page-id]');
      for (var t = 0; t < tocLinks.length; t++) {
        var link = tocLinks[t];
        var tid = link.getAttribute('data-page-id');
        var isRead = !!readSet[tid];
        var hasBm = !!bms[tid];
        link.classList.toggle('is-read', isRead);
        var status = link.querySelector('.toc-status');
        if (status) {
          var s = '';
          if (hasBm) {
            s += '<svg class="bm-mini" viewBox="0 0 16 16" fill="currentColor" aria-label="В закладках"><path d="M3 2a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v12.5a.5.5 0 0 1-.8.4L8 11.75 3.8 14.9a.5.5 0 0 1-.8-.4V2z"/></svg>';
          }
          if (isRead) {
            s += '<span class="toc-read-pill">прочитано</span>';
          }
          status.innerHTML = s;
        }
      }
    }

    syncCoverUI();
    updateBmTabCount();

    /* 6. Прогресс прокрутки, кнопка «Наверх» и автосохранение места */
    var progressFill = document.getElementById('progress-fill');
    var topBtn = document.getElementById('back-to-top');

    function handleScroll() {
      var ratio = getScrollRatio();
      if (progressFill) {
        progressFill.style.width = (pageId === 'index' ? 0 : (ratio * 100).toFixed(2)) + '%';
      }
      if (topBtn) {
        topBtn.classList.toggle('is-visible', window.scrollY > 420);
      }
      if (isReading && pageInfo) {
        if (ratio >= 0.78 && !getReadSet()[pageId]) {
          markRead(true, true);
        }
        window.clearTimeout(scrollSaveTimer);
        scrollSaveTimer = window.setTimeout(function () {
          saveLast({
            id: pageInfo.id,
            file: pageInfo.file,
            title: pageInfo.title,
            meta: pageInfo.meta || '',
            ratio: getScrollRatio(),
            ts: Date.now()
          });
        }, 280);
      }
    }

    on(window, 'scroll', handleScroll, { passive: true });
    on(window, 'resize', function () {
      handleScroll();
      syncSettingsUI();
      closeTermPopover();
    }, { passive: true });

    on(topBtn, 'click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    if (isReading && pageInfo) {
      /* Восстановление позиции по #resume или #bookmark */
      var hash = window.__STOROZH_PENDING_HASH__ || window.location.hash;
      window.__STOROZH_PENDING_HASH__ = '';
      if (hash === '#resume') {
        var lastPos = getLast();
        if (lastPos && lastPos.id === pageId && typeof lastPos.ratio === 'number' && lastPos.ratio > 0.02) {
          var maxH = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          window.scrollTo({ top: Math.round(maxH * lastPos.ratio), behavior: 'auto' });
        }
      } else if (hash === '#bookmark') {
        var savedBm = getBookmarks()[pageId];
        if (savedBm && typeof savedBm.scrollY === 'number' && savedBm.scrollY > 0) {
          window.scrollTo({ top: savedBm.scrollY, behavior: 'auto' });
        }
      }
      /* Сразу фиксируем страницу как последнюю открытую */
      saveLast({
        id: pageInfo.id,
        file: pageInfo.file,
        title: pageInfo.title,
        meta: pageInfo.meta || '',
        ratio: getScrollRatio(),
        ts: Date.now()
      });
      /* Если страница полностью помещается на экране */
      shortPageTimer = window.setTimeout(function () {
        if (document.documentElement.scrollHeight <= window.innerHeight + 40 && !getReadSet()[pageId]) {
          markRead(true, true);
        }
      }, 4000);
    }

    handleScroll();

    /* 7. Всплывающие пояснения к терминам в тексте */
    var termPop = document.getElementById('term-popover');
    var termTitle = document.getElementById('term-popover-title');
    var termBody = document.getElementById('term-popover-body');
    var termLink = document.getElementById('term-popover-link');
    var termClose = document.getElementById('term-popover-close');

    function closeTermPopover() {
      if (!termPop) return;
      termPop.classList.remove('is-open');
      termPop.setAttribute('aria-hidden', 'true');
      if (activeTermBtn) {
        activeTermBtn.setAttribute('aria-expanded', 'false');
        activeTermBtn = null;
      }
    }

    function openTermPopover(btn) {
      if (!termPop) return;
      var key = btn.getAttribute('data-term');
      var entry = data.glossary && data.glossary[key];
      if (!entry) return;

      if (activeTermBtn === btn) {
        closeTermPopover();
        return;
      }
      closeTermPopover();
      setSettingsOpen(false);

      activeTermBtn = btn;
      btn.setAttribute('aria-expanded', 'true');
      if (termTitle) termTitle.textContent = entry.title;
      if (termBody) termBody.textContent = entry.body;
      if (termLink) {
        termLink.setAttribute('href', entry.href || 'personazhi.html');
      }

      termPop.classList.add('is-open');
      termPop.setAttribute('aria-hidden', 'false');

      var rect = btn.getBoundingClientRect();
      var popRect = termPop.getBoundingClientRect();
      var pad = 12;
      var left = rect.left + rect.width / 2 - popRect.width / 2;
      left = Math.max(pad, Math.min(window.innerWidth - popRect.width - pad, left));
      var top = rect.bottom + 8;
      if (top + popRect.height > window.innerHeight - pad) {
        top = rect.top - popRect.height - 8;
      }
      if (top < 66) top = 66;
      termPop.style.left = Math.round(left) + 'px';
      termPop.style.top = Math.round(top) + 'px';
    }

    on(document, 'click', function (e) {
      var termBtn = e.target.closest('.term[data-term]');
      if (termBtn) {
        e.stopPropagation();
        openTermPopover(termBtn);
        return;
      }
      if (termPop && termPop.classList.contains('is-open') && !termPop.contains(e.target)) {
        closeTermPopover();
      }
      if (settingsPop && settingsPop.classList.contains('is-open') && !settingsPop.contains(e.target) && e.target !== settingsBtn) {
        setSettingsOpen(false);
      }
    });

    on(termClose, 'click', closeTermPopover);
    on(termLink, 'click', closeTermPopover);

    /* 8. Фильтры на странице «Герои и вещи» */
    var filterBtns = document.querySelectorAll('.filter-pill[data-filter]');
    if (filterBtns.length) {
      var sections = document.querySelectorAll('.glossary-section[data-category]');
      for (var f = 0; f < filterBtns.length; f++) {
        on(filterBtns[f], 'click', function (e) {
          var clicked = e.currentTarget;
          var cat = clicked.getAttribute('data-filter');
          for (var a = 0; a < filterBtns.length; a++) {
            filterBtns[a].setAttribute('aria-pressed', String(filterBtns[a] === clicked));
          }
          for (var s = 0; s < sections.length; s++) {
            var show = cat === 'all' || sections[s].getAttribute('data-category') === cat;
            sections[s].classList.toggle('is-hidden', !show);
          }
        });
      }
    }

    /* 9. Интерактивный план комнаты (komnata.html) */
    var roomPins = document.querySelectorAll('.room-pin[data-point]');
    var roomIdxBtns = document.querySelectorAll('.room-index-btn[data-point]');
    if (roomPins.length && data.roomPoints && data.roomPoints.length) {
      var inspKicker = document.getElementById('room-inspector-kicker');
      var inspTitle = document.getElementById('room-inspector-title');
      var inspBody = document.getElementById('room-inspector-body');

      function selectPoint(num) {
        var pt = null;
        for (var i = 0; i < data.roomPoints.length; i++) {
          if (data.roomPoints[i].num === num) { pt = data.roomPoints[i]; break; }
        }
        if (!pt) return;
        for (var p = 0; p < roomPins.length; p++) {
          var active = parseInt(roomPins[p].getAttribute('data-point'), 10) === num;
          roomPins[p].classList.toggle('is-active', active);
          roomPins[p].setAttribute('aria-pressed', String(active));
        }
        for (var b = 0; b < roomIdxBtns.length; b++) {
          var bActive = parseInt(roomIdxBtns[b].getAttribute('data-point'), 10) === num;
          roomIdxBtns[b].setAttribute('aria-pressed', String(bActive));
        }
        if (inspKicker) inspKicker.textContent = pt.kicker;
        if (inspTitle) inspTitle.textContent = pt.title;
        if (inspBody) inspBody.textContent = pt.body;
      }

      for (var rp = 0; rp < roomPins.length; rp++) {
        on(roomPins[rp], 'click', function (e) {
          selectPoint(parseInt(e.currentTarget.getAttribute('data-point'), 10));
        });
        on(roomPins[rp], 'keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectPoint(parseInt(e.currentTarget.getAttribute('data-point'), 10));
          }
        });
      }
      for (var rb = 0; rb < roomIdxBtns.length; rb++) {
        on(roomIdxBtns[rb], 'click', function (e) {
          selectPoint(parseInt(e.currentTarget.getAttribute('data-point'), 10));
        });
      }
      selectPoint(1);
    }

    /* 10. Клавиатурная навигация */
    on(document, 'keydown', function (e) {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setSettingsOpen(false);
        closeTermPopover();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || (e.target && e.target.isContentEditable)) return;

      if (e.key === 'ArrowLeft') {
        var prev = document.querySelector('a[data-nav="prev"]');
        if (prev) prev.click();
      } else if (e.key === 'ArrowRight') {
        var next = document.querySelector('a[data-nav="next"]');
        if (next) next.click();
      } else if ((e.key === 'b' || e.key === 'B' || e.key === 'и' || e.key === 'И') && pageId !== 'index') {
        toggleBookmark();
      }
    });
  }

  window.StorozhReader = {
    init: init,
    destroy: destroy,
    showToast: showToast
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else if (!window.__STOROZH_MANUAL_INIT__) {
    init();
  }
})();
