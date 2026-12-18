/* Интерфейс чтения: настройки, содержание, прогресс, закладка, подсветка героев. */
(function () {
  'use strict';

  var KEY = 'otello:';
  var html = document.documentElement;
  var body = document.body;
  var page = body.getAttribute('data-page');
  var reader = document.getElementById('reader');
  var reading = body.hasAttribute('data-reading');

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function load(k, d) {
    try { var v = localStorage.getItem(KEY + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; }
  }
  function save(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { /* приватный режим */ } }
  function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }

  /* ───────── Настройки чтения ───────── */
  var prefs = load('prefs', {}) || {};

  function applyPrefs() {
    if (prefs.theme) html.setAttribute('data-theme', prefs.theme);
    setAttr('data-font', prefs.font && prefs.font !== 'serif' ? prefs.font : null);
    setAttr('data-lh', prefs.lh && prefs.lh !== 'normal' ? prefs.lh : null);
    setAttr('data-measure', prefs.measure && prefs.measure !== 'm' ? prefs.measure : null);
    setAttr('data-dirs', prefs.dirs === false ? 'off' : null);
    if (prefs.fs) html.style.setProperty('--fs', prefs.fs + 'px'); else html.style.removeProperty('--fs');
    save('prefs', prefs);
    syncPanel();
  }
  function setAttr(name, val) { if (val) html.setAttribute(name, val); else html.removeAttribute(name); }
  function currentFs() {
    var v = parseFloat(getComputedStyle(html).getPropertyValue('--fs'));
    return isNaN(v) ? 19 : v;
  }

  var panel = document.createElement('div');
  panel.className = 'panel';
  panel.id = 'settings';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Настройки чтения');

  function seg(key, items) {
    return '<div class="seg" data-key="' + key + '">' + items.map(function (i) {
      return '<button type="button" data-v="' + i[0] + '" aria-pressed="false">' + i[1] + '</button>';
    }).join('') + '</div>';
  }
  function row(label, inner) { return '<div class="prow"><span>' + label + '</span>' + inner + '</div>'; }

  panel.innerHTML = '<h2>Настройки чтения</h2>' +
    row('Размер текста', '<div class="seg fs"><button type="button" data-fs="-1" aria-label="Уменьшить шрифт">A−</button><output id="fsval">19</output><button type="button" data-fs="1" aria-label="Увеличить шрифт">A+</button></div>') +
    row('Тема', seg('theme', [['light', 'Светлая'], ['sepia', 'Сепия'], ['dark', 'Тёмная']])) +
    (reading ?
      row('Шрифт', seg('font', [['serif', 'С засечками'], ['sans', 'Без засечек']])) +
      row('Интервал', seg('lh', [['tight', 'Плотно'], ['normal', 'Обычно'], ['loose', 'Свободно']])) +
      row('Ширина', seg('measure', [['n', 'Уже'], ['m', 'Средняя'], ['w', 'Шире']])) +
      row('Ремарки', '<button type="button" class="switch" data-switch="dirs" aria-pressed="true" aria-label="Показывать ремарки"></button>')
      : '') +
    '<button type="button" class="reset" data-reset>Сбросить настройки</button>';
  body.appendChild(panel);

  function syncPanel() {
    $$('.seg[data-key]', panel).forEach(function (s) {
      var key = s.getAttribute('data-key');
      var cur = key === 'theme' ? html.getAttribute('data-theme') : (prefs[key] || { font: 'serif', lh: 'normal', measure: 'm' }[key]);
      $$('button', s).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === cur)); });
    });
    var out = $('#fsval', panel);
    if (out) out.textContent = Math.round(currentFs());
    var sw = $('[data-switch="dirs"]', panel);
    if (sw) sw.setAttribute('aria-pressed', String(prefs.dirs !== false));
  }

  panel.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var step = b.getAttribute('data-fs');
    if (step) {
      prefs.fs = clamp(Math.round(currentFs()) + Number(step), 14, 30);
      applyPrefs();
    } else if (b.hasAttribute('data-v')) {
      var key = b.parentNode.getAttribute('data-key');
      prefs[key] = b.getAttribute('data-v');
      applyPrefs();
    } else if (b.hasAttribute('data-switch')) {
      prefs.dirs = prefs.dirs === false;
      applyPrefs();
    } else if (b.hasAttribute('data-reset')) {
      prefs = {};
      html.removeAttribute('data-theme');
      var dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      html.setAttribute('data-theme', dark ? 'dark' : 'light');
      applyPrefs();
    }
  });

  var btnSet = $('#btn-settings');
  function togglePanel(open) {
    open = typeof open === 'boolean' ? open : !panel.classList.contains('on');
    if (open) { toggleDrawer(false); syncPanel(); }
    panel.classList.toggle('on', open);
    btnSet.setAttribute('aria-expanded', String(open));
  }
  btnSet.addEventListener('click', function (e) { e.stopPropagation(); togglePanel(); });
  document.addEventListener('click', function (e) {
    if (panel.classList.contains('on') && !panel.contains(e.target) && !btnSet.contains(e.target)) togglePanel(false);
  });
  applyPrefs();

  /* ───────── Содержание ───────── */
  var drawer = $('#drawer');
  var scrim = $('#scrim');
  var btnToc = $('#btn-toc');
  function toggleDrawer(open) {
    open = typeof open === 'boolean' ? open : !drawer.classList.contains('on');
    if (open) togglePanel(false);
    drawer.classList.toggle('on', open);
    scrim.classList.toggle('on', open);
    drawer.setAttribute('aria-hidden', String(!open));
    btnToc.setAttribute('aria-expanded', String(open));
    body.style.overflow = open ? 'hidden' : '';
    if (open) {
      var cur = $('.cur', drawer);
      if (cur) cur.scrollIntoView({ block: 'center' });
      $('.xbtn', drawer).focus({ preventScroll: true });
    }
  }
  btnToc.addEventListener('click', function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
    e.preventDefault();
    toggleDrawer();
  });
  scrim.addEventListener('click', function () { toggleDrawer(false); });
  $$('[data-close]', drawer).forEach(function (b) { b.addEventListener('click', function () { toggleDrawer(false); btnToc.focus(); }); });
  $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { body.style.overflow = ''; }); });

  /* ───────── Прогресс, закладка, отметки «прочитано» ───────── */
  var bar = $('#bar');
  var totop = $('#totop');
  var progress = load('progress', {});
  var readMap = load('read', {});
  var ticking = false;
  var saveTimer = null;

  function ratio() {
    var vh = window.innerHeight;
    if (reader) {
      var top = reader.getBoundingClientRect().top + window.scrollY;
      var h = reader.offsetHeight - vh;
      return h > 0 ? clamp((window.scrollY - top + 0) / h, 0, 1) : 1;
    }
    var max = document.documentElement.scrollHeight - vh;
    return max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
  }

  function onScroll() {
    ticking = false;
    var r = ratio();
    if (bar) bar.style.width = (r * 100).toFixed(1) + '%';
    if (totop) totop.classList.toggle('on', window.scrollY > 900);
    if (reading) {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(function () { persist(r); }, 350);
    }
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('pagehide', function () { if (reading) persist(ratio()); });

  function persist(r) {
    r = Math.round(r * 1000) / 1000;
    progress[page] = r;
    save('progress', progress);
    if (r >= 0.92 && !readMap[page]) { readMap[page] = 1; save('read', readMap); markRead(); }
    save('last', {
      page: page, href: location.pathname.split('/').pop() || 'index.html',
      label: body.getAttribute('data-label') || '', pct: r,
      next: body.getAttribute('data-next') || '', nextLabel: body.getAttribute('data-next-label') || ''
    });
  }

  function markRead() {
    $$('[data-page]').forEach(function (a) {
      if (readMap[a.getAttribute('data-page')]) a.classList.add('read');
    });
  }
  markRead();

  if (totop) totop.addEventListener('click', function () { window.scrollTo({ top: 0 }); });

  /* Предложение вернуться на место, где остановились */
  var toast = null;
  function showToast(text, actions) {
    toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.innerHTML = '<span>' + text + '</span>';
    actions.forEach(function (a) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = a[0];
      if (a[2]) b.className = 'ghost';
      b.addEventListener('click', function () { hideToast(); a[1](); });
      toast.appendChild(b);
    });
    body.appendChild(toast);
    requestAnimationFrame(function () { requestAnimationFrame(function () { toast.classList.add('on'); }); });
    setTimeout(hideToast, 14000);
  }
  function hideToast() {
    if (!toast) return;
    var t = toast; toast = null;
    t.classList.remove('on');
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 400);
  }

  function scrollToRatio(r) {
    var top = reader.getBoundingClientRect().top + window.scrollY;
    var h = reader.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + h * r });
  }

  if (reading && reader && !location.hash && window.scrollY < 50) {
    var saved = progress[page];
    if (saved > 0.03 && saved < 0.96) {
      showToast('Вы остановились на ' + Math.round(saved * 100) + '% этой сцены.', [
        ['Продолжить', function () { scrollToRatio(saved); }],
        ['Сначала', function () { window.scrollTo({ top: 0 }); }, true]
      ]);
    }
  }
  window.addEventListener('wheel', function () { if (toast && window.scrollY > 300) hideToast(); }, { passive: true });

  /* ───────── Подсветка реплик героя ───────── */
  var chips = $$('#chips .chip');
  if (chips.length) {
    var speeches = $$('.speech');
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var on = c.getAttribute('aria-pressed') !== 'true';
        var id = c.getAttribute('data-focus');
        chips.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        speeches.forEach(function (s) { s.classList.remove('focus'); });
        body.classList.toggle('has-focus', on);
        if (on) {
          c.setAttribute('aria-pressed', 'true');
          var first = null;
          speeches.forEach(function (s) {
            if (s.getAttribute('data-sp') === id) { s.classList.add('focus'); if (!first) first = s; }
          });
        }
      });
    });
  }

  /* ───────── Главная: «Продолжить чтение» ───────── */
  if (page === 'index') {
    var last = load('last', null);
    var start = $('#start');
    var resume = $('#resume');
    if (last && last.href && last.href !== 'index.html' && start && resume) {
      var done = last.pct >= 0.92 && last.next;
      var href = done ? last.next : last.href;
      var label = done ? last.nextLabel : last.label;
      start.setAttribute('href', href);
      start.firstChild.nodeValue = 'Продолжить чтение ';
      resume.hidden = false;
      resume.innerHTML = done
        ? 'Последняя прочитанная сцена: ' + last.label + '. Дальше — ' + label + '. <a href="act-1-scene-1.html">Начать сначала</a>'
        : 'Вы остановились: <a href="' + last.href + '">' + last.label + '</a> · ' + Math.round(last.pct * 100) + '%. <a href="act-1-scene-1.html">Начать сначала</a>';
    }
  }

  /* ───────── Клавиатура ───────── */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { toggleDrawer(false); togglePanel(false); return; }
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var t = e.target;
    if (t && (/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(t.tagName) || t.isContentEditable)) return;
    if (drawer.classList.contains('on') || panel.classList.contains('on')) return;
    if (!reading) return;
    var sel = e.key === 'ArrowLeft' ? 'a[rel="prev"]' : e.key === 'ArrowRight' ? 'a[rel="next"]' : null;
    if (!sel) return;
    var link = $(sel);
    if (link) location.href = link.getAttribute('href');
  });

  onScroll();
})();
