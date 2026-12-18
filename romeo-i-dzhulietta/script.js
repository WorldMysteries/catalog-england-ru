(function () {
  'use strict';

  // ============ NAV DATA ============
  var NAV = [
    { title: 'Об произведении', file: 'index.html' },
    { title: 'Действующие лица', file: 'characters.html' },
    { type: 'spacer', label: 'Содержание' },
    { title: 'Пролог', file: 'prologue.html' },
    { title: 'Акт I', file: 'act-1.html' },
    { title: 'Акт II', file: 'act-2.html' },
    { title: 'Акт III', file: 'act-3.html' },
    { title: 'Акт IV', file: 'act-4.html' },
    { title: 'Акт V', file: 'act-5.html' }
  ];

  var currentFile = location.pathname.split('/').pop() || 'index.html';

  function buildSidebar() {
    var html = '';
    html += '<div class="sidebar-header">';
    html += '<div class="book-title">Ромео и Джульетта</div>';
    html += '<div class="author">Уильям Шекспир</div>';
    html += '</div>';

    NAV.forEach(function (item) {
      if (item.type === 'spacer') {
        html += '<div class="nav-section-title">' + item.label + '</div>';
        return;
      }
      var active = item.file === currentFile ? ' class="nav-link active"' : ' class="nav-link"';
      html += '<a href="' + item.file + '"' + active + '>' + item.title + '</a>';
    });
    return html;
  }

  function buildTopbar() {
    var cur = NAV.find(function (i) { return i.file === currentFile; });
    var crumbTitle = cur ? cur.title : (currentFile === 'index.html' ? 'Об произведении' : '');
    var html = '';
    html += '<button class="burger" id="burger" aria-label="Меню">';
    html += '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg>';
    html += '</button>';
    html += '<div class="breadcrumb">';
    html += '<a href="index.html">Ромео и Джульетта</a><span>›</span>' + crumbTitle;
    html += '</div>';
    html += '<div class="controls">';
    html += '<button class="ctrl-btn fs-small" id="fs-small" title="Уменьшить шрифт">A-</button>';
    html += '<button class="ctrl-btn" id="fs-reset" title="Сброс">A</button>';
    html += '<button class="ctrl-btn fs-large" id="fs-large" title="Увеличить шрифт">A+</button>';
    html += '<button class="ctrl-btn" id="theme-toggle" title="Переключить тему">☾</button>';
    html += '</div>';
    return html;
  }

  function wrapChrome() {
    var body = document.body;
    // Grab the existing content (the page content nodes)
    var existing = body.innerHTML;

    var app = document.createElement('div');
    app.className = 'app';
    app.innerHTML =
      '<aside class="sidebar" id="sidebar">' + buildSidebar() + '</aside>' +
      '<div class="sidebar-overlay" id="overlay"></div>' +
      '<main class="main">' +
        '<div class="topbar">' + buildTopbar() + '</div>' +
        '<div class="reading-progress" id="reading-progress"></div>' +
        '<div class="content" id="content"></div>' +
      '</main>';

    body.innerHTML = '';
    body.appendChild(app);
    document.getElementById('content').innerHTML = existing;
  }

  // ============ THEME ============
  function getSavedTheme() { return localStorage.getItem('rj-theme') || 'light'; }
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    var btn = document.getElementById('theme-toggle');
    if (btn) btn.textContent = t === 'dark' ? '☀' : '☾';
  }
  function toggleTheme() {
    var cur = document.documentElement.getAttribute('data-theme') || 'light';
    var next = cur === 'dark' ? 'light' : 'dark';
    localStorage.setItem('rj-theme', next);
    applyTheme(next);
  }

  // ============ FONT SIZE ============
  function applyFs(px) {
    document.documentElement.style.setProperty('--fs-base', px + 'px');
  }
  function setFontSize(delta) {
    var cur = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fs-base'));
    var next = Math.min(24, Math.max(14, Math.round(cur + delta)));
    applyFs(next);
    localStorage.setItem('rj-fontsize', next);
  }
  function resetFontSize() {
    applyFs(18);
    localStorage.setItem('rj-fontsize', 18);
  }

  // ============ SIDEBAR ============
  function setupSidebar() {
    var burger = document.getElementById('burger');
    var sidebar = document.getElementById('sidebar');
    var overlay = document.getElementById('overlay');
    if (!burger || !sidebar) return;
    function close() { sidebar.classList.remove('open'); if (overlay) overlay.classList.remove('active'); }
    function open() { sidebar.classList.add('open'); if (overlay) overlay.classList.add('active'); }
    burger.addEventListener('click', function () {
      sidebar.classList.contains('open') ? close() : open();
    });
    if (overlay) overlay.addEventListener('click', close);
    sidebar.querySelectorAll('.nav-link').forEach(function (a) {
      a.addEventListener('click', function () { if (window.innerWidth < 900) close(); });
    });
  }

  // ============ READING PROGRESS ============
  function setupProgress() {
    var bar = document.getElementById('reading-progress');
    if (!bar) return;
    function update() {
      var st = window.scrollY;
      var doc = document.documentElement;
      var h = doc.scrollHeight - doc.clientHeight;
      bar.style.width = (h > 0 ? (st / h) * 100 : 0) + '%';
    }
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  // ============ INIT ============
  document.addEventListener('DOMContentLoaded', function () {
    // Apply saved preferences BEFORE wrapping so that CSS vars are present
    applyTheme(getSavedTheme());
    applyFs(parseFloat(localStorage.getItem('rj-fontsize')) || 18);

    wrapChrome();

    var tBtn = document.getElementById('theme-toggle');
    if (tBtn) tBtn.addEventListener('click', toggleTheme);
    var sBtn = document.getElementById('fs-small');
    var rBtn = document.getElementById('fs-reset');
    var lBtn = document.getElementById('fs-large');
    if (sBtn) sBtn.addEventListener('click', function () { setFontSize(-1); });
    if (rBtn) rBtn.addEventListener('click', resetFontSize);
    if (lBtn) lBtn.addEventListener('click', function () { setFontSize(1); });

    setupSidebar();
    setupProgress();

    // Keyboard shortcut: T to toggle theme
    document.addEventListener('keydown', function (e) {
      if (e.target.matches('input, textarea')) return;
      if (e.key === 't' || e.key === 'Т' || e.key === 'т') toggleTheme();
    });
  });
})();
