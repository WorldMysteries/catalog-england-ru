/* «Ода соловью» — чтение, прогресс, закладка, темы, словарь.
   Один небольшой файл без зависимостей; всё хранится только в браузере. */

(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  /* ───────────── хранилище ───────────── */

  var store = {
    get: function (key, fallback) {
      try {
        var v = window.localStorage.getItem(key);
        return v === null ? fallback : v;
      } catch (e) {
        return fallback;
      }
    },
    set: function (key, value) {
      try {
        window.localStorage.setItem(key, String(value));
      } catch (e) {
        /* режим без хранилища: просто ничего не запоминаем */
      }
    }
  };

  /* Порядок чтения. Совпадает с оглавлением. */
  var CHAPTERS = [
    { id: 'strofa-1', full: 'Строфа I. Сердце болит', file: 'strofa-1.html' },
    { id: 'strofa-2', full: 'Строфа II. Вино и тёплый Юг', file: 'strofa-2.html' },
    { id: 'strofa-3', full: 'Строфа III. Здесь, где стонут люди', file: 'strofa-3.html' },
    { id: 'strofa-4', full: 'Строфа IV. На крыльях Поэзии', file: 'strofa-4.html' },
    { id: 'strofa-5', full: 'Строфа V. В бальзамической тьме', file: 'strofa-5.html' },
    { id: 'strofa-6', full: 'Строфа VI. Полувлюблён в Смерть', file: 'strofa-6.html' },
    { id: 'strofa-7', full: 'Строфа VII. Бессмертная птица', file: 'strofa-7.html' },
    { id: 'strofa-8', full: 'Строфа VIII. Прощай, прощай', file: 'strofa-8.html' },
    { id: 'solovey-i-legenda', full: 'Послесловие I. Соловей и легенда', file: 'solovey-i-legenda.html' },
    { id: 'o-perevodah', full: 'Послесловие II. О переводах и подстрочнике', file: 'o-perevodah.html' }
  ];

  var BY_ID = {};
  CHAPTERS.forEach(function (c) {
    BY_ID[c.id] = c;
  });

  var THEMES = ['night', 'paper', 'dusk'];
  var SIZES = [15, 16, 17, 18, 19, 20];

  /* ───────────── тема оформления ───────────── */

  var themeSelect = document.querySelector('[data-theme-select]');

  function applyTheme(theme) {
    if (THEMES.indexOf(theme) < 0) theme = 'night';
    root.setAttribute('data-theme', theme);
    if (themeSelect) themeSelect.value = theme;
  }

  applyTheme(store.get('keats.theme', 'night'));

  if (themeSelect) {
    themeSelect.addEventListener('change', function () {
      applyTheme(this.value);
      store.set('keats.theme', this.value);
    });
  }

  /* ───────────── размер шрифта ───────────── */

  var fontIndex = parseInt(store.get('keats.font', '2'), 10);
  if (isNaN(fontIndex) || fontIndex < 0 || fontIndex > SIZES.length - 1) fontIndex = 2;

  var smallerBtn = document.querySelector('[data-font-smaller]');
  var largerBtn = document.querySelector('[data-font-larger]');

  function applyFont() {
    root.style.fontSize = SIZES[fontIndex] + 'px';
    if (smallerBtn) smallerBtn.disabled = fontIndex === 0;
    if (largerBtn) largerBtn.disabled = fontIndex === SIZES.length - 1;
  }

  applyFont();

  if (smallerBtn) {
    smallerBtn.addEventListener('click', function () {
      if (fontIndex > 0) {
        fontIndex--;
        applyFont();
        store.set('keats.font', fontIndex);
      }
    });
  }

  if (largerBtn) {
    largerBtn.addEventListener('click', function () {
      if (fontIndex < SIZES.length - 1) {
        fontIndex++;
        applyFont();
        store.set('keats.font', fontIndex);
      }
    });
  }

  /* ───────────── показ оригинала ───────────── */

  var enBtn = document.querySelector('[data-toggle-en]');

  function renderEn() {
    if (!enBtn) return;
    var hidden = root.classList.contains('en-hidden');
    enBtn.setAttribute('aria-pressed', hidden ? 'false' : 'true');
    var label = enBtn.querySelector('[data-en-label]');
    if (label) label.textContent = hidden ? 'Показать оригинал' : 'Скрыть оригинал';
  }

  renderEn();

  if (enBtn) {
    enBtn.addEventListener('click', function () {
      var hidden = !root.classList.contains('en-hidden');
      root.classList.toggle('en-hidden', hidden);
      store.set('keats.showEn', hidden ? '0' : '1');
      renderEn();
    });
  }

  /* ───────────── прочитанные страницы ───────────── */

  function readProgress() {
    var arr;
    try {
      arr = JSON.parse(store.get('keats.progress', '[]'));
    } catch (e) {
      arr = [];
    }
    if (!Array.isArray(arr)) arr = [];
    return arr.filter(function (id) {
      return Object.prototype.hasOwnProperty.call(BY_ID, id);
    });
  }

  function saveProgress(arr) {
    store.set('keats.progress', JSON.stringify(arr));
  }

  function markRead(id) {
    var arr = readProgress();
    if (arr.indexOf(id) !== -1) return false;
    arr.push(id);
    saveProgress(arr);
    return true;
  }

  /* ───────────── страница строфы / послесловия ───────────── */

  var chapterId = document.body.getAttribute('data-chapter');
  var chapterEnd = document.querySelector('[data-chapter-end]');
  var readFlag = document.querySelector('[data-read-flag]');

  function showReadFlag() {
    if (readFlag) readFlag.classList.add('is-on');
  }

  if (chapterId && BY_ID[chapterId]) {
    var done = readProgress().indexOf(chapterId) !== -1;
    if (done) showReadFlag();

    if (chapterEnd) {
      var ticking = false;

      var checkEnd = function () {
        ticking = false;
        if (done) return;
        var doc = document.documentElement;
        var viewport = window.innerHeight || doc.clientHeight;
        var top = chapterEnd.getBoundingClientRect().top;
        if (top <= viewport * 0.92) {
          done = true;
          if (markRead(chapterId)) showReadFlag();
        }
      };

      var requestCheck = function () {
        if (ticking || done) return;
        ticking = true;
        if (window.requestAnimationFrame) {
          window.requestAnimationFrame(checkEnd);
        } else {
          window.setTimeout(checkEnd, 100);
        }
      };

      window.addEventListener('scroll', requestCheck, { passive: true });
      window.addEventListener('resize', requestCheck);

      if ('IntersectionObserver' in window) {
        try {
          var io = new IntersectionObserver(
            function (entries) {
              entries.forEach(function (entry) {
                if (!entry.isIntersecting || done) return;
                /* Отмечаем только после того, как читатель действительно двинулся по странице. */
                if (window.pageYOffset > 40) {
                  done = true;
                  if (markRead(chapterId)) showReadFlag();
                  io.disconnect();
                }
              });
            },
            { rootMargin: '0px 0px -8% 0px' }
          );
          io.observe(chapterEnd);
        } catch (e) {
          /* обойдёмся обработчиком прокрутки */
        }
      }
    }
  }

  /* ───────────── закладка ───────────── */

  var bookmarkButtons = Array.prototype.slice.call(document.querySelectorAll('[data-bookmark]'));

  function currentBookmark() {
    var b = store.get('keats.bookmark', '');
    return b && BY_ID[b] ? b : '';
  }

  function renderBookmark() {
    var bm = currentBookmark();
    bookmarkButtons.forEach(function (btn) {
      var on = btn.getAttribute('data-bookmark') === bm;
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      var star = btn.querySelector('.tool-star');
      if (star) star.textContent = on ? '★' : '☆';
      var label = btn.querySelector('[data-bookmark-label]');
      if (label) label.textContent = on ? 'В закладках' : 'Сохранить закладку';
    });
  }

  renderBookmark();

  bookmarkButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-bookmark');
      if (currentBookmark() === id) {
        store.set('keats.bookmark', '');
      } else {
        store.set('keats.bookmark', id);
      }
      renderBookmark();
    });
  });

  /* ───────────── оглавление: прогресс и «продолжить» ───────────── */

  function renderHomeState() {
    var state = document.querySelector('[data-reading-state]');
    if (!state) return;

    state.hidden = false;

    var doneIds = readProgress();
    var total = CHAPTERS.length;
    var count = 0;
    CHAPTERS.forEach(function (c) {
      if (doneIds.indexOf(c.id) !== -1) count++;
    });

    var next = null;
    for (var i = 0; i < CHAPTERS.length; i++) {
      if (doneIds.indexOf(CHAPTERS[i].id) === -1) {
        next = CHAPTERS[i];
        break;
      }
    }

    var resume = document.querySelector('[data-resume-link]');
    if (resume) {
      if (next) {
        resume.href = next.file;
        resume.textContent = (count === 0 ? 'Начать чтение: ' : 'Продолжить: ') + next.full;
      } else {
        resume.href = CHAPTERS[0].file;
        resume.textContent = 'Перечитать оду с начала';
      }
    }

    var track = document.querySelector('[data-progress-track]');
    var bar = document.querySelector('[data-progress-bar]');
    var text = document.querySelector('[data-progress-text]');
    var pct = total ? Math.round((count / total) * 100) : 0;

    if (track) track.setAttribute('aria-valuenow', String(count));
    if (bar) bar.style.width = pct + '%';
    if (text) text.textContent = 'Прочитано ' + count + ' из ' + total + ' страниц';

    var items = document.querySelectorAll('[data-toc-item]');
    Array.prototype.forEach.call(items, function (item) {
      var id = item.getAttribute('data-toc-item');
      var isRead = doneIds.indexOf(id) !== -1;
      item.classList.toggle('is-read', isRead);
      var dot = item.querySelector('[data-read-dot]');
      if (dot) dot.setAttribute('title', isRead ? 'Прочитано' : 'Не прочитано');
    });

    var bookmarkText = document.querySelector('[data-bookmark-text]');
    var bm = currentBookmark();
    if (bookmarkText) {
      bookmarkText.textContent = '';
      if (bm) {
        var link = document.createElement('a');
        link.href = BY_ID[bm].file;
        link.className = 'rs-resume';
        link.textContent = BY_ID[bm].full;
        bookmarkText.appendChild(link);
      } else {
        bookmarkText.textContent = 'Закладок пока нет';
      }
    }
  }

  renderHomeState();

  /* ───────────── полоса прогресса прокрутки ───────────── */

  var topBar = document.querySelector('[data-top-progress]');
  var barTicking = false;

  function updateTopBar() {
    barTicking = false;
    if (!topBar) return;
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var p = max > 0 ? (window.pageYOffset || doc.scrollTop) / max : 0;
    if (p < 0) p = 0;
    if (p > 1) p = 1;
    topBar.style.transform = 'scaleX(' + p + ')';
  }

  function onScroll() {
    if (barTicking) return;
    barTicking = true;
    if (window.requestAnimationFrame) {
      window.requestAnimationFrame(updateTopBar);
    } else {
      window.setTimeout(updateTopBar, 80);
    }
  }

  updateTopBar();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ───────────── словарь: поиск ───────────── */

  var filter = document.querySelector('[data-glossary-filter]');
  if (filter) {
    var tools = document.querySelector('[data-glossary-tools]');
    if (tools) tools.hidden = false;

    var entries = Array.prototype.slice.call(document.querySelectorAll('[data-glossary-item]'));
    var groups = Array.prototype.slice.call(document.querySelectorAll('[data-glossary-group]'));
    var countEl = document.querySelector('[data-glossary-count]');
    var resetBtn = document.querySelector('[data-glossary-reset]');
    var totalEntries = entries.length;

    var normalize = function (s) {
      return String(s || '').toLowerCase().replace(/ё/g, 'е');
    };

    var applyFilter = function () {
      var query = normalize(filter.value.trim());
      var shown = 0;

      entries.forEach(function (item) {
        var match = !query || normalize(item.textContent).indexOf(query) !== -1;
        item.hidden = !match;
        if (match) shown++;
      });

      groups.forEach(function (group) {
        var visible = group.querySelectorAll('[data-glossary-item]:not([hidden])').length;
        group.hidden = visible === 0;
      });

      if (countEl) {
        countEl.textContent = query
          ? 'Найдено: ' + shown + ' из ' + totalEntries
          : totalEntries + ' статей';
      }
      if (resetBtn) resetBtn.hidden = !query;
    };

    filter.addEventListener('input', applyFilter);

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        filter.value = '';
        applyFilter();
        filter.focus();
      });
    }
  }

  /* ───────────── клавиши ───────────── */

  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;

    var el = e.target || {};
    var tag = (el.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable) return;

    var code = e.code || '';
    var key = e.key ? e.key.toLowerCase() : '';

    if (code === 'KeyT' || key === 't') {
      var cur = root.getAttribute('data-theme') || 'night';
      var idx = THEMES.indexOf(cur);
      var nextTheme = THEMES[(idx + 1) % THEMES.length];
      applyTheme(nextTheme);
      store.set('keats.theme', nextTheme);
    } else if ((code === 'KeyO' || key === 'o') && enBtn) {
      enBtn.click();
    } else if ((code === 'KeyB' || key === 'b') && bookmarkButtons.length) {
      bookmarkButtons[0].click();
    }
  });

  /* ───────────── возврат со страницы «назад» ───────────── */

  window.addEventListener('pageshow', function (event) {
    if (!event.persisted) return;
    applyTheme(store.get('keats.theme', 'night'));
    renderBookmark();
    renderEn();
    renderHomeState();
    updateTopBar();
  });
})();
