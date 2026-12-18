/* ============================================================
   «Как важно быть серьёзным» — логика издания
   Темы, размер шрифта, прогресс чтения, закладки, поиск, фильтры.
   Чистый JavaScript, без зависимостей.
   ============================================================ */
(function () {
  'use strict';

  var LS = {
    theme: 'e_theme',
    font: 'e_font',
    progress: 'e_progress',
    last: 'e_last',
    marks: 'e_bookmarks',
    visited: 'e_visited'
  };

  var FONT_STEPS = [15, 16, 17, 18, 19.5, 21, 23];

  /* ---------- Хранилище ---------- */
  function read(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  function pageKey() {
    var p = window.location.pathname.split('/').pop();
    return p && p !== '' ? p : 'index.html';
  }
  function clamp(n, a, b) { return Math.min(b, Math.max(a, n)); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------- Тост ---------- */
  var toastEl = null, toastTimer = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }

  /* ---------- Тема ---------- */
  var THEMES = ['paper', 'sepia', 'night'];
  var THEME_NAMES = { paper: 'Бумага', sepia: 'Сепия', night: 'Ночь' };

  function applyTheme(name, announce) {
    if (THEMES.indexOf(name) === -1) name = 'paper';
    document.documentElement.setAttribute('data-theme', name);
    write(LS.theme, name);
    $$('[data-theme-set]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-theme-set') === name));
    });
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', name === 'night' ? '#131514' : (name === 'sepia' ? '#ecdfc6' : '#f5f0e6'));
    if (announce) toast('Тема: ' + THEME_NAMES[name]);
  }

  function initTheme() {
    applyTheme(read(LS.theme, 'paper'), false);
    $$('[data-theme-set]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyTheme(btn.getAttribute('data-theme-set'), true);
      });
    });
  }

  /* ---------- Размер шрифта ---------- */
  function applyFont(index, announce) {
    index = clamp(index, 0, FONT_STEPS.length - 1);
    document.documentElement.style.setProperty('--fs-root', FONT_STEPS[index] + 'px');
    write(LS.font, index);
    $$('[data-font-up]').forEach(function (b) { b.disabled = index === FONT_STEPS.length - 1; });
    $$('[data-font-down]').forEach(function (b) { b.disabled = index === 0; });
    if (announce) toast('Размер текста: ' + (index + 1) + ' из ' + FONT_STEPS.length);
  }
  function initFont() {
    var stored = read(LS.font, 2);
    applyFont(typeof stored === 'number' ? stored : 2, false);
    $$('[data-font-up]').forEach(function (b) {
      b.addEventListener('click', function () { applyFont(read(LS.font, 2) + 1, true); });
    });
    $$('[data-font-down]').forEach(function (b) {
      b.addEventListener('click', function () { applyFont(read(LS.font, 2) - 1, true); });
    });
  }

  /* ---------- Боковое оглавление ---------- */
  function initToc() {
    var toc = $('#toc');
    var openBtn = $('[data-toc-open]');
    if (!toc || !openBtn) return;

    var scrim = document.createElement('div');
    scrim.className = 'toc-scrim';
    document.body.appendChild(scrim);

    function setOpen(state) {
      toc.classList.toggle('open', state);
      scrim.classList.toggle('show', state);
      openBtn.setAttribute('aria-expanded', String(state));
      document.body.style.overflow = state && window.innerWidth <= 1080 ? 'hidden' : '';
    }
    openBtn.setAttribute('aria-expanded', 'false');
    openBtn.addEventListener('click', function () {
      setOpen(!toc.classList.contains('open'));
    });
    scrim.addEventListener('click', function () { setOpen(false); });
    $$('a', toc).forEach(function (a) {
      a.addEventListener('click', function () { if (window.innerWidth <= 1080) setOpen(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1080) setOpen(false);
    });
  }

  /* ---------- Прогресс чтения ---------- */
  function initProgress() {
    var bar = $('#progressBar');
    var reader = $('.reader') || $('[data-progress]');
    var key = pageKey();
    var progress = read(LS.progress, {});
    var marks = read(LS.marks, {});
    var visited = read(LS.visited, {});
    var lastSave = 0;
    var ticking = false;

    var ringFg = $('.ring .fg');
    var ringLabel = $('.ring b');
    var ring = $('.ring');
    var R = 22, C = 2 * Math.PI * R;
    if (ringFg) {
      ringFg.setAttribute('stroke-dasharray', C.toFixed(1));
      ringFg.setAttribute('stroke-dashoffset', C.toFixed(1));
    }

    function paintPct(pct) {
      if (bar) bar.style.width = pct + '%';
      if (ringFg) ringFg.setAttribute('stroke-dashoffset', (C * (1 - pct / 100)).toFixed(1));
      if (ringLabel) ringLabel.textContent = Math.round(pct) + '%';
      if (ring) ring.style.setProperty('--p', pct);
    }

    function compute() {
      ticking = false;
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var pct = max > 40 ? clamp((window.pageYOffset / max) * 100, 0, 100) : (reader ? 100 : 0);

      if (reader) {
        var rect = reader.getBoundingClientRect();
        var start = window.pageYOffset + rect.top - window.innerHeight * 0.25;
        var span = reader.offsetHeight - window.innerHeight * 0.55;
        if (span > 80) pct = clamp(((window.pageYOffset - start) / span) * 100, 0, 100);
      }
      pct = Math.round(pct);
      paintPct(pct);

      var now = Date.now();
      if (pct > (progress[key] || 0)) {
        progress[key] = pct;
        if (now - lastSave > 700) { write(LS.progress, progress); lastSave = now; }
      }
      if (pct > 4) {
        var body = document.body;
        var title = body.getAttribute('data-page-title');
        if (title && key !== 'index.html') {
          if (!visited[key]) {
            visited[key] = 1;
            write(LS.visited, visited);
          }
          var entry = {
            title: title,
            act: body.getAttribute('data-page-act') || '',
            order: parseInt(body.getAttribute('data-page-order') || '0', 10),
            href: key,
            pct: pct,
            ts: now
          };
          if (now - lastSave > 900) {
            write(LS.last, entry);
            lastSave = now;
          }
        }
      }
      var current = $('.toc a[aria-current="page"]');
      if (current) {
        var done = current.querySelector('.done');
        if (done) done.style.opacity = pct > 85 ? '1' : '0';
      }
    }

    function onScroll() {
      if (!ticking) { ticking = true; window.requestAnimationFrame(compute); }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('pagehide', function () { write(LS.progress, progress); });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') write(LS.progress, progress);
    });

    // отметки «прочитано» в боковом оглавлении
    $$('.toc a.toc-link').forEach(function (a) {
      var k = a.getAttribute('data-href');
      if (k && (progress[k] >= 85 || visited[k])) a.classList.add('is-done');
    });

    compute();
    setTimeout(compute, 250);
  }

  /* ---------- Закладки ---------- */
  function initBookmarks() {
    var btn = $('[data-bookmark]');
    var key = pageKey();
    var marks = read(LS.marks, {});
    var body = document.body;
    var isIndex = !body.hasAttribute('data-page-title');

    function paint() {
      if (!btn) return;
      var on = !!marks[key];
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', on ? 'Убрать закладку' : 'Поставить закладку');
      var star = btn.querySelector('.star');
      if (star) star.textContent = on ? '★' : '☆';
    }

    if (btn && !isIndex) {
      paint();
      btn.addEventListener('click', function () {
        var progress = read(LS.progress, {});
        if (marks[key]) {
          delete marks[key];
          toast('Закладка снята');
        } else {
          marks[key] = {
            title: body.getAttribute('data-page-title') || document.title,
            act: body.getAttribute('data-page-act') || '',
            href: key,
            pct: progress[key] || 0,
            ts: Date.now()
          };
          toast('Страница в закладках');
        }
        write(LS.marks, marks);
        paint();
        renderMarks();
      });
    }

    // Список закладок на титульной странице
    var slot = $('#bookmarkSlot');
    if (slot) renderMarks();

    function renderMarks() {
      var list = read(LS.marks, {});
      var keys = Object.keys(list).sort(function (a, b) { return list[b].ts - list[a].ts; });
      if (!slot) return;
      if (!keys.length) {
        slot.innerHTML = '<p class="muted small">Пока пусто. Нажмите ☆ в шапке любой страницы чтения — ' +
          'и она появится здесь, вместе с вашим прогрессом.</p>';
        return;
      }
      slot.innerHTML = keys.map(function (k) {
        var m = list[k];
        var pct = m.pct ? ' · ' + m.pct + '%' : '';
        return '<div class="mark-row">' +
          '<a href="' + k + '"><span class="mark-t">' + esc(m.title) + '</span>' +
          '<span class="mark-m">' + esc(m.act || '') + pct + '</span></a>' +
          '<button class="copy-btn" data-unmark="' + k + '">убрать</button>' +
          '</div>';
      }).join('');
      $$('[data-unmark]', slot).forEach(function (b) {
        b.addEventListener('click', function () {
          var m = read(LS.marks, {});
          delete m[b.getAttribute('data-unmark')];
          write(LS.marks, m);
          renderMarks();
          toast('Закладка снята');
        });
      });
    }
  }

  /* ---------- «Продолжить чтение» ---------- */
  function initContinue() {
    var slot = $('#continueSlot');
    if (!slot) return;
    var last = read(LS.last, null);
    var current = pageKey();
    var progress = read(LS.progress, {});
    var keys = Object.keys(progress).filter(function (k) { return k !== current && progress[k] > 0; });
    keys.sort(function (a, b) { return progress[b] - progress[a]; });

    if (!last || last.href === current || !keys.length) {
      slot.innerHTML = '<span class="k">Начало чтения</span>' +
        '<a href="deystvie-1-1.html">Действие I. Сандвичи с огурцом →</a>';
      return;
    }
    var best = keys[0];
    var title = (last.href === best && last.title) ? last.title : best.replace(/-/g, ' ');
    slot.innerHTML = '<span class="k">Продолжить чтение</span>' +
      '<a href="' + best + '">' + esc(cap(title)) + ' · ' + progress[best] + '%</a>';
  }

  /* ---------- Общий прогресс на титульной ---------- */
  function initOverview() {
    var el = $('#overallProgress');
    if (!el) return;
    var progress = read(LS.progress, {});
    var targets = $$('[data-progress-for]').map(function (n) { return n.getAttribute('data-progress-for'); });
    var sum = 0;
    targets.forEach(function (t) {
      var v = progress[t] || 0;
      sum += v;
      var node = $('[data-progress-for="' + t + '"]');
      if (node) {
        node.textContent = v >= 85 ? 'прочитано' : (v > 0 ? v + '%' : 'не начато');
        var row = node.closest('a');
        if (row) row.classList.toggle('is-done', v >= 85);
      }
    });
    var pct = targets.length ? Math.round(sum / targets.length) : 0;
    el.textContent = pct + '%';
    var bar = $('#overallBar');
    if (bar) bar.style.width = pct + '%';
    var done = targets.filter(function (t) { return (progress[t] || 0) >= 85; }).length;
    var doneEl = $('#pagesDone');
    if (doneEl) doneEl.textContent = done + ' из ' + targets.length;
  }

  /* ---------- Поиск ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function initSearch() {
    var input = $('[data-search-input]');
    if (!input) return;
    var scope = input.getAttribute('data-search-scope');
    var root = scope ? document.getElementById(scope) : document;
    var items = $$('[data-search]', root);
    var count = $('[data-search-count]');
    var empty = $('[data-search-empty]');

    items.forEach(function (item) {
      item.setAttribute('data-original', item.innerHTML);
    });

    function run() {
      var q = input.value.trim().toLowerCase();
      var shown = 0;
      items.forEach(function (item) {
        var hay = (item.getAttribute('data-search') || '') + ' ' + item.textContent.toLowerCase();
        var match = !q || hay.indexOf(q) !== -1;
        item.classList.toggle('is-hidden', !match);
        if (match) shown++;
        if (!q) {
          item.innerHTML = item.getAttribute('data-original');
        } else {
          highlight(item, q);
        }
      });
      if (count) count.textContent = q
        ? 'Найдено: ' + shown + ' из ' + items.length
        : items.length + ' записей';
      if (empty) {
        empty.hidden = shown !== 0;
        empty.classList.toggle('is-hidden', shown !== 0);
      }
    }

    function highlight(item, q) {
      var html = item.getAttribute('data-original');
      var plain = item.textContent.toLowerCase();
      var idx = plain.indexOf(q);
      if (idx === -1) { item.innerHTML = html; return; }
      // аккуратно подсвечиваем только текстовые узлы
      item.innerHTML = html;
      var walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT, null, false);
      var nodes = [], n;
      while ((n = walker.nextNode())) nodes.push(n);
      nodes.forEach(function (node) {
        var text = node.nodeValue;
        var low = text.toLowerCase();
        var pos = low.indexOf(q);
        if (pos === -1) return;
        var frag = document.createDocumentFragment();
        var rest = text;
        var from = 0;
        while (pos !== -1) {
          frag.appendChild(document.createTextNode(rest.slice(from, pos)));
          var mark = document.createElement('mark');
          mark.textContent = rest.substr(pos, q.length);
          frag.appendChild(mark);
          from = pos + q.length;
          rest = rest.slice(from);
          pos = rest.toLowerCase().indexOf(q);
          from = 0;
        }
        frag.appendChild(document.createTextNode(rest));
        node.parentNode.replaceChild(frag, node);
      });
    }

    input.addEventListener('input', run);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { input.value = ''; run(); }
    });
    run();
  }

  /* ---------- Фильтры ---------- */
  function initFilters() {
    var groups = $$('[data-filter-group]');
    groups.forEach(function (group) {
      var scope = group.getAttribute('data-filter-scope');
      var root = scope ? document.getElementById(scope) : document;
      var items = $$('[data-tags]', root);
      var buttons = $$('[data-filter]', group);
      buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          buttons.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
          btn.setAttribute('aria-pressed', 'true');
          var tag = btn.getAttribute('data-filter');
          items.forEach(function (item) {
            var tags = (item.getAttribute('data-tags') || '').split(/\s+/);
            item.classList.toggle('is-hidden', tag !== 'all' && tags.indexOf(tag) === -1);
          });
        });
      });
    });
  }

  /* ---------- Копирование цитат ---------- */
  function initCopy() {
    // делегирование: кнопки могут перерисовываться поиском
    document.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-copy]') : null;
      if (!btn) return;
      var card = btn.closest('.card');
      var text = btn.getAttribute('data-copy');
      if (!text && card) {
        var en = $('.en', card), ru = $('.ru', card), src = $('.foot span', card);
        text = (en ? en.textContent.trim() : '') + '\n' + (ru ? ru.textContent.trim() : '') +
          (src ? '\n— ' + src.textContent.trim() : '');
      }
      if (!text) return;
      var done = function () { toast('Цитата скопирована'); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
      } else { fallbackCopy(text, done); }
    });
  }
  function fallbackCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { toast('Не удалось скопировать'); }
    document.body.removeChild(ta);
  }

  /* ---------- Появление блоков ---------- */
  function initReveal() {
    var items = $$('.reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (i) { i.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    items.forEach(function (i, idx) {
      i.style.transitionDelay = Math.min(idx * 40, 240) + 'ms';
      io.observe(i);
    });
  }

  /* ---------- Клавиатура: листание ---------- */
  function initKeys() {
    document.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var t = e.target;
      if (t && (/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(t.tagName) || t.isContentEditable)) return;
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var sel = e.key === 'ArrowRight' ? '.pager .next' : '.pager .prev';
      var link = $(sel);
      if (link && link.tagName === 'A') window.location.href = link.getAttribute('href');
    });
  }

  /* ---------- Старт ---------- */
  function boot() {
    initTheme();
    initFont();
    initToc();
    initProgress();
    initBookmarks();
    initContinue();
    initOverview();
    initSearch();
    initFilters();
    initCopy();
    initReveal();
    initKeys();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
