/* «Робинзон Крузо» — логика чтения: темы, размер шрифта, лента прогресса,
   закладки, оглавление, клавиши ← →. Обычный скрипт без зависимостей. */
(function () {
  'use strict';

  var KEY = 'rk:';
  var THEMES = ['paper', 'sepia', 'night'];
  var FS_MIN = 0, FS_MAX = 4;
  var doc = document;
  var root = doc.documentElement;

  function get(k, d) { try { var v = localStorage.getItem(KEY + k); return v === null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(KEY + k, v); } catch (e) {} }
  function getJSON(k, d) { var v = get(k, null); if (v === null) return d; try { return JSON.parse(v); } catch (e) { return d; } }
  function setJSON(k, v) { set(k, JSON.stringify(v)); }
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function plural(n, f) { var m = n % 100, n1 = n % 10; if (m > 10 && m < 20) return f[2]; if (n1 > 1 && n1 < 5) return f[1]; if (n1 === 1) return f[0]; return f[2]; }

  /* ---------- настройки ---------- */
  function setTheme(t) {
    if (THEMES.indexOf(t) < 0) t = 'paper';
    root.setAttribute('data-theme', t);
    set('theme', t);
    $$('[data-set-theme]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-set-theme') === t ? 'true' : 'false'); });
  }
  function setFs(n) {
    n = Math.max(FS_MIN, Math.min(FS_MAX, n));
    root.setAttribute('data-fs', String(n));
    set('fs', String(n));
    var d = $('#fs-down'), u = $('#fs-up');
    if (d) d.disabled = n <= FS_MIN;
    if (u) u.disabled = n >= FS_MAX;
  }

  /* ---------- состояние чтения ---------- */
  var slug = '', kind = '', title = '', isReader = false;

  function readMap() { return getJSON('read', {}); }
  function isRead(s) { return !!readMap()[s]; }
  function markRead(s) { var m = readMap(); if (!m[s]) { m[s] = 1; setJSON('read', m); paintRead(); } }
  function bookmarks() { var b = getJSON('bm', []); return b instanceof Array ? b : []; }
  function bmIndex(s) { var b = bookmarks(); for (var i = 0; i < b.length; i++) if (b[i].s === s) return i; return -1; }
  function progress() {
    var h = doc.documentElement.scrollHeight - window.innerHeight;
    if (h <= 0) return 1;
    return Math.max(0, Math.min(1, (window.pageYOffset || root.scrollTop || 0) / h));
  }
  function paintBm() {
    var btn = $('#bm'); if (!btn) return;
    var on = bmIndex(slug) >= 0;
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.textContent = on ? 'В закладках ✓' : 'В закладки';
  }
  function toggleBm() {
    var b = bookmarks(), i = bmIndex(slug);
    if (i >= 0) b.splice(i, 1);
    else b.push({ s: slug, t: title, p: Math.round(progress() * 100) / 100, ts: Date.now() });
    setJSON('bm', b);
    paintBm();
  }
  function paintRead() {
    var m = readMap();
    $$('a[data-slug]').forEach(function (a) {
      var on = !!m[a.getAttribute('data-slug')];
      if (a.classList.contains('is-read') !== on) a.classList.toggle('is-read', on);
    });
  }
  function paintBar() { var bar = $('#bar'); if (bar) bar.style.width = (progress() * 100).toFixed(2) + '%'; }
  function savePos() {
    if (!isReader) return;
    var p = Math.round(progress() * 1000) / 1000;
    if (p > 0.02) { set('pos:' + slug, String(p)); setJSON('last', { s: slug, t: title, p: p, ts: Date.now() }); }
    if (p >= 0.97) markRead(slug);
  }
  function readOrder() {
    return $$('#toc-list a[data-slug]').map(function (a) {
      return { s: a.getAttribute('data-slug'), t: a.getAttribute('data-title') || a.textContent.trim() };
    });
  }
  function resumeTarget() {
    var last = getJSON('last', null);
    if (!last || !last.s) return null;
    var ord = readOrder(), idx = -1;
    for (var i = 0; i < ord.length; i++) if (ord[i].s === last.s) { idx = i; break; }
    if (idx < 0) return null;
    if (isRead(last.s) && idx + 1 < ord.length) return { s: ord[idx + 1].s, t: ord[idx + 1].t, p: 0 };
    return { s: last.s, t: last.t, p: last.p || 0 };
  }
  function hrefFor(t) { return t.s + '.html' + (t.p > 0.03 ? '#continue' : ''); }
  function resume() {
    var p = parseFloat(get('pos:' + slug, '0'));
    if (!(p > 0.03)) return;
    var y = p * (doc.documentElement.scrollHeight - window.innerHeight);
    try { window.scrollTo({ top: y, behavior: 'instant' }); } catch (e) { window.scrollTo(0, y); }
  }

  /* ---------- отрисовка страницы ---------- */
  function paintNav() {
    var nav = doc.body.getAttribute('data-nav') || '';
    $$('.links a[data-nav]').forEach(function (a) {
      if (a.getAttribute('data-nav') === nav) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    var r = $('a[data-nav="read"]');
    var t = r ? resumeTarget() : null;
    if (t) { r.setAttribute('href', hrefFor(t)); r.textContent = 'Продолжить'; }
  }
  function paintDrawer() {
    $$('#toc-list a[data-slug]').forEach(function (a) {
      if (a.getAttribute('data-slug') === slug) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  function paintHome() {
    var box = $('#resume'); if (!box) return;
    var ord = readOrder(), m = readMap(), n = 0;
    ord.forEach(function (o) { if (m[o.s]) n++; });
    var t = resumeTarget();
    if (!t && !n) { box.hidden = true; } else {
      var pct = ord.length ? Math.round(n / ord.length * 100) : 0;
      var html = '<span>Прочитано ' + n + ' из ' + ord.length + ' ' + plural(ord.length, ['страницы', 'страниц', 'страниц']) + '</span>' +
        '<span class="bar" aria-hidden="true"><i style="width:' + pct + '%"></i></span>';
      if (t) html += '<a href="' + esc(hrefFor(t)) + '">Продолжить: ' + esc(t.t) + '</a>';
      box.innerHTML = html;
      box.hidden = false;
    }
    var mine = $('#mine'), list = $('#bm-list');
    if (!mine || !list) return;
    var b = bookmarks().slice().sort(function (x, y) { return y.ts - x.ts; });
    mine.hidden = b.length === 0;
    list.innerHTML = b.map(function (x) {
      return '<li><a href="' + esc(x.s + '.html' + (x.p > 0.03 ? '#continue' : '')) + '">' + esc(x.t) + '</a>' +
        '<button type="button" data-del="' + esc(x.s) + '">Убрать</button></li>';
    }).join('');
  }
  function bindChips() {
    var box = $('.chips'); if (!box || box.getAttribute('data-bound')) return;
    box.setAttribute('data-bound', '1');
    var chips = $$('[data-filter]', box);
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var f = c.getAttribute('data-filter');
        chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
        $$('.toc-group').forEach(function (g) { g.hidden = f !== 'all' && g.getAttribute('data-group') !== f; });
      });
    });
  }

  function init() {
    var b = doc.body;
    slug = b.getAttribute('data-slug') || '';
    kind = b.getAttribute('data-kind') || '';
    title = b.getAttribute('data-title') || doc.title;
    isReader = kind === 'chapter' || kind === 'preface';
    paintNav(); paintBm(); paintRead(); paintDrawer(); paintHome(); bindChips(); paintBar();
    var bm = $('#bm');
    if (bm && !bm.getAttribute('data-bound')) { bm.setAttribute('data-bound', '1'); bm.addEventListener('click', toggleBm); }
    if (isReader && /(^|#)continue$/.test(location.hash)) resume();
  }

  /* ---------- постоянные обработчики ---------- */
  function onKey(e) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    var dlg = $('#toc-drawer'); if (dlg && dlg.hasAttribute('open')) return;
    var sel = e.key === 'ArrowRight' ? '.pager a.next' : e.key === 'ArrowLeft' ? '.pager a.prev' : null;
    if (!sel) return;
    var a = $(sel); if (!a) return;
    e.preventDefault();
    var h = a.getAttribute('href');
    if (window.RK.go) window.RK.go(h); else window.location.href = h;
  }
  function bindStatic() {
    $$('[data-set-theme]').forEach(function (b) { b.addEventListener('click', function () { setTheme(b.getAttribute('data-set-theme')); }); });
    var d = $('#fs-down'), u = $('#fs-up');
    if (d) d.addEventListener('click', function () { setFs(parseInt(root.getAttribute('data-fs') || '2', 10) - 1); paintBar(); });
    if (u) u.addEventListener('click', function () { setFs(parseInt(root.getAttribute('data-fs') || '2', 10) + 1); paintBar(); });
    var timer = 0;
    window.addEventListener('scroll', function () {
      paintBar();
      if (!timer) timer = setTimeout(function () { timer = 0; savePos(); }, 500);
    }, { passive: true });
    window.addEventListener('resize', paintBar);
    doc.addEventListener('click', function (e) {
      var del = e.target.closest ? e.target.closest('[data-del]') : null;
      if (!del) return;
      var b = bookmarks(), i = bmIndex(del.getAttribute('data-del'));
      if (i >= 0) { b.splice(i, 1); setJSON('bm', b); }
      paintHome(); paintBm();
    });
    doc.addEventListener('keydown', onKey);

    var dlg = $('#toc-drawer'), open = $('#toc-open'), close = $('#toc-close');
    function openToc() {
      if (!dlg) return;
      if (typeof dlg.showModal === 'function') { if (!dlg.open) dlg.showModal(); }
      else { dlg.setAttribute('open', ''); dlg.classList.add('fallback'); }
    }
    function closeToc() {
      if (!dlg) return;
      if (typeof dlg.close === 'function' && dlg.open) dlg.close();
      else { dlg.removeAttribute('open'); dlg.classList.remove('fallback'); }
    }
    if (open) open.addEventListener('click', openToc);
    if (close) close.addEventListener('click', closeToc);
    if (dlg) {
      dlg.addEventListener('click', function (e) { if (e.target === dlg) closeToc(); });
      dlg.addEventListener('close', function () { if (open) open.focus(); });
      $('#toc-list', dlg).addEventListener('click', function (e) { if (e.target.closest('a')) closeToc(); });
    }
  }

  window.RK = { init: init, resume: resume, go: null };

  setTheme(root.getAttribute('data-theme') || 'paper');
  setFs(parseInt(root.getAttribute('data-fs') || '2', 10));
  bindStatic();
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
