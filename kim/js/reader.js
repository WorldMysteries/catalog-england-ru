/* ================================================================
   Читалка «Кима»: тема, кегль, прогресс, оглавление, клавиши
   ================================================================ */
(function () {
  'use strict';

  var STORE = {
    theme: 'kim.theme',
    font: 'kim.font',
    last: 'kim.last',
    lastFrac: 'kim.lastFrac',
    pos: 'kim.pos',
  };
  var THEMES = ['day', 'lamp', 'night'];
  var MIN_PX = 15;
  var MAX_PX = 24;

  var doc = document.documentElement;
  var body = document.body;
  var chapterId = body.dataset.chapter; // ch-01 … ch-15
  var chapterIndex = parseInt(body.dataset.chapterIndex, 10) || 0;
  var book = window.KIM_BOOK;

  function store(key, val) {
    try {
      if (val === undefined) return localStorage.getItem(key);
      if (val === null) return localStorage.removeItem(key);
      localStorage.setItem(key, val);
    } catch (e) { /* приватный режим — работаем без памяти */ }
  }

  /* ---------- Тема и кегль ---------- */
  function applyTheme(t) {
    if (THEMES.indexOf(t) < 0) t = 'day';
    if (t === 'day') doc.removeAttribute('data-theme');
    else doc.setAttribute('data-theme', t);
  }
  function currentTheme() {
    return doc.getAttribute('data-theme') || 'day';
  }
  function applyFont(px) {
    px = Math.max(MIN_PX, Math.min(MAX_PX, px));
    doc.style.setProperty('--prose-px', px + 'px');
    return px;
  }

  applyTheme(store(STORE.theme) || 'day');
  var fontPx = applyFont(parseInt(store(STORE.font), 10) || 19);

  var btnMinus = document.getElementById('fontMinus');
  var btnPlus = document.getElementById('fontPlus');
  if (btnMinus && btnPlus) {
    btnMinus.addEventListener('click', function () {
      fontPx = applyFont(fontPx - 1);
      store(STORE.font, fontPx);
    });
    btnPlus.addEventListener('click', function () {
      fontPx = applyFont(fontPx + 1);
      store(STORE.font, fontPx);
    });
  }

  var btnTheme = document.getElementById('themeBtn');
  function cycleTheme() {
    var next = THEMES[(THEMES.indexOf(currentTheme()) + 1) % THEMES.length];
    applyTheme(next);
    store(STORE.theme, next);
  }
  if (btnTheme) btnTheme.addEventListener('click', cycleTheme);

  /* ---------- Выпадающее оглавление ---------- */
  var tocBtn = document.getElementById('tocBtn');
  var tocPanel = document.getElementById('tocPanel');
  function closeToc() {
    if (!tocPanel) return;
    tocPanel.hidden = true;
    if (tocBtn) tocBtn.setAttribute('aria-expanded', 'false');
  }
  if (tocBtn && tocPanel) {
    tocBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      tocPanel.hidden = !tocPanel.hidden;
      tocBtn.setAttribute('aria-expanded', String(!tocPanel.hidden));
    });
    tocPanel.addEventListener('click', function (e) { e.stopPropagation(); });
    document.addEventListener('click', closeToc);
  }

  /* ---------- Прогресс по всей книге ---------- */
  var fill = document.getElementById('progressFill');
  var where = document.getElementById('whereLabel');
  var wordsBefore = 0;
  var chapterWords = 0;
  var totalWords = 0;
  if (book && book.chapters) {
    totalWords = book.totalWords || 1;
    for (var i = 0; i < chapterIndex; i++) wordsBefore += book.chapters[i].words;
    chapterWords = (book.chapters[chapterIndex] && book.chapters[chapterIndex].words) || 0;
  }

  var ticking = false;
  function chapterFraction() {
    var max = doc.scrollHeight - window.innerHeight;
    if (max <= 0) return 1;
    return Math.max(0, Math.min(1, (window.scrollY || doc.scrollTop) / max));
  }
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var frac = chapterFraction();
      var globalFrac = totalWords ? (wordsBefore + frac * chapterWords) / totalWords : frac;
      if (fill) fill.style.transform = 'scaleX(' + globalFrac.toFixed(4) + ')';
      if (where) {
        var roman = book && book.chapters ? book.chapters[chapterIndex].num : '';
        where.textContent = 'Глава ' + roman + ' из XV · ' + Math.round(globalFrac * 100) + '% книги';
      }
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ---------- Память места и «продолжить чтение» ---------- */
  store(STORE.last, chapterId);

  function rememberPosition() {
    store(STORE.lastFrac, chapterFraction().toFixed(4));
    try {
      var pos = JSON.parse(store(STORE.pos) || '{}');
      pos[chapterId] = window.scrollY || 0;
      store(STORE.pos, JSON.stringify(pos));
    } catch (e) { /* не критично */ }
  }
  window.addEventListener('pagehide', rememberPosition);

  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return; // вернулись кнопкой «назад» — восстанавливаем место
    try {
      var pos = JSON.parse(store(STORE.pos) || '{}');
      if (typeof pos[chapterId] === 'number' && pos[chapterId] > 0) window.scrollTo(0, pos[chapterId]);
    } catch (err) { /* пусто */ }
  });

  /* ---------- Клавиатура: листание глав, тема ---------- */
  var prevLink = document.querySelector('.chnav__card--prev');
  var nextLink = document.querySelector('.chnav__card--next');
  document.addEventListener('keydown', function (e) {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (!tocPanel || tocPanel.hidden) {
      if (e.key === 'ArrowLeft' && prevLink) { rememberPosition(); prevLink.click(); }
      if (e.key === 'ArrowRight' && nextLink) { rememberPosition(); nextLink.click(); }
    }
    if (e.key === 'Escape') closeToc();
    if (e.key === 't' || e.key === 'T' || e.key === 'е' || e.key === 'Е') cycleTheme();
  });

  /* ---------- Появление заголовка главы ---------- */
  var head = document.querySelector('.chapter__head');
  if (head) {
    requestAnimationFrame(function () {
      setTimeout(function () { head.classList.add('in'); }, 60);
    });
  }

  onScroll();
})();
