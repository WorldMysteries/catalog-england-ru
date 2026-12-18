/* «Озимандия» — общие сценарии сайта.
   Настройки чтения, оглавление, прогресс, закладки, поиск, заметки, всплывающие окна. */
(function () {
  'use strict';

  var KEY = 'ozymandias:v1';

  var PAGES = [
    { id: 'ozymandias', n: '01', url: './ozymandias.html', title: 'Текст', full: 'Озимандия: текст, перевод, комментарии' },
    { id: 'razbor', n: '02', url: './razbor.html', title: 'Разбор', full: 'Разбор по строкам' },
    { id: 'forma', n: '03', url: './forma.html', title: 'Форма', full: 'Форма: сонет, размер, рифма' },
    { id: 'obrazy', n: '04', url: './obrazy.html', title: 'Образы', full: 'Образы и смыслы' },
    { id: 'istoriya', n: '05', url: './istoriya.html', title: 'История', full: 'История создания и публикации' },
    { id: 'kontekst', n: '06', url: './kontekst.html', title: 'Контекст', full: 'Контекст: Озимандия, Египет, Диодор' },
    { id: 'shelley', n: '07', url: './shelley.html', title: 'Автор', full: 'Перси Биш Шелли' },
    { id: 'perevody', n: '08', url: './perevody.html', title: 'Переводы', full: 'Русские переводы: сравнение' },
    { id: 'slovar', n: '09', url: './slovar.html', title: 'Словарь', full: 'Словарь сонета' },
    { id: 'hronologiya', n: '10', url: './hronologiya.html', title: 'Хронология', full: 'Хронология' },
    { id: 'istochniki', n: '11', url: './istochniki.html', title: 'Источники', full: 'Источники и литература' }
  ];

  var SIZES = { 1: 0.88, 2: 0.94, 3: 1, 4: 1.1, 5: 1.22 };
  var THEME_COLORS = { paper: '#f4efe6', sepia: '#ecdfc6', night: '#16130f' };
  var prefersDark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);

  /* ---------- Хранилище ---------- */
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  var state = load();
  var DEFAULTS = {
    theme: prefersDark ? 'night' : 'paper',
    font: 'serif', size: 3, lh: 2, width: 2,
    mode: 'parallel', tr: 'bryusov', pod: false, nums: true
  };
  var saved = state.settings || {};
  state.settings = {};
  Object.keys(DEFAULTS).forEach(function (k) {
    state.settings[k] = saved[k] !== undefined ? saved[k] : DEFAULTS[k];
  });
  state.read = state.read || {};
  state.bookmarks = state.bookmarks || [];
  state.last = state.last || null;

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* приватный режим — работаем без сохранения */ }
  }

  function pageById(id) {
    for (var i = 0; i < PAGES.length; i++) if (PAGES[i].id === id) return PAGES[i];
    return null;
  }
  function pageIndex(id) {
    for (var i = 0; i < PAGES.length; i++) if (PAGES[i].id === id) return i;
    return -1;
  }

  var page = document.body.getAttribute('data-page') || '';
  var isReadingPage = pageIndex(page) >= 0;
  var all = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- Настройки ---------- */
  function applySettings() {
    var d = document.documentElement, s = state.settings;
    d.setAttribute('data-theme', s.theme);
    d.setAttribute('data-font', s.font);
    d.setAttribute('data-size', s.size);
    d.setAttribute('data-lh', s.lh);
    d.setAttribute('data-width', s.width);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEME_COLORS[s.theme] || THEME_COLORS.paper);
  }

  function syncSettingsUI() {
    var s = state.settings;
    all('[data-set-theme]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-set-theme') === s.theme)); });
    all('[data-set-font]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-set-font') === s.font)); });
    all('[data-set-lh]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-set-lh') === +s.lh)); });
    all('[data-set-width]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-set-width') === +s.width)); });
    all('[data-size-out]').forEach(function (el) { el.textContent = Math.round((SIZES[s.size] || 1) * 100) + '%'; });
  }

  function setSetting(key, value) {
    state.settings[key] = value;
    applySettings();
    syncSettingsUI();
    save();
    document.dispatchEvent(new CustomEvent('oz:settings', { detail: { key: key, value: value } }));
  }

  function resetSettings() {
    Object.keys(DEFAULTS).forEach(function (k) { state.settings[k] = DEFAULTS[k]; });
    applySettings();
    syncSettingsUI();
    save();
    document.dispatchEvent(new CustomEvent('oz:settings', { detail: { key: 'reset' } }));
  }

  /* ---------- Панели ---------- */
  var PANELS_HTML =
    '<div class="panel" id="panel-settings" role="dialog" aria-label="Настройки чтения" hidden>' +
      '<div class="panel__head"><h2>Настройки чтения</h2><button class="iconbtn" type="button" data-close aria-label="Закрыть">×</button></div>' +
      '<fieldset class="field"><legend>Тема</legend><div class="opts">' +
        '<button class="opt" type="button" data-set-theme="paper"><i></i>Бумага</button>' +
        '<button class="opt" type="button" data-set-theme="sepia"><i></i>Пергамент</button>' +
        '<button class="opt" type="button" data-set-theme="night"><i></i>Ночь</button>' +
      '</div></fieldset>' +
      '<fieldset class="field"><legend>Размер текста</legend><div class="size-ctl">' +
        '<button class="opt" type="button" data-size-step="-1" aria-label="Уменьшить текст">−</button>' +
        '<output data-size-out>100%</output>' +
        '<button class="opt" type="button" data-size-step="1" aria-label="Увеличить текст">+</button>' +
      '</div></fieldset>' +
      '<fieldset class="field"><legend>Шрифт</legend><div class="opts">' +
        '<button class="opt" type="button" data-set-font="serif">Антиква</button>' +
        '<button class="opt" type="button" data-set-font="sans">Гротеск</button>' +
      '</div></fieldset>' +
      '<fieldset class="field"><legend>Интерлиньяж</legend><div class="opts">' +
        '<button class="opt" type="button" data-set-lh="1">Плотный</button>' +
        '<button class="opt" type="button" data-set-lh="2">Обычный</button>' +
        '<button class="opt" type="button" data-set-lh="3">Воздушный</button>' +
      '</div></fieldset>' +
      '<fieldset class="field"><legend>Ширина колонки</legend><div class="opts">' +
        '<button class="opt" type="button" data-set-width="1">Узкая</button>' +
        '<button class="opt" type="button" data-set-width="2">Обычная</button>' +
        '<button class="opt" type="button" data-set-width="3">Широкая</button>' +
      '</div></fieldset>' +
      '<p class="panel__hint"><kbd>←</kbd> <kbd>→</kbd> — соседние страницы · <kbd>/</kbd> — поиск · <kbd>b</kbd> — закладка · <kbd>t</kbd> — тема · <kbd>Esc</kbd> — закрыть</p>' +
      '<button class="opt panel__reset" type="button" data-reset>Сбросить настройки</button>' +
    '</div>' +
    '<div class="panel panel--search" id="panel-search" role="dialog" aria-label="Поиск по изданию" hidden>' +
      '<div class="panel__head"><h2>Поиск по изданию</h2><button class="iconbtn" type="button" data-close aria-label="Закрыть">×</button></div>' +
      '<input class="search-input" type="search" id="search-input" placeholder="Строка, слово, имя…" autocomplete="off" spellcheck="false">' +
      '<p class="search-meta" id="search-meta">Например: despair, Брюсов, Examiner, песок</p>' +
      '<ul class="search-results" id="search-results"></ul>' +
    '</div>' +
    '<div class="panel" id="panel-bookmarks" role="dialog" aria-label="Закладки" hidden>' +
      '<div class="panel__head"><h2>Закладки</h2><button class="iconbtn" type="button" data-close aria-label="Закрыть">×</button></div>' +
      '<div id="bookmarks-body"></div>' +
    '</div>' +
    '<dialog class="zoom" aria-label="Увеличенное изображение">' +
      '<button class="zoom-close" type="button" data-close aria-label="Закрыть">×</button>' +
      '<figure><img alt=""><figcaption></figcaption></figure>' +
    '</dialog>';

  var openPanelName = null;

  function closePanels() {
    all('.panel').forEach(function (p) { p.hidden = true; });
    openPanelName = null;
  }
  function openPanel(name) {
    closePopover();
    closeRail();
    if (openPanelName === name) { closePanels(); return; }
    closePanels();
    var p = document.getElementById('panel-' + name);
    if (!p) return;
    p.hidden = false;
    openPanelName = name;
    if (name === 'search') {
      var input = document.getElementById('search-input');
      if (input) { input.focus(); input.select(); }
    }
  }

  /* ---------- Оглавление и прогресс ---------- */
  function renderRail() {
    var rail = document.getElementById('rail');
    if (!rail) return;
    var html =
      '<div class="rail__head"><p class="rail__title">Оглавление</p>' +
      '<button class="iconbtn rail__close" type="button" data-close aria-label="Закрыть оглавление">×</button></div>' +
      '<nav><ol class="rail__list">';
    PAGES.forEach(function (p) {
      html += '<li><a href="' + p.url + '" data-page-link="' + p.id + '"><span class="rail__n">' + p.n + '</span><span>' + p.title + '</span></a></li>';
    });
    html += '</ol></nav><div class="rail__foot"><div class="rail__bar"><i></i></div><span data-progress-text></span></div>';
    rail.innerHTML = html;
    all('[data-page-link]', rail).forEach(function (a) {
      if (a.getAttribute('data-page-link') === page) a.setAttribute('aria-current', 'page');
    });
  }

  function updateProgressUI() {
    var done = PAGES.filter(function (p) { return !!state.read[p.id]; }).length;
    all('[data-progress-text]').forEach(function (el) { el.textContent = 'Прочитано ' + done + ' из ' + PAGES.length; });
    all('.rail__bar i').forEach(function (el) { el.style.setProperty('--p', (done / PAGES.length * 100) + '%'); });
    all('[data-page-link]').forEach(function (a) { a.classList.toggle('is-read', !!state.read[a.getAttribute('data-page-link')]); });
    all('.toc li[data-page]').forEach(function (li) { li.classList.toggle('is-read', !!state.read[li.getAttribute('data-page')]); });
  }

  function markRead(id) {
    if (state.read[id]) return;
    state.read[id] = true;
    save();
    updateProgressUI();
  }

  function openRail() {
    var rail = document.getElementById('rail');
    if (!rail) return;
    closePanels();
    closePopover();
    rail.classList.add('is-open');
    document.body.classList.add('rail-open');
  }
  function closeRail() {
    var rail = document.getElementById('rail');
    if (!rail) return;
    rail.classList.remove('is-open');
    document.body.classList.remove('rail-open');
  }

  /* ---------- Прокрутка ---------- */
  var readbar = document.querySelector('.readbar');
  var tocLinks = [];
  var tocTargets = [];
  var ticking = false;
  var saveTimer = null;

  function onScrollFrame() {
    ticking = false;
    var doc = document.documentElement;
    var max = doc.scrollHeight - doc.clientHeight;
    var y = window.scrollY || doc.scrollTop || 0;
    var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 1;
    if (readbar) readbar.style.setProperty('--p', (p * 100).toFixed(1) + '%');

    if (isReadingPage) {
      if (p >= 0.92) markRead(page);
      if (y > 160 && p < 0.97) {
        clearTimeout(saveTimer);
        saveTimer = setTimeout(function () {
          state.last = { page: page, y: Math.round(y) };
          save();
        }, 500);
      }
    }

    if (tocTargets.length) {
      var line = y + 120;
      var cur = 0;
      for (var i = 0; i < tocTargets.length; i++) {
        var t = tocTargets[i];
        if (t && t.getBoundingClientRect().top + y <= line) cur = i;
      }
      tocLinks.forEach(function (a, i) { a.classList.toggle('is-active', i === cur); });
    }
  }
  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScrollFrame);
    }
  }

  function initPageToc() {
    var side = document.querySelector('.side');
    if (!side) return;
    tocLinks = all('a[href^="#"]', side);
    tocTargets = tocLinks.map(function (a) {
      return document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
    });
    function syncOpen() {
      if (window.innerWidth < 1320) side.removeAttribute('open');
      else side.setAttribute('open', '');
    }
    syncOpen();
    var t = null;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(syncOpen, 200); });
    onScrollFrame();
  }

  /* ---------- Закладки ---------- */
  function isBookmarked(id) { return state.bookmarks.indexOf(id) >= 0; }

  function toggleBookmark(id) {
    if (!pageById(id)) return;
    var i = state.bookmarks.indexOf(id);
    if (i >= 0) state.bookmarks.splice(i, 1);
    else state.bookmarks.push(id);
    save();
    renderBookmarks();
  }

  function renderBookmarks() {
    var body = document.getElementById('bookmarks-body');
    if (body) {
      if (!state.bookmarks.length) {
        body.innerHTML = '<p class="bookmarks-empty">Закладок пока нет. Отметьте нужную страницу кнопкой «В закладки» — или клавишей <kbd>b</kbd>.</p>';
      } else {
        body.innerHTML = '<ul class="bookmarks-list">' + state.bookmarks.map(function (id) {
          var p = pageById(id);
          if (!p) return '';
          return '<li><a href="' + p.url + '"><span>' + p.n + '</span><span>' + p.title + '</span></a>' +
            '<button class="iconbtn" type="button" data-unbookmark="' + p.id + '" aria-label="Убрать из закладок: ' + p.title + '">×</button></li>';
        }).join('') + '</ul>';
      }
    }
    all('[data-bookmark]').forEach(function (b) {
      var on = isBookmarked(b.getAttribute('data-bookmark'));
      b.setAttribute('aria-pressed', String(on));
      var label = b.querySelector('[data-bookmark-label]');
      if (label) label.textContent = on ? 'В закладках' : 'В закладки';
    });
    all('[data-bookmark-count]').forEach(function (el) {
      el.hidden = !state.bookmarks.length;
      el.textContent = String(state.bookmarks.length);
    });
  }

  /* ---------- Поиск ---------- */
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function highlight(text, terms) {
    var lower = text.toLowerCase();
    var pos = -1;
    terms.forEach(function (t) {
      var i = lower.indexOf(t);
      if (i >= 0 && (pos < 0 || i < pos)) pos = i;
    });
    var start = Math.max(0, pos - 60);
    var snippet = (start > 0 ? '…' : '') + text.slice(start, start + 190).trim() + (start + 190 < text.length ? '…' : '');
    var out = esc(snippet);
    terms.forEach(function (t) {
      if (!t) return;
      var re = new RegExp('(' + esc(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
      out = out.replace(re, '<mark>$1</mark>');
    });
    return out;
  }

  function runSearch(q) {
    var INDEX = window.OZ_SEARCH_INDEX || [];
    var list = document.getElementById('search-results');
    var meta = document.getElementById('search-meta');
    if (!list || !meta) return;
    q = q.trim().toLowerCase().replace(/ё/g, 'е');
    if (q.length < 2) {
      list.innerHTML = '';
      meta.textContent = 'Например: despair, Брюсов, Examiner, песок';
      return;
    }
    var terms = q.split(/\s+/).filter(Boolean);
    var found = [];
    INDEX.forEach(function (it) {
      var title = String(it[2] || '');
      var kicker = String(it[1] || '');
      var text = String(it[3] || '');
      var hay = (title + ' ' + kicker + ' ' + text).toLowerCase().replace(/ё/g, 'е');
      var score = 0;
      for (var i = 0; i < terms.length; i++) {
        var t = terms[i];
        var at = hay.indexOf(t);
        if (at < 0) return;
        score += 1;
        if (title.toLowerCase().replace(/ё/g, 'е').indexOf(t) >= 0) score += 12;
        else if (kicker.toLowerCase().replace(/ё/g, 'е').indexOf(t) >= 0) score += 5;
      }
      found.push({ it: it, score: score });
    });
    found.sort(function (a, b) { return b.score - a.score; });
    var top = found.slice(0, 14);
    if (!top.length) {
      list.innerHTML = '';
      meta.textContent = 'Ничего не найдено. Попробуйте другое слово.';
      return;
    }
    meta.textContent = 'Найдено: ' + found.length + (found.length % 10 === 1 && found.length % 100 !== 11 ? ' совпадение' : ' совпадений');
    list.innerHTML = top.map(function (f) {
      var it = f.it;
      return '<li><a href="' + esc(it[0]) + '"><small>' + esc(it[1]) + '</small><b>' + esc(it[2]) + '</b>' +
        (it[3] ? '<span>' + highlight(String(it[3]), terms) + '</span>' : '') + '</a></li>';
    }).join('');
  }

  /* ---------- Заметки во всплывающем окне ---------- */
  var pop = null;
  var popTrigger = null;

  function closePopover() {
    if (pop && pop.parentNode) pop.parentNode.removeChild(pop);
    pop = null;
    if (popTrigger) popTrigger.removeAttribute('aria-expanded');
    popTrigger = null;
  }

  function positionPopover(trigger) {
    var r = trigger.getBoundingClientRect();
    var vw = document.documentElement.clientWidth;
    var vh = window.innerHeight;
    var y = window.scrollY || document.documentElement.scrollTop || 0;
    var x = window.scrollX || 0;
    var pw = pop.offsetWidth, ph = pop.offsetHeight;
    var main = document.getElementById('main');
    var ar = main ? main.getBoundingClientRect() : null;
    var top, left;

    if (ar && vw - ar.right > pw + 28) {
      left = ar.right + x - pw + 4;
      top = r.top + y - 10;
    } else {
      left = Math.min(Math.max(12, r.left + x - 24), vw - pw - 12) + x;
      top = r.bottom + y + 10;
      if (top - y + ph > vh - 12) top = Math.max(y + 12, r.top + y - ph - 10);
    }
    pop.style.left = Math.round(left) + 'px';
    pop.style.top = Math.round(top) + 'px';
  }

  function openNote(trigger) {
    var id = trigger.getAttribute('data-note');
    var src = document.getElementById('note-' + id);
    if (!src) return;
    if (popTrigger === trigger) { closePopover(); return; }
    closePopover();

    var body = src.querySelector('.note__body') || src;
    var numEl = src.querySelector('.note__n');
    var groupEl = trigger.closest('[data-note-group]');
    var triggers = all('[data-note]').filter(function (t) { return t.closest('[data-note-group]') === groupEl; });
    var idx = triggers.indexOf(trigger);
    var listHref = trigger.getAttribute('data-note-list');

    pop = document.createElement('div');
    pop.className = 'popover';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', 'Заметка ' + (numEl ? numEl.textContent.trim() : ''));
    pop.innerHTML =
      '<button class="popover__close" type="button" data-close aria-label="Закрыть заметку">×</button>' +
      '<div class="popover__num">Заметка ' + esc(numEl ? numEl.textContent.trim() : '') + '</div>' +
      body.innerHTML +
      '<div class="popover__nav">' +
        (triggers.length > 1 ? '<button type="button" data-note-step="-1"' + (idx <= 0 ? ' disabled' : '') + '>← Предыдущая</button>' : '<span></span>') +
        (listHref ? '<a href="' + esc(listHref) + '" data-note-jump>К списку заметок</a>' : '') +
        (triggers.length > 1 ? '<button type="button" data-note-step="1"' + (idx >= triggers.length - 1 ? ' disabled' : '') + '>Следующая →</button>' : '') +
      '</div>';
    document.body.appendChild(pop);
    popTrigger = trigger;
    trigger.setAttribute('aria-expanded', 'true');
    positionPopover(trigger);
  }

  function stepNote(dir) {
    if (!popTrigger) return;
    var groupEl = popTrigger.closest('[data-note-group]');
    var triggers = all('[data-note]').filter(function (t) { return t.closest('[data-note-group]') === groupEl; });
    var next = triggers[triggers.indexOf(popTrigger) + dir];
    if (next) openNote(next);
  }

  /* ---------- Время чтения ---------- */
  function initReadTime() {
    var el = document.querySelector('[data-readtime]');
    var main = document.getElementById('main');
    if (!el || !main) return;
    var text = main.textContent.replace(/\s+/g, ' ').trim();
    var words = text ? text.split(' ').length : 0;
    var min = Math.max(1, Math.round(words / 190));
    el.textContent = 'около ' + min + ' мин чтения';
  }

  /* ---------- Копирование ---------- */
  function copyText(text, done) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) { /* ничего не делаем */ }
      document.body.removeChild(ta);
      done();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  }

  function flash(btn, label) {
    var old = btn.getAttribute('data-label') || btn.textContent;
    btn.setAttribute('data-label', old);
    btn.textContent = label || 'Скопировано';
    setTimeout(function () { btn.textContent = old; }, 1600);
  }

  function initCopy() {
    all('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var src = document.querySelector(btn.getAttribute('data-copy'));
        if (!src) return;
        var lines = all('.ln__en', src).map(function (el) {
          var c = el.cloneNode(true);
          all('sup', c).forEach(function (s) { s.remove(); });
          return c.textContent.replace(/\s+/g, ' ').trim();
        });
        var ru = all('.ln__ru', src).map(function (el) { return el.textContent.replace(/\s+/g, ' ').trim(); });
        var kind = btn.getAttribute('data-copy');
        var text = kind === 'ru' ? ru.join('\n') : lines.join('\n');
        var note = btn.getAttribute('data-copy-note') || '';
        copyText(text + (note ? '\n\n' + note : ''), function () { flash(btn); });
      });
    });
  }

  /* ---------- Увеличение изображений ---------- */
  function initZoom() {
    var dlg = document.querySelector('dialog.zoom');
    if (!dlg || typeof dlg.showModal !== 'function') return;
    var img = dlg.querySelector('img');
    var cap = dlg.querySelector('figcaption');
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-zoom]');
      if (!b) return;
      var fig = b.closest('figure');
      if (!fig) return;
      var src = fig.querySelector('img');
      var c = fig.querySelector('figcaption');
      if (!src) return;
      img.src = src.currentSrc || src.src;
      img.alt = src.alt || '';
      cap.textContent = c ? c.textContent.replace(/\s+/g, ' ').trim() : '';
      try { dlg.showModal(); } catch (err) { /* окно уже открыто */ }
    });
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.closest('[data-close]')) dlg.close();
    });
  }

  /* ---------- Главная страница ---------- */
  function initHome() {
    var box = document.getElementById('continue');
    if (!box) return;
    var target = null;
    if (state.last && pageById(state.last.page) && !state.read[state.last.page]) target = pageById(state.last.page);
    if (!target) target = PAGES.filter(function (p) { return !state.read[p.id]; })[0];
    if (target) {
      box.innerHTML =
        '<p><small>Продолжить чтение</small>Следующая страница: «' + target.full + '»</p>' +
        '<a class="btn btn--primary" href="' + target.url + '" data-resume="' + target.id + '">Открыть</a>';
    } else {
      box.innerHTML =
        '<p><small>С возвращением</small>Вы прочитали все страницы издания.</p>' +
        '<a class="btn" href="./ozymandias.html">К тексту</a>';
    }
    box.hidden = false;

    all('.toc__bookmark').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        toggleBookmark(b.getAttribute('data-bookmark'));
      });
    });
  }

  /* ---------- Возврат к месту чтения ---------- */
  function initResume() {
    var flag = null;
    try { flag = sessionStorage.getItem('oz:resume'); sessionStorage.removeItem('oz:resume'); } catch (e) { flag = null; }
    if (!flag || !isReadingPage || !state.last || state.last.page !== page) return;
    var y = state.last.y || 0;
    var go = function () { window.scrollTo(0, y); };
    if (document.readyState === 'complete') setTimeout(go, 80);
    else window.addEventListener('load', function () { setTimeout(go, 80); });
  }

  /* ---------- События ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!(t instanceof Element)) return;
    var el;

    if ((el = t.closest('[data-resume]'))) {
      try { sessionStorage.setItem('oz:resume', '1'); } catch (err) { /* без сохранения позиции */ }
    }
    if ((el = t.closest('[data-open]'))) {
      e.preventDefault();
      var name = el.getAttribute('data-open');
      if (name === 'rail') {
        var rail = document.getElementById('rail');
        if (rail && rail.classList.contains('is-open')) closeRail(); else openRail();
      } else {
        openPanel(name);
      }
      return;
    }
    if (t.closest('[data-close]')) { closePanels(); closeRail(); closePopover(); return; }

    if ((el = t.closest('[data-unbookmark]'))) { toggleBookmark(el.getAttribute('data-unbookmark')); return; }
    if ((el = t.closest('[data-bookmark]'))) { toggleBookmark(el.getAttribute('data-bookmark')); return; }

    if ((el = t.closest('[data-set-theme]'))) { setSetting('theme', el.getAttribute('data-set-theme')); return; }
    if ((el = t.closest('[data-set-font]'))) { setSetting('font', el.getAttribute('data-set-font')); return; }
    if ((el = t.closest('[data-set-lh]'))) { setSetting('lh', +el.getAttribute('data-set-lh')); return; }
    if ((el = t.closest('[data-set-width]'))) { setSetting('width', +el.getAttribute('data-set-width')); return; }
    if ((el = t.closest('[data-size-step]'))) {
      var next = Math.min(5, Math.max(1, (+state.settings.size) + (+el.getAttribute('data-size-step'))));
      setSetting('size', next);
      return;
    }
    if (t.closest('[data-reset]')) { resetSettings(); return; }

    if ((el = t.closest('[data-note]'))) { openNote(el); return; }
    if ((el = t.closest('[data-note-step]'))) { stepNote(+el.getAttribute('data-note-step')); return; }
    if (t.closest('[data-note-jump]')) { closePopover(); return; }

    if (openPanelName && !t.closest('.panel')) closePanels();
    if (pop && !t.closest('.popover')) closePopover();
  });

  document.addEventListener('keydown', function (e) {
    var t = e.target;
    var typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);

    if (e.key === 'Escape') {
      if (pop) {
        var back = popTrigger;
        closePopover();
        if (back) back.focus();
        return;
      }
      if (openPanelName || document.body.classList.contains('rail-open')) {
        closePanels();
        closeRail();
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      }
      return;
    }

    if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
      e.preventDefault();
      openPanel('search');
      return;
    }

    if (typing || e.altKey || e.ctrlKey || e.metaKey) return;
    if (t && t.closest && t.closest('dialog, .compare, [data-no-keys]')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      var link = document.querySelector(e.key === 'ArrowRight' ? '.chapter-nav a.next' : '.chapter-nav a.prev');
      if (link) { e.preventDefault(); window.location.href = link.href; }
      return;
    }
    if (e.key === 'b' && isReadingPage) { toggleBookmark(page); return; }
    if (e.key === 't') {
      var order = ['paper', 'sepia', 'night'];
      setSetting('theme', order[(order.indexOf(state.settings.theme) + 1) % order.length]);
    }
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { if (pop && popTrigger) positionPopover(popTrigger); });
  window.addEventListener('pagehide', function () {
    if (isReadingPage && window.scrollY > 160) {
      state.last = { page: page, y: Math.round(window.scrollY) };
      save();
    }
  });

  /* ---------- Запуск ---------- */
  document.documentElement.classList.remove('no-js');
  document.documentElement.classList.add('js');

  var holder = document.createElement('div');
  holder.innerHTML = PANELS_HTML;
  while (holder.firstElementChild) document.body.appendChild(holder.firstElementChild);

  renderRail();
  applySettings();
  syncSettingsUI();
  renderBookmarks();
  updateProgressUI();
  initPageToc();
  initReadTime();
  initCopy();
  initZoom();
  initHome();
  initResume();

  var searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', function () { runSearch(searchInput.value); });
    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        var first = document.querySelector('#search-results a');
        if (first) { e.preventDefault(); window.location.href = first.href; }
      }
    });
  }

  window.OZ = {
    state: state,
    save: save,
    pages: PAGES,
    page: page,
    setSetting: setSetting,
    toggleBookmark: toggleBookmark,
    closePopover: closePopover
  };
})();
