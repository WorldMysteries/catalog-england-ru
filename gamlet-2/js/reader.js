/* ==========================================================================
   Гамлет — Уильям Шекспир
   Автономный движок чтения: темы, размер шрифта, интервал, прогресс, закладки,
   навигация клавишами и выдвижное оглавление.
   ========================================================================== */

(function () {
  'use strict';

  var STORAGE_KEYS = {
    theme: 'hamlet_theme',
    size: 'hamlet_font_size',
    font: 'hamlet_font_family',
    spacing: 'hamlet_line_spacing',
    bookmarks: 'hamlet_bookmarks',
    visited: 'hamlet_visited',
    lastPage: 'hamlet_last_page'
  };

  var CATALOG = [
    { group: 'Акт I · Призрак на стенах' },
    { href: 'act1-scene1.html', title: 'Акт I, сцена 1. Терраса перед замком' },
    { href: 'act1-scene2.html', title: 'Акт I, сцена 2. Зал совета в замке' },
    { href: 'act1-scene3.html', title: 'Акт I, сцена 3. Дом Полония' },
    { href: 'act1-scene4.html', title: 'Акт I, сцены 4–5. Ночные стены и клятва' },
    { group: 'Акт II · Паутина Эльсинора' },
    { href: 'act2-scene1.html', title: 'Акт II, сцена 1. Рассказ Офелии' },
    { href: 'act2-scene2.html', title: 'Акт II, сцена 2. Актёры и «Что ему Гекуба?»' },
    { group: 'Акт III · Ловушка для совести' },
    { href: 'act3-scene1.html', title: 'Акт III, сцена 1. «Быть или не быть»' },
    { href: 'act3-scene2.html', title: 'Акт III, сцена 2. «Мышеловка»' },
    { href: 'act3-scene3.html', title: 'Акт III, сцена 3. Молельня Клавдия' },
    { href: 'act3-scene4.html', title: 'Акт III, сцена 4. Покои королевы' },
    { group: 'Акт IV · Изгнание и безумие' },
    { href: 'act4-scene1.html', title: 'Акт IV, сцены 1–4. Путь в Англию' },
    { href: 'act4-scene5.html', title: 'Акт IV, сцены 5–7. Смерть Офелии и заговор' },
    { group: 'Акт V · Дальше — тишина' },
    { href: 'act5-scene1.html', title: 'Акт V, сцена 1. Кладбище и Йорик' },
    { href: 'act5-scene2.html', title: 'Акт V, сцена 2. Поединок и финал' },
    { group: 'Послесловие и указатели' },
    { href: 'epilogo.html', title: 'Послесловие. Судьба трагедии' },
    { href: 'personazhi.html', title: 'Действующие лица и места' },
    { href: 'monologi.html', title: 'Знаменитые монологи и реплики' },
    { href: 'o-knige.html', title: 'О трагедии и издании' }
  ];

  function readLS(key, fallback) {
    try {
      var val = localStorage.getItem(key);
      return val !== null ? val : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeLS(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      /* ignore quota errors */
    }
  }

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function getCurrentFile() {
    var path = window.location.pathname || '';
    var parts = path.split('/');
    var file = parts[parts.length - 1] || 'index.html';
    return file;
  }

  var currentFile = getCurrentFile();

  /* --- 1. Мгновенное применение темы, размера и шрифта --- */
  function applyTheme(theme) {
    var valid = (theme === 'sepia' || theme === 'dark') ? theme : 'light';
    document.documentElement.setAttribute('data-theme', valid);
    writeLS(STORAGE_KEYS.theme, valid);
    document.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-set-theme') === valid);
    });
  }

  function applyFontSize(size) {
    var clamped = Math.max(15, Math.min(25, Number(size) || 19));
    document.documentElement.style.setProperty('--read-size', clamped + 'px');
    writeLS(STORAGE_KEYS.size, String(clamped));
    var indicator = document.getElementById('font-size-val');
    if (indicator) indicator.textContent = clamped + ' пкс';
  }

  function applyFontFamily(family) {
    var valid = family === 'sans' ? 'sans' : 'serif';
    document.documentElement.setAttribute('data-font', valid);
    writeLS(STORAGE_KEYS.font, valid);
    document.querySelectorAll('[data-set-font]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-set-font') === valid);
    });
  }

  function applySpacing(spacing) {
    var valid = (spacing === 'compact' || spacing === 'airy') ? spacing : 'normal';
    document.documentElement.setAttribute('data-spacing', valid);
    writeLS(STORAGE_KEYS.spacing, valid);
    document.querySelectorAll('[data-set-spacing]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-set-spacing') === valid);
    });
  }

  /* Инициализируем настройки сразу до DOMContentLoaded, чтобы не было мерцания */
  applyTheme(readLS(STORAGE_KEYS.theme, 'light'));
  applyFontSize(readLS(STORAGE_KEYS.size, '19'));
  applyFontFamily(readLS(STORAGE_KEYS.font, 'serif'));
  applySpacing(readLS(STORAGE_KEYS.spacing, 'normal'));

  /* --- 2. Тост-уведомления --- */
  var toastTimer = null;
  function showToast(msg) {
    var toast = document.getElementById('reader-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'reader-toast';
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2000);
  }

  /* --- 3. Закладки --- */
  function getBookmarks() {
    var list = readJSON(STORAGE_KEYS.bookmarks, []);
    return Array.isArray(list) ? list : [];
  }

  function saveBookmarks(list) {
    writeLS(STORAGE_KEYS.bookmarks, JSON.stringify(list));
    updateBookmarkUI();
  }

  function getPageTitle() {
    var h1 = document.querySelector('.chapter-title') || document.querySelector('h1');
    return h1 ? h1.textContent.trim() : document.title;
  }

  function getPageEyebrow() {
    var eye = document.querySelector('.chapter-eyebrow');
    return eye ? eye.textContent.trim() : '';
  }

  function isCurrentPageBookmarked() {
    return getBookmarks().some(function (b) {
      return b.href === currentFile && !b.hash;
    });
  }

  function togglePageBookmark() {
    var list = getBookmarks();
    var idx = list.findIndex(function (b) {
      return b.href === currentFile && !b.hash;
    });
    if (idx >= 0) {
      list.splice(idx, 1);
      saveBookmarks(list);
      showToast('Закладка удалена');
    } else {
      var eye = getPageEyebrow();
      var title = getPageTitle();
      list.unshift({
        id: 'p_' + Date.now(),
        href: currentFile,
        hash: '',
        title: eye ? (eye + ' — ' + title) : title,
        snippet: 'Начало страницы',
        ts: Date.now()
      });
      saveBookmarks(list);
      showToast('Страница добавлена в закладки');
    }
  }

  function toggleParagraphBookmark(pId, snippet) {
    var list = getBookmarks();
    var idx = list.findIndex(function (b) {
      return b.href === currentFile && b.hash === pId;
    });
    if (idx >= 0) {
      list.splice(idx, 1);
      saveBookmarks(list);
      showToast('Закладка на абзаце снята');
    } else {
      list.unshift({
        id: 's_' + Date.now(),
        href: currentFile,
        hash: pId,
        title: getPageTitle(),
        snippet: snippet,
        ts: Date.now()
      });
      saveBookmarks(list);
      showToast('Абзац сохранён в закладки');
    }
  }

  function updateBookmarkUI() {
    var list = getBookmarks();
    var btn = document.getElementById('bookmark-page-btn');
    if (btn) {
      var saved = isCurrentPageBookmarked();
      btn.classList.toggle('is-active', saved);
      btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
      var star = btn.querySelector('.bm-star');
      if (star) star.textContent = saved ? '★' : '☆';
    }
    var countEl = document.getElementById('bookmark-count-badge');
    if (countEl) {
      countEl.textContent = String(list.length);
      countEl.style.display = list.length > 0 ? 'inline-block' : 'none';
    }
    document.querySelectorAll('.p-bookmark-trigger').forEach(function (el) {
      var pId = el.getAttribute('data-bm-pid');
      var active = list.some(function (b) { return b.href === currentFile && b.hash === pId; });
      el.classList.toggle('is-saved', active);
      el.textContent = active ? '★' : '☆';
      el.title = active ? 'Убрать закладку с абзаца' : 'Поставить закладку на абзац';
    });
    renderDrawerBookmarks();
    markTOCBadges();
  }

  /* --- 4. Посещённые страницы и «Продолжить чтение» --- */
  function trackProgress() {
    if (currentFile === 'index.html' || currentFile === 'oglavlenie.html') return;
    var visited = readJSON(STORAGE_KEYS.visited, {});
    visited[currentFile] = Date.now();
    writeLS(STORAGE_KEYS.visited, JSON.stringify(visited));

    var isChapter = currentFile.indexOf('act') === 0 || currentFile === 'epilogo.html';
    if (isChapter) {
      var eye = getPageEyebrow();
      var title = getPageTitle();
      writeLS(STORAGE_KEYS.lastPage, JSON.stringify({
        href: currentFile,
        label: eye ? (eye + ' · ' + title) : title,
        ts: Date.now()
      }));
    }
  }

  function markTOCBadges() {
    var visited = readJSON(STORAGE_KEYS.visited, {});
    var bms = getBookmarks();
    document.querySelectorAll('.toc-item a[href]').forEach(function (a) {
      var href = a.getAttribute('href');
      var meta = a.querySelector('.toc-item__meta');
      if (!meta) return;
      var old = meta.querySelectorAll('.js-dynamic-badge');
      old.forEach(function (n) { n.remove(); });
      if (bms.some(function (b) { return b.href === href; })) {
        var bmSpan = document.createElement('span');
        bmSpan.className = 'toc-item__badge toc-item__badge--saved js-dynamic-badge';
        bmSpan.textContent = '★ в закладках';
        meta.appendChild(bmSpan);
      } else if (visited[href]) {
        var readSpan = document.createElement('span');
        readSpan.className = 'toc-item__badge toc-item__badge--read js-dynamic-badge';
        readSpan.textContent = '✓ прочитано';
        meta.appendChild(readSpan);
      }
    });
  }

  function renderResumeBanner() {
    var slot = document.getElementById('resume-slot');
    if (!slot) return;
    var last = readJSON(STORAGE_KEYS.lastPage, null);
    if (!last || !last.href) return;
    slot.innerHTML =
      '<div class="resume-bar">' +
        '<div class="resume-bar__meta">' +
          '<span>Продолжить чтение</span>' +
          'Вы остановились: <strong>' + escapeHTML(last.label) + '</strong>' +
        '</div>' +
        '<a class="resume-bar__link" href="' + escapeAttr(last.href) + '">Открыть сцену →</a>' +
      '</div>';
  }

  function escapeHTML(str) {
    return String(str).replace(/[&<>"']/g, function (m) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m];
    });
  }

  function escapeAttr(str) {
    return escapeHTML(str);
  }

  /* --- 5. Выдвижная панель (Оглавление / Закладки / Оформление) --- */
  var activeDrawerTab = 'toc';

  function buildDrawer() {
    if (document.getElementById('reader-drawer')) return;

    var backdrop = document.createElement('div');
    backdrop.id = 'reader-drawer-backdrop';
    backdrop.className = 'drawer-backdrop';
    backdrop.addEventListener('click', closeDrawer);

    var drawer = document.createElement('aside');
    drawer.id = 'reader-drawer';
    drawer.className = 'drawer';
    drawer.setAttribute('aria-label', 'Оглавление, закладки и настройки чтения');

    drawer.innerHTML =
      '<div class="drawer__head">' +
        '<h2 class="drawer__title">Гамлет</h2>' +
        '<button class="icon-btn icon-btn--square" id="drawer-close-btn" aria-label="Закрыть панель">✕</button>' +
      '</div>' +
      '<div class="drawer__tabs" role="tablist">' +
        '<button class="drawer__tab is-active" role="tab" data-drawer-tab="toc">Оглавление</button>' +
        '<button class="drawer__tab" role="tab" data-drawer-tab="bookmarks">Закладки</button>' +
        '<button class="drawer__tab" role="tab" data-drawer-tab="settings">Вид</button>' +
      '</div>' +
      '<div class="drawer__body">' +
        '<div id="drawer-panel-toc"></div>' +
        '<div id="drawer-panel-bookmarks" hidden></div>' +
        '<div id="drawer-panel-settings" hidden>' +
          '<div class="setting-row">' +
            '<span class="setting-row__label">Тема оформления</span>' +
            '<div class="segmented">' +
              '<button type="button" data-set-theme="light">Бумага</button>' +
              '<button type="button" data-set-theme="sepia">Свиток</button>' +
              '<button type="button" data-set-theme="dark">Эльсинор</button>' +
            '</div>' +
          '</div>' +
          '<div class="setting-row">' +
            '<span class="setting-row__label">Размер текста: <span id="font-size-val">19 пкс</span></span>' +
            '<div class="segmented">' +
              '<button type="button" id="drawer-font-dec">А−</button>' +
              '<button type="button" id="drawer-font-reset">Сброс</button>' +
              '<button type="button" id="drawer-font-inc">А+</button>' +
            '</div>' +
          '</div>' +
          '<div class="setting-row">' +
            '<span class="setting-row__label">Гарнитура текста</span>' +
            '<div class="segmented segmented--2">' +
              '<button type="button" data-set-font="serif">С засечками</button>' +
              '<button type="button" data-set-font="sans">Без засечек</button>' +
            '</div>' +
          '</div>' +
          '<div class="setting-row">' +
            '<span class="setting-row__label">Межстрочный интервал</span>' +
            '<div class="segmented">' +
              '<button type="button" data-set-spacing="compact">Плотно</button>' +
              '<button type="button" data-set-spacing="normal">Норма</button>' +
              '<button type="button" data-set-spacing="airy">Просторно</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    drawer.querySelector('#drawer-close-btn').addEventListener('click', closeDrawer);
    drawer.querySelectorAll('[data-drawer-tab]').forEach(function (tab) {
      tab.addEventListener('click', function () {
        switchDrawerTab(tab.getAttribute('data-drawer-tab'));
      });
    });

    drawer.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyTheme(btn.getAttribute('data-set-theme'));
      });
    });
    drawer.querySelectorAll('[data-set-font]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyFontFamily(btn.getAttribute('data-set-font'));
      });
    });
    drawer.querySelectorAll('[data-set-spacing]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applySpacing(btn.getAttribute('data-set-spacing'));
      });
    });

    drawer.querySelector('#drawer-font-dec').addEventListener('click', function () {
      applyFontSize(Number(readLS(STORAGE_KEYS.size, '19')) - 1);
    });
    drawer.querySelector('#drawer-font-inc').addEventListener('click', function () {
      applyFontSize(Number(readLS(STORAGE_KEYS.size, '19')) + 1);
    });
    drawer.querySelector('#drawer-font-reset').addEventListener('click', function () {
      applyFontSize(19);
    });

    renderDrawerTOC();
    renderDrawerBookmarks();
    applyTheme(readLS(STORAGE_KEYS.theme, 'light'));
    applyFontFamily(readLS(STORAGE_KEYS.font, 'serif'));
    applySpacing(readLS(STORAGE_KEYS.spacing, 'normal'));
    applyFontSize(readLS(STORAGE_KEYS.size, '19'));
  }

  function renderDrawerTOC() {
    var box = document.getElementById('drawer-panel-toc');
    if (!box) return;
    var visited = readJSON(STORAGE_KEYS.visited, {});
    var bms = getBookmarks();
    var html = '<a class="drawer-toc__link' + (currentFile === 'index.html' || currentFile === 'oglavlenie.html' ? ' is-current' : '') + '" href="index.html"><span>Главная страница и обзор</span></a>';
    CATALOG.forEach(function (item) {
      if (item.group) {
        html += '<div class="drawer-toc__group">' + escapeHTML(item.group) + '</div>';
      } else {
        var isCur = currentFile === item.href;
        var hasBm = bms.some(function (b) { return b.href === item.href; });
        var isRead = visited[item.href] && !isCur;
        html +=
          '<a class="drawer-toc__link' + (isCur ? ' is-current' : '') + '" href="' + escapeAttr(item.href) + '">' +
            '<span>' + escapeHTML(item.title) + '</span>' +
            '<span class="drawer-toc__marks">' +
              (hasBm ? '★' : (isRead ? '✓' : '')) +
            '</span>' +
          '</a>';
      }
    });
    box.innerHTML = html;
  }

  function renderDrawerBookmarks() {
    var box = document.getElementById('drawer-panel-bookmarks');
    if (!box) return;
    var list = getBookmarks();
    if (!list.length) {
      box.innerHTML =
        '<div class="drawer-empty">' +
          'Пока нет ни одной закладки.<br><br>' +
          'Нажмите «☆» в верхней панели, чтобы отметить текущую сцену, или наведите на любой абзац текста.' +
        '</div>';
      return;
    }
    box.innerHTML = list.map(function (b) {
      var target = b.href + (b.hash ? '#' + b.hash : '');
      return (
        '<div class="bm-item">' +
          '<a class="bm-item__link" href="' + escapeAttr(target) + '">' +
            '<span class="bm-item__title">' + escapeHTML(b.title) + '</span>' +
            '<span class="bm-item__snippet">' + escapeHTML(b.snippet) + '</span>' +
          '</a>' +
          '<button type="button" class="bm-item__del" data-del-bm="' + escapeAttr(b.id) + '" aria-label="Удалить закладку">×</button>' +
        '</div>'
      );
    }).join('');
    box.querySelectorAll('[data-del-bm]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-del-bm');
        saveBookmarks(getBookmarks().filter(function (x) { return x.id !== id; }));
      });
    });
  }

  function switchDrawerTab(tab) {
    activeDrawerTab = tab;
    document.querySelectorAll('[data-drawer-tab]').forEach(function (t) {
      t.classList.toggle('is-active', t.getAttribute('data-drawer-tab') === tab);
    });
    ['toc', 'bookmarks', 'settings'].forEach(function (name) {
      var panel = document.getElementById('drawer-panel-' + name);
      if (panel) panel.hidden = name !== tab;
    });
    if (tab === 'toc') renderDrawerTOC();
    if (tab === 'bookmarks') renderDrawerBookmarks();
  }

  function openDrawer(tab) {
    buildDrawer();
    switchDrawerTab(tab || activeDrawerTab);
    document.getElementById('reader-drawer-backdrop').classList.add('is-open');
    document.getElementById('reader-drawer').classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    var bd = document.getElementById('reader-drawer-backdrop');
    var dr = document.getElementById('reader-drawer');
    if (bd) bd.classList.remove('is-open');
    if (dr) dr.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  /* --- 6. Кнопки закладок на абзацах --- */
  function attachParagraphBookmarks() {
    var prose = document.querySelector('.prose');
    if (!prose) return;
    var paragraphs = prose.querySelectorAll(':scope > p');
    paragraphs.forEach(function (p, index) {
      var text = (p.textContent || '').trim();
      if (text.length < 40) return;
      var pid = p.id || ('p-' + (index + 1));
      p.id = pid;
      var snippet = text.slice(0, 92) + (text.length > 92 ? '…' : '');
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'p-bookmark-trigger';
      btn.setAttribute('data-bm-pid', pid);
      btn.textContent = '☆';
      btn.addEventListener('click', function () {
        toggleParagraphBookmark(pid, snippet);
      });
      p.insertBefore(btn, p.firstChild);
    });
  }

  /* --- 7. Лента прогресса чтения --- */
  function initProgressBar() {
    var bar = document.querySelector('.reading-progress__bar');
    if (!bar) {
      var wrap = document.createElement('div');
      wrap.className = 'reading-progress';
      bar = document.createElement('div');
      bar.className = 'reading-progress__bar';
      wrap.appendChild(bar);
      document.body.appendChild(wrap);
    }
    function update() {
      var scrollTop = window.scrollY || document.documentElement.scrollTop;
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      bar.style.width = pct.toFixed(1) + '%';
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* --- 8. Навигация с клавиатуры --- */
  function initKeyboard() {
    document.addEventListener('keydown', function (e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.key === 'Escape') {
        closeDrawer();
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowLeft') {
        var prev = document.querySelector('a[rel="prev"]');
        if (prev) window.location.href = prev.getAttribute('href');
      } else if (e.key === 'ArrowRight') {
        var next = document.querySelector('a[rel="next"]');
        if (next) window.location.href = next.getAttribute('href');
      } else if (e.key === 'b' || e.key === 'B' || e.key === 'и' || e.key === 'И') {
        if (document.getElementById('bookmark-page-btn')) togglePageBookmark();
      } else if (e.key === 't' || e.key === 'T' || e.key === 'е' || e.key === 'Е') {
        var cur = readLS(STORAGE_KEYS.theme, 'light');
        var nextTheme = cur === 'light' ? 'sepia' : (cur === 'sepia' ? 'dark' : 'light');
        applyTheme(nextTheme);
        showToast(nextTheme === 'light' ? 'Тема: Бумага' : (nextTheme === 'sepia' ? 'Тема: Свиток' : 'Тема: Эльсинор'));
      }
    });
  }

  /* --- 9. Инициализация --- */
  document.addEventListener('DOMContentLoaded', function () {
    initProgressBar();
    attachParagraphBookmarks();
    if (window.location.hash && window.location.hash.length > 1) {
      var hashEl = document.getElementById(window.location.hash.slice(1));
      if (hashEl) {
        setTimeout(function () {
          hashEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          hashEl.classList.add('is-bm-target');
          setTimeout(function () { hashEl.classList.remove('is-bm-target'); }, 2200);
        }, 60);
      }
    }
    trackProgress();
    renderResumeBanner();
    updateBookmarkUI();
    initKeyboard();

    /* Кнопки верхней панели */
    document.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyTheme(btn.getAttribute('data-set-theme'));
      });
    });

    var decBtn = document.getElementById('font-dec-btn');
    if (decBtn) {
      decBtn.addEventListener('click', function () {
        applyFontSize(Number(readLS(STORAGE_KEYS.size, '19')) - 1);
      });
    }
    var incBtn = document.getElementById('font-inc-btn');
    if (incBtn) {
      incBtn.addEventListener('click', function () {
        applyFontSize(Number(readLS(STORAGE_KEYS.size, '19')) + 1);
      });
    }

    var bmBtn = document.getElementById('bookmark-page-btn');
    if (bmBtn) {
      bmBtn.addEventListener('click', togglePageBookmark);
    }

    var menuBtn = document.getElementById('open-drawer-btn');
    if (menuBtn) {
      menuBtn.addEventListener('click', function () {
        openDrawer('toc');
      });
    }

    var bmDrawerBtn = document.getElementById('open-bookmarks-btn');
    if (bmDrawerBtn) {
      bmDrawerBtn.addEventListener('click', function () {
        openDrawer('bookmarks');
      });
    }

    applyTheme(readLS(STORAGE_KEYS.theme, 'light'));
  });
})();
