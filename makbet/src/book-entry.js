/* ==========================================================================
   Точка входа титульной страницы (чистый JS, без фреймворков)
   Обеспечивает нативную многостраничную навигацию по .html-файлам
   и резервное переключение страниц при изолированном просмотре одного файла.
   ========================================================================== */

import './book-styles.css';
import './reader-module.js';
import { FALLBACK_PAGES } from './fallback-pages.js';

(function () {
  'use strict';

  var homeMainEl = document.querySelector('main.page-shell');
  var HOME_MAIN_HTML = homeMainEl ? homeMainEl.innerHTML : '';
  var HOME_TITLE = document.title;

  var ALL_PAGES = Object.assign(
    {
      'index.html': {
        title: HOME_TITLE,
        main: HOME_MAIN_HTML
      }
    },
    FALLBACK_PAGES
  );

  // Определяем, доступны ли соседние .html-страницы напрямую
  var mode = 'pending'; // 'multipage' | 'fallback' | 'pending'
  var probePromise = null;

  var proto = window.location.protocol;
  if (proto === 'file:') {
    mode = 'multipage';
  } else if (proto === 'about:' || proto === 'blob:' || proto === 'data:') {
    mode = 'fallback';
  } else {
    probePromise = window
      .fetch('vedmy-i-bitva.html', { method: 'GET', cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) return false;
        return res.text().then(function (txt) {
          return txt.indexOf('data-page="vedmy-i-bitva.html"') !== -1;
        });
      })
      .catch(function () {
        return false;
      })
      .then(function (hasSiblings) {
        mode = hasSiblings ? 'multipage' : 'fallback';
        if (mode === 'fallback') {
          restoreFromHash();
        }
        return mode;
      });
  }

  function renderFallbackPage(file, anchor, pushHash) {
    var page = ALL_PAGES[file];
    if (!page) return false;

    var mainEl = document.querySelector('main.page-shell');
    if (!mainEl) return false;

    if (window.MacbethReader && window.MacbethReader.closeDrawer) {
      window.MacbethReader.closeDrawer();
    }

    mainEl.innerHTML = page.main;
    document.title = page.title;
    document.body.setAttribute('data-page', file);

    if (pushHash) {
      var hashVal = '#page=' + encodeURIComponent(file) + (anchor ? '::' + encodeURIComponent(anchor) : '');
      try {
        if (window.location.hash !== hashVal) {
          window.location.hash = hashVal;
        }
      } catch (e) {}
    }

    if (window.MacbethReader && window.MacbethReader.refreshPage) {
      window.MacbethReader.refreshPage();
    }

    if (anchor) {
      window.setTimeout(function () {
        var targetEl = document.getElementById(anchor);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
      }, 30);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    return true;
  }

  function restoreFromHash() {
    var h = window.location.hash || '';
    if (h.indexOf('#page=') !== 0) return;
    var payload = h.slice(6);
    var parts = payload.split('::');
    var file = decodeURIComponent(parts[0] || 'index.html');
    var anchor = parts[1] ? decodeURIComponent(parts[1]) : '';
    if (ALL_PAGES[file]) {
      renderFallbackPage(file, anchor, false);
    }
  }

  if (mode === 'fallback') {
    restoreFromHash();
  }

  window.addEventListener('hashchange', function () {
    if (mode !== 'fallback') return;
    var h = window.location.hash || '';
    if (h.indexOf('#page=') === 0) {
      restoreFromHash();
    } else if (!h) {
      renderFallbackPage('index.html', '', false);
    }
  });

  document.addEventListener('click', function (ev) {
    if (mode === 'multipage') return;
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) {
      return;
    }

    var link = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (!link) return;

    var rawHref = link.getAttribute('href') || '';
    if (!rawHref || rawHref.indexOf('http') === 0 || rawHref.indexOf('mailto:') === 0 || rawHref.indexOf('#') === 0) {
      return;
    }

    var split = rawHref.split('#');
    var file = split[0];
    var anchor = split[1] || '';

    if (!ALL_PAGES[file]) return;

    if (mode === 'fallback') {
      ev.preventDefault();
      renderFallbackPage(file, anchor, true);
      return;
    }

    if (mode === 'pending' && probePromise) {
      ev.preventDefault();
      probePromise.then(function (resolvedMode) {
        if (resolvedMode === 'multipage') {
          window.location.href = rawHref;
        } else {
          renderFallbackPage(file, anchor, true);
        }
      });
    }
  });
})();
