/*
 * Общий скрипт для всех страниц «Пигмалиона».
 * - добавляет верхнюю панель навигации;
 * - переключает тему (светлая / сепия / тёмная);
 * - меняет размер шрифта;
 * - показывает прогресс чтения и запоминает место остановки;
 * - добавляет кнопки «назад / вперёд» по порядку глав.
 */
(function () {
  var PAGES = [
    { href: 'index.html', title: 'Главная', short: 'Главная' },
    { href: 'characters.html', title: 'Действующие лица', short: 'Персонажи' },
    { href: 'act1.html', title: 'Акт I. Ковент-Гарден', short: 'Акт I' },
    { href: 'act2.html', title: 'Акт II. Уимпол-стрит', short: 'Акт II' },
    { href: 'act3.html', title: 'Акт III. Приём у миссис Хиггинс', short: 'Акт III' },
    { href: 'act4.html', title: 'Акт IV. Ночь после приёма', short: 'Акт IV' },
    { href: 'act5.html', title: 'Акт V и Эпилог', short: 'Акт V' },
    { href: 'about.html', title: 'Об авторе и пьесе', short: 'Об авторе' }
  ];

  var THEMES = ['theme-light', 'theme-sepia', 'theme-dark'];
  var THEME_LABELS = { 'theme-light': 'Светлая', 'theme-sepia': 'Сепия', 'theme-dark': 'Тёмная' };
  var FS_MIN = 15, FS_MAX = 26, FS_DEFAULT = 19;

  var current = (location.pathname.split('/').pop() || 'index.html');
  if (current.indexOf('.html') === -1) current = 'index.html';
  var idx = -1;
  for (var i = 0; i < PAGES.length; i++) {
    if (PAGES[i].href === current) { idx = i; break; }
  }

  /* ---------- Тема и шрифт ---------- */
  function applyTheme(name) {
    THEMES.forEach(function (t) { document.body.classList.remove(t); });
    document.body.classList.add(name);
    try { localStorage.setItem('pyg-theme', name); } catch (e) {}
    var btn = document.getElementById('themeBtn');
    if (btn) btn.textContent = '◐ ' + THEME_LABELS[name];
  }

  function applyFs(size) {
    size = Math.max(FS_MIN, Math.min(FS_MAX, size));
    document.body.style.setProperty('--fs', size + 'px');
    try { localStorage.setItem('pyg-fs', String(size)); } catch (e) {}
    return size;
  }

  var savedTheme = null, savedFs = null;
  try {
    savedTheme = localStorage.getItem('pyg-theme');
    savedFs = parseInt(localStorage.getItem('pyg-fs'), 10);
  } catch (e) {}

  /* ---------- Верхняя панель ---------- */
  function buildHeader() {
    var links = PAGES.map(function (p, n) {
      return '<a href="' + p.href + '"' + (n === idx ? ' class="active"' : '') + '>' + p.short + '</a>';
    }).join('');

    var html =
      '<header class="topbar">' +
        '<div class="topbar-inner">' +
          '<a class="brand" href="index.html">Пигмалион</a>' +
          '<nav class="nav-links">' + links + '</nav>' +
          '<div class="spacer"></div>' +
          '<div class="tools">' +
            '<button id="fontDec" title="Уменьшить шрифт" aria-label="Уменьшить шрифт">A−</button>' +
            '<button id="fontInc" title="Увеличить шрифт" aria-label="Увеличить шрифт">A+</button>' +
            '<button id="themeBtn" title="Сменить тему">◐ Светлая</button>' +
          '</div>' +
          '<div class="progress" id="progress"></div>' +
        '</div>' +
      '</header>';
    document.body.insertAdjacentHTML('afterbegin', html);
  }

  /* ---------- Кнопки назад / вперёд ---------- */
  function buildPager() {
    var main = document.querySelector('.container');
    if (!main || idx === -1) return;
    var prev = PAGES[idx - 1];
    var next = PAGES[idx + 1];
    var html = '<nav class="pager">';
    if (prev) {
      html += '<a class="prev" href="' + prev.href + '"><span class="label">← Назад</span><span class="title">' + prev.title + '</span></a>';
    } else {
      html += '<span></span>';
    }
    if (next) {
      html += '<a class="next" href="' + next.href + '"><span class="label">Далее →</span><span class="title">' + next.title + '</span></a>';
    }
    html += '</nav>';
    main.insertAdjacentHTML('beforeend', html);
  }

  /* ---------- Прогресс и запоминание позиции ---------- */
  var posKey = 'pyg-pos:' + current;

  function updateProgress() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var p = max > 0 ? (window.scrollY / max) * 100 : 0;
    var bar = document.getElementById('progress');
    if (bar) bar.style.width = Math.min(100, Math.max(0, p)) + '%';
    try { if (window.scrollY > 200) localStorage.setItem(posKey, String(window.scrollY)); } catch (e) {}
  }

  function restorePosition() {
    try {
      var y = parseInt(localStorage.getItem(posKey), 10);
      if (y > 200) {
        setTimeout(function () { window.scrollTo({ top: y, behavior: 'auto' }); }, 50);
      }
    } catch (e) {}
  }

  /* ---------- Инициализация ---------- */
  buildHeader();
  buildPager();

  applyFs(savedFs && !isNaN(savedFs) ? savedFs : FS_DEFAULT);
  applyTheme(THEMES.indexOf(savedTheme) !== -1 ? savedTheme : 'theme-light');

  document.getElementById('fontInc').addEventListener('click', function () {
    applyFs(parseInt(getComputedStyle(document.body).fontSize, 10) + 1);
  });
  document.getElementById('fontDec').addEventListener('click', function () {
    applyFs(parseInt(getComputedStyle(document.body).fontSize, 10) - 1);
  });
  document.getElementById('themeBtn').addEventListener('click', function () {
    var cur = THEMES.filter(function (t) { return document.body.classList.contains(t); })[0];
    var next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
    applyTheme(next);
  });

  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);

  // Горячие клавиши: ← и → переключают главы (если не в поле ввода)
  document.addEventListener('keydown', function (e) {
    if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight' && PAGES[idx + 1]) location.href = PAGES[idx + 1].href;
    if (e.key === 'ArrowLeft' && PAGES[idx - 1]) location.href = PAGES[idx - 1].href;
  });

  restorePosition();
  updateProgress();
})();
