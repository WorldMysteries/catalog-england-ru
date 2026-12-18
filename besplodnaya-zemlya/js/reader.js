/* ==========================================================================
   Универсальный модуль чтения (темы, шрифт, параллельный текст, закладки, сноски)
   ========================================================================== */
(function () {
  'use strict';

  var STORAGE_THEME = 'wl_theme';
  var STORAGE_SIZE = 'wl_font_size';
  var STORAGE_MODE = 'wl_lang_mode';
  var STORAGE_LINES = 'wl_show_lines';
  var STORAGE_NOTES = 'wl_show_notes';
  var STORAGE_BOOKMARK = 'wl_bookmark';
  var STORAGE_READ = 'wl_read_parts';

  var FONT_SIZES = [
    { px: '0.98rem', label: 'A' },
    { px: '1.125rem', label: 'A' },
    { px: '1.26rem', label: 'A' },
    { px: '1.4rem', label: 'A' }
  ];

  var PART_TITLES = {
    'part-1.html': 'Часть I. Погребение мертвого',
    'part-2.html': 'Часть II. Игра в шахматы',
    'part-3.html': 'Часть III. Огненная проповедь',
    'part-4.html': 'Часть IV. Смерть от воды',
    'part-5.html': 'Часть V. Что сказал гром'
  };

  function safeGet(key, fallback) {
    try {
      var val = window.localStorage.getItem(key);
      return val !== null ? val : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function safeSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (e) {
      /* ignore */
    }
  }

  function getCurrentPageName() {
    var path = window.location.pathname || '/';
    var parts = path.split('/');
    var last = parts[parts.length - 1];
    return last || 'index.html';
  }

  function showToast(msg) {
    var toast = document.getElementById('wl-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'wl-toast';
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('visible');
    window.clearTimeout(toast._timer);
    toast._timer = window.setTimeout(function () {
      toast.classList.remove('visible');
    }, 2400);
  }

  /* 1. Тема (Бумага / Сепия / Ночь) */
  function applyTheme(theme) {
    if (theme !== 'paper' && theme !== 'sepia' && theme !== 'night') {
      theme = 'paper';
    }
    document.documentElement.setAttribute('data-theme', theme);
    safeSet(STORAGE_THEME, theme);
    var buttons = document.querySelectorAll('[data-set-theme]');
    for (var i = 0; i < buttons.length; i++) {
      var isActive = buttons[i].getAttribute('data-set-theme') === theme;
      buttons[i].classList.toggle('active', isActive);
      buttons[i].setAttribute('aria-pressed', isActive ? 'true' : 'false');
    }
  }

  /* 2. Размер текста поэмы */
  function applyFontSize(index) {
    var idx = Math.max(0, Math.min(FONT_SIZES.length - 1, parseInt(index, 10) || 1));
    document.documentElement.style.setProperty('--poem-size', FONT_SIZES[idx].px);
    safeSet(STORAGE_SIZE, String(idx));
    var readout = document.getElementById('size-readout');
    if (readout) {
      readout.textContent = (idx + 1) + '/' + FONT_SIZES.length;
    }
  }

  /* 3. Режим языка (Русский / Параллельно / Оригинал) */
  function applyLangMode(mode) {
    if (mode !== 'ru' && mode !== 'parallel' && mode !== 'en') {
      mode = 'ru';
    }
    document.body.classList.remove('mode-ru', 'mode-parallel', 'mode-en');
    document.body.classList.add('mode-' + mode);
    safeSet(STORAGE_MODE, mode);
    var buttons = document.querySelectorAll('[data-set-mode]');
    for (var i = 0; i < buttons.length; i++) {
      var isActive = buttons[i].getAttribute('data-set-mode') === mode;
      buttons[i].classList.toggle('active', isActive);
      buttons[i].setAttribute('aria-pressed', isActive ? 'true' : 'false');
    }
  }

  /* 4. Показ номеров строк и сносок */
  function applyLinesVisibility(show) {
    document.body.classList.toggle('hide-lines', !show);
    safeSet(STORAGE_LINES, show ? '1' : '0');
    var btn = document.getElementById('toggle-lines');
    if (btn) {
      btn.classList.toggle('active', show);
      btn.setAttribute('aria-pressed', show ? 'true' : 'false');
    }
  }

  function applyNotesVisibility(show) {
    document.body.classList.toggle('hide-notes', !show);
    safeSet(STORAGE_NOTES, show ? '1' : '0');
    var btn = document.getElementById('toggle-notes');
    if (btn) {
      btn.classList.toggle('active', show);
      btn.setAttribute('aria-pressed', show ? 'true' : 'false');
    }
  }

  /* 5. Прогресс прокрутки */
  function initProgressBar() {
    var fill = document.getElementById('progress-fill');
    if (!fill) return;
    var ticking = false;
    function update() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      fill.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      if (ratio > 0.78) {
        markPartRead(getCurrentPageName());
      }
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
    update();
  }

  /* 6. Отметка прочитанных частей */
  function getReadParts() {
    try {
      var raw = safeGet(STORAGE_READ, '[]');
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function markPartRead(page) {
    if (!PART_TITLES[page]) return;
    var list = getReadParts();
    if (list.indexOf(page) === -1) {
      list.push(page);
      safeSet(STORAGE_READ, JSON.stringify(list));
    }
  }

  function hydrateIndexState() {
    var readList = getReadParts();
    var items = document.querySelectorAll('[data-toc-page]');
    for (var i = 0; i < items.length; i++) {
      var p = items[i].getAttribute('data-toc-page');
      var stateEl = items[i].querySelector('.toc-read-state');
      if (stateEl && readList.indexOf(p) !== -1) {
        stateEl.textContent = 'Прочитано';
      }
    }

    var banner = document.getElementById('continue-banner');
    if (!banner) return;
    try {
      var raw = safeGet(STORAGE_BOOKMARK, '');
      if (!raw) return;
      var bm = JSON.parse(raw);
      if (bm && bm.page && PART_TITLES[bm.page]) {
        var titleEl = document.getElementById('continue-title');
        var linkEl = document.getElementById('continue-link');
        if (titleEl) {
          titleEl.textContent = PART_TITLES[bm.page] + (bm.label ? ' — ' + bm.label : '');
        }
        if (linkEl) {
          linkEl.href = bm.page + (bm.id ? '#' + bm.id : '');
        }
        banner.classList.add('visible');
      }
    } catch (e) {
      /* ignore */
    }
  }

  /* 7. Закладки */
  function initBookmarks() {
    var currentPage = getCurrentPageName();
    var currentBm = null;
    try {
      currentBm = JSON.parse(safeGet(STORAGE_BOOKMARK, 'null'));
    } catch (e) {
      currentBm = null;
    }

    var btns = document.querySelectorAll('.stanza-bookmark');
    for (var i = 0; i < btns.length; i++) {
      (function (btn) {
        var stanza = btn.closest('.stanza');
        var id = stanza ? stanza.id : '';
        var label = btn.getAttribute('data-bookmark-label') || '';
        if (currentBm && currentBm.page === currentPage && currentBm.id === id) {
          btn.classList.add('saved');
          btn.setAttribute('aria-pressed', 'true');
        }
        btn.addEventListener('click', function () {
          var payload = {
            page: currentPage,
            id: id,
            label: label,
            ts: Date.now()
          };
          safeSet(STORAGE_BOOKMARK, JSON.stringify(payload));
          var all = document.querySelectorAll('.stanza-bookmark');
          for (var j = 0; j < all.length; j++) {
            all[j].classList.remove('saved');
            all[j].setAttribute('aria-pressed', 'false');
          }
          btn.classList.add('saved');
          btn.setAttribute('aria-pressed', 'true');
          showToast('Закладка сохранена' + (label ? ': ' + label : ''));
        });
      })(btns[i]);
    }
  }

  /* 8. Интерактивные сноски (правое поле + встроенный блок на мобильных/в параллельном виде) */
  function initFootnotes() {
    var notesMap = window.WL_NOTES || {};
    var marginBox = document.getElementById('margin-active-note');
    var marginEmpty = document.getElementById('margin-empty');
    var activeNoteId = null;

    function closeAllInline() {
      var openDrawers = document.querySelectorAll('.inline-note-drawer.open');
      for (var i = 0; i < openDrawers.length; i++) {
        openDrawers[i].classList.remove('open');
      }
      var refs = document.querySelectorAll('.fn-ref[aria-expanded="true"]');
      for (var j = 0; j < refs.length; j++) {
        refs[j].setAttribute('aria-expanded', 'false');
      }
      var quickBtns = document.querySelectorAll('.margin-quick-btn.active');
      for (var k = 0; k < quickBtns.length; k++) {
        quickBtns[k].classList.remove('active');
      }
    }

    function buildNoteMarkup(note) {
      var wrap = document.createElement('div');
      var head = document.createElement('div');
      head.className = 'note-card-head';

      var badge = document.createElement('span');
      badge.className = 'note-badge';
      badge.textContent = 'Примечание ' + note.label + ' · ' + note.lines;
      head.appendChild(badge);

      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'note-close';
      closeBtn.textContent = 'Скрыть';
      closeBtn.addEventListener('click', function () {
        closeAllInline();
        activeNoteId = null;
        if (marginBox) {
          marginBox.innerHTML = '';
          marginBox.hidden = true;
        }
        if (marginEmpty) {
          marginEmpty.hidden = false;
        }
      });
      head.appendChild(closeBtn);
      wrap.appendChild(head);

      var title = document.createElement('h4');
      title.className = 'note-title';
      title.textContent = note.title;
      wrap.appendChild(title);

      var origin = document.createElement('p');
      origin.className = 'note-origin';
      origin.textContent = note.source;
      wrap.appendChild(origin);

      var body = document.createElement('p');
      body.className = 'note-text';
      body.textContent = note.body;
      wrap.appendChild(body);

      var link = document.createElement('a');
      link.className = 'text-link';
      link.href = 'notes.html#' + note.id;
      link.textContent = 'Открыть в полном своде примечаний →';
      wrap.appendChild(link);

      return wrap;
    }

    function openNote(noteId, triggerEl) {
      var note = notesMap[noteId];
      if (!note) return;

      var isSame = activeNoteId === noteId;
      closeAllInline();
      if (isSame) {
        activeNoteId = null;
        if (marginBox) {
          marginBox.innerHTML = '';
          marginBox.hidden = true;
        }
        if (marginEmpty) marginEmpty.hidden = false;
        return;
      }

      activeNoteId = noteId;
      if (triggerEl && triggerEl.classList.contains('fn-ref')) {
        triggerEl.setAttribute('aria-expanded', 'true');
      }

      var matchingQuick = document.querySelector('.margin-quick-btn[data-note-id="' + noteId + '"]');
      if (matchingQuick) {
        matchingQuick.classList.add('active');
      }

      var useMargin = marginBox &&
        window.innerWidth > 1120 &&
        !document.body.classList.contains('mode-parallel');

      if (useMargin) {
        marginBox.innerHTML = '';
        var card = document.createElement('div');
        card.className = 'margin-note-card';
        card.appendChild(buildNoteMarkup(note));
        marginBox.appendChild(card);
        marginBox.hidden = false;
        if (marginEmpty) marginEmpty.hidden = true;
      } else {
        var hostStanza = triggerEl ? triggerEl.closest('.stanza') : null;
        if (!hostStanza) {
          var firstRef = document.querySelector('.fn-ref[data-note-id="' + noteId + '"]');
          hostStanza = firstRef ? firstRef.closest('.stanza') : null;
        }
        if (hostStanza) {
          var drawer = hostStanza.querySelector('.inline-note-drawer');
          if (!drawer) {
            drawer = document.createElement('div');
            drawer.className = 'inline-note-drawer';
            hostStanza.appendChild(drawer);
          }
          drawer.innerHTML = '';
          drawer.appendChild(buildNoteMarkup(note));
          drawer.classList.add('open');
        }
      }
    }

    var refs = document.querySelectorAll('[data-note-id]');
    for (var i = 0; i < refs.length; i++) {
      (function (el) {
        el.addEventListener('click', function () {
          var nid = el.getAttribute('data-note-id');
          openNote(nid, el);
        });
      })(refs[i]);
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeAllInline();
        activeNoteId = null;
        var drawer = document.getElementById('mobile-drawer');
        if (drawer && drawer.classList.contains('open')) {
          drawer.classList.remove('open');
          var mt = document.getElementById('menu-toggle');
          if (mt) mt.setAttribute('aria-expanded', 'false');
        }
      }
    });
  }

  /* 9. Подсветка якоря (строки или примечания) */
  function highlightHash() {
    if (!window.location.hash) return;
    var targetId = window.location.hash.slice(1);
    var el = document.getElementById(targetId);
    if (!el) return;
    if (el.classList.contains('stanza') || el.classList.contains('note-entry')) {
      el.classList.add('is-highlighted', 'is-target');
      window.setTimeout(function () {
        el.classList.remove('is-highlighted', 'is-target');
      }, 3600);
    }
  }

  /* 10. Клавиши навигации между частями */
  function initKeyboardNav() {
    var prev = document.querySelector('.pager-link.prev');
    var next = document.querySelector('.pager-link.next');
    if (!prev && !next) return;
    document.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowLeft' && prev && prev.href) {
        window.location.href = prev.href;
      } else if (e.key === 'ArrowRight' && next && next.href) {
        window.location.href = next.href;
      }
    });
  }

  /* 11. Мобильное меню */
  function initMobileMenu() {
    var toggle = document.getElementById('menu-toggle');
    var drawer = document.getElementById('mobile-drawer');
    if (!toggle || !drawer) return;
    toggle.addEventListener('click', function () {
      var open = drawer.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* 12. Обработка сбоев изображений */
  function initImageFallbacks() {
    var imgs = document.querySelectorAll('img[data-fallback]');
    for (var i = 0; i < imgs.length; i++) {
      (function (img) {
        img.addEventListener('error', function () {
          img.style.display = 'none';
          var fb = img.parentElement && img.parentElement.querySelector('.plate-fallback');
          if (fb) fb.style.display = 'block';
        });
      })(imgs[i]);
    }
  }

  /* 13. Фильтр и поиск на странице примечаний */
  function initNotesPage() {
    var container = document.getElementById('notes-list');
    if (!container || !window.WL_NOTES) return;
    var filterPart = 'all';
    var searchTerm = '';

    var entries = Object.keys(window.WL_NOTES).map(function (k) {
      return window.WL_NOTES[k];
    });

    function render() {
      container.innerHTML = '';
      var q = searchTerm.trim().toLowerCase();
      var matches = entries.filter(function (n) {
        var partOk = filterPart === 'all' || String(n.part) === filterPart;
        if (!partOk) return false;
        if (!q) return true;
        return (
          n.title.toLowerCase().indexOf(q) !== -1 ||
          n.body.toLowerCase().indexOf(q) !== -1 ||
          n.source.toLowerCase().indexOf(q) !== -1 ||
          n.lines.toLowerCase().indexOf(q) !== -1
        );
      });

      var empty = document.getElementById('notes-empty');
      if (empty) empty.classList.toggle('visible', matches.length === 0);

      for (var i = 0; i < matches.length; i++) {
        var n = matches[i];
        var article = document.createElement('article');
        article.className = 'note-entry';
        article.id = n.id;

        var ref = document.createElement('div');
        ref.className = 'note-entry-ref';
        ref.innerHTML = '<strong>Часть ' + ['I', 'II', 'III', 'IV', 'V'][n.part - 1] + ' · №' + n.label + '</strong>' + n.lines;

        var content = document.createElement('div');
        var h3 = document.createElement('h3');
        h3.className = 'note-entry-title';
        h3.textContent = n.title;

        var p = document.createElement('p');
        p.className = 'note-entry-body';
        p.textContent = n.body;

        var meta = document.createElement('div');
        meta.className = 'note-entry-meta';
        var srcSpan = document.createElement('span');
        srcSpan.textContent = n.source;
        var sep = document.createElement('span');
        sep.setAttribute('aria-hidden', 'true');
        sep.textContent = '·';
        var link = document.createElement('a');
        link.className = 'text-link';
        link.href = 'part-' + n.part + '.html';
        link.textContent = 'Перейти к части ' + ['I', 'II', 'III', 'IV', 'V'][n.part - 1] + ' →';

        meta.appendChild(srcSpan);
        meta.appendChild(sep);
        meta.appendChild(link);

        content.appendChild(h3);
        content.appendChild(p);
        content.appendChild(meta);

        article.appendChild(ref);
        article.appendChild(content);
        container.appendChild(article);
      }
      highlightHash();
    }

    var filterBtns = document.querySelectorAll('[data-notes-part]');
    for (var i = 0; i < filterBtns.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          filterPart = btn.getAttribute('data-notes-part') || 'all';
          for (var j = 0; j < filterBtns.length; j++) {
            filterBtns[j].classList.toggle('active', filterBtns[j] === btn);
          }
          render();
        });
      })(filterBtns[i]);
    }

    var searchInput = document.getElementById('notes-search');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        searchTerm = searchInput.value || '';
        render();
      });
    }

    render();
  }

  /* 14. Фильтр и поиск на странице словаря */
  function initGlossaryPage() {
    var list = document.getElementById('glossary-list');
    if (!list) return;
    var items = list.querySelectorAll('.note-entry[data-lang]');
    var filterLang = 'all';
    var query = '';

    function apply() {
      var q = query.trim().toLowerCase();
      var shown = 0;
      for (var i = 0; i < items.length; i++) {
        var el = items[i];
        var lang = el.getAttribute('data-lang');
        var langOk = filterLang === 'all' || lang === filterLang;
        var textOk = !q || el.textContent.toLowerCase().indexOf(q) !== -1;
        var visible = langOk && textOk;
        el.style.display = visible ? '' : 'none';
        if (visible) shown++;
      }
      var empty = document.getElementById('glossary-empty');
      if (empty) empty.classList.toggle('visible', shown === 0);
    }

    var btns = document.querySelectorAll('[data-gloss-lang]');
    for (var i = 0; i < btns.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          filterLang = btn.getAttribute('data-gloss-lang') || 'all';
          for (var j = 0; j < btns.length; j++) {
            btns[j].classList.toggle('active', btns[j] === btn);
          }
          apply();
        });
      })(btns[i]);
    }

    var input = document.getElementById('glossary-search');
    if (input) {
      input.addEventListener('input', function () {
        query = input.value || '';
        apply();
      });
    }
  }

  /* 15. Кнопка «Отметить как прочитанную» в конце части */
  function initMarkReadButton() {
    var btn = document.getElementById('mark-read-btn');
    if (!btn) return;
    var page = getCurrentPageName();
    function sync() {
      var isRead = getReadParts().indexOf(page) !== -1;
      btn.textContent = isRead ? 'Часть отмечена как прочитанная' : 'Отметить часть прочитанной';
      btn.classList.toggle('active', isRead);
    }
    btn.addEventListener('click', function () {
      markPartRead(page);
      sync();
      showToast('Прогресс чтения сохранён');
    });
    sync();
  }

  /* Инициализация */
  document.addEventListener('DOMContentLoaded', function () {
    applyTheme(safeGet(STORAGE_THEME, 'paper'));
    applyFontSize(safeGet(STORAGE_SIZE, '1'));
    applyLangMode(safeGet(STORAGE_MODE, 'ru'));
    applyLinesVisibility(safeGet(STORAGE_LINES, '1') !== '0');
    applyNotesVisibility(safeGet(STORAGE_NOTES, '1') !== '0');

    var themeBtns = document.querySelectorAll('[data-set-theme]');
    for (var i = 0; i < themeBtns.length; i++) {
      (function (b) {
        b.addEventListener('click', function () {
          applyTheme(b.getAttribute('data-set-theme'));
        });
      })(themeBtns[i]);
    }

    var modeBtns = document.querySelectorAll('[data-set-mode]');
    for (var m = 0; m < modeBtns.length; m++) {
      (function (b) {
        b.addEventListener('click', function () {
          applyLangMode(b.getAttribute('data-set-mode'));
        });
      })(modeBtns[m]);
    }

    var decBtn = document.getElementById('font-dec');
    var incBtn = document.getElementById('font-inc');
    if (decBtn) {
      decBtn.addEventListener('click', function () {
        var cur = parseInt(safeGet(STORAGE_SIZE, '1'), 10) || 1;
        applyFontSize(cur - 1);
      });
    }
    if (incBtn) {
      incBtn.addEventListener('click', function () {
        var cur = parseInt(safeGet(STORAGE_SIZE, '1'), 10) || 1;
        applyFontSize(cur + 1);
      });
    }

    var toggleLines = document.getElementById('toggle-lines');
    if (toggleLines) {
      toggleLines.addEventListener('click', function () {
        applyLinesVisibility(document.body.classList.contains('hide-lines'));
      });
    }

    var toggleNotes = document.getElementById('toggle-notes');
    if (toggleNotes) {
      toggleNotes.addEventListener('click', function () {
        applyNotesVisibility(document.body.classList.contains('hide-notes'));
      });
    }

    initMobileMenu();
    initProgressBar();
    initBookmarks();
    initFootnotes();
    initKeyboardNav();
    initImageFallbacks();
    initMarkReadButton();
    hydrateIndexState();
    initNotesPage();
    initGlossaryPage();
    highlightHash();
  });
})();
