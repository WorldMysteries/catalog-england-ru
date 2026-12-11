/**
 * Book reading UI: theme, font size, progress, bookmarks, nav, TOC filters.
 * Pure JS, no dependencies.
 */
(function () {
  'use strict';

  var STORAGE_PREFIX = 'lotf:';
  var THEME_KEY = STORAGE_PREFIX + 'theme';
  var FONT_KEY = STORAGE_PREFIX + 'fs';
  var BOOKMARKS_KEY = STORAGE_PREFIX + 'bookmarks';
  var LAST_READ_KEY = STORAGE_PREFIX + 'lastRead';

  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* ignore */ }
  }
  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function readJSON(key, fallback) {
    try {
      var v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch (e) { return fallback; }
  }
  function storeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
  }

  /* ---------- Theme ---------- */
  var THEMES = ['paper', 'sepia', 'night'];

  function applyTheme(theme) {
    if (THEMES.indexOf(theme) === -1) theme = 'paper';
    document.documentElement.setAttribute('data-theme', theme);
    var btns = document.querySelectorAll('[data-set-theme]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-set-theme') === theme ? 'true' : 'false');
    }
    store(THEME_KEY, theme);
  }

  function initTheme() {
    var saved = read(THEME_KEY);
    if (!saved) {
      saved = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'night' : 'paper';
    }
    applyTheme(saved);

    var btns = document.querySelectorAll('[data-set-theme]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () {
        applyTheme(this.getAttribute('data-set-theme'));
      });
    }
  }

  /* ---------- Font size ---------- */
  var FS_MIN = 0;
  var FS_MAX = 3;
  var FS_DEFAULT = 1;

  function applyFontSize(level) {
    level = parseInt(level, 10);
    if (isNaN(level) || level < FS_MIN || level > FS_MAX) level = FS_DEFAULT;
    document.documentElement.setAttribute('data-fs', String(level));
    store(FONT_KEY, String(level));
    return level;
  }

  function initFontSize() {
    var saved = read(FONT_KEY);
    var level = (saved !== null) ? parseInt(saved, 10) : FS_DEFAULT;
    if (isNaN(level)) level = FS_DEFAULT;
    level = applyFontSize(level);

    var down = document.getElementById('fs-down');
    var up = document.getElementById('fs-up');
    if (down) {
      down.addEventListener('click', function () {
        level = Math.max(FS_MIN, level - 1);
        level = applyFontSize(level);
      });
    }
    if (up) {
      up.addEventListener('click', function () {
        level = Math.min(FS_MAX, level + 1);
        level = applyFontSize(level);
      });
    }
  }

  /* ---------- Progress bar ---------- */
  function initProgress() {
    var bar = document.getElementById('progress-bar');
    if (!bar) return;

    function update() {
      var doc = document.documentElement;
      var scrollTop = window.pageYOffset || doc.scrollTop || 0;
      var scrollHeight = doc.scrollHeight - doc.clientHeight;
      var pct = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
      bar.style.width = Math.min(100, Math.max(0, pct)) + '%';
    }

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- Mobile nav ---------- */
  function initMobileNav() {
    var toggle = document.getElementById('nav-toggle');
    var nav = document.getElementById('main-nav');
    var controls = document.getElementById('controls');
    if (!toggle) return;

    toggle.addEventListener('click', function () {
      var expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      if (nav) nav.classList.toggle('is-open', !expanded);
      if (controls) controls.classList.toggle('is-open', !expanded);
    });
  }

  /* ---------- Bookmarks ---------- */
  function getBookmarks() {
    return readJSON(BOOKMARKS_KEY, []);
  }
  function saveBookmarks(list) {
    storeJSON(BOOKMARKS_KEY, list);
  }
  function isBookmarked(id) {
    var list = getBookmarks();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return true;
    }
    return false;
  }
  function toggleBookmark(item) {
    var list = getBookmarks();
    var found = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === item.id) { found = i; break; }
    }
    if (found >= 0) {
      list.splice(found, 1);
    } else {
      list.push({ id: item.id, title: item.title, url: item.url });
    }
    saveBookmarks(list);
    return found === -1; // true if now bookmarked
  }
  function removeBookmark(id) {
    var list = getBookmarks();
    var next = [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id !== id) next.push(list[i]);
    }
    saveBookmarks(next);
  }

  function initBookmarkButton() {
    var btn = document.getElementById('bookmark-btn');
    if (!btn) return;
    var id = btn.getAttribute('data-id');
    var title = btn.getAttribute('data-title');
    var url = btn.getAttribute('data-url') || window.location.pathname.split('/').pop();
    if (!id) return;

    function sync() {
      var on = isBookmarked(id);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      var label = btn.querySelector('.bm-label');
      if (label) label.textContent = on ? 'В закладках' : 'В закладки';
    }

    sync();
    btn.addEventListener('click', function () {
      toggleBookmark({ id: id, title: title, url: url });
      sync();
    });
  }

  function initBookmarksList() {
    var container = document.getElementById('bookmarks-section');
    var listEl = document.getElementById('bookmark-list');
    if (!container || !listEl) return;

    function render() {
      var list = getBookmarks();
      listEl.innerHTML = '';
      if (!list.length) {
        container.classList.remove('has-items');
        return;
      }
      container.classList.add('has-items');
      for (var i = 0; i < list.length; i++) {
        (function (item) {
          var li = document.createElement('li');
          var link = document.createElement('a');
          link.href = item.url;
          link.textContent = item.title;
          var removeBtn = document.createElement('button');
          removeBtn.type = 'button';
          removeBtn.className = 'bm-remove';
          removeBtn.textContent = 'Убрать';
          removeBtn.setAttribute('aria-label', 'Убрать закладку: ' + item.title);
          removeBtn.addEventListener('click', function () {
            removeBookmark(item.id);
            render();
            markTocBookmarks();
          });
          li.appendChild(link);
          li.appendChild(removeBtn);
          listEl.appendChild(li);
        })(list[i]);
      }
    }
    render();
  }

  function markTocBookmarks() {
    var cards = document.querySelectorAll('[data-chapter-id]');
    if (!cards.length) return;
    var list = getBookmarks();
    var ids = {};
    for (var i = 0; i < list.length; i++) ids[list[i].id] = true;
    for (var j = 0; j < cards.length; j++) {
      var id = cards[j].getAttribute('data-chapter-id');
      var isMarked = !!ids[id];
      cards[j].classList.toggle('is-bookmarked', isMarked);
    }
  }

  /* ---------- Last read ---------- */
  function initLastReadTracking() {
    var body = document.body;
    var pageId = body.getAttribute('data-page-id');
    var pageTitle = body.getAttribute('data-page-title');
    var pageUrl = body.getAttribute('data-page-url');
    if (!pageId || !pageTitle) return;
    storeJSON(LAST_READ_KEY, { id: pageId, title: pageTitle, url: pageUrl || window.location.pathname.split('/').pop() });
  }

  function initResumeLink() {
    var container = document.getElementById('resume-link');
    var anchor = document.getElementById('resume-anchor');
    if (!container || !anchor) return;
    var last = readJSON(LAST_READ_KEY, null);
    if (!last || !last.url || !last.title) return;
    // Don't show if it's just the home page
    if (last.id === 'home') return;
    anchor.href = last.url;
    anchor.textContent = last.title;
    container.classList.add('visible');
  }

  /* ---------- TOC filter ---------- */
  function initTocFilter() {
    var chips = document.querySelectorAll('[data-filter]');
    if (!chips.length) return;
    var groups = document.querySelectorAll('[data-group]');

    function apply(filter) {
      for (var i = 0; i < chips.length; i++) {
        var on = chips[i].getAttribute('data-filter') === filter;
        chips[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      for (var g = 0; g < groups.length; g++) {
        var groupName = groups[g].getAttribute('data-group');
        var show = (filter === 'all' || filter === groupName);
        groups[g].hidden = !show;
      }
    }

    for (var i = 0; i < chips.length; i++) {
      chips[i].addEventListener('click', function () {
        apply(this.getAttribute('data-filter'));
      });
    }
  }

  /* ---------- Smooth anchor focus ---------- */
  function initHashFocus() {
    if (!window.location.hash) return;
    var el = document.querySelector(window.location.hash);
    if (el && !el.hasAttribute('tabindex')) {
      el.setAttribute('tabindex', '-1');
      el.focus({ preventScroll: true });
    }
  }

  /* ---------- Init ---------- */
  function init() {
    initTheme();
    initFontSize();
    initProgress();
    initMobileNav();
    initBookmarkButton();
    initBookmarksList();
    markTocBookmarks();
    initLastReadTracking();
    initResumeLink();
    initTocFilter();
    initHashFocus();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
