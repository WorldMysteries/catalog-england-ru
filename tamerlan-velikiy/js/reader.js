/* «Тамерлан Великий» — логика чтения. Чистый JS, без зависимостей. */
(function () {
  'use strict';

  var doc = document.documentElement;
  var body = document.body;
  var pageId = body.dataset.page || 'index';
  var LS = {
    theme: 'tm-theme',
    fs: 'tm-fs',
    pos: 'tm-pos-' + pageId
  };

  /* ---------- тема ---------- */
  var THEME_KEY = LS.theme;
  function setTheme(t) {
    doc.dataset.theme = t;
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
  }
  document.querySelectorAll('.theme-btn').forEach(function (btn) {
    btn.addEventListener('click', function () { setTheme(btn.dataset.theme); });
  });

  /* ---------- размер шрифта ---------- */
  var FS_MIN = 15, FS_MAX = 27;
  function getFs() {
    var v = parseFloat(getComputedStyle(doc).getPropertyValue('--fs')) || 19;
    return v;
  }
  function setFs(v) {
    v = Math.min(FS_MAX, Math.max(FS_MIN, Math.round(v)));
    doc.style.setProperty('--fs', v + 'px');
    try { localStorage.setItem(LS.fs, String(v)); } catch (e) {}
  }
  var down = document.getElementById('fs-down');
  var up = document.getElementById('fs-up');
  if (down) down.addEventListener('click', function () { setFs(getFs() - 1); });
  if (up) up.addEventListener('click', function () { setFs(getFs() + 1); });

  /* ---------- прогресс чтения ---------- */
  var progress = document.querySelector('.progress i');
  var totop = document.getElementById('totop');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var h = doc.scrollHeight - window.innerHeight;
      var p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
      if (progress) progress.style.width = (p * 100).toFixed(2) + '%';
      if (totop) totop.classList.toggle('show', window.scrollY > 650);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (totop) totop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- боковое оглавление ---------- */
  var drawer = document.getElementById('drawer');
  var overlay = document.getElementById('overlay');
  var tocBtn = document.getElementById('toc-btn');
  var closeBtn = document.getElementById('drawer-close');

  function markCurrent() {
    document.querySelectorAll('.drawer-link').forEach(function (a) {
      a.classList.toggle('current', a.dataset.nav === pageId);
    });
  }
  function openDrawer() {
    if (!drawer) return;
    drawer.classList.add('open');
    if (overlay) overlay.classList.add('open');
    body.style.overflow = 'hidden';
  }
  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('open');
    if (overlay) overlay.classList.remove('open');
    body.style.overflow = '';
  }
  if (tocBtn) tocBtn.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  if (overlay) overlay.addEventListener('click', closeDrawer);
  markCurrent();

  /* ---------- клавиатура: ←/→ листание, O — оглавление ---------- */
  var prevHref = body.dataset.prev;
  var nextHref = body.dataset.next;
  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    if (e.key === 'Escape') { closeDrawer(); return; }
    if (drawer && drawer.classList.contains('open')) return;
    if (e.key === 'ArrowRight' && nextHref) location.href = nextHref;
    else if (e.key === 'ArrowLeft' && prevHref) location.href = prevHref;
    else if ((e.key === 'o' || e.key === 'O' || e.key === 'щ' || e.key === 'Щ') && tocBtn) openDrawer();
  });

  /* ---------- запоминание места чтения ---------- */
  var toast = document.getElementById('toast');
  var savedPos = 0;
  try { savedPos = parseFloat(localStorage.getItem(LS.pos)) || 0; } catch (e) {}

  var saveTimer = null;
  window.addEventListener('scroll', function () {
    if (saveTimer) return;
    saveTimer = setTimeout(function () {
      saveTimer = null;
      var h = doc.scrollHeight - window.innerHeight;
      if (h <= 0) return;
      var p = window.scrollY / h;
      try {
        if (p < 0.03 || p > 0.97) localStorage.removeItem(LS.pos);
        else localStorage.setItem(LS.pos, p.toFixed(4));
      } catch (e) {}
    }, 600);
  }, { passive: true });

  if (toast && savedPos > 0.05 && savedPos < 0.93 && !location.hash) {
    toast.hidden = false;
    var go = document.getElementById('toast-go');
    var no = document.getElementById('toast-no');
    if (go) go.addEventListener('click', function () {
      var h = doc.scrollHeight - window.innerHeight;
      window.scrollTo({ top: savedPos * h - 60, behavior: 'smooth' });
      toast.hidden = true;
    });
    if (no) no.addEventListener('click', function () { toast.hidden = true; });
  }

  /* ---------- угольки на обложке ---------- */
  if (body.classList.contains('cover')) {
    var field = document.querySelector('.embers');
    if (field) {
      for (var i = 0; i < 16; i++) {
        var s = document.createElement('i');
        var size = 2 + Math.random() * 3.5;
        s.style.left = (4 + Math.random() * 92) + '%';
        s.style.width = s.style.height = size + 'px';
        s.style.setProperty('--dx', ((Math.random() * 2 - 1) * 60).toFixed(0) + 'px');
        s.style.animationDuration = (7 + Math.random() * 9) + 's';
        s.style.animationDelay = (Math.random() * 12) + 's';
        field.appendChild(s);
      }
    }
    /* появление блоков содержания при прокрутке */
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.12 });
      document.querySelectorAll('.toc-part, .toc-extra a').forEach(function (el) { io.observe(el); });
    } else {
      document.querySelectorAll('.toc-part, .toc-extra a').forEach(function (el) { el.classList.add('in'); });
    }
  }
})();
