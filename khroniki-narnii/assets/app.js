/* Хроники Нарнии — настройки чтения и интерактив (чистый JS) */
(function () {
  'use strict';

  var KEY = 'narnia-reader-settings';
  var THEMES = ['light', 'sepia', 'dark'];
  var THEME_LABELS = { light: 'Светлая', sepia: 'Сепия', dark: 'Тёмная' };
  var WIDTHS = ['narrow', 'normal', 'wide'];
  var WIDTH_VALUES = { narrow: '34rem', normal: '42rem', wide: '52rem' };
  var WIDTH_LABELS = { narrow: 'Узкая', normal: 'Средняя', wide: 'Широкая' };
  var FONT_LABELS = { serif: 'с засечками', sans: 'без засечек' };
  var MIN_SIZE = 15;
  var MAX_SIZE = 28;

  var defaults = { theme: 'light', font: 'serif', size: 19, width: 'normal' };
  var root = document.documentElement;
  var settings = loadSettings();

  function loadSettings() {
    try {
      return Object.assign({}, defaults, JSON.parse(localStorage.getItem(KEY) || '{}'));
    } catch (e) {
      return Object.assign({}, defaults);
    }
  }

  function saveSettings() {
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (e) {}
  }

  function setText(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function cycle(list, current) {
    return list[(list.indexOf(current) + 1) % list.length];
  }

  function applySettings() {
    THEMES.forEach(function (t) { root.classList.remove('theme-' + t); });
    root.classList.add('theme-' + settings.theme);
    root.classList.toggle('font-sans', settings.font === 'sans');
    root.style.setProperty('--fs', settings.size + 'px');
    root.style.setProperty('--measure', WIDTH_VALUES[settings.width]);

    setText('size-label', settings.size + ' px');
    setText('btn-theme', 'Тема: ' + THEME_LABELS[settings.theme]);
    setText('btn-font', 'Шрифт: ' + FONT_LABELS[settings.font]);
    setText('btn-width', 'Ширина: ' + WIDTH_LABELS[settings.width]);
    saveSettings();
  }

  function buildUI() {
    var tools = document.createElement('div');
    tools.id = 'reader-tools';
    tools.innerHTML =
      '<div id="tools-panel" class="tools-panel" hidden>' +
        '<div class="tools-label">Настройки чтения</div>' +
        '<div class="tools-row">' +
          '<button type="button" id="btn-smaller" aria-label="Уменьшить шрифт">A−</button>' +
          '<span id="size-label"></span>' +
          '<button type="button" id="btn-bigger" aria-label="Увеличить шрифт">A+</button>' +
        '</div>' +
        '<button type="button" id="btn-theme"></button>' +
        '<button type="button" id="btn-font"></button>' +
        '<button type="button" id="btn-width"></button>' +
      '</div>' +
      '<button type="button" id="tools-toggle" class="tool-main" aria-expanded="false" aria-label="Настройки чтения">Aa</button>';
    document.body.appendChild(tools);

    var progress = document.createElement('div');
    progress.id = 'progress';
    document.body.appendChild(progress);

    var toTop = document.createElement('button');
    toTop.id = 'to-top';
    toTop.type = 'button';
    toTop.setAttribute('aria-label', 'Наверх');
    toTop.textContent = '↑';
    document.body.appendChild(toTop);
  }

  function on(id, evt, fn) {
    var el = document.getElementById(id);
    if (el) el.addEventListener(evt, fn);
  }

  function bindUI() {
    var panel = document.getElementById('tools-panel');
    var toggle = document.getElementById('tools-toggle');

    toggle.addEventListener('click', function () {
      panel.hidden = !panel.hidden;
      toggle.setAttribute('aria-expanded', String(!panel.hidden));
    });

    on('btn-smaller', 'click', function () {
      settings.size = Math.max(MIN_SIZE, settings.size - 1);
      applySettings();
    });
    on('btn-bigger', 'click', function () {
      settings.size = Math.min(MAX_SIZE, settings.size + 1);
      applySettings();
    });
    on('btn-theme', 'click', function () {
      settings.theme = cycle(THEMES, settings.theme);
      applySettings();
    });
    on('btn-font', 'click', function () {
      settings.font = settings.font === 'serif' ? 'sans' : 'serif';
      applySettings();
    });
    on('btn-width', 'click', function () {
      settings.width = cycle(WIDTHS, settings.width);
      applySettings();
    });
    on('to-top', 'click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function initScroll() {
    var progress = document.getElementById('progress');
    var toTop = document.getElementById('to-top');

    function update() {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      var p = max > 0 ? (h.scrollTop / max) * 100 : 0;
      if (progress) progress.style.width = p + '%';
      if (toTop) toTop.classList.toggle('show', h.scrollTop > 600);
    }

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  function initMobileMenu() {
    var btn = document.getElementById('menu-btn');
    var menu = document.getElementById('mobile-menu');
    if (!btn || !menu) return;
    btn.addEventListener('click', function () {
      menu.hidden = !menu.hidden;
      btn.setAttribute('aria-expanded', String(!menu.hidden));
    });
  }

  function initSearch() {
    var input = document.getElementById('search');
    if (!input) return;
    var items = document.querySelectorAll('[data-search-item]');
    var count = document.getElementById('search-count');

    function filter() {
      var q = input.value.trim().toLowerCase();
      var shown = 0;
      items.forEach(function (item) {
        var match = !q || item.textContent.toLowerCase().indexOf(q) !== -1;
        item.hidden = !match;
        if (match) shown++;
      });
      if (count) count.textContent = 'Найдено: ' + shown;
    }

    input.addEventListener('input', filter);
    filter();
  }

  function initTOC() {
    var links = document.querySelectorAll('[data-toc] a[href^="#"]');
    if (!links.length || !('IntersectionObserver' in window)) return;

    var map = {};
    links.forEach(function (a) {
      map[a.getAttribute('href').slice(1)] = a;
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (l) { l.classList.remove('active'); });
        var link = map[entry.target.id];
        if (link) link.classList.add('active');
      });
    }, { rootMargin: '-20% 0px -70% 0px' });

    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  }

  function initReadTime() {
    var el = document.getElementById('read-time');
    var text = document.querySelector('.prose-reader');
    if (!el || !text) return;
    var words = text.innerText.trim().split(/\s+/).length;
    var minutes = Math.max(1, Math.round(words / 180));
    el.textContent = '≈ ' + minutes + ' мин чтения';
  }

  function initKeys() {
    document.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      var tag = (e.target && e.target.tagName) || '';
      if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
      var selector = null;
      if (e.key === 'ArrowRight') selector = 'a[rel="next"]';
      if (e.key === 'ArrowLeft') selector = 'a[rel="prev"]';
      if (!selector) return;
      var link = document.querySelector(selector);
      if (link) window.location.href = link.href;
    });
  }

  function init() {
    buildUI();
    bindUI();
    applySettings();
    initScroll();
    initMobileMenu();
    initSearch();
    initTOC();
    initReadTime();
    initKeys();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
