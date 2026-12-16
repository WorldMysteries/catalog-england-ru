(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var THEMES = { paper: 'Бумага', sepia: 'Сепия', night: 'Ночь' };
  var SCALE_MAX = 6;

  function lsGet(key, fallback) {
    try { var v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
    catch (e) { return fallback; }
  }
  function lsSet(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }

  /* ---------- theme ---------- */
  function applyTheme(t) {
    if (!THEMES[t]) t = 'paper';
    root.setAttribute('data-theme', t);
    lsSet('lj-theme', t);
    var btns = doc.querySelectorAll('[data-theme-btn]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('active', btns[i].getAttribute('data-theme-btn') === t);
    }
    var lbl = doc.querySelector('[data-theme-label]');
    if (lbl) lbl.textContent = THEMES[t];
  }
  var themeBtns = doc.querySelectorAll('[data-theme-btn]');
  for (var i = 0; i < themeBtns.length; i++) {
    themeBtns[i].addEventListener('click', function () {
      applyTheme(this.getAttribute('data-theme-btn'));
    });
  }
  applyTheme(lsGet('lj-theme', 'paper'));

  /* ---------- font scale ---------- */
  var scale = parseInt(lsGet('lj-scale', 2), 10);
  if (isNaN(scale) || scale < 0 || scale > SCALE_MAX) scale = 2;
  function applyScale() {
    root.style.setProperty('--reader-scale', String(1 + scale * 0.08));
    lsSet('lj-scale', scale);
    var down = doc.querySelector('[data-fs-down]'), up = doc.querySelector('[data-fs-up]');
    if (down) down.disabled = (scale === 0);
    if (up) up.disabled = (scale === SCALE_MAX);
  }
  var down = doc.querySelector('[data-fs-down]'), up = doc.querySelector('[data-fs-up]');
  if (down) down.addEventListener('click', function () { if (scale > 0) { scale--; applyScale(); } });
  if (up) up.addEventListener('click', function () { if (scale < SCALE_MAX) { scale++; applyScale(); } });
  applyScale();

  /* ---------- toast ---------- */
  var toastTimer = null;
  function toast(msg) {
    var el = doc.querySelector('.toast');
    if (!el) { el = doc.createElement('div'); el.className = 'toast'; doc.body.appendChild(el); }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 1800);
  }

  /* ---------- reading page: progress, position, bookmarks ---------- */
  var file = doc.body.getAttribute('data-file');
  if (file) {
    var title = doc.body.getAttribute('data-title') || file;
    var ribbon = doc.getElementById('ribbon');
    var dirty = false, pct = 0;

    function docPct() {
      var h = doc.documentElement.scrollHeight - window.innerHeight;
      return h > 0 ? Math.min(100, Math.round(window.scrollY / h * 100)) : 100;
    }
    window.addEventListener('scroll', function () {
      pct = docPct();
      if (ribbon) ribbon.style.width = pct + '%';
      dirty = true;
    }, { passive: true });

    setInterval(function () {
      if (!dirty) return;
      dirty = false;
      if (window.scrollY < 40) return;
      var pos = lsGet('lj-pos', {});
      pos[file] = { pct: pct, ts: Date.now(), title: title };
      lsSet('lj-pos', pos);
    }, 1500);
    window.addEventListener('beforeunload', function () {
      if (window.scrollY >= 40) {
        var pos = lsGet('lj-pos', {});
        pos[file] = { pct: docPct(), ts: Date.now(), title: title };
        lsSet('lj-pos', pos);
      }
    });

    /* restore scroll: ?pos=NN wins, otherwise saved position */
    var qs = new URLSearchParams(window.location.search);
    var startPct = null;
    if (qs.has('pos')) { var p = parseInt(qs.get('pos'), 10); if (!isNaN(p)) startPct = p; }
    else {
      var saved = lsGet('lj-pos', {})[file];
      if (saved) startPct = saved.pct;
    }
    if (startPct !== null && startPct > 0) {
      window.addEventListener('load', function () {
        var h = doc.documentElement.scrollHeight - window.innerHeight;
        window.scrollTo(0, startPct / 100 * Math.max(0, h));
      });
    }

    /* keyboard navigation */
    doc.addEventListener('keydown', function (e) {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      var next = doc.body.getAttribute('data-next');
      var prev = doc.body.getAttribute('data-prev');
      if (e.key === 'ArrowRight' && next) window.location.href = next;
      if (e.key === 'ArrowLeft' && prev) window.location.href = prev;
    });

    /* bookmark toggle */
    var bmBtn = doc.querySelector('[data-bookmark]');
    if (bmBtn) {
      function bmList() { return lsGet('lj-bookmarks', []); }
      function refreshBtn() {
        var has = bmList().some(function (b) { return b.file === file; });
        bmBtn.textContent = has ? '★ Место в закладках' : '☆ Сохранить место';
        bmBtn.setAttribute('aria-pressed', has ? 'true' : 'false');
      }
      bmBtn.addEventListener('click', function () {
        var list = bmList();
        var found = null;
        for (var i = 0; i < list.length; i++) if (list[i].file === file) found = i;
        if (found !== null) { list.splice(found, 1); toast('Закладка убрана'); }
        else {
          list.push({ file: file, title: title, pct: docPct(), ts: Date.now() });
          toast('Место сохранено — оно появится на главной');
        }
        lsSet('lj-bookmarks', list);
        refreshBtn();
      });
      refreshBtn();
    }
  }

  /* ---------- index: continue reading + bookmarks list ---------- */
  var contSlot = doc.getElementById('continue-slot');
  if (contSlot) {
    var pos = lsGet('lj-pos', {});
    var best = null;
    for (var f in pos) if (pos[f] && (!best || pos[f].ts > best.ts)) best = pos[f];
    if (best) {
      var a = doc.createElement('a');
      a.className = 'btn';
      a.href = best.file + '?pos=' + best.pct;
      a.textContent = 'Продолжить: ' + best.title + ' (' + best.pct + '%)';
      contSlot.appendChild(a);
    }
  }
  var bmSlot = doc.getElementById('bookmarks-list');
  if (bmSlot) {
    function renderBm() {
      var list = lsGet('lj-bookmarks', []);
      bmSlot.innerHTML = '';
      if (!list.length) {
        bmSlot.innerHTML = '<p class="empty-note">Пока пусто. Откройте главу и нажмите «☆ Сохранить место» — закладка появится здесь.</p>';
        return;
      }
      list.sort(function (a, b) { return b.ts - a.ts; });
      list.forEach(function (b) {
        var li = doc.createElement('li');
        var link = doc.createElement('a');
        link.href = b.file + '?pos=' + b.pct;
        link.textContent = b.title;
        var span = doc.createElement('span');
        span.className = 'bm-pos';
        span.textContent = b.pct + '% текста';
        var del = doc.createElement('button');
        del.className = 'bm-del';
        del.textContent = 'убрать';
        del.addEventListener('click', function () {
          lsSet('lj-bookmarks', lsGet('lj-bookmarks', []).filter(function (x) { return x.file !== b.file; }));
          renderBm();
        });
        li.appendChild(link); li.appendChild(span); li.appendChild(del);
        bmSlot.appendChild(li);
      });
    }
    renderBm();
  }

  /* ---------- toc filter tabs ---------- */
  var tabs = doc.querySelectorAll('[data-filter]');
  if (tabs.length) {
    var items = doc.querySelectorAll('.toc-item[data-part]');
    function setFilter(f) {
      tabs.forEach(function (t) {
        t.classList.toggle('active', t.getAttribute('data-filter') === f);
      });
      items.forEach(function (it) {
        it.style.display = (f === 'all' || it.getAttribute('data-part') === f) ? '' : 'none';
      });
    }
    tabs.forEach(function (t) {
      t.addEventListener('click', function () { setFilter(t.getAttribute('data-filter')); });
    });
    setFilter('all');
  }
})();
