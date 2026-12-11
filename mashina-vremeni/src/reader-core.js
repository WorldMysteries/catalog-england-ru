/* ==========================================================================
   «Машина времени» — логика чтения (без внешних библиотек)
   Темы, типографика, прогресс, закладки, примечания, фильтры справочников
   ========================================================================== */
(function () {
  'use strict';

  var STORAGE_PREFS = 'tm1895_prefs_v1';
  var STORAGE_PROGRESS = 'tm1895_progress_v1';
  var STORAGE_BOOKMARKS = 'tm1895_bookmarks_v1';
  var STORAGE_LAST = 'tm1895_last_v1';
  var STORAGE_JUMP = 'tm1895_jump_v1';

  var DEFAULT_PREFS = {
    theme: 'paper',
    scale: 100,
    font: 'serif',
    leading: 'normal',
    measure: 'normal'
  };

  var THEME_ORDER = ['paper', 'sepia', 'night'];
  var THEME_NAMES = {
    paper: 'Бумага',
    sepia: 'Сепия',
    night: 'Ночь'
  };

  var SCALE_MIN = 85;
  var SCALE_MAX = 135;
  var SCALE_STEP = 5;

  var toastTimer = null;
  var activeNoteBtn = null;
  var scrollTicking = false;
  var globalListenersBound = false;

  function readStorage(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      /* Хранилище может быть недоступно в строгом приватном режиме */
    }
  }

  function removeStorage(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (_) {}
  }

  function getPrefs() {
    var saved = readStorage(STORAGE_PREFS, {});
    return {
      theme: THEME_NAMES[saved.theme] ? saved.theme : DEFAULT_PREFS.theme,
      scale: clamp(Number(saved.scale) || DEFAULT_PREFS.scale, SCALE_MIN, SCALE_MAX),
      font: saved.font === 'sans' ? 'sans' : 'serif',
      leading: saved.leading === 'compact' || saved.leading === 'airy' ? saved.leading : 'normal',
      measure: saved.measure === 'narrow' || saved.measure === 'wide' ? saved.measure : 'normal'
    };
  }

  function clamp(num, min, max) {
    return Math.min(max, Math.max(min, num));
  }

  function applyPrefs(prefs) {
    var root = document.documentElement;
    if (prefs.theme === 'paper') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', prefs.theme);
    }
    if (prefs.font === 'serif') {
      root.removeAttribute('data-font');
    } else {
      root.setAttribute('data-font', prefs.font);
    }
    if (prefs.leading === 'normal') {
      root.removeAttribute('data-leading');
    } else {
      root.setAttribute('data-leading', prefs.leading);
    }
    if (prefs.measure === 'normal') {
      root.removeAttribute('data-measure');
    } else {
      root.setAttribute('data-measure', prefs.measure);
    }
    root.style.setProperty('--reading-scale', String((prefs.scale / 100).toFixed(2)));
    syncPrefsUI(prefs);
  }

  function saveAndApplyPrefs(partial) {
    var next = Object.assign(getPrefs(), partial);
    next.scale = clamp(Math.round(next.scale / SCALE_STEP) * SCALE_STEP, SCALE_MIN, SCALE_MAX);
    writeStorage(STORAGE_PREFS, next);
    applyPrefs(next);
    return next;
  }

  function syncPrefsUI(prefs) {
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
    var scaleEl = document.getElementById('scale-value');
    if (scaleEl) {
      scaleEl.textContent = prefs.scale + '%';
    }
    var decBtn = document.querySelector('[data-scale-step="-1"]');
    var incBtn = document.querySelector('[data-scale-step="1"]');
    if (decBtn) decBtn.disabled = prefs.scale <= SCALE_MIN;
    if (incBtn) incBtn.disabled = prefs.scale >= SCALE_MAX;
  }

  function getPageMeta() {
    var body = document.body;
    return {
      id: body.getAttribute('data-page-id') || 'index.html',
      kind: body.getAttribute('data-page-kind') || 'index',
      title: body.getAttribute('data-page-title') || document.title,
      prev: body.getAttribute('data-prev') || '',
      next: body.getAttribute('data-next') || ''
    };
  }

  function navigate(href) {
    if (!href) return;
    if (typeof window.__tmNavigate === 'function') {
      window.__tmNavigate(href);
    } else {
      window.location.href = href;
    }
  }

  function showToast(message) {
    var toast = document.getElementById('reader-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2200);
  }

  function getScrollRatio() {
    var doc = document.documentElement;
    var scrollTop = window.scrollY || doc.scrollTop || 0;
    var maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
    if (maxScroll <= 0) return 0;
    return clamp(scrollTop / maxScroll, 0, 1);
  }

  function findAnchorParagraph() {
    var paragraphs = document.querySelectorAll('.chapter-prose p[id]');
    if (!paragraphs.length) return null;
    var headerOffset = 92;
    var chosen = paragraphs[0];
    for (var i = 0; i < paragraphs.length; i++) {
      var rect = paragraphs[i].getBoundingClientRect();
      if (rect.top <= headerOffset + 24) {
        chosen = paragraphs[i];
      } else {
        break;
      }
    }
    var rawText = (chosen.textContent || '').replace(/◦/g, '').replace(/\s+/g, ' ').trim();
    var excerpt = rawText.length > 94 ? rawText.slice(0, 91).trim() + '…' : rawText;
    return { id: chosen.id, excerpt: excerpt };
  }

  function formatDate(ts) {
    try {
      var d = new Date(ts);
      return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
    } catch (_) {
      return '';
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ---- Закладки ---- */
  function getBookmarks() {
    var list = readStorage(STORAGE_BOOKMARKS, []);
    return Array.isArray(list) ? list : [];
  }

  function saveBookmarks(list) {
    writeStorage(STORAGE_BOOKMARKS, list);
  }

  function syncBookmarkUI() {
    var meta = getPageMeta();
    var bookmarks = getBookmarks();
    var hasOnPage = bookmarks.some(function (b) {
      return b.page === meta.id;
    });

    var quickBtn = document.getElementById('btn-bookmark-quick');
    if (quickBtn) {
      quickBtn.setAttribute('aria-pressed', String(hasOnPage));
      quickBtn.setAttribute(
        'title',
        hasOnPage ? 'Обновить закладку на текущей странице (B)' : 'Поставить закладку здесь (B)'
      );
      quickBtn.setAttribute(
        'aria-label',
        hasOnPage ? 'Обновить или снять закладку' : 'Поставить закладку'
      );
    }

    var badge = document.getElementById('bookmark-count');
    if (badge) {
      if (bookmarks.length > 0) {
        badge.textContent = String(bookmarks.length);
        badge.hidden = false;
      } else {
        badge.hidden = true;
      }
    }

    var listEl = document.getElementById('bookmarks-list');
    var emptyEl = document.getElementById('bookmarks-empty');
    if (!listEl || !emptyEl) return;

    if (bookmarks.length === 0) {
      listEl.innerHTML = '';
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    listEl.innerHTML = bookmarks
      .map(function (item) {
        var metaBits = [];
        if (typeof item.pct === 'number' && item.pct > 0) {
          metaBits.push(item.pct + '%');
        }
        if (item.createdAt) {
          metaBits.push(formatDate(item.createdAt));
        }
        var target = item.anchor ? item.page + '#' + item.anchor : item.page;
        return (
          '<li class="bookmark-item">' +
          '<a class="bookmark-go" href="' +
          escapeHtml(target) +
          '" data-bm-page="' +
          escapeHtml(item.page) +
          '" data-bm-anchor="' +
          escapeHtml(item.anchor || '') +
          '" data-bm-ratio="' +
          escapeHtml(String(item.ratio || 0)) +
          '">' +
          '<span class="bookmark-item-title">' +
          escapeHtml(item.title) +
          '</span>' +
          (item.excerpt
            ? '<span class="bookmark-item-excerpt">' + escapeHtml(item.excerpt) + '</span>'
            : '') +
          (metaBits.length
            ? '<span class="bookmark-item-meta">' + escapeHtml(metaBits.join(' · ')) + '</span>'
            : '') +
          '</a>' +
          '<button type="button" class="bookmark-del" data-bm-remove="' +
          escapeHtml(item.id) +
          '" aria-label="Удалить закладку" title="Удалить">×</button>' +
          '</li>'
        );
      })
      .join('');
  }

  function addOrToggleBookmark(forceAdd) {
    var meta = getPageMeta();
    var bookmarks = getBookmarks();
    var ratio = getScrollRatio();
    var pct = Math.round(ratio * 100);
    var anchorInfo = findAnchorParagraph();
    var anchorId = anchorInfo ? anchorInfo.id : '';
    var excerpt = anchorInfo ? anchorInfo.excerpt : '';

    var existingIdx = bookmarks.findIndex(function (b) {
      return b.page === meta.id && b.anchor === anchorId;
    });

    if (existingIdx !== -1 && !forceAdd) {
      bookmarks.splice(existingIdx, 1);
      saveBookmarks(bookmarks);
      syncBookmarkUI();
      showToast('Закладка снята');
      return;
    }

    if (existingIdx !== -1) {
      bookmarks.splice(existingIdx, 1);
    }

    var entry = {
      id: meta.id + '::' + (anchorId || String(pct)) + '::' + Date.now(),
      page: meta.id,
      title: meta.title,
      anchor: anchorId,
      excerpt: excerpt,
      ratio: Number(ratio.toFixed(4)),
      pct: pct,
      createdAt: Date.now()
    };

    bookmarks.unshift(entry);
    if (bookmarks.length > 30) {
      bookmarks = bookmarks.slice(0, 30);
    }
    saveBookmarks(bookmarks);
    syncBookmarkUI();
    showToast('Закладка сохранена' + (pct > 0 ? ' (' + pct + '%)' : ''));
  }

  function removeBookmark(id) {
    var next = getBookmarks().filter(function (b) {
      return b.id !== id;
    });
    saveBookmarks(next);
    syncBookmarkUI();
    showToast('Закладка удалена');
  }

  /* ---- Прогресс чтения ---- */
  function getProgressMap() {
    var map = readStorage(STORAGE_PROGRESS, {});
    return map && typeof map === 'object' ? map : {};
  }

  function updateProgressBarAndSave() {
    var meta = getPageMeta();
    var ratio = getScrollRatio();
    var pct = Math.round(ratio * 100);

    var fill = document.getElementById('progress-fill');
    var track = document.getElementById('progress-track');
    if (fill) {
      fill.style.width = (meta.kind === 'chapter' ? pct : 0) + '%';
    }
    if (track) {
      track.setAttribute('aria-valuenow', String(meta.kind === 'chapter' ? pct : 0));
    }

    var toTop = document.getElementById('btn-to-top');
    if (toTop) {
      toTop.classList.toggle('is-visible', (window.scrollY || 0) > 540);
    }

    if (meta.kind !== 'chapter') return;

    var map = getProgressMap();
    var prev = map[meta.id] || { maxPct: 0, ratio: 0, done: false };
    var nextDone = prev.done || pct >= 88;
    map[meta.id] = {
      maxPct: Math.max(prev.maxPct || 0, pct),
      pct: pct,
      ratio: Number(ratio.toFixed(4)),
      done: nextDone,
      updatedAt: Date.now()
    };
    writeStorage(STORAGE_PROGRESS, map);

    var anchorInfo = findAnchorParagraph();
    writeStorage(STORAGE_LAST, {
      page: meta.id,
      title: meta.title,
      ratio: Number(ratio.toFixed(4)),
      pct: pct,
      anchor: anchorInfo ? anchorInfo.id : '',
      updatedAt: Date.now()
    });

    syncReadToggleButton(nextDone);
  }

  function syncReadToggleButton(isDone) {
    var btn = document.getElementById('btn-mark-read');
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(Boolean(isDone)));
    btn.textContent = isDone ? '✓ Глава прочитана' : 'Отметить как прочитанную';
  }

  function toggleChapterRead() {
    var meta = getPageMeta();
    if (meta.kind !== 'chapter') return;
    var map = getProgressMap();
    var prev = map[meta.id] || { maxPct: 0, pct: 0, ratio: 0, done: false };
    var nextDone = !prev.done;
    map[meta.id] = Object.assign({}, prev, {
      done: nextDone,
      maxPct: nextDone ? 100 : prev.pct || 0,
      updatedAt: Date.now()
    });
    writeStorage(STORAGE_PROGRESS, map);
    syncReadToggleButton(nextDone);
    showToast(nextDone ? 'Отмечено как прочитанное' : 'Отметка о прочтении снята');
  }

  function renderIndexProgress() {
    var links = document.querySelectorAll('[data-toc-page]');
    if (!links.length) return;

    var map = getProgressMap();
    var doneCount = 0;

    links.forEach(function (link) {
      var page = link.getAttribute('data-toc-page');
      var badge = link.querySelector('.toc-status');
      var entry = map[page];
      if (!badge) return;
      if (entry && entry.done) {
        doneCount += 1;
        badge.textContent = 'прочитано';
        badge.className = 'toc-status toc-status--done';
        badge.hidden = false;
      } else if (entry && entry.pct >= 4) {
        badge.textContent = entry.pct + '%';
        badge.className = 'toc-status toc-status--reading';
        badge.hidden = false;
      } else {
        badge.hidden = true;
      }
    });

    var statsEl = document.getElementById('toc-stats-text');
    var resetBtn = document.getElementById('btn-reset-progress');
    var total = links.length;
    if (statsEl) {
      statsEl.textContent =
        doneCount > 0 ? 'Прочитано ' + doneCount + ' из ' + total : total + ' страниц чтения';
    }
    if (resetBtn) {
      var hasAny = Object.keys(map).length > 0 || Boolean(readStorage(STORAGE_LAST, null));
      resetBtn.hidden = !hasAny;
    }

    var resumeBar = document.getElementById('resume-bar');
    var last = readStorage(STORAGE_LAST, null);
    if (resumeBar) {
      if (last && last.page && last.title) {
        var titleEl = document.getElementById('resume-title');
        var pctEl = document.getElementById('resume-pct');
        var goBtn = document.getElementById('resume-link');
        if (titleEl) titleEl.textContent = last.title;
        if (pctEl) pctEl.textContent = last.pct > 0 ? '· ' + last.pct + '%' : '· начало';
        if (goBtn) {
          goBtn.setAttribute('href', last.anchor ? last.page + '#' + last.anchor : last.page);
          goBtn.setAttribute('data-resume-page', last.page);
          goBtn.setAttribute('data-resume-anchor', last.anchor || '');
          goBtn.setAttribute('data-resume-ratio', String(last.ratio || 0));
        }
        resumeBar.hidden = false;
      } else {
        resumeBar.hidden = true;
      }
    }
  }

  function applyPendingJumpOrHash() {
    var meta = getPageMeta();
    var jump = readStorage(STORAGE_JUMP, null);
    if (jump && jump.page === meta.id) {
      removeStorage(STORAGE_JUMP);
      window.setTimeout(function () {
        if (jump.anchor) {
          var target = document.getElementById(jump.anchor);
          if (target) {
            revealAndPulse(target);
            return;
          }
        }
        if (typeof jump.ratio === 'number' && jump.ratio > 0) {
          var maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          window.scrollTo({ top: Math.round(maxScroll * jump.ratio), behavior: 'smooth' });
        }
      }, 60);
      return;
    }

    var hash = window.location.hash ? window.location.hash.slice(1) : '';
    if (hash && hash.indexOf('.html') === -1) {
      var hashTarget = document.getElementById(decodeURIComponent(hash));
      if (hashTarget) {
        window.setTimeout(function () {
          revealAndPulse(hashTarget);
        }, 60);
      }
    }
  }

  function revealAndPulse(el) {
    if (el.hidden) {
      resetGlossaryFilters();
    }
    var isSection = el.tagName === 'SECTION' || el.id === 'toc';
    el.scrollIntoView({ behavior: 'smooth', block: isSection ? 'start' : 'center' });
    if (isSection) return;
    el.classList.remove('is-highlighted');
    void el.offsetWidth;
    el.classList.add('is-highlighted');
    window.setTimeout(function () {
      el.classList.remove('is-highlighted');
    }, 2400);
  }

  /* ---- Всплывающие панели ---- */
  function closePopovers(exceptId) {
    ['popover-settings', 'popover-bookmarks'].forEach(function (id) {
      if (id === exceptId) return;
      var panel = document.getElementById(id);
      var btn = document.querySelector('[aria-controls="' + id + '"]');
      if (panel) panel.hidden = true;
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  }

  function togglePopover(panelId) {
    var panel = document.getElementById(panelId);
    var btn = document.querySelector('[aria-controls="' + panelId + '"]');
    if (!panel || !btn) return;
    var willOpen = panel.hidden;
    closePopovers(willOpen ? panelId : null);
    closeNotePopover();
    panel.hidden = !willOpen;
    btn.setAttribute('aria-expanded', String(willOpen));
    if (willOpen && panelId === 'popover-bookmarks') {
      syncBookmarkUI();
    }
  }

  function setDrawerOpen(isOpen) {
    var drawer = document.getElementById('mobile-drawer');
    var backdrop = document.getElementById('drawer-backdrop');
    var btn = document.getElementById('btn-menu');
    if (!drawer || !backdrop) return;
    if (isOpen) {
      closePopovers();
      closeNotePopover();
    }
    drawer.hidden = !isOpen;
    backdrop.hidden = !isOpen;
    if (btn) btn.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  /* ---- Inline примечания ---- */
  function closeNotePopover() {
    var pop = document.getElementById('note-popover');
    if (pop) pop.hidden = true;
    if (activeNoteBtn) {
      activeNoteBtn.setAttribute('aria-expanded', 'false');
      activeNoteBtn = null;
    }
  }

  function openNotePopover(btn) {
    var pop = document.getElementById('note-popover');
    if (!pop) return;
    if (activeNoteBtn === btn && !pop.hidden) {
      closeNotePopover();
      return;
    }
    closePopovers();
    closeNotePopover();

    var term = btn.getAttribute('data-note-term') || btn.textContent.trim();
    var text = btn.getAttribute('data-note-text') || '';
    var ref = btn.getAttribute('data-note-ref') || '';

    var termEl = document.getElementById('note-popover-term');
    var bodyEl = document.getElementById('note-popover-body');
    var linkEl = document.getElementById('note-popover-link');

    if (termEl) termEl.textContent = term;
    if (bodyEl) bodyEl.textContent = text;
    if (linkEl) {
      if (ref) {
        linkEl.setAttribute('href', 'geroi-i-mesta.html#' + ref);
        linkEl.hidden = false;
      } else {
        linkEl.hidden = true;
      }
    }

    pop.hidden = false;
    activeNoteBtn = btn;
    btn.setAttribute('aria-expanded', 'true');
    positionNotePopover(btn, pop);
  }

  function positionNotePopover(btn, pop) {
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var rect = btn.getBoundingClientRect();
    var popRect = pop.getBoundingClientRect();
    var margin = 12;

    if (vw < 540) {
      pop.style.left = margin + 'px';
      pop.style.right = margin + 'px';
      pop.style.top = 'auto';
      pop.style.bottom = margin + 'px';
      return;
    }

    pop.style.right = 'auto';
    pop.style.bottom = 'auto';

    var left = rect.left + rect.width / 2 - popRect.width / 2;
    left = clamp(left, margin, vw - popRect.width - margin);

    var spaceBelow = vh - rect.bottom;
    var top;
    if (spaceBelow >= popRect.height + 16) {
      top = rect.bottom + 10;
    } else {
      top = Math.max(66, rect.top - popRect.height - 10);
    }

    pop.style.left = Math.round(left) + 'px';
    pop.style.top = Math.round(top) + 'px';
  }

  /* ---- Словарь (geroi-i-mesta.html) ---- */
  function resetGlossaryFilters() {
    var search = document.getElementById('glossary-search');
    if (search) search.value = '';
    document.querySelectorAll('[data-filter-cat]').forEach(function (tab) {
      tab.setAttribute('aria-pressed', String(tab.getAttribute('data-filter-cat') === 'all'));
    });
    filterGlossary();
  }

  function filterGlossary() {
    var entries = document.querySelectorAll('.glossary-entry');
    if (!entries.length) return;
    var search = document.getElementById('glossary-search');
    var query = search ? search.value.trim().toLowerCase() : '';
    var activeTab = document.querySelector('[data-filter-cat][aria-pressed="true"]');
    var cat = activeTab ? activeTab.getAttribute('data-filter-cat') : 'all';

    var visibleTotal = 0;
    document.querySelectorAll('.glossary-group').forEach(function (group) {
      var groupCat = group.getAttribute('data-group-cat');
      var groupVisible = 0;
      group.querySelectorAll('.glossary-entry').forEach(function (item) {
        var matchesCat = cat === 'all' || groupCat === cat;
        var haystack = (item.textContent || '').toLowerCase();
        var matchesQuery = !query || haystack.indexOf(query) !== -1;
        var show = matchesCat && matchesQuery;
        item.hidden = !show;
        if (show) {
          groupVisible += 1;
          visibleTotal += 1;
        }
      });
      group.hidden = groupVisible === 0;
    });

    var empty = document.getElementById('glossary-empty');
    if (empty) empty.hidden = visibleTotal > 0;
  }

  /* ---- Шкала времени (hronologiya.html) ---- */
  function filterTimeline(era) {
    document.querySelectorAll('[data-filter-era]').forEach(function (tab) {
      tab.setAttribute('aria-pressed', String(tab.getAttribute('data-filter-era') === era));
    });
    document.querySelectorAll('.timeline-item').forEach(function (item) {
      item.hidden = era !== 'all' && item.getAttribute('data-era') !== era;
    });
  }

  /* ---- Глобальное делегирование событий ---- */
  function handleClick(e) {
    var target = e.target;
    if (!(target instanceof Element)) return;

    var themeBtn = target.closest('[data-set-theme]');
    if (themeBtn) {
      var nextTheme = themeBtn.getAttribute('data-set-theme');
      saveAndApplyPrefs({ theme: nextTheme });
      return;
    }

    var fontBtn = target.closest('[data-set-font]');
    if (fontBtn) {
      saveAndApplyPrefs({ font: fontBtn.getAttribute('data-set-font') });
      return;
    }

    var leadingBtn = target.closest('[data-set-leading]');
    if (leadingBtn) {
      saveAndApplyPrefs({ leading: leadingBtn.getAttribute('data-set-leading') });
      return;
    }

    var measureBtn = target.closest('[data-set-measure]');
    if (measureBtn) {
      saveAndApplyPrefs({ measure: measureBtn.getAttribute('data-set-measure') });
      return;
    }

    var scaleBtn = target.closest('[data-scale-step]');
    if (scaleBtn) {
      var step = Number(scaleBtn.getAttribute('data-scale-step')) || 0;
      var cur = getPrefs();
      saveAndApplyPrefs({ scale: cur.scale + step * SCALE_STEP });
      return;
    }

    if (target.closest('#btn-reset-prefs')) {
      writeStorage(STORAGE_PREFS, DEFAULT_PREFS);
      applyPrefs(DEFAULT_PREFS);
      showToast('Настройки чтения сброшены');
      return;
    }

    if (target.closest('#btn-settings')) {
      togglePopover('popover-settings');
      return;
    }

    if (target.closest('#btn-bookmarks')) {
      togglePopover('popover-bookmarks');
      return;
    }

    if (target.closest('#btn-bookmark-quick')) {
      addOrToggleBookmark(false);
      return;
    }

    if (target.closest('#btn-bookmark-add-here')) {
      addOrToggleBookmark(true);
      return;
    }

    if (target.closest('#btn-clear-bookmarks')) {
      if (getBookmarks().length > 0) {
        saveBookmarks([]);
        syncBookmarkUI();
        showToast('Все закладки очищены');
      }
      return;
    }

    var removeBmBtn = target.closest('[data-bm-remove]');
    if (removeBmBtn) {
      removeBookmark(removeBmBtn.getAttribute('data-bm-remove'));
      return;
    }

    var goBm = target.closest('[data-bm-page]');
    if (goBm) {
      var bmPage = goBm.getAttribute('data-bm-page');
      var bmAnchor = goBm.getAttribute('data-bm-anchor');
      var bmRatio = Number(goBm.getAttribute('data-bm-ratio')) || 0;
      closePopovers();
      if (bmPage === getPageMeta().id) {
        e.preventDefault();
        if (bmAnchor && document.getElementById(bmAnchor)) {
          revealAndPulse(document.getElementById(bmAnchor));
        } else {
          var maxS = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          window.scrollTo({ top: Math.round(maxS * bmRatio), behavior: 'smooth' });
        }
      } else {
        writeStorage(STORAGE_JUMP, { page: bmPage, anchor: bmAnchor, ratio: bmRatio });
        if (typeof window.__tmNavigate === 'function') {
          e.preventDefault();
          navigate(bmAnchor ? bmPage + '#' + bmAnchor : bmPage);
        }
      }
      return;
    }

    var resumeLink = target.closest('[data-resume-page]');
    if (resumeLink) {
      var rPage = resumeLink.getAttribute('data-resume-page');
      var rAnchor = resumeLink.getAttribute('data-resume-anchor');
      var rRatio = Number(resumeLink.getAttribute('data-resume-ratio')) || 0;
      writeStorage(STORAGE_JUMP, { page: rPage, anchor: rAnchor, ratio: rRatio });
      return;
    }

    if (target.closest('#btn-reset-progress')) {
      removeStorage(STORAGE_PROGRESS);
      removeStorage(STORAGE_LAST);
      renderIndexProgress();
      showToast('История чтения очищена');
      return;
    }

    if (target.closest('#btn-mark-read')) {
      toggleChapterRead();
      return;
    }

    if (target.closest('#btn-chapter-bookmark')) {
      addOrToggleBookmark(true);
      return;
    }

    if (target.closest('#btn-menu')) {
      var drawer = document.getElementById('mobile-drawer');
      setDrawerOpen(drawer ? drawer.hidden : true);
      return;
    }

    if (target.closest('#btn-drawer-close') || target.closest('#drawer-backdrop')) {
      setDrawerOpen(false);
      return;
    }

    if (target.closest('.popover-close[data-close-popover]')) {
      closePopovers();
      return;
    }

    if (target.closest('#btn-note-close')) {
      closeNotePopover();
      return;
    }

    if (target.closest('#btn-to-top')) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    var noteBtn = target.closest('.note-ref');
    if (noteBtn) {
      e.preventDefault();
      openNotePopover(noteBtn);
      return;
    }

    var catTab = target.closest('[data-filter-cat]');
    if (catTab) {
      document.querySelectorAll('[data-filter-cat]').forEach(function (t) {
        t.setAttribute('aria-pressed', String(t === catTab));
      });
      filterGlossary();
      return;
    }

    var eraTab = target.closest('[data-filter-era]');
    if (eraTab) {
      filterTimeline(eraTab.getAttribute('data-filter-era'));
      return;
    }

    if (target.closest('#mobile-drawer a')) {
      setDrawerOpen(false);
      return;
    }

    if (!target.closest('.popover') && !target.closest('.header-tools')) {
      closePopovers();
    }
    if (!target.closest('#note-popover') && !target.closest('.note-ref')) {
      closeNotePopover();
    }
  }

  function handleInput(e) {
    if (e.target && e.target.id === 'glossary-search') {
      filterGlossary();
    }
  }

  function handleScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(function () {
      scrollTicking = false;
      updateProgressBarAndSave();
      if (activeNoteBtn) {
        var pop = document.getElementById('note-popover');
        if (pop && !pop.hidden && window.innerWidth >= 540) {
          positionNotePopover(activeNoteBtn, pop);
        }
      }
    });
  }

  function handleResize() {
    if (activeNoteBtn) {
      var pop = document.getElementById('note-popover');
      if (pop && !pop.hidden) {
        positionNotePopover(activeNoteBtn, pop);
      }
    }
  }

  function handleKeydown(e) {
    if (e.key === 'Escape') {
      closePopovers();
      closeNotePopover();
      setDrawerOpen(false);
      return;
    }

    var tag = document.activeElement ? document.activeElement.tagName : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    var meta = getPageMeta();
    if (e.key === 'ArrowRight' && meta.next) {
      navigate(meta.next);
    } else if (e.key === 'ArrowLeft' && meta.prev) {
      navigate(meta.prev);
    } else if (e.key === 'b' || e.key === 'B' || e.key === 'и' || e.key === 'И') {
      if (meta.kind === 'chapter') {
        addOrToggleBookmark(false);
      }
    } else if (e.key === 't' || e.key === 'T' || e.key === 'е' || e.key === 'Е') {
      var current = getPrefs().theme;
      var next = THEME_ORDER[(THEME_ORDER.indexOf(current) + 1) % THEME_ORDER.length];
      saveAndApplyPrefs({ theme: next });
      showToast('Тема: ' + THEME_NAMES[next]);
    }
  }

  function bindGlobalListeners() {
    if (globalListenersBound) return;
    globalListenersBound = true;
    document.addEventListener('click', handleClick);
    document.addEventListener('input', handleInput);
    document.addEventListener('keydown', handleKeydown);
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
  }

  function init() {
    bindGlobalListeners();
    activeNoteBtn = null;
    closePopovers();
    closeNotePopover();
    setDrawerOpen(false);
    applyPrefs(getPrefs());
    syncBookmarkUI();

    var meta = getPageMeta();
    if (meta.kind === 'chapter') {
      var progress = getProgressMap()[meta.id];
      syncReadToggleButton(Boolean(progress && progress.done));
      var last = readStorage(STORAGE_LAST, null);
      if (!last || last.page !== meta.id) {
        writeStorage(STORAGE_LAST, {
          page: meta.id,
          title: meta.title,
          ratio: 0,
          pct: 0,
          anchor: '',
          updatedAt: Date.now()
        });
      }
    }

    renderIndexProgress();
    updateProgressBarAndSave();
    applyPendingJumpOrHash();
  }

  window.TimeMachineReader = {
    init: init,
    revealAndPulse: revealAndPulse
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
