/* Путешествия Гулливера — читалка.
   Настройки, место чтения и закладки хранятся только в браузере читателя. */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var body = doc.body;

  var KEYS = {
    prefs: 'gulliver:settings',
    progress: 'gulliver:progress',
    marks: 'gulliver:bookmarks',
    last: 'gulliver:last'
  };

  function load(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* хранилище недоступно — читаем без памяти */ }
  }
  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function make(tag, cls, text) {
    var el = doc.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }

  var page = body.getAttribute('data-page');
  var kind = body.getAttribute('data-kind');
  var tracked = kind === 'chapter' || kind === 'front';
  var article = $('.chapter');
  var paras = article ? $$('.prose p', article) : [];

  var bar = $('.bar');
  var drawer = $('#drawer');
  var prefsEl = $('#prefs');
  var veil = $('#veil');
  var toastEl = $('#toast');
  var scaleFill = $('.scale i');
  var pctEl = $('#pct');
  var markBtn = $('#mark-toggle');

  /* ------------------------------------------------------------------ */
  /* Подсказки                                                           */
  /* ------------------------------------------------------------------ */
  var toastTimer = null;
  function hideToast() { if (toastEl) toastEl.classList.remove('is-on'); }
  function toast(message, actionLabel, action) {
    if (!toastEl) return;
    toastEl.textContent = '';
    toastEl.appendChild(make('span', '', message));
    if (actionLabel) {
      var b = make('button', '', actionLabel);
      b.type = 'button';
      b.addEventListener('click', function () { hideToast(); action(); });
      toastEl.appendChild(b);
    }
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, actionLabel ? 6500 : 2600);
  }

  /* ------------------------------------------------------------------ */
  /* Настройки чтения                                                    */
  /* ------------------------------------------------------------------ */
  var SIZES = [15, 16, 17, 18, 19, 20, 21, 22, 24, 26, 28];
  var prefs = load(KEYS.prefs, {});
  var darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
  var smallQuery = window.matchMedia('(max-width: 600px)');

  function baseSize() { return smallQuery.matches ? 18 : 19; }
  function currentSize() { return prefs.size || baseSize(); }
  function currentTheme() { return prefs.theme || (darkQuery.matches ? 'night' : 'paper'); }

  function applyPrefs() {
    var theme = currentTheme();
    root.setAttribute('data-theme', theme);
    if (prefs.size) root.style.setProperty('--fs', prefs.size + 'px');
    else root.style.removeProperty('--fs');
    root.setAttribute('data-width', prefs.width || 'medium');
    /* Без явного выбора: по ширине на широком экране, влево — на узком (решает таблица стилей) */
    if (prefs.align) root.setAttribute('data-align', prefs.align);
    else root.removeAttribute('data-align');

    var state = {
      theme: theme,
      width: prefs.width || 'medium',
      align: prefs.align || (smallQuery.matches ? 'left' : 'justify')
    };
    $$('[data-set]').forEach(function (b) {
      b.setAttribute('aria-checked', String(state[b.getAttribute('data-set')] === b.getAttribute('data-value')));
    });
    var out = $('#fs-out');
    if (out) out.textContent = Math.round(currentSize() / baseSize() * 100) + ' %';
    var idx = SIZES.indexOf(currentSize());
    $$('[data-step]').forEach(function (b) {
      var dir = Number(b.getAttribute('data-step'));
      b.disabled = (dir < 0 && idx <= 0) || (dir > 0 && idx >= SIZES.length - 1);
    });
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', getComputedStyle(root).getPropertyValue('--paper').trim());
  }

  /* Первый абзац, который сейчас виден под верхней панелью */
  function anchorPara() {
    var limit = (bar && !bar.classList.contains('is-away') ? bar.offsetHeight : 0) + 14;
    for (var i = 0; i < paras.length; i++) {
      if (paras[i].getBoundingClientRect().bottom > limit) return paras[i];
    }
    return null;
  }

  /* Меняем вёрстку, не теряя строку, на которой остановился читатель */
  function keepPlace(change) {
    var anchor = window.scrollY > 40 ? anchorPara() : null;
    var before = anchor ? anchor.getBoundingClientRect().top : 0;
    change();
    if (anchor) window.scrollBy(0, anchor.getBoundingClientRect().top - before);
  }

  function setPref(key, value) {
    prefs = load(KEYS.prefs, {});
    if (value == null) delete prefs[key]; else prefs[key] = value;
    save(KEYS.prefs, prefs);
    keepPlace(applyPrefs);
  }

  $$('[data-set]').forEach(function (b) {
    b.addEventListener('click', function () { setPref(b.getAttribute('data-set'), b.getAttribute('data-value')); });
  });
  $$('[data-step]').forEach(function (b) {
    b.addEventListener('click', function () {
      var idx = SIZES.indexOf(currentSize());
      if (idx < 0) idx = SIZES.indexOf(baseSize());
      var next = SIZES[Math.max(0, Math.min(SIZES.length - 1, idx + Number(b.getAttribute('data-step'))))];
      setPref('size', next);
    });
  });
  $$('[data-reset-prefs]').forEach(function (b) {
    b.addEventListener('click', function () {
      prefs = {};
      save(KEYS.prefs, prefs);
      keepPlace(applyPrefs);
    });
  });
  if (darkQuery.addEventListener) {
    darkQuery.addEventListener('change', function () { if (!prefs.theme) applyPrefs(); });
    smallQuery.addEventListener('change', applyPrefs);
  }

  /* ------------------------------------------------------------------ */
  /* Панели: содержание и настройки                                      */
  /* ------------------------------------------------------------------ */
  var openName = null;
  var lastFocus = null;
  var behind = $$('main, .bar, .colophon');

  function panel(name) { return name === 'drawer' ? drawer : prefsEl; }

  function closePanels(silent) {
    if (!openName) return;
    var el = panel(openName);
    el.classList.remove('is-open');
    el.setAttribute('inert', '');
    if (openName === 'drawer') behind.forEach(function (n) { n.removeAttribute('inert'); });
    veil.classList.remove('is-on');
    $$('[data-open]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    openName = null;
    if (!silent && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function selectTab(name) {
    $$('.tab').forEach(function (t) { t.setAttribute('aria-selected', String(t.getAttribute('data-tab') === name)); });
    $$('[data-panel]').forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== name; });
  }

  function openPanel(name, trigger, tab) {
    if (openName === name) { closePanels(); return; }
    closePanels(true);
    var el = panel(name);
    if (!el) return;
    lastFocus = trigger || doc.activeElement;
    openName = name;
    el.removeAttribute('inert');
    el.classList.add('is-open');
    veil.classList.add('is-on');
    veil.classList.toggle('is-clear', name === 'prefs');
    if (trigger) trigger.setAttribute('aria-expanded', 'true');
    if (bar) bar.classList.remove('is-away');
    if (name === 'drawer') {
      behind.forEach(function (n) { n.setAttribute('inert', ''); });
      renderMarks();
      selectTab(tab || 'toc');
      var current = $('.mini a[aria-current="page"]', drawer);
      if (current && (tab || 'toc') === 'toc') current.scrollIntoView({ block: 'center' });
      var target = $('.tab[aria-selected="true"]', drawer);
      if (target) target.focus({ preventScroll: true });
    } else {
      var first = $('[aria-checked="true"]', el) || $('button', el);
      if (first) first.focus({ preventScroll: true });
    }
  }

  $$('[data-open]').forEach(function (b) {
    b.addEventListener('click', function () { openPanel(b.getAttribute('data-open'), b); });
  });
  $$('[data-close]').forEach(function (b) { b.addEventListener('click', function () { closePanels(); }); });
  if (veil) veil.addEventListener('click', function () { closePanels(); });
  $$('.tab').forEach(function (t) {
    t.addEventListener('click', function () { selectTab(t.getAttribute('data-tab')); });
  });
  if (drawer) {
    drawer.addEventListener('click', function (e) {
      var link = e.target.closest ? e.target.closest('a[href]') : null;
      if (link) closePanels(true);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Закладки                                                            */
  /* ------------------------------------------------------------------ */
  var marks = load(KEYS.marks, []);

  function snippet(p) {
    var s = p.textContent.replace(/\s+/g, ' ').trim();
    return s.length > 120 ? s.slice(0, 120).replace(/\s+\S*$/, '') + '…' : s;
  }
  function markIndex(paraId) {
    for (var i = 0; i < marks.length; i++) {
      if (marks[i].page === page && marks[i].para === paraId) return i;
    }
    return -1;
  }

  function updateMarkButton() {
    if (!markBtn) return;
    var has = false;
    if (marks.some(function (m) { return m.page === page; })) {
      var p = anchorPara();
      has = !!p && markIndex(p.id) >= 0;
    }
    markBtn.setAttribute('aria-pressed', String(has));
    markBtn.setAttribute('aria-label', has ? 'Снять закладку с этого места' : 'Поставить закладку на этом месте');
  }

  function paintMarks() {
    $$('.ribbon').forEach(function (r) { r.parentNode.removeChild(r); });
    marks.forEach(function (m) {
      if (m.page !== page) return;
      var p = doc.getElementById(m.para);
      if (!p) return;
      var r = make('button', 'ribbon');
      r.type = 'button';
      r.title = 'Снять закладку';
      r.setAttribute('aria-label', 'Снять закладку');
      r.addEventListener('click', function () { toggleMark(p); });
      p.appendChild(r);
    });
    updateMarkButton();
  }

  function renderMarks() {
    marks = load(KEYS.marks, []);
    var sorted = marks.slice().sort(function (a, b) { return b.t - a.t; });
    $$('[data-marks]').forEach(function (list) {
      list.textContent = '';
      sorted.forEach(function (m) {
        var li = make('li');
        var a = make('a');
        a.href = m.page + '.html#' + m.para;
        a.appendChild(make('span', 'marks__where', m.label + (m.title && m.title !== m.label ? ' · ' + m.title : '')));
        a.appendChild(make('span', 'marks__text', m.text));
        var del = make('button', 'marks__del', '×');
        del.type = 'button';
        del.setAttribute('aria-label', 'Удалить закладку');
        del.addEventListener('click', function () {
          marks = load(KEYS.marks, []).filter(function (x) { return !(x.page === m.page && x.para === m.para); });
          save(KEYS.marks, marks);
          renderMarks();
          paintMarks();
        });
        li.appendChild(a);
        li.appendChild(del);
        list.appendChild(li);
      });
    });
    $$('[data-marks-empty]').forEach(function (el) { el.hidden = marks.length > 0; });
    $$('[data-marks-count]').forEach(function (el) { el.textContent = marks.length ? String(marks.length) : ''; });
    var home = $('#home-marks');
    if (home) home.hidden = marks.length === 0;
  }

  function toggleMark(p) {
    marks = load(KEYS.marks, []);
    var i = markIndex(p.id);
    if (i >= 0) {
      marks.splice(i, 1);
      save(KEYS.marks, marks);
      toast('Закладка снята.');
    } else {
      marks.push({
        page: page,
        para: p.id,
        label: body.getAttribute('data-label') || '',
        title: body.getAttribute('data-title') || '',
        text: snippet(p),
        t: Date.now()
      });
      save(KEYS.marks, marks);
      toast('Закладка поставлена.', 'Все закладки', function () {
        openPanel('drawer', $('[data-open="drawer"]'), 'marks');
      });
    }
    renderMarks();
    paintMarks();
  }

  if (markBtn) {
    markBtn.addEventListener('click', function () {
      var p = anchorPara();
      if (p) toggleMark(p);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Прогресс и место чтения                                             */
  /* ------------------------------------------------------------------ */
  var progress = load(KEYS.progress, {});
  var ready = !tracked;
  var ticking = false;
  var lastY = window.scrollY;
  var saveTimer = null;
  var currentP = 0;

  function measure() {
    if (!article) return 0;
    var top = article.getBoundingClientRect().top + window.scrollY;
    var end = top + article.offsetHeight - window.innerHeight;
    if (end <= 0) return 1;
    return Math.max(0, Math.min(1, window.scrollY / end));
  }

  function markRead() {
    $$('a[data-page]').forEach(function (a) {
      var id = a.getAttribute('data-page');
      a.classList.toggle('is-read', !!(progress[id] && progress[id].done));
    });
  }

  function persist() {
    saveTimer = null;
    if (!tracked || !ready) return;
    var stored = load(KEYS.progress, {});
    var rec = stored[page] || {};
    var anchor = anchorPara();
    rec.p = Math.round(currentP * 1000) / 1000;
    rec.para = anchor ? anchor.id : null;
    rec.t = Date.now();
    if (currentP >= 0.985) rec.done = true;
    stored[page] = rec;
    progress = stored;
    save(KEYS.progress, stored);
    save(KEYS.last, {
      page: page,
      label: body.getAttribute('data-label') || '',
      title: body.getAttribute('data-title') || ''
    });
    markRead();
  }

  function frame() {
    ticking = false;
    var y = window.scrollY;
    if (bar && body.classList.contains('reading') && !openName) {
      if (y > lastY + 6 && y > 260) bar.classList.add('is-away');
      else if (y < lastY - 6 || y < 140) bar.classList.remove('is-away');
    }
    lastY = y;
    if (!tracked) return;
    currentP = measure();
    if (scaleFill) scaleFill.style.setProperty('--p', (currentP * 100).toFixed(2) + '%');
    if (pctEl) pctEl.textContent = Math.round(currentP * 100) + ' %';
    updateMarkButton();
    if (ready && !saveTimer) saveTimer = setTimeout(persist, 450);
  }
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(frame);
  }

  function restore() {
    if (ready) return;
    var rec = progress[page];
    var canRestore = rec && rec.para && rec.p > 0.02 && rec.p < 0.97 && !location.hash && window.scrollY < 20;
    if (canRestore) {
      var el = doc.getElementById(rec.para);
      if (el) {
        var y = el.getBoundingClientRect().top + window.scrollY - ((bar ? bar.offsetHeight : 0) + 28);
        window.scrollTo(0, Math.max(0, y));
        toast('Вы остановились здесь.', 'В начало', function () {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }
    }
    ready = true;
    lastY = window.scrollY;
    frame();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('pagehide', function () { if (tracked && ready) { clearTimeout(saveTimer); persist(); } });

  /* ------------------------------------------------------------------ */
  /* Титульная страница: «продолжить чтение»                             */
  /* ------------------------------------------------------------------ */
  function setupHome() {
    var box = $('#resume');
    if (!box) return;
    var last = load(KEYS.last, null);
    if (!last || !progress[last.page]) return;
    var total = Number(body.getAttribute('data-total')) || 39;
    var done = Object.keys(progress).filter(function (id) { return /-\d+$/.test(id) && progress[id].done; }).length;
    var href = last.page + '.html';
    $('#resume-where').textContent = last.label;
    $('#resume-title').textContent = last.title;
    $('#resume-link').href = href;
    $('#resume-pct').textContent = 'Глав прочитано: ' + done + ' из ' + total;
    $('#resume-scale').style.setProperty('--p', (done / total * 100).toFixed(2) + '%');
    box.hidden = false;
    var start = $('#start');
    if (start) { start.textContent = 'Продолжить чтение'; start.href = href; }
  }

  /* Сброс отметок на странице «О книге» */
  $$('[data-reset-all]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!window.confirm('Удалить отметки о прочитанном, место чтения и все закладки?')) return;
      try {
        localStorage.removeItem(KEYS.progress);
        localStorage.removeItem(KEYS.marks);
        localStorage.removeItem(KEYS.last);
      } catch (e) { /* нечего удалять */ }
      progress = {};
      marks = [];
      markRead();
      renderMarks();
      toast('Отметки и закладки удалены.');
    });
  });

  /* ------------------------------------------------------------------ */
  /* Клавиатура                                                          */
  /* ------------------------------------------------------------------ */
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openName) { closePanels(); return; }
    if (openName || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var t = e.target;
    if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    var link = null;
    if (e.key === 'ArrowRight') link = $('a[rel~="next"]');
    if (e.key === 'ArrowLeft') link = $('a[rel~="prev"]');
    if (link) location.href = link.href;
  });

  /* ------------------------------------------------------------------ */
  /* Запуск                                                              */
  /* ------------------------------------------------------------------ */
  applyPrefs();
  $$('.mini a[data-page]').forEach(function (a) {
    if (a.getAttribute('data-page') === page) a.setAttribute('aria-current', 'page');
  });
  markRead();
  renderMarks();
  paintMarks();
  setupHome();

  if (tracked) {
    /* Ждём шрифты: после их загрузки высота абзацев меняется */
    var fontsReady = doc.fonts && doc.fonts.ready;
    if (fontsReady && fontsReady.then) fontsReady.then(restore);
    window.setTimeout(restore, 1200);
  } else {
    frame();
  }
})();
