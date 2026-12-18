/* ============================================================
   ОЗИМАНДИЯ — общий скрипт читальни (чистый JavaScript)
   Настройки чтения, закладки, прогресс, атмосфера, разборы.
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'ozymandias.reader.v1';
  var MARKS = 'ozymandias.marks.v1';
  var READ = 'ozymandias.read.v1';

  var PAGES = [
    { id: 'index', href: 'index.html', nav: 'Сонет', title: 'Озимандия · сонет' },
    { id: 'perevody', href: 'perevody.html', nav: 'Переводы', title: 'Четыре голоса' },
    { id: 'razbor', href: 'razbor.html', nav: 'Разбор', title: 'Анатомия сонета' },
    { id: 'shelley', href: 'shelley.html', nav: 'Шелли', title: 'Перси Биш Шелли' },
    { id: 'ramzes', href: 'ramzes.html', nav: 'Рамсес', title: 'Царь царей' },
    { id: 'eho', href: 'eho.html', nav: 'Эхо', title: 'Эхо в культуре' },
    { id: 'slovar', href: 'slovar.html', nav: 'Словарь', title: 'Словарь и источники' }
  ];

  var THEMES = [
    { id: 'sand', label: 'Песок' },
    { id: 'papyrus', label: 'Папирус' },
    { id: 'night', label: 'Ночь' },
    { id: 'lapis', label: 'Лазурит' }
  ];

  var FACES = {
    literata: "'Literata', Georgia, serif",
    cormorant: "'Cormorant Garamond', Georgia, serif",
    manrope: "'Manrope', system-ui, sans-serif"
  };

  var pageId = document.body.getAttribute('data-page') || 'index';
  var pageMeta = PAGES.filter(function (p) { return p.id === pageId; })[0] || PAGES[0];
  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------------- хранилище ---------------- */
  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* приватный режим */ }
  }

  var defaults = {
    theme: 'sand', size: 19, leading: 1.78, measure: 68, face: 'literata',
    numbers: true, rhymes: false, parallel: false, focus: false, ruler: false,
    wind: true, volume: 0.34, speed: 1.1
  };
  var prefs = Object.assign({}, defaults, read(KEY, {}));

  function savePrefs() { write(KEY, prefs); }

  function applyPrefs() {
    var root = document.documentElement;
    root.setAttribute('data-theme', prefs.theme);
    root.style.setProperty('--read-size', prefs.size + 'px');
    root.style.setProperty('--read-leading', String(prefs.leading));
    root.style.setProperty('--read-measure', prefs.measure + 'ch');
    root.style.setProperty('--face', FACES[prefs.face] || FACES.literata);
    document.body.classList.toggle('numbers', !!prefs.numbers);
    document.body.classList.toggle('rhymes', !!prefs.rhymes);
    document.body.classList.toggle('parallel-on', !!prefs.parallel);
    document.body.classList.toggle('focus-mode', !!prefs.focus);
    document.body.classList.toggle('ruler-on', !!prefs.ruler);
  }
  applyPrefs();

  /* ---------------- всплывающие сообщения ---------------- */
  var toastHost = document.createElement('div');
  toastHost.className = 'toast-host';
  document.body.appendChild(toastHost);

  function toast(text, actionLabel, action, ttl) {
    var el = document.createElement('div');
    el.className = 'toast';
    var span = document.createElement('span');
    span.textContent = text;
    el.appendChild(span);
    if (actionLabel) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = actionLabel;
      b.addEventListener('click', function () { action && action(); el.remove(); });
      el.appendChild(b);
    }
    toastHost.appendChild(el);
    window.setTimeout(function () {
      el.style.transition = 'opacity .4s, transform .4s';
      el.style.opacity = '0';
      el.style.transform = 'translateY(10px)';
      window.setTimeout(function () { el.remove(); }, 420);
    }, ttl || 4200);
    return el;
  }

  /* ---------------- шапка ---------------- */
  var burger = document.querySelector('.burger');
  var nav = document.querySelector('.nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav) { nav.classList.remove('open'); }
  });

  var themeBtn = document.getElementById('themeBtn');
  function themeLabel() {
    var t = THEMES.filter(function (x) { return x.id === prefs.theme; })[0] || THEMES[0];
    if (themeBtn) {
      var lbl = themeBtn.querySelector('.lbl');
      if (lbl) lbl.textContent = t.label;
      themeBtn.setAttribute('title', 'Тема оформления: ' + t.label + ' (клавиша T)');
    }
  }
  function setTheme(id) {
    prefs.theme = id; savePrefs(); applyPrefs(); themeLabel(); syncRail();
    if (dust.ready) dust.recolor();
  }
  function cycleTheme() {
    var i = THEMES.findIndex(function (t) { return t.id === prefs.theme; });
    setTheme(THEMES[(i + 1) % THEMES.length].id);
  }
  if (themeBtn) themeBtn.addEventListener('click', cycleTheme);
  themeLabel();

  /* ---------------- ветер (звук пустыни) ---------------- */
  var wind = {
    ctx: null, gain: null, on: false, started: false,
    build: function () {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try { this.ctx = new AC(); } catch (e) { return false; }
      var ctx = this.ctx;
      var len = Math.floor(ctx.sampleRate * 3);
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var data = buf.getChannelData(0);
      var last = 0;
      for (var i = 0; i < len; i++) {
        var white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.2;
      }
      var src = ctx.createBufferSource();
      src.buffer = buf; src.loop = true;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 480; bp.Q.value = 0.7;
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 1100;
      var g = ctx.createGain(); g.gain.value = 0;
      var lfo = ctx.createOscillator(); lfo.frequency.value = 0.06;
      var lfoGain = ctx.createGain(); lfoGain.gain.value = 260;
      lfo.connect(lfoGain); lfoGain.connect(bp.frequency);
      var swell = ctx.createOscillator(); swell.frequency.value = 0.035;
      var swellGain = ctx.createGain(); swellGain.gain.value = 0.16;
      swell.connect(swellGain); swellGain.connect(g.gain);
      src.connect(bp); bp.connect(lp); lp.connect(g); g.connect(ctx.destination);
      src.start(); lfo.start(); swell.start();
      this.gain = g;
      this.started = true;
      return true;
    },
    target: function () { return prefs.wind ? Math.max(0, Math.min(1, prefs.volume)) * 0.5 : 0; },
    update: function () {
      if (!this.started || !this.gain) return;
      var t = this.ctx.currentTime;
      this.gain.gain.cancelScheduledValues(t);
      this.gain.gain.setTargetAtTime(this.target(), t, 0.9);
      this.on = prefs.wind;
    },
    start: function () {
      if (!prefs.wind) return;
      if (!this.started && !this.build()) return;
      if (this.ctx.state === 'suspended') this.ctx.resume();
      this.update();
    },
    toggle: function () {
      prefs.wind = !prefs.wind; savePrefs();
      if (prefs.wind) this.start(); else this.update();
      syncSound(); syncRail();
      toast(prefs.wind ? 'Ветер пустыни включён' : 'Тишина: звук выключен', null, null, 2200);
    }
  };

  var soundBtn = document.getElementById('soundBtn');
  function syncSound() {
    if (!soundBtn) return;
    soundBtn.classList.toggle('on', !!prefs.wind);
    soundBtn.setAttribute('aria-pressed', prefs.wind ? 'true' : 'false');
    soundBtn.setAttribute('title', prefs.wind ? 'Ветер пустыни звучит — выключить' : 'Включить ветер пустыни');
    var lbl = soundBtn.querySelector('.lbl');
    if (lbl) lbl.textContent = prefs.wind ? 'Ветер' : 'Тишина';
  }
  if (soundBtn) soundBtn.addEventListener('click', function () { wind.toggle(); });
  syncSound();

  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (evt) {
    window.addEventListener(evt, function once() {
      wind.start();
      ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (e2) { window.removeEventListener(e2, once); });
    }, { once: true, passive: true });
  });
  document.addEventListener('visibilitychange', function () {
    if (!wind.started) return;
    if (document.hidden) { wind.gain.gain.setTargetAtTime(0, wind.ctx.currentTime, 0.3); }
    else { wind.update(); }
  });

  /* ---------------- панель чтения ---------------- */
  var rail = document.getElementById('rail');

  function ctrlRange(id, label, min, max, step, value, unit) {
    return '<div class="ctrl"><div class="ctrl-label"><label for="' + id + '">' + label + '</label>' +
      '<output id="' + id + 'Out">' + value + unit + '</output></div>' +
      '<input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + value + '"></div>';
  }
  function ctrlSwitch(id, label, checked) {
    return '<label class="switch ctrl" for="' + id + '"><span>' + label + '</span>' +
      '<input type="checkbox" id="' + id + '"' + (checked ? ' checked' : '') + '><i class="track"></i></label>';
  }

  if (rail) {
    var hasPoem = !!document.querySelector('.poem');
    var hasParallel = !!document.querySelector('.parallel');
    var tocTargets = Array.prototype.filter.call(document.querySelectorAll('main section[id]'), function (s) {
      return !!s.querySelector('h2');
    });

    var firstSection = document.querySelector('main section[id]');
    var html = firstSection ? '<a class="btn wide rail-jump" href="#' + firstSection.id + '">К тексту ↓</a>' : '';
    if (tocTargets.length > 1) {
      html += '<div class="panel"><h3>На этой странице</h3><ul class="toc-list" id="tocList"></ul></div>';
    }
    html += '<div class="panel"><h3>Настройка чтения</h3>' +
      ctrlRange('cSize', 'Кегль', 15, 27, 1, prefs.size, ' px') +
      ctrlRange('cLead', 'Интерлиньяж', 1.4, 2.2, 0.02, prefs.leading, '') +
      ctrlRange('cMeasure', 'Ширина строки', 46, 92, 2, prefs.measure, ' зн.') +
      '<div class="ctrl"><div class="ctrl-label"><label for="cFace">Гарнитура</label></div>' +
      '<select id="cFace"><option value="literata">Литературная антиква</option>' +
      '<option value="cormorant">Старинная антиква</option>' +
      '<option value="manrope">Современный гротеск</option></select></div>' +
      '<div class="ctrl"><div class="ctrl-label">Тема</div><div class="seg" id="cTheme">' +
      THEMES.map(function (t) { return '<button type="button" data-theme="' + t.id + '">' + t.label + '</button>'; }).join('') +
      '</div></div></div>';

    html += '<div class="panel"><h3>Текст</h3>' +
      ctrlSwitch('cNumbers', 'Нумерация строк', prefs.numbers) +
      (hasPoem ? ctrlSwitch('cRhymes', 'Схема рифм', prefs.rhymes) : '') +
      (hasParallel ? ctrlSwitch('cParallel', 'Английский оригинал', prefs.parallel) : '') +
      ctrlSwitch('cFocus', 'Ре сосредоточения', prefs.focus) +
      ctrlSwitch('cRuler', 'Линейка чтения', prefs.ruler) +
      '</div>';

    html += '<div class="panel"><h3>Атмосфера</h3>' +
      ctrlSwitch('cWind', 'Ветер пустыни', prefs.wind) +
      ctrlRange('cVol', 'Громкость ветра', 0, 1, 0.02, prefs.volume, '') +
      ctrlSwitch('cAuto', 'Автопрокрутка', false) +
      ctrlRange('cSpeed', 'Скорость чтения', 0.3, 3, 0.1, prefs.speed, '×') +
      '</div>';

    html += '<div class="panel"><h3>Закладки</h3>' +
      '<div class="btn-row" style="margin-bottom:12px">' +
      '<button class="btn primary" id="markBtn" type="button">Заложить место</button></div>' +
      '<ul class="marks" id="markList"></ul>' +
      '<div class="btn-row" style="margin-top:14px">' +
      '<button class="btn" id="copyBtn" type="button">Скопировать</button>' +
      '<button class="btn" id="txtBtn" type="button">Скачать</button>' +
      '</div><div class="btn-row" style="margin-top:8px">' +
      '<button class="btn" id="printBtn" type="button">Печать</button>' +
      '<button class="btn" id="resetBtn" type="button">Сбросить</button>' +
      '</div>' +
      '<p class="empty-note" style="margin-top:12px">Клавиши: <b>T</b> — тема, <b>+ / −</b> — кегль, <b>← →</b> — страницы, <b>F</b> — фокус.</p>' +
      '</div>';

    rail.innerHTML = html;
  }

  /* на узких экранах настройки встают сразу после первого раздела, а не перед текстом */
  var railShell = rail ? rail.parentElement : null;
  var railCol = document.querySelector('.shell .col');
  var railFirst = railCol ? railCol.querySelector('section') : null;
  var narrowMq = window.matchMedia ? window.matchMedia('(max-width: 1080px)') : null;
  function placeRail() {
    if (!rail || !railShell || !railCol) return;
    var narrow = narrowMq ? narrowMq.matches : window.innerWidth <= 1080;
    var jump = rail.querySelector('.rail-jump');
    if (narrow && railFirst) {
      if (rail.previousElementSibling !== railFirst) railFirst.insertAdjacentElement('afterend', rail);
      if (jump) jump.textContent = 'К тексту ↑';
    } else if (rail.parentElement !== railShell) {
      railShell.appendChild(rail);
      if (jump) jump.textContent = 'К тексту ↓';
    }
    var foot = document.querySelector('.poem-foot');
    if (foot && !foot.querySelector('.rail-link')) {
      var link = document.createElement('a');
      link.className = 'rail-link';
      link.href = '#rail';
      link.textContent = 'Настройки чтения ↓';
      foot.appendChild(link);
    }
  }
  placeRail();
  if (narrowMq && narrowMq.addEventListener) narrowMq.addEventListener('change', placeRail);
  else window.addEventListener('resize', placeRail);

  function bindRange(id, prop, fmt, after) {
    var el = document.getElementById(id);
    if (!el) return;
    var out = document.getElementById(id + 'Out');
    el.value = prefs[prop];
    if (out) out.textContent = fmt(prefs[prop]);
    el.addEventListener('input', function () {
      prefs[prop] = parseFloat(el.value);
      if (out) out.textContent = fmt(prefs[prop]);
      savePrefs(); applyPrefs(); after && after();
    });
  }
  function bindSwitch(id, prop, after) {
    var el = document.getElementById(id);
    if (!el) return;
    el.checked = !!prefs[prop];
    el.addEventListener('change', function () {
      prefs[prop] = el.checked; savePrefs(); applyPrefs(); after && after(el.checked);
    });
  }

  bindRange('cSize', 'size', function (v) { return v + ' px'; });
  bindRange('cLead', 'leading', function (v) { return v.toFixed(2); });
  bindRange('cMeasure', 'measure', function (v) { return v + ' зн.'; });
  bindRange('cVol', 'volume', function (v) { return Math.round(v * 100) + '%'; }, function () { wind.update(); });
  bindRange('cSpeed', 'speed', function (v) { return v.toFixed(1) + '×'; });
  bindSwitch('cNumbers', 'numbers');
  bindSwitch('cRhymes', 'rhymes', paintRhymes);
  bindSwitch('cParallel', 'parallel');
  bindSwitch('cFocus', 'focus');
  bindSwitch('cRuler', 'ruler');
  bindSwitch('cWind', 'wind', function (on) { if (on) wind.start(); else wind.update(); syncSound(); });

  var faceSel = document.getElementById('cFace');
  if (faceSel) {
    faceSel.value = prefs.face;
    faceSel.addEventListener('change', function () { prefs.face = faceSel.value; savePrefs(); applyPrefs(); });
  }
  var themeSeg = document.getElementById('cTheme');
  if (themeSeg) {
    themeSeg.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-theme]');
      if (b) setTheme(b.getAttribute('data-theme'));
    });
  }

  function syncRail() {
    if (themeSeg) {
      Array.prototype.forEach.call(themeSeg.querySelectorAll('button'), function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-theme') === prefs.theme ? 'true' : 'false');
      });
    }
    var w = document.getElementById('cWind'); if (w) w.checked = !!prefs.wind;
    var pairs = [['cSize', 'size'], ['cLead', 'leading'], ['cMeasure', 'measure'], ['cVol', 'volume'], ['cSpeed', 'speed']];
    pairs.forEach(function (p) {
      var el = document.getElementById(p[0]);
      if (el && document.activeElement !== el) el.value = prefs[p[1]];
    });
    var out;
    if ((out = document.getElementById('cSizeOut'))) out.textContent = prefs.size + ' px';
    if ((out = document.getElementById('cLeadOut'))) out.textContent = Number(prefs.leading).toFixed(2);
    if ((out = document.getElementById('cMeasureOut'))) out.textContent = prefs.measure + ' зн.';
    if ((out = document.getElementById('cVolOut'))) out.textContent = Math.round(prefs.volume * 100) + '%';
    if ((out = document.getElementById('cSpeedOut'))) out.textContent = Number(prefs.speed).toFixed(1) + '×';
    if (faceSel) faceSel.value = prefs.face;
    [['cNumbers', 'numbers'], ['cRhymes', 'rhymes'], ['cParallel', 'parallel'], ['cFocus', 'focus'], ['cRuler', 'ruler']].forEach(function (p) {
      var el = document.getElementById(p[0]); if (el) el.checked = !!prefs[p[1]];
    });
  }
  syncRail();

  var resetBtn = document.getElementById('resetBtn');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    prefs = Object.assign({}, defaults);
    savePrefs(); applyPrefs(); syncRail(); syncSound(); themeLabel(); wind.update(); paintRhymes();
    toast('Настройки чтения возвращены к исходным');
  });

  /* ---------------- стихи: рифмы, построчные примечания ---------------- */
  function paintRhymes() {
    Array.prototype.forEach.call(document.querySelectorAll('.poem .ln'), function (ln) {
      var r = ln.querySelector('.r');
      var letter = ln.getAttribute('data-rhyme');
      if (r && letter) { r.textContent = letter; r.style.color = 'var(--r' + letter + ')'; }
      if (letter) ln.style.setProperty('--rhyme-color', 'var(--r' + letter + ')');
    });
  }
  paintRhymes();

  var activeLine = null;
  function setActive(ln) {
    if (activeLine && activeLine !== ln) activeLine.classList.remove('active');
    activeLine = ln;
    if (ln) ln.classList.add('active');
  }
  Array.prototype.forEach.call(document.querySelectorAll('.poem .ln[data-note], .poem .ln .ln-note'), function (node) {
    var ln = node.classList.contains('ln') ? node : node.closest('.ln');
    if (!ln || ln.dataset.bound) return;
    ln.dataset.bound = '1';
    ln.classList.add('clickable');
    ln.setAttribute('tabindex', '0');
    ln.setAttribute('role', 'button');
    ln.setAttribute('aria-expanded', 'false');
    var toggle = function () {
      var open = ln.classList.toggle('open');
      ln.setAttribute('aria-expanded', open ? 'true' : 'false');
      setActive(ln);
    };
    ln.addEventListener('click', toggle);
    ln.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
    ln.addEventListener('mouseenter', function () { if (prefs.focus) setActive(ln); });
  });

  /* построчная связь перевода и оригинала */
  var parallelBlock = document.querySelector('.parallel');
  if (parallelBlock) {
    var ruLines = parallelBlock.querySelectorAll('.ru .poem .ln');
    var enLines = parallelBlock.querySelectorAll('.en .poem .ln');
    var pairLine = function (i, on) {
      [ruLines[i], enLines[i]].forEach(function (el) { if (el) el.classList.toggle('linked', on); });
    };
    [[ruLines], [enLines]].forEach(function (group) {
      Array.prototype.forEach.call(group[0], function (el, i) {
        el.addEventListener('mouseenter', function () { pairLine(i, true); });
        el.addEventListener('mouseleave', function () { pairLine(i, false); });
        el.addEventListener('focus', function () { pairLine(i, true); });
        el.addEventListener('blur', function () { pairLine(i, false); });
      });
    });
  }

  /* сосредоточение на абзаце */
  Array.prototype.forEach.call(document.querySelectorAll('.prose'), function (block) {
    block.classList.add('focusable');
    Array.prototype.forEach.call(block.children, function (node) {
      if (node.tagName !== 'P') return;
      node.addEventListener('mouseenter', function () {
        if (!prefs.focus) return;
        Array.prototype.forEach.call(block.querySelectorAll('p.active'), function (x) { x.classList.remove('active'); });
        node.classList.add('active');
      });
    });
  });

  /* линейка чтения */
  var ruler = document.createElement('div');
  ruler.className = 'ruler';
  document.body.appendChild(ruler);
  var rulerY = window.innerHeight / 2;
  function placeRuler() { ruler.style.top = (rulerY - 20) + 'px'; }
  placeRuler();
  window.addEventListener('pointermove', function (e) {
    if (!prefs.ruler || e.pointerType === 'touch') return;
    rulerY = e.clientY; placeRuler();
  }, { passive: true });

  /* ---------------- автопрокрутка ---------------- */
  var autoOn = false, autoRAF = 0, autoAcc = 0;
  function autoStep() {
    if (!autoOn) return;
    autoAcc += prefs.speed * 0.7;
    if (autoAcc >= 1) {
      var step = Math.floor(autoAcc);
      autoAcc -= step;
      /* плавная прокрутка документа не должна съедать шаги автопрокрутки */
      try { window.scrollTo({ top: window.scrollY + step, behavior: 'instant' }); }
      catch (e) { window.scrollBy(0, step); }
    }
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) { setAuto(false); return; }
    autoRAF = window.requestAnimationFrame(autoStep);
  }
  function setAuto(on) {
    autoOn = on;
    var el = document.getElementById('cAuto');
    if (el) el.checked = on;
    window.cancelAnimationFrame(autoRAF);
    if (on) { autoAcc = 0; autoRAF = window.requestAnimationFrame(autoStep); }
  }
  var autoEl = document.getElementById('cAuto');
  if (autoEl) autoEl.addEventListener('change', function () { setAuto(autoEl.checked); });
  ['wheel', 'touchstart', 'mousedown'].forEach(function (evt) {
    window.addEventListener(evt, function (e) {
      if (autoOn && !(e.target && e.target.closest && e.target.closest('.rail'))) setAuto(false);
    }, { passive: true });
  });

  /* ---------------- прогресс чтения ---------------- */
  var bar = document.querySelector('.progress-bar');
  var readMap = read(READ, {});
  var maxPct = 0, ticking = false;

  function docProgress() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    return h > 40 ? Math.max(0, Math.min(1, window.scrollY / h)) : (window.scrollY > 10 ? 1 : 0);
  }
  function onScroll() {
    var p = docProgress();
    if (bar) bar.style.width = (p * 100).toFixed(2) + '%';
    if (p > maxPct) { maxPct = p; }
    spyTOC();
    parallax();
  }
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () { onScroll(); ticking = false; });
  }, { passive: true });
  window.addEventListener('beforeunload', function () {
    readMap[pageId] = Math.round(maxPct * 100);
    write(READ, readMap);
  });
  window.setInterval(function () { readMap[pageId] = Math.round(maxPct * 100); write(READ, readMap); }, 6000);

  Array.prototype.forEach.call(document.querySelectorAll('[data-progress]'), function (el) {
    var id = el.getAttribute('data-progress');
    var pct = readMap[id] || 0;
    var fill = el.querySelector('.bar i');
    var lbl = el.querySelector('.pct');
    if (fill) window.setTimeout(function () { fill.style.width = pct + '%'; }, 500);
    if (lbl) lbl.textContent = pct > 4 ? pct + '% прочитано' : 'не начато';
  });

  /* ---------------- закладки ---------------- */
  function renderMarks() {
    var list = document.getElementById('markList');
    if (!list) return;
    var marks = read(MARKS, []);
    if (!marks.length) {
      list.innerHTML = '<li><p class="empty-note">Закладок пока нет. Нажмите «Заложить место» — вернётесь к этой строке с любой страницы.</p></li>';
      return;
    }
    list.innerHTML = marks.map(function (m, i) {
      return '<li><a href="' + m.page + '?to=' + m.pct + '"><b>' + m.title + '</b><em>' + m.pct + '% · ' + m.date + '</em></a>' +
        '<button type="button" data-del="' + i + '" title="Удалить закладку" aria-label="Удалить закладку">×</button></li>';
    }).join('');
    Array.prototype.forEach.call(list.querySelectorAll('[data-del]'), function (b) {
      b.addEventListener('click', function () {
        var arr = read(MARKS, []);
        var idx = parseInt(b.getAttribute('data-del'), 10);
        var removed = arr.splice(idx, 1)[0];
        write(MARKS, arr); renderMarks();
        toast('Закладка удалена', 'Вернуть', function () {
          var back = read(MARKS, []); back.splice(idx, 0, removed); write(MARKS, back); renderMarks();
        }, 6000);
      });
    });
  }
  renderMarks();

  var markBtn = document.getElementById('markBtn');
  if (markBtn) markBtn.addEventListener('click', function () {
    var marks = read(MARKS, []);
    var pct = Math.round(docProgress() * 100);
    var head = nearestHeading();
    marks.unshift({
      page: pageMeta.href, title: pageMeta.nav + (head ? ' · ' + head : ''),
      pct: pct, date: new Date().toLocaleDateString('ru-RU', { day: '2-digit', month: 'short' })
    });
    write(MARKS, marks.slice(0, 12));
    renderMarks();
    toast('Закладка поставлена: ' + pct + '% страницы');
  });

  function nearestHeading() {
    var hs = document.querySelectorAll('main .col h2, main .col h3');
    var found = '';
    Array.prototype.forEach.call(hs, function (h) {
      if (h.getBoundingClientRect().top < 140) found = h.textContent.trim().slice(0, 34);
    });
    return found;
  }

  /* возврат по закладке / предложение продолжить */
  var params = new URLSearchParams(location.search);
  if (params.has('to')) {
    var target = Math.max(0, Math.min(100, parseFloat(params.get('to')) || 0));
    window.setTimeout(function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: h * target / 100, behavior: reduced ? 'auto' : 'smooth' });
    }, 420);
  } else {
    var prev = readMap[pageId] || 0;
    if (prev > 12 && prev < 96 && window.scrollY < 40) {
      window.setTimeout(function () {
        toast('Вы останавливались на ' + prev + '% этой страницы', 'Продолжить', function () {
          var h = document.documentElement.scrollHeight - window.innerHeight;
          window.scrollTo({ top: h * prev / 100, behavior: reduced ? 'auto' : 'smooth' });
        }, 7000);
      }, 1400);
    }
  }

  /* ---------------- копирование, выгрузка, печать ---------------- */
  function currentText() {
    var out = ['ПЕРСИ БИШ ШЕЛЛИ. ОЗИМАНДИЯ', pageMeta.title, ''];
    var blocks = document.querySelectorAll('.poem');
    Array.prototype.forEach.call(blocks, function (p) {
      if (p.closest('[hidden]') || p.offsetParent === null) return;
      var head = p.closest('.poem-wrap, article, section');
      var t = head && head.querySelector('.poem-title, h3, h4');
      if (t) out.push('— ' + t.textContent.trim() + ' —');
      Array.prototype.forEach.call(p.querySelectorAll('.ln .t'), function (l) { out.push(l.textContent.trim()); });
      out.push('');
    });
    if (out.length < 5) {
      var main = document.querySelector('main');
      out = [pageMeta.title.toUpperCase(), ''];
      Array.prototype.forEach.call(main.querySelectorAll('h2, h3, p'), function (n) {
        if (n.offsetParent === null) return;
        out.push(n.textContent.trim()); out.push('');
      });
    }
    out.push('Издание «Озимандия» · текст в общественном достоянии');
    return out.join('\n');
  }

  var copyBtn = document.getElementById('copyBtn');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    var text = currentText();
    var done = function () { toast('Текст скопирован в буфер обмена'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast('Не удалось скопировать — выделите текст вручную'); }
      ta.remove();
    }
  });

  var txtBtn = document.getElementById('txtBtn');
  if (txtBtn) txtBtn.addEventListener('click', function () {
    var blob = new Blob([currentText()], { type: 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ozimandiya-' + pageId + '.txt';
    document.body.appendChild(a); a.click();
    window.setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
    toast('Файл сохранён: ozimandiya-' + pageId + '.txt');
  });

  var printBtn = document.getElementById('printBtn');
  if (printBtn) printBtn.addEventListener('click', function () { window.print(); });

  /* ---------------- оглавление страницы ---------------- */
  var tocList = document.getElementById('tocList');
  var tocLinks = [];
  if (tocList) {
    Array.prototype.forEach.call(document.querySelectorAll('main section[id]'), function (sec) {
      var h = sec.querySelector('h2');
      if (!h) return;
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#' + sec.id;
      a.textContent = h.textContent.replace(/^\s*\d+\.\s*/, '');
      li.appendChild(a); tocList.appendChild(li);
      tocLinks.push({ a: a, h: sec });
    });
  }
  function spyTOC() {
    if (!tocLinks.length) return;
    var current = null;
    tocLinks.forEach(function (item) {
      if (item.h.getBoundingClientRect().top < 160) current = item;
    });
    tocLinks.forEach(function (item) { item.a.classList.toggle('active', item === current); });
  }

  /* ---------------- появление блоков и параллакс ---------------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    Array.prototype.forEach.call(revealEls, function (el) { io.observe(el); });
  } else {
    Array.prototype.forEach.call(revealEls, function (el) { el.classList.add('in'); });
  }

  var parallaxEls = document.querySelectorAll('[data-parallax]');
  function parallax() {
    if (reduced) return;
    Array.prototype.forEach.call(parallaxEls, function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
      var speed = parseFloat(el.getAttribute('data-parallax')) || 0.12;
      var offset = (r.top + r.height / 2 - window.innerHeight / 2) * -speed;
      el.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)';
    });
  }
  parallax();

  /* ---------------- подсказки к словам ---------------- */
  var tip = document.createElement('div');
  tip.className = 'tip';
  document.body.appendChild(tip);
  var tipTimer = 0;
  function showTip(el) {
    var text = el.getAttribute('data-tip');
    if (!text) return;
    tip.innerHTML = text;
    tip.style.left = '0px'; tip.style.top = '0px';
    tip.classList.add('show');
    var r = el.getBoundingClientRect();
    var w = tip.offsetWidth, h = tip.offsetHeight;
    var left = Math.min(Math.max(10, r.left + r.width / 2 - w / 2), window.innerWidth - w - 10);
    var top = r.top + window.scrollY - h - 10;
    if (r.top - h - 10 < 70) top = r.bottom + window.scrollY + 10;
    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
  }
  function hideTip() { tip.classList.remove('show'); }
  Array.prototype.forEach.call(document.querySelectorAll('[data-tip]'), function (el) {
    el.addEventListener('mouseenter', function () { tipTimer = window.setTimeout(function () { showTip(el); }, 120); });
    el.addEventListener('mouseleave', function () { window.clearTimeout(tipTimer); hideTip(); });
    el.addEventListener('click', function (e) { e.preventDefault(); showTip(el); window.setTimeout(hideTip, 5200); });
    el.addEventListener('focus', function () { showTip(el); });
    el.addEventListener('blur', hideTip);
  });
  window.addEventListener('scroll', hideTip, { passive: true });

  /* ---------------- вкладки ---------------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-tabs]'), function (group) {
    var buttons = group.querySelectorAll('button[data-tab]');
    Array.prototype.forEach.call(buttons, function (b) {
      b.addEventListener('click', function () {
        var name = b.getAttribute('data-tab');
        Array.prototype.forEach.call(buttons, function (x) {
          x.setAttribute('aria-selected', x === b ? 'true' : 'false');
        });
        Array.prototype.forEach.call(document.querySelectorAll('[data-panel]'), function (p) {
          if (p.getAttribute('data-tabs-group') !== group.getAttribute('data-tabs')) return;
          p.hidden = p.getAttribute('data-panel') !== name;
        });
      });
    });
  });

  /* ---------------- стенд сравнения переводов ---------------- */
  var compare = document.getElementById('compare');
  if (compare) {
    var selA = document.getElementById('cmpA');
    var selB = document.getElementById('cmpB');
    var colA = document.getElementById('colA');
    var colB = document.getElementById('colB');
    var sources = document.querySelectorAll('.text-src');

    function fill(sel, col) {
      if (!sel || !col) return;
      var src = document.getElementById(sel.value);
      if (!src) return;
      col.innerHTML = '';
      var head = document.createElement('div');
      head.className = 'poem-head';
      head.innerHTML = '<h3 class="poem-title">' + src.getAttribute('data-title') + '</h3>' +
        '<span class="who">' + src.getAttribute('data-meta') + '</span>';
      col.appendChild(head);
      var poem = src.querySelector('.poem').cloneNode(true);
      Array.prototype.forEach.call(poem.querySelectorAll('.ln-note'), function (n) { n.remove(); });
      Array.prototype.forEach.call(poem.querySelectorAll('.ln'), function (l) {
        l.removeAttribute('tabindex'); l.removeAttribute('role'); l.style.cursor = 'default';
      });
      col.appendChild(poem);
      var stat = src.getAttribute('data-stats');
      if (stat) {
        var p = document.createElement('p');
        p.className = 'small';
        p.style.marginTop = '14px';
        p.textContent = stat;
        col.appendChild(p);
      }
      paintRhymes();
      if (prefs.focus) { /* сохраняем спокойный режим и в сравнении */ }
    }
    if (selA && selB && sources.length) {
      selA.addEventListener('change', function () { fill(selA, colA); });
      selB.addEventListener('change', function () { fill(selB, colB); });
      fill(selA, colA); fill(selB, colB);
    }
    var swap = document.getElementById('cmpSwap');
    if (swap) swap.addEventListener('click', function () {
      var a = selA.value; selA.value = selB.value; selB.value = a;
      fill(selA, colA); fill(selB, colB);
      toast('Колонки поменялись местами', null, null, 1800);
    });
  }

  /* ---------------- схема рифм ---------------- */
  Array.prototype.forEach.call(document.querySelectorAll('.scheme .cell'), function (cell) {
    var letter = cell.getAttribute('data-rhyme');
    if (letter) { cell.style.color = 'var(--r' + letter + ')'; }
    function light(on) {
      Array.prototype.forEach.call(document.querySelectorAll('.poem .ln[data-rhyme="' + letter + '"]'), function (ln) {
        ln.style.background = on ? 'color-mix(in srgb, var(--r' + letter + ') 18%, transparent)' : '';
      });
      Array.prototype.forEach.call(document.querySelectorAll('.scheme .cell[data-rhyme="' + letter + '"]'), function (c) {
        c.classList.toggle('hot', on);
      });
    }
    cell.addEventListener('mouseenter', function () { light(true); });
    cell.addEventListener('mouseleave', function () { light(false); });
    cell.addEventListener('click', function () {
      var target = document.querySelector('.poem .ln[data-rhyme="' + letter + '"]');
      if (target) target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      light(true); window.setTimeout(function () { light(false); }, 1600);
    });
  });

  /* ---------------- поиск по словарю ---------------- */
  var glSearch = document.getElementById('glSearch');
  if (glSearch) {
    var rows = document.querySelectorAll('.gl-row');
    var counter = document.getElementById('glCount');
    glSearch.addEventListener('input', function () {
      var q = glSearch.value.trim().toLowerCase();
      var shown = 0;
      Array.prototype.forEach.call(rows, function (r) {
        var hit = !q || r.textContent.toLowerCase().indexOf(q) >= 0;
        r.style.display = hit ? '' : 'none';
        if (hit) shown++;
      });
      if (counter) counter.textContent = q ? (shown ? 'Найдено записей: ' + shown : 'Ничего не нашлось — попробуйте «сонет» или «Рамсес»') : 'Всего записей: ' + rows.length;
    });
    if (counter) counter.textContent = 'Всего записей: ' + rows.length;
  }

  /* ---------------- викторина ---------------- */
  var quizHost = document.getElementById('quiz');
  if (quizHost) {
    var QUESTIONS = [
      {
        q: 'Кто произносит слова «Я — Озимандия, я — мощный царь царей» внутри сонета?',
        a: ['Сам Шелли от своего лица', 'Надпись на пьедестале, которую пересказывает путник', 'Ваятель, высекавший статую', 'Рассказчик, встретивший царя'],
        right: 1,
        why: 'Это цитата внутри цитаты: поэт передаёт рассказ путника, а путник — надпись на пьедестале. Между читателем и царём три голоса, и это расстояние — часть смысла.'
      },
      {
        q: 'Какова схема рифмовки оригинала?',
        a: ['ABBA ABBA CDE CDE', 'ABAB CDCD EFEF GG', 'ABAB ACDC EDE FEF', 'Свободный стих без рифм'],
        right: 2,
        why: 'ABABACDCEDEFEF: рифмы цепляются друг за друга и не дают сонету собраться в привычные катрены — форма «осыпается» вместе со статуей.'
      },
      {
        q: 'Кто такой Озимандия?',
        a: ['Вымышленный тиран', 'Рамсес II, чьё тронное имя греки передали как Осимандиас', 'Ассирийский царь Навуходоносор', 'Римский наместник Египта'],
        right: 1,
        why: 'Ὀσυμανδύας — греческая передача части тронного имени Усермаатра, то есть Рамсеса II, правившего около 66 лет в XIII веке до н. э.'
      },
      {
        q: 'Где и когда сонет появился впервые?',
        a: ['В журнале The Examiner, 11 января 1818 года, под псевдонимом Glirastes', 'В книге «Королева Маб», 1813', 'В посмертном издании 1824 года', 'В письме к Байрону, 1820'],
        right: 0,
        why: 'Сонет напечатан в радикальном еженедельнике Ли Ханта 11 января 1818 года и подписан «Glirastes» — «Соня».'
      },
      {
        q: 'Что означает «the hand that mocked them» — «рука, что их высмеяла»?',
        a: ['Руку царя, писавшего указ', 'Руку ваятеля: она и скопировала страсти, и посмеялась над ними', 'Руку времени, разрушившую статую', 'Руку песка, засыпавшего лицо'],
        right: 1,
        why: 'В английском mocked двойное дно: «подражать, копировать» и «насмехаться». Искусство переживает властителя — и выносит ему приговор.'
      },
      {
        q: 'Чем сонет Хорэса Смита отличается от шеллиевского?',
        a: ['Он написан прозой', 'Он прямо переносит мысль на будущие руины Лондона', 'Он вдвое длиннее', 'Он написан по-французски'],
        right: 1,
        why: 'Смит заканчивает прямым предупреждением: некий охотник будет так же гадать среди развалин Лондона. Шелли не называет никого — и потому его пустыня касается всех.'
      }
    ];
    var qi = 0, score = 0, answered = false;
    var dots = quizHost.querySelector('.quiz-dots');

    function renderDots() {
      if (!dots) return;
      dots.innerHTML = QUESTIONS.map(function (_, i) {
        var cls = i === qi ? 'now' : '';
        return '<i class="' + cls + '" data-i="' + i + '"></i>';
      }).join('');
    }
    function paintDot(i, ok) {
      if (!dots) return;
      var d = dots.querySelector('[data-i="' + i + '"]');
      if (d) { d.classList.remove('now'); d.classList.add(ok ? 'done' : 'miss'); }
    }
    function renderQ() {
      answered = false;
      var q = QUESTIONS[qi];
      quizHost.querySelector('.q-num').textContent = 'Вопрос ' + (qi + 1) + ' из ' + QUESTIONS.length;
      quizHost.querySelector('h4').textContent = q.q;
      var answers = quizHost.querySelector('.answers');
      answers.innerHTML = q.a.map(function (text, i) {
        return '<button type="button" data-i="' + i + '"><span class="mark">' + (i + 1) + '</span><span>' + text + '</span></button>';
      }).join('');
      var verdict = quizHost.querySelector('.verdict');
      verdict.hidden = true; verdict.textContent = '';
      quizHost.querySelector('.quiz-next').textContent = qi === QUESTIONS.length - 1 ? 'Показать итог' : 'Следующий вопрос';
      quizHost.querySelector('.quiz-next').disabled = true;
      renderDots();
      Array.prototype.forEach.call(answers.querySelectorAll('button'), function (b) {
        b.addEventListener('click', function () {
          if (answered) return;
          answered = true;
          var i = parseInt(b.getAttribute('data-i'), 10);
          var ok = i === q.right;
          if (ok) score++;
          paintDot(qi, ok);
          Array.prototype.forEach.call(answers.querySelectorAll('button'), function (x, xi) {
            x.disabled = true;
            if (xi === q.right) x.classList.add('right');
            else if (xi === i) x.classList.add('wrong');
          });
          verdict.hidden = false;
          verdict.innerHTML = '<b>' + (ok ? 'Верно. ' : 'Не совсем. ') + '</b>' + q.why;
          verdict.style.borderLeftColor = ok ? 'var(--verd)' : 'var(--red)';
          quizHost.querySelector('.quiz-next').disabled = false;
        });
      });
    }
    var nextBtn = quizHost.querySelector('.quiz-next');
    nextBtn.addEventListener('click', function () {
      if (qi >= QUESTIONS.length) { qi = 0; score = 0; renderQ(); return; }
      if (qi < QUESTIONS.length - 1) { qi++; renderQ(); return; }
      var verdict = quizHost.querySelector('.verdict');
      quizHost.querySelector('.q-num').textContent = 'Итог';
      quizHost.querySelector('h4').textContent = score + ' из ' + QUESTIONS.length + ' — ' +
        (score === QUESTIONS.length ? 'вы читали внимательно' : score >= 4 ? 'хороший слух на детали' : 'сонет ждёт второго прочтения');
      quizHost.querySelector('.answers').innerHTML = '';
      verdict.hidden = false;
      verdict.style.borderLeftColor = 'var(--accent)';
      verdict.innerHTML = score === QUESTIONS.length
        ? '«Кругом нет ничего…» — но вы удержали всё. Вернитесь к <a href="razbor.html">построчному разбору</a>: там начинается самое интересное.'
        : 'Перечитайте <a href="index.html">сонет</a> и <a href="razbor.html">разбор</a> — и попробуйте снова: вопросы те же, но глаз уже другой.';
      nextBtn.textContent = 'Пройти заново';
      nextBtn.disabled = false;
      qi = QUESTIONS.length;
      nextBtn.onclick = function () { qi = 0; score = 0; nextBtn.onclick = null; renderQ(); };
    });
    var restart = quizHost.querySelector('.quiz-restart');
    if (restart) restart.addEventListener('click', function () { qi = 0; score = 0; nextBtn.onclick = null; renderQ(); });
    renderQ();
  }

  /* ---------------- клавиатура ---------------- */
  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'select' || tag === 'textarea' || e.metaKey || e.ctrlKey || e.altKey) return;
    var idx = PAGES.findIndex(function (p) { return p.id === pageId; });
    if (e.key === 'ArrowRight' && idx < PAGES.length - 1) { location.href = PAGES[idx + 1].href; }
    else if (e.key === 'ArrowLeft' && idx > 0) { location.href = PAGES[idx - 1].href; }
    else if (e.key === 't' || e.key === 'T' || e.key === 'е' || e.key === 'Е') { cycleTheme(); }
    else if (e.key === 'f' || e.key === 'F' || e.key === 'а' || e.key === 'А') {
      prefs.focus = !prefs.focus; savePrefs(); applyPrefs(); syncRail();
      toast(prefs.focus ? 'Режим сосредоточения включён' : 'Режим сосредоточения выключен', null, null, 1800);
    }
    else if (e.key === '+' || e.key === '=') { prefs.size = Math.min(27, prefs.size + 1); savePrefs(); applyPrefs(); syncRail(); }
    else if (e.key === '-' || e.key === '_') { prefs.size = Math.max(15, prefs.size - 1); savePrefs(); applyPrefs(); syncRail(); }
  });

  /* ---------------- пыль в воздухе ---------------- */
  var dust = {
    ready: false, canvas: null, ctx: null, parts: [], w: 0, h: 0, dpr: 1, raf: 0, color: '200,150,80',
    init: function () {
      if (reduced) return;
      var c = document.createElement('canvas');
      c.id = 'dust'; c.setAttribute('aria-hidden', 'true');
      document.body.insertBefore(c, document.body.firstChild);
      this.canvas = c; this.ctx = c.getContext('2d');
      if (!this.ctx) return;
      this.ready = true;
      this.recolor();
      this.resize();
      this.loop();
      var self = this;
      var t = 0;
      window.addEventListener('resize', function () {
        window.clearTimeout(t);
        t = window.setTimeout(function () { self.resize(); }, 180);
      });
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) { window.cancelAnimationFrame(self.raf); self.raf = 0; }
        else if (!self.raf) self.loop();
      });
    },
    recolor: function () {
      var dark = prefs.theme === 'night' || prefs.theme === 'lapis';
      this.color = dark ? '235,200,140' : '150,105,45';
      this.base = dark ? 0.5 : 0.34;
    },
    resize: function () {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = window.innerWidth; this.h = window.innerHeight;
      this.canvas.width = Math.floor(this.w * this.dpr);
      this.canvas.height = Math.floor(this.h * this.dpr);
      this.canvas.style.width = this.w + 'px';
      this.canvas.style.height = this.h + 'px';
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      var count = Math.round(Math.min(90, Math.max(28, this.w / 18)));
      this.parts = [];
      for (var i = 0; i < count; i++) this.parts.push(this.spawn(true));
    },
    spawn: function (anywhere) {
      return {
        x: anywhere ? Math.random() * this.w : -12,
        y: Math.random() * this.h,
        r: Math.random() * 1.7 + 0.35,
        vx: Math.random() * 0.32 + 0.06,
        vy: (Math.random() - 0.5) * 0.14,
        a: Math.random() * 0.5 + 0.15,
        ph: Math.random() * Math.PI * 2
      };
    },
    loop: function () {
      var self = this;
      function frame() {
        if (!self.ready) return;
        var ctx = self.ctx;
        ctx.clearRect(0, 0, self.w, self.h);
        for (var i = 0; i < self.parts.length; i++) {
          var p = self.parts[i];
          p.ph += 0.008;
          p.x += p.vx; p.y += p.vy + Math.sin(p.ph) * 0.16;
          if (p.x > self.w + 12 || p.y < -12 || p.y > self.h + 12) self.parts[i] = self.spawn(false);
          ctx.beginPath();
          ctx.fillStyle = 'rgba(' + self.color + ',' + (p.a * self.base).toFixed(3) + ')';
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        self.raf = window.requestAnimationFrame(frame);
      }
      this.raf = window.requestAnimationFrame(frame);
    }
  };
  dust.init();

  /* ---------------- служебное ---------------- */
  onScroll();
  window.setTimeout(onScroll, 400);
  window.addEventListener('load', function () { onScroll(); parallax(); });
})();
