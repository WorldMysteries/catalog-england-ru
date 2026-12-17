/* Хоббит — читательское издание: темы, размер текста, закладки и прогресс. */
(function () {
  'use strict';

  var D = document;
  var root = D.documentElement;
  var KEY = {
    theme: 'hobbit.theme',
    fs: 'hobbit.fs',
    progress: 'hobbit.progress',
    bookmarks: 'hobbit.bookmarks'
  };
  var THEMES = ['paper', 'sepia', 'night'];

  function $(sel, ctx) {
    return Array.prototype.slice.call((ctx || D).querySelectorAll(sel));
  }
  function read(key, fallback) {
    try {
      var value = window.localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch (e) {
      return fallback;
    }
  }
  function write(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) {}
  }
  function readJSON(key, fallback) {
    try {
      var value = JSON.parse(read(key, ''));
      return value && typeof value === 'object' ? value : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function writeJSON(key, value) {
    write(key, JSON.stringify(value));
  }
  function on(el, type, handler, options) {
    if (el) el.addEventListener(type, handler, options || false);
  }
  function safeSlug(value) {
    return typeof value === 'string' && /^[a-z0-9-]{1,60}$/.test(value) ? value : '';
  }

  var live = D.querySelector('[data-live]');
  function announce(message) {
    if (live) live.textContent = message;
  }

  /* ------------------------------------------------------------------ тема */
  function applyTheme(theme) {
    if (THEMES.indexOf(theme) === -1) theme = 'paper';
    root.setAttribute('data-theme', theme);
    write(KEY.theme, theme);
    $('[data-set-theme]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-set-theme') === theme ? 'true' : 'false');
    });
  }
  $('[data-set-theme]').forEach(function (btn) {
    on(btn, 'click', function () {
      applyTheme(btn.getAttribute('data-set-theme'));
      announce('Тема оформления переключена');
    });
  });
  applyTheme(root.getAttribute('data-theme'));

  /* ------------------------------------------------------- размер шрифта */
  function clampFs(value) {
    value = parseInt(value, 10);
    if (isNaN(value)) value = 2;
    return Math.max(0, Math.min(4, value));
  }
  function applyFs(value, silent) {
    value = clampFs(value);
    root.setAttribute('data-fs', String(value));
    write(KEY.fs, String(value));
    $('[data-fs-step]').forEach(function (btn) {
      var step = parseInt(btn.getAttribute('data-fs-step'), 10);
      btn.disabled = (step < 0 && value === 0) || (step > 0 && value === 4);
    });
    if (!silent) announce('Размер текста: ' + (value + 1) + ' из 5');
  }
  $('[data-fs-step]').forEach(function (btn) {
    on(btn, 'click', function () {
      applyFs(clampFs(root.getAttribute('data-fs')) + parseInt(btn.getAttribute('data-fs-step'), 10));
    });
  });
  applyFs(clampFs(root.getAttribute('data-fs')), true);

  /* -------------------------------------------------- прогресс и закладки */
  var progress = readJSON(KEY.progress, {});
  if (!progress.visited || typeof progress.visited !== 'object') progress.visited = {};
  progress.last = safeSlug(progress.last);

  var bookmarks = readJSON(KEY.bookmarks, {});
  if (typeof bookmarks !== 'object') bookmarks = {};

  var bar = D.querySelector('[data-readbar]');
  var catalogRows = {};
  $('[data-chapter-row]').forEach(function (row) {
    var slug = safeSlug(row.getAttribute('data-chapter-row'));
    if (slug) catalogRows[slug] = row;
  });

  function visitedCount() {
    return Object.keys(catalogRows).filter(function (slug) {
      return !!progress.visited[slug];
    }).length;
  }

  /* полоса прогресса на страницах-справочниках не нужна */
  function updateCatalogBar() {
    if (!bar) return;
    var total = Object.keys(catalogRows).length;
    if (!total) return;
    bar.style.width = Math.round((visitedCount() / total) * 100) + '%';
  }

  function setBar(ratio) {
    if (!bar) return;
    bar.style.width = Math.max(0, Math.min(1, ratio)) * 100 + '%';
  }

  /* ------------------------------------------------------------- закладки */
  function renderBookmarkButtons() {
    $('[data-bookmark]').forEach(function (btn) {
      var slug = safeSlug(btn.getAttribute('data-bookmark'));
      var active = !!(slug && bookmarks[slug]);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.setAttribute('title', active ? 'Убрать закладку' : 'Поставить закладку');
      var label = btn.querySelector('[data-bm-label]');
      if (label) label.textContent = active ? 'В закладках' : 'В закладки';
    });
  }

  function svgIcon(paths, size) {
    var svg = D.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', size || 14);
    svg.setAttribute('height', size || 14);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.7');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    paths.forEach(function (d) {
      var path = D.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', d);
      svg.appendChild(path);
    });
    return svg;
  }

  function renderBookmarkList() {
    var list = D.querySelector('[data-bookmarks-list]');
    if (!list) return;
    var empty = D.querySelector('[data-bookmarks-empty]');
    var keys = Object.keys(bookmarks).filter(function (slug) {
      return safeSlug(slug) && bookmarks[slug] && typeof bookmarks[slug] === 'object';
    }).sort(function (a, b) {
      var na = parseFloat(bookmarks[a].num) || 99;
      var nb = parseFloat(bookmarks[b].num) || 99;
      if (na !== nb) return na - nb;
      return (bookmarks[a].at || 0) - (bookmarks[b].at || 0);
    });

    while (list.firstChild) list.removeChild(list.firstChild);

    keys.forEach(function (slug) {
      var data = bookmarks[slug];
      var li = D.createElement('li');
      li.className = 'saved__item';

      var link = D.createElement('a');
      link.setAttribute('href', slug + '.html');
      var num = D.createElement('span');
      num.className = 'saved__num';
      num.textContent = data.num !== '' && data.num !== undefined ? String(data.num).padStart(2, '0') : '»';
      var title = D.createElement('span');
      title.className = 'saved__title';
      title.textContent = typeof data.title === 'string' && data.title ? data.title : 'Без названия';
      link.appendChild(num);
      link.appendChild(title);

      var remove = D.createElement('button');
      remove.type = 'button';
      remove.className = 'saved__remove';
      remove.setAttribute('data-remove-bookmark', slug);
      remove.setAttribute('aria-label', 'Убрать закладку «' + title.textContent + '»');
      remove.setAttribute('title', 'Убрать закладку');
      remove.appendChild(svgIcon(['M6 6l12 12', 'M18 6L6 18'], 14));

      li.appendChild(link);
      li.appendChild(remove);
      list.appendChild(li);
    });

    var has = keys.length > 0;
    list.hidden = !has;
    if (empty) empty.hidden = has;

    $('[data-chapter-badge]').forEach(function (badge) {
      var slug = safeSlug(badge.getAttribute('data-chapter-badge'));
      while (badge.firstChild) badge.removeChild(badge.firstChild);
      badge.className = 'badge';
      if (!slug) return;
      if (bookmarks[slug]) {
        badge.classList.add('badge--bm');
        badge.appendChild(svgIcon(['M7 4h10v16l-5-3.6L7 20V4z'], 11));
        badge.appendChild(D.createTextNode('Закладка'));
      } else if (progress.visited[slug]) {
        badge.appendChild(D.createTextNode('Прочитано'));
      }
    });
  }

  function renderResume() {
    var link = D.querySelector('[data-resume-link]');
    var label = D.querySelector('[data-resume-label]');
    var hint = D.querySelector('[data-resume-hint]');
    var stat = D.querySelector('[data-stat-read]');
    var totalBar = D.querySelector('[data-total-bar]');
    var total = Object.keys(catalogRows).length;

    if (stat) stat.textContent = total ? visitedCount() + ' из ' + total + ' глав' : '';
    if (totalBar) totalBar.style.width = total ? Math.round((visitedCount() / total) * 100) + '%' : '0%';

    if (!link || !label) return;
    var last = progress.last;
    var row = last && catalogRows[last];
    if (!row) return;

    var title = row.getAttribute('data-chapter-title') || '';
    link.setAttribute('href', last + '.html');
    label.textContent = 'Продолжить чтение';
    if (hint) {
      var read = visitedCount();
      hint.textContent = 'Вы остановились на главе «' + title + '». ' +
        (read ? 'Прочитано ' + read + ' из ' + total + ' глав — можно вернуться к началу или выбрать другую главу в оглавлении.'
              : 'В оглавлении отмечено, что уже прочитано, а что ещё ждёт впереди.');
      hint.hidden = false;
    }
  }

  $('[data-bookmark]').forEach(function (btn) {
    on(btn, 'click', function () {
      var slug = safeSlug(btn.getAttribute('data-bookmark'));
      if (!slug) return;
      if (bookmarks[slug]) {
        delete bookmarks[slug];
        announce('Закладка снята');
      } else {
        bookmarks[slug] = {
          title: btn.getAttribute('data-title') || 'Без названия',
          num: btn.getAttribute('data-num') || '',
          at: Date.now()
        };
        announce('Закладка поставлена');
      }
      writeJSON(KEY.bookmarks, bookmarks);
      renderBookmarkButtons();
      renderBookmarkList();
    });
  });

  var list = D.querySelector('[data-bookmarks-list]');
  on(list, 'click', function (event) {
    var target = event.target.closest ? event.target.closest('[data-remove-bookmark]') : null;
    if (!target) return;
    var slug = safeSlug(target.getAttribute('data-remove-bookmark'));
    if (!slug || !bookmarks[slug]) return;
    delete bookmarks[slug];
    writeJSON(KEY.bookmarks, bookmarks);
    renderBookmarkButtons();
    renderBookmarkList();
    announce('Закладка снята');
  });

  renderBookmarkButtons();
  renderBookmarkList();
  renderResume();

  /* ------------------------------------------------- прогресс по главе */
  var article = D.querySelector('.ch');
  var slugForPage = safeSlug(D.body.getAttribute('data-slug'));
  var isChapter = !!slugForPage && /^glava-\d+$/.test(slugForPage);

  if (isChapter) {
    if (progress.last !== slugForPage) {
      progress.last = slugForPage;
      writeJSON(KEY.progress, progress);
    }
  }

  var rafPending = false;
  function readingRatio() {
    if (!article) return 0;
    var rect = article.getBoundingClientRect();
    var line = window.innerHeight * 0.62;
    var top = rect.top + window.pageYOffset;
    var bottom = top + rect.height;
    if (bottom <= top) return 1;
    return (window.pageYOffset + line - top) / (bottom - top);
  }

  function updateOnScroll() {
    rafPending = false;
    if (!article) {
      updateCatalogBar();
      return;
    }
    var ratio = readingRatio();
    setBar(ratio);
    if (isChapter && ratio >= 0.92 && !progress.visited[slugForPage]) {
      progress.visited[slugForPage] = Date.now();
      progress.last = slugForPage;
      writeJSON(KEY.progress, progress);
      renderBookmarkList();
    }
  }

  function requestUpdate() {
    if (rafPending) return;
    rafPending = true;
    if (window.requestAnimationFrame) window.requestAnimationFrame(updateOnScroll);
    else window.setTimeout(updateOnScroll, 80);
  }

  on(window, 'scroll', requestUpdate, { passive: true });
  on(window, 'resize', requestUpdate);
  updateOnScroll();
})();
