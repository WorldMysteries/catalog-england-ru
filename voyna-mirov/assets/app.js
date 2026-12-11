/* ==========================================================
   Герберт Уэллс — Война миров · логика чтения (без фреймворков)
   Хранение: localStorage (настройки, прогресс, закладки)
   ========================================================== */
(function () {
  'use strict';

  var KEY = {
    settings: 'warws.settings',
    progress: 'warws.progress',
    bookmarks: 'warws.bookmarks',
    last: 'warws.last'
  };
  var DEFAULTS = { size: 19, theme: 'light', font: 'serif' };

  /* ---------- утилиты ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function read(key, fallback) {
    try {
      var v = JSON.parse(localStorage.getItem(key));
      return v == null ? fallback : v;
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* хранилище недоступно */ }
  }
  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }
  function percent(p) { return Math.round(p * 100) + '%'; }

  var toastTimer = null;
  function toast(message) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2000);
  }

  /* ---------- настройки оформления ---------- */
  var settings = Object.assign({}, DEFAULTS, read(KEY.settings, {}));

  function applySettings() {
    var root = document.documentElement;
    root.style.setProperty('--size', settings.size + 'px');
    root.setAttribute('data-theme', settings.theme);
    root.setAttribute('data-font', settings.font);
    $$('[data-set-theme]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-set-theme') === settings.theme);
    });
    $$('[data-set-font]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-set-font') === settings.font);
    });
    var out = $('[data-size-out]');
    if (out) out.textContent = settings.size + ' px';
  }

  function saveSettings() {
    write(KEY.settings, settings);
    applySettings();
  }

  function initSettings() {
    var toggle = $('#settingsToggle');
    var panel = $('#settingsPanel');
    if (toggle && panel) {
      toggle.addEventListener('click', function (e) {
        e.stopPropagation();
        panel.hidden = !panel.hidden;
        toggle.setAttribute('aria-expanded', String(!panel.hidden));
      });
      document.addEventListener('click', function (e) {
        if (!panel.hidden && !panel.contains(e.target) && e.target !== toggle) {
          panel.hidden = true;
          toggle.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') panel.hidden = true;
      });
    }
    $$('[data-set-theme]').forEach(function (b) {
      b.addEventListener('click', function () {
        settings.theme = b.getAttribute('data-set-theme');
        saveSettings();
      });
    });
    $$('[data-set-font]').forEach(function (b) {
      b.addEventListener('click', function () {
        settings.font = b.getAttribute('data-set-font');
        saveSettings();
      });
    });
    $$('[data-size-step]').forEach(function (b) {
      b.addEventListener('click', function () {
        settings.size = clamp(settings.size + Number(b.getAttribute('data-size-step')), 14, 26);
        saveSettings();
      });
    });
    var reset = $('[data-reset-settings]');
    if (reset) {
      reset.addEventListener('click', function () {
        settings = Object.assign({}, DEFAULTS);
        saveSettings();
        toast('Оформление сброшено');
      });
    }
    applySettings();
  }

  /* ---------- прогресс по всем страницам ---------- */
  function getProgress() { return read(KEY.progress, {}); }

  function updateProgressUI() {
    var progress = getProgress();
    $$('a[data-page]').forEach(function (el) {
      var pr = progress[el.getAttribute('data-page')];
      var pct = pr ? pr.pct : 0;
      var fill = $('.bar > i', el);
      if (fill) fill.style.width = (pct * 100) + '%';
      var status = $('.status', el);
      if (status) {
        status.textContent = pct >= 0.97 ? 'Прочитано' : (pct > 0 ? percent(pct) : 'Не начато');
      }
      var mark = $('.mark', el);
      if (mark) mark.textContent = pct > 0.01 ? percent(pct) : '';
      el.classList.toggle('done', pct >= 0.97);
    });
  }

  /* ---------- страница главы ---------- */
  function initChapter() {
    var article = $('#text');
    if (!article) return;

    var page = document.body.getAttribute('data-page');
    var paras = $$('#text p[id]');
    var fill = $('#progressFill');
    var bmBtn = $('#bookmarkBtn');
    var resume = $('#resume');
    var lastTs = 0;

    function currentPara() {
      var line = 120;
      for (var i = 0; i < paras.length; i++) {
        if (paras[i].getBoundingClientRect().bottom > line) return paras[i];
      }
      return paras[paras.length - 1] || null;
    }

    function pageProgress() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) return 1;
      return clamp(window.scrollY / max, 0, 1);
    }

    function saveProgress(force) {
      var now = Date.now();
      if (!force && now - lastTs < 700) return;
      lastTs = now;
      var pct = pageProgress();
      var p = currentPara();
      var progress = getProgress();
      progress[page] = { pct: Math.round(pct * 1000) / 1000, pid: p ? p.id : null, ts: now };
      write(KEY.progress, progress);
      write(KEY.last, {
        page: page,
        label: document.body.getAttribute('data-label') || '',
        title: document.body.getAttribute('data-title') || '',
        book: document.body.getAttribute('data-book') || '',
        pct: pct,
        ts: now
      });
      updateProgressUI();
    }

    var ticking = false;
    function onScroll() {
      if (fill) fill.style.width = (pageProgress() * 100) + '%';
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(function () {
          ticking = false;
          saveProgress(false);
        });
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', function () { saveProgress(true); });
    window.addEventListener('beforeunload', function () { saveProgress(true); });

    /* --- закладки --- */
    function markBookmarks() {
      var set = {};
      read(KEY.bookmarks, []).forEach(function (b) {
        if (b.page === page) set[b.pid] = true;
      });
      paras.forEach(function (p) { p.classList.toggle('bm', !!set[p.id]); });
    }

    if (bmBtn) {
      bmBtn.addEventListener('click', function () {
        var p = currentPara();
        if (!p) return;
        var list = read(KEY.bookmarks, []);
        var idx = -1;
        list.forEach(function (b, i) { if (b.page === page && b.pid === p.id) idx = i; });
        if (idx >= 0) {
          list.splice(idx, 1);
          toast('Закладка удалена');
        } else {
          var text = p.textContent.replace(/\s+/g, ' ').trim();
          list.unshift({
            page: page,
            pid: p.id,
            book: document.body.getAttribute('data-book') || '',
            label: document.body.getAttribute('data-label') || '',
            title: document.body.getAttribute('data-title') || '',
            excerpt: text.length > 160 ? text.slice(0, 157) + '…' : text,
            date: new Date().toISOString()
          });
          toast('Закладка сохранена');
        }
        write(KEY.bookmarks, list);
        markBookmarks();
      });
    }

    /* --- продолжить с места остановки --- */
    var saved = getProgress()[page];
    if (resume && !location.hash && saved && saved.pid && saved.pct > 0.02 && saved.pct < 0.97) {
      $('#resumeText').textContent = 'Вы остановились на ' + percent(saved.pct) + ' этой главы.';
      resume.hidden = false;
      $('#resumeGo').addEventListener('click', function () {
        var target = document.getElementById(saved.pid);
        if (target) target.scrollIntoView({ block: 'start' });
        resume.hidden = true;
      });
      $('#resumeStart').addEventListener('click', function () {
        window.scrollTo({ top: 0 });
        resume.hidden = true;
      });
    }

    /* --- мобильное оглавление --- */
    var toc = $('#toc');
    var tocToggle = $('#tocToggle');
    var overlay = $('#tocOverlay');
    function setToc(open) {
      if (!toc) return;
      toc.classList.toggle('open', open);
      if (overlay) overlay.classList.toggle('show', open);
    }
    if (tocToggle) tocToggle.addEventListener('click', function () { setToc(!toc.classList.contains('open')); });
    if (overlay) overlay.addEventListener('click', function () { setToc(false); });
    $$('#toc a').forEach(function (a) { a.addEventListener('click', function () { setToc(false); }); });

    /* --- навигация стрелками клавиатуры --- */
    document.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target && e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
      var rel = e.key === 'ArrowRight' ? 'a[rel="next"]' : (e.key === 'ArrowLeft' ? 'a[rel="prev"]' : null);
      if (!rel) return;
      var link = $(rel);
      if (link) window.location.href = link.getAttribute('href');
    });

    markBookmarks();
    updateProgressUI();
    onScroll();
  }

  /* ---------- главная страница ---------- */
  function initHome() {
    var home = $('#home');
    if (!home) return;

    // Продолжить чтение
    var last = read(KEY.last, null);
    var cont = $('#continue');
    if (cont && last && last.page) {
      $('#continueTitle').textContent = (last.label ? last.label + '. ' : '') + (last.title || '');
      $('#continueMeta').textContent = (last.book || '') + ' · прочитано ' + percent(last.pct || 0);
      $('#continueBar').style.width = ((last.pct || 0) * 100) + '%';
      $('#continueLink').setAttribute('href', last.page);
      cont.hidden = false;
    }

    // Закладки
    function renderBookmarks() {
      var list = read(KEY.bookmarks, []);
      var ul = $('#bmList');
      var empty = $('#bmEmpty');
      var count = $('#bmCount');
      if (!ul) return;
      ul.innerHTML = '';
      if (count) count.textContent = list.length ? '(' + list.length + ')' : '';
      if (!list.length) {
        empty.hidden = false;
        return;
      }
      empty.hidden = true;
      list.forEach(function (b, i) {
        var li = document.createElement('li');

        var body = document.createElement('div');
        var where = document.createElement('div');
        where.className = 'where';
        where.textContent = [b.book, b.label].filter(Boolean).join(' · ');
        var quote = document.createElement('p');
        quote.className = 'quote';
        quote.textContent = b.excerpt || '';
        var date = document.createElement('div');
        date.className = 'date';
        try { date.textContent = new Date(b.date).toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }); } catch (e) { date.textContent = ''; }
        body.appendChild(where);
        body.appendChild(quote);
        body.appendChild(date);

        var actions = document.createElement('div');
        actions.style.display = 'flex';
        actions.style.gap = '0.4rem';
        actions.style.flexDirection = 'column';
        var go = document.createElement('a');
        go.className = 'btn';
        go.href = b.page + '#' + b.pid;
        go.textContent = 'Перейти';
        var del = document.createElement('button');
        del.className = 'del';
        del.type = 'button';
        del.textContent = 'Удалить';
        del.addEventListener('click', function () {
          var all = read(KEY.bookmarks, []);
          all.splice(i, 1);
          write(KEY.bookmarks, all);
          renderBookmarks();
          toast('Закладка удалена');
        });
        actions.appendChild(go);
        actions.appendChild(del);

        li.appendChild(body);
        li.appendChild(actions);
        ul.appendChild(li);
      });
    }
    renderBookmarks();

    // Сброс прогресса
    var resetBtn = $('[data-reset-progress]');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (!window.confirm('Сбросить прогресс чтения? Закладки сохранятся.')) return;
        write(KEY.progress, {});
        try { localStorage.removeItem(KEY.last); } catch (e) { /* ignore */ }
        if (cont) cont.hidden = true;
        updateProgressUI();
        toast('Прогресс сброшен');
      });
    }

    updateProgressUI();
  }

  /* ---------- запуск ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    initSettings();
    initHome();
    initChapter();
    updateProgressUI();
  });
})();
