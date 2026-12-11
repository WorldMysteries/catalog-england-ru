/* ==========================================================================
   Возвращение в Брайдсхед — автономный сценарий чтения
   ========================================================================== */
(function () {
  'use strict';

  var STORAGE_PREFS = 'brideshead_prefs_v1';
  var STORAGE_STATE = 'brideshead_state_v1';

  var DEFAULTS = {
    theme: 'paper',
    font: 'serif',
    size: 18.5,
    leading: 1.78,
    measure: 66,
    align: 'left',
    indent: 'on'
  };

  var CHAPTERS = [
    { href: 'prolog.html', group: 'prolog', groupLabel: 'Пролог', short: 'Пролог', title: 'Пролог. Возвращение в Брайдсхед', sub: 'Военный лагерь, ночной марш и негасимая лампада в часовне', mins: 6 },

    { href: 'b1-glava-1.html', group: 'b1', groupLabel: 'Книга I · Et in Arcadia ego', short: 'I · 1', title: 'Глава 1. Встреча с Себастьяном Флайтом', sub: 'Оксфорд, завтрак с Энтони Бланшем и первый приезд в Брайдсхед', mins: 8 },
    { href: 'b1-glava-2.html', group: 'b1', groupLabel: 'Книга I · Et in Arcadia ego', short: 'I · 2', title: 'Глава 2. Ремонстрация кузена Джаспера', sub: 'Предостережение против обаяния и воскресное утро в Оксфорде', mins: 7 },
    { href: 'b1-glava-3.html', group: 'b1', groupLabel: 'Книга I · Et in Arcadia ego', short: 'I · 3', title: 'Глава 3. Мой отец дома; леди Джулия', sub: 'Поединок учтивости в Лондоне и долгое лето в имении', mins: 7 },
    { href: 'b1-glava-4.html', group: 'b1', groupLabel: 'Книга I · Et in Arcadia ego', short: 'I · 4', title: 'Глава 4. Себастьян дома; Венеция', sub: 'Палаццо лорда Марчмейна, Кара и золотой август на лагуне', mins: 7 },
    { href: 'b1-glava-5.html', group: 'b1', groupLabel: 'Книга I · Et in Arcadia ego', short: 'I · 5', title: 'Глава 5. Осень в Оксфорде', sub: 'Рекс Моттрем, мистер Сэмграсс и Себастьян contra mundum', mins: 8 },

    { href: 'b2-glava-1.html', group: 'b2', groupLabel: 'Книга II · Опустевший Брайдсхед', short: 'II · 1', title: 'Глава 1. Разоблачение Сэмграсса и Рекса', sub: 'Охота в Брайдсхеде, Рождество и разрыв с леди Марчмейн', mins: 8 },
    { href: 'b2-glava-2.html', group: 'b2', groupLabel: 'Книга II · Опустевший Брайдсхед', short: 'II · 2', title: 'Глава 2. Джулия и Рекс', sub: 'Катехизация у отца Моубрея и свадьба в Савойской часовне', mins: 7 },
    { href: 'b2-glava-3.html', group: 'b2', groupLabel: 'Книга II · Опустевший Брайдсхед', short: 'II · 3', title: 'Глава 3. Прощание с Марчмейн-хаусом', sub: 'Всеобщая стачка, Фес и четыре последних полотна в Лондоне', mins: 8 },

    { href: 'b3-glava-1.html', group: 'b3', groupLabel: 'Книга III · Рывок за нить', short: 'III · 1', title: 'Глава 1. Сироты бури', sub: 'Десять лет спустя: Селия, океанский лайнер и шторм в Атлантике', mins: 8 },
    { href: 'b3-glava-2.html', group: 'b3', groupLabel: 'Книга III · Рывок за нить', short: 'III · 2', title: 'Глава 2. Вернисаж; Рекс дома', sub: 'Выставка в Лондоне, суд Энтони Бланша и вечера перед войной', mins: 7 },
    { href: 'b3-glava-3.html', group: 'b3', groupLabel: 'Книга III · Рывок за нить', short: 'III · 3', title: 'Глава 3. Фонтан', sub: 'Женитьба Брайди, упрёк в «жизни во грехе» и срыв у воды', mins: 7 },
    { href: 'b3-glava-4.html', group: 'b3', groupLabel: 'Книга III · Рывок за нить', short: 'III · 4', title: 'Глава 4. Себастьян contra mundum', sub: 'Рассказ Корделии о монастыре под Карфагеном и судьбе брата', mins: 7 },
    { href: 'b3-glava-5.html', group: 'b3', groupLabel: 'Книга III · Рывок за нить', short: 'III · 5', title: 'Глава 5. Смерть в Китайской гостиной', sub: 'Возвращение лорда Марчмейна, знамение креста и прощание с Джулией', mins: 9 },

    { href: 'epilog.html', group: 'epilog', groupLabel: 'Эпилог', short: 'Эпилог', title: 'Эпилог. Возвращение в Брайдсхед', sub: 'Весеннее утро, няня Хокинс и неугасимый огонь перед алтарём', mins: 6 }
  ];

  var REFS = [
    { href: 'index.html', title: 'Оглавление' },
    { href: 'personazhi.html', title: 'Герои и места' },
    { href: 'hronologiya.html', title: 'Хронология' },
    { href: 'o-romane.html', title: 'О романе' }
  ];

  function loadJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return clone(fallback);
      var parsed = JSON.parse(raw);
      return Object.assign(clone(fallback), parsed);
    } catch (e) {
      return clone(fallback);
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* Хранилище может быть недоступно в приватном режиме */
    }
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function currentFile() {
    var path = (window.location.pathname || '').split('/').pop();
    if (!path || path.indexOf('.') === -1) return 'index.html';
    return decodeURIComponent(path);
  }

  var pageFile = document.body.getAttribute('data-page') || currentFile();
  var chapterIndex = CHAPTERS.findIndex(function (c) { return c.href === pageFile; });
  var isChapter = chapterIndex !== -1;

  var prefs = loadJSON(STORAGE_PREFS, DEFAULTS);
  var state = loadJSON(STORAGE_STATE, {
    read: [],
    positions: {},
    bookmarks: [],
    last: null
  });
  if (!Array.isArray(state.read)) state.read = [];
  if (!Array.isArray(state.bookmarks)) state.bookmarks = [];
  if (!state.positions || typeof state.positions !== 'object') state.positions = {};

  function applyPrefs() {
    var root = document.documentElement;
    root.setAttribute('data-theme', prefs.theme);
    root.setAttribute('data-font', prefs.font);
    root.setAttribute('data-align', prefs.align);
    root.setAttribute('data-indent', prefs.indent);
    root.style.setProperty('--reader-size', prefs.size + 'px');
    root.style.setProperty('--reader-leading', String(prefs.leading));
    root.style.setProperty('--reader-measure', prefs.measure + 'ch');
  }

  applyPrefs();

  /* Toast */
  var toastEl = null;
  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 2200);
  }

  /* Построение интерфейса верхней панели, выдвижного оглавления и настроек */
  function buildChrome() {
    var track = document.createElement('div');
    track.className = 'progress-track';
    track.innerHTML = '<div class="progress-fill" id="progressFill"></div>';
    document.body.prepend(track);

    var posText = '';
    if (isChapter) {
      posText = CHAPTERS[chapterIndex].short + ' · ' + (chapterIndex + 1) + ' из ' + CHAPTERS.length;
    } else if (pageFile === 'personazhi.html') {
      posText = 'Словарь героев и мест';
    } else if (pageFile === 'hronologiya.html') {
      posText = 'Хронология';
    } else if (pageFile === 'o-romane.html') {
      posText = 'О романе';
    } else {
      posText = 'Ивлин Во · 1945';
    }

    var existingBar = document.querySelector('.site-bar');
    var bar = existingBar || document.createElement('header');
    bar.className = 'site-bar';
    bar.innerHTML =
      '<div class="site-bar-inner">' +
        '<div class="bar-left">' +
          '<button type="button" class="bar-btn" id="openDrawerBtn" aria-label="Открыть оглавление и закладки" aria-controls="readerDrawer" aria-expanded="false" title="Оглавление и закладки (M)">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="16" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>' +
            '<span class="bar-btn-label">Оглавление</span>' +
          '</button>' +
          '<a class="brand-link" href="index.html"><span class="brand-mark" aria-hidden="true">❦</span>Возвращение в Брайдсхед</a>' +
          '<span class="bar-pos">' + escapeHTML(posText) + '</span>' +
        '</div>' +
        '<nav class="bar-nav" aria-label="Инструменты издания">' +
          '<a class="bar-link hide-sm" href="personazhi.html"' + (pageFile === 'personazhi.html' ? ' aria-current="page"' : '') + '>Герои</a>' +
          '<a class="bar-link hide-sm" href="hronologiya.html"' + (pageFile === 'hronologiya.html' ? ' aria-current="page"' : '') + '>Хронология</a>' +
          '<a class="bar-link hide-sm" href="o-romane.html"' + (pageFile === 'o-romane.html' ? ' aria-current="page"' : '') + '>О романе</a>' +
          (isChapter ? (
            '<button type="button" class="bar-btn" id="bookmarkBtn" aria-pressed="false" title="Закладка (B)">' +
              '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4V4z"/></svg>' +
              '<span class="bar-btn-label">Закладка</span>' +
            '</button>'
          ) : '') +
          '<button type="button" class="bar-btn" id="openSettingsBtn" aria-expanded="false" aria-controls="settingsPop" title="Настройки вида (S)">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.6 1.6 0 0 0 .32 1.76l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.6 1.6 0 0 0-1.76-.32 1.6 1.6 0 0 0-1 1.46V21a2 2 0 1 1-4 0v-.09a1.6 1.6 0 0 0-1-1.46 1.6 1.6 0 0 0-1.76.32l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.6 1.6 0 0 0 .32-1.76 1.6 1.6 0 0 0-1.46-1H3a2 2 0 1 1 0-4h.09a1.6 1.6 0 0 0 1.46-1 1.6 1.6 0 0 0-.32-1.76l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.6 1.6 0 0 0 1.76.32h.01a1.6 1.6 0 0 0 1-1.46V3a2 2 0 1 1 4 0v.09a1.6 1.6 0 0 0 1 1.46 1.6 1.6 0 0 0 1.76-.32l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.6 1.6 0 0 0-.32 1.76v.01a1.6 1.6 0 0 0 1.46 1H21a2 2 0 1 1 0 4h-.09a1.6 1.6 0 0 0-1.46 1z"/></svg>' +
            '<span class="bar-btn-label">Вид</span>' +
          '</button>' +
          (isChapter ? (
            '<button type="button" class="bar-btn" id="focusBtn" aria-pressed="false" title="Режим фокуса (F)">' +
              '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4"/></svg>' +
            '</button>'
          ) : '') +
        '</nav>' +
      '</div>';
    if (!existingBar) {
      track.after(bar);
    }

    var backdrop = document.createElement('div');
    backdrop.className = 'backdrop';
    backdrop.id = 'drawerBackdrop';
    document.body.appendChild(backdrop);

    var drawer = document.createElement('aside');
    drawer.className = 'drawer';
    drawer.id = 'readerDrawer';
    drawer.setAttribute('aria-label', 'Оглавление и закладки');
    drawer.innerHTML =
      '<div class="drawer-head">' +
        '<h2 class="drawer-title">Навигация</h2>' +
        '<button type="button" class="icon-close" id="closeDrawerBtn" aria-label="Закрыть">&times;</button>' +
      '</div>' +
      '<div class="drawer-tabs" role="tablist">' +
        '<button type="button" class="drawer-tab is-active" role="tab" aria-selected="true" data-tab="toc">Оглавление</button>' +
        '<button type="button" class="drawer-tab" role="tab" aria-selected="false" data-tab="bm" id="bmTabBtn">Закладки</button>' +
      '</div>' +
      '<div class="drawer-body" id="drawerBody"></div>';
    document.body.appendChild(drawer);

    var pop = document.createElement('div');
    pop.className = 'settings-pop';
    pop.id = 'settingsPop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', 'Настройки чтения');
    pop.innerHTML =
      '<div class="set-row">' +
        '<div class="set-label"><span>Бумага и свет</span></div>' +
        '<div class="theme-grid">' +
          '<button type="button" class="theme-btn" data-set-theme="paper"><span class="swatch swatch-paper"></span>Бумага</button>' +
          '<button type="button" class="theme-btn" data-set-theme="sepia"><span class="swatch swatch-sepia"></span>Сепия</button>' +
          '<button type="button" class="theme-btn" data-set-theme="dusk"><span class="swatch swatch-dusk"></span>Сумерки</button>' +
          '<button type="button" class="theme-btn" data-set-theme="night"><span class="swatch swatch-night"></span>Ночь</button>' +
        '</div>' +
      '</div>' +
      '<div class="set-row">' +
        '<div class="set-label"><span>Размер шрифта</span></div>' +
        '<div class="size-ctrl">' +
          '<button type="button" id="fontDec" aria-label="Уменьшить шрифт">A−</button>' +
          '<span id="fontVal">' + prefs.size + ' px</span>' +
          '<button type="button" id="fontInc" aria-label="Увеличить шрифт">A+</button>' +
        '</div>' +
      '</div>' +
      '<div class="set-row">' +
        '<div class="set-label"><span>Гарнитура</span></div>' +
        '<div class="seg">' +
          '<button type="button" data-set-font="serif">Антиква</button>' +
          '<button type="button" data-set-font="sans">Гротеск</button>' +
        '</div>' +
      '</div>' +
      '<div class="set-row">' +
        '<div class="set-label"><span>Межстрочье</span></div>' +
        '<div class="seg">' +
          '<button type="button" data-set-leading="1.58">Плотно</button>' +
          '<button type="button" data-set-leading="1.78">Книжное</button>' +
          '<button type="button" data-set-leading="1.96">Свободно</button>' +
        '</div>' +
      '</div>' +
      '<div class="set-row">' +
        '<div class="set-label"><span>Ширина строки</span></div>' +
        '<div class="seg">' +
          '<button type="button" data-set-measure="58">Узко</button>' +
          '<button type="button" data-set-measure="66">Средне</button>' +
          '<button type="button" data-set-measure="76">Широко</button>' +
        '</div>' +
      '</div>' +
      '<div class="set-row">' +
        '<div class="set-label"><span>Выравнивание и абзац</span></div>' +
        '<div class="seg" style="margin-bottom:6px">' +
          '<button type="button" data-set-align="left">По левому</button>' +
          '<button type="button" data-set-align="justify">По ширине</button>' +
        '</div>' +
        '<div class="seg">' +
          '<button type="button" data-set-indent="on">С красной строкой</button>' +
          '<button type="button" data-set-indent="off">С отступом</button>' +
        '</div>' +
      '</div>' +
      '<div class="set-row">' +
        '<button type="button" class="set-reset" id="resetPrefsBtn">Вернуть книжные настройки</button>' +
      '</div>';
    document.body.appendChild(pop);

    wireChrome(drawer, backdrop, pop);
  }

  var activeTab = 'toc';

  function renderDrawer() {
    var body = document.getElementById('drawerBody');
    var bmTab = document.getElementById('bmTabBtn');
    if (!body) return;
    if (bmTab) {
      bmTab.textContent = state.bookmarks.length
        ? 'Закладки (' + state.bookmarks.length + ')'
        : 'Закладки';
    }

    if (activeTab === 'toc') {
      var readCount = state.read.length;
      var pct = Math.round((readCount / CHAPTERS.length) * 100);
      var out =
        '<div class="drawer-progress">' +
          '<span>Прочитано ' + readCount + ' из ' + CHAPTERS.length + '</span>' +
          '<div class="toc-meter"><div class="toc-meter-fill" style="width:' + pct + '%"></div></div>' +
        '</div>';

      var lastGroup = '';
      CHAPTERS.forEach(function (ch) {
        if (ch.group !== lastGroup) {
          out += '<div class="drawer-group-label">' + escapeHTML(ch.groupLabel) + '</div>';
          lastGroup = ch.group;
        }
        var isCurr = ch.href === pageFile;
        var isDone = state.read.indexOf(ch.href) !== -1;
        out +=
          '<a class="drawer-link' + (isCurr ? ' is-current' : '') + '" href="' + ch.href + '">' +
            '<span>' + escapeHTML(ch.title) + '</span>' +
            (isDone ? '<span class="drawer-mark" title="Прочитано">✓</span>' : '') +
          '</a>';
      });

      out += '<div class="drawer-group-label">Издание</div>';
      REFS.forEach(function (r) {
        var isCurr = r.href === pageFile;
        out +=
          '<a class="drawer-link' + (isCurr ? ' is-current' : '') + '" href="' + r.href + '">' +
            '<span>' + escapeHTML(r.title) + '</span>' +
          '</a>';
      });
      body.innerHTML = out;
    } else {
      if (!state.bookmarks.length) {
        body.innerHTML =
          '<div class="bm-empty">' +
            'Закладок пока нет.<br><br>' +
            'Откройте любую главу и нажмите «Закладка» на верхней панели (или клавишу <kbd>B</kbd>), чтобы сохранить текущее место.' +
          '</div>';
        return;
      }
      var items = state.bookmarks.slice().sort(function (a, b) {
        return (b.savedAt || 0) - (a.savedAt || 0);
      });
      body.innerHTML = items.map(function (bm) {
        return (
          '<div class="bm-item">' +
            '<div class="bm-row">' +
              '<a class="bm-link" href="' + bm.href + '#bm=' + Math.round(bm.ratio * 1000) + '">' + escapeHTML(bm.title) + '</a>' +
              '<button type="button" class="bm-del" data-del-bm="' + escapeHTML(bm.href) + '" aria-label="Удалить закладку">&times;</button>' +
            '</div>' +
            '<p class="bm-excerpt">' + Math.round(bm.ratio * 100) + '% · ' + escapeHTML(bm.excerpt || 'Начало страницы') + '</p>' +
          '</div>'
        );
      }).join('');

      body.querySelectorAll('[data-del-bm]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var target = btn.getAttribute('data-del-bm');
          state.bookmarks = state.bookmarks.filter(function (b) { return b.href !== target; });
          saveJSON(STORAGE_STATE, state);
          renderDrawer();
          syncBookmarkBtn();
          showToast('Закладка удалена');
        });
      });
    }
  }

  function syncSettingsUI(pop) {
    var val = pop.querySelector('#fontVal');
    if (val) val.textContent = prefs.size.toFixed(prefs.size % 1 === 0 ? 0 : 1) + ' px';

    pop.querySelectorAll('[data-set-theme]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-set-theme') === prefs.theme);
    });
    pop.querySelectorAll('[data-set-font]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-set-font') === prefs.font);
    });
    pop.querySelectorAll('[data-set-leading]').forEach(function (b) {
      b.classList.toggle('is-active', parseFloat(b.getAttribute('data-set-leading')) === prefs.leading);
    });
    pop.querySelectorAll('[data-set-measure]').forEach(function (b) {
      b.classList.toggle('is-active', parseInt(b.getAttribute('data-set-measure'), 10) === prefs.measure);
    });
    pop.querySelectorAll('[data-set-align]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-set-align') === prefs.align);
    });
    pop.querySelectorAll('[data-set-indent]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-set-indent') === prefs.indent);
    });
  }

  function currentScrollRatio() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (max <= 0) return 0;
    return Math.max(0, Math.min(1, window.scrollY / max));
  }

  function nearestParagraphExcerpt() {
    var paras = document.querySelectorAll('.prose p');
    var targetY = window.scrollY + 110;
    var best = null;
    for (var i = 0; i < paras.length; i++) {
      var rect = paras[i].getBoundingClientRect();
      var top = rect.top + window.scrollY;
      if (top <= targetY) best = paras[i];
      else {
        if (!best) best = paras[i];
        break;
      }
    }
    if (!best) return '';
    var text = best.textContent.replace(/\s+/g, ' ').trim();
    return text.length > 96 ? text.slice(0, 95).replace(/\s+\S*$/, '') + '…' : text;
  }

  function syncBookmarkBtn() {
    var btn = document.getElementById('bookmarkBtn');
    if (!btn) return;
    var exists = state.bookmarks.some(function (b) { return b.href === pageFile; });
    btn.setAttribute('aria-pressed', exists ? 'true' : 'false');
    btn.classList.toggle('is-bookmarked', exists);
  }

  function toggleBookmark() {
    if (!isChapter) return;
    var ch = CHAPTERS[chapterIndex];
    var ratio = currentScrollRatio();
    var existingIdx = state.bookmarks.findIndex(function (b) { return b.href === pageFile; });
    if (existingIdx !== -1 && Math.abs(state.bookmarks[existingIdx].ratio - ratio) < 0.06) {
      state.bookmarks.splice(existingIdx, 1);
      saveJSON(STORAGE_STATE, state);
      syncBookmarkBtn();
      renderDrawer();
      showToast('Закладка снята');
      return;
    }
    var entry = {
      href: ch.href,
      title: ch.title,
      ratio: ratio,
      excerpt: nearestParagraphExcerpt(),
      savedAt: Date.now()
    };
    if (existingIdx !== -1) state.bookmarks[existingIdx] = entry;
    else state.bookmarks.push(entry);
    saveJSON(STORAGE_STATE, state);
    syncBookmarkBtn();
    renderDrawer();
    showToast(existingIdx !== -1 ? 'Закладка обновлена (' + Math.round(ratio * 100) + '%)' : 'Закладка сохранена');
  }

  var drawerOpen = false;
  var settingsOpen = false;

  function setDrawer(open) {
    var drawer = document.getElementById('readerDrawer');
    var backdrop = document.getElementById('drawerBackdrop');
    var btn = document.getElementById('openDrawerBtn');
    drawerOpen = open;
    if (open) {
      setSettings(false);
      closeFootnote();
      renderDrawer();
    }
    drawer.classList.toggle('is-open', open);
    backdrop.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      var closeBtn = document.getElementById('closeDrawerBtn');
      if (closeBtn) closeBtn.focus();
    }
  }

  function setSettings(open) {
    var pop = document.getElementById('settingsPop');
    var btn = document.getElementById('openSettingsBtn');
    settingsOpen = open;
    if (open) {
      if (drawerOpen) setDrawer(false);
      closeFootnote();
      syncSettingsUI(pop);
    }
    pop.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function toggleFocus(explicit) {
    if (!isChapter) return;
    var next = typeof explicit === 'boolean' ? explicit : !document.body.classList.contains('focus-mode');
    document.body.classList.toggle('focus-mode', next);
    var btn = document.getElementById('focusBtn');
    if (btn) btn.setAttribute('aria-pressed', next ? 'true' : 'false');
    showToast(next ? 'Режим фокуса включён (F или Esc — выйти)' : 'Обычный режим');
  }

  function wireChrome(drawer, backdrop, pop) {
    var openDrawerBtn = document.getElementById('openDrawerBtn');
    var closeDrawerBtn = document.getElementById('closeDrawerBtn');
    var openSettingsBtn = document.getElementById('openSettingsBtn');
    var bookmarkBtn = document.getElementById('bookmarkBtn');
    var focusBtn = document.getElementById('focusBtn');

    openDrawerBtn.addEventListener('click', function () { setDrawer(!drawerOpen); });
    closeDrawerBtn.addEventListener('click', function () { setDrawer(false); openDrawerBtn.focus(); });
    backdrop.addEventListener('click', function () { setDrawer(false); });
    openSettingsBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setSettings(!settingsOpen);
    });
    if (bookmarkBtn) bookmarkBtn.addEventListener('click', toggleBookmark);
    if (focusBtn) focusBtn.addEventListener('click', function () { toggleFocus(); });

    drawer.querySelectorAll('.drawer-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        activeTab = tab.getAttribute('data-tab');
        drawer.querySelectorAll('.drawer-tab').forEach(function (t) {
          var on = t === tab;
          t.classList.toggle('is-active', on);
          t.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        renderDrawer();
      });
    });

    pop.addEventListener('click', function (e) { e.stopPropagation(); });

    pop.querySelectorAll('[data-set-theme]').forEach(function (b) {
      b.addEventListener('click', function () {
        prefs.theme = b.getAttribute('data-set-theme');
        applyPrefs(); saveJSON(STORAGE_PREFS, prefs); syncSettingsUI(pop);
      });
    });
    pop.querySelectorAll('[data-set-font]').forEach(function (b) {
      b.addEventListener('click', function () {
        prefs.font = b.getAttribute('data-set-font');
        applyPrefs(); saveJSON(STORAGE_PREFS, prefs); syncSettingsUI(pop);
      });
    });
    pop.querySelectorAll('[data-set-leading]').forEach(function (b) {
      b.addEventListener('click', function () {
        prefs.leading = parseFloat(b.getAttribute('data-set-leading'));
        applyPrefs(); saveJSON(STORAGE_PREFS, prefs); syncSettingsUI(pop);
      });
    });
    pop.querySelectorAll('[data-set-measure]').forEach(function (b) {
      b.addEventListener('click', function () {
        prefs.measure = parseInt(b.getAttribute('data-set-measure'), 10);
        applyPrefs(); saveJSON(STORAGE_PREFS, prefs); syncSettingsUI(pop);
      });
    });
    pop.querySelectorAll('[data-set-align]').forEach(function (b) {
      b.addEventListener('click', function () {
        prefs.align = b.getAttribute('data-set-align');
        applyPrefs(); saveJSON(STORAGE_PREFS, prefs); syncSettingsUI(pop);
      });
    });
    pop.querySelectorAll('[data-set-indent]').forEach(function (b) {
      b.addEventListener('click', function () {
        prefs.indent = b.getAttribute('data-set-indent');
        applyPrefs(); saveJSON(STORAGE_PREFS, prefs); syncSettingsUI(pop);
      });
    });

    pop.querySelector('#fontDec').addEventListener('click', function () {
      prefs.size = Math.max(15, Math.round((prefs.size - 1) * 10) / 10);
      applyPrefs(); saveJSON(STORAGE_PREFS, prefs); syncSettingsUI(pop);
    });
    pop.querySelector('#fontInc').addEventListener('click', function () {
      prefs.size = Math.min(24, Math.round((prefs.size + 1) * 10) / 10);
      applyPrefs(); saveJSON(STORAGE_PREFS, prefs); syncSettingsUI(pop);
    });
    pop.querySelector('#resetPrefsBtn').addEventListener('click', function () {
      prefs = clone(DEFAULTS);
      applyPrefs(); saveJSON(STORAGE_PREFS, prefs); syncSettingsUI(pop);
      showToast('Настройки сброшены');
    });

    document.addEventListener('click', function () {
      if (settingsOpen) setSettings(false);
    });

    syncBookmarkBtn();
    syncSettingsUI(pop);
    renderDrawer();
  }

  /* Всплывающие примечания */
  var fnPop = null;
  var activeFnBtn = null;

  function closeFootnote() {
    if (fnPop) fnPop.classList.remove('is-visible');
    if (activeFnBtn) {
      activeFnBtn.classList.remove('is-open');
      activeFnBtn.setAttribute('aria-expanded', 'false');
      activeFnBtn = null;
    }
  }

  function initFootnotes() {
    var refs = document.querySelectorAll('.fn-ref');
    if (!refs.length) return;

    fnPop = document.createElement('div');
    fnPop.className = 'fn-popover';
    fnPop.setAttribute('role', 'dialog');
    fnPop.setAttribute('aria-label', 'Примечание');
    fnPop.innerHTML =
      '<div class="fn-popover-head">' +
        '<span class="fn-popover-label" id="fnPopLabel">Примечание</span>' +
        '<button type="button" class="fn-popover-close" aria-label="Закрыть примечание">&times;</button>' +
      '</div>' +
      '<div class="fn-popover-body" id="fnPopBody"></div>' +
      '<div class="fn-popover-foot"><a href="#notes" id="fnPopJump">Все примечания к главе →</a></div>';
    document.body.appendChild(fnPop);

    fnPop.addEventListener('click', function (e) { e.stopPropagation(); });
    fnPop.querySelector('.fn-popover-close').addEventListener('click', closeFootnote);
    fnPop.querySelector('#fnPopJump').addEventListener('click', closeFootnote);

    refs.forEach(function (ref) {
      ref.setAttribute('aria-expanded', 'false');
      ref.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (activeFnBtn === ref) {
          closeFootnote();
          return;
        }
        var targetId = (ref.getAttribute('href') || ref.getAttribute('data-note') || '').replace('#', '');
        var noteEl = document.getElementById(targetId);
        if (!noteEl) return;

        closeFootnote();
        setSettings(false);
        activeFnBtn = ref;
        ref.classList.add('is-open');
        ref.setAttribute('aria-expanded', 'true');

        document.getElementById('fnPopLabel').textContent = 'Примечание ' + ref.textContent.trim();
        document.getElementById('fnPopBody').innerHTML = '<p>' + noteEl.innerHTML + '</p>';
        document.getElementById('fnPopJump').setAttribute('href', '#' + targetId);

        fnPop.classList.add('is-visible');
        var rect = ref.getBoundingClientRect();
        var popRect = fnPop.getBoundingClientRect();
        var margin = 14;
        var left = rect.left + rect.width / 2 - popRect.width / 2;
        left = Math.max(margin, Math.min(window.innerWidth - popRect.width - margin, left));
        var top = rect.bottom + 10;
        if (top + popRect.height > window.innerHeight - margin) {
          top = Math.max(62, rect.top - popRect.height - 10);
        }
        fnPop.style.left = left + 'px';
        fnPop.style.top = top + 'px';
      });
    });

    document.addEventListener('click', closeFootnote);
    window.addEventListener('resize', closeFootnote);
  }

  /* Прогресс прокрутки, запоминание места и отметка прочтения */
  function markRead(href, silent) {
    if (state.read.indexOf(href) === -1) {
      state.read.push(href);
      saveJSON(STORAGE_STATE, state);
      syncReadToggle();
      if (!silent) showToast('Глава отмечена прочитанной');
    }
  }

  function syncReadToggle() {
    var btn = document.getElementById('readToggleBtn');
    if (!btn || !isChapter) return;
    var done = state.read.indexOf(pageFile) !== -1;
    btn.classList.toggle('is-read', done);
    btn.setAttribute('aria-pressed', done ? 'true' : 'false');
    btn.textContent = done ? '✓ Глава прочитана' : 'Отметить главу прочитанной';
  }

  function initProgressAndState() {
    var fill = document.getElementById('progressFill');
    var readToggleBtn = document.getElementById('readToggleBtn');
    if (readToggleBtn && isChapter) {
      syncReadToggle();
      readToggleBtn.addEventListener('click', function () {
        var idx = state.read.indexOf(pageFile);
        if (idx === -1) {
          state.read.push(pageFile);
          showToast('Глава отмечена прочитанной');
        } else {
          state.read.splice(idx, 1);
          showToast('Отметка прочтения снята');
        }
        saveJSON(STORAGE_STATE, state);
        syncReadToggle();
      });
    }

    if (isChapter) {
      var hash = window.location.hash || '';
      if (hash.indexOf('#bm=') === 0) {
        var bmRatio = parseInt(hash.slice(4), 10) / 1000;
        if (!isNaN(bmRatio) && bmRatio > 0) {
          setTimeout(function () {
            var max = document.documentElement.scrollHeight - window.innerHeight;
            window.scrollTo({ top: Math.round(max * bmRatio), behavior: 'smooth' });
          }, 80);
        }
      } else if (!hash && state.positions[pageFile] && state.positions[pageFile] > 0.04 && state.positions[pageFile] < 0.94) {
        var saved = state.positions[pageFile];
        setTimeout(function () {
          var max = document.documentElement.scrollHeight - window.innerHeight;
          window.scrollTo(0, Math.round(max * saved));
        }, 40);
      }

      var ch = CHAPTERS[chapterIndex];
      state.last = {
        href: ch.href,
        title: ch.title,
        groupLabel: ch.groupLabel,
        ratio: state.positions[pageFile] || 0,
        updatedAt: Date.now()
      };
      saveJSON(STORAGE_STATE, state);
    }

    var ticking = false;
    var saveTimer = null;

    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var ratio = currentScrollRatio();
        if (fill) fill.style.width = (ratio * 100).toFixed(2) + '%';
        if (isChapter) {
          if (ratio >= 0.84) markRead(pageFile, true);
          clearTimeout(saveTimer);
          saveTimer = setTimeout(function () {
            state.positions[pageFile] = Math.round(ratio * 1000) / 1000;
            if (state.last && state.last.href === pageFile) {
              state.last.ratio = state.positions[pageFile];
              state.last.updatedAt = Date.now();
            }
            saveJSON(STORAGE_STATE, state);
          }, 260);
        }
        ticking = false;
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* Мягкое проявление верхней панели в режиме фокуса при подводе курсора вверх */
    document.addEventListener('mousemove', function (e) {
      if (!document.body.classList.contains('focus-mode')) return;
      document.body.classList.toggle('bar-peek', e.clientY <= 68);
    }, { passive: true });
  }

  /* Автоматический нижний блок переходов между главами, если есть слот */
  function initChapterPager() {
    if (!isChapter) return;
    var slot = document.getElementById('chapterPagerSlot');
    if (!slot) return;

    var prev = chapterIndex > 0 ? CHAPTERS[chapterIndex - 1] : null;
    var next = chapterIndex < CHAPTERS.length - 1 ? CHAPTERS[chapterIndex + 1] : null;

    var prevHtml = prev
      ? '<a class="pager-link" href="' + prev.href + '" id="prevChapterLink"><span class="pager-dir">← Предыдущая</span><span class="pager-title">' + escapeHTML(prev.title) + '</span><span class="pager-sub">' + escapeHTML(prev.sub) + '</span></a>'
      : '<a class="pager-link" href="index.html" id="prevChapterLink"><span class="pager-dir">← К обложке</span><span class="pager-title">Оглавление издания</span><span class="pager-sub">Все части, словарь и хронология</span></a>';

    var nextHtml = next
      ? '<a class="pager-link is-next" href="' + next.href + '" id="nextChapterLink"><span class="pager-dir">Следующая →</span><span class="pager-title">' + escapeHTML(next.title) + '</span><span class="pager-sub">' + escapeHTML(next.sub) + '</span></a>'
      : '<a class="pager-link is-next" href="o-romane.html" id="nextChapterLink"><span class="pager-dir">Послесловие →</span><span class="pager-title">О романе и редакциях</span><span class="pager-sub">Замысел 1944 года, темы и судьба книги</span></a>';

    slot.innerHTML =
      '<div class="chapter-end-actions">' +
        '<button type="button" class="read-toggle" id="readToggleBtn" aria-pressed="false">Отметить главу прочитанной</button>' +
      '</div>' +
      '<nav class="chapter-pager" aria-label="Переход между главами">' +
        prevHtml + nextHtml +
      '</nav>' +
      '<div class="pager-center">' +
        '<a href="index.html">Оглавление</a> · <a href="personazhi.html">Герои и места</a> · <a href="hronologiya.html">Хронология</a> · <a href="o-romane.html">О романе</a>' +
      '</div>' +
      '<p class="kbd-hint">Клавиши: <kbd>←</kbd> <kbd>→</kbd> переход по главам · <kbd>M</kbd> оглавление · <kbd>B</kbd> закладка · <kbd>S</kbd> вид · <kbd>F</kbd> фокус</p>';
  }

  /* Оформление главной страницы: «Продолжить чтение», метки прочтения, фильтры */
  function initIndexPage() {
    if (pageFile !== 'index.html') return;

    var count = state.read.length;
    var pct = Math.round((count / CHAPTERS.length) * 100);
    var statusText = document.getElementById('tocReadText');
    var statusBar = document.getElementById('tocMeterFill');
    if (statusText) statusText.textContent = 'Прочитано ' + count + ' из ' + CHAPTERS.length + ' глав';
    if (statusBar) statusBar.style.width = pct + '%';

    document.querySelectorAll('.toc-link').forEach(function (link) {
      var href = link.getAttribute('href');
      if (state.read.indexOf(href) !== -1) {
        link.classList.add('is-read');
        var badge = link.querySelector('.toc-badge');
        if (badge) badge.textContent = 'прочитано';
      }
    });

    var resumeSlot = document.getElementById('resumeSlot');
    if (resumeSlot && state.last && state.last.href) {
      var rp = Math.round((state.positions[state.last.href] || state.last.ratio || 0) * 100);
      var subMeta = state.last.groupLabel + (rp > 2 ? ' · прочитано около ' + rp + '%' : ' · начало страницы');
      resumeSlot.innerHTML =
        '<a class="resume-card" href="' + state.last.href + '">' +
          '<span>' +
            '<span class="resume-label">Продолжить чтение</span>' +
            '<span class="resume-title">' + escapeHTML(state.last.title) + '</span>' +
            '<span class="resume-meta">' + escapeHTML(subMeta) + '</span>' +
          '</span>' +
          '<span class="resume-arrow" aria-hidden="true">→</span>' +
        '</a>';
    }

    var filterBtns = document.querySelectorAll('[data-filter-group]');
    var groups = document.querySelectorAll('.toc-group[data-group]');
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = btn.getAttribute('data-filter-group');
        filterBtns.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
        groups.forEach(function (g) {
          g.hidden = val !== 'all' && g.getAttribute('data-group') !== val;
        });
      });
    });
  }

  /* Словарь героев и мест */
  function initGlossaryPage() {
    var input = document.getElementById('glossarySearch');
    var chips = document.querySelectorAll('[data-filter-cat]');
    var cards = document.querySelectorAll('.entry-card');
    var emptyEl = document.getElementById('glossaryEmpty');
    if (!cards.length) return;

    var cat = 'all';
    function update() {
      var q = (input ? input.value : '').trim().toLowerCase();
      var shown = 0;
      cards.forEach(function (card) {
        var matchCat = cat === 'all' || card.getAttribute('data-cat') === cat;
        var matchText = !q || card.textContent.toLowerCase().indexOf(q) !== -1;
        var vis = matchCat && matchText;
        card.hidden = !vis;
        if (vis) shown++;
      });
      if (emptyEl) emptyEl.hidden = shown > 0;
    }

    if (input) input.addEventListener('input', update);
    chips.forEach(function (ch) {
      ch.addEventListener('click', function () {
        cat = ch.getAttribute('data-filter-cat');
        chips.forEach(function (c) { c.classList.toggle('is-active', c === ch); });
        update();
      });
    });
  }

  /* Хронология */
  function initTimelinePage() {
    var chips = document.querySelectorAll('[data-filter-era]');
    var items = document.querySelectorAll('.tl-item');
    if (!items.length || !chips.length) return;
    chips.forEach(function (ch) {
      ch.addEventListener('click', function () {
        var era = ch.getAttribute('data-filter-era');
        chips.forEach(function (c) { c.classList.toggle('is-active', c === ch); });
        items.forEach(function (it) {
          it.hidden = era !== 'all' && it.getAttribute('data-era') !== era;
        });
      });
    });
  }

  /* Локальное чтение личного экземпляра (.txt / .fb2) на странице «О романе» */
  function initLocalReader() {
    var input = document.getElementById('localBookInput');
    var stage = document.getElementById('localReaderStage');
    var select = document.getElementById('localChapterSelect');
    var out = document.getElementById('localReaderText');
    var titleEl = document.getElementById('localBookTitle');
    var closeBtn = document.getElementById('localReaderClose');
    if (!input || !stage) return;

    var sections = [];

    function renderSection(idx) {
      var sec = sections[idx];
      if (!sec) return;
      out.innerHTML = '<h2>' + escapeHTML(sec.title) + '</h2>' + sec.paragraphs.map(function (p) {
        return '<p>' + escapeHTML(p) + '</p>';
      }).join('');
      select.value = String(idx);
      stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    select.addEventListener('change', function () {
      renderSection(parseInt(select.value, 10) || 0);
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        sections = [];
        out.innerHTML = '';
        stage.hidden = true;
        input.value = '';
      });
    }

    input.addEventListener('change', function () {
      var file = input.files && input.files[0];
      if (!file) return;
      var isFB2 = /\.fb2$/i.test(file.name);
      var reader = new FileReader();
      reader.onload = function () {
        var text = String(reader.result || '');
        sections = [];
        if (isFB2) {
          try {
            var doc = new DOMParser().parseFromString(text, 'application/xml');
            var bTitle = doc.querySelector('book-title');
            titleEl.textContent = bTitle ? bTitle.textContent.trim() : file.name;
            var fbSecs = doc.querySelectorAll('body > section, body > section > section');
            fbSecs.forEach(function (s, i) {
              var directPs = [];
              for (var k = 0; k < s.children.length; k++) {
                var child = s.children[k];
                if (child.localName === 'p') {
                  var t = child.textContent.replace(/\s+/g, ' ').trim();
                  if (t) directPs.push(t);
                }
              }
              if (!directPs.length) return;
              var tNode = s.querySelector(':scope > title');
              var heading = tNode ? tNode.textContent.replace(/\s+/g, ' ').trim() : ('Раздел ' + (i + 1));
              sections.push({ title: heading, paragraphs: directPs });
            });
          } catch (err) {
            showToast('Не удалось разобрать файл FB2');
            return;
          }
        } else {
          titleEl.textContent = file.name.replace(/\.txt$/i, '');
          var paras = text.replace(/\r\n?/g, '\n').split(/\n\s*\n/).map(function (p) {
            return p.replace(/\s+/g, ' ').trim();
          }).filter(Boolean);
          var chunkSize = 48;
          for (var i = 0; i < paras.length; i += chunkSize) {
            var num = Math.floor(i / chunkSize) + 1;
            sections.push({ title: 'Часть ' + num, paragraphs: paras.slice(i, i + chunkSize) });
          }
        }
        if (!sections.length) {
          showToast('В файле не найден текст для отображения');
          return;
        }
        select.innerHTML = sections.map(function (s, i) {
          return '<option value="' + i + '">' + escapeHTML(s.title) + '</option>';
        }).join('');
        stage.hidden = false;
        renderSection(0);
        showToast('Книга открыта локально');
      };
      reader.readAsText(file, 'UTF-8');
    });
  }

  /* Горячие клавиши */
  function initKeyboard() {
    document.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.metaKey || e.ctrlKey || e.altKey) {
        return;
      }
      var k = e.key.toLowerCase();
      if (k === 'escape') {
        if (drawerOpen) setDrawer(false);
        else if (settingsOpen) setSettings(false);
        else if (activeFnBtn) closeFootnote();
        else if (document.body.classList.contains('focus-mode')) toggleFocus(false);
        return;
      }
      if (k === 'm' || k === 't' || k === 'ь' || k === 'е') {
        e.preventDefault();
        setDrawer(!drawerOpen);
      } else if (k === 's' || k === 'ы') {
        e.preventDefault();
        setSettings(!settingsOpen);
      } else if ((k === 'b' || k === 'и') && isChapter) {
        e.preventDefault();
        toggleBookmark();
      } else if ((k === 'f' || k === 'а') && isChapter) {
        e.preventDefault();
        toggleFocus();
      } else if (e.key === 'ArrowLeft' && isChapter && !drawerOpen) {
        var prev = document.getElementById('prevChapterLink');
        if (prev) window.location.href = prev.getAttribute('href');
      } else if (e.key === 'ArrowRight' && isChapter && !drawerOpen) {
        var next = document.getElementById('nextChapterLink');
        if (next) window.location.href = next.getAttribute('href');
      }
    });
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* Подсветка целевого якоря при переходе */
  function flashHashTarget() {
    var hash = window.location.hash;
    if (!hash || hash.indexOf('#bm=') === 0) return;
    var el = document.getElementById(hash.slice(1));
    if (!el) return;
    el.classList.add('is-flash');
    setTimeout(function () { el.classList.remove('is-flash'); }, 1800);
  }

  /* Запуск */
  initChapterPager();
  buildChrome();
  initFootnotes();
  initProgressAndState();
  initIndexPage();
  initGlossaryPage();
  initTimelinePage();
  initLocalReader();
  initKeyboard();
  flashHashTarget();
  window.addEventListener('hashchange', flashHashTarget);
})();
