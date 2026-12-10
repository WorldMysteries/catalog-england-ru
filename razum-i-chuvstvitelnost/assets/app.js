/* «Читальня» — поведение издания: темы, шрифт, прогресс, закладки, читалка */
(function () {
  'use strict';

  var doc = document.documentElement;
  var body = document.body;

  /* ---------- тема оформления ---------- */

  var THEMES = ['paper', 'sepia', 'dark'];
  var THEME_NAMES = { paper: 'Бумага', sepia: 'Сепия', dark: 'Ночь' };

  function getTheme() {
    var t = doc.dataset.theme;
    return THEMES.indexOf(t) >= 0 ? t : 'paper';
  }

  function applyTheme(t) {
    doc.dataset.theme = t;
    try { localStorage.setItem('ss_theme', t); } catch (e) {}
    var btn = document.querySelector('.theme-btn');
    if (btn) btn.title = 'Тема: ' + THEME_NAMES[t];
  }

  var themeBtn = document.querySelector('.theme-btn');
  if (themeBtn) {
    themeBtn.title = 'Тема: ' + THEME_NAMES[getTheme()];
    themeBtn.addEventListener('click', function () {
      var next = THEMES[(THEMES.indexOf(getTheme()) + 1) % THEMES.length];
      applyTheme(next);
    });
  }

  /* ---------- размер шрифта ---------- */

  var FS = ['s', 'm', 'l', 'xl'];

  function applyFs(fs) {
    if (FS.indexOf(fs) < 0) fs = 'm';
    doc.dataset.fs = fs;
    try { localStorage.setItem('ss_fs', fs); } catch (e) {}
  }

  document.querySelectorAll('.fs-ctl button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cur = FS.indexOf(doc.dataset.fs || 'm');
      if (cur < 0) cur = 1;
      var next = btn.dataset.fs === 'inc' ? Math.min(cur + 1, FS.length - 1) : Math.max(cur - 1, 0);
      applyFs(FS[next]);
    });
  });

  /* ---------- лента прогресса чтения ---------- */

  var bar = document.querySelector('.ribbon-bar');
  var paintRibbon = function () {
    if (!bar) return;
    var max = doc.scrollHeight - window.innerHeight;
    var y = window.scrollY || doc.scrollTop;
    bar.style.width = (max > 40 ? Math.min(100, (y / max) * 100) : 0) + '%';
  };
  if (bar) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(function () { ticking = false; paintRibbon(); }); }
    }, { passive: true });
    window.addEventListener('resize', paintRibbon);
  }

  /* ---------- утилиты хранения ---------- */

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }

  var VOLUMES = ['Книга первая', 'Книга вторая', 'Книга третья'];
  function volumeOf(n) { return n <= 22 ? 1 : n <= 36 ? 2 : 3; }

  /* ================================================================
     Страницы глав
     ================================================================ */

  var chapterNum = parseInt(body.dataset.chapter || '0', 10);
  var isChapter = chapterNum > 0;

  if (isChapter) {
    lsSet('ss_last', String(chapterNum));

    /* закладка */
    var markBtn = document.getElementById('mark-btn');
    var markLabel = markBtn ? markBtn.querySelector('.mark-label') : null;
    var readMark = function () { return parseInt(lsGet('ss_mark') || '0', 10) || 0; };
    var paintMark = function () {
      var on = readMark() === chapterNum;
      if (markBtn) {
        markBtn.classList.toggle('is-active', on);
        markBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (markLabel) markLabel.textContent = on ? 'Убрать закладку' : 'Заложить закладку';
      }
    };
    if (markBtn) {
      markBtn.addEventListener('click', function () {
        if (readMark() === chapterNum) lsDel('ss_mark'); else lsSet('ss_mark', String(chapterNum));
        paintMark();
      });
      paintMark();
    }

    /* клавиатура: стрелки влево/вправо */
    document.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      var prev = document.querySelector('.pn-nav .pn.prev');
      var next = document.querySelector('.pn-nav .pn.next');
      if (e.key === 'ArrowLeft' && prev && !prev.classList.contains('is-disabled')) window.location.href = prev.getAttribute('href');
      if (e.key === 'ArrowRight' && next && !next.classList.contains('is-disabled')) window.location.href = next.getAttribute('href');
    });
  }

  /* ================================================================
     Главная: видовые разделы, закладки и автономная читалка
     ================================================================ */

  if (body.classList.contains('page-index')) {
    var views = ['index-view', 'chapter-view', 'ov-personazhi', 'ov-o-knige', 'ov-notes'];
    var current = 'index-view';

    function $(id) { return document.getElementById(id); }
    function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

    var ORN = '<svg class="orn" viewBox="0 0 240 24" fill="none" aria-hidden="true"><path d="M120 4c-6 0-10 3-14 8-4-5-8-8-14-8 5 3 8 6 10 8-2 2-5 5-10 8 6 0 10-3 14-8 4 5 8 8 14 8-5-3-8-6-10-8 2-2 5-5 10-8Z" fill="currentColor" opacity=".55"/><path d="M4 12h78M158 12h78" stroke="currentColor" stroke-width="1" opacity=".4"/></svg>';

    /* доступность отдельных страниц на сервере: определяется один раз */
    var filesReachable = null; // null = неизвестно, true/false после первой проверки
    function probe(url, cb) {
      try {
        var xhr = new XMLHttpRequest();
        xhr.open('HEAD', url, true);
        xhr.onload = function () { cb(xhr.status >= 200 && xhr.status < 400); };
        xhr.onerror = function () { cb(false); };
        xhr.send();
      } catch (err) { cb(false); }
    }

    function showView(id) {
      views.forEach(function (v) { var el = $(v); if (el) el.hidden = v !== id; });
      current = id;
      window.scrollTo(0, 0);
      if (id === 'index-view') paintIndexExtras();
      paintRibbon();
    }

    /* «Продолжить чтение» + подсветка закладки */
    function paintIndexExtras() {
      var last = parseInt(lsGet('ss_last') || '0', 10) || 0;
      var mark = parseInt(lsGet('ss_mark') || '0', 10) || 0;

      var banner = $('continue');
      if (banner) {
        if (last > 0) {
          var link = banner.querySelector('.cb-link');
          var text = banner.querySelector('.cb-text');
          if (link) link.setAttribute('href', 'chapters/chapter-' + String(last).padStart(2, '0') + '.html');
          if (text) {
            text.textContent = last === 1
              ? 'Вы начали читать — вернуться к главе I?'
              : 'Чтение прервалось на ' + last + '-й главе. Продолжить?';
          }
          banner.classList.add('show');
        } else {
          banner.classList.remove('show');
        }
      }

      document.querySelectorAll('.toc-item[data-n]').forEach(function (row) {
        row.classList.toggle('is-marked', parseInt(row.dataset.n, 10) === mark);
      });
    }
    paintIndexExtras();

    /* ---------- автономная читалка (главы из встроенного текста) ---------- */

    var overlayChapter = 0;
    var fileOf = function (n) { return 'chapters/chapter-' + String(n).padStart(2, '0') + '.html'; };

    function renderOverlay(n) {
      var paras = (window.SS_TEXT || {})[n];
      var host = $('chapter-view');
      if (!paras || !host) return false;
      overlayChapter = n;
      lsSet('ss_last', String(n));
      var vol = volumeOf(n);
      var roman = String(n);
      var book = window.SS_BOOK;
      if (book && book.chapters && book.chapters[n - 1] && book.chapters[n - 1].roman) {
        roman = book.chapters[n - 1].roman;
      }
      var mark = parseInt(lsGet('ss_mark') || '0', 10) || 0;
      var bodyHtml = paras.map(function (p, i) {
        return '<p' + (i === 0 ? ' class="lead"' : '') + '>' + esc(p) + '</p>';
      }).join('\n');

      host.innerHTML =
        '<main class="reader"><article class="chapter">' +
        '<header class="chapter-head">' +
        '<p class="kicker"><span class="kicker-vol">' + VOLUMES[vol - 1] + '</span><span class="kicker-sep" aria-hidden="true">·</span><span>Джейн Остин</span></p>' +
        '<div class="chapter-numeral" aria-hidden="true">' + roman + '</div>' +
        '<h1 class="chapter-title">Глава ' + n + '</h1>' + ORN +
        '</header>' +
        '<div class="chapter-body">' + bodyHtml + '</div>' +
        '<footer class="chapter-end">' + ORN + '</footer>' +
        '<div class="chapter-tools"><button type="button" class="mark-btn' + (mark === n ? ' is-active' : '') + '" id="ov-mark"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.2L5 21V4a1 1 0 0 1 1-1Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg><span class="mark-label">' + (mark === n ? 'Убрать закладку' : 'Заложить закладку') + '</span></button></div>' +
        '<nav class="pn-nav">' +
        (n > 1
          ? '<a class="pn prev" href="' + fileOf(n - 1) + '" data-n="' + (n - 1) + '"><span class="pn-dir">Предыдущая</span><span class="pn-title">Глава ' + (n - 1) + '</span></a>'
          : '<a class="pn prev" href="#index" data-n="0"><span class="pn-dir">К началу</span><span class="pn-title">Оглавление</span></a>') +
        '<a class="pn toc-link" href="#index" data-n="0"><span class="pn-dir">Оглавление</span><span class="pn-title">Все главы</span></a>' +
        (n < 50
          ? '<a class="pn next" href="' + fileOf(n + 1) + '" data-n="' + (n + 1) + '"><span class="pn-dir">Следующая</span><span class="pn-title">Глава ' + (n + 1) + '</span></a>'
          : '<span class="pn next is-disabled"><span class="pn-dir">Конец издания</span><span class="pn-title">·</span></span>') +
        '</nav>' +
        '</article></main>';
      showView('chapter-view');
      return true;
    }

    $('chapter-view').addEventListener('click', function (e) {
      var btn = e.target.closest('#ov-mark');
      if (btn) {
        var mark = parseInt(lsGet('ss_mark') || '0', 10) || 0;
        if (mark === overlayChapter) lsDel('ss_mark'); else lsSet('ss_mark', String(overlayChapter));
        var on = parseInt(lsGet('ss_mark') || '0', 10) === overlayChapter;
        btn.classList.toggle('is-active', on);
        btn.querySelector('.mark-label').textContent = on ? 'Убрать закладку' : 'Заложить закладку';
        paintIndexExtras();
        return;
      }
      var a = e.target.closest('.pn[data-n]');
      if (!a) return;
      e.preventDefault();
      var n = parseInt(a.dataset.n, 10);
      if (!n) { showView('index-view'); return; }
      if (!renderOverlay(n)) window.location.href = a.getAttribute('href');
    });

    /* ---------- маршрутизация внутренних ссылок ---------- */

    var AUX = { 'personazhi.html': 'ov-personazhi', 'o-knige.html': 'ov-o-knige', 'notes.html': 'ov-notes' };

    document.addEventListener('click', function (e) {
      if (e.defaultPrevented) return;
      var a = e.target.closest('a[href]');
      if (!a) return;
      var href = a.getAttribute('href');
      if (!href || /^(https?:|mailto:|tel:|#)/.test(href)) return;

      /* внутри оверлеев: возврат к оглавлению */
      if (current !== 'index-view' && (href === 'index.html' || href === '../index.html')) {
        e.preventDefault();
        showView('index-view');
        return;
      }
      if (current !== 'index-view' && AUX[href]) {
        e.preventDefault();
        var el = $(AUX[href]);
        if (el) showView(AUX[href]); else window.location.href = href;
        return;
      }

      /* главы: настоящая страница либо встроенный текст */
      var m = href.match(/^chapters\/chapter-(\d+)\.html$/);
      if (!m) return;
      e.preventDefault();
      var n = parseInt(m[1], 10);
      if (filesReachable === true) { window.location.href = href; return; }
      if (filesReachable === false) { if (!renderOverlay(n)) window.location.href = href; return; }
      probe(href, function (ok) {
        filesReachable = ok;
        if (ok) window.location.href = href;
        else if (!renderOverlay(n)) window.location.href = href;
      });
    });

    /* клавиатура в читалке */
    document.addEventListener('keydown', function (e) {
      if (current === 'index-view' || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'Escape') { showView('index-view'); return; }
      if (current === 'chapter-view') {
        if (e.key === 'ArrowLeft' && overlayChapter > 1) renderOverlay(overlayChapter - 1);
        if (e.key === 'ArrowRight' && overlayChapter < 50) renderOverlay(overlayChapter + 1);
      }
    });
  }
})();
