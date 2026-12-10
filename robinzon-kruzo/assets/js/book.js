/* ============================================================
   Робинзон Крузо — общее поведение многостраничного издания.
   Чистый JavaScript, без зависимостей. Настройки — localStorage.
   ============================================================ */
(function () {
  'use strict';

  var RB = window.RB || { chapters: [], parts: [] };
  var CHAPTERS = RB.chapters || [];
  var SEARCH = window.RB_SEARCH || [];
  var PREFIX = 'rb:';

  /* ---------- утилиты хранилища ---------- */
  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(PREFIX + key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch (e) { return fallback; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch (e) {}
  }
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function escapeRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function base() { return (document.body.getAttribute('data-base') || ''); }
  function chapterHref(id) { return base() + 'glavy/' + id + '.html'; }
  function chapterByN(n) { for (var i = 0; i < CHAPTERS.length; i++) if (CHAPTERS[i].n === n) return CHAPTERS[i]; return null; }

  var readMap = readJSON('read', {});
  var bookmarkMap = readJSON('bm', {});
  var posMap = readJSON('pos', {});

  /* ---------- тема ---------- */
  var root = document.documentElement;
  function syncThemeButtons(t) {
    $all('[data-set-theme]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-set-theme') === t ? 'true' : 'false');
    });
  }
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    try { localStorage.setItem(PREFIX + 'theme', t); } catch (e) {}
    syncThemeButtons(t);
  }
  syncThemeButtons(root.getAttribute('data-theme') || 'paper');
  $all('[data-set-theme]').forEach(function (btn) {
    btn.addEventListener('click', function () { setTheme(btn.getAttribute('data-set-theme')); });
  });

  /* кнопка-закладка в шапке имеет смысл только на странице главы */
  (function hideHeaderBookmarkOffReader() {
    var p = document.body.getAttribute('data-page');
    if (p !== 'reader') {
      var hb = document.getElementById('bm-toggle');
      if (hb) hb.style.display = 'none';
    }
  })();

  /* ---------- размер шрифта ---------- */
  function currentFs() { return parseInt(root.getAttribute('data-fs') || '1', 10) || 1; }
  function setFs(v) {
    v = clamp(v, 0, 4);
    root.setAttribute('data-fs', String(v));
    try { localStorage.setItem(PREFIX + 'fs', String(v)); } catch (e) {}
  }
  var fsUp = $('#fs-up'), fsDown = $('#fs-down');
  if (fsUp) fsUp.addEventListener('click', function () { setFs(currentFs() + 1); });
  if (fsDown) fsDown.addEventListener('click', function () { setFs(currentFs() - 1); });

  /* ---------- активный пункт верхней навигации ---------- */
  (function markNav() {
    var file = location.pathname.split('/').pop() || 'index.html';
    var map = {
      'soderzhanie.html': 'soderzhanie.html', 'marshrut.html': 'marshrut.html',
      'geroi.html': 'geroi.html', 'o-knige.html': 'o-knige.html', 'author.html': 'author.html',
      'citaty.html': 'citaty.html', 'slovar.html': 'slovar.html', 'poisk.html': 'poisk.html',
      'zakladki.html': 'zakladki.html'
    };
    var key = map[file];
    if (key) $all('.header-nav a').forEach(function (a) {
      if (a.getAttribute('href').indexOf(key) !== -1) a.setAttribute('aria-current', 'page');
    });
  })();

  /* ---------- drawer: содержание ---------- */
  var drawer = $('#drawer'), overlay = $('#drawer-overlay'),
      openBtn = $('#drawer-open'), closeBtn = $('#drawer-close'),
      drawerNav = $('#drawer-nav'), filterInput = $('#drawer-filter-input');

  var SECTION_LINKS = [
    ['soderzhanie.html', 'Оглавление'],
    ['marshrut.html', 'Маршрут Робинзона'],
    ['geroi.html', 'Герои и места'],
    ['citaty.html', 'Цитаты'],
    ['slovar.html', 'Словарь эпохи'],
    ['author.html', 'Даниэль Дефо'],
    ['o-knige.html', 'Об издании'],
    ['zakladki.html', 'Закладки'],
    ['poisk.html', 'Поиск']
  ];

  function buildDrawer() {
    if (!drawerNav) return;
    var html = '<div class="dn-group-label">Разделы издания</div>';
    SECTION_LINKS.forEach(function (pair) {
      html += '<a class="dn-link dn-section" href="' + base() + pair[0] + '"><span class="t">' + pair[1] + '</span></a>';
    });
    html += '<div class="dn-group-label ch-label">Главы романа · 30</div><div class="dn-chapters">';
    CHAPTERS.forEach(function (c) {
      html += '<a class="dn-link dn-chapter" data-ch="' + c.n + '" href="' + chapterHref(c.id) + '">' +
        '<span class="n">' + String(c.n).padStart(2, '0') + '</span>' +
        '<span class="t">' + escapeHtml(c.title) + '</span>' +
        '<span class="tick" aria-hidden="true">✓</span></a>';
    });
    html += '</div>';
    drawerNav.innerHTML = html;
    applyReadTicks();
    var cur = document.body.getAttribute('data-ch');
    if (cur) {
      var link = $('.dn-chapter[data-ch="' + cur + '"]', drawerNav);
      if (link) link.classList.add('current');
    }
  }
  function applyReadTicks() {
    if (!drawerNav) return;
    $all('.dn-chapter', drawerNav).forEach(function (a) {
      var n = a.getAttribute('data-ch');
      a.classList.toggle('read', !!readMap[n]);
    });
  }
  buildDrawer();

  function openDrawer() {
    if (!drawer) return;
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    if (overlay) { overlay.hidden = false; requestAnimationFrame(function () { overlay.classList.add('show'); }); }
    document.body.classList.add('drawer-lock');
    if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
    if (filterInput) setTimeout(function () { filterInput.focus(); }, 250);
  }
  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    if (overlay) { overlay.classList.remove('show'); setTimeout(function () { overlay.hidden = true; }, 300); }
    document.body.classList.remove('drawer-lock');
    if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
  }
  if (openBtn) openBtn.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  if (overlay) overlay.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });

  if (filterInput) {
    filterInput.addEventListener('input', function () {
      var q = filterInput.value.trim().toLowerCase().replace(/ё/g, 'е');
      $all('.dn-chapter', drawerNav).forEach(function (a) {
        var t = a.querySelector('.t').textContent.toLowerCase().replace(/ё/g, 'е');
        var n = a.querySelector('.n').textContent;
        a.classList.toggle('hidden', q && t.indexOf(q) === -1 && n.indexOf(q) === -1);
      });
      $all('.ch-label', drawerNav).forEach(function (l) { l.style.display = q ? 'none' : ''; });
    });
  }

  /* ---------- прогресс: шапка, полоса, to-top ---------- */
  var bar = $('#progress-bar'), toTop = $('#to-top'), header = $('#site-header');
  var ticking = false;
  function onScroll() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var frac = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
    if (bar) bar.style.width = (frac * 100).toFixed(2) + '%';
    if (toTop) toTop.classList.toggle('show', window.scrollY > 640);
    if (header) header.classList.toggle('scrolled', window.scrollY > 10);
    if (document.body.getAttribute('data-page') === 'reader') savePosition(frac);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  onScroll();

  /* ---------- прогресс чтения (общий) ---------- */
  function readCount() { return Object.keys(readMap).filter(function (k) { return readMap[k]; }).length; }
  function updateProgressUI() {
    var count = readCount();
    var total = CHAPTERS.length || 30;
    var pct = Math.round(count / total * 100);
    var df = $('#drawer-progress-fill'), dt = $('#drawer-progress-text');
    if (df) df.style.width = pct + '%';
    if (dt) dt.textContent = count + ' / ' + total + ' прочитано';
    var tf = $('#toc-progress-fill'), tt = $('#toc-progress-text');
    if (tf) tf.style.width = pct + '%';
    if (tt) tt.textContent = count === 0
      ? 'Отметьте первую прочитанную главу — прогресс появится здесь'
      : 'Вы прочитали ' + count + ' из ' + total + ' глав (' + pct + '%)';
    $all('[data-read-mark]').forEach(function (el) {
      var n = el.getAttribute('data-read-mark');
      if (readMap[n]) el.textContent = '✓ прочитано';
    });
    applyReadTicks();
  }
  function markRead(n) {
    if (!readMap[n]) { readMap[n] = Date.now(); writeJSON('read', readMap); updateProgressUI(); }
  }
  updateProgressUI();

  /* ---------- последняя глава / продолжение ---------- */
  function saveLast(n) { writeJSON('last', { n: n, ts: Date.now() }); }
  function getLast() { return readJSON('last', null); }

  /* ---------- страница чтения ---------- */
  var page = document.body.getAttribute('data-page');
  var currentN = parseInt(document.body.getAttribute('data-ch') || '0', 10);
  var saveTimer = null;
  function savePosition(frac) {
    if (!currentN) return;
    posMap[currentN] = frac;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { writeJSON('pos', posMap); saveLast(currentN); }, 400);
  }

  if (page === 'reader' && currentN) {
    var ch = chapterByN(currentN);

    /* восстановление позиции по ?bm=1 / ?last=1 */
    var params = new URLSearchParams(location.search);
    if (params.get('bm') === '1' || params.get('last') === '1') {
      var ratio = 0;
      if (params.get('bm') === '1' && bookmarkMap[currentN]) ratio = bookmarkMap[currentN].ratio || 0;
      if (params.get('last') === '1') ratio = posMap[currentN] || 0;
      window.addEventListener('load', function () {
        setTimeout(function () {
          var max = document.documentElement.scrollHeight - window.innerHeight;
          window.scrollTo(0, Math.round(ratio * max));
        }, 120);
      });
    }

    /* отметка «прочитано» в конце главы */
    var endmark = $('.chapter-endmark');
    if ('IntersectionObserver' in window && endmark) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) markRead(currentN); });
      }, { rootMargin: '0px 0px -8% 0px' });
      io.observe(endmark);
    }
    window.addEventListener('scroll', function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max > 0.965) markRead(currentN);
    }, { passive: true });
    saveLast(currentN);

    /* закладки главы */
    var bmButtons = $all('#bm-toggle,#bm-toggle-2');
    function renderBm() {
      var exists = !!bookmarkMap[currentN];
      bmButtons.forEach(function (b) {
        b.setAttribute('aria-pressed', exists ? 'true' : 'false');
        var label = b.querySelector('span');
        if (label) label.textContent = exists ? 'В закладках' : 'В закладки';
      });
    }
    bmButtons.forEach(function (b) {
      b.addEventListener('click', function () {
        if (bookmarkMap[currentN]) {
          delete bookmarkMap[currentN];
        } else {
          var max = document.documentElement.scrollHeight - window.innerHeight;
          bookmarkMap[currentN] = {
            n: currentN, id: ch ? ch.id : ('glava-' + String(currentN).padStart(2, '0')),
            title: ch ? ch.title : document.querySelector('.chapter-head h1').textContent,
            ratio: max > 0 ? clamp(window.scrollY / max, 0, 1) : 0, ts: Date.now()
          };
          try {
            if (window.matchMedia && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
              var bar2 = $('#progress-bar');
              if (bar2) { bar2.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(1.02)' }], { duration: 200 }); }
            }
          } catch (e) {}
        }
        writeJSON('bm', bookmarkMap);
        renderBm();
      });
    });
    renderBm();

    /* клавиши ←/→ */
    document.addEventListener('keydown', function (e) {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'ArrowLeft' && currentN > 1) location.href = 'glava-' + String(currentN - 1).padStart(2, '0') + '.html';
      if (e.key === 'ArrowRight' && currentN < CHAPTERS.length) location.href = 'glava-' + String(currentN + 1).padStart(2, '0') + '.html';
    });

    /* подсветка запроса ?q= */
    var q = params.get('q');
    if (q) {
      var target = $('#chapter-text');
      if (target) {
        var terms = q.trim().split(/\s+/).filter(function (w) { return w.length > 2; }).slice(0, 6);
        var firstMark = null;
        terms.forEach(function (term) {
          var re = new RegExp('(' + escapeRe(term) + ')', 'gi');
          var walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT, {
            acceptNode: function (node) {
              if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
              if (node.parentNode && /^(MARK|SCRIPT|STYLE)$/.test(node.parentNode.nodeName)) return NodeFilter.FILTER_REJECT;
              return node.nodeValue.toLowerCase().indexOf(term.toLowerCase()) !== -1
                ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
            }
          });
          var nodes = [];
          while (walker.nextNode()) nodes.push(walker.currentNode);
          nodes.forEach(function (node) {
            var frag = document.createDocumentFragment();
            var parts = node.nodeValue.split(re);
            parts.forEach(function (part, i) {
              if (i % 2 === 1) {
                var m = document.createElement('mark');
                m.textContent = part;
                if (!firstMark) firstMark = m;
                frag.appendChild(m);
              } else frag.appendChild(document.createTextNode(part));
            });
            node.parentNode.replaceChild(frag, node);
          });
        });
        if (firstMark) setTimeout(function () { firstMark.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 250);
      }
    }

    /* чтение вслух */
    var ttsBtn = $('#tts-toggle'), stopBtn = $('#tts-stop'), utter = null;
    function ttsText() {
      var title = $('.chapter-head h1');
      var paras = $all('#chapter-text p').map(function (p) { return p.textContent; });
      return (title ? title.textContent + '. ' : '') + paras.join('\n');
    }
    function setTtsUI(state) {
      if (!ttsBtn) return;
      var label = ttsBtn.querySelector('span');
      ttsBtn.setAttribute('aria-pressed', state !== 'idle' ? 'true' : 'false');
      if (label) label.textContent = state === 'speaking' ? 'Пауза' : state === 'paused' ? 'Продолжить' : 'Читать вслух';
      if (stopBtn) stopBtn.hidden = state === 'idle';
    }
    if (ttsBtn && 'speechSynthesis' in window) {
      ttsBtn.addEventListener('click', function () {
        var ss = window.speechSynthesis;
        if (ss.speaking && !ss.paused) { ss.pause(); setTtsUI('paused'); return; }
        if (ss.paused) { ss.resume(); setTtsUI('speaking'); return; }
        utter = new SpeechSynthesisUtterance(ttsText());
        utter.lang = 'ru-RU'; utter.rate = 0.96; utter.pitch = 1;
        var voices = ss.getVoices ? ss.getVoices() : [];
        var ru = voices.filter(function (v) { return /^ru/i.test(v.lang); });
        if (ru.length) {
          var nat = ru.filter(function (v) { return /Natural|Google|Milena|Yuri|Pavel/i.test(v.name); })[0];
          utter.voice = nat || ru[0];
        }
        utter.onend = function () { setTtsUI('idle'); };
        utter.onerror = function () { setTtsUI('idle'); };
        ss.speak(utter);
        setTtsUI('speaking');
      });
      if (stopBtn) stopBtn.addEventListener('click', function () {
        window.speechSynthesis.cancel(); setTtsUI('idle');
      });
      window.addEventListener('beforeunload', function () { try { window.speechSynthesis.cancel(); } catch (e) {} });
    } else if (ttsBtn) {
      ttsBtn.addEventListener('click', function () {
        ttsBtn.querySelector('span').textContent = 'Озвучка не поддерживается';
        setTimeout(function () { setTtsUI('idle'); }, 1800);
      });
    }
  }

  /* ---------- главная ---------- */
  if (page === 'home') {
    var resume = $('#hero-resume');
    var last = getLast();
    if (resume) {
      if (last && chapterByN(last.n)) {
        var lc = chapterByN(last.n);
        resume.innerHTML = 'Продолжить: <a href="' + chapterHref(lc.id) + '?last=1">Глава ' + lc.n + ' · ' + escapeHtml(lc.title) + ' →</a>';
      } else {
        resume.innerHTML = '<a href="' + chapterHref(CHAPTERS[0] ? CHAPTERS[0].id : 'glava-01') + '">Начать чтение с первой главы →</a>';
      }
    }
    if ('IntersectionObserver' in window) {
      var revIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); revIo.unobserve(en.target); } });
      }, { threshold: 0.12 });
      $all('.reveal').forEach(function (el) { revIo.observe(el); });
    } else {
      $all('.reveal').forEach(function (el) { el.classList.add('in'); });
    }
  }

  /* ---------- страница оглавления: continue-баннер ---------- */
  if (page === 'toc') {
    var banner = $('#continue-banner');
    var lastT = getLast();
    if (banner && lastT && chapterByN(lastT.n)) {
      var c = chapterByN(lastT.n);
      banner.hidden = false;
      banner.innerHTML = '<span>Вы остановились на главе ' + c.n + '.</span> ' +
        '<a class="btn-primary" href="glavy/' + c.id + '.html?last=1">Продолжить: ' + escapeHtml(c.title) + ' →</a>';
    }
  }

  /* ---------- закладки ---------- */
  if (page === 'bookmarks') {
    var statsEl = $('#bm-stats'), listEl = $('#bm-list'), readListEl = $('#read-list'), emptyEl = $('#bm-empty');
    function renderBookmarksPage() {
      var bms = Object.keys(bookmarkMap).map(function (k) { return bookmarkMap[k]; }).sort(function (a, b) { return a.n - b.n; });
      var reads = Object.keys(readMap).map(Number).sort(function (a, b) { return a - b; });
      var readMin = reads.reduce(function (acc, n) { var c = chapterByN(n); return acc + (c ? c.min : 0); }, 0);
      if (statsEl) statsEl.innerHTML =
        '<div class="stat"><strong>' + bms.length + '</strong><span>закладок</span></div>' +
        '<div class="stat"><strong>' + reads.length + '</strong><span>глав прочитано</span></div>' +
        '<div class="stat"><strong>' + Math.round(reads.length / (CHAPTERS.length || 30) * 100) + '%</strong><span>книги</span></div>' +
        '<div class="stat"><strong>' + readMin + '</strong><span>минут чтения</span></div>';
      if (listEl) {
        listEl.innerHTML = bms.length ? bms.map(function (b) {
          return '<div class="bm-item" data-n="' + b.n + '"><div class="bm-main">' +
            '<a class="bm-title" href="' + chapterHref(b.id) + '?bm=1">Глава ' + b.n + ' · ' + escapeHtml(b.title) + '</a>' +
            '<span class="bm-sub">Сохранена позиция чтения · ' + new Date(b.ts).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }) + '</span></div>' +
            '<div class="bm-actions"><a class="mini-btn primary" href="' + chapterHref(b.id) + '?bm=1">Читать</a>' +
            '<button class="mini-btn danger js-rm-bm" type="button" data-n="' + b.n + '">Удалить</button></div></div>';
        }).join('') : '<p class="bm-sub" style="text-align:center;padding:.6rem">Закладок пока нет — поставьте её кнопкой «В закладки» в любой главе.</p>';
      }
      if (readListEl) {
        readListEl.innerHTML = reads.length ? reads.map(function (n) {
          var c = chapterByN(n); if (!c) return '';
          return '<div class="bm-item"><div class="bm-main"><a class="bm-title" style="font-size:1.12rem" href="' + chapterHref(c.id) + '">Глава ' + n + ' · ' + escapeHtml(c.title) + '</a>' +
            '<span class="bm-sub">~' + c.min + ' мин · прочитано</span></div>' +
            '<div class="bm-actions"><a class="mini-btn" href="' + chapterHref(c.id) + '">Перечитать</a></div></div>';
        }).join('') : '<p class="bm-sub" style="text-align:center;padding:.6rem">Отметки о прочитанных главах появятся здесь автоматически в конце главы.</p>';
      }
      if (emptyEl) emptyEl.style.display = (bms.length || reads.length) ? 'none' : 'block';
    }
    renderBookmarksPage();
    document.addEventListener('click', function (e) {
      var rm = e.target.closest('.js-rm-bm');
      if (rm) { delete bookmarkMap[rm.getAttribute('data-n')]; writeJSON('bm', bookmarkMap); renderBookmarksPage(); updateProgressUI(); }
      var clearBm = e.target.closest('#clear-bm');
      if (clearBm) { Object.keys(bookmarkMap).forEach(function (k) { delete bookmarkMap[k]; }); writeJSON('bm', bookmarkMap); renderBookmarksPage(); }
      var clearRead = e.target.closest('#clear-read');
      if (clearRead) { Object.keys(readMap).forEach(function (k) { delete readMap[k]; }); writeJSON('read', readMap); updateProgressUI(); renderBookmarksPage(); }
    });
  }

  /* ---------- поиск ---------- */
  if (page === 'search') {
    var input = $('#search-input'), status = $('#search-status'), results = $('#search-results');
    function snippet(text, terms) {
      var low = text.toLowerCase();
      var pos = -1;
      for (var i = 0; i < terms.length; i++) { var p = low.indexOf(terms[i]); if (p !== -1) { pos = p; break; } }
      if (pos === -1) pos = 0;
      var start = Math.max(0, pos - 110), end = Math.min(text.length, pos + 230);
      var s = (start > 0 ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '');
      terms.forEach(function (t) {
        if (!t) return;
        s = s.replace(new RegExp(escapeRe(t), 'gi'), function (m) { return '<mark>' + m + '</mark>'; });
      });
      return s;
    }
    function run(q) {
      q = (q || '').trim();
      if (!q) { if (status) status.textContent = 'Введите слово или фразу — поиск идёт по полному тексту всех 30 глав.'; if (results) results.innerHTML = ''; return; }
      var terms = q.toLowerCase().replace(/ё/g, 'е').split(/\s+/).filter(function (w) { return w.length > 1; });
      var html = '', totalHits = 0, chaptersHit = 0;
      SEARCH.forEach(function (c) {
        var hits = [];
        c.paras.forEach(function (p) {
          var low = p.toLowerCase().replace(/ё/g, 'е');
          if (terms.every(function (t) { return low.indexOf(t) !== -1; })) hits.push(p);
        });
        if (!hits.length) return;
        chaptersHit++; totalHits += hits.length;
        var shown = hits.slice(0, 3);
        html += '<article class="sr-chapter"><div class="sr-head"><a href="glavy/' + c.id + '.html?q=' + encodeURIComponent(q) + '">Глава ' + c.n + ' · ' + escapeHtml(c.title) + '</a>' +
          '<span class="sr-count">' + hits.length + ' совпад.' + '</span></div>';
        shown.forEach(function (p) { html += '<p class="sr-snippet">' + snippet(p, terms) + '</p>'; });
        if (hits.length > 3) html += '<a class="text-btn sr-more" href="glavy/' + c.id + '.html?q=' + encodeURIComponent(q) + '">Все совпадения в главе →</a>';
        html += '</article>';
      });
      if (status) status.textContent = 'По запросу «' + q + '» найдено ' + totalHits + ' отрывков в ' + chaptersHit + ' ' + (chaptersHit === 1 ? 'главе' : 'главах') + '.';
      if (results) results.innerHTML = html || '<div class="empty-state"><h2>Ничего не найдено</h2><p>Попробуйте изменить запрос: например «Пятница», «лодка», «табак», «Лиссабон».</p></div>';
    }
    if (input) {
      var params = new URLSearchParams(location.search);
      if (params.get('q')) { input.value = params.get('q'); run(input.value); }
      var t = null;
      input.addEventListener('input', function () { clearTimeout(t); var v = input.value; t = setTimeout(function () { run(v); }, 140); });
      document.addEventListener('click', function (e) {
        var chip = e.target.closest('.search-chips [data-q]');
        if (chip && input) { input.value = chip.getAttribute('data-q'); run(input.value); input.focus(); }
      });
    }
  }

  /* ---------- страница цитат: копирование ---------- */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.copy-q');
    if (!btn) return;
    var card = btn.closest('.quote-card');
    var q = card ? card.querySelector('blockquote').textContent.trim() : '';
    var done = function () { var old = btn.textContent; btn.textContent = 'Скопировано ✓'; btn.classList.add('copied'); setTimeout(function () { btn.textContent = old; btn.classList.remove('copied'); }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(q).then(done, function () { fallback(); });
    else fallback();
    function fallback() { var ta = document.createElement('textarea'); ta.value = q; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (err) {} document.body.removeChild(ta); }
  });

  /* ---------- словарь: фильтр ---------- */
  if (page === 'glossary') {
    var gInput = $('#gloss-input'), alpha = $all('.alpha-chip');
    var letter = '';
    function applyGloss() {
      var q = gInput ? gInput.value.trim().toLowerCase().replace(/ё/g, 'е') : '';
      $all('.term').forEach(function (term) {
        var text = term.textContent.toLowerCase().replace(/ё/g, 'е');
        var first = (term.getAttribute('data-letter') || '').toLowerCase();
        var okQ = !q || text.indexOf(q) !== -1;
        var okL = !letter || first === letter;
        term.classList.toggle('hidden', !(okQ && okL));
      });
      alpha.forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-letter') === letter); });
    }
    if (gInput) gInput.addEventListener('input', applyGloss);
    alpha.forEach(function (b) { b.addEventListener('click', function () { letter = b.getAttribute('data-letter') === letter ? '' : b.getAttribute('data-letter'); applyGloss(); }); });
  }

  /* ---------- плавное появление на статичных страницах ---------- */
  if (page !== 'home' && 'IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io2.unobserve(en.target); } });
    }, { threshold: 0.08 });
    $all('.reveal').forEach(function (el) { io2.observe(el); });
  }
})();
