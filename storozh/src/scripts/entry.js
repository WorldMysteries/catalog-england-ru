import './book-data.js';
import './reader.js';
import { FALLBACK_PAGES } from './fallback-pages.js';

(function () {
  'use strict';

  var proto = window.location.protocol;
  var isIsolated = proto === 'about:' || proto === 'blob:' || proto === 'data:';
  var isFile = proto === 'file:';
  var multiFileSupported = isFile ? true : isIsolated ? false : null;
  var inFallbackMode = isIsolated;

  function renderHeaderInner(page) {
    var left = page.isIndex
      ? '<a class="brand-link" href="index.html"><span class="brand-author">Гарольд Пинтер</span><span class="brand-sep" aria-hidden="true">·</span><span>Сторож</span></a>'
      : '<a class="brand-link" href="index.html" aria-label="Вернуться к оглавлению"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.5 L5.5 8 L10 12.5"/></svg><span>Оглавление</span></a>';

    var bm = page.showBookmark
      ? '<button type="button" class="icon-btn" id="btn-bookmark" aria-pressed="false" aria-label="Поставить закладку" title="Поставить закладку">' +
          '<svg class="bookmark-outline" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M3.5 2.5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v11.6a.4.4 0 0 1-.64.32L8 11.4l-3.86 3.02a.4.4 0 0 1-.64-.32V2.5z"/></svg>' +
          '<svg class="bookmark-filled" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3 2a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v12.5a.5.5 0 0 1-.8.4L8 11.75 3.8 14.9a.5.5 0 0 1-.8-.4V2z"/></svg>' +
          '<span class="btn-label">Закладка</span>' +
        '</button>'
      : '';

    var center = (page.centerLabel || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    return (
      '<div class="header-left">' + left + '</div>' +
      '<div class="header-center" id="header-center">' + center + '</div>' +
      '<div class="header-actions">' +
        bm +
        '<button type="button" class="icon-btn" id="btn-settings" aria-expanded="false" aria-controls="settings-popover" aria-label="Настройки чтения" title="Вид и шрифт">' +
          '<span class="btn-glyph" aria-hidden="true">Аа</span>' +
          '<span class="btn-label">Вид</span>' +
        '</button>' +
        '<button type="button" class="icon-btn" id="btn-toc" aria-expanded="false" aria-controls="toc-drawer" aria-label="Открыть оглавление и поиск" title="Оглавление и поиск">' +
          '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><line x1="2.5" y1="4" x2="13.5" y2="4"/><line x1="2.5" y1="8" x2="13.5" y2="8"/><line x1="2.5" y1="12" x2="10.5" y2="12"/></svg>' +
          '<span class="btn-label">Оглавление</span>' +
        '</button>' +
      '</div>'
    );
  }

  function swapToPage(file, hash, pushHistory) {
    var page = FALLBACK_PAGES[file] || FALLBACK_PAGES['index.html'];
    if (!page) return;
    inFallbackMode = true;

    if (window.StorozhReader && window.StorozhReader.destroy) {
      window.StorozhReader.destroy();
    }

    document.title = page.title;
    document.body.setAttribute('data-page', page.id);

    var headerInner = document.querySelector('.site-header .header-inner');
    if (headerInner) {
      headerInner.innerHTML = renderHeaderInner(page);
    }

    var mainEl = document.getElementById('main-content');
    if (mainEl) {
      mainEl.innerHTML = page.mainHTML;
    }

    var drawer = document.getElementById('toc-drawer');
    var backdrop = document.getElementById('drawer-backdrop');
    var settingsPop = document.getElementById('settings-popover');
    var termPop = document.getElementById('term-popover');
    if (drawer) drawer.classList.remove('is-open');
    if (backdrop) backdrop.classList.remove('is-open');
    if (settingsPop) settingsPop.classList.remove('is-open');
    if (termPop) termPop.classList.remove('is-open');

    if (pushHistory && !isIsolated) {
      try {
        var stateHash = hash === '#resume' || hash === '#bookmark' ? '' : (hash || '');
        window.history.pushState({ file: file, hash: hash || '' }, page.title, '#/' + file + stateHash);
      } catch (_e) {}
    }

    if (hash === '#resume' || hash === '#bookmark') {
      window.__STOROZH_PENDING_HASH__ = hash;
      try {
        if (!isIsolated) window.history.replaceState({ file: file, hash: hash }, page.title, hash);
      } catch (_e) {}
    } else if (hash && hash.length > 1) {
      var target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'auto' });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    if (window.StorozhReader && window.StorozhReader.init) {
      window.StorozhReader.init();
    }

    if (hash === '#resume' && !isIsolated) {
      try {
        window.history.replaceState({ file: file, hash: '' }, page.title, '#/' + file);
      } catch (_e) {}
    }
  }

  function parseInternalHref(rawHref) {
    if (!rawHref) return null;
    if (/^(https?:|mailto:|tel:|javascript:)/i.test(rawHref)) return null;
    var parts = rawHref.split('#');
    var filePart = parts[0] || '';
    var hashPart = parts.length > 1 ? '#' + parts.slice(1).join('#') : '';
    if (!filePart) return null;
    var cleanFile = filePart.replace(/^\.\//, '');
    if (!Object.prototype.hasOwnProperty.call(FALLBACK_PAGES, cleanFile)) return null;
    return { file: cleanFile, hash: hashPart };
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var link = e.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || link.target === '_blank') return;

    var rawHref = link.getAttribute('href');
    var parsed = parseInternalHref(rawHref);
    if (!parsed) return;

    if (multiFileSupported === true && !inFallbackMode) {
      return; /* Настоящий переход между .html файлами */
    }

    e.preventDefault();

    if (multiFileSupported === false || inFallbackMode) {
      swapToPage(parsed.file, parsed.hash, true);
      return;
    }

    /* Проверяем один раз, отдаёт ли сервер соседний .html файл */
    var expectedPage = FALLBACK_PAGES[parsed.file];
    var probeFile = parsed.file === 'index.html' ? 'akt-1-1.html' : parsed.file;
    var probeId = parsed.file === 'index.html' ? 'akt-1-1' : expectedPage.id;

    fetch(probeFile, { method: 'GET', cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) return '';
        return res.text();
      })
      .then(function (text) {
        if (text && text.indexOf('data-page="' + probeId + '"') !== -1) {
          multiFileSupported = true;
          window.location.href = rawHref;
        } else {
          multiFileSupported = false;
          swapToPage(parsed.file, parsed.hash, true);
        }
      })
      .catch(function () {
        multiFileSupported = false;
        swapToPage(parsed.file, parsed.hash, true);
      });
  });

  window.addEventListener('popstate', function (e) {
    if (!inFallbackMode) return;
    var st = e.state;
    if (st && st.file && FALLBACK_PAGES[st.file]) {
      swapToPage(st.file, st.hash || '', false);
      return;
    }
    var h = window.location.hash || '';
    if (h.indexOf('#/') === 0) {
      var parsed = parseInternalHref(h.slice(2));
      if (parsed) {
        swapToPage(parsed.file, parsed.hash, false);
        return;
      }
    }
    swapToPage('index.html', '', false);
  });

  /* Если открыта прямая ссылка вида #/akt-1-2.html в однофайловом режиме */
  if (window.location.hash && window.location.hash.indexOf('#/') === 0) {
    var initParsed = parseInternalHref(window.location.hash.slice(2));
    if (initParsed && initParsed.file !== 'index.html') {
      swapToPage(initParsed.file, initParsed.hash, false);
      return;
    }
  }

  if (window.StorozhReader && window.StorozhReader.init) {
    window.StorozhReader.init();
  }
})();
