/* ============================================================
   Читальня — общий скрипт издания
   Навигация, сохранение прогресса, темы и закладки
   ============================================================ */

(function () {
  'use strict';

  const CHAPTERS = [
    { n: 1, roman: 'I', title: 'История двери', file: 'glava-1.html', minutes: 6, summary: 'Мистер Аттерсон и Ричард Энфилд у зловещей двери в переулке — и первый рассказ о человеке по имени Хайд.' },
    { n: 2, roman: 'II', title: 'Поиски мистера Хайда', file: 'glava-2.html', minutes: 7, summary: 'Странное завещание, тревога друга и ночная встреча, после которой адвокат теряет покой.' },
    { n: 3, roman: 'III', title: 'Доктор Джекил был совершенно спокоен', file: 'glava-3.html', minutes: 5, summary: 'Разговор после ужина: Джекил просит о снисхождении, но отказывается объяснить свою связь с Хайдом.' },
    { n: 4, roman: 'IV', title: 'Дело об убийстве Кэрью', file: 'glava-4.html', minutes: 7, summary: 'Улица в тумане, трость в руках маленького человека и преступление, потрясшее весь Лондон.' },
    { n: 5, roman: 'V', title: 'Происшествие с письмом', file: 'glava-5.html', minutes: 6, summary: 'Почерк, выданный за чужой, обещание молчать и трещина, которую уже не скрыть.' },
    { n: 6, roman: 'VI', title: 'Замечательный случай с доктором Лэньоном', file: 'glava-6.html', minutes: 5, summary: 'Хайд исчез, Джекил ожил — но старый врач внезапно затворяется и оставляет запечатанный конверт.' },
    { n: 7, roman: 'VII', title: 'Происшествие у окна', file: 'glava-7.html', minutes: 4, summary: 'Три лица и один миг у открытого окна: друзья видят то, что не должны были увидеть.' },
    { n: 8, roman: 'VIII', title: 'Последняя ночь', file: 'glava-8.html', minutes: 8, summary: 'Дом на площади, голос из лаборатории, взломанная дверь и тело, в котором никто не узнаёт хозяина.' },
    { n: 9, roman: 'IX', title: 'Рассказ доктора Лэньона', file: 'glava-9.html', minutes: 7, summary: 'Ночной визит в кабинет врача, склянка с солью и превращение, сломавшее чужую жизнь.' },
    { n: 10, roman: 'X', title: 'Признание Генри Джекила', file: 'glava-10.html', minutes: 9, summary: 'История двойной жизни, бесстрашного эксперимента и цены, которую пришлось за него заплатить.' }
  ];

  const KEYS = {
    theme: 'chitalnya:theme',
    font: 'chitalnya:font',
    family: 'chitalnya:family',
    read: 'chitalnya:read',
    last: 'chitalnya:last',
    bookmarks: 'chitalnya:bookmarks',
    positions: 'chitalnya:positions'
  };

  const FONT_STEPS = ['-1px', '0px', '1.5px', '3px', '4.5px'];
  const FONT_LABELS = ['90%', '100%', '108%', '116%', '124%'];
  const DEFAULT_SETTINGS = { theme: 'paper', font: 1, family: 'serif' };
  let settings = Object.assign({}, DEFAULT_SETTINGS);

  function readStore(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (err) {
      return fallback;
    }
  }

  function writeStore(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (err) { /* приватный режим — работаем без сохранения */ }
  }

  function getRead() {
    const value = readStore(KEYS.read, {});
    return value && typeof value === 'object' ? value : {};
  }

  function getBookmarks() {
    const value = readStore(KEYS.bookmarks, []);
    return Array.isArray(value) ? value.map(Number) : [];
  }

  function getPositions() {
    const value = readStore(KEYS.positions, {});
    return value && typeof value === 'object' ? value : {};
  }

  function readCount() {
    const read = getRead();
    return CHAPTERS.filter(function (ch) { return read[ch.n]; }).length;
  }

  function currentPage() {
    return document.body.getAttribute('data-page') || '';
  }

  /* ---------- Оформление ---------- */

  function loadSettings() {
    const saved = readStore('chitalnya:settings', null);
    if (saved && typeof saved === 'object') {
      settings = {
        theme: ['paper', 'sepia', 'night'].indexOf(saved.theme) > -1 ? saved.theme : DEFAULT_SETTINGS.theme,
        font: Number.isInteger(saved.font) && saved.font >= 0 && saved.font < FONT_STEPS.length ? saved.font : DEFAULT_SETTINGS.font,
        family: saved.family === 'sans' ? 'sans' : 'serif'
      };
    }
    applySettings();
  }

  function applySettings() {
    document.documentElement.setAttribute('data-theme', settings.theme);
    document.body.setAttribute('data-font', settings.family);
    document.documentElement.style.setProperty('--font-step', FONT_STEPS[settings.font]);
    document.dispatchEvent(new CustomEvent('chitalnya:settings', { detail: settings }));
  }

  function saveSettings() {
    writeStore('chitalnya:settings', settings);
    applySettings();
  }

  /* ---------- Шапка и подвал ---------- */

  function activeNav() {
    const page = currentPage();
    if (page === 'home') return 'index.html';
    if (page === 'about') return 'o-knige.html';
    if (page === 'cast') return 'personazhi.html';
    if (page === 'afterword') return 'posleslovie.html';
    return '';
  }

  function renderHeader() {
    const slot = document.getElementById('site-header');
    if (!slot) return;
    const active = activeNav();
    const isReader = currentPage() === 'chapter';
    const navItems = [
      ['index.html', 'Издание'],
      ['index.html#oglavlenie', 'Оглавление'],
      ['personazhi.html', 'Герои'],
      ['o-knige.html', 'О книге'],
      ['posleslovie.html', 'Послесловие']
    ];
    function attr(file) {
      if (active && file === active) return ' aria-current="page"';
      return '';
    }
    slot.className = 'site-header';
    slot.innerHTML =
      '<div class="wrap masthead">' +
        '<a class="brand" href="index.html" aria-label="Читальня — на главную">' +
          '<span class="brand-mark" aria-hidden="true">Ч</span>' +
          '<span class="brand-text"><span class="brand-name">Читальня</span><span class="brand-sub">архив повестей</span></span>' +
        '</a>' +
        '<nav class="main-nav" aria-label="Основная навигация">' +
          navItems.map(function (item) {
            return '<a href="' + item[0] + '"' + attr(item[0]) + '>' + item[1] + '</a>';
          }).join('') +
        '</nav>' +
        '<div class="header-actions">' +
          '<a class="btn btn-primary" href="' + (isReader ? 'index.html#oglavlenie' : 'glava-1.html') + '">' +
            (isReader ? 'Оглавление' : 'Читать') + ' <span class="arrow" aria-hidden="true">→</span>' +
          '</a>' +
          '<button class="nav-toggle" type="button" aria-label="Открыть меню" aria-expanded="false" aria-controls="mobile-nav">' +
            '<span></span><span></span><span></span>' +
          '</button>' +
        '</div>' +
      '</div>' +
      '<nav class="mobile-nav" id="mobile-nav" aria-label="Мобильная навигация">' +
        navItems.map(function (item) {
          return '<a href="' + item[0] + '">' + item[1] + '<span class="mob-num">→</span></a>';
        }).join('') +
        '<a href="glava-1.html">Начать чтение<span class="mob-num">I</span></a>' +
      '</nav>';

    const toggle = slot.querySelector('.nav-toggle');
    toggle.addEventListener('click', function () {
      const open = slot.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    });
  }

  function renderFooter() {
    const slot = document.getElementById('site-footer');
    if (!slot) return;
    slot.className = 'site-footer';
    slot.innerHTML =
      '<div class="wrap">' +
        '<div class="footer-grid">' +
          '<div class="footer-brand">' +
            '<a class="brand" href="index.html" aria-label="Читальня — на главную">' +
              '<span class="brand-mark" aria-hidden="true">Ч</span>' +
              '<span class="brand-text"><span class="brand-name">Читальня</span><span class="brand-sub">архив повестей</span></span>' +
            '</a>' +
            '<p class="footer-about">Издание одной повести. Десять глав, ключевые сцены, герои и история текста — для неспешного чтения.</p>' +
          '</div>' +
          '<div class="footer-col">' +
            '<h3>Издание</h3>' +
            '<a href="glava-1.html">Начать чтение</a>' +
            '<a href="index.html#oglavlenie">Оглавление</a>' +
            '<a href="personazhi.html">Герои и места</a>' +
            '<a href="posleslovie.html">Послесловие</a>' +
          '</div>' +
          '<div class="footer-col">' +
            '<h3>Книга</h3>' +
            '<a href="o-knige.html">О повести</a>' +
            '<a href="o-knige.html#history">История создания</a>' +
            '<a href="o-knige.html#themes">Темы и мотивы</a>' +
            '<a href="o-knige.html#author">Роберт Льюис Стивенсон</a>' +
          '</div>' +
          '<div class="footer-col">' +
            '<h3>О тексте</h3>' +
            '<p>Подробный редакционный пересказ по главам с ключевыми сценами и заметками. Не является полным текстом романа; цитаты приведены в редакционном изложении. Оригинал Р. Л. Стивенсона находится в общественном достоянии.</p>' +
          '</div>' +
        '</div>' +
        '<div class="footer-bottom">' +
          '<span>© <span id="year">2026</span> Читальня <span class="dot"></span> Литературный архив</span>' +
          '<span>Роберт Льюис Стивенсон <span class="dot"></span> 1850–1894</span>' +
        '</div>' +
      '</div>';
    const year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();
  }

  /* ---------- Главная ---------- */

  function initHome() {
    const list = document.getElementById('chapter-list');
    if (!list) return;
    const read = getRead();
    const positions = getPositions();
    const last = readStore(KEYS.last, null);

    list.innerHTML = CHAPTERS.map(function (ch) {
      const isRead = Boolean(read[ch.n]);
      return '<a class="chapter-row" href="' + ch.file + '" aria-label="Глава ' + ch.roman + ': ' + ch.title + '">' +
        '<span class="chapter-num">' + ch.roman + '</span>' +
        '<span class="chapter-row-main"><span class="chapter-row-title">' + ch.title + '</span>' +
          '<span class="chapter-row-desc">' + ch.summary + '</span>' +
        '</span>' +
        '<span class="chapter-row-time' + (isRead ? ' is-read' : '') + '">' + (isRead ? '✓ прочитано' : ch.minutes + ' мин') + '</span>' +
        '<span class="chapter-row-arrow" aria-hidden="true">→</span>' +
      '</a>';
    }).join('') +
      '<a class="chapter-row chapter-row-afterword" href="posleslovie.html" aria-label="Послесловие: судьба текста">' +
        '<span class="chapter-num">❧</span>' +
        '<span class="chapter-row-main"><span class="chapter-row-title">Послесловие. Судьба текста</span>' +
          '<span class="chapter-row-desc">Публикация, сценические версии и культурное наследие повести.</span>' +
        '</span>' +
        '<span class="chapter-row-time">послесловие</span>' +
        '<span class="chapter-row-arrow" aria-hidden="true">→</span>' +
      '</a>';

    const count = readCount();
    const statusText = document.getElementById('read-status-text');
    if (statusText) statusText.innerHTML = '<strong>' + count + '</strong> из 10 прочитано';
    const bar = document.getElementById('home-status-bar');
    if (bar) bar.style.width = (count / CHAPTERS.length * 100) + '%';

    const continueLink = document.getElementById('continue-link');
    if (continueLink) {
      let target = null;
      if (last && last.chapter) {
        const found = CHAPTERS.filter(function (ch) { return ch.n === Number(last.chapter); })[0];
        if (found) target = found;
      }
      if (!target) {
        const firstUnread = CHAPTERS.filter(function (ch) { return !read[ch.n]; })[0];
        if (firstUnread && count > 0) target = firstUnread;
      }
      if (target) {
        continueLink.href = target.file + '#resume';
        continueLink.innerHTML = 'Продолжить · глава ' + target.roman + ' <span aria-hidden="true">→</span>';
        continueLink.hidden = false;
      }
    }

    const heroContinue = document.getElementById('hero-continue');
    if (heroContinue && positions) {
      const key = Object.keys(positions).filter(function (k) { return positions[k] > 3; }).pop();
      if (key) {
        const found = CHAPTERS.filter(function (ch) { return ch.n === Number(key); })[0];
        if (found) {
          heroContinue.href = found.file + '#resume';
          heroContinue.textContent = 'Продолжить чтение';
          heroContinue.hidden = false;
        }
      }
    }
  }

  /* ---------- Чтение ---------- */

  function initReader() {
    const n = Number(document.body.getAttribute('data-chapter'));
    const chapter = CHAPTERS.filter(function (ch) { return ch.n === n; })[0];
    if (!chapter) return;

    const index = CHAPTERS.indexOf(chapter);
    const prev = index > 0 ? CHAPTERS[index - 1] : { file: 'index.html', title: 'Об издании и обложка', label: 'К обложке' };
    const next = index < CHAPTERS.length - 1 ? CHAPTERS[index + 1] : { file: 'posleslovie.html', title: 'Судьба текста', label: 'Послесловие' };

    document.body.setAttribute('data-chapter-title', chapter.title);
    writeStore(KEYS.last, { chapter: chapter.n, title: chapter.title, file: chapter.file, at: Date.now() });

    buildAside(chapter, prev, next);
    buildChapterNav(prev, next);
    buildDrawer();
    initReaderToolbar(chapter, prev, next);
    initReadingProgress(chapter);
    initMarkRead(chapter);
    restorePosition(chapter);

    const tocToggle = document.getElementById('toc-toggle');
    const aside = document.getElementById('reader-aside');
    if (tocToggle && aside) {
      tocToggle.setAttribute('aria-label', 'Открыть оглавление');
      tocToggle.addEventListener('click', function () {
        const open = aside.classList.toggle('is-open');
        tocToggle.setAttribute('aria-expanded', String(open));
        tocToggle.setAttribute('aria-label', open ? 'Закрыть оглавление' : 'Открыть оглавление');
      });
    }
  }

  function buildAside(chapter, prev, next) {
    const aside = document.getElementById('reader-aside');
    if (!aside) return;
    const read = getRead();
    aside.innerHTML =
      '<div class="aside-book">' +
        '<a class="aside-cover" href="index.html" aria-label="К обложке издания"></a>' +
        '<div class="aside-book-info">' +
          '<a class="aside-book-title" href="index.html">Странная история доктора Джекила и мистера Хайда</a>' +
          '<div class="aside-book-author">Р. Л. Стивенсон · издание-путеводитель</div>' +
        '</div>' +
      '</div>' +
      '<div class="aside-section-label"><span>Оглавление</span><a href="index.html#oglavlenie">все главы</a></div>' +
      '<ol class="reader-toc">' +
        CHAPTERS.map(function (ch) {
          return '<li class="' + (read[ch.n] ? 'is-read' : '') + '"><a href="' + ch.file + '"' +
            (ch.n === chapter.n ? ' aria-current="true"' : '') + '>' +
            '<span class="toc-num">' + ch.roman + '</span><span>' + ch.title + '</span>' +
            '<span class="toc-check" aria-hidden="true">✓</span></a></li>';
        }).join('') +
      '</ol>' +
      '<div class="side-progress">' +
        '<span id="side-progress-text">Прочитано ' + readCount() + ' из 10</span>' +
        '<div class="status-bar"><span id="side-progress-bar" style="width:' + (readCount() / 10 * 100) + '%"></span></div>' +
      '</div>' +
      '<div class="side-links">' +
        '<a href="personazhi.html">Герои и места →</a>' +
        '<a href="o-knige.html">О повести →</a>' +
        '<a href="posleslovie.html">Послесловие →</a>' +
      '</div>';
  }

  function buildChapterNav(prev, next) {
    const slot = document.getElementById('chapter-nav');
    if (!slot) return;
    const prevTitle = prev.title;
    const nextTitle = next.title;
    slot.innerHTML =
      '<a class="chapter-nav-card prev" href="' + prev.file + '">' +
        '<span class="chapter-nav-label">← Предыдущая' + (prev.n ? ' · глава ' + prev.roman : '') + '</span>' +
        '<span class="chapter-nav-title">' + prevTitle + '</span>' +
      '</a>' +
      '<a class="chapter-nav-card next" href="' + next.file + '">' +
        '<span class="chapter-nav-label">' + (next.n ? 'Глава ' + next.roman : next.label || 'Далее') + ' · следующая →</span>' +
        '<span class="chapter-nav-title">' + nextTitle + '</span>' +
      '</a>';
  }

  function buildDrawer() {
    if (document.getElementById('settings-drawer')) return;
    document.body.insertAdjacentHTML('beforeend',
      '<div class="drawer-overlay" id="drawer-overlay"></div>' +
      '<aside class="settings-drawer" id="settings-drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title" aria-hidden="true">' +
        '<div class="drawer-head">' +
          '<h2 id="drawer-title">Вид чтения</h2>' +
          '<button class="drawer-close" type="button" aria-label="Закрыть настройки">×</button>' +
        '</div>' +
        '<div class="drawer-body">' +
          '<div class="setting-group">' +
            '<div class="setting-label">Тема <span>бумага, сепия или ночь</span></div>' +
            '<div class="theme-options">' +
              '<button class="theme-swatch" type="button" data-theme-option="paper"><i></i>Бумага</button>' +
              '<button class="theme-swatch" type="button" data-theme-option="sepia"><i></i>Сепия</button>' +
              '<button class="theme-swatch" type="button" data-theme-option="night"><i></i>Ночь</button>' +
            '</div>' +
          '</div>' +
          '<div class="setting-group">' +
            '<div class="setting-label">Размер шрифта <span id="font-scale-display">100%</span></div>' +
            '<div class="font-controls">' +
              '<button class="font-btn" type="button" id="font-minus" aria-label="Уменьшить шрифт">А−</button>' +
              '<span class="font-scale-display">Основной текст</span>' +
              '<button class="font-btn" type="button" id="font-plus" aria-label="Увеличить шрифт">А+</button>' +
            '</div>' +
          '</div>' +
          '<div class="setting-group">' +
            '<div class="setting-label">Гарнитура</div>' +
            '<div class="type-toggle">' +
              '<button type="button" data-family="serif">Антиква</button>' +
              '<button type="button" data-family="sans">Гротеск</button>' +
            '</div>' +
          '</div>' +
            '<div class="setting-group">' +
            '<div class="setting-label">Сохранение прогресса</div>' +
            '<p class="drawer-note">Прогресс, закладки и настройки сохраняются в вашем браузере и остаются доступными при следующем визите.</p>' +
            '<button class="reset-btn" type="button" id="reset-settings">Сбросить настройки вида</button>' +
          '</div>' +
          '<p class="drawer-note">Клавиши Alt + ← и Alt + → переключают главы. Клавиша Esc закрывает эту панель.</p>' +
        '</div>' +
      '</aside>');

    const drawer = document.getElementById('settings-drawer');
    const overlay = document.getElementById('drawer-overlay');
    const openBtns = document.querySelectorAll('[data-open-settings]');

    function openDrawer() {
      drawer.classList.add('is-open');
      overlay.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      syncDrawer();
      const closeBtn = drawer.querySelector('.drawer-close');
      if (closeBtn) closeBtn.focus();
    }
    function closeDrawer() {
      drawer.classList.remove('is-open');
      overlay.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
    openBtns.forEach(function (btn) { btn.addEventListener('click', openDrawer); });
    overlay.addEventListener('click', closeDrawer);
    drawer.querySelector('.drawer-close').addEventListener('click', closeDrawer);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) closeDrawer();
    });

    drawer.querySelectorAll('[data-theme-option]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        settings.theme = btn.getAttribute('data-theme-option');
        saveSettings();
        syncDrawer();
      });
    });
    drawer.querySelectorAll('[data-family]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        settings.family = btn.getAttribute('data-family');
        saveSettings();
        syncDrawer();
      });
    });
    document.getElementById('font-minus').addEventListener('click', function () {
      settings.font = Math.max(0, settings.font - 1);
      saveSettings();
      syncDrawer();
    });
    document.getElementById('font-plus').addEventListener('click', function () {
      settings.font = Math.min(FONT_STEPS.length - 1, settings.font + 1);
      saveSettings();
      syncDrawer();
    });
    document.getElementById('reset-settings').addEventListener('click', function () {
      settings = Object.assign({}, DEFAULT_SETTINGS);
      saveSettings();
      syncDrawer();
    });
    syncDrawer();
  }

  function syncDrawer() {
    document.querySelectorAll('[data-theme-option]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-theme-option') === settings.theme);
    });
    document.querySelectorAll('[data-family]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-family') === settings.family);
    });
    const display = document.getElementById('font-scale-display');
    if (display) display.textContent = FONT_LABELS[settings.font];
    const minus = document.getElementById('font-minus');
    const plus = document.getElementById('font-plus');
    if (minus) minus.disabled = settings.font === 0;
    if (plus) plus.disabled = settings.font === FONT_STEPS.length - 1;
  }

  function initReaderToolbar(chapter, prev, next) {
    const bookmarkBtn = document.getElementById('bookmark-btn');
    function syncBookmark() {
      if (!bookmarkBtn) return;
      const marked = getBookmarks().indexOf(chapter.n) > -1;
      bookmarkBtn.classList.toggle('is-active', marked);
      bookmarkBtn.setAttribute('aria-pressed', String(marked));
      const label = bookmarkBtn.querySelector('.tool-label');
      if (label) label.textContent = marked ? 'В закладках' : 'В закладки';
      const heart = bookmarkBtn.querySelector('.bookmark-heart');
      if (heart) heart.textContent = marked ? '◆' : '◇';
    }
    if (bookmarkBtn) {
      bookmarkBtn.addEventListener('click', function () {
        const marks = getBookmarks();
        const pos = marks.indexOf(chapter.n);
        if (pos > -1) marks.splice(pos, 1);
        else marks.push(chapter.n);
        writeStore(KEYS.bookmarks, marks);
        syncBookmark();
      });
      syncBookmark();
    }
    document.addEventListener('keydown', function (e) {
      if (!e.altKey) return;
      if (e.key === 'ArrowLeft') window.location.href = prev.file;
      if (e.key === 'ArrowRight') window.location.href = next.file;
    });
  }

  function initReadingProgress(chapter) {
    const bar = document.querySelector('.reading-progress span');
    const toTop = document.querySelector('.to-top');
    let ticking = false;
    let currentPct = 0;
    let lastSavedAt = 0;

    function update() {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const raw = max > 0 ? (window.scrollY / max) * 100 : 100;
      currentPct = Math.min(100, Math.max(0, raw));
      if (bar) bar.style.width = currentPct + '%';
      if (toTop) toTop.classList.toggle('is-visible', window.scrollY > 600);

      if (currentPct > 2 && Date.now() - lastSavedAt > 700) {
        const positions = getPositions();
        positions[chapter.n] = Math.round(currentPct);
        writeStore(KEYS.positions, positions);
        writeStore(KEYS.last, { chapter: chapter.n, title: chapter.title, file: chapter.file, at: Date.now() });
        lastSavedAt = Date.now();
      }
      if (currentPct >= 88) setRead(chapter.n, true);
      ticking = false;
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();

    if (toTop) {
      toTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  function setRead(n, silent) {
    const read = getRead();
    if (read[n]) return;
    read[n] = 100;
    writeStore(KEYS.read, read);
    updateReadUI(n);
    if (!silent) {
      const btn = document.querySelector('[data-mark-read]');
      if (btn) {
        btn.textContent = '✓ Прочитано';
        btn.classList.add('is-active');
        btn.disabled = true;
      }
    }
  }

  function updateReadUI(n) {
    const read = getRead();
    const count = readCount();
    const li = document.querySelector('.reader-toc li:nth-child(' + n + ')');
    if (li) li.classList.toggle('is-read', Boolean(read[n]));
    const sideText = document.getElementById('side-progress-text');
    if (sideText) sideText.textContent = 'Прочитано ' + count + ' из 10';
    const sideBar = document.getElementById('side-progress-bar');
    if (sideBar) sideBar.style.width = (count / 10 * 100) + '%';
    const btn = document.querySelector('[data-mark-read]');
    if (btn && read[n]) {
      btn.textContent = '✓ Прочитано';
      btn.classList.add('is-active');
      btn.disabled = true;
    }
  }

  function initMarkRead(chapter) {
    const btn = document.querySelector('[data-mark-read]');
    if (!btn) return;
    if (getRead()[chapter.n]) {
      btn.textContent = '✓ Прочитано';
      btn.classList.add('is-active');
      btn.disabled = true;
    }
    btn.addEventListener('click', function () {
      setRead(chapter.n, false);
    });
  }

  function restorePosition(chapter) {
    if (window.location.hash !== '#resume') return;
    const positions = getPositions();
    const pct = Number(positions[chapter.n]);
    if (!pct || pct < 3) return;
    window.setTimeout(function () {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      window.scrollTo({ top: Math.max(0, max * (pct / 100)), behavior: 'auto' });
    }, 140);
  }

  /* ---------- Внутренние страницы ---------- */

  function initInfoRail() {
    const rail = document.querySelector('.info-rail nav');
    if (!rail) return;
    const links = Array.prototype.slice.call(rail.querySelectorAll('a[href^="#"]'));
    const sections = links.map(function (a) {
      return document.querySelector(a.getAttribute('href'));
    }).filter(Boolean);
    if (!sections.length) return;
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          links.forEach(function (a) {
            a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id);
          });
        });
      }, { rootMargin: '-15% 0px -70% 0px', threshold: 0 });
      sections.forEach(function (s) { observer.observe(s); });
    }
    links.forEach(function (a) {
      a.addEventListener('click', function () {
        links.forEach(function (l) { l.classList.remove('is-active'); });
        a.classList.add('is-active');
      });
    });
  }

  /* ---------- Запуск ---------- */

  document.addEventListener('DOMContentLoaded', function () {
    loadSettings();
    renderHeader();
    renderFooter();
    initHome();
    initReader();
    initInfoRail();
  });

  window.Chitalnya = {
    chapters: CHAPTERS,
    getRead: getRead,
    readCount: readCount,
    getBookmarks: getBookmarks,
    settings: function () { return Object.assign({}, settings); }
  };
})();
