/* «Джуд Незаметный» — общие скрипты издания. Чистый JavaScript, без зависимостей. */
(function () {
  'use strict';

  var doc = document, root = doc.documentElement, body = doc.body;
  var KEY = 'jude-1895';
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false;
  var page = body.getAttribute('data-page') || 'index';

  /* ---------- хранилище ---------- */
  function get(k, d) { try { var v = localStorage.getItem(KEY + ':' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(KEY + ':' + k, JSON.stringify(v)); } catch (e) {} }
  function del(k) { try { localStorage.removeItem(KEY + ':' + k); } catch (e) {} }

  /* ---------- утилиты ---------- */
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function el(tag, cls, html) { var n = doc.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function plural(n, forms) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return forms[0];
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return forms[1];
    return forms[2];
  }

  /* ---------- данные издания ---------- */
  var ORD = ['первая', 'вторая', 'третья', 'четвёртая', 'пятая', 'шестая'];
  var PARTS = [
    { id: 'part-1', num: 'I', title: 'В Мэригрине', chapters: 11, desc: 'Одиннадцатилетний сирота провожает школьного учителя в Крайстминстер и даёт себе клятву. Через восемь лет он женат, несчастен и снова свободен.' },
    { id: 'part-2', num: 'II', title: 'В Крайстминстере', chapters: 7, desc: 'Город мечты встречает Джуда работой каменотёса. Письмо декана колледжа, латинский символ веры в трактире и встреча с кузиной Сью.' },
    { id: 'part-3', num: 'III', title: 'В Мельчестере', chapters: 10, desc: 'Соборный город, духовная школа и учительский колледж. Ночь в хижине пастуха, исключение Сью и её свадьба с мистером Филлотсоном.' },
    { id: 'part-4', num: 'IV', title: 'В Шастоне', chapters: 6, desc: 'Школьный дом на крутом холме. Пойманный в силок кролик, похороны тётушки и решение, которое общество не простит.' },
    { id: 'part-5', num: 'V', title: 'В Олдбрикхэме и других местах', chapters: 8, desc: 'Свободный союз, нежеланная свадьба, которая так и не состоялась, Отец Время и два с половиной года скитаний по Уэссексу.' },
    { id: 'part-6', num: 'VI', title: 'Снова в Крайстминстере', chapters: 11, desc: 'Возвращение в город света в День поминовения. Трагедия на улице Бирсебы, возвращение Сью к мужу и последние дни Джуда.' }
  ];
  var TITLES = {
    index: 'Главная', roman: 'О романе', hardy: 'Томас Харди', heroes: 'Герои и места', themes: 'Темы и символы',
    chronology: 'Хронология событий', quotes: 'Ключевые строки и сцены', places: 'Карта Уэссекса'
  };
  PARTS.forEach(function (p, i) { TITLES[p.id] = 'Часть ' + ORD[i] + '. ' + p.title; });
  var ORDER = ['index', 'roman', 'hardy', 'heroes', 'part-1', 'part-2', 'part-3', 'part-4', 'part-5', 'part-6', 'themes', 'chronology', 'quotes', 'places'];
  var SECTIONS = [['roman', 'О романе'], ['hardy', 'Томас Харди'], ['heroes', 'Герои и места'], ['themes', 'Темы и символы'], ['chronology', 'Хронология событий'], ['quotes', 'Ключевые строки'], ['places', 'Карта Уэссекса']];
  var NAV = [
    { id: 'roman', label: 'О романе' }, { id: 'hardy', label: 'Автор' }, { id: 'heroes', label: 'Герои' },
    { label: 'Части', menu: PARTS.map(function (p) { return { id: p.id, label: p.num + '. ' + p.title, meta: p.chapters + ' ' + plural(p.chapters, ['глава', 'главы', 'глав']) }; }) },
    { label: 'Ещё', menu: [['themes', 'Темы и символы'], ['chronology', 'Хронология событий'], ['quotes', 'Ключевые строки'], ['places', 'Карта Уэссекса']].map(function (m) { return { id: m[0], label: m[1] }; }) }
  ];
  var THEMES = [{ id: 'paper', name: 'Бумага', icon: 'sun' }, { id: 'sepia', name: 'Сепия', icon: 'lamp' }, { id: 'night', name: 'Ночь', icon: 'moon' }];
  var SIZES = [{ id: 's', name: 'Мелкий' }, { id: 'm', name: 'Обычный' }, { id: 'l', name: 'Крупный' }, { id: 'xl', name: 'Очень крупный' }];

  /* ---------- иконки ---------- */
  var I = {
    bookmark: '<path d="M6 4h12v17l-6-4.5L6 21z"/>',
    sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M5.3 18.7l1.5-1.5M17.2 6.8l1.5-1.5"/>',
    moon: '<path d="M20 14.5A8.2 8.2 0 0 1 9.5 4a8.2 8.2 0 1 0 10.5 10.5z"/>',
    lamp: '<path d="M9.5 3h5l3 8h-11z"/><path d="M12 11v7M8.5 21h7M10 18h4"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    left: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
    right: '<path d="M9.5 5.5 16 12l-6.5 6.5"/>',
    down: '<path d="M6.5 9.5 12 15l5.5-5.5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    up: '<path d="M5.5 14.5 12 8l6.5 6.5"/>',
    trash: '<path d="M5 7h14M10 11v5M14 11v5M8 7l1-3h6l1 3M7 7l1 13h8l1-13"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
    check: '<path d="M5.5 12.5 10 17l8.5-9"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5V5.5M20 18v3H6.5"/>',
    user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    users: '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0M16 4.5a3 3 0 0 1 0 6M18 14.5a6 6 0 0 1 3 5.5"/>',
    compass: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5z"/>',
    quote: '<path d="M6 15a4 4 0 0 1 0-8v3M6 15h4v-4H7M15 15a4 4 0 0 1 0-8v3M15 15h4v-4h-3"/>',
    map: '<path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z"/><path d="M9 4v13.5M15 6.5V20"/>',
    clock2: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'
  };
  function icon(name, cls) { return '<svg class="' + (cls || 'i') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[name] + '</svg>'; }

  /* ---------- шапка ---------- */
  function menuItem(m) {
    return '<a class="menu__link' + (m.id === page ? ' is-active' : '') + '" href="' + m.id + '.html"><span>' + esc(m.label) + '</span>' + (m.meta ? '<small>' + esc(m.meta) + '</small>' : '') + '</a>';
  }
  function renderHeader() {
    var host = $('#site-header'); if (!host) return;
    var nav = NAV.map(function (n) {
      if (n.menu) {
        return '<div class="nav__item has-menu"><button type="button" class="nav__link" aria-haspopup="true" aria-expanded="false">' + esc(n.label) + icon('down', 'i i--xs') + '</button><div class="menu">' + n.menu.map(menuItem).join('') + '</div></div>';
      }
      return '<a class="nav__link' + (n.id === page ? ' is-active' : '') + '" href="' + n.id + '.html"' + (n.id === page ? ' aria-current="page"' : '') + '>' + esc(n.label) + '</a>';
    }).join('');
    var t = currentTheme();
    host.innerHTML =
      '<div class="hdr__in">' +
        '<a class="brand" href="index.html" aria-label="На главную"><span class="brand__mark">J·N</span><span class="brand__text"><strong>Джуд Незаметный</strong><small>Томас Харди · 1895</small></span></a>' +
        '<nav class="nav" aria-label="Основная навигация">' + nav + '</nav>' +
        '<div class="tools">' +
          '<button type="button" class="tool" data-act="bookmark" title="Запомнить место на странице">' + icon('bookmark') + '<span class="tool__label">Закладка</span></button>' +
          '<div class="sizer" role="group" aria-label="Размер шрифта"><button type="button" data-act="size-down" title="Уменьшить шрифт" aria-label="Уменьшить шрифт">A−</button><button type="button" data-act="size-up" title="Увеличить шрифт" aria-label="Увеличить шрифт">A+</button></div>' +
          '<div class="tools__item has-menu"><button type="button" class="tool" data-act="theme-menu" aria-haspopup="true" aria-expanded="false" title="Тема оформления">' + icon(t.icon) + '<span class="tool__label">' + t.name + '</span>' + icon('down', 'i i--xs') + '</button>' +
            '<div class="menu menu--right">' + THEMES.map(function (th) { return '<button type="button" class="menu__link' + (th.id === t.id ? ' is-current' : '') + '" data-theme-choose="' + th.id + '"><span>' + th.name + '</span>' + (th.id === t.id ? icon('check', 'i i--xs') : '') + '</button>'; }).join('') + '</div></div>' +
          '<button type="button" class="tool tool--icon tool--menu" data-act="drawer" aria-label="Открыть меню">' + icon('menu') + '</button>' +
        '</div>' +
      '</div>';
  }

  /* ---------- боковая колонка ---------- */
  function renderSidebar() {
    var host = $('#sidebar'); if (!host) return;
    var isHome = page === 'index';
    var sideNav = '<p class="side__title">Разделы</p><ol class="side__list">' +
      '<li><a class="side__link' + (isHome ? ' is-active' : '') + '" href="index.html">Главная</a></li>' +
      SECTIONS.map(function (s) { return '<li><a class="side__link' + (s[0] === page ? ' is-active' : '') + '" href="' + s[0] + '.html">' + esc(s[1]) + '</a></li>'; }).join('') + '</ol>';
    var toc = isHome ? '' : '<nav class="toc" aria-label="Содержание страницы"><p class="side__title">На этой странице</p><ol class="toc__list"></ol></nav>';
    var parts = '<nav class="parts" aria-label="Части романа"><p class="side__title">Части романа</p><ol class="parts__list">' + PARTS.map(function (p) {
      return '<li><a class="parts__link' + (p.id === page ? ' is-active' : '') + '" href="' + p.id + '.html" data-part="' + p.id + '"><span class="parts__num">' + p.num + '</span><span><span class="parts__title">' + esc(p.title) + '</span><span class="parts__meta">' + p.chapters + ' ' + plural(p.chapters, ['глава', 'главы', 'глав']) + '</span><span class="parts__bar"><span></span></span></span></a></li>';
    }).join('') + '</ol></nav>';
    host.innerHTML =
      '<div class="side__bar"><span>' + (isHome ? 'Навигация' : 'Содержание') + '</span><button type="button" class="tool tool--icon" data-act="drawer-close" aria-label="Закрыть меню">' + icon('close') + '</button></div>' +
      '<nav class="side__nav" aria-label="Разделы издания">' + sideNav + '</nav>' +
      toc + parts +
      '<div class="marks"><p class="side__title">Закладки</p><ul class="marks__list"></ul><p class="marks__empty">Пока пусто. Кнопка «Закладка» в шапке запоминает место на странице.</p></div>';
    buildTOC();
    renderMarks();
    updatePartsProgress();
  }

  /* ---------- содержание страницы и scrollspy ---------- */
  var heads = [];
  function headingLabel(h) {
    var num = h.querySelector('.num');
    if (num) {
      var clone = h.cloneNode(true);
      var n = clone.querySelector('.num');
      var text = num.textContent.replace(/^Глава\s*/i, '').trim();
      if (n) n.parentNode.removeChild(n);
      return text + '. ' + clone.textContent.trim();
    }
    return h.textContent.trim();
  }
  function collectHeads() {
    var a = $('#article'); if (!a) return [];
    heads = $$('h2, h3', a).filter(function (h) { return !h.hasAttribute('data-no-toc') && !h.closest('[data-no-toc]'); });
    heads.forEach(function (h, i) { if (!h.id) h.id = 's-' + (i + 1); });
    return heads;
  }
  function buildTOC() {
    var list = $('.toc__list', doc); if (!list) return;
    var html = '', liOpen = false, ulOpen = false;
    heads.forEach(function (h) {
      var link = '<a href="#' + h.id + '" data-toc="' + h.id + '">' + esc(headingLabel(h)) + '</a>';
      if (h.tagName === 'H2') {
        if (ulOpen) { html += '</ul>'; ulOpen = false; }
        if (liOpen) html += '</li>';
        html += '<li>' + link; liOpen = true;
      } else {
        if (!liOpen) { html += '<li>'; liOpen = true; }
        if (!ulOpen) { html += '<ul>'; ulOpen = true; }
        html += '<li>' + link + '</li>';
      }
    });
    if (ulOpen) html += '</ul>';
    if (liOpen) html += '</li>';
    list.innerHTML = html;
  }

  /* ---------- тема и размер шрифта ---------- */
  function currentTheme() { var id = root.getAttribute('data-theme') || 'paper'; return THEMES.filter(function (t) { return t.id === id; })[0] || THEMES[0]; }
  function applyTheme(id) {
    root.setAttribute('data-theme', id); set('theme', id);
    var t = currentTheme();
    $$('[data-act="theme-menu"]').forEach(function (b) { b.innerHTML = icon(t.icon) + '<span class="tool__label">' + t.name + '</span>' + icon('down', 'i i--xs'); });
    $$('[data-theme-choose]').forEach(function (b) { var on = b.getAttribute('data-theme-choose') === id; b.classList.toggle('is-current', on); if (on && !b.querySelector('.i')) b.insertAdjacentHTML('beforeend', icon('check', 'i i--xs')); if (!on) { var c = b.querySelector('.i'); if (c) c.parentNode.removeChild(c); } });
    if (window.__judeThemeExtra) window.__judeThemeExtra();
  }
  function currentSize() { var id = root.getAttribute('data-size') || 'm'; return SIZES.filter(function (s) { return s.id === id; })[0] || SIZES[1]; }
  function applySize(id) {
    var s = SIZES.filter(function (x) { return x.id === id; })[0]; if (!s) return;
    root.setAttribute('data-size', id); set('size', id);
    var i = SIZES.indexOf(s);
    $$('[data-act="size-down"]').forEach(function (b) { b.setAttribute('aria-disabled', i === 0 ? 'true' : 'false'); });
    $$('[data-act="size-up"]').forEach(function (b) { b.setAttribute('aria-disabled', i === SIZES.length - 1 ? 'true' : 'false'); });
    requestScroll();
  }

  /* ---------- тост ---------- */
  var toastEl = null, toastTimer = 0;
  function toast(msg) {
    if (!toastEl) { toastEl = el('div', 'toast', ''); toastEl.setAttribute('role', 'status'); body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('is-show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove('is-show'); }, 2200);
  }

  /* ---------- время чтения ---------- */
  function readTime() {
    var a = $('#article'); if (!a) return;
    var words = (a.textContent.match(/[A-Za-zА-Яа-яЁё0-9’'\-]+/g) || []).length;
    var min = Math.max(1, Math.round(words / 170));
    $$('.js-readtime').forEach(function (n) { n.textContent = '≈ ' + min + ' ' + plural(min, ['минута', 'минуты', 'минут']) + ' чтения'; });
  }

  /* ---------- bookmarks ---------- */
  function renderMarks() {
    var list = $('.marks__list'), empty = $('.marks__empty'); if (!list) return;
    var marks = get('marks', []).slice().sort(function (x, y) { return y.ts - x.ts; });
    list.innerHTML = marks.map(function (m) {
      return '<li class="marks__item"><a href="' + m.page + '.html' + (m.h ? '#' + m.h : '') + '"><small>' + esc(m.title) + '</small><span>' + esc(m.label) + '</span></a><button type="button" class="marks__del" data-del="' + m.id + '" aria-label="Удалить закладку">' + icon('trash', 'i i--xs') + '</button></li>';
    }).join('');
    empty.style.display = marks.length ? 'none' : '';
  }
  function addMark() {
    var marks = get('marks', []);
    var h = current ? current.id : '';
    if (h && marks.some(function (m) { return m.page === page && m.h === h; })) { toast('На этом месте уже стоит закладка'); return; }
    var id = Date.now();
    marks.push({ id: id, page: page, title: TITLES[page] || doc.title, h: h, label: current ? current.label : 'Начало страницы', ts: id });
    set('marks', marks); renderMarks(); updateBookmarkButton(); toast('Закладка добавлена');
  }

  /* ---------- пейджер ---------- */
  function pagerLink(id, dir) {
    var label = TITLES[id] || id;
    if (dir === 'prev') return '<a class="pager__link" href="' + id + '.html" rel="prev"><span class="pager__dir">' + icon('left', 'i i--xs') + 'Назад</span><span class="pager__title">' + esc(label) + '</span></a>';
    return '<a class="pager__link pager--next" href="' + id + '.html" rel="next"><span class="pager__dir">Далее' + icon('right', 'i i--xs') + '</span><span class="pager__title">' + esc(label) + '</span></a>';
  }
  function pager() {
    var a = $('#article'); if (!a || page === 'index') return;
    var i = ORDER.indexOf(page); if (i < 0) return;
    var prev = ORDER[i - 1], next = ORDER[i + 1];
    a.appendChild(el('nav', 'pager', (prev ? pagerLink(prev, 'prev') : '<span class="pager__empty"></span>') + (next ? pagerLink(next, 'next') : '<span class="pager__empty"></span>')));
  }

  /* ---------- возобновление чтения ---------- */
  function resume() {
    if (location.hash || page === 'index') return;
    var pos = get('pos:' + page, null); if (!pos || pos.y < 700) return;
    var a = $('#article'); if (!a) return;
    var label = 'это место';
    if (pos.h) { var h = doc.getElementById(pos.h); if (h) label = headingLabel(h); }
    var box = el('div', 'resume', icon('clock') + '<span>Вы остановились на <strong>«' + esc(label) + '»</strong></span><button type="button" class="btn-min" data-act="resume">Продолжить</button><button type="button" class="btn-min btn-min--ghost" data-act="restart">С начала</button>');
    a.parentNode.insertBefore(box, a);
  }

  /* ---------- прогресс по частям в колонке и на главной ---------- */
  function updatePartsProgress() {
    PARTS.forEach(function (p) {
      var pos = get('pos:' + p.id, null);
      var pct = pos ? Math.round(clamp(pos.p || 0, 0, 1) * 100) : 0;
      $$('.parts__link[data-part="' + p.id + '"] .parts__bar span').forEach(function (b) { b.style.width = pct + '%'; });
      $$('.parts__link[data-part="' + p.id + '"]').forEach(function (l) { l.classList.toggle('is-done', pct >= 97); });
      $$('.ep[href^="' + p.id + '.html"] .ep__bar span').forEach(function (b) { b.style.width = pct + '%'; });
    });
  }

  /* ---------- скролл: прогресс, spy, память позиции ---------- */
  var hdr = null, current = null, progressEl = null, totop = null, side = null, ticking = false, saveTimer = 0;
  function headingText(h) { var c = h.cloneNode(true); var n = c.querySelector('.num'); if (n) n.parentNode.removeChild(n); return c.textContent.trim(); }
  function updateBookmarkButton() {
    $$('[data-act="bookmark"]').forEach(function (b) {
      var on = current && get('marks', []).some(function (m) { return m.page === page && m.h === current.id; });
      b.classList.toggle('is-on', !!on);
      b.title = on ? 'Здесь уже стоит закладка' : 'Запомнить место на странице';
    });
  }
  function onScroll() {
    ticking = false;
    var y = window.pageYOffset || root.scrollTop;
    var a = $('#article');
    if (a) {
      var r = a.getBoundingClientRect();
      var total = r.height - window.innerHeight + 120;
      var p = total > 0 ? clamp((-r.top + 40) / total, 0, 1) : (r.top < 0 ? 1 : 0);
      if (progressEl) progressEl.style.width = (p * 100).toFixed(2) + '%';
      if (y > 500) {
        if (!saveTimer) saveTimer = setTimeout(function () { saveTimer = 0; set('pos:' + page, { y: y, h: current ? current.id : '', p: p }); updatePartsProgress(); }, 350);
      } else if (get('pos:' + page, null)) { del('pos:' + page); updatePartsProgress(); }
    }
    if (hdr) hdr.classList.toggle('is-scrolled', y > 8);
    if (totop) totop.classList.toggle('is-show', y > 900);
    var line = (hdr ? hdr.offsetHeight : 64) + 96;
    var cur = null;
    for (var i = 0; i < heads.length; i++) { if (heads[i].getBoundingClientRect().top <= line) cur = heads[i]; else break; }
    if (cur !== current) {
      current = cur;
      $$('[data-toc]').forEach(function (l) { l.classList.toggle('is-active', !!cur && l.getAttribute('data-toc') === cur.id); });
      if (side && cur) {
        var act = side.querySelector('[data-toc].is-active');
        if (act) { var sr = side.getBoundingClientRect(), ar = act.getBoundingClientRect(); var top = ar.top - sr.top + side.scrollTop, bottom = top + ar.height; if (top < side.scrollTop + 20 || bottom > side.scrollTop + side.clientHeight - 20) side.scrollTop = top - side.clientHeight / 2 + 20; }
      }
      updateBookmarkButton();
    }
  }
  function requestScroll() { if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); } }

  /* ---------- появление блоков ---------- */
  function reveal() {
    if (reduce || !('IntersectionObserver' in window)) return;
    var items = $$('.chapter, .ep, .tile, .person, .tl > li, .quote, .card, .places > li');
    if (!items.length) return;
    var io = new IntersectionObserver(function (entries) { entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -5% 0px', threshold: 0.03 });
    items.forEach(function (n) { n.classList.add('will-reveal'); io.observe(n); });
  }

  /* ---------- картинки с запасным оформлением ---------- */
  function imageFallback() {
    $$('img[data-fb]').forEach(function (img) {
      function fail() { var box = img.closest('[data-fb-box]') || img.parentNode; if (box) box.classList.add('is-missing'); }
      if (img.complete && img.naturalWidth === 0) fail(); else img.addEventListener('error', fail);
    });
  }

  /* ---------- меню, шторка, выпадающие списки ---------- */
  function closeMenus(except) { $$('.is-open').forEach(function (m) { if (m !== except) { m.classList.remove('is-open'); var b = m.querySelector('[aria-expanded]'); if (b) b.setAttribute('aria-expanded', 'false'); } }); }
  function setDrawer(open) { body.classList.toggle('drawer-open', open); }
  function go(dir) {
    var i = ORDER.indexOf(page); if (i < 0) return;
    var target = ORDER[i + dir]; if (target) location.href = target + '.html';
  }

  function copyText(text, ok) {
    function done() { toast(ok); }
    function fallback() { var ta = doc.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; body.appendChild(ta); ta.select(); try { doc.execCommand('copy'); done(); } catch (e) { toast('Не удалось скопировать'); } body.removeChild(ta); }
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(done, fallback); } else fallback();
  }

  /* ---------- подвал ---------- */
  function renderFooter() {
    var host = $('#site-footer'); if (!host) return;
    host.innerHTML =
      '<div class="ftr__in">' +
        '<div><h4>Об издании</h4><p>Многостраничное издание романа Томаса Харди «Джуд Незаметный» (1895): подробный пересказ шести частей по главам, словарь героев и мест, карта Уэссекса, разбор тем и ключевых строк.</p><p>Роман опубликован в 1895 году и находится в общественном достоянии. Страницы издания содержат редакционный пересказ и редакционный перевод отдельных строк, а не полный текст романа.</p></div>' +
        '<div><h4>Разделы</h4><ul>' + SECTIONS.map(function (s) { return '<li><a href="' + s[0] + '.html">' + esc(s[1]) + '</a></li>'; }).join('') + '</ul></div>' +
        '<div><h4>Части</h4><ul>' + PARTS.map(function (p) { return '<li><a href="' + p.id + '.html">' + p.num + '. ' + esc(p.title) + '</a></li>'; }).join('') + '</ul></div>' +
      '</div>' +
      '<div class="ftr__bottom"><span>Тема, размер шрифта, закладки и позиция чтения сохраняются в вашем браузере.</span><span><kbd>←</kbd> <kbd>→</kbd> — предыдущая и следующая страницы</span></div>';
  }

  /* ---------- обработчики ---------- */
  function bind() {
    doc.addEventListener('click', function (e) {
      var t = e.target;
      var del = t.closest('[data-del]');
      if (del) { var marks = get('marks', []).filter(function (m) { return String(m.id) !== del.getAttribute('data-del'); }); set('marks', marks); renderMarks(); updateBookmarkButton(); toast('Закладка удалена'); return; }
      var th = t.closest('[data-theme-choose]');
      if (th) { applyTheme(th.getAttribute('data-theme-choose')); toast('Тема: ' + currentTheme().name); closeMenus(); return; }
      var fl = t.closest('[data-filter]');
      if (fl) { var f = fl.getAttribute('data-filter'); $$('[data-filter]').forEach(function (c) { c.classList.toggle('is-active', c === fl); }); $$('[data-group]').forEach(function (p) { p.hidden = f !== 'all' && p.getAttribute('data-group') !== f; }); return; }
      var cp = t.closest('[data-copy]');
      if (cp) { var q = cp.closest('.quote'); var txt = q ? q.querySelector('blockquote').textContent.trim() : ''; copyText(txt, 'Строка скопирована'); return; }
      var act = t.closest('[data-act]');
      if (act) {
        var a = act.getAttribute('data-act');
        var parent = act.parentNode;
        if (act.classList.contains('has-menu') || (parent && parent.classList.contains('has-menu'))) {
          var item = act.classList.contains('has-menu') ? act : parent;
          var open = !item.classList.contains('is-open'); closeMenus(item); item.classList.toggle('is-open', open); act.setAttribute('aria-expanded', open ? 'true' : 'false'); return;
        }
        if (a === 'bookmark') { addMark(); return; }
        if (a === 'size-up') { var i = SIZES.indexOf(currentSize()); if (i < SIZES.length - 1) { applySize(SIZES[i + 1].id); toast('Шрифт: ' + SIZES[i + 1].name); } return; }
        if (a === 'size-down') { var j = SIZES.indexOf(currentSize()); if (j > 0) { applySize(SIZES[j - 1].id); toast('Шрифт: ' + SIZES[j - 1].name); } return; }
        if (a === 'drawer') { setDrawer(true); return; }
        if (a === 'drawer-close') { setDrawer(false); return; }
        if (a === 'resume') { var pos = get('pos:' + page, null); if (pos) window.scrollTo({ top: pos.y, behavior: reduce ? 'auto' : 'smooth' }); var rb = $('.resume'); if (rb) rb.parentNode.removeChild(rb); return; }
        if (a === 'restart') { del('pos:' + page); window.scrollTo({ top: 0, behavior: 'smooth' }); var rb2 = $('.resume'); if (rb2) rb2.parentNode.removeChild(rb2); updatePartsProgress(); return; }
        if (a === 'totop') { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); return; }
      }
      if (!t.closest('.menu')) closeMenus();
      if (t.closest('.side__nav a, .toc a, .parts a, .marks a')) setDrawer(false);
    });
    var scrim = $('#scrim'); if (scrim) scrim.addEventListener('click', function () { setDrawer(false); });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeMenus(); setDrawer(false); return; }
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      var tg = e.target; if (tg && /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)) return;
      if (body.classList.contains('drawer-open')) return;
      if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1);
    });
    window.addEventListener('scroll', requestScroll, { passive: true });
    window.addEventListener('resize', requestScroll);
    window.addEventListener('hashchange', function () { setDrawer(false); });
  }

  /* ---------- запуск ---------- */
  function init() {
    applyTheme(currentTheme().id);
    applySize(currentSize().id);
    renderHeader();
    collectHeads();
    renderSidebar();
    renderFooter();
    readTime();
    resume();
    pager();
    imageFallback();
    bind();
    hdr = $('#site-header'); side = $('#sidebar');
    progressEl = $('#progress-bar');
    totop = el('button', 'totop', icon('up')); totop.setAttribute('type', 'button'); totop.setAttribute('data-act', 'totop'); totop.setAttribute('aria-label', 'Наверх'); totop.title = 'Наверх'; body.appendChild(totop);
    reveal();
    onScroll();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
