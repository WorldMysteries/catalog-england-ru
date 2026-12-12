/* «Этюд в багровых тонах» — логика читалки: темы, размер шрифта, лента прогресса,
   запоминание места чтения, закладки, навигация клавишами. Без внешних зависимостей. */
(function () {
  'use strict';

  var CHAPTERS = [
    { id: '01-holmes', file: '01-holmes.html', label: 'Часть I · Глава 1', title: 'Мистер Шерлок Холмс' },
    { id: '02-dedukciya', file: '02-dedukciya.html', label: 'Часть I · Глава 2', title: 'Наука дедукции' },
    { id: '03-lauriston', file: '03-lauriston.html', label: 'Часть I · Глава 3', title: 'Тайна Лористон-Гарденс' },
    { id: '04-rance', file: '04-rance.html', label: 'Часть I · Глава 4', title: 'Что рассказал Джон Рэнс' },
    { id: '05-obyavlenie', file: '05-obyavlenie.html', label: 'Часть I · Глава 5', title: 'Объявление приводит гостя' },
    { id: '06-gregson', file: '06-gregson.html', label: 'Часть I · Глава 6', title: 'Тобиас Грегсон показывает, на что способен' },
    { id: '07-svet', file: '07-svet.html', label: 'Часть I · Глава 7', title: 'Свет во тьме' },
    { id: '08-pustynya', file: '08-pustynya.html', label: 'Часть II · Глава 1', title: 'В Великой солончаковой пустыне' },
    { id: '09-cvetok-yuty', file: '09-cvetok-yuty.html', label: 'Часть II · Глава 2', title: 'Цветок Юты' },
    { id: '10-prorok', file: '10-prorok.html', label: 'Часть II · Глава 3', title: 'Джон Ферье беседует с Пророком' },
    { id: '11-begstvo', file: '11-begstvo.html', label: 'Часть II · Глава 4', title: 'Бегство ради жизни' },
    { id: '12-angely', file: '12-angely.html', label: 'Часть II · Глава 5', title: 'Ангелы-мстители' },
    { id: '13-ispoved', file: '13-ispoved.html', label: 'Часть II · Глава 6', title: 'Продолжение воспоминаний доктора Уотсона' },
    { id: '14-zaklyuchenie', file: '14-zaklyuchenie.html', label: 'Часть II · Глава 7', title: 'Заключение' }
  ];

  var KEYS = { theme: 'sh_theme', font: 'sh_font', last: 'sh_last', marks: 'sh_marks', read: 'sh_read' };
  var FONT = { min: 16, max: 24, def: 19 };

  /* ---------- хранилище ---------- */
  function getRaw(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function setRaw(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  function delRaw(k) { try { window.localStorage.removeItem(k); } catch (e) {} }
  function getJSON(k, d) { var v = getRaw(k); if (v === null) return d; try { return JSON.parse(v); } catch (e) { return d; } }
  function setJSON(k, v) { setRaw(k, JSON.stringify(v)); }
  function byId(id) { for (var i = 0; i < CHAPTERS.length; i++) { if (CHAPTERS[i].id === id) return CHAPTERS[i]; } return null; }

  var root = document.documentElement;
  var body = document.body;
  var pageId = body.getAttribute('data-page') || '';
  var chapter = byId(pageId);
  var isIndex = body.classList.contains('index');

  /* ---------- тема оформления ---------- */
  function applyTheme(t, save) {
    if (t !== 'sepia' && t !== 'dark') t = 'light';
    root.setAttribute('data-theme', t);
    if (save) setRaw(KEYS.theme, t);
    var btns = document.querySelectorAll('[data-theme-btn]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-theme-btn') === t ? 'true' : 'false');
    }
  }

  /* ---------- размер шрифта ---------- */
  function currentFont() { var f = parseInt(getRaw(KEYS.font), 10); return isNaN(f) ? FONT.def : f; }
  function applyFont(px, save) {
    px = Math.max(FONT.min, Math.min(FONT.max, px));
    root.style.setProperty('--fs', px + 'px');
    if (save) setRaw(KEYS.font, String(px));
    var minus = document.querySelector('[data-font-step="-1"]');
    var plus = document.querySelector('[data-font-step="1"]');
    if (minus) minus.disabled = px <= FONT.min;
    if (plus) plus.disabled = px >= FONT.max;
  }

  /* ---------- панель инструментов ---------- */
  function buildToolbar() {
    var tools = document.querySelector('.tools');
    if (!tools) return;
    var html = '';
    html += '<span class="group" role="group" aria-label="Тема оформления">' +
      '<button type="button" data-theme-btn="light" title="Светлая тема" aria-label="Светлая тема"><i class="swatch light"></i></button>' +
      '<button type="button" data-theme-btn="sepia" title="Сепия" aria-label="Тема «сепия»"><i class="swatch sepia"></i></button>' +
      '<button type="button" data-theme-btn="dark" title="Тёмная тема" aria-label="Тёмная тема"><i class="swatch dark"></i></button>' +
      '</span>';
    html += '<span class="group" role="group" aria-label="Размер шрифта">' +
      '<button type="button" data-font-step="-1" title="Уменьшить шрифт" aria-label="Уменьшить шрифт"><span class="fs-small">A</span></button>' +
      '<button type="button" data-font-step="1" title="Увеличить шрифт" aria-label="Увеличить шрифт"><span class="fs-big">A</span></button>' +
      '</span>';
    if (chapter) {
      html += '<button type="button" class="bm" id="bm-btn" aria-pressed="false" title="Сохранить закладку на этом месте">' +
        '<span class="bm-ico" aria-hidden="true">☆</span><span class="bm-txt">Закладка</span></button>';
    }
    if (!isIndex) html += '<a class="btn" href="index.html#toc">Оглавление</a>';
    tools.innerHTML = html;

    tools.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null;
      if (!b) return;
      if (b.hasAttribute('data-theme-btn')) applyTheme(b.getAttribute('data-theme-btn'), true);
      else if (b.hasAttribute('data-font-step')) applyFont(currentFont() + parseInt(b.getAttribute('data-font-step'), 10), true);
      else if (b.id === 'bm-btn') saveBookmark();
    });
  }

  /* ---------- прогресс и место чтения ---------- */
  var bar = document.querySelector('.progress span');
  var saveTimer = null;

  function scrollPct() {
    var h = root.scrollHeight - root.clientHeight;
    if (h <= 0) return 1;
    var y = window.pageYOffset || root.scrollTop || 0;
    return Math.min(1, Math.max(0, y / h));
  }
  function markRead(id) {
    var read = getJSON(KEYS.read, []);
    if (read.indexOf(id) === -1) { read.push(id); setJSON(KEYS.read, read); }
  }
  function savePosition(p) {
    if (!chapter) return;
    setJSON(KEYS.last, { page: pageId, y: Math.round(window.pageYOffset || 0), pct: Math.round(p * 100), t: Date.now() });
    if (p >= 0.9) markRead(pageId);
  }
  function onScroll() {
    var p = scrollPct();
    if (bar) bar.style.width = (p * 100) + '%';
    if (chapter) {
      if (saveTimer) clearTimeout(saveTimer);
      saveTimer = setTimeout(function () { savePosition(scrollPct()); }, 300);
    }
  }

  /* ---------- закладки ---------- */
  function getMarks() { return getJSON(KEYS.marks, []); }
  function findMark(id) { var m = getMarks(); for (var i = 0; i < m.length; i++) { if (m[i].page === id) return m[i]; } return null; }
  function renderBmButton() {
    var b = document.getElementById('bm-btn');
    if (!b) return;
    var m = findMark(pageId);
    b.setAttribute('aria-pressed', m ? 'true' : 'false');
    b.title = m ? 'Закладка на ' + m.pct + '% главы. Нажмите, чтобы перенести сюда' : 'Сохранить закладку на этом месте';
    b.querySelector('.bm-ico').textContent = m ? '★' : '☆';
    b.querySelector('.bm-txt').textContent = m ? 'В закладках' : 'Закладка';
  }
  function saveBookmark() {
    if (!chapter) return;
    var marks = getMarks();
    var pct = Math.round(scrollPct() * 100);
    var entry = { page: pageId, y: Math.round(window.pageYOffset || 0), pct: pct, t: Date.now() };
    var replaced = false;
    for (var i = 0; i < marks.length; i++) { if (marks[i].page === pageId) { marks[i] = entry; replaced = true; } }
    if (!replaced) marks.push(entry);
    setJSON(KEYS.marks, marks);
    renderBmButton();
    toast((replaced ? 'Закладка перенесена' : 'Закладка сохранена') + ' — ' + pct + '% главы. Список закладок — в оглавлении');
  }

  var toastEl = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }

  /* ---------- возврат к сохранённому месту ---------- */
  function restorePosition() {
    if (!chapter) return;
    var target = null;
    if (location.hash === '#resume') {
      var last = getJSON(KEYS.last, null);
      if (last && last.page === pageId) target = last.y;
    } else if (location.hash === '#bookmark') {
      var m = findMark(pageId);
      if (m) target = m.y;
    }
    if (target !== null) {
      setTimeout(function () { window.scrollTo(0, target); }, 40);
    }
  }

  /* ---------- клавиатура ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if (e.key === 'ArrowRight') {
      var n = document.querySelector('.pager .next');
      if (n && n.href) location.href = n.href;
    } else if (e.key === 'ArrowLeft') {
      var p = document.querySelector('.pager .prev');
      if (p && p.href) location.href = p.href;
    }
  });

  /* ---------- оглавление ---------- */
  function fmtDate(t) {
    try { return new Date(t).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }); } catch (e) { return ''; }
  }
  function renderBookmarkList() {
    var sec = document.getElementById('bookmarks');
    var list = document.getElementById('bookmark-list');
    if (!sec || !list) return;
    var marks = getMarks();
    if (!marks.length) { sec.hidden = true; return; }
    sec.hidden = false;
    list.innerHTML = '';
    marks.sort(function (a, b) { return b.t - a.t; });
    for (var i = 0; i < marks.length; i++) {
      (function (m) {
        var ch = byId(m.page);
        if (!ch) return;
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = ch.file + '#bookmark';
        var l = document.createElement('span'); l.className = 'bm-label'; l.textContent = ch.label;
        var tt = document.createElement('span'); tt.className = 'bm-title'; tt.textContent = ch.title;
        var mm = document.createElement('span'); mm.className = 'bm-meta'; mm.textContent = m.pct + '% главы · ' + fmtDate(m.t);
        a.appendChild(l); a.appendChild(tt); a.appendChild(mm);
        var del = document.createElement('button');
        del.type = 'button'; del.className = 'bm-del'; del.title = 'Удалить закладку';
        del.setAttribute('aria-label', 'Удалить закладку'); del.textContent = '×';
        del.addEventListener('click', function () {
          var all = getMarks().filter(function (x) { return x.page !== m.page; });
          setJSON(KEYS.marks, all);
          renderBookmarkList();
        });
        li.appendChild(a); li.appendChild(del); list.appendChild(li);
      })(marks[i]);
    }
  }
  function initIndex() {
    var last = getJSON(KEYS.last, null);
    var read = getJSON(KEYS.read, []);
    var lastCh = last ? byId(last.page) : null;

    var resume = document.getElementById('resume');
    if (resume && lastCh) {
      resume.hidden = false;
      resume.href = lastCh.file + '#resume';
      var meta = resume.querySelector('.resume-meta');
      if (meta) meta.textContent = '— ' + lastCh.label.replace(' · ', ', ').toLowerCase() + ', ' + last.pct + '%';
      var start = document.getElementById('start');
      if (start) { start.classList.add('secondary'); resume.classList.remove('secondary'); }
    }

    var links = document.querySelectorAll('.toc a[data-page]');
    for (var i = 0; i < links.length; i++) {
      var id = links[i].getAttribute('data-page');
      var isLast = lastCh && lastCh.id === id;
      var isRead = read.indexOf(id) !== -1;
      if (isLast || isRead) {
        var s = document.createElement('span');
        s.className = 'state' + (isRead && !isLast ? ' done' : '');
        s.textContent = isLast ? 'Вы здесь · ' + last.pct + '%' : '✓ Прочитано';
        links[i].appendChild(s);
      }
    }

    var count = 0;
    for (i = 0; i < CHAPTERS.length; i++) { if (read.indexOf(CHAPTERS[i].id) !== -1) count++; }
    var out = document.getElementById('read-count'); if (out) out.textContent = count;
    var rb = document.getElementById('read-bar'); if (rb) rb.style.width = Math.round(count / CHAPTERS.length * 100) + '%';

    renderBookmarkList();

    var reset = document.getElementById('reset-progress');
    if (reset) {
      reset.addEventListener('click', function () {
        if (window.confirm('Очистить историю чтения и закладки в этом браузере?')) {
          delRaw(KEYS.last); delRaw(KEYS.read); delRaw(KEYS.marks);
          location.reload();
        }
      });
    }
  }

  /* ---------- запуск ---------- */
  buildToolbar();
  applyTheme(getRaw(KEYS.theme) || 'light', false);
  applyFont(currentFont(), false);
  if (chapter) {
    renderBmButton();
    restorePosition();
    setTimeout(function () { savePosition(scrollPct()); }, 1500);
  }
  if (isIndex) initIndex();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
