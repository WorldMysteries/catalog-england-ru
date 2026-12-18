/* Сонеты Шекспира — общий скрипт читалки (чистый JS, без зависимостей) */
(function () {
  'use strict';

  var TOTAL = 154;
  var KEY = 'shk-sonnets:';
  var store = {
    get: function (k, d) {
      try { var v = localStorage.getItem(KEY + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; }
    },
    set: function (k, v) {
      try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) {}
    }
  };

  var root = document.documentElement;
  var body = document.body;
  var page = body.getAttribute('data-page') || 'page';
  var current = parseInt(body.getAttribute('data-n') || '0', 10);

  var settings = Object.assign({ theme: 'light', size: 20, mode: 'ru', nums: false }, store.get('settings', {}));
  var bookmarks = store.get('bookmarks', []);
  var read = store.get('read', []);

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  var ROMAN = [[100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  function roman(n) { var r = ''; ROMAN.forEach(function (p) { while (n >= p[0]) { r += p[1]; n -= p[0]; } }); return r; }

  var CYCLES = [
    { from: 1, to: 17, name: 'Призыв к продолжению рода' },
    { from: 18, to: 77, name: 'Друг: любовь, разлука, время' },
    { from: 78, to: 86, name: 'Поэт-соперник' },
    { from: 87, to: 126, name: 'Друг: охлаждение и верность' },
    { from: 127, to: 152, name: 'Смуглая леди' },
    { from: 153, to: 154, name: 'Купидон: эпилог' }
  ];

  /* ---------- Тост ---------- */
  var toastEl;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); body.appendChild(toastEl); }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.classList.remove('show'); }, 1800);
  }

  /* ---------- Применение настроек ---------- */
  function apply() {
    root.setAttribute('data-theme', settings.theme);
    root.style.setProperty('--fs', settings.size + 'px');
    var poems = $('.poems');
    if (poems) {
      poems.setAttribute('data-mode', settings.mode);
      poems.classList.toggle('show-nums', !!settings.nums);
    }
    $$('[data-set]').forEach(function (b) {
      var k = b.getAttribute('data-set'), v = b.getAttribute('data-val');
      b.classList.toggle('on', String(settings[k]) === v);
    });
    var out = $('#sizeOut'); if (out) out.textContent = settings.size + ' px';
    store.set('settings', settings);
  }

  /* ---------- Панель настроек ---------- */
  var panel = $('#panel');
  var panelBtn = $('#panelBtn');
  if (panel && panelBtn) {
    panelBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = panel.classList.toggle('open');
      panelBtn.setAttribute('aria-expanded', open);
    });
    document.addEventListener('click', function (e) {
      if (panel.classList.contains('open') && !panel.contains(e.target)) { panel.classList.remove('open'); panelBtn.setAttribute('aria-expanded', 'false'); }
    });
    panel.addEventListener('click', function (e) {
      var b = e.target.closest('[data-set]');
      if (b) {
        var k = b.getAttribute('data-set'), v = b.getAttribute('data-val');
        settings[k] = v === 'true' ? true : v === 'false' ? false : v;
        apply();
      }
      var sz = e.target.closest('[data-size]');
      if (sz) { changeSize(parseInt(sz.getAttribute('data-size'), 10)); }
    });
  }
  function changeSize(d) {
    settings.size = Math.max(15, Math.min(30, settings.size + d));
    apply();
  }
  function cycleTheme() {
    var t = ['light', 'sepia', 'dark'];
    settings.theme = t[(t.indexOf(settings.theme) + 1) % t.length];
    apply();
    toast('Тема: ' + ({ light: 'светлая', sepia: 'сепия', dark: 'тёмная' })[settings.theme]);
  }

  /* ---------- Выдвижное оглавление ---------- */
  var drawer = $('#drawer'), drawerBg = $('#drawerBg');
  function buildDrawer() {
    if (!drawer) return;
    var html = '';
    CYCLES.forEach(function (c) {
      html += '<h5>' + roman(c.from) + '–' + roman(c.to) + ' · ' + c.name + '</h5><div class="numgrid">';
      for (var i = c.from; i <= c.to; i++) {
        var cls = [];
        if (i === current) cls.push('cur');
        if (read.indexOf(i) > -1) cls.push('read');
        if (bookmarks.indexOf(i) > -1) cls.push('bm');
        html += '<a href="sonet-' + i + '.html" class="' + cls.join(' ') + '" title="Сонет ' + i + '">' + i + '</a>';
      }
      html += '</div>';
    });
    var grid = $('#drawerGrid');
    if (grid) grid.innerHTML = html;
    var stat = $('#drawerStat');
    if (stat) stat.textContent = 'Прочитано ' + read.length + ' из ' + TOTAL + ' · закладок: ' + bookmarks.length;
  }
  function openDrawer(open) {
    if (!drawer) return;
    if (open) buildDrawer();
    drawer.classList.toggle('open', open);
    drawerBg.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', !open);
    if (open) { var c = $('.numgrid a.cur', drawer); if (c) c.scrollIntoView({ block: 'center' }); }
  }
  $$('[data-drawer]').forEach(function (b) { b.addEventListener('click', function () { openDrawer(!drawer.classList.contains('open')); }); });
  if (drawerBg) drawerBg.addEventListener('click', function () { openDrawer(false); });

  /* ---------- Закладки ---------- */
  var bmBtn = $('#bmBtn');
  function syncBm() {
    if (!bmBtn) return;
    var on = bookmarks.indexOf(current) > -1;
    bmBtn.setAttribute('aria-pressed', on);
    var l = $('.lbl', bmBtn); if (l) l.textContent = on ? 'В закладках' : 'Закладка';
    var p = $('path', bmBtn); if (p) p.setAttribute('fill', on ? 'currentColor' : 'none');
  }
  function toggleBm() {
    if (!current) return;
    var i = bookmarks.indexOf(current);
    if (i > -1) { bookmarks.splice(i, 1); toast('Закладка удалена'); }
    else { bookmarks.push(current); bookmarks.sort(function (a, b) { return a - b; }); toast('Сонет ' + roman(current) + ' добавлен в закладки'); }
    store.set('bookmarks', bookmarks);
    syncBm();
  }
  if (bmBtn) bmBtn.addEventListener('click', toggleBm);

  /* ---------- Копирование ---------- */
  var copyBtn = $('#copyBtn');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    var mode = settings.mode;
    var parts = [];
    $$('.poem').forEach(function (p) {
      if (mode !== 'both' && !p.classList.contains(mode)) return;
      var t = $$('.stanza', p).map(function (s) { return $$('.ln', s).map(function (l) { return l.getAttribute('data-t'); }).join('\n'); }).join('\n\n');
      parts.push(t);
    });
    var text = 'Уильям Шекспир. Сонет ' + roman(current) + '\n\n' + parts.join('\n\n———\n\n');
    var done = function () { toast('Текст сонета скопирован'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = text; body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {} body.removeChild(ta);
    }
  });

  /* ---------- Случайный сонет ---------- */
  $$('[data-random]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var n; do { n = 1 + Math.floor(Math.random() * TOTAL); } while (n === current);
      location.href = 'sonet-' + n + '.html';
    });
  });

  /* ---------- Прогресс прокрутки и «наверх» ---------- */
  var bar = $('.progress span'), top = $('.to-top');
  function onScroll() {
    var h = document.documentElement.scrollHeight - innerHeight;
    var p = h > 0 ? (scrollY / h) * 100 : 0;
    if (bar) {
      if (page === 'sonnet') {
        // общая лента прогресса по книге: позиция сонета + прокрутка внутри
        var base = (current - 1) / TOTAL * 100;
        bar.style.width = (base + p / TOTAL) + '%';
      } else bar.style.width = p + '%';
    }
    if (top) top.classList.toggle('show', scrollY > 600);
  }
  addEventListener('scroll', onScroll, { passive: true });
  if (top) top.addEventListener('click', function () { scrollTo({ top: 0, behavior: 'smooth' }); });

  /* ---------- Клавиатура ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.target.closest('input, textarea, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key;
    if (k === 'Escape') { openDrawer(false); if (panel) panel.classList.remove('open'); return; }
    if (page === 'sonnet') {
      if (k === 'ArrowLeft' && current > 1) location.href = 'sonet-' + (current - 1) + '.html';
      else if (k === 'ArrowRight' && current < TOTAL) location.href = 'sonet-' + (current + 1) + '.html';
      else if (k === 'b' || k === 'и') toggleBm();
      else if (k === 'o' || k === 'щ') { settings.mode = settings.mode === 'en' ? 'ru' : settings.mode === 'ru' ? 'both' : 'en'; apply(); toast(({ ru: 'Перевод', en: 'Оригинал', both: 'Параллельно' })[settings.mode]); }
      else if (k === 'n' || k === 'т') { settings.nums = !settings.nums; apply(); }
    }
    if (k === 't' || k === 'е') cycleTheme();
    else if (k === '+' || k === '=') changeSize(1);
    else if (k === '-' || k === '_') changeSize(-1);
    else if (k === 'c' || k === 'с') openDrawer(!(drawer && drawer.classList.contains('open')));
  });

  /* ---------- Сонет: отметить прочитанным ---------- */
  if (page === 'sonnet' && current) {
    if (read.indexOf(current) < 0) { read.push(current); store.set('read', read); }
    store.set('last', current);
    syncBm();
  }

  /* ---------- Главная: каталог ---------- */
  if (page === 'home') {
    var last = store.get('last', 0);
    var cont = $('#continue');
    if (cont && last) {
      cont.href = 'sonet-' + last + '.html';
      $('#contTitle').textContent = 'Сонет ' + roman(last) + (last < TOTAL ? '' : '');
      cont.classList.add('show');
    }
    var rs = $('#readStat'); if (rs) rs.textContent = read.length;
    var bs = $('#bmStat'); if (bs) bs.textContent = bookmarks.length;

    var items = $$('.list li');
    items.forEach(function (li) {
      var n = parseInt(li.getAttribute('data-n'), 10);
      var a = li.firstElementChild;
      if (read.indexOf(n) > -1) a.classList.add('read');
      if (bookmarks.indexOf(n) > -1) a.classList.add('bm');
    });

    var filter = 'all', query = '';
    var input = $('#q');
    function norm(s) { return s.toLowerCase().replace(/ё/g, 'е').replace(/[’'`]/g, '’'); }
    function run() {
      var q = norm(query.trim());
      var shown = 0;
      var num = /^\d+$/.test(q) ? parseInt(q, 10) : 0;
      items.forEach(function (li) {
        var n = parseInt(li.getAttribute('data-n'), 10);
        var ok = true;
        if (filter === 'bm') ok = bookmarks.indexOf(n) > -1;
        else if (filter === 'unread') ok = read.indexOf(n) < 0;
        else if (filter === 'star') ok = li.classList.contains('star');
        if (ok && q) {
          if (num) ok = n === num;
          else ok = norm(li.getAttribute('data-s') || '').indexOf(q) > -1 || roman(n).toLowerCase() === q;
        }
        li.classList.toggle('hide', !ok);
        if (ok) shown++;
      });
      $$('.cycle').forEach(function (c) {
        c.style.display = $$('li:not(.hide)', c).length ? '' : 'none';
      });
      var em = $('#empty'); if (em) em.style.display = shown ? 'none' : 'block';
      var cnt = $('#count'); if (cnt) cnt.textContent = shown;
    }
    if (input) input.addEventListener('input', function () { query = input.value; run(); });
    $$('.chip').forEach(function (c) {
      c.addEventListener('click', function () {
        $$('.chip').forEach(function (x) { x.classList.remove('on'); });
        c.classList.add('on');
        filter = c.getAttribute('data-filter');
        run();
      });
    });
    if (location.hash === '#zakladki') { var bmChip = $('.chip[data-filter="bm"]'); if (bmChip) bmChip.click(); }
  }

  apply();
  onScroll();
})();
