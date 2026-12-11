import './reader-core.js';
import { FALLBACK_PAGES } from './fallback-pages.js';

(function () {
  'use strict';

  var protocol = window.location.protocol;
  // При локальном открытии с диска всегда работают обычные переходы между .html-файлами
  if (protocol === 'file:') return;

  var isIsolated = protocol === 'about:' || protocol === 'blob:' || protocol === 'data:';
  var probeResult = isIsolated ? false : null;
  var probePromise = null;

  function canServeSiblings() {
    if (probeResult !== null) return Promise.resolve(probeResult);
    if (probePromise) return probePromise;
    probePromise = window
      .fetch('glava-01-vvedenie.html', { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) return false;
        return res.text().then(function (txt) {
          return txt.indexOf('data-page-id="glava-01-vvedenie.html"') !== -1;
        });
      })
      .catch(function () {
        return false;
      })
      .then(function (ok) {
        probeResult = ok;
        return ok;
      });
    return probePromise;
  }

  function parseTarget(href) {
    if (!href || /^(https?:|mailto:|tel:|javascript:)/i.test(href)) return null;
    if (href.charAt(0) === '#') return null;
    var parts = href.split('#');
    var file = parts[0].replace(/^\.\//, '').replace(/^\//, '') || 'index.html';
    if (!Object.prototype.hasOwnProperty.call(FALLBACK_PAGES, file)) return null;
    return {
      file: file,
      anchor: parts.length > 1 ? decodeURIComponent(parts.slice(1).join('#')) : ''
    };
  }

  function renderFallback(file, anchor, pushHash) {
    var page = FALLBACK_PAGES[file];
    if (!page) return;
    document.title = page.title;
    var body = document.body;
    body.setAttribute('data-page-id', file);
    body.setAttribute('data-page-kind', page.kind);
    body.setAttribute('data-page-title', page.pageTitle);
    if (page.prev) body.setAttribute('data-prev', page.prev);
    else body.removeAttribute('data-prev');
    if (page.next) body.setAttribute('data-next', page.next);
    else body.removeAttribute('data-next');
    body.innerHTML = page.bodyHtml;

    if (pushHash) {
      var nextHash = file === 'index.html' ? (anchor ? '#' + anchor : '#top') : '#' + file + (anchor ? ':' + anchor : '');
      try {
        window.history.pushState({ file: file, anchor: anchor }, '', nextHash);
      } catch (_) {
        window.location.hash = nextHash;
      }
    }

    if (anchor) {
      var targetEl = document.getElementById(anchor);
      if (targetEl && window.TimeMachineReader) {
        window.TimeMachineReader.init();
        window.setTimeout(function () {
          window.TimeMachineReader.revealAndPulse(targetEl);
        }, 40);
        return;
      }
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
    if (window.TimeMachineReader) {
      window.TimeMachineReader.init();
    }
  }

  function smartNavigate(href) {
    var parsed = parseTarget(href);
    if (!parsed) {
      window.location.href = href;
      return;
    }
    canServeSiblings().then(function (ok) {
      if (ok) {
        window.location.href = href;
      } else {
        renderFallback(parsed.file, parsed.anchor, true);
      }
    });
  }

  window.__tmNavigate = smartNavigate;

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    var el = e.target instanceof Element ? e.target.closest('a[href]') : null;
    if (!el || el.hasAttribute('download') || el.getAttribute('target') === '_blank') return;
    var href = el.getAttribute('href');
    var parsed = parseTarget(href);
    if (!parsed) return;

    if (probeResult === true) {
      return; // Обычный переход браузера на соседний .html-файл
    }
    e.preventDefault();
    if (probeResult === false) {
      renderFallback(parsed.file, parsed.anchor, true);
      return;
    }
    smartNavigate(href);
  });

  function syncFromHash() {
    if (probeResult !== false) return;
    var raw = window.location.hash ? window.location.hash.slice(1) : '';
    if (!raw || raw === 'top') {
      if (document.body.getAttribute('data-page-id') !== 'index.html') {
        renderFallback('index.html', '', false);
      }
      return;
    }
    var colonIdx = raw.indexOf(':');
    var file = colonIdx !== -1 ? raw.slice(0, colonIdx) : raw;
    var anchor = colonIdx !== -1 ? decodeURIComponent(raw.slice(colonIdx + 1)) : '';
    if (Object.prototype.hasOwnProperty.call(FALLBACK_PAGES, file)) {
      renderFallback(file, anchor, false);
    }
  }

  window.addEventListener('hashchange', syncFromHash);
  window.addEventListener('popstate', syncFromHash);

  // Запускаем фоновую проверку доступности соседних .html сразу после загрузки
  canServeSiblings().then(function (ok) {
    if (!ok) syncFromHash();
  });
})();
