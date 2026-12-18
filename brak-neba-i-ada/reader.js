/* Читалка: настройки, оглавление, навигация, прогресс, сноски */
(function () {
  'use strict';

  var CHAPTERS = [
    { file: 'dovod',          title: 'Довод',                              desc: 'Ринтра рычит в отяжелевшем воздухе' },
    { file: 'protivopolozhnosti', title: 'Без противоположностей нет движения', desc: 'Новый рай и вечный Ад' },
    { file: 'golos-dyavola',  title: 'Голос Дьявола',                      desc: 'О теле, душе и Энергии' },
    { file: 'videnie-1',      title: 'Достопамятное видение I',            desc: 'Среди огней Ада' },
    { file: 'poslovicy',      title: 'Пословицы Ада',                      desc: 'Семьдесят изречений адской мудрости' },
    { file: 'videnie-2',      title: 'Достопамятное видение II',           desc: 'Обед с Исайей и Иезекиилем' },
    { file: 'videnie-3',      title: 'Достопамятное видение III',          desc: 'Двери восприятия и печатня Ада' },
    { file: 'plodyashchiy',   title: 'Плодоносящий и Пожирающий',          desc: 'Исполины, создавшие мир' },
    { file: 'videnie-4',      title: 'Достопамятное видение IV',           desc: 'Ангел, бездна и Левиафан' },
    { file: 'svedenborg',     title: 'О Сведенборге',                      desc: 'Свеча при солнечном свете' },
    { file: 'videnie-5',      title: 'Достопамятное видение V',            desc: 'Дьявол в пламени и Ангел на облаке' },
    { file: 'pesn-svobody',   title: 'Песнь Свободы',                      desc: 'Всё живое — свято' }
  ];
  var BOOK = 'Бракосочетание Рая и Ада';
  var STORE = 'mhh-reader-';
  var root = document.documentElement;

  function get(k, d) { try { var v = localStorage.getItem(STORE + k); return v === null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(STORE + k, v); } catch (e) {} }

  var S = {
    theme: get('theme', 'sepia'),
    font: get('font', 'serif'),
    fs: parseInt(get('fs', '20'), 10),
    lh: parseFloat(get('lh', '1.75')),
    width: parseInt(get('width', '680'), 10)
  };

  function apply() {
    root.setAttribute('data-theme', S.theme);
    root.setAttribute('data-font', S.font);
    root.style.setProperty('--fs', S.fs + 'px');
    root.style.setProperty('--lh', S.lh);
    root.style.setProperty('--measure', S.width + 'px');
  }
  apply(); // сразу, чтобы не было мигания

  function slug() {
    var p = location.pathname.split('/').pop() || 'index';
    return decodeURIComponent(p).replace(/\.html?$/i, '') || 'index';
  }
  function href(file) { return file + '.html'; }

  window.MHH = { chapters: CHAPTERS, href: href, get: get, set: set };

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }

  var ICON_TOC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h10"/></svg>';
  var ICON_AA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19l5-14 5 14M5 14h6M15 19l3.5-9 3.5 9M16.2 16h4.6"/></svg>';

  function buildChrome() {
    var cur = slug();
    var idx = -1;
    for (var i = 0; i < CHAPTERS.length; i++) if (CHAPTERS[i].file === cur) idx = i;
    var isChapter = idx >= 0;

    // ---- topbar
    var bar = el('header', { 'class': 'topbar' });
    bar.innerHTML =
      '<div class="topbar-inner">' +
        '<a class="brand" href="index.html" title="К описанию книги">Блейк · <span>Рай и Ад</span></a>' +
        '<div class="topbar-title">' + (isChapter ? (idx + 1) + '. ' + CHAPTERS[idx].title : BOOK) + '</div>' +
        '<div class="tb-btns">' +
          '<button class="tb-btn" id="btn-toc" aria-label="Содержание">' + ICON_TOC + '<span class="lbl">Содержание</span></button>' +
          '<button class="tb-btn" id="btn-set" aria-label="Настройки текста">' + ICON_AA + '</button>' +
        '</div>' +
      '</div><div class="progress" id="progress"></div>';
    document.body.insertBefore(bar, document.body.firstChild);

    // ---- toc drawer
    var overlay = el('div', { 'class': 'overlay' });
    var drawer = el('aside', { 'class': 'drawer', 'aria-label': 'Содержание' });
    var list = '<ul class="toc-list"><li><a href="index.html"' + (cur === 'index' ? ' class="current"' : '') + '><span class="toc-num">—</span><span>О книге</span></a></li>';
    CHAPTERS.forEach(function (c, i) {
      list += '<li><a href="' + href(c.file) + '"' + (i === idx ? ' class="current"' : '') + '><span class="toc-num">' + (i + 1) + '</span><span>' + c.title + '</span></a></li>';
    });
    list += '</ul>';
    drawer.innerHTML = '<div class="drawer-head"><h3>Содержание</h3><button class="close-btn" aria-label="Закрыть">×</button></div><div class="drawer-body">' + list + '</div>';
    document.body.appendChild(overlay);
    document.body.appendChild(drawer);

    // ---- settings
    var sp = el('div', { 'class': 'settings', role: 'dialog', 'aria-label': 'Настройки текста' });
    sp.innerHTML =
      '<div class="set-row"><div class="set-label">Тема</div><div class="seg">' +
        '<button class="theme-btn" data-k="theme" data-v="light">Светлая</button>' +
        '<button class="theme-btn" data-k="theme" data-v="sepia">Сепия</button>' +
        '<button class="theme-btn" data-k="theme" data-v="dark">Тёмная</button></div></div>' +
      '<div class="set-row"><div class="set-label">Шрифт</div><div class="seg">' +
        '<button data-k="font" data-v="serif" style="font-family:Literata,serif">Литерата</button>' +
        '<button data-k="font" data-v="classic" style="font-family:\'Cormorant Garamond\',serif;font-size:16px">Гарамон</button>' +
        '<button data-k="font" data-v="sans" style="font-family:\'PT Sans\',sans-serif">Гротеск</button></div></div>' +
      '<div class="set-row"><div class="set-label">Размер текста</div><div class="seg">' +
        '<button data-act="fs-">A−</button><span class="val" id="v-fs"></span><button data-act="fs+">A+</button></div></div>' +
      '<div class="set-row"><div class="set-label">Межстрочный интервал</div><div class="seg">' +
        '<button data-act="lh-">−</button><span class="val" id="v-lh"></span><button data-act="lh+">+</button></div></div>' +
      '<div class="set-row"><div class="set-label">Ширина колонки</div><div class="seg">' +
        '<button data-k="width" data-v="580">Узкая</button>' +
        '<button data-k="width" data-v="680">Средняя</button>' +
        '<button data-k="width" data-v="820">Широкая</button></div></div>';
    document.body.appendChild(sp);

    function refreshSettings() {
      sp.querySelectorAll('[data-k]').forEach(function (b) {
        b.classList.toggle('active', String(S[b.getAttribute('data-k')]) === b.getAttribute('data-v'));
      });
      document.getElementById('v-fs').textContent = S.fs + ' px';
      document.getElementById('v-lh').textContent = S.lh.toFixed(2);
    }
    refreshSettings();

    sp.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var k = b.getAttribute('data-k'), act = b.getAttribute('data-act');
      if (k) { S[k] = k === 'width' ? parseInt(b.getAttribute('data-v'), 10) : b.getAttribute('data-v'); set(k, S[k]); }
      if (act === 'fs-') S.fs = Math.max(14, S.fs - 1);
      if (act === 'fs+') S.fs = Math.min(32, S.fs + 1);
      if (act === 'lh-') S.lh = Math.max(1.3, Math.round((S.lh - 0.05) * 100) / 100);
      if (act === 'lh+') S.lh = Math.min(2.4, Math.round((S.lh + 0.05) * 100) / 100);
      set('fs', S.fs); set('lh', S.lh);
      apply(); refreshSettings();
    });

    function closeAll() { drawer.classList.remove('open'); overlay.classList.remove('open'); sp.classList.remove('open'); }
    document.getElementById('btn-toc').addEventListener('click', function () {
      sp.classList.remove('open'); drawer.classList.add('open'); overlay.classList.add('open');
      var c = drawer.querySelector('.current'); if (c) c.scrollIntoView({ block: 'center' });
    });
    document.getElementById('btn-set').addEventListener('click', function (e) {
      e.stopPropagation(); sp.classList.toggle('open');
    });
    overlay.addEventListener('click', closeAll);
    drawer.querySelector('.close-btn').addEventListener('click', closeAll);
    document.addEventListener('click', function (e) {
      if (sp.classList.contains('open') && !sp.contains(e.target) && !e.target.closest('#btn-set')) sp.classList.remove('open');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeAll(); closePop(); return; }
      if (!isChapter || e.altKey || e.ctrlKey || e.metaKey) return;
      if (/input|textarea/i.test((e.target.tagName || ''))) return;
      if (e.key === 'ArrowRight' && idx < CHAPTERS.length - 1) location.href = href(CHAPTERS[idx + 1].file);
      if (e.key === 'ArrowLeft' && idx > 0) location.href = href(CHAPTERS[idx - 1].file);
    });

    // ---- chapter nav
    if (isChapter) {
      var nav = el('nav', { 'class': 'chapter-nav', 'aria-label': 'Навигация по главам' });
      var h = '';
      if (idx > 0) h += '<a class="cn-link cn-prev" href="' + href(CHAPTERS[idx - 1].file) + '"><small>← Назад</small><span>' + CHAPTERS[idx - 1].title + '</span></a>';
      if (idx < CHAPTERS.length - 1) h += '<a class="cn-link cn-next" href="' + href(CHAPTERS[idx + 1].file) + '"><small>Далее →</small><span>' + CHAPTERS[idx + 1].title + '</span></a>';
      else h += '<a class="cn-link cn-next" href="index.html"><small>Конец книги</small><span>Вернуться к описанию</span></a>';
      nav.innerHTML = h;
      var reader = document.querySelector('.reader');
      reader.parentNode.insertBefore(nav, reader.nextSibling);

      var kicker = document.querySelector('.chapter-kicker');
      if (kicker && !kicker.textContent.trim()) kicker.textContent = 'Глава ' + (idx + 1) + ' из ' + CHAPTERS.length;
      document.title = CHAPTERS[idx].title + ' — ' + BOOK + ' — Уильям Блейк';

      // отметить прочитанное и запомнить место
      set('last', cur);
      var readArr = JSON.parse(get('read', '[]'));
      if (readArr.indexOf(cur) < 0) { readArr.push(cur); set('read', JSON.stringify(readArr)); }
      var savedPos = parseFloat(get('pos-' + cur, '0'));
      if (savedPos > 0.02 && !location.hash) {
        requestAnimationFrame(function () {
          var max = document.documentElement.scrollHeight - innerHeight;
          window.scrollTo({ top: savedPos * max, behavior: 'instant' in window ? 'instant' : 'auto' });
        });
      }
    }

    // ---- footer
    var ft = el('footer', { 'class': 'site-footer' }, 'Уильям Блейк · «' + BOOK + '» (1790–1793) · Перевод для этого издания<br>Стрелки ← → на клавиатуре — переход между главами');
    document.body.appendChild(ft);

    // ---- to top
    var tt = el('button', { 'class': 'to-top', 'aria-label': 'Наверх' }, '↑');
    tt.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    document.body.appendChild(tt);

    // ---- scroll: progress, hide bar, save pos
    var prog = document.getElementById('progress');
    var lastY = window.scrollY, saveT;
    function onScroll() {
      var max = document.documentElement.scrollHeight - innerHeight;
      var y = window.scrollY;
      var r = max > 0 ? y / max : 0;
      prog.style.width = (r * 100) + '%';
      tt.classList.toggle('show', y > 800);
      if (isChapter) {
        bar.classList.toggle('hidden', y > lastY && y > 200 && !drawer.classList.contains('open') && !sp.classList.contains('open'));
        clearTimeout(saveT);
        saveT = setTimeout(function () { set('pos-' + cur, r.toFixed(4)); }, 200);
      }
      lastY = y;
      closePop();
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // ---- footnotes popover
    var pop = null;
    function closePop() { if (pop) { pop.remove(); pop = null; } }
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a.fn');
      if (!a) { if (pop && !pop.contains(e.target)) closePop(); return; }
      e.preventDefault();
      var id = a.getAttribute('href').slice(1);
      var note = document.getElementById(id);
      if (!note) return;
      closePop();
      pop = el('div', { 'class': 'fn-pop' }, note.innerHTML);
      document.body.appendChild(pop);
      var r = a.getBoundingClientRect();
      var w = Math.min(340, innerWidth - 24);
      pop.style.maxWidth = w + 'px';
      var left = Math.max(12, Math.min(r.left + scrollX - w / 2, scrollX + innerWidth - w - 12));
      pop.style.left = left + 'px';
      pop.style.top = (r.bottom + scrollY + 10) + 'px';
    });

    if (typeof window.onReaderReady === 'function') window.onReaderReady({ current: cur, chapters: CHAPTERS });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildChrome);
  else buildChrome();
})();
