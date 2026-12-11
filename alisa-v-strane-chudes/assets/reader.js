(function () {
  'use strict';

  var KEYS = {
    prefs: 'alice_book_prefs_v1',
    read: 'alice_book_read_v1',
    bookmarks: 'alice_book_bookmarks_v1',
    last: 'alice_book_last_v1'
  };

  var DEFAULT_PREFS = {
    theme: 'paper',
    font: 'serif',
    size: 19,
    leading: 1.74,
    measure: 64,
    indent: 'airy'
  };

  var CHAPTER_ORDER = [
    { id: 'glava-01', href: 'glava-01.html', num: 'I', label: 'Глава I. Вниз по кроличьей норе' },
    { id: 'glava-02', href: 'glava-02.html', num: 'II', label: 'Глава II. Море слёз' },
    { id: 'glava-03', href: 'glava-03.html', num: 'III', label: 'Глава III. Бег по кругу и длинная история' },
    { id: 'glava-04', href: 'glava-04.html', num: 'IV', label: 'Глава IV. Билль вылетает в трубу' },
    { id: 'glava-05', href: 'glava-05.html', num: 'V', label: 'Глава V. Совет Синей Гусеницы' },
    { id: 'glava-06', href: 'glava-06.html', num: 'VI', label: 'Глава VI. Поросёнок и перец' },
    { id: 'glava-07', href: 'glava-07.html', num: 'VII', label: 'Глава VII. Безумное чаепитие' },
    { id: 'glava-08', href: 'glava-08.html', num: 'VIII', label: 'Глава VIII. Королевский крокет' },
    { id: 'glava-09', href: 'glava-09.html', num: 'IX', label: 'Глава IX. Рассказ Черепахи Квази' },
    { id: 'glava-10', href: 'glava-10.html', num: 'X', label: 'Глава X. Морская кадриль' },
    { id: 'glava-11', href: 'glava-11.html', num: 'XI', label: 'Глава XI. Кто украл крендели?' },
    { id: 'glava-12', href: 'glava-12.html', num: 'XII', label: 'Глава XII. Свидетельствует Алиса' },
    { id: 'posleslovie', href: 'posleslovie.html', num: '·', label: 'Послесловие. Золотой полдень' }
  ];

  var THEMES = ['paper', 'sepia', 'night'];
  var THEME_NAMES = { paper: 'Бумага', sepia: 'Сепия', night: 'Ночь' };

  var multiPageSupported = true;
  var virtualPageId = null;
  var toastTimer = null;
  var scrollSaveTimer = null;

  /* Safe storage helpers (also work under restrictive privacy sandboxes) */
  var memoryStore = {};

  function readJSON(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return Object.prototype.hasOwnProperty.call(memoryStore, key) ? memoryStore[key] : fallback;
    }
  }

  function writeJSON(key, value) {
    memoryStore[key] = value;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* Ignore storage quota / sandbox restrictions */
    }
  }

  function getPrefs() {
    var saved = readJSON(KEYS.prefs, {});
    return {
      theme: THEMES.indexOf(saved.theme) !== -1 ? saved.theme : DEFAULT_PREFS.theme,
      font: ['serif', 'classic', 'sans'].indexOf(saved.font) !== -1 ? saved.font : DEFAULT_PREFS.font,
      size: typeof saved.size === 'number' ? clamp(saved.size, 15, 25) : DEFAULT_PREFS.size,
      leading: [1.56, 1.74, 1.94].indexOf(Number(saved.leading)) !== -1 ? Number(saved.leading) : DEFAULT_PREFS.leading,
      measure: [56, 64, 74].indexOf(Number(saved.measure)) !== -1 ? Number(saved.measure) : DEFAULT_PREFS.measure,
      indent: saved.indent === 'book' ? 'book' : 'airy'
    };
  }

  function getReadMap() {
    var data = readJSON(KEYS.read, {});
    return data && typeof data === 'object' ? data : {};
  }

  function getBookmarks() {
    var list = readJSON(KEYS.bookmarks, []);
    return Array.isArray(list) ? list : [];
  }

  function getLastRead() {
    return readJSON(KEYS.last, null);
  }

  function clamp(num, min, max) {
    return Math.min(max, Math.max(min, num));
  }

  function getCurrentPageId() {
    return virtualPageId || document.body.getAttribute('data-page') || 'index';
  }

  function isReadingPage() {
    return document.body.getAttribute('data-kind') === 'reading';
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(message) {
    var el = document.getElementById('reader-toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-visible');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.classList.remove('is-visible');
    }, 2200);
  }

  /* Preferences application */
  function applyPrefs(prefs) {
    var root = document.documentElement;
    root.setAttribute('data-theme', prefs.theme);
    root.setAttribute('data-font', prefs.font);
    root.setAttribute('data-indent', prefs.indent);
    root.style.setProperty('--font-size', prefs.size + 'px');
    root.style.setProperty('--line-height', String(prefs.leading));
    root.style.setProperty('--measure', prefs.measure + 'ch');
    writeJSON(KEYS.prefs, prefs);
    syncSettingsUI(prefs);
  }

  function syncSettingsUI(prefs) {
    var popover = document.getElementById('settings-popover');
    if (!popover) return;

    popover.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      var active = btn.getAttribute('data-set-theme') === prefs.theme;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    popover.querySelectorAll('[data-set-font]').forEach(function (btn) {
      var active = btn.getAttribute('data-set-font') === prefs.font;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    popover.querySelectorAll('[data-set-leading]').forEach(function (btn) {
      var active = Number(btn.getAttribute('data-set-leading')) === prefs.leading;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    popover.querySelectorAll('[data-set-measure]').forEach(function (btn) {
      var active = Number(btn.getAttribute('data-set-measure')) === prefs.measure;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    popover.querySelectorAll('[data-set-indent]').forEach(function (btn) {
      var active = btn.getAttribute('data-set-indent') === prefs.indent;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    var sizeVal = popover.querySelector('[data-size-value]');
    if (sizeVal) sizeVal.textContent = prefs.size + ' пт';

    var fill = popover.querySelector('[data-size-fill]');
    if (fill) {
      var pct = ((prefs.size - 15) / (25 - 15)) * 100;
      fill.style.width = pct + '%';
    }

    var dec = popover.querySelector('[data-size-step="-1"]');
    var inc = popover.querySelector('[data-size-step="1"]');
    if (dec) dec.disabled = prefs.size <= 15;
    if (inc) inc.disabled = prefs.size >= 25;
  }

  /* Scroll progress & read tracking */
  function getScrollRatio() {
    var doc = document.documentElement;
    var scrollTop = window.pageYOffset || doc.scrollTop || 0;
    var maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
    if (maxScroll <= 10) return 1;
    return clamp(scrollTop / maxScroll, 0, 1);
  }

  function updateProgress() {
    var fill = document.getElementById('progress-fill');
    var ratio = getScrollRatio();
    if (fill) {
      fill.style.width = isReadingPage() ? (ratio * 100).toFixed(2) + '%' : '0%';
    }

    if (!isReadingPage()) return;

    var pageId = getCurrentPageId();
    if (ratio >= 0.78) {
      var readMap = getReadMap();
      if (!readMap[pageId]) {
        readMap[pageId] = Date.now();
        writeJSON(KEYS.read, readMap);
        syncReadToggle();
        renderDrawerContents();
      }
    }

    if (scrollSaveTimer) window.clearTimeout(scrollSaveTimer);
    scrollSaveTimer = window.setTimeout(function () {
      var anchor = findFocalParagraph();
      writeJSON(KEYS.last, {
        id: pageId,
        href: pageId + '.html',
        title: document.body.getAttribute('data-short-title') || document.title,
        ratio: Math.round(ratio * 100),
        anchor: anchor ? anchor.id : '',
        updated: Date.now()
      });
    }, 240);
  }

  function syncReadToggle() {
    var btn = document.getElementById('read-toggle-btn');
    if (!btn) return;
    var pageId = getCurrentPageId();
    var isRead = Boolean(getReadMap()[pageId]);
    btn.classList.toggle('is-read', isRead);
    btn.setAttribute('aria-pressed', String(isRead));
    btn.textContent = isRead ? '✓ Страница отмечена прочитанной' : 'Отметить страницу прочитанной';
  }

  function toggleCurrentRead() {
    var pageId = getCurrentPageId();
    var readMap = getReadMap();
    if (readMap[pageId]) {
      delete readMap[pageId];
      showToast('Отметка о прочтении снята');
    } else {
      readMap[pageId] = Date.now();
      showToast('Глава отмечена прочитанной');
    }
    writeJSON(KEYS.read, readMap);
    syncReadToggle();
    renderDrawerContents();
  }

  /* Bookmarks */
  function findFocalParagraph() {
    var paragraphs = document.querySelectorAll('.prose p[id]');
    if (!paragraphs.length) return null;
    var targetY = 128;
    var best = paragraphs[0];
    var bestDist = Infinity;
    for (var i = 0; i < paragraphs.length; i++) {
      var rect = paragraphs[i].getBoundingClientRect();
      if (rect.bottom < 70) continue;
      var dist = Math.abs(rect.top - targetY);
      if (dist < bestDist) {
        bestDist = dist;
        best = paragraphs[i];
      }
    }
    return best;
  }

  function extractSnippet(el) {
    var clone = el.cloneNode(true);
    clone.querySelectorAll('.fn-ref').forEach(function (n) { n.remove(); });
    var text = (clone.textContent || '').replace(/\s+/g, ' ').trim();
    if (text.length > 132) {
      text = text.slice(0, 130).replace(/\s+\S*$/, '') + '…';
    }
    return text;
  }

  function syncBookmarkButton() {
    var list = getBookmarks();
    var badge = document.getElementById('bookmark-count');
    if (badge) badge.textContent = list.length ? String(list.length) : '';

    var tabCount = document.getElementById('drawer-bm-count');
    if (tabCount) tabCount.textContent = list.length ? ' (' + list.length + ')' : '';

    var btn = document.getElementById('bookmark-btn');
    if (!btn) return;
    if (!isReadingPage()) {
      btn.classList.toggle('is-active', false);
      btn.setAttribute('aria-label', 'Открыть закладки');
      return;
    }
    var pageId = getCurrentPageId();
    var hasOnPage = list.some(function (b) { return b.pageId === pageId; });
    btn.classList.toggle('is-active', hasOnPage);
    btn.setAttribute('aria-label', hasOnPage ? 'Убрать закладку в этой главе' : 'Поставить закладку здесь');
  }

  function handleBookmarkAction() {
    if (!isReadingPage()) {
      openDrawer('bookmarks');
      return;
    }
    var pageId = getCurrentPageId();
    var title = document.body.getAttribute('data-short-title') || document.title;
    var para = findFocalParagraph();
    var anchorId = para ? para.id : '';
    var list = getBookmarks();

    var exactIndex = -1;
    var samePageIndex = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].pageId === pageId) {
        samePageIndex = i;
        if (list[i].anchorId === anchorId) exactIndex = i;
      }
    }

    if (exactIndex !== -1) {
      list.splice(exactIndex, 1);
      writeJSON(KEYS.bookmarks, list);
      syncBookmarkButton();
      renderBookmarksList();
      renderDrawerContents();
      showToast('Закладка удалена');
      return;
    }

    var entry = {
      id: pageId + ':' + (anchorId || 'top'),
      pageId: pageId,
      href: pageId + '.html' + (anchorId ? '#' + anchorId : ''),
      anchorId: anchorId,
      title: title,
      quote: para ? extractSnippet(para) : title,
      created: Date.now()
    };

    if (samePageIndex !== -1) {
      list.splice(samePageIndex, 1, entry);
      showToast('Закладка перенесена на этот абзац');
    } else {
      list.unshift(entry);
      showToast('Закладка сохранена');
    }

    if (para) pulseElement(para);
    writeJSON(KEYS.bookmarks, list);
    syncBookmarkButton();
    renderBookmarksList();
    renderDrawerContents();
  }

  function removeBookmark(id) {
    var next = getBookmarks().filter(function (b) { return b.id !== id; });
    writeJSON(KEYS.bookmarks, next);
    syncBookmarkButton();
    renderBookmarksList();
    renderDrawerContents();
    hydrateCoverState();
    showToast('Закладка удалена');
  }

  function pulseElement(el) {
    if (!el) return;
    el.classList.remove('is-highlighted');
    void el.offsetWidth;
    el.classList.add('is-highlighted');
    window.setTimeout(function () {
      el.classList.remove('is-highlighted');
    }, 2400);
  }

  function scrollToHash(hash) {
    if (!hash) return;
    var id = hash.replace(/^#/, '');
    if (!id) return;
    var target = document.getElementById(id);
    if (!target) return;
    window.requestAnimationFrame(function () {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      pulseElement(target);
    });
  }

  /* Drawer rendering & controls */
  function renderDrawerContents() {
    var drawer = document.getElementById('book-drawer');
    if (!drawer) return;
    var current = getCurrentPageId();
    var readMap = getReadMap();
    var bookmarks = getBookmarks();
    var bmPages = {};
    bookmarks.forEach(function (b) { bmPages[b.pageId] = true; });

    drawer.querySelectorAll('.drawer-link[data-nav-id]').forEach(function (link) {
      var id = link.getAttribute('data-nav-id');
      link.classList.toggle('is-current', id === current);
      if (id === current) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
      var status = link.querySelector('.drawer-status');
      if (status) {
        var marks = [];
        if (bmPages[id]) marks.push('⚑');
        if (readMap[id]) marks.push('✓');
        status.textContent = marks.join(' ');
      }
    });

    var readCount = CHAPTER_ORDER.filter(function (c) { return Boolean(readMap[c.id]); }).length;
    var note = document.getElementById('drawer-progress-text');
    var bar = document.getElementById('drawer-progress-fill');
    if (note) note.textContent = 'Прочитано ' + readCount + ' из ' + CHAPTER_ORDER.length + ' разделов';
    if (bar) bar.style.width = Math.round((readCount / CHAPTER_ORDER.length) * 100) + '%';
  }

  function renderBookmarksList() {
    var box = document.getElementById('drawer-panel-bookmarks');
    if (!box) return;
    var list = getBookmarks();
    if (!list.length) {
      box.innerHTML =
        '<div class="bookmarks-empty">' +
        'Пока нет сохранённых закладок.<br>' +
        'Откройте любую главу и нажмите <strong>«Закладка»</strong> (или клавишу <kbd>B</kbd>), чтобы отметить нужный абзац.' +
        '</div>';
      return;
    }

    var html = '';
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      html +=
        '<article class="bookmark-card">' +
        '  <div class="bookmark-card-head">' +
        '    <a class="bookmark-card-link" href="' + escapeHTML(item.href) + '">' + escapeHTML(item.title) + '</a>' +
        '    <button type="button" class="bookmark-remove" data-remove-bm="' + escapeHTML(item.id) + '" aria-label="Удалить закладку">Убрать</button>' +
        '  </div>' +
        '  <p class="bookmark-quote">«' + escapeHTML(item.quote) + '»</p>' +
        '</article>';
    }
    box.innerHTML = html;
  }

  function switchDrawerTab(tab) {
    var tocTab = document.querySelector('[data-drawer-tab="toc"]');
    var bmTab = document.querySelector('[data-drawer-tab="bookmarks"]');
    var tocPanel = document.getElementById('drawer-panel-toc');
    var bmPanel = document.getElementById('drawer-panel-bookmarks');
    if (!tocTab || !bmTab || !tocPanel || !bmPanel) return;

    var showBm = tab === 'bookmarks';
    tocTab.classList.toggle('is-active', !showBm);
    tocTab.setAttribute('aria-selected', String(!showBm));
    bmTab.classList.toggle('is-active', showBm);
    bmTab.setAttribute('aria-selected', String(showBm));
    tocPanel.hidden = showBm;
    bmPanel.hidden = !showBm;
    if (showBm) renderBookmarksList();
  }

  function openDrawer(tab) {
    closeSettings();
    var drawer = document.getElementById('book-drawer');
    var backdrop = document.getElementById('drawer-backdrop');
    var trigger = document.getElementById('toc-btn');
    if (!drawer || !backdrop) return;
    renderDrawerContents();
    switchDrawerTab(tab || 'toc');
    drawer.hidden = false;
    backdrop.hidden = false;
    document.body.classList.add('drawer-open');
    if (trigger) trigger.setAttribute('aria-expanded', 'true');
    window.requestAnimationFrame(function () {
      drawer.classList.add('is-open');
      backdrop.classList.add('is-open');
    });
  }

  function closeDrawer() {
    var drawer = document.getElementById('book-drawer');
    var backdrop = document.getElementById('drawer-backdrop');
    var trigger = document.getElementById('toc-btn');
    if (!drawer || !backdrop || drawer.hidden) return;
    drawer.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    document.body.classList.remove('drawer-open');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
    window.setTimeout(function () {
      drawer.hidden = true;
      backdrop.hidden = true;
    }, 240);
  }

  function isDrawerOpen() {
    var drawer = document.getElementById('book-drawer');
    return Boolean(drawer && !drawer.hidden);
  }

  /* Settings popover */
  function openSettings() {
    closeDrawer();
    var pop = document.getElementById('settings-popover');
    var btn = document.getElementById('settings-btn');
    if (!pop || !btn) return;
    pop.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
  }

  function closeSettings() {
    var pop = document.getElementById('settings-popover');
    var btn = document.getElementById('settings-btn');
    if (!pop || !btn || pop.hidden) return;
    pop.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
  }

  function toggleSettings() {
    var pop = document.getElementById('settings-popover');
    if (!pop) return;
    if (pop.hidden) openSettings();
    else closeSettings();
  }

  /* Inline expandable footnotes */
  function toggleFootnote(btn) {
    var noteId = btn.getAttribute('data-fn');
    if (!noteId) return;
    var parent = btn.closest('p, .verse, blockquote');
    if (!parent) return;

    var existing = parent.nextElementSibling;
    if (existing && existing.classList.contains('fn-inline')) {
      var prevId = existing.getAttribute('data-for-fn');
      parent.querySelectorAll('.fn-ref').forEach(function (r) {
        r.setAttribute('aria-expanded', 'false');
      });
      existing.remove();
      if (prevId === noteId) return;
    }

    var source = document.getElementById('fn-' + noteId);
    if (!source) return;

    var num = btn.textContent.trim();
    var box = document.createElement('aside');
    box.className = 'fn-inline';
    box.setAttribute('role', 'note');
    box.setAttribute('data-for-fn', noteId);
    box.innerHTML =
      '<div><span class="fn-inline-num">' + escapeHTML(num) + '.</span>' + source.innerHTML + '</div>' +
      '<button type="button" class="fn-inline-close" aria-label="Скрыть примечание">&times;</button>';

    box.querySelector('.fn-inline-close').addEventListener('click', function () {
      btn.setAttribute('aria-expanded', 'false');
      box.remove();
    });

    parent.insertAdjacentElement('afterend', box);
    btn.setAttribute('aria-expanded', 'true');
  }

  /* Cover page hydration (resume banner & chapter badges) */
  function hydrateCoverState() {
    if (getCurrentPageId() !== 'index') return;
    var readMap = getReadMap();
    var bookmarks = getBookmarks();
    var bmPages = {};
    bookmarks.forEach(function (b) { bmPages[b.pageId] = true; });

    var readCount = 0;
    document.querySelectorAll('.toc-link[data-chapter-id]').forEach(function (link) {
      var id = link.getAttribute('data-chapter-id');
      var meta = link.querySelector('.toc-dynamic');
      var isRead = Boolean(readMap[id]);
      if (isRead) readCount++;
      if (!meta) return;
      var parts = [];
      if (bmPages[id]) parts.push('<span class="toc-badge toc-badge--bm">⚑ закладка</span>');
      if (isRead) parts.push('<span class="toc-badge">✓ прочитано</span>');
      meta.innerHTML = parts.join('');
    });

    var counter = document.getElementById('toc-read-counter');
    if (counter) {
      counter.textContent = readCount > 0
        ? 'Прочитано ' + readCount + ' из ' + CHAPTER_ORDER.length
        : '12 глав и послесловие';
    }

    var banner = document.getElementById('resume-banner');
    var last = getLastRead();
    if (banner && last && last.href && last.title) {
      var targetHref = last.anchor ? last.href + '#' + last.anchor : last.href;
      var textEl = banner.querySelector('.resume-meta');
      var linkEl = banner.querySelector('.resume-cta');
      if (textEl) {
        var pctLabel = typeof last.ratio === 'number' && last.ratio > 2 ? ' (' + last.ratio + '%)' : '';
        textEl.innerHTML = 'Вы остановились на разделе <strong>«' + escapeHTML(last.title) + '»</strong>' + pctLabel;
      }
      if (linkEl) {
        linkEl.setAttribute('href', targetHref);
      }
      banner.hidden = false;
    } else if (banner) {
      banner.hidden = true;
    }
  }

  /* Characters & Places live filter */
  function initCastFilter() {
    var input = document.getElementById('cast-search');
    if (!input) return;
    var pills = document.querySelectorAll('[data-cast-filter]');
    var groups = document.querySelectorAll('.cast-group');
    var empty = document.getElementById('cast-empty');
    var activeGroup = 'all';

    function applyFilter() {
      var q = input.value.trim().toLowerCase();
      var totalVisible = 0;

      groups.forEach(function (group) {
        var gKey = group.getAttribute('data-group');
        var groupMatch = activeGroup === 'all' || activeGroup === gKey;
        var cards = group.querySelectorAll('.cast-card');
        var visibleInGroup = 0;

        cards.forEach(function (card) {
          var hay = (card.textContent || '').toLowerCase();
          var show = groupMatch && (!q || hay.indexOf(q) !== -1);
          card.hidden = !show;
          if (show) visibleInGroup++;
        });

        group.hidden = visibleInGroup === 0;
        totalVisible += visibleInGroup;
      });

      if (empty) empty.hidden = totalVisible > 0;
    }

    input.addEventListener('input', applyFilter);
    pills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        activeGroup = pill.getAttribute('data-cast-filter') || 'all';
        pills.forEach(function (p) {
          var on = p === pill;
          p.classList.toggle('is-active', on);
          p.setAttribute('aria-pressed', String(on));
        });
        applyFilter();
      });
    });
  }

  /* Re-initialize hooks tied to the active page main content */
  function hydrateCurrentView(hash) {
    syncReadToggle();
    syncBookmarkButton();
    renderDrawerContents();
    renderBookmarksList();
    hydrateCoverState();
    initCastFilter();
    updateProgress();
    if (hash) {
      scrollToHash(hash);
    }
  }

  /* Detect isolated single-document viewer contexts; keep native .html links everywhere else */
  function detectNavigationMode() {
    if (!window.__ALICE_PAGES__) {
      multiPageSupported = true;
      return;
    }
    var proto = window.location.protocol;
    if (proto === 'file:') {
      multiPageSupported = true;
      return;
    }
    if (proto === 'about:' || proto === 'blob:' || proto === 'data:') {
      multiPageSupported = false;
      return;
    }
    if (typeof window.fetch === 'function') {
      window.fetch('glava-01.html', { method: 'GET', cache: 'no-store' })
        .then(function (res) {
          if (!res.ok) {
            multiPageSupported = false;
            return null;
          }
          return res.text();
        })
        .then(function (text) {
          if (text !== null && text.indexOf('data-page="glava-01"') === -1) {
            multiPageSupported = false;
          }
        })
        .catch(function () {
          multiPageSupported = false;
        });
    }
  }

  function renderVirtualPage(file, hash, push) {
    var registry = window.__ALICE_PAGES__;
    var pageKey = file.replace(/\.html$/i, '') || 'index';
    if (!registry || !registry[pageKey]) return false;

    var entry = registry[pageKey];
    var main = document.getElementById('main-content');
    if (!main) return false;

    virtualPageId = entry.id;
    document.title = entry.docTitle;
    document.body.setAttribute('data-page', entry.id);
    document.body.setAttribute('data-kind', entry.kind);
    document.body.setAttribute('data-short-title', entry.shortTitle);

    var loc = document.getElementById('header-location');
    if (loc) loc.textContent = entry.headerLocation;

    main.innerHTML = entry.mainHTML;
    closeDrawer();
    closeSettings();

    if (push) {
      try {
        window.history.pushState({ pageKey: pageKey, hash: hash || '' }, '', '#' + pageKey + (hash ? '--' + hash.slice(1) : ''));
      } catch (e) {
        /* Ignore history restrictions inside sandboxed frames */
      }
    }

    if (hash) {
      hydrateCurrentView(hash);
    } else {
      window.scrollTo(0, 0);
      hydrateCurrentView('');
    }
    return true;
  }

  /* Global event delegation */
  function bindEvents() {
    document.addEventListener('click', function (ev) {
      var target = ev.target;
      if (!(target instanceof Element)) return;

      var fnBtn = target.closest('.fn-ref');
      if (fnBtn) {
        ev.preventDefault();
        toggleFootnote(fnBtn);
        return;
      }

      if (target.closest('#toc-btn')) {
        ev.preventDefault();
        if (isDrawerOpen()) closeDrawer();
        else openDrawer('toc');
        return;
      }

      if (target.closest('#drawer-close') || target.closest('#drawer-backdrop')) {
        ev.preventDefault();
        closeDrawer();
        return;
      }

      var tabBtn = target.closest('[data-drawer-tab]');
      if (tabBtn) {
        ev.preventDefault();
        switchDrawerTab(tabBtn.getAttribute('data-drawer-tab'));
        return;
      }

      if (target.closest('#bookmark-btn')) {
        ev.preventDefault();
        handleBookmarkAction();
        return;
      }

      var rmBtn = target.closest('[data-remove-bm]');
      if (rmBtn) {
        ev.preventDefault();
        removeBookmark(rmBtn.getAttribute('data-remove-bm'));
        return;
      }

      if (target.closest('#settings-btn')) {
        ev.preventDefault();
        toggleSettings();
        return;
      }

      if (target.closest('#read-toggle-btn')) {
        ev.preventDefault();
        toggleCurrentRead();
        return;
      }

      var themeBtn = target.closest('[data-set-theme]');
      if (themeBtn) {
        var p1 = getPrefs();
        p1.theme = themeBtn.getAttribute('data-set-theme');
        applyPrefs(p1);
        return;
      }

      var fontBtn = target.closest('[data-set-font]');
      if (fontBtn) {
        var p2 = getPrefs();
        p2.font = fontBtn.getAttribute('data-set-font');
        applyPrefs(p2);
        return;
      }

      var leadingBtn = target.closest('[data-set-leading]');
      if (leadingBtn) {
        var p3 = getPrefs();
        p3.leading = Number(leadingBtn.getAttribute('data-set-leading'));
        applyPrefs(p3);
        return;
      }

      var measureBtn = target.closest('[data-set-measure]');
      if (measureBtn) {
        var p4 = getPrefs();
        p4.measure = Number(measureBtn.getAttribute('data-set-measure'));
        applyPrefs(p4);
        return;
      }

      var indentBtn = target.closest('[data-set-indent]');
      if (indentBtn) {
        var p5 = getPrefs();
        p5.indent = indentBtn.getAttribute('data-set-indent');
        applyPrefs(p5);
        return;
      }

      var stepBtn = target.closest('[data-size-step]');
      if (stepBtn) {
        var p6 = getPrefs();
        p6.size = clamp(p6.size + Number(stepBtn.getAttribute('data-size-step')), 15, 25);
        applyPrefs(p6);
        return;
      }

      if (target.closest('#reset-settings')) {
        applyPrefs({
          theme: DEFAULT_PREFS.theme,
          font: DEFAULT_PREFS.font,
          size: DEFAULT_PREFS.size,
          leading: DEFAULT_PREFS.leading,
          measure: DEFAULT_PREFS.measure,
          indent: DEFAULT_PREFS.indent
        });
        showToast('Настройки чтения сброшены');
        return;
      }

      var popWrap = target.closest('.popover-wrap');
      if (!popWrap) closeSettings();

      /* Same-page hash click from bookmarks drawer */
      var link = target.closest('a[href]');
      if (link && !ev.metaKey && !ev.ctrlKey && !ev.shiftKey && !ev.altKey) {
        var href = link.getAttribute('href') || '';
        var match = href.match(/^([a-z0-9-]+\.html)(#.*)?$/i);
        if (match) {
          var targetFile = match[1];
          var targetHash = match[2] || '';
          var currentFile = getCurrentPageId() + '.html';
          if (targetFile === currentFile && targetHash) {
            ev.preventDefault();
            closeDrawer();
            scrollToHash(targetHash);
            return;
          }
          if (!multiPageSupported && renderVirtualPage(targetFile, targetHash, true)) {
            ev.preventDefault();
            return;
          }
          closeDrawer();
        }
      }
    });

    document.addEventListener('keydown', function (ev) {
      var tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : '';
      var inField = tag === 'input' || tag === 'textarea' || tag === 'select';

      if (ev.key === 'Escape') {
        closeDrawer();
        closeSettings();
        return;
      }

      if (inField || ev.metaKey || ev.ctrlKey || ev.altKey) return;

      var lower = ev.key.toLowerCase();
      if (lower === 'm' || lower === 'ь') {
        ev.preventDefault();
        if (isDrawerOpen()) closeDrawer();
        else openDrawer('toc');
      } else if (lower === 'b' || lower === 'и') {
        ev.preventDefault();
        handleBookmarkAction();
      } else if (lower === 't' || lower === 'е') {
        ev.preventDefault();
        var prefs = getPrefs();
        var nextIdx = (THEMES.indexOf(prefs.theme) + 1) % THEMES.length;
        prefs.theme = THEMES[nextIdx];
        applyPrefs(prefs);
        showToast('Тема: ' + THEME_NAMES[prefs.theme]);
      } else if ((ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') && !isDrawerOpen()) {
        var sel = ev.key === 'ArrowLeft' ? '.pager-link--prev' : '.pager-link--next';
        var navLink = document.querySelector(sel);
        if (navLink) {
          navLink.click();
        }
      }
    });

    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    window.addEventListener('popstate', function (ev) {
      if (!multiPageSupported && ev.state && ev.state.pageKey) {
        renderVirtualPage(ev.state.pageKey + '.html', ev.state.hash || '', false);
      }
    });
  }

  function init() {
    applyPrefs(getPrefs());
    detectNavigationMode();
    bindEvents();
    hydrateCurrentView(window.location.hash);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
