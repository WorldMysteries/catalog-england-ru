/* «На маяк» — читательский интерфейс. Чистый JavaScript, без зависимостей. */
(function () {
  'use strict';

  var KEYS = {
    theme: 'tl:theme',
    size: 'tl:size',
    read: 'tl:read',
    marks: 'tl:marks',
    notes: 'tl:notes'
  };
  var TOTAL = 19;
  var TITLES = {
    'okno-1': 'Если завтра будет хорошая погода', 'okno-2': 'Мысли-бабочки и коричневый чулок',
    'okno-3': 'Фиолетовый треугольник', 'okno-4': 'Сказка, ветер и страх забвения',
    'okno-5': 'Третий удар света', 'okno-6': 'Бёф ан доб: жизнь стоит на месте',
    'okno-7': 'Череп под шалью', 'okno-8': 'Её собственный луч',
    'vremya-1': 'Огромный поток тьмы', 'vremya-2': 'Смерти в скобках',
    'vremya-3': 'Что делает дом без людей', 'vremya-4': 'Десять лет в одну страницу',
    'vremya-5': 'Возвращение', 'mayak-1': 'Утро без хозяйки',
    'mayak-2': 'Союз против отца', 'mayak-3': 'Лодка становится точкой',
    'mayak-4': 'Слёзы на лужайке', 'mayak-5': 'Молодец, Джеймс',
    'mayak-6': 'Я увидела это'
  };

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  function byId(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function href(page) { return page + '.html'; }

  /* ---------- оформление ---------- */
  var THEMES = [
    { id: 'paper', name: 'Бумага', color: '#f7f3ea' },
    { id: 'twilight', name: 'Сумерки', color: '#223037' },
    { id: 'night', name: 'Ночь', color: '#14181b' }
  ];
  function applyTheme(id) {
    var ok = THEMES.some(function (t) { return t.id === id; });
    document.documentElement.setAttribute('data-theme', ok ? id : 'paper');
    var btn = byId('theme-btn');
    if (btn) btn.title = 'Тема оформления: ' + (ok ? id === 'paper' ? 'бумага' : id === 'twilight' ? 'сумерки' : 'ночь' : 'бумага');
    var pop = byId('theme-pop');
    if (pop) Array.prototype.forEach.call(pop.querySelectorAll('button'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-theme') === (ok ? id : 'paper'));
    });
  }
  function applySize(px) {
    px = Math.max(16, Math.min(24, Number(px) || 19));
    document.documentElement.style.setProperty('--reader-size', px + 'px');
    var indicator = byId('size-value');
    if (indicator) indicator.textContent = px;
  }
  function setupTheme() {
    applyTheme(read(KEYS.theme, 'paper'));
    applySize(read(KEYS.size, 19));
    var btn = byId('theme-btn'), pop = byId('theme-pop');
    if (btn && pop) {
      THEMES.forEach(function (t) {
        var b = el('button');
        b.setAttribute('data-theme', t.id);
        b.setAttribute('type', 'button');
        b.appendChild(el('span', 'swatch')).style.background = t.color;
        b.appendChild(el('span', '', t.name));
        b.addEventListener('click', function () {
          write(KEYS.theme, t.id); applyTheme(t.id); pop.classList.remove('open');
        });
        pop.appendChild(b);
      });
      btn.addEventListener('click', function (e) { e.stopPropagation(); pop.classList.toggle('open'); });
      document.addEventListener('click', function () { pop.classList.remove('open'); });
    }
    var smaller = byId('size-down'), bigger = byId('size-up');
    if (smaller) smaller.addEventListener('click', function () {
      var px = Math.max(16, Number(read(KEYS.size, 19)) - 1); write(KEYS.size, px); applySize(px);
    });
    if (bigger) bigger.addEventListener('click', function () {
      var px = Math.min(24, Number(read(KEYS.size, 19)) + 1); write(KEYS.size, px); applySize(px);
    });
  }

  /* ---------- навигация ---------- */
  function setupNav() {
    var toggle = byId('menu-toggle'), nav = byId('main-nav');
    if (toggle && nav) toggle.addEventListener('click', function () { nav.classList.toggle('open'); });
    var path = location.pathname.split('/').pop() || 'index.html';
    Array.prototype.forEach.call(document.querySelectorAll('.main-nav a'), function (a) {
      var target = a.getAttribute('href');
      if (target === path || (path === '' && target === 'index.html')) a.classList.add('active');
    });
  }

  /* ---------- прогресс и закладки ---------- */
  function getRead() { return read(KEYS.read, []); }
  function getMarks() { return read(KEYS.marks, []); }
  function setupProgress() {
    var body = document.body, chapter = body.getAttribute('data-chapter');
    var readList = getRead();
    if (chapter && readList.indexOf(chapter) === -1) {
      readList.push(chapter); write(KEYS.read, readList);
    }
    var counter = byId('chapter-progress');
    if (counter) counter.textContent = 'Прочитано ' + Math.min(readList.length, TOTAL) + ' из ' + TOTAL;
    var bar = byId('read-progress');
    function scrollBar() {
      if (!bar) return;
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 100;
      bar.style.width = p + '%';
    }
    scrollBar();
    window.addEventListener('scroll', scrollBar, { passive: true });
    window.addEventListener('resize', scrollBar);

    var marks = getMarks(), btn = byId('bookmark-btn');
    function paintBookmark() {
      if (!btn || !chapter) return;
      var on = marks.indexOf(chapter) !== -1;
      btn.classList.toggle('on', on);
      btn.innerHTML = on ? '★ <span class="sans" style="font-size:11px">В закладках</span>' : '☆ <span class="sans" style="font-size:11px">Закладка</span>';
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    function toggleBookmark() {
      if (!chapter) return;
      marks = getMarks();
      var i = marks.indexOf(chapter);
      if (i === -1) marks.push(chapter); else marks.splice(i, 1);
      write(KEYS.marks, marks); paintBookmark();
    }
    if (btn) { btn.addEventListener('click', toggleBookmark); paintBookmark(); }
    body.__toggleBookmark = toggleBookmark;

    /* оглавление */
    var toc = byId('toc');
    if (toc) {
      var items = Array.prototype.slice.call(toc.querySelectorAll('.toc-item'));
      var search = byId('toc-search'), label = byId('progress-label'), fill = byId('toc-fill');
      items.forEach(function (item) {
        var key = item.getAttribute('data-chapter'), meta = item.querySelector('.toc-meta');
        if (!key) return;
        if (readList.indexOf(key) !== -1) {
          item.querySelector('.badge').textContent = 'прочитано';
          item.querySelector('.badge').classList.add('read');
        }
        if (marks.indexOf(key) !== -1 && meta) meta.appendChild(el('span', 'mark', '★'));
      });
      if (label) label.textContent = 'Прочитано ' + Math.min(readList.length, TOTAL) + ' из ' + TOTAL + ' глав';
      if (fill) fill.style.width = (Math.min(readList.length, TOTAL) / TOTAL * 100) + '%';
      if (search) search.addEventListener('input', function () {
        var q = search.value.trim().toLowerCase();
        items.forEach(function (item) {
          item.style.display = !q || item.textContent.toLowerCase().indexOf(q) !== -1 ? '' : 'none';
        });
        Array.prototype.forEach.call(toc.querySelectorAll('.part'), function (part) {
          var visible = Array.prototype.some.call(part.querySelectorAll('.toc-item'), function (i) { return i.style.display !== 'none'; });
          part.style.display = visible ? '' : 'none';
        });
      });
    }
  }

  /* ---------- заметки ---------- */
  function getNotes() { return read(KEYS.notes, {}); }
  function setupNotes() {
    var chapter = document.body.getAttribute('data-chapter');
    var toggle = byId('note-toggle'), box = byId('note-box'), area = byId('note-area'), status = byId('note-status');
    if (toggle && box && area && chapter) {
      var notes = getNotes();
      area.value = notes[chapter] || '';
      if (area.value) toggle.textContent = '✎ Моя заметка — открыть';
      toggle.addEventListener('click', function () {
        box.classList.toggle('open');
        if (box.classList.contains('open')) area.focus();
      });
      var timer;
      area.addEventListener('input', function () {
        clearTimeout(timer);
        status.textContent = 'Печатаю…';
        timer = setTimeout(function () {
          var n = getNotes();
          if (area.value.trim()) n[chapter] = area.value; else delete n[chapter];
          write(KEYS.notes, n);
          status.textContent = 'Сохранено в этом браузере · ' + new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
          toggle.textContent = area.value.trim() ? '✎ Моя заметка — открыть' : '✎ Оставить заметку на полях';
        }, 350);
      });
    }
    var list = byId('notes-list');
    if (list) {
      renderNotes();
      var clear = byId('clear-notes');
      if (clear) clear.addEventListener('click', function () {
        if (confirm('Удалить все заметки?')) { write(KEYS.notes, {}); renderNotes(); }
      });
    }
    function renderNotes() {
      var notes = getNotes(), keys = Object.keys(notes).filter(function (k) { return notes[k].trim(); });
      list.innerHTML = '';
      var counter = byId('notes-count');
      if (counter) counter.textContent = keys.length ? 'Заметок: ' + keys.length : 'Заметок пока нет';
      if (!keys.length) {
        var empty = el('div', 'empty-note', 'Откройте любую главу и нажмите «Оставить заметку на полях». Записи хранятся только в вашем браузере.');
        list.appendChild(empty);
        return;
      }
      keys.forEach(function (key) {
        var card = el('div', 'note-card'), top = el('div', 'note-top');
        var a = el('a', '', TITLES[key] || key.replace(/-/g, ' '));
        a.href = href(key);
        var del = el('button', '', 'удалить');
        del.setAttribute('type', 'button');
        del.addEventListener('click', function () {
          var n = getNotes(); delete n[key]; write(KEYS.notes, n); renderNotes();
        });
        top.appendChild(a); top.appendChild(del);
        card.appendChild(top); card.appendChild(el('p', '', notes[key]));
        list.appendChild(card);
      });
    }
  }

  /* ---------- клавиатура ---------- */
  function setupKeys() {
    document.addEventListener('keydown', function (e) {
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.metaKey || e.ctrlKey || e.altKey) return;
      var body = document.body;
      if (e.key === 'ArrowRight' && body.getAttribute('data-next')) location.href = href(body.getAttribute('data-next'));
      if (e.key === 'ArrowLeft' && body.getAttribute('data-prev')) location.href = href(body.getAttribute('data-prev'));
      if (e.key === 'b' || e.key === 'B' || e.key === 'б' || e.key === 'Б') {
        if (body.__toggleBookmark) body.__toggleBookmark();
      }
    });
  }

  function init() { setupTheme(); setupNav(); setupProgress(); setupNotes(); setupKeys(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
