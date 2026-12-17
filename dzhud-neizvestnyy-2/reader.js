(function () {
  'use strict';

  /* ---------- Состав издания ---------- */
  var ORD = ['Послесловие', 'Часть первая', 'Часть вторая', 'Часть третья', 'Часть четвёртая', 'Часть пятая', 'Часть шестая'];
  var PLACE = ['', 'В Мэригрин', 'В Кристминстере', 'В Мелчестере', 'В Шестоне', 'В Олдбрикхеме и других местах', 'Снова в Кристминстере'];
  // файл, часть, главы, заголовок
  var BOOK = [
    ['marygreen.html', 1, 'I–II', 'Учитель уезжает'],
    ['ogni.html', 1, 'III–V', 'Город света'],
    ['arabella.html', 1, 'VI–IX', 'Арабелла'],
    ['prud.html', 1, 'X–XI', 'Свинья и лёд'],
    ['kristminster.html', 2, 'I–II', 'Город призраков'],
    ['syu.html', 2, 'III–V', 'Кузина Сью'],
    ['pismo.html', 2, 'VI–VII', 'Письмо ректора'],
    ['melchester.html', 3, 'I–IV', 'Побег из колледжа'],
    ['venchanie.html', 3, 'V–VII', 'Посажёный отец'],
    ['bufet.html', 3, 'VIII–X', 'Женщина за стойкой'],
    ['sheston.html', 4, 'I–III', 'Кролик в капкане'],
    ['okno.html', 4, 'IV–VI', 'Отпущенная жена'],
    ['oldbrikhem.html', 5, 'I–IV', 'Маленький Отец Время'],
    ['vystavka.html', 5, 'V–VIII', 'Кристминстерские пряники'],
    ['den-pominoveniya.html', 6, 'I–II', 'Нас слишком много'],
    ['raskayanie.html', 6, 'III–V', 'Покаяние Сью'],
    ['vtoroy-brak.html', 6, 'VI–IX', 'Последняя дорога'],
    ['final.html', 6, 'X–XI', '«Ура!» с реки'],
    ['epilog.html', 0, '', 'Судьба романа']
  ];
  var EXTRA = [['personazhi.html', 'Герои и места'], ['o-knige.html', 'О романе']];
  var SCALES = [0.85, 0.925, 1, 1.075, 1.15, 1.25, 1.375];

  /* ---------- Хранилище ---------- */
  var store = {
    get: function (key, fallback) {
      try {
        var raw = localStorage.getItem('jude.' + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem('jude.' + key, JSON.stringify(value)); } catch (e) {}
    }
  };

  var root = document.documentElement;
  var prefs = store.get('prefs', {}) || {};
  var read = store.get('read', []);
  var marks = store.get('marks', {}) || {};
  var pos = store.get('pos', {}) || {};
  if (!Array.isArray(read)) read = [];

  function sizeIndex() {
    var i = typeof prefs.size === 'number' ? prefs.size : 2;
    return Math.max(0, Math.min(SCALES.length - 1, i));
  }

  function applyPrefs() {
    var dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.setAttribute('data-theme', prefs.theme || (dark ? 'dark' : 'light'));
    root.setAttribute('data-font', prefs.font || 'serif');
    root.style.setProperty('--scale', SCALES[sizeIndex()]);
  }
  applyPrefs(); // сразу, до отрисовки, чтобы тема не мигала

  /* ---------- Где мы ---------- */
  var here = decodeURIComponent(location.pathname.split('/').pop() || '') || 'index.html';
  if (here.indexOf('.') < 0) here += '.html';
  var idx = -1;
  for (var n = 0; n < BOOK.length; n++) if (BOOK[n][0] === here) idx = n;

  var bar, meter, toast, tocDlg, setDlg, markBtn;
  var toastTimer, saveTimer, lastY = 0, queued = false;

  function isRead(file) { return read.indexOf(file) >= 0; }
  function hasMark(file) { return typeof marks[file] === 'number'; }
  function titleOf(file) {
    for (var i = 0; i < BOOK.length; i++) if (BOOK[i][0] === file) return BOOK[i][3];
    return file;
  }
  function frac() {
    var max = root.scrollHeight - window.innerHeight;
    return max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0;
  }
  function say(msg) {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-on'); }, 2200);
  }

  /* ---------- Панель ---------- */
  function buildBar() {
    bar = document.createElement('header');
    bar.className = 'bar';
    bar.innerHTML =
      '<a class="skip" href="#text">К тексту</a>' +
      '<a class="bar__home" href="index.html">Джуд Незаметный</a>' +
      (idx >= 0
        ? '<button class="bar__btn" type="button" data-act="mark" aria-pressed="false" title="Закладка">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3.5h11v17l-5.5-4-5.5 4z" stroke-linejoin="round"/></svg>' +
          '<span class="sr">Закладка на этой странице</span></button>'
        : '') +
      '<button class="bar__btn" type="button" data-act="toc" title="Оглавление">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h16M4 12h16M4 17.5h10" stroke-linecap="round"/></svg>' +
      '<span class="bar__label">Оглавление</span></button>' +
      '<button class="bar__btn" type="button" data-act="set" title="Настройки чтения" aria-label="Настройки чтения">' +
      '<span class="bar__aa" aria-hidden="true">Аа</span></button>';
    document.body.insertBefore(bar, document.body.firstChild);

    meter = document.createElement('div');
    meter.className = 'meter';
    meter.setAttribute('aria-hidden', 'true');
    toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    document.body.appendChild(meter);
    document.body.appendChild(toast);

    markBtn = bar.querySelector('[data-act="mark"]');
    syncMark();
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]');
      if (!b) return;
      var act = b.getAttribute('data-act');
      if (act === 'toc') openToc();
      else if (act === 'set') { syncSet(); setDlg.showModal(); }
      else if (act === 'mark') toggleMark();
    });
  }

  /* ---------- Диалоги ---------- */
  function makeDialog(cls, title) {
    var d = document.createElement('dialog');
    var id = 'dlg-' + cls;
    d.className = cls;
    d.setAttribute('aria-labelledby', id);
    d.innerHTML = '<div class="dlg__head"><h2 id="' + id + '">' + title + '</h2>' +
      '<button class="bar__btn" type="button" data-close aria-label="Закрыть">✕</button></div><div class="dlg__body"></div>';
    d.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) { d.close(); return; }
      if (e.target !== d) return;
      var r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
    });
    document.body.appendChild(d);
    return d;
  }

  function tocHtml() {
    var h = '<nav class="nav" aria-label="Страницы издания">', part = -1, i, p;
    for (i = 0; i < BOOK.length; i++) {
      p = BOOK[i];
      if (p[1] !== part) {
        if (part !== -1) h += '</ol>';
        part = p[1];
        h += '<h3>' + ORD[part] + (PLACE[part] ? ' · ' + PLACE[part] : '') + '</h3><ol>';
      }
      h += '<li><a href="' + p[0] + '"' + (i === idx ? ' aria-current="page"' : '') +
        (isRead(p[0]) ? ' class="is-read"' : '') + '>' + p[3] +
        (isRead(p[0]) ? '<span class="sr"> — прочитано</span>' : '') +
        (p[2] ? '<small>' + p[2] + '</small>' : '') + '</a></li>';
    }
    h += '</ol><h3>Справочник</h3><ul class="plain">';
    for (i = 0; i < EXTRA.length; i++) {
      h += '<li><a href="' + EXTRA[i][0] + '"' + (EXTRA[i][0] === here ? ' aria-current="page"' : '') + '>' + EXTRA[i][1] + '</a></li>';
    }
    h += '</ul>';
    var m = '';
    for (i = 0; i < BOOK.length; i++) {
      if (hasMark(BOOK[i][0])) {
        m += '<li><a href="' + BOOK[i][0] + '#zakladka">' + BOOK[i][3] + '<small>' + Math.round(marks[BOOK[i][0]] * 100) + '%</small></a></li>';
      }
    }
    if (m) h += '<h3>Закладки</h3><ul class="plain">' + m + '</ul>';
    return h + '</nav>';
  }

  function openToc() {
    tocDlg.querySelector('.dlg__body').innerHTML = tocHtml();
    tocDlg.showModal();
    var cur = tocDlg.querySelector('[aria-current]');
    if (cur) cur.scrollIntoView({ block: 'center' });
  }

  function buildDialogs() {
    tocDlg = makeDialog('drawer', 'Оглавление');
    setDlg = makeDialog('panel', 'Настройки чтения');
    setDlg.querySelector('.dlg__body').innerHTML =
      '<fieldset class="set"><legend class="label">Тема</legend><div class="seg">' +
      '<button type="button" data-t="light">Светлая</button>' +
      '<button type="button" data-t="sepia">Сепия</button>' +
      '<button type="button" data-t="dark">Тёмная</button></div></fieldset>' +
      '<fieldset class="set"><legend class="label">Размер текста</legend><div class="seg">' +
      '<button type="button" data-s="-1" aria-label="Уменьшить текст">А−</button>' +
      '<output aria-live="polite"></output>' +
      '<button type="button" data-s="1" aria-label="Увеличить текст">А+</button></div></fieldset>' +
      '<fieldset class="set"><legend class="label">Шрифт</legend><div class="seg">' +
      '<button type="button" data-f="serif">С засечками</button>' +
      '<button type="button" data-f="sans">Без засечек</button></div></fieldset>' +
      '<p class="hint">Стрелки ← и → на клавиатуре листают страницы. Настройки, закладки и отметки о прочитанном хранятся только в этом браузере.</p>';
    setDlg.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-t')) prefs.theme = b.getAttribute('data-t');
      else if (b.hasAttribute('data-f')) prefs.font = b.getAttribute('data-f');
      else if (b.hasAttribute('data-s')) prefs.size = sizeIndex() + Number(b.getAttribute('data-s'));
      else return;
      store.set('prefs', prefs);
      applyPrefs();
      syncSet();
    });
  }

  function syncSet() {
    var theme = root.getAttribute('data-theme'), font = root.getAttribute('data-font'), s = sizeIndex();
    Array.prototype.forEach.call(setDlg.querySelectorAll('[data-t]'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-t') === theme));
    });
    Array.prototype.forEach.call(setDlg.querySelectorAll('[data-f]'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-f') === font));
    });
    setDlg.querySelector('output').textContent = Math.round(SCALES[s] * 100) + '%';
    setDlg.querySelector('[data-s="-1"]').disabled = s === 0;
    setDlg.querySelector('[data-s="1"]').disabled = s === SCALES.length - 1;
  }

  /* ---------- Закладки и прочитанное ---------- */
  function syncMark() {
    if (markBtn) markBtn.setAttribute('aria-pressed', String(hasMark(here)));
  }
  function toggleMark() {
    if (hasMark(here)) { delete marks[here]; say('Закладка снята'); }
    else { marks[here] = frac(); say('Закладка поставлена'); }
    store.set('marks', marks);
    syncMark();
  }
  function markRead() {
    if (!isRead(here)) { read.push(here); store.set('read', read); }
  }

  function trackReading() {
    var target = location.hash === '#zakladka' ? marks[here] : location.hash === '#prodolzhit' ? pos[here] : null;
    if (typeof target === 'number') {
      var go = function () { window.scrollTo(0, target * (root.scrollHeight - window.innerHeight)); };
      go();
      window.addEventListener('load', go);
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    }
    store.set('last', here);
    setTimeout(function () {
      if (root.scrollHeight - window.innerHeight <= 40) markRead();
    }, 6000);
  }

  function onScroll() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      var y = window.scrollY, f = frac();
      meter.style.transform = 'scaleX(' + f + ')';
      if (y > lastY + 4 && y > 200) bar.classList.add('is-away');
      else if (y < lastY - 4 || y <= 200) bar.classList.remove('is-away');
      lastY = y;
      if (idx >= 0) {
        if (f > 0.92) markRead();
        clearTimeout(saveTimer);
        saveTimer = setTimeout(function () { pos[here] = f; store.set('pos', pos); }, 300);
      }
    });
  }

  /* ---------- Оглавление на обложке ---------- */
  function fillIndex() {
    Array.prototype.forEach.call(document.querySelectorAll('#toc a[href]'), function (a) {
      a.classList.toggle('is-read', isRead(a.getAttribute('href')));
    });
    var road = document.getElementById('road');
    if (!road) return;
    var stones = '', done = 0, part = null, i, p, r;
    for (i = 0; i < BOOK.length; i++) {
      p = BOOK[i];
      r = isRead(p[0]);
      if (r) done++;
      stones += '<li class="' + (r ? 'is-read' : '') + (part !== null && p[1] !== part ? ' is-gap' : '') + '"></li>';
      part = p[1];
    }
    var h = '<h2 class="label">Ваш путь по роману</h2><ol class="road__stones" aria-hidden="true">' + stones + '</ol>' +
      '<p class="road__status">' + (done
        ? 'Прочитано ' + done + ' из ' + BOOK.length + ' страниц.'
        : 'Девятнадцать страниц чтения: восемнадцать эпизодов и послесловие. Прочитанные будут отмечаться здесь.') + '</p>';
    var last = store.get('last', null);
    if (last && titleOf(last) !== last) {
      h += '<a class="btn" href="' + last + '#prodolzhit">Продолжить: ' + titleOf(last) + '</a>';
    }
    var m = '';
    for (i = 0; i < BOOK.length; i++) {
      p = BOOK[i];
      if (hasMark(p[0])) {
        m += '<li><a href="' + p[0] + '#zakladka">' + p[3] + '<small>' + Math.round(marks[p[0]] * 100) + '%</small></a>' +
          '<button class="bar__btn" type="button" data-unmark="' + p[0] + '" aria-label="Снять закладку: ' + p[3].replace(/"/g, '') + '">✕</button></li>';
      }
    }
    if (m) h += '<h2 class="label">Закладки</h2><ul class="marks">' + m + '</ul>';
    road.innerHTML = h;
    road.hidden = false;
  }

  function buildFoot() {
    if (document.querySelector('.foot')) return;
    var f = document.createElement('footer');
    f.className = 'foot';
    f.innerHTML = '<p>«Джуд Незаметный» (Jude the Obscure) — Томас Харди, 1895. Страницы издания — редакционный пересказ с короткими цитатами в переводе редакции, а не полный текст романа.</p>' +
      '<p><a href="index.html#toc">Оглавление</a> · <a href="personazhi.html">Герои и места</a> · <a href="o-knige.html">О романе</a> · <a href="epilog.html">Послесловие</a></p>';
    document.body.insertBefore(f, meter);
  }

  function onKey(e) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (document.querySelector('dialog[open]')) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    var a = e.key === 'ArrowRight' ? document.querySelector('a[rel="next"]')
      : e.key === 'ArrowLeft' ? document.querySelector('a[rel="prev"]') : null;
    if (a) location.href = a.href;
  }

  function init() {
    buildBar();
    buildDialogs();
    buildFoot();
    var road = document.getElementById('road');
    if (document.getElementById('toc')) {
      fillIndex();
      if (road) road.addEventListener('click', function (e) {
        var b = e.target.closest('[data-unmark]');
        if (!b) return;
        delete marks[b.getAttribute('data-unmark')];
        store.set('marks', marks);
        fillIndex();
        say('Закладка снята');
      });
    }
    if (idx >= 0) trackReading();
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    document.addEventListener('keydown', onKey);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
