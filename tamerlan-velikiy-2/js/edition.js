/* ==========================================================================
   «Тамерлан Великий» — Кристофер Марло
   Интерактивные возможности чтения (автономно, без сторонних библиотек)
   ========================================================================== */
(function () {
  'use strict';

  var STORAGE_PREFIX = 'tamburlaine.v1.';
  var KEYS = {
    prefs: STORAGE_PREFIX + 'prefs',
    read: STORAGE_PREFIX + 'read',
    bookmarks: STORAGE_PREFIX + 'bookmarks',
    last: STORAGE_PREFIX + 'last',
    scrolls: STORAGE_PREFIX + 'scrolls'
  };

  var FONT_SIZES = [16, 17.5, 19, 21, 23];
  var DEFAULT_PREFS = {
    theme: 'paper',
    sizeIdx: 2,
    font: 'serif',
    leading: 'normal',
    measure: 'normal',
    parallel: false
  };

  var CHAPTERS = [
    { id: 'prolog-1', href: 'prolog-1.html', num: 'Пр. I', title: 'Предисловие 1590 года и Пролог I', part: 'Часть I' },
    { id: 'chast-1-akt-1', href: 'chast-1-akt-1.html', num: 'I.1', title: 'Акт I. Персеполь и скифские шатры', part: 'Часть I' },
    { id: 'chast-1-akt-2', href: 'chast-1-akt-2.html', num: 'I.2', title: 'Акт II. Корона Персии', part: 'Часть I' },
    { id: 'chast-1-akt-3', href: 'chast-1-akt-3.html', num: 'I.3', title: 'Акт III. Поединок с Баязидом', part: 'Часть I' },
    { id: 'chast-1-akt-4', href: 'chast-1-akt-4.html', num: 'I.4', title: 'Акт IV. Три шатра и железная клетка', part: 'Часть I' },
    { id: 'chast-1-akt-5', href: 'chast-1-akt-5.html', num: 'I.5', title: 'Акт V. Падение Дамаска и венец Зенократы', part: 'Часть I' },
    { id: 'prolog-2', href: 'prolog-2.html', num: 'Пр. II', title: 'Пролог ко второй части', part: 'Часть II' },
    { id: 'chast-2-akt-1', href: 'chast-2-akt-1.html', num: 'II.1', title: 'Акт I. Клятва на Дунае и побег Каллапина', part: 'Часть II' },
    { id: 'chast-2-akt-2', href: 'chast-2-akt-2.html', num: 'II.2', title: 'Акт II. Нарушенная клятва и смерть Зенократы', part: 'Часть II' },
    { id: 'chast-2-akt-3', href: 'chast-2-akt-3.html', num: 'II.3', title: 'Акт III. Пепел Лариссы и осада Бальсеры', part: 'Часть II' },
    { id: 'chast-2-akt-4', href: 'chast-2-akt-4.html', num: 'II.4', title: 'Акт IV. Убийство сына и колесница царей', part: 'Часть II' },
    { id: 'chast-2-akt-5', href: 'chast-2-akt-5.html', num: 'II.5', title: 'Акт V. Вавилон, карта мира и смерть', part: 'Часть II' },
    { id: 'posleslovie', href: 'posleslovie.html', num: 'Эп.', title: 'Послесловие. Судьба трагедии', part: 'Послесловие' }
  ];

  var memoryStore = {};

  function loadJSON(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (raw !== null) return JSON.parse(raw);
    } catch (e) {
      if (Object.prototype.hasOwnProperty.call(memoryStore, key)) {
        return memoryStore[key];
      }
    }
    return fallback;
  }

  function saveJSON(key, value) {
    memoryStore[key] = value;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* Хранилище недоступно — работаем в памяти текущей страницы */
    }
  }

  function escapeText(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getPrefs() {
    var saved = loadJSON(KEYS.prefs, {});
    var merged = {
      theme: ['paper', 'sepia', 'night'].indexOf(saved.theme) !== -1 ? saved.theme : DEFAULT_PREFS.theme,
      sizeIdx: typeof saved.sizeIdx === 'number' && saved.sizeIdx >= 0 && saved.sizeIdx < FONT_SIZES.length ? saved.sizeIdx : DEFAULT_PREFS.sizeIdx,
      font: saved.font === 'sans' ? 'sans' : 'serif',
      leading: saved.leading === 'relaxed' ? 'relaxed' : 'normal',
      measure: ['narrow', 'normal', 'wide'].indexOf(saved.measure) !== -1 ? saved.measure : 'normal',
      parallel: Boolean(saved.parallel)
    };
    return merged;
  }

  var prefs = getPrefs();
  var root = document.documentElement;
  var body = document.body;
  var pageId = body.getAttribute('data-page') || '';
  var pageKind = body.getAttribute('data-kind') || '';
  var pageTitle = body.getAttribute('data-title') || document.title;

  /* ---------- Уведомления ---------- */
  var toastEl = null;
  var toastTimer = null;

  function showToast(message, actionLabel, actionFn, duration) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = '';
    var span = document.createElement('span');
    span.textContent = message;
    toastEl.appendChild(span);
    if (actionLabel && typeof actionFn === 'function') {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = actionLabel;
      btn.addEventListener('click', function () {
        toastEl.classList.remove('is-visible');
        actionFn();
      });
      toastEl.appendChild(btn);
    }
    window.clearTimeout(toastTimer);
    window.requestAnimationFrame(function () {
      toastEl.classList.add('is-visible');
    });
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, duration || 2800);
  }

  /* ---------- Применение настроек чтения ---------- */
  function applyPrefs(updateExcerpts) {
    root.setAttribute('data-theme', prefs.theme);
    root.setAttribute('data-font', prefs.font);
    root.setAttribute('data-leading', prefs.leading);
    root.setAttribute('data-measure', prefs.measure);
    root.style.setProperty('--read-size', FONT_SIZES[prefs.sizeIdx] + 'px');

    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', prefs.theme === 'night' ? '#151311' : (prefs.theme === 'sepia' ? '#eae0cc' : '#f6f2e9'));
    }

    document.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-set-theme') === prefs.theme));
    });
    document.querySelectorAll('[data-set-font]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-set-font') === prefs.font));
    });
    document.querySelectorAll('[data-set-leading]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-set-leading') === prefs.leading));
    });
    document.querySelectorAll('[data-set-measure]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-set-measure') === prefs.measure));
    });

    var sizeVal = document.getElementById('pref-size-val');
    if (sizeVal) {
      sizeVal.textContent = String(FONT_SIZES[prefs.sizeIdx]).replace('.', ',') + ' пкс';
    }
    var decBtn = document.getElementById('pref-size-dec');
    var incBtn = document.getElementById('pref-size-inc');
    if (decBtn) decBtn.disabled = prefs.sizeIdx <= 0;
    if (incBtn) incBtn.disabled = prefs.sizeIdx >= FONT_SIZES.length - 1;

    var parCheck = document.getElementById('pref-parallel');
    if (parCheck) parCheck.checked = prefs.parallel;

    if (updateExcerpts) {
      var mode = prefs.parallel ? 'both' : 'ru';
      document.querySelectorAll('.excerpt[data-has-en="true"]').forEach(function (ex) {
        setExcerptView(ex, mode);
      });
    }
  }

  function updatePrefs(patch, updateExcerpts) {
    Object.keys(patch).forEach(function (k) {
      prefs[k] = patch[k];
    });
    saveJSON(KEYS.prefs, prefs);
    applyPrefs(updateExcerpts);
  }

  /* ---------- Фрагменты с оригиналом 1590 года ---------- */
  function setExcerptView(excerpt, mode) {
    excerpt.setAttribute('data-view', mode);
    excerpt.querySelectorAll('[data-excerpt-mode]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-excerpt-mode') === mode));
    });
  }

  function initExcerpts() {
    document.querySelectorAll('.excerpt').forEach(function (ex) {
      if (prefs.parallel && ex.getAttribute('data-has-en') === 'true') {
        setExcerptView(ex, 'both');
      }
      ex.querySelectorAll('[data-excerpt-mode]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          setExcerptView(ex, btn.getAttribute('data-excerpt-mode'));
        });
      });
      var copyBtn = ex.querySelector('[data-copy-excerpt]');
      if (copyBtn) {
        copyBtn.addEventListener('click', function () {
          var view = ex.getAttribute('data-view') || 'ru';
          var col = ex.querySelector(view === 'en' ? '.excerpt__col--en' : '.excerpt__col--ru');
          var label = ex.querySelector('.excerpt__label');
          var text = (col ? col.innerText.trim() : '') + (label ? '\n— Кристофер Марло, «Тамерлан Великий» (' + label.innerText.trim() + ')' : '');
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(function () {
              showToast('Цитата скопирована');
            }, function () {
              showToast('Не удалось скопировать автоматически');
            });
          } else {
            var ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            try {
              document.execCommand('copy');
              showToast('Цитата скопирована');
            } catch (e) {
              showToast('Выделите текст для копирования');
            }
            document.body.removeChild(ta);
          }
        });
      }
    });
  }

  /* ---------- Прогресс прочитанных глав ---------- */
  function getReadMap() {
    return loadJSON(KEYS.read, {});
  }

  function setChapterRead(id, isRead) {
    var map = getReadMap();
    if (isRead) {
      map[id] = Date.now();
    } else {
      delete map[id];
    }
    saveJSON(KEYS.read, map);
    syncProgressUI();
  }

  function syncProgressUI() {
    var map = getReadMap();
    var count = CHAPTERS.filter(function (ch) { return Boolean(map[ch.id]); }).length;
    var total = CHAPTERS.length;
    var pct = Math.round((count / total) * 100);

    document.querySelectorAll('[data-read-count]').forEach(function (el) {
      el.textContent = 'Прочитано ' + count + ' из ' + total + ' (' + pct + '%)';
    });
    document.querySelectorAll('[data-read-meter]').forEach(function (el) {
      el.style.width = pct + '%';
    });
    document.querySelectorAll('[data-chapter-link]').forEach(function (el) {
      var id = el.getAttribute('data-chapter-link');
      var done = Boolean(map[id]);
      el.classList.toggle('is-read', done);
      var status = el.querySelector('[data-chapter-status]');
      if (status) {
        status.textContent = done ? '✓ прочитано' : '';
      }
    });

    var markBtn = document.getElementById('mark-read-btn');
    if (markBtn && pageId) {
      var isDone = Boolean(map[pageId]);
      markBtn.setAttribute('aria-pressed', String(isDone));
      markBtn.classList.toggle('btn--ok', isDone);
      markBtn.classList.toggle('btn--ghost', !isDone);
      markBtn.textContent = isDone ? '✓ Глава прочитана' : 'Отметить прочитанной';
    }
  }

  /* ---------- Закладки ---------- */
  function getBookmarks() {
    var list = loadJSON(KEYS.bookmarks, []);
    return Array.isArray(list) ? list : [];
  }

  function saveBookmarks(list) {
    saveJSON(KEYS.bookmarks, list);
    syncBookmarksUI();
  }

  function toggleBookmark(item) {
    var list = getBookmarks();
    var idx = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].key === item.key) { idx = i; break; }
    }
    if (idx !== -1) {
      list.splice(idx, 1);
      saveBookmarks(list);
      showToast('Закладка удалена');
      return false;
    } else {
      list.unshift({
        key: item.key,
        href: item.href,
        title: item.title,
        kind: item.kind || 'Глава',
        note: '',
        createdAt: Date.now()
      });
      saveBookmarks(list);
      showToast('Сохранено в закладки', 'Открыть', function () {
        window.location.href = 'zakladki.html';
      });
      return true;
    }
  }

  function syncBookmarksUI() {
    var list = getBookmarks();
    var keySet = {};
    list.forEach(function (b) { keySet[b.key] = true; });

    document.querySelectorAll('[data-bm-count]').forEach(function (el) {
      if (list.length > 0) {
        el.textContent = String(list.length);
        el.hidden = false;
      } else {
        el.hidden = true;
      }
    });

    document.querySelectorAll('[data-bm-toggle]').forEach(function (btn) {
      var key = btn.getAttribute('data-bm-key');
      var saved = Boolean(keySet[key]);
      btn.classList.toggle('is-active', saved);
      btn.classList.toggle('is-saved', saved);
      btn.setAttribute('aria-pressed', String(saved));
      var svgPath = btn.querySelector('path[data-bm-fill]');
      if (svgPath) {
        svgPath.setAttribute('fill', saved ? 'currentColor' : 'none');
      }
      var label = btn.querySelector('[data-bm-label]');
      if (label) {
        label.textContent = saved ? 'В закладках' : 'В закладки';
      }
      if (btn.classList.contains('bm-inline')) {
        btn.title = saved ? 'Убрать сцену из закладок' : 'Сохранить сцену в закладки';
      }
    });

    document.querySelectorAll('[data-chapter-bm]').forEach(function (el) {
      var id = el.getAttribute('data-chapter-bm');
      var has = list.some(function (b) { return b.key === 'page:' + id || b.key.indexOf('sec:' + id + '#') === 0; });
      el.textContent = has ? '★ закладка' : '';
    });
  }

  function initBookmarkButtons() {
    document.querySelectorAll('[data-bm-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        toggleBookmark({
          key: btn.getAttribute('data-bm-key'),
          href: btn.getAttribute('data-bm-href'),
          title: btn.getAttribute('data-bm-title'),
          kind: btn.getAttribute('data-bm-kind') || 'Глава'
        });
      });
    });
  }

  /* ---------- Панели: настройки, оглавление, поиск ---------- */
  var settingsBtn = document.getElementById('settings-btn');
  var settingsPop = document.getElementById('settings-popover');
  var drawerBtn = document.getElementById('drawer-btn');
  var drawerClose = document.getElementById('drawer-close');
  var drawer = document.getElementById('toc-drawer');
  var backdrop = document.getElementById('ui-backdrop');
  var searchModal = document.getElementById('search-modal');
  var searchInput = document.getElementById('search-modal-input');
  var searchResults = document.getElementById('search-modal-results');
  var searchClose = document.getElementById('search-modal-close');
  var lastFocused = null;

  function closeSettings() {
    if (!settingsPop) return;
    settingsPop.hidden = true;
    if (settingsBtn) settingsBtn.setAttribute('aria-expanded', 'false');
  }

  function openDrawer() {
    if (!drawer || !backdrop) return;
    closeSettings();
    closeSearch();
    lastFocused = document.activeElement;
    backdrop.hidden = false;
    drawer.hidden = false;
    window.requestAnimationFrame(function () {
      backdrop.classList.add('is-open');
      drawer.classList.add('is-open');
    });
    if (drawerBtn) drawerBtn.setAttribute('aria-expanded', 'true');
    if (drawerClose) drawerClose.focus();
  }

  function closeDrawer() {
    if (!drawer || drawer.hidden) return;
    drawer.classList.remove('is-open');
    if (backdrop && (!searchModal || searchModal.hidden)) {
      backdrop.classList.remove('is-open');
    }
    if (drawerBtn) drawerBtn.setAttribute('aria-expanded', 'false');
    window.setTimeout(function () {
      drawer.hidden = true;
      if (backdrop && (!searchModal || searchModal.hidden)) backdrop.hidden = true;
    }, 230);
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  function openSearch() {
    if (!searchModal || !backdrop) {
      window.location.href = 'poisk.html';
      return;
    }
    closeSettings();
    closeDrawer();
    lastFocused = document.activeElement;
    backdrop.hidden = false;
    searchModal.hidden = false;
    window.requestAnimationFrame(function () {
      backdrop.classList.add('is-open');
      if (searchInput) searchInput.focus();
    });
    ensureSearchIndex(function () {
      renderSearchHits(searchInput ? searchInput.value : '', searchResults, 'all', 12);
    });
  }

  function closeSearch() {
    if (!searchModal || searchModal.hidden) return;
    searchModal.hidden = true;
    if (backdrop && (!drawer || drawer.hidden)) {
      backdrop.classList.remove('is-open');
      window.setTimeout(function () {
        if (!drawer || drawer.hidden) backdrop.hidden = true;
      }, 200);
    }
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  function initOverlays() {
    if (settingsBtn && settingsPop) {
      settingsBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var isOpen = !settingsPop.hidden;
        if (isOpen) {
          closeSettings();
        } else {
          settingsPop.hidden = false;
          settingsBtn.setAttribute('aria-expanded', 'true');
        }
      });
      document.addEventListener('click', function (e) {
        if (!settingsPop.hidden && !settingsPop.contains(e.target) && !settingsBtn.contains(e.target)) {
          closeSettings();
        }
      });
    }

    document.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        updatePrefs({ theme: btn.getAttribute('data-set-theme') });
      });
    });
    document.querySelectorAll('[data-set-font]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        updatePrefs({ font: btn.getAttribute('data-set-font') });
      });
    });
    document.querySelectorAll('[data-set-leading]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        updatePrefs({ leading: btn.getAttribute('data-set-leading') });
      });
    });
    document.querySelectorAll('[data-set-measure]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        updatePrefs({ measure: btn.getAttribute('data-set-measure') });
      });
    });

    var decBtn = document.getElementById('pref-size-dec');
    var incBtn = document.getElementById('pref-size-inc');
    if (decBtn) decBtn.addEventListener('click', function () {
      if (prefs.sizeIdx > 0) updatePrefs({ sizeIdx: prefs.sizeIdx - 1 });
    });
    if (incBtn) incBtn.addEventListener('click', function () {
      if (prefs.sizeIdx < FONT_SIZES.length - 1) updatePrefs({ sizeIdx: prefs.sizeIdx + 1 });
    });

    var parCheck = document.getElementById('pref-parallel');
    if (parCheck) parCheck.addEventListener('change', function () {
      updatePrefs({ parallel: parCheck.checked }, true);
    });

    var resetBtn = document.getElementById('pref-reset');
    if (resetBtn) resetBtn.addEventListener('click', function () {
      updatePrefs({
        theme: DEFAULT_PREFS.theme,
        sizeIdx: DEFAULT_PREFS.sizeIdx,
        font: DEFAULT_PREFS.font,
        leading: DEFAULT_PREFS.leading,
        measure: DEFAULT_PREFS.measure,
        parallel: DEFAULT_PREFS.parallel
      }, true);
      showToast('Настройки чтения сброшены');
    });

    if (drawerBtn) drawerBtn.addEventListener('click', openDrawer);
    if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
    if (backdrop) backdrop.addEventListener('click', function () {
      closeDrawer();
      closeSearch();
    });

    document.querySelectorAll('[data-open-search]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        if (pageId === 'poisk') return;
        e.preventDefault();
        openSearch();
      });
    });
    if (searchClose) searchClose.addEventListener('click', closeSearch);
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        renderSearchHits(searchInput.value, searchResults, 'all', 12);
      });
      searchInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && searchInput.value.trim()) {
          window.location.href = 'poisk.html?q=' + encodeURIComponent(searchInput.value.trim());
        }
      });
    }
  }

  /* ---------- Поиск по изданию ---------- */
  var indexLoading = false;
  var indexCallbacks = [];

  function ensureSearchIndex(cb) {
    if (Array.isArray(window.TAMBURLAINE_INDEX)) {
      cb(window.TAMBURLAINE_INDEX);
      return;
    }
    indexCallbacks.push(cb);
    if (indexLoading) return;
    indexLoading = true;
    var s = document.createElement('script');
    s.src = 'js/search-index.js';
    s.onload = function () {
      var data = Array.isArray(window.TAMBURLAINE_INDEX) ? window.TAMBURLAINE_INDEX : [];
      while (indexCallbacks.length) indexCallbacks.shift()(data);
    };
    s.onerror = function () {
      while (indexCallbacks.length) indexCallbacks.shift()([]);
    };
    document.head.appendChild(s);
  }

  function makeSnippet(text, query) {
    var lower = text.toLowerCase();
    var q = query.toLowerCase();
    var pos = lower.indexOf(q);
    if (pos === -1) {
      return escapeText(text.slice(0, 170)) + (text.length > 170 ? '…' : '');
    }
    var start = Math.max(0, pos - 72);
    var end = Math.min(text.length, pos + q.length + 108);
    var slice = text.slice(start, end);
    var rel = pos - start;
    var before = escapeText(slice.slice(0, rel));
    var match = escapeText(slice.slice(rel, rel + q.length));
    var after = escapeText(slice.slice(rel + q.length));
    return (start > 0 ? '…' : '') + before + '<mark>' + match + '</mark>' + after + (end < text.length ? '…' : '');
  }

  function highlightInline(text, query) {
    if (!query) return escapeText(text);
    var lower = text.toLowerCase();
    var q = query.toLowerCase();
    var pos = lower.indexOf(q);
    if (pos === -1) return escapeText(text);
    return escapeText(text.slice(0, pos)) + '<mark>' + escapeText(text.slice(pos, pos + q.length)) + '</mark>' + escapeText(text.slice(pos + q.length));
  }

  function renderSearchHits(rawQuery, container, scope, limit, countEl) {
    if (!container) return;
    var data = Array.isArray(window.TAMBURLAINE_INDEX) ? window.TAMBURLAINE_INDEX : [];
    var q = (rawQuery || '').trim();
    if (!q) {
      if (countEl) countEl.textContent = 'Введите слово, имя героя, город или строку оригинала.';
      container.innerHTML =
        '<div style="padding:18px 14px;color:var(--muted);font-size:13.5px;line-height:1.6;">' +
        'Попробуйте найти: ' +
        ['Зенократа', 'Персеполь', 'Баязид', 'три шатра', 'колесница', 'Дамаск', 'Persepolis', 'scourge of God']
          .map(function (term) {
            return '<button type="button" class="filter-tab" style="height:28px;padding:0 9px;margin:3px 4px 3px 0;font-size:12px;" data-quick-q="' + escapeText(term) + '">' + escapeText(term) + '</button>';
          }).join('') +
        '</div>';
      container.querySelectorAll('[data-quick-q]').forEach(function (b) {
        b.addEventListener('click', function () {
          var term = b.getAttribute('data-quick-q');
          var targetInput = pageId === 'poisk' ? document.getElementById('page-search-input') : searchInput;
          if (targetInput) {
            targetInput.value = term;
            targetInput.dispatchEvent(new Event('input'));
            targetInput.focus();
          }
        });
      });
      return;
    }

    var ql = q.toLowerCase();
    var terms = ql.split(/\s+/).filter(Boolean);
    var scored = [];

    data.forEach(function (entry) {
      if (scope && scope !== 'all' && entry.scope !== scope) return;
      var t = (entry.title || '').toLowerCase();
      var b = (entry.text || '').toLowerCase();
      var m = (entry.meta || '').toLowerCase();
      var ok = terms.every(function (w) {
        return t.indexOf(w) !== -1 || b.indexOf(w) !== -1 || m.indexOf(w) !== -1;
      });
      if (!ok) return;
      var score = 0;
      if (t.indexOf(ql) !== -1) score += 20;
      if (m.indexOf(ql) !== -1) score += 8;
      if (b.indexOf(ql) !== -1) score += 6;
      terms.forEach(function (w) {
        if (t.indexOf(w) !== -1) score += 5;
        if (b.indexOf(w) !== -1) score += 1;
      });
      scored.push({ entry: entry, score: score });
    });

    scored.sort(function (a, b) { return b.score - a.score; });

    if (countEl) {
      countEl.textContent = scored.length === 0
        ? 'Ничего не найдено по запросу «' + q + '».'
        : 'Найдено совпадений: ' + scored.length;
    }

    if (scored.length === 0) {
      container.innerHTML = '<div style="padding:26px 16px;text-align:center;color:var(--muted);font-size:14px;">По запросу «' + escapeText(q) + '» совпадений не найдено. Попробуйте более короткую основу слова.</div>';
      return;
    }

    var shown = limit ? scored.slice(0, limit) : scored;
    var primaryTerm = terms[0];
    container.innerHTML = shown.map(function (item) {
      var e = item.entry;
      var snip = makeSnippet(e.text || '', e.text.toLowerCase().indexOf(ql) !== -1 ? q : primaryTerm);
      return '<a class="search-hit" href="' + escapeText(e.href) + '">' +
        '<div class="search-hit__meta">' + escapeText(e.meta) + '</div>' +
        '<div class="search-hit__title">' + highlightInline(e.title, primaryTerm) + '</div>' +
        '<div class="search-hit__snippet">' + snip + '</div>' +
        '</a>';
    }).join('');
  }

  /* ---------- Всплывающие сноски и пояснения ---------- */
  function initNotePopovers() {
    var pop = document.createElement('div');
    pop.className = 'note-popover';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', 'Примечание');
    pop.hidden = true;
    pop.innerHTML =
      '<div class="note-popover__head"><span id="np-title">Примечание</span><button type="button" class="note-popover__close" aria-label="Закрыть">×</button></div>' +
      '<div class="note-popover__body" id="np-body"></div>';
    document.body.appendChild(pop);

    var npTitle = pop.querySelector('#np-title');
    var npBody = pop.querySelector('#np-body');
    var npClose = pop.querySelector('.note-popover__close');
    var activeTrigger = null;

    function hidePop() {
      pop.hidden = true;
      activeTrigger = null;
    }

    function showPop(trigger, title, htmlContent) {
      if (activeTrigger === trigger && !pop.hidden) {
        hidePop();
        return;
      }
      activeTrigger = trigger;
      npTitle.textContent = title;
      npBody.innerHTML = htmlContent;
      pop.hidden = false;

      var rect = trigger.getBoundingClientRect();
      var pw = pop.offsetWidth;
      var ph = pop.offsetHeight;
      var left = rect.left + rect.width / 2 - pw / 2;
      left = Math.max(12, Math.min(window.innerWidth - pw - 12, left));
      var top = rect.bottom + 10;
      if (top + ph > window.innerHeight - 12) {
        top = Math.max(12, rect.top - ph - 10);
      }
      pop.style.left = left + 'px';
      pop.style.top = top + 'px';
    }

    npClose.addEventListener('click', hidePop);
    document.addEventListener('click', function (e) {
      if (!pop.hidden && !pop.contains(e.target) && e.target !== activeTrigger) {
        hidePop();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !pop.hidden) hidePop();
    });
    window.addEventListener('scroll', function () {
      if (!pop.hidden) hidePop();
    }, { passive: true });

    document.querySelectorAll('a.fn-ref').forEach(function (link) {
      link.addEventListener('click', function (e) {
        var id = (link.getAttribute('href') || '').replace(/^#/, '');
        var li = id ? document.getElementById(id) : null;
        if (!li) return;
        e.preventDefault();
        var clone = li.cloneNode(true);
        var back = clone.querySelector('.fn-back');
        if (back) back.remove();
        showPop(link, 'Примечание ' + link.textContent.replace(/[\[\]]/g, ''), '<p>' + clone.innerHTML + '</p>');
      });
    });

    document.querySelectorAll('.gloss-term[data-note]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        var href = el.getAttribute('href');
        var bodyHtml = '<p>' + escapeText(el.getAttribute('data-note')) + '</p>';
        if (href) {
          bodyHtml += '<a class="note-popover__link" href="' + escapeText(href) + '">Открыть в словаре →</a>';
        }
        showPop(el, el.getAttribute('data-term') || el.textContent, bodyHtml);
      });
    });
  }

  /* ---------- Лента прогресса, «Наверх» и запоминание позиции ---------- */
  function initScrollTracking() {
    var bar = document.getElementById('progress-bar');
    var headerChapter = document.getElementById('header-chapter');
    var toTop = document.getElementById('to-top');
    var isReading = pageKind === 'chapter';
    var ticking = false;
    var saveTimer = null;
    var autoMarked = false;

    if (toTop) {
      toTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    if (isReading && pageId) {
      var scrolls = loadJSON(KEYS.scrolls, {});
      var prevRatio = typeof scrolls[pageId] === 'number' ? scrolls[pageId] : 0;
      if (!window.location.hash && prevRatio > 0.1 && prevRatio < 0.92) {
        window.setTimeout(function () {
          showToast('Вы остановились на ' + Math.round(prevRatio * 100) + '% главы', 'Вернуться', function () {
            var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
            window.scrollTo({ top: Math.round(maxScroll * prevRatio), behavior: 'smooth' });
          }, 5200);
        }, 500);
      }

      saveJSON(KEYS.last, {
        id: pageId,
        href: pageId + '.html',
        title: pageTitle,
        ratio: prevRatio,
        updatedAt: Date.now()
      });
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        var docH = document.documentElement.scrollHeight - window.innerHeight;
        var y = window.scrollY || window.pageYOffset || 0;
        var ratio = docH > 40 ? Math.max(0, Math.min(1, y / docH)) : 0;

        if (bar) bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
        if (headerChapter) headerChapter.classList.toggle('is-visible', y > 220);
        if (toTop) toTop.classList.toggle('is-visible', y > 520);

        if (isReading && pageId) {
          if (!autoMarked && docH > 200 && ratio >= 0.88) {
            autoMarked = true;
            var map = getReadMap();
            if (!map[pageId]) {
              setChapterRead(pageId, true);
            }
          }
          window.clearTimeout(saveTimer);
          saveTimer = window.setTimeout(function () {
            var sc = loadJSON(KEYS.scrolls, {});
            sc[pageId] = Number(ratio.toFixed(3));
            saveJSON(KEYS.scrolls, sc);
            saveJSON(KEYS.last, {
              id: pageId,
              href: pageId + '.html',
              title: pageTitle,
              ratio: Number(ratio.toFixed(3)),
              updatedAt: Date.now()
            });
          }, 280);
        }
        ticking = false;
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    var markBtn = document.getElementById('mark-read-btn');
    if (markBtn && pageId) {
      markBtn.addEventListener('click', function () {
        var map = getReadMap();
        var next = !map[pageId];
        setChapterRead(pageId, next);
        showToast(next ? 'Глава отмечена как прочитанная' : 'Отметка о прочтении снята');
      });
    }
  }

  /* ---------- Главная страница: продолжить чтение и фильтр оглавления ---------- */
  function initHomePage() {
    if (pageId !== 'index') return;

    var last = loadJSON(KEYS.last, null);
    var strip = document.getElementById('resume-strip');
    if (strip && last && last.href && last.title) {
      var titleEl = document.getElementById('resume-title');
      var metaEl = document.getElementById('resume-meta');
      var linkEl = document.getElementById('resume-link');
      var pct = Math.round((last.ratio || 0) * 100);
      if (titleEl) titleEl.textContent = last.title;
      if (metaEl) metaEl.textContent = pct > 5 ? 'Просмотрено примерно ' + pct + '% страницы' : 'Последняя открытая страница';
      if (linkEl) linkEl.setAttribute('href', last.href);
      strip.hidden = false;
    }

    var tabs = document.querySelectorAll('[data-toc-filter]');
    var groups = document.querySelectorAll('.toc-group[data-group]');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var target = tab.getAttribute('data-toc-filter');
        tabs.forEach(function (t) { t.setAttribute('aria-pressed', String(t === tab)); });
        groups.forEach(function (g) {
          g.hidden = target !== 'all' && g.getAttribute('data-group') !== target;
        });
      });
    });
  }

  /* ---------- Словарь героев и мест (personazhi.html) ---------- */
  function initDictionaryPage() {
    if (pageId !== 'personazhi') return;
    var input = document.getElementById('dict-search');
    var catBtns = document.querySelectorAll('[data-dict-cat]');
    var partBtns = document.querySelectorAll('[data-dict-part]');
    var sections = document.querySelectorAll('.dict-section');
    var empty = document.getElementById('dict-empty');
    var countEl = document.getElementById('dict-count');
    var activeCat = 'all';
    var activePart = 'all';

    function filter() {
      var q = (input ? input.value : '').trim().toLowerCase();
      var visibleTotal = 0;
      sections.forEach(function (sec) {
        var secCat = sec.getAttribute('data-cat');
        var catMatch = activeCat === 'all' || secCat === activeCat;
        var secVisible = 0;
        sec.querySelectorAll('.dict-card').forEach(function (card) {
          var parts = (card.getAttribute('data-parts') || '1 2').split(' ');
          var partMatch = activePart === 'all' || parts.indexOf(activePart) !== -1;
          var textMatch = !q || card.textContent.toLowerCase().indexOf(q) !== -1;
          var show = catMatch && partMatch && textMatch;
          card.hidden = !show;
          if (show) { secVisible++; visibleTotal++; }
        });
        sec.hidden = secVisible === 0;
      });
      if (empty) empty.hidden = visibleTotal > 0;
      if (countEl) countEl.textContent = 'Показано статей: ' + visibleTotal;
    }

    if (input) input.addEventListener('input', filter);
    catBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeCat = btn.getAttribute('data-dict-cat');
        catBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        filter();
      });
    });
    partBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activePart = btn.getAttribute('data-dict-part');
        partBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        filter();
      });
    });
    filter();
  }

  /* ---------- Страница закладок (zakladki.html) ---------- */
  function initBookmarksPage() {
    if (pageId !== 'zakladki') return;
    var listEl = document.getElementById('bm-page-list');
    var emptyEl = document.getElementById('bm-page-empty');
    var exportBtn = document.getElementById('bm-export-btn');
    var clearBtn = document.getElementById('bm-clear-progress');
    var gridEl = document.getElementById('progress-chapters-grid');
    var confirmArmed = false;
    var confirmTimer = null;

    function formatDate(ts) {
      try {
        return new Date(ts).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
      } catch (e) {
        return '';
      }
    }

    function renderBookmarks() {
      var list = getBookmarks();
      if (!listEl || !emptyEl) return;
      if (list.length === 0) {
        listEl.innerHTML = '';
        emptyEl.hidden = false;
        if (exportBtn) exportBtn.disabled = true;
        return;
      }
      emptyEl.hidden = true;
      if (exportBtn) exportBtn.disabled = false;
      listEl.innerHTML = '';

      list.forEach(function (bm) {
        var card = document.createElement('article');
        card.className = 'bm-card';
        card.innerHTML =
          '<div class="bm-card__head">' +
            '<div>' +
              '<div class="bm-card__kind">' + escapeText(bm.kind || 'Закладка') + '</div>' +
              '<h3 class="bm-card__title"><a href="' + escapeText(bm.href) + '">' + escapeText(bm.title) + '</a></h3>' +
            '</div>' +
            '<button type="button" class="btn btn--ghost btn--sm" data-del>Удалить</button>' +
          '</div>' +
          '<label class="sr-only">Личная заметка к закладке</label>' +
          '<textarea class="bm-card__note" placeholder="Добавьте заметку или выписку к этому месту — сохраняется автоматически…"></textarea>' +
          '<div class="bm-card__foot">' +
            '<span>Добавлено: ' + escapeText(formatDate(bm.createdAt)) + '</span>' +
            '<span data-saved-hint></span>' +
          '</div>';

        var ta = card.querySelector('textarea');
        var hint = card.querySelector('[data-saved-hint]');
        ta.value = bm.note || '';
        var t = null;
        ta.addEventListener('input', function () {
          window.clearTimeout(t);
          t = window.setTimeout(function () {
            var cur = getBookmarks();
            cur.forEach(function (x) { if (x.key === bm.key) x.note = ta.value; });
            saveBookmarks(cur);
            hint.textContent = 'Сохранено';
            window.setTimeout(function () { hint.textContent = ''; }, 1600);
          }, 260);
        });

        card.querySelector('[data-del]').addEventListener('click', function () {
          var cur = getBookmarks().filter(function (x) { return x.key !== bm.key; });
          saveBookmarks(cur);
          renderBookmarks();
          showToast('Закладка удалена');
        });

        listEl.appendChild(card);
      });
    }

    function renderProgressGrid() {
      if (!gridEl) return;
      var map = getReadMap();
      gridEl.innerHTML = '';
      CHAPTERS.forEach(function (ch) {
        var done = Boolean(map[ch.id]);
        var row = document.createElement('div');
        row.className = 'progress-item' + (done ? ' is-read' : '');
        row.innerHTML =
          '<a href="' + ch.href + '"><strong>' + escapeText(ch.num) + '</strong> · ' + escapeText(ch.title) + '</a>' +
          '<button type="button" class="btn btn--ghost btn--sm" aria-pressed="' + String(done) + '">' + (done ? '✓' : '○') + '</button>';
        row.querySelector('button').addEventListener('click', function () {
          setChapterRead(ch.id, !done);
          renderProgressGrid();
        });
        gridEl.appendChild(row);
      });
    }

    if (exportBtn) {
      exportBtn.addEventListener('click', function () {
        var list = getBookmarks();
        if (!list.length) return;
        var lines = ['Кристофер Марло — «Тамерлан Великий»', 'Закладки и читательские заметки', ''];
        list.forEach(function (bm, i) {
          lines.push((i + 1) + '. [' + (bm.kind || 'Закладка') + '] ' + bm.title);
          if (bm.note && bm.note.trim()) lines.push('   Заметка: ' + bm.note.trim());
          lines.push('   Дата: ' + formatDate(bm.createdAt));
          lines.push('');
        });
        var blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'tamerlan-velikiy-zametki.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('Файл с заметками сохранён');
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (!confirmArmed) {
          confirmArmed = true;
          clearBtn.textContent = 'Нажмите ещё раз для сброса';
          clearBtn.classList.add('btn--primary');
          clearBtn.classList.remove('btn--ghost');
          confirmTimer = window.setTimeout(function () {
            confirmArmed = false;
            clearBtn.textContent = 'Сбросить прогресс чтения';
            clearBtn.classList.remove('btn--primary');
            clearBtn.classList.add('btn--ghost');
          }, 4000);
          return;
        }
        window.clearTimeout(confirmTimer);
        confirmArmed = false;
        saveJSON(KEYS.read, {});
        saveJSON(KEYS.scrolls, {});
        saveJSON(KEYS.last, null);
        syncProgressUI();
        renderProgressGrid();
        clearBtn.textContent = 'Сбросить прогресс чтения';
        clearBtn.classList.remove('btn--primary');
        clearBtn.classList.add('btn--ghost');
        showToast('Прогресс чтения сброшен');
      });
    }

    renderBookmarks();
    renderProgressGrid();
  }

  /* ---------- Страница поиска (poisk.html) ---------- */
  function initSearchPage() {
    if (pageId !== 'poisk') return;
    var input = document.getElementById('page-search-input');
    var results = document.getElementById('page-search-results');
    var countEl = document.getElementById('page-search-count');
    var scopeBtns = document.querySelectorAll('[data-search-scope]');
    var scope = 'all';

    var params = new URLSearchParams(window.location.search);
    var initialQ = params.get('q') || '';
    if (input && initialQ) input.value = initialQ;

    function run() {
      renderSearchHits(input ? input.value : '', results, scope, 0, countEl);
    }

    ensureSearchIndex(run);
    if (input) {
      input.addEventListener('input', run);
      input.focus();
    }
    scopeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        scope = btn.getAttribute('data-search-scope');
        scopeBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        run();
      });
    });
  }

  /* ---------- Горячие клавиши ---------- */
  function initKeyboard() {
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeSettings();
        closeDrawer();
        closeSearch();
        return;
      }
      var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      var isTyping = tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable);
      if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === '/') {
        e.preventDefault();
        if (pageId === 'poisk') {
          var pi = document.getElementById('page-search-input');
          if (pi) pi.focus();
        } else {
          openSearch();
        }
      } else if (e.key === 'ArrowLeft' && pageKind === 'chapter') {
        var prev = document.querySelector('a[data-nav="prev"]');
        if (prev) window.location.href = prev.getAttribute('href');
      } else if (e.key === 'ArrowRight' && pageKind === 'chapter') {
        var next = document.querySelector('a[data-nav="next"]');
        if (next) window.location.href = next.getAttribute('href');
      } else if ((e.key === 'b' || e.key === 'и') && pageKind === 'chapter') {
        var bmBtn = document.getElementById('header-bm-btn');
        if (bmBtn) bmBtn.click();
      }
    });
  }

  /* ---------- Запуск ---------- */
  applyPrefs(false);
  initOverlays();
  initExcerpts();
  initBookmarkButtons();
  initNotePopovers();
  initScrollTracking();
  syncProgressUI();
  syncBookmarksUI();
  initHomePage();
  initDictionaryPage();
  initBookmarksPage();
  initSearchPage();
  initKeyboard();
})();
