/* Молль Флендерс — общий скрипт чтения (без фреймворков).
   Оглавление, навигация «назад/далее», закладки, прогресс, темы и размер шрифта
   сохраняются в localStorage браузера. */
(function () {
  'use strict';

  /* Порядок чтения и разделы оглавления */
  var BOOK = {
    title: 'Молль Флендерс',
    pages: [
      { file: 'index.html', title: 'Оглавление', section: 'Начало' },
      { file: 'o-knige.html', title: 'О книге', section: 'Начало' },
      { file: 'newgate.html', title: 'Ньюгейт: рождение в тюрьме', section: 'Роман' },
      { file: 'kolchester.html', title: 'Нянька и мечта о достойной жизни', section: 'Роман' },
      { file: 'syn.html', title: 'Старший сын и обещание', section: 'Роман' },
      { file: 'robin.html', title: 'Робин: брак без громких слов', section: 'Роман' },
      { file: 'london.html', title: 'Вдова с состоянием', section: 'Роман' },
      { file: 'mint.html', title: 'Мот, долги и убежище в Минте', section: 'Роман' },
      { file: 'virginia.html', title: 'Виргиния: тайна семьи', section: 'Роман' },
      { file: 'bath.html', title: 'Бат и Хаммерсмит', section: 'Роман' },
      { file: 'jemmy.html', title: 'Банковский клерк и Джемми из Ланкашира', section: 'Роман' },
      { file: 'rebenok.html', title: 'Пятый брак: ребёнок, клерк и разорение', section: 'Роман' },
      { file: 'vorovstvo.html', title: 'Двенадцать лет воровства', section: 'Роман' },
      { file: 'prigovor.html', title: 'Ньюгейт во второй раз', section: 'Роман' },
      { file: 'vozvrashchenie.html', title: 'Виргиния во второй раз: сын и старость', section: 'Роман' },
      { file: 'epilogo.html', title: 'Послесловие: судьба книги', section: 'Завершение' },
      { file: 'personazhi.html', title: 'Герои и места', section: 'Справочник' }
    ]
  };

  var KEY = {
    theme: 'moll.theme',
    font: 'moll.font',
    bookmark: 'moll.bookmark',
    read: 'moll.read'
  };
  var THEMES = ['light', 'sepia', 'dark'];
  var THEME_NAMES = { light: 'светлая', sepia: 'сепия', dark: 'тёмная' };
  var FONT = { min: 16, max: 26, step: 2, def: 19 };

  var ICON_BM =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';

  /* ---------- Утилиты ---------- */

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function load(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function save(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* хранилище недоступно — настройки просто не сохранятся */
    }
  }

  function clampFont(px) {
    return Math.min(FONT.max, Math.max(FONT.min, px));
  }

  /* ---------- Текущая страница ---------- */

  var currentFile = (function () {
    var name = '';
    try {
      name = decodeURIComponent(location.pathname.split('/').pop() || '');
    } catch (e) {
      name = '';
    }
    return /\.html$/i.test(name) ? name : 'index.html';
  })();

  var pageIndex = -1;
  BOOK.pages.forEach(function (p, i) {
    if (p.file === currentFile) pageIndex = i;
  });

  var page = pageIndex >= 0
    ? BOOK.pages[pageIndex]
    : { file: currentFile, title: document.title, section: '' };
  var prevPage = pageIndex > 0 ? BOOK.pages[pageIndex - 1] : null;
  var nextPage = pageIndex >= 0 && pageIndex < BOOK.pages.length - 1 ? BOOK.pages[pageIndex + 1] : null;
  var READABLE = BOOK.pages.filter(function (p) { return p.file !== 'index.html'; });

  /* ---------- Состояние: тема и шрифт ---------- */

  var savedTheme = load(KEY.theme, 'light');
  var state = {
    theme: THEMES.indexOf(savedTheme) !== -1 ? savedTheme : 'light',
    font: clampFont(load(KEY.font, FONT.def))
  };

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    var label = $('[data-theme-label]');
    if (label) label.textContent = THEME_NAMES[state.theme];
  }

  function applyFont() {
    document.documentElement.style.setProperty('--fs', state.font + 'px');
  }

  function setFont(px) {
    state.font = clampFont(px);
    save(KEY.font, state.font);
    applyFont();
  }

  function cycleTheme() {
    var i = THEMES.indexOf(state.theme);
    state.theme = THEMES[(i + 1) % THEMES.length];
    save(KEY.theme, state.theme);
    applyTheme();
    toast('Тема: ' + THEME_NAMES[state.theme]);
  }

  /* ---------- Прочитано и закладки ---------- */

  function getRead() {
    var list = load(KEY.read, []);
    return Array.isArray(list) ? list : [];
  }

  function markRead(file) {
    var list = getRead();
    if (list.indexOf(file) === -1) {
      list.push(file);
      save(KEY.read, list);
      refreshNav();
    }
  }

  function getBookmark() {
    var bm = load(KEY.bookmark, null);
    return bm && bm.page ? bm : null;
  }

  function isBookmarkedHere() {
    var bm = getBookmark();
    return !!bm && bm.page === page.file;
  }

  function toggleBookmark() {
    if (isBookmarkedHere()) {
      save(KEY.bookmark, null);
      toast('Закладка удалена');
    } else {
      save(KEY.bookmark, {
        page: page.file,
        title: page.title,
        y: Math.round(window.scrollY),
        at: Date.now()
      });
      toast('Закладка сохранена на этом месте');
    }
    refreshNav();
  }

  function restoreFromBookmark() {
    if (location.hash !== '#bm') return;
    var bm = getBookmark();
    if (!bm || bm.page !== page.file) return;
    setTimeout(function () {
      window.scrollTo(0, bm.y || 0);
    }, 60);
  }

  /* ---------- Построение интерфейса ---------- */

  function tocHTML() {
    var groups = [];
    BOOK.pages.forEach(function (p) {
      var g = groups[groups.length - 1];
      if (!g || g.name !== p.section) {
        g = { name: p.section, items: [] };
        groups.push(g);
      }
      g.items.push(p);
    });

    return groups.map(function (g) {
      var links = g.items.map(function (p, i) {
        var num = p.section === 'Роман' ? String(i + 1) : '';
        return '<a class="toc-link" href="' + p.file + '" data-file="' + p.file + '">' +
          '<span class="num">' + num + '</span>' +
          '<span class="t">' + esc(p.title) + '</span>' +
          '<span class="mark" aria-hidden="true"></span>' +
          '</a>';
      }).join('');
      return '<div class="toc-group"><div class="toc-group-title">' + esc(g.name) + '</div>' + links + '</div>';
    }).join('');
  }

  function buildChrome() {
    var header = document.createElement('header');
    header.className = 'topbar';
    header.innerHTML =
      '<div class="topbar-inner">' +
        '<button class="btn" type="button" data-act="toc" aria-controls="drawer" aria-expanded="false">☰ <span class="btn-label">Оглавление</span></button>' +
        '<a class="brand" href="index.html">' + esc(BOOK.title) + '</a>' +
        '<div class="tools">' +
          '<button class="btn" type="button" data-act="smaller" title="Меньше шрифт" aria-label="Меньше шрифт">A−</button>' +
          '<button class="btn" type="button" data-act="bigger" title="Больше шрифт" aria-label="Больше шрифт">A+</button>' +
          '<button class="btn" type="button" data-act="theme" title="Тема оформления" aria-label="Тема оформления">◐ <span class="btn-label" data-theme-label></span></button>' +
          '<button class="btn" type="button" data-act="bookmark" aria-pressed="false" title="Закладка на этом месте">' + ICON_BM + '<span class="btn-label" data-bm-label>Закладка</span></button>' +
        '</div>' +
      '</div>' +
      '<div class="progress" aria-hidden="true"><span></span></div>';
    document.body.insertBefore(header, document.body.firstChild);

    var overlay = document.createElement('div');
    overlay.className = 'overlay';
    overlay.setAttribute('data-act', 'close');
    document.body.appendChild(overlay);

    var drawer = document.createElement('nav');
    drawer.className = 'drawer';
    drawer.id = 'drawer';
    drawer.setAttribute('aria-label', 'Оглавление книги');
    drawer.innerHTML =
      '<div class="drawer-head"><span>Оглавление</span>' +
        '<button class="btn" type="button" data-act="close" aria-label="Закрыть оглавление">✕</button>' +
      '</div>' +
      '<div class="drawer-body">' + tocHTML() + '</div>' +
      '<div class="drawer-foot"><span data-stats></span>' +
        '<button class="btn" type="button" data-act="gobm" hidden>К закладке</button>' +
      '</div>';
    document.body.appendChild(drawer);

    var top = document.createElement('button');
    top.className = 'to-top';
    top.type = 'button';
    top.setAttribute('data-act', 'top');
    top.setAttribute('aria-label', 'Наверх');
    top.textContent = '↑';
    document.body.appendChild(top);
  }

  function buildPager(main) {
    var nav = document.createElement('nav');
    nav.className = 'pager';
    nav.setAttribute('aria-label', 'Навигация по книге');

    var left = prevPage
      ? '<a class="pager-link prev" href="' + prevPage.file + '"><span class="pager-dir">← Назад</span><span class="pager-title">' + esc(prevPage.title) + '</span></a>'
      : '<span></span>';
    var right = nextPage
      ? '<a class="pager-link next" href="' + nextPage.file + '"><span class="pager-dir">Далее →</span><span class="pager-title">' + esc(nextPage.title) + '</span></a>'
      : '<span></span>';
    nav.innerHTML = left + right;
    main.appendChild(nav);

    var foot = document.createElement('footer');
    foot.className = 'site-foot';
    foot.innerHTML =
      '<p>«Молль Флендерс» Даниэля Дефо (1722) — пересказ по эпизодам с ключевыми сценами и разбором. ' +
      'Полный английский текст романа доступен в <a href="https://www.gutenberg.org/ebooks/370" rel="noopener">Проекте «Гутенберг»</a>.</p>';
    main.appendChild(foot);
  }

  /* ---------- Обновление состояния интерфейса ---------- */

  function refreshNav() {
    var read = getRead();
    var bm = getBookmark();

    $$('.toc-link').forEach(function (a) {
      var f = a.getAttribute('data-file');
      a.classList.toggle('current', f === page.file);
      a.classList.toggle('is-read', read.indexOf(f) !== -1);
      a.classList.toggle('is-bm', !!bm && bm.page === f);
      if (f === page.file) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });

    $$('.toc-card').forEach(function (a) {
      a.classList.toggle('is-read', read.indexOf(a.getAttribute('data-file')) !== -1);
    });

    var here = isBookmarkedHere();
    var bmBtn = $('[data-act="bookmark"]');
    if (bmBtn) bmBtn.setAttribute('aria-pressed', String(here));
    var bmLabel = $('[data-bm-label]');
    if (bmLabel) bmLabel.textContent = here ? 'В закладке' : 'Закладка';

    var gobm = $('[data-act="gobm"]');
    if (gobm) gobm.hidden = !bm;

    var count = READABLE.filter(function (p) { return read.indexOf(p.file) !== -1; }).length;
    var statsText = 'Прочитано: ' + count + ' из ' + READABLE.length;
    $$('[data-stats]').forEach(function (el) { el.textContent = statsText; });

    var cont = $('[data-continue]');
    var contLink = $('[data-continue-link]');
    if (cont && contLink) {
      if (bm) {
        contLink.href = bm.page + '#bm';
        contLink.textContent = 'Продолжить с закладки: ' + bm.title;
        cont.hidden = false;
      } else {
        cont.hidden = true;
      }
    }
  }

  function setDrawer(open) {
    document.body.classList.toggle('toc-open', open);
    var btn = $('[data-act="toc"]');
    if (btn) btn.setAttribute('aria-expanded', String(open));
    if (open) {
      var cur = $('.toc-link.current');
      if (cur) cur.scrollIntoView({ block: 'center' });
    }
  }

  var toastEl = null;
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 1800);
  }

  /* ---------- Прокрутка и прогресс ---------- */

  var readMarked = false;
  var ticking = false;

  function updateProgress() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - doc.clientHeight;
    var pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 100;

    var bar = $('.progress > span');
    if (bar) bar.style.width = pct.toFixed(1) + '%';

    var topBtn = $('.to-top');
    if (topBtn) topBtn.classList.toggle('show', window.scrollY > 600);

    if (!readMarked && pct >= 90 && page.file !== 'index.html') {
      readMarked = true;
      markRead(page.file);
    }
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      ticking = false;
      updateProgress();
    });
  }

  /* ---------- События ---------- */

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t) return;

    switch (t.getAttribute('data-act')) {
      case 'toc':
        setDrawer(!document.body.classList.contains('toc-open'));
        break;
      case 'close':
        setDrawer(false);
        break;
      case 'smaller':
        setFont(state.font - FONT.step);
        break;
      case 'bigger':
        setFont(state.font + FONT.step);
        break;
      case 'theme':
        cycleTheme();
        break;
      case 'bookmark':
        toggleBookmark();
        break;
      case 'gobm':
        var bm = getBookmark();
        if (bm) location.href = bm.page + '#bm';
        break;
      case 'top':
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setDrawer(false);
  });

  /* ---------- Запуск ---------- */

  function init() {
    applyTheme();
    applyFont();
    buildChrome();
    applyTheme();

    var main = $('#content');
    if (main) buildPager(main);

    refreshNav();
    restoreFromBookmark();
    updateProgress();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
