/* ==========================================================================
   Школа злословия — чистый JS-модуль чтения
   Темы, размер шрифта, закладки, прогресс, сноски и быстрая навигация
   ========================================================================== */
(function () {
  'use strict';

  var STORAGE_THEME = 'sheridan_theme';
  var STORAGE_FONT = 'sheridan_font_size';
  var STORAGE_BOOKMARK = 'sheridan_bookmark';
  var STORAGE_READ = 'sheridan_read_pages';

  var MIN_FONT = 15;
  var MAX_FONT = 23;
  var DEFAULT_FONT = 18;

  function safeGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function safeSet(key, val) {
    try {
      window.localStorage.setItem(key, val);
    } catch (e) {
      /* ignore */
    }
  }

  function safeRemove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (e) {
      /* ignore */
    }
  }

  function getReadSet() {
    try {
      var raw = safeGet(STORAGE_READ);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function markPageRead(slug) {
    if (!slug) return;
    var list = getReadSet();
    if (list.indexOf(slug) === -1) {
      list.push(slug);
      safeSet(STORAGE_READ, JSON.stringify(list));
    }
  }

  function showToast(message) {
    var toast = document.getElementById('reader-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toast._timer);
    toast._timer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2200);
  }

  /* ---------- Theme ---------- */
  function applyTheme(theme) {
    var allowed = ['light', 'sepia', 'dark'];
    if (allowed.indexOf(theme) === -1) theme = 'light';
    document.documentElement.setAttribute('data-theme', theme);
    safeSet(STORAGE_THEME, theme);
    var dots = document.querySelectorAll('[data-set-theme]');
    dots.forEach(function (btn) {
      var active = btn.getAttribute('data-set-theme') === theme;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  /* ---------- Font Size ---------- */
  function applyFontSize(size) {
    var numeric = parseInt(size, 10);
    if (isNaN(numeric)) numeric = DEFAULT_FONT;
    numeric = Math.max(MIN_FONT, Math.min(MAX_FONT, numeric));
    document.documentElement.style.setProperty('--reader-size', numeric + 'px');
    safeSet(STORAGE_FONT, String(numeric));
    return numeric;
  }

  /* ---------- Bookmarks ---------- */
  function getBookmark() {
    try {
      var raw = safeGet(STORAGE_BOOKMARK);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function initBookmarkControls(pageFile, pageTitle, isReadingPage) {
    var btn = document.getElementById('bookmark-toggle');
    if (btn && isReadingPage) {
      function refreshBtn() {
        var bm = getBookmark();
        var active = bm && bm.file === pageFile;
        btn.classList.toggle('is-active', Boolean(active));
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        var label = btn.querySelector('.ctrl-label');
        if (label) label.textContent = active ? 'В закладках' : 'Закладка';
      }

      refreshBtn();

      btn.addEventListener('click', function () {
        var bm = getBookmark();
        if (bm && bm.file === pageFile) {
          safeRemove(STORAGE_BOOKMARK);
          refreshBtn();
          showToast('Закладка снята');
          return;
        }
        var docH = document.documentElement.scrollHeight - window.innerHeight;
        var ratio = docH > 0 ? Math.max(0, Math.min(1, window.scrollY / docH)) : 0;
        safeSet(
          STORAGE_BOOKMARK,
          JSON.stringify({
            file: pageFile,
            title: pageTitle,
            ratio: Number(ratio.toFixed(3)),
            savedAt: Date.now()
          })
        );
        refreshBtn();
        showToast('Закладка сохранена');
      });

      if (window.location.search.indexOf('resume=1') !== -1) {
        var bm = getBookmark();
        if (bm && bm.file === pageFile && bm.ratio > 0.04) {
          window.requestAnimationFrame(function () {
            var docH = document.documentElement.scrollHeight - window.innerHeight;
            if (docH > 0) {
              window.scrollTo({ top: Math.round(docH * bm.ratio), behavior: 'smooth' });
            }
          });
        }
      }
    }

    var resumeBox = document.getElementById('bookmark-resume-link');
    if (resumeBox) {
      var saved = getBookmark();
      if (saved && saved.file) {
        resumeBox.href = saved.file + '?resume=1';
        var pct = Math.round((saved.ratio || 0) * 100);
        var titleSpan = resumeBox.querySelector('[data-bookmark-title]');
        if (titleSpan) {
          titleSpan.textContent = saved.title + (pct > 3 ? ' (' + pct + '%)' : '');
        }
        resumeBox.hidden = false;
      } else {
        resumeBox.hidden = true;
      }
    }
  }

  /* ---------- Reading Progress & Read History ---------- */
  function initProgress(pageSlug, isReadingPage) {
    var fill = document.getElementById('progress-fill');
    var recorded = false;

    function updateScroll() {
      var docH = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docH > 0 ? Math.max(0, Math.min(100, (window.scrollY / docH) * 100)) : 100;
      if (fill) fill.style.width = pct.toFixed(1) + '%';
      if (isReadingPage && pageSlug && !recorded && (pct >= 45 || docH <= 120)) {
        recorded = true;
        markPageRead(pageSlug);
        syncReadBadges();
      }
    }

    if (isReadingPage && pageSlug) {
      window.setTimeout(function () {
        if (!recorded) {
          recorded = true;
          markPageRead(pageSlug);
          syncReadBadges();
        }
      }, 3500);
    }

    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();
  }

  function syncReadBadges() {
    var readList = getReadSet();
    var tocCards = document.querySelectorAll('[data-page-slug]');
    tocCards.forEach(function (el) {
      var slug = el.getAttribute('data-page-slug');
      if (readList.indexOf(slug) !== -1) {
        el.classList.add('is-read');
      }
    });

    var statsNode = document.getElementById('reading-stats-count');
    if (statsNode) {
      var total = parseInt(statsNode.getAttribute('data-total-chapters') || '17', 10);
      var count = 0;
      readList.forEach(function (slug) {
        if (slug !== 'personazhi' && slug !== 'o-piese' && slug !== 'oglavlenie') {
          count += 1;
        }
      });
      statsNode.textContent = 'Прочитано разделов: ' + Math.min(count, total) + ' из ' + total;
    }
  }

  /* ---------- Slide-out Drawer ---------- */
  function initDrawer() {
    var drawer = document.getElementById('toc-drawer');
    var backdrop = document.getElementById('drawer-backdrop');
    if (!drawer || !backdrop) return;

    function openDrawer() {
      drawer.classList.add('is-open');
      backdrop.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      var current = drawer.querySelector('.drawer-link.is-current');
      if (current) {
        window.setTimeout(function () {
          current.scrollIntoView({ block: 'nearest' });
        }, 80);
      }
    }

    function closeDrawer() {
      drawer.classList.remove('is-open');
      backdrop.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    document.querySelectorAll('[data-drawer-open]').forEach(function (btn) {
      btn.addEventListener('click', openDrawer);
    });

    document.querySelectorAll('[data-drawer-close]').forEach(function (btn) {
      btn.addEventListener('click', closeDrawer);
    });

    backdrop.addEventListener('click', closeDrawer);

    window.SHERIDAN_CLOSE_DRAWER = closeDrawer;
  }

  /* ---------- Interactive Footnote Popover ---------- */
  function initFootnotes() {
    var popover = document.getElementById('fn-popover');
    if (!popover) return;
    var bodyEl = popover.querySelector('.fn-popover-body');
    var labelEl = popover.querySelector('.fn-popover-title');
    var closeBtn = popover.querySelector('.fn-popover-close');
    var activeTrigger = null;

    function closePopover() {
      popover.classList.remove('is-visible');
      if (activeTrigger) {
        activeTrigger.classList.remove('is-open');
        activeTrigger = null;
      }
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', closePopover);
    }

    document.querySelectorAll('[data-fn]').forEach(function (trigger) {
      trigger.addEventListener('click', function (e) {
        e.stopPropagation();
        var num = trigger.getAttribute('data-fn');
        if (activeTrigger === trigger) {
          closePopover();
          return;
        }
        var noteItem = document.getElementById('fn-note-' + num);
        if (!noteItem) return;

        if (activeTrigger) activeTrigger.classList.remove('is-open');
        activeTrigger = trigger;
        trigger.classList.add('is-open');

        if (labelEl) labelEl.textContent = 'Примечание ' + num;
        if (bodyEl) bodyEl.innerHTML = noteItem.innerHTML;

        popover.classList.add('is-visible');

        var rect = trigger.getBoundingClientRect();
        var popW = Math.min(360, window.innerWidth - 32);
        var left = Math.max(16, Math.min(window.innerWidth - popW - 16, rect.left - popW / 2 + rect.width / 2));
        var top = rect.bottom + 10;
        var popH = popover.offsetHeight || 130;
        if (top + popH > window.innerHeight - 16) {
          top = Math.max(16, rect.top - popH - 10);
        }
        popover.style.left = left + 'px';
        popover.style.top = top + 'px';
      });
    });

    document.addEventListener('click', function (e) {
      if (popover.classList.contains('is-visible') && !popover.contains(e.target)) {
        closePopover();
      }
    });

    window.SHERIDAN_CLOSE_POPOVER = closePopover;
  }

  /* ---------- Character Directory Filters ---------- */
  function initDirectoryFilters() {
    var buttons = document.querySelectorAll('[data-char-filter]');
    if (!buttons.length) return;
    var groups = document.querySelectorAll('[data-char-group]');

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-char-filter');
        buttons.forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        groups.forEach(function (g) {
          var key = g.getAttribute('data-char-group');
          g.style.display = filter === 'all' || key === filter ? '' : 'none';
        });
      });
    });
  }

  /* ---------- Keyboard Shortcuts ---------- */
  function initKeyboard() {
    document.addEventListener('keydown', function (e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'Escape') {
        if (window.SHERIDAN_CLOSE_DRAWER) window.SHERIDAN_CLOSE_DRAWER();
        if (window.SHERIDAN_CLOSE_POPOVER) window.SHERIDAN_CLOSE_POPOVER();
        return;
      }

      if (e.key === 'ArrowLeft') {
        var prev = document.querySelector('.chapter-nav-card.is-prev:not(.is-empty)');
        if (prev && prev.getAttribute('href')) {
          window.location.href = prev.getAttribute('href');
        }
      } else if (e.key === 'ArrowRight') {
        var next = document.querySelector('.chapter-nav-card.is-next:not(.is-empty)');
        if (next && next.getAttribute('href')) {
          window.location.href = next.getAttribute('href');
        }
      }
    });
  }

  /* ---------- Init ---------- */
  function init() {
    var savedTheme = safeGet(STORAGE_THEME) || 'light';
    applyTheme(savedTheme);

    var currentFont = applyFontSize(safeGet(STORAGE_FONT) || DEFAULT_FONT);

    document.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyTheme(btn.getAttribute('data-set-theme'));
      });
    });

    var decBtn = document.getElementById('font-dec');
    var incBtn = document.getElementById('font-inc');
    if (decBtn) {
      decBtn.addEventListener('click', function () {
        currentFont = applyFontSize(currentFont - 1);
      });
    }
    if (incBtn) {
      incBtn.addEventListener('click', function () {
        currentFont = applyFontSize(currentFont + 1);
      });
    }

    var body = document.body;
    var slug = body.getAttribute('data-page-slug') || '';
    var file = body.getAttribute('data-page-file') || '';
    var title = body.getAttribute('data-page-title') || document.title;
    var isReading = body.getAttribute('data-reading-page') === 'true';

    initBookmarkControls(file, title, isReading);
    initProgress(slug, isReading);
    syncReadBadges();
    initDrawer();
    initFootnotes();
    initDirectoryFilters();
    initKeyboard();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
