// Общая логика сайта: шапка, оглавление, читалка глав, персонажи, цитаты.
(function () {
  var D = window.BNW;
  var page = document.body.getAttribute('data-page');

  // Тема и размер шрифта сохраняются в localStorage
  var prefs = JSON.parse(localStorage.getItem('bnw-prefs') || '{}');
  function savePrefs() { localStorage.setItem('bnw-prefs', JSON.stringify(prefs)); }
  function applyPrefs() {
    document.body.classList.toggle('dark', !!prefs.dark);
    document.documentElement.style.setProperty('--font-size', (prefs.size || 19) + 'px');
  }
  applyPrefs();

  var links = [
    ['index.html', 'Главная', 'home'],
    ['chapters.html', 'Оглавление', 'chapters'],
    ['characters.html', 'Персонажи', 'characters'],
    ['themes.html', 'Темы', 'themes'],
    ['quotes.html', 'Цитаты', 'quotes'],
    ['author.html', 'Автор', 'author']
  ];

  function renderNav() {
    var nav = document.getElementById('nav');
    if (!nav) return;
    var html = '<div class="wrap"><nav class="nav"><span class="brand">О дивный новый мир</span>';
    links.forEach(function (l) {
      html += '<a href="' + l[0] + '" class="' + (page === l[2] || (page === 'chapter' && l[2] === 'chapters') ? 'active' : '') + '">' + l[1] + '</a>';
    });
    html += '</nav></div>';
    nav.innerHTML = html;
    nav.className = 'site';
  }
  renderNav();

  var footer = document.getElementById('footer');
  if (footer) {
    footer.innerHTML = '<div class="wrap">Олдос Хаксли «О дивный новый мир» (1932). Сайт-читалка для ознакомления. Текст глав — пересказ и разбор, не полный текст романа.</div>';
    footer.className = 'site';
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // Оглавление
  if (page === 'chapters') {
    var toc = document.getElementById('toc');
    toc.innerHTML = D.chapters.map(function (c, i) {
      return '<li><span class="num">' + (i + 1) + '</span><a href="chapter.html?n=' + (i + 1) + '">' + esc(c.name) +
        '</a><small>' + esc(c.title) + '</small></li>';
    }).join('');
  }

  // Персонажи
  if (page === 'characters') {
    document.getElementById('people').innerHTML = D.characters.map(function (p) {
      return '<div class="person"><h3>' + esc(p.name) + '</h3><div class="role">' + esc(p.role) + '</div><p>' + esc(p.text) + '</p></div>';
    }).join('');
  }

  // Цитаты
  if (page === 'quotes') {
    document.getElementById('quotes').innerHTML = D.quotes.map(function (q) {
      return '<div class="quote"><p>«' + esc(q.text) + '»</p><small>' + esc(q.source) + '</small></div>';
    }).join('');
  }

  // Читалка
  if (page === 'chapter') {
    var n = parseInt(new URLSearchParams(location.search).get('n'), 10);
    if (!n || n < 1 || n > D.chapters.length) n = 1;
    var c = D.chapters[n - 1];
    var total = D.chapters.length;
    document.title = c.name + ' — О дивный новый мир';

    var bar = function () {
      return '<div class="reader-bar"><span>Глава ' + n + ' из ' + total + '</span>' +
        '<span class="controls">' +
        '<button id="fontDown" title="Меньше">A−</button>' +
        '<button id="fontUp" title="Больше">A+</button>' +
        '<button id="themeBtn">' + (prefs.dark ? '☀ Светлая' : '☾ Тёмная') + '</button>' +
        '</span></div>';
    };
    var pager = '<div class="pager">' +
      (n > 1 ? '<a href="chapter.html?n=' + (n - 1) + '">← ' + esc(D.chapters[n - 2].name) + '</a>' : '<a class="disabled">←</a>') +
      '<a href="chapters.html" style="text-align:center">Оглавление</a>' +
      (n < total ? '<a class="next" href="chapter.html?n=' + (n + 1) + '">' + esc(D.chapters[n].name) + ' →</a>' : '<a class="disabled">→</a>') +
      '</div>';

    var body = c.paragraphs.map(function (p, i) {
      return '<p class="' + (i === 0 ? 'first drop' : '') + '">' + esc(p) + '</p>';
    }).join('');

    document.getElementById('reader').innerHTML =
      bar() +
      '<article class="reader"><h1>' + esc(c.name) + '</h1><div class="chap-sub">' + esc(c.title) + ' · ' + esc(c.summary) + '</div>' +
      body + '</article>' + pager;

    var sel = document.getElementById('select');
    if (sel) {
      sel.innerHTML = D.chapters.map(function (ch, i) {
        return '<option value="' + (i + 1) + '"' + (i + 1 === n ? ' selected' : '') + '>' + (i + 1) + '. ' + esc(ch.name) + '</option>';
      }).join('');
      sel.onchange = function () { location.href = 'chapter.html?n=' + this.value; };
    }

    document.getElementById('fontUp').onclick = function () { prefs.size = Math.min(26, (prefs.size || 19) + 1); savePrefs(); applyPrefs(); };
    document.getElementById('fontDown').onclick = function () { prefs.size = Math.max(14, (prefs.size || 19) - 1); savePrefs(); applyPrefs(); };
    document.getElementById('themeBtn').onclick = function () {
      prefs.dark = !prefs.dark; savePrefs(); applyPrefs();
      this.textContent = prefs.dark ? '☀ Светлая' : '☾ Тёмная';
    };

    // Полоса прогресса чтения
    var prog = document.createElement('div');
    prog.className = 'progress';
    document.body.appendChild(prog);
    window.addEventListener('scroll', function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      prog.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + '%';
    });
  }
})();
