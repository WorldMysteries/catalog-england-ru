/* ==========================================================================
   Алиса в Зазеркалье — клиентская логика чтения (без внешних библиотек)
   Темы, типографика, прогресс, закладки, навигация, шахматная задача
   ========================================================================== */
(function () {
  'use strict';

  window.__LG_READER__ = true;

  var PAGES = [
    { file: 'index.html', num: '', short: 'Оглавление', title: 'Алиса в Зазеркалье', group: 'meta', reading: false },
    { file: 'prolog.html', num: 'Пр.', short: 'Пролог', title: 'Посвящение и шахматная задача', group: 'prolog', square: 'd2', time: '4 мин', reading: true },
    { file: 'glava-01.html', num: 'I', short: 'Глава I', title: 'Зазеркальный дом', group: 'part1', square: 'дом', time: '9 мин', reading: true },
    { file: 'glava-02.html', num: 'II', short: 'Глава II', title: 'Сад живых цветов', group: 'part1', square: 'd2', time: '8 мин', reading: true },
    { file: 'glava-03.html', num: 'III', short: 'Глава III', title: 'Зазеркальные насекомые', group: 'part1', square: 'd4', time: '8 мин', reading: true },
    { file: 'glava-04.html', num: 'IV', short: 'Глава IV', title: 'Труляля и Траляля', group: 'part1', square: 'd4', time: '10 мин', reading: true },
    { file: 'glava-05.html', num: 'V', short: 'Глава V', title: 'Шерсть и вода', group: 'part1', square: 'd5', time: '9 мин', reading: true },
    { file: 'glava-06.html', num: 'VI', short: 'Глава VI', title: 'Шалтай-Болтай', group: 'part1', square: 'd6', time: '9 мин', reading: true },
    { file: 'glava-07.html', num: 'VII', short: 'Глава VII', title: 'Лев и Единорог', group: 'part2', square: 'd6', time: '8 мин', reading: true },
    { file: 'glava-08.html', num: 'VIII', short: 'Глава VIII', title: '«Это я сам придумал»', group: 'part2', square: 'd7', time: '9 мин', reading: true },
    { file: 'glava-09.html', num: 'IX', short: 'Глава IX', title: 'Королева Алиса', group: 'part2', square: 'd8♛', time: '10 мин', reading: true },
    { file: 'glava-10.html', num: 'X', short: 'Глава X', title: 'Встряска', group: 'part2', square: 'd8×e8', time: '1 мин', reading: true },
    { file: 'glava-11.html', num: 'XI', short: 'Глава XI', title: 'Пробуждение', group: 'part2', square: 'мат', time: '1 мин', reading: true },
    { file: 'glava-12.html', num: 'XII', short: 'Глава XII', title: 'Кому это снилось?', group: 'part2', square: 'камин', time: '4 мин', reading: true },
    { file: 'epilog.html', num: 'Эп.', short: 'Эпилог', title: 'Акростих и послесловие', group: 'extra', square: 'финал', time: '5 мин', reading: true },
    { file: 'shahmaty.html', num: '♞', short: 'Шахматы', title: 'Шахматная партия (1871)', group: 'extra', reading: false },
    { file: 'personazhi.html', num: '§', short: 'Герои и места', title: 'Герои, существа и места', group: 'extra', reading: false },
    { file: 'o-knige.html', num: 'i', short: 'О книге', title: 'О книге и авторе', group: 'extra', reading: false }
  ];

  var READING_PAGES = PAGES.filter(function (p) { return p.reading; });
  var CHAPTER_PAGES = PAGES.filter(function (p) { return p.group === 'part1' || p.group === 'part2'; });

  var SIZES = [16, 17.5, 19, 21, 23];
  var DEFAULT_PREFS = { theme: 'paper', sizeIdx: 2, measure: '40rem', leading: '1.78', font: 'serif' };

  var KEY_PREFS = 'lg_reader_prefs_v1';
  var KEY_READ = 'lg_reader_read_v1';
  var KEY_MARKS = 'lg_reader_marks_v1';
  var KEY_LAST = 'lg_reader_last_v1';

  function storageGet(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function storageSet(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  }

  function getCurrentFile() {
    var attr = document.body.getAttribute('data-page');
    if (attr) return attr;
    var path = (window.location.pathname || '').split('/').pop();
    return path || 'index.html';
  }

  function getPageMeta(file) {
    for (var i = 0; i < PAGES.length; i++) {
      if (PAGES[i].file === file) return PAGES[i];
    }
    return PAGES[0];
  }

  var currentFile = getCurrentFile();
  var currentPage = getPageMeta(currentFile);
  var prefs = Object.assign({}, DEFAULT_PREFS, storageGet(KEY_PREFS, {}));
  var readList = storageGet(KEY_READ, []);
  var bookmarks = storageGet(KEY_MARKS, []);

  function applyPrefs() {
    var root = document.documentElement;
    if (prefs.theme === 'paper') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', prefs.theme);

    if (prefs.font === 'sans') root.setAttribute('data-font', 'sans');
    else root.removeAttribute('data-font');

    var idx = Math.max(0, Math.min(SIZES.length - 1, prefs.sizeIdx));
    prefs.sizeIdx = idx;
    root.style.setProperty('--reader-size', SIZES[idx] + 'px');
    root.style.setProperty('--reader-measure', prefs.measure);
    root.style.setProperty('--reader-leading', prefs.leading);

    try {
      localStorage.setItem('lg_theme_fast', prefs.theme);
    } catch (e) {}

    syncPrefsUI();
  }

  function savePrefs() {
    storageSet(KEY_PREFS, prefs);
    applyPrefs();
  }

  function isRead(file) {
    return readList.indexOf(file) !== -1;
  }

  function setRead(file, value, silent) {
    var idx = readList.indexOf(file);
    if (value && idx === -1) {
      readList.push(file);
      storageSet(KEY_READ, readList);
      if (!silent) showToast('Глава отмечена как прочитанная');
    } else if (!value && idx !== -1) {
      readList.splice(idx, 1);
      storageSet(KEY_READ, readList);
      if (!silent) showToast('Отметка о прочтении снята');
    }
    syncBookmarkAndReadUI();
    renderHomeStatus();
    renderDrawerContent();
  }

  function getScrollPercent() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    if (max <= 24) return 100;
    return Math.max(0, Math.min(100, Math.round((window.scrollY / max) * 100)));
  }

  function findBookmark(file) {
    for (var i = 0; i < bookmarks.length; i++) {
      if (bookmarks[i].file === file) return i;
    }
    return -1;
  }

  function captureVisibleSnippet() {
    var paras = document.querySelectorAll('.prose p');
    var topLine = 110;
    for (var i = 0; i < paras.length; i++) {
      var rect = paras[i].getBoundingClientRect();
      if (rect.bottom > topLine && rect.top < window.innerHeight * 0.75) {
        var txt = (paras[i].textContent || '').replace(/\s+/g, ' ').trim();
        if (txt.length > 18) {
          return txt.length > 92 ? txt.slice(0, 92).replace(/\s+\S*$/, '') + '…' : txt;
        }
      }
    }
    return currentPage.title;
  }

  function toggleBookmark() {
    if (!currentPage.reading) {
      openDrawer('marks');
      return;
    }
    var idx = findBookmark(currentFile);
    var pct = getScrollPercent();
    if (idx !== -1 && Math.abs((bookmarks[idx].pct || 0) - pct) < 12) {
      bookmarks.splice(idx, 1);
      storageSet(KEY_MARKS, bookmarks);
      showToast('Закладка удалена');
    } else {
      var entry = {
        file: currentFile,
        label: currentPage.num ? currentPage.short + '. ' + currentPage.title : currentPage.title,
        pct: pct,
        y: Math.round(window.scrollY),
        snippet: captureVisibleSnippet(),
        savedAt: Date.now()
      };
      if (idx !== -1) bookmarks[idx] = entry;
      else bookmarks.unshift(entry);
      storageSet(KEY_MARKS, bookmarks);
      showToast('Закладка сохранена (' + pct + '%)');
    }
    syncBookmarkAndReadUI();
    renderDrawerContent();
    renderHomeStatus();
  }

  function removeBookmark(file) {
    bookmarks = bookmarks.filter(function (b) { return b.file !== file; });
    storageSet(KEY_MARKS, bookmarks);
    syncBookmarkAndReadUI();
    renderDrawerContent();
    renderHomeStatus();
    showToast('Закладка удалена');
  }

  var toastTimer = null;
  function showToast(text) {
    var el = document.getElementById('reader-toast');
    if (!el) return;
    el.textContent = text;
    el.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('is-shown');
    }, 2200);
  }

  /* Вспомогательная проверка для заголовка и подвала */
  function buildChrome() {
    var progress = document.createElement('div');
    progress.className = 'progress-track';
    progress.setAttribute('aria-hidden', 'true');
    progress.innerHTML = '<div class="progress-fill" id="progress-fill"></div>';
    document.body.prepend(progress);

    var headerSlot = document.getElementById('site-header');
    if (headerSlot) {
      headerSlot.className = 'site-header';
      var navLink = function (file, label) {
        var cur = currentFile === file ? ' aria-current="page"' : '';
        return '<a href="' + file + '"' + cur + '>' + label + '</a>';
      };

      var markActionBtn = currentPage.reading
        ? '<button type="button" class="tool-btn" id="btn-mark-here" title="Поставить закладку (клавиша B)" aria-label="Поставить или убрать закладку">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 4h12v16l-6-4-6 4V4z"/></svg>' +
          '</button>'
        : '';

      headerSlot.innerHTML =
        '<div class="header-inner">' +
          '<a class="brand" href="index.html">' +
            '<svg class="brand-mark" viewBox="0 0 22 26" fill="none" aria-hidden="true">' +
              '<path d="M3 24V11a8 8 0 0 1 16 0v13H3z" stroke="currentColor" stroke-width="1.8"/>' +
              '<path d="M6.2 21V11.2a4.8 4.8 0 0 1 9.6 0V21" stroke="currentColor" stroke-width="1.1" opacity="0.55"/>' +
              '<path d="M7.5 14l4.5-6M9.5 16.5l4.2-5.5" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" opacity="0.7"/>' +
              '<line x1="1.5" y1="24" x2="20.5" y2="24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
            '</svg>' +
            '<span class="brand-title">Алиса в Зазеркалье</span>' +
          '</a>' +
          '<nav class="header-nav" aria-label="Разделы издания">' +
            navLink('index.html', 'Оглавление') +
            navLink('shahmaty.html', 'Шахматы') +
            navLink('personazhi.html', 'Герои и места') +
            navLink('o-knige.html', 'О книге') +
          '</nav>' +
          '<div class="header-tools">' +
            '<div class="theme-dots" role="group" aria-label="Тема оформления">' +
              '<button type="button" class="theme-dot" data-set-theme="paper" title="Светлая бумага" aria-label="Тема Бумага" aria-pressed="false"></button>' +
              '<button type="button" class="theme-dot" data-set-theme="sepia" title="Тёплая сепия" aria-label="Тема Сепия" aria-pressed="false"></button>' +
              '<button type="button" class="theme-dot" data-set-theme="night" title="Ночное чтение" aria-label="Тема Ночь" aria-pressed="false"></button>' +
            '</div>' +
            '<button type="button" class="tool-btn" id="btn-prefs" aria-haspopup="true" aria-expanded="false" aria-controls="prefs-popover" title="Шрифт и вид страницы">' +
              '<span style="font-family:var(--font-serif);font-size:15px;">Аа</span>' +
            '</button>' +
            markActionBtn +
            '<button type="button" class="tool-btn" id="btn-marks" aria-label="Закладки" title="Список закладок">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 5h9a2 2 0 0 1 2 2v13l-5.5-3.5L5 20V5z"/><path d="M19 4v11"/></svg>' +
              '<span class="badge-count" id="marks-badge" hidden>0</span>' +
            '</button>' +
            '<button type="button" class="tool-btn" id="btn-toc" aria-label="Открыть оглавление" title="Оглавление">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="16" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>' +
            '</button>' +
          '</div>' +
        '</div>';
    }

    var popover = document.createElement('div');
    popover.id = 'prefs-popover';
    popover.className = 'prefs-popover';
    popover.hidden = true;
    popover.setAttribute('role', 'dialog');
    popover.setAttribute('aria-label', 'Настройки чтения');
    popover.innerHTML =
      '<div class="prefs-group">' +
        '<div class="prefs-label"><span>Тема страницы</span></div>' +
        '<div class="segmented">' +
          '<button type="button" class="seg-btn" data-set-theme="paper" aria-pressed="false">Бумага</button>' +
          '<button type="button" class="seg-btn" data-set-theme="sepia" aria-pressed="false">Сепия</button>' +
          '<button type="button" class="seg-btn" data-set-theme="night" aria-pressed="false">Ночь</button>' +
        '</div>' +
      '</div>' +
      '<div class="prefs-group">' +
        '<div class="prefs-label"><span>Размер шрифта</span><span class="prefs-value" id="pref-size-val">19 пт</span></div>' +
        '<div class="size-stepper">' +
          '<button type="button" class="seg-btn" id="btn-font-dec" aria-label="Уменьшить шрифт">А−</button>' +
          '<span style="font-size:12px;color:var(--muted);" id="pref-size-step">3 / 5</span>' +
          '<button type="button" class="seg-btn" id="btn-font-inc" aria-label="Увеличить шрифт">А+</button>' +
        '</div>' +
      '</div>' +
      '<div class="prefs-group">' +
        '<div class="prefs-label"><span>Гарнитура</span></div>' +
        '<div class="segmented">' +
          '<button type="button" class="seg-btn" data-set-font="serif" aria-pressed="false">Антиква</button>' +
          '<button type="button" class="seg-btn" data-set-font="sans" aria-pressed="false">Гротеск</button>' +
        '</div>' +
      '</div>' +
      '<div class="prefs-group">' +
        '<div class="prefs-label"><span>Ширина строки</span></div>' +
        '<div class="segmented">' +
          '<button type="button" class="seg-btn" data-set-measure="34rem" aria-pressed="false">Уже</button>' +
          '<button type="button" class="seg-btn" data-set-measure="40rem" aria-pressed="false">Книжная</button>' +
          '<button type="button" class="seg-btn" data-set-measure="47rem" aria-pressed="false">Шире</button>' +
        '</div>' +
      '</div>' +
      '<div class="prefs-group">' +
        '<div class="prefs-label"><span>Межстрочный интервал</span></div>' +
        '<div class="segmented">' +
          '<button type="button" class="seg-btn" data-set-leading="1.62" aria-pressed="false">Плотнее</button>' +
          '<button type="button" class="seg-btn" data-set-leading="1.78" aria-pressed="false">Обычно</button>' +
          '<button type="button" class="seg-btn" data-set-leading="1.96" aria-pressed="false">Свободно</button>' +
        '</div>' +
      '</div>' +
      '<button type="button" class="prefs-reset" id="btn-prefs-reset">Сбросить настройки</button>';
    document.body.appendChild(popover);

    var backdrop = document.createElement('div');
    backdrop.id = 'drawer-backdrop';
    backdrop.className = 'drawer-backdrop';
    backdrop.hidden = true;
    document.body.appendChild(backdrop);

    var drawer = document.createElement('aside');
    drawer.id = 'reader-drawer';
    drawer.className = 'drawer';
    drawer.hidden = true;
    drawer.setAttribute('aria-label', 'Оглавление и закладки');
    drawer.innerHTML =
      '<div class="drawer-head">' +
        '<h2 class="drawer-title">Навигация</h2>' +
        '<button type="button" class="tool-btn" id="btn-drawer-close" aria-label="Закрыть панель">✕</button>' +
      '</div>' +
      '<div class="drawer-tabs" role="tablist">' +
        '<button type="button" class="drawer-tab" id="tab-toc" role="tab" aria-selected="true">Оглавление</button>' +
        '<button type="button" class="drawer-tab" id="tab-marks" role="tab" aria-selected="false">Закладки</button>' +
      '</div>' +
      '<div class="drawer-body" id="drawer-body"></div>';
    document.body.appendChild(drawer);

    var toast = document.createElement('div');
    toast.id = 'reader-toast';
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);

    var chapterNavSlot = document.getElementById('chapter-nav-slot');
    if (chapterNavSlot && currentPage.reading) {
      buildChapterNavigation(chapterNavSlot);
    }

    var footerSlot = document.getElementById('site-footer');
    if (footerSlot) {
      footerSlot.className = 'site-footer';
      footerSlot.innerHTML =
        '<div class="footer-inner">' +
          '<p><strong>«Алиса в Зазеркалье»</strong> (Through the Looking-Glass, and What Alice Found There) — Льюис Кэрролл, 1871. Многостраничное издание для неспешного чтения с заметками, интерактивной шахматной партией и словарём героев.</p>' +
          '<p>Оригинальное произведение Льюиса Кэрролла и классический русский перевод В. Азова (стихи Т. Щепкиной-Куперник, 1924) находятся в общественном достоянии. Текст глав отредактирован для современного чтения. Выбранная тема, размер шрифта, прочитанные главы и закладки сохраняются локально в вашем браузере.</p>' +
          '<div class="footer-links">' +
            '<a href="index.html">Оглавление</a>' +
            '<a href="prolog.html">Пролог</a>' +
            '<a href="glava-01.html">Глава I</a>' +
            '<a href="shahmaty.html">Шахматная партия</a>' +
            '<a href="personazhi.html">Герои и места</a>' +
            '<a href="o-knige.html">О книге</a>' +
          '</div>' +
        '</div>';
    }
  }

  function buildChapterNavigation(slot) {
    var rIdx = -1;
    for (var i = 0; i < READING_PAGES.length; i++) {
      if (READING_PAGES[i].file === currentFile) {
        rIdx = i;
        break;
      }
    }
    var prev = rIdx > 0 ? READING_PAGES[rIdx - 1] : PAGES[0];
    var next = rIdx >= 0 && rIdx < READING_PAGES.length - 1 ? READING_PAGES[rIdx + 1] : null;

    var ribbonCells = CHAPTER_PAGES.map(function (ch) {
      var cls = 'board-cell';
      if (ch.file === currentFile) cls += ' is-current';
      else if (isRead(ch.file)) cls += ' is-read';
      return '<a class="' + cls + '" href="' + ch.file + '" data-ribbon-file="' + ch.file + '" title="' + ch.short + '. ' + ch.title + '">' + ch.num + '</a>';
    }).join('');

    var nextHtml = next
      ? '<a class="pager-link is-next" id="pager-next" href="' + next.file + '">' +
          '<span class="pager-dir">Далее →</span>' +
          '<span class="pager-name">' + (next.num ? next.short + '. ' : '') + next.title + '</span>' +
        '</a>'
      : '<a class="pager-link is-next" id="pager-next" href="shahmaty.html">' +
          '<span class="pager-dir">Приложение →</span>' +
          '<span class="pager-name">Интерактивная шахматная партия</span>' +
        '</a>';

    slot.innerHTML =
      '<div class="chapter-actions">' +
        '<div class="chapter-actions-group">' +
          '<button type="button" class="btn btn-subtle" id="btn-chapter-bookmark">В закладки</button>' +
          '<button type="button" class="btn btn-subtle" id="btn-chapter-read">Отметить прочитанной</button>' +
        '</div>' +
        '<a class="btn btn-subtle" href="index.html">К оглавлению</a>' +
      '</div>' +
      '<nav class="board-ribbon" aria-label="Быстрый переход по двенадцати главам">' + ribbonCells + '</nav>' +
      '<nav class="pager" aria-label="Переход между страницами">' +
        '<a class="pager-link is-prev" id="pager-prev" href="' + prev.file + '">' +
          '<span class="pager-dir">← Назад</span>' +
          '<span class="pager-name">' + (prev.num ? prev.short + '. ' : '') + prev.title + '</span>' +
        '</a>' +
        nextHtml +
      '</nav>';
  }

  var drawerMode = 'toc';
  function openDrawer(mode) {
    closePrefs();
    drawerMode = mode || 'toc';
    var drawer = document.getElementById('reader-drawer');
    var backdrop = document.getElementById('drawer-backdrop');
    if (!drawer || !backdrop) return;
    drawer.hidden = false;
    backdrop.hidden = false;
    document.getElementById('tab-toc').setAttribute('aria-selected', String(drawerMode === 'toc'));
    document.getElementById('tab-marks').setAttribute('aria-selected', String(drawerMode === 'marks'));
    renderDrawerContent();
    var closeBtn = document.getElementById('btn-drawer-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeDrawer() {
    var drawer = document.getElementById('reader-drawer');
    var backdrop = document.getElementById('drawer-backdrop');
    if (drawer) drawer.hidden = true;
    if (backdrop) backdrop.hidden = true;
  }

  function closePrefs() {
    var pop = document.getElementById('prefs-popover');
    var btn = document.getElementById('btn-prefs');
    if (pop) pop.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function renderDrawerContent() {
    var body = document.getElementById('drawer-body');
    if (!body) return;

    if (drawerMode === 'toc') {
      var doneCount = READING_PAGES.filter(function (p) { return isRead(p.file); }).length;
      var totalCount = READING_PAGES.length;
      var ratio = Math.round((doneCount / totalCount) * 100);

      var renderGroup = function (label, items) {
        var rows = items.map(function (p) {
          var cls = 'drawer-link' + (p.file === currentFile ? ' is-current' : '');
          var meta = p.reading
            ? (isRead(p.file) ? '<span class="drawer-meta is-done">✓</span>' : '<span class="drawer-meta">' + (p.square || '') + '</span>')
            : '';
          var prefix = p.num && p.group !== 'extra' && p.group !== 'prolog' ? p.num + '. ' : '';
          return '<li><a class="' + cls + '" href="' + p.file + '"><span>' + prefix + p.title + '</span>' + meta + '</a></li>';
        }).join('');
        return '<div class="drawer-group-label">' + label + '</div><ul class="drawer-list">' + rows + '</ul>';
      };

      body.innerHTML =
        '<div class="drawer-stat">' +
          'Прочитано <strong>' + doneCount + ' из ' + totalCount + '</strong> страниц книги (' + ratio + '%)' +
          '<div class="stat-bar"><span style="width:' + ratio + '%"></span></div>' +
        '</div>' +
        '<ul class="drawer-list"><li><a class="drawer-link' + (currentFile === 'index.html' ? ' is-current' : '') + '" href="index.html"><span>Титульная страница</span></a></li></ul>' +
        renderGroup('Пролог', PAGES.filter(function (p) { return p.group === 'prolog'; })) +
        renderGroup('Часть I · Белые поля (I–VI)', PAGES.filter(function (p) { return p.group === 'part1'; })) +
        renderGroup('Часть II · Королевский путь (VII–XII)', PAGES.filter(function (p) { return p.group === 'part2'; })) +
        renderGroup('Эпилог и приложения', PAGES.filter(function (p) { return p.group === 'extra'; }));
    } else {
      if (!bookmarks.length) {
        body.innerHTML =
          '<div class="empty-state">' +
            '<p>Закладок пока нет.</p>' +
            '<p>Откройте любую главу и нажмите значок флажка в верхней панели (или клавишу <strong>B</strong>), чтобы запомнить точное место чтения.</p>' +
          '</div>';
        return;
      }
      var listHtml = bookmarks.map(function (b) {
        return (
          '<div class="bookmark-item">' +
            '<a href="' + b.file + '#pos=' + (b.y || 0) + '">' +
              '<strong>' + escapeHtml(b.label) + '</strong>' +
              '<span>' + (b.pct || 0) + '% · ' + escapeHtml(b.snippet || '') + '</span>' +
            '</a>' +
            '<button type="button" class="bookmark-remove" data-remove-mark="' + b.file + '" aria-label="Удалить закладку" title="Удалить">×</button>' +
          '</div>'
        );
      }).join('');
      body.innerHTML = listHtml;
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function syncPrefsUI() {
    document.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-set-theme') === prefs.theme));
    });
    document.querySelectorAll('[data-set-font]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-set-font') === prefs.font));
    });
    document.querySelectorAll('[data-set-measure]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-set-measure') === prefs.measure));
    });
    document.querySelectorAll('[data-set-leading]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-set-leading') === prefs.leading));
    });
    var val = document.getElementById('pref-size-val');
    var step = document.getElementById('pref-size-step');
    if (val) val.textContent = SIZES[prefs.sizeIdx] + ' пкс';
    if (step) step.textContent = (prefs.sizeIdx + 1) + ' / ' + SIZES.length;
  }

  function syncBookmarkAndReadUI() {
    var badge = document.getElementById('marks-badge');
    if (badge) {
      badge.textContent = String(bookmarks.length);
      badge.hidden = bookmarks.length === 0;
    }

    var marked = findBookmark(currentFile) !== -1;
    var topMark = document.getElementById('btn-mark-here');
    if (topMark) {
      topMark.classList.toggle('is-active', marked);
      var path = topMark.querySelector('path');
      if (path) path.setAttribute('fill', marked ? 'currentColor' : 'none');
    }

    var bottomMark = document.getElementById('btn-chapter-bookmark');
    if (bottomMark) {
      bottomMark.classList.toggle('is-active', marked);
      bottomMark.textContent = marked ? '★ Обновить / снять закладку' : '☆ В закладки';
    }

    var readBtn = document.getElementById('btn-chapter-read');
    var done = isRead(currentFile);
    if (readBtn) {
      readBtn.classList.toggle('is-active', done);
      readBtn.textContent = done ? '✓ Прочитано' : 'Отметить прочитанной';
    }

    document.querySelectorAll('[data-ribbon-file]').forEach(function (cell) {
      var f = cell.getAttribute('data-ribbon-file');
      if (f !== currentFile) cell.classList.toggle('is-read', isRead(f));
    });
  }

  /* Прогресс на главной странице */
  function renderHomeStatus() {
    var doneCount = READING_PAGES.filter(function (p) { return isRead(p.file); }).length;
    var totalCount = READING_PAGES.length;
    var ratio = Math.round((doneCount / totalCount) * 100);

    var label = document.getElementById('home-progress-text');
    var fill = document.getElementById('home-progress-fill');
    if (label) label.innerHTML = 'Прочитано <strong>' + doneCount + '</strong> из ' + totalCount + ' · Закладок: <strong>' + bookmarks.length + '</strong>';
    if (fill) fill.style.width = ratio + '%';

    var resumeBtn = document.getElementById('btn-resume');
    var last = storageGet(KEY_LAST, null);
    if (resumeBtn && last && last.file && last.file !== 'index.html') {
      var meta = getPageMeta(last.file);
      resumeBtn.href = last.file + (last.y > 120 ? '#pos=' + last.y : '');
      resumeBtn.textContent = 'Продолжить: ' + meta.short + (last.pct ? ' (' + last.pct + '%)' : '');
      resumeBtn.hidden = false;
    }

    document.querySelectorAll('.toc-item[data-file]').forEach(function (item) {
      var f = item.getAttribute('data-file');
      var status = item.querySelector('.toc-status');
      if (!status) return;
      var parts = [];
      if (isRead(f)) parts.push('✓ прочитано');
      if (findBookmark(f) !== -1) parts.push('★ закладка');
      status.textContent = parts.join(' · ');
      status.hidden = parts.length === 0;
    });
  }

  /* Фильтр и поиск в оглавлении на index.html */
  function initHomeToc() {
    var search = document.getElementById('toc-search');
    var pills = document.querySelectorAll('[data-toc-filter]');
    if (!search && !pills.length) return;

    var activeGroup = 'all';
    function update() {
      var q = (search ? search.value : '').trim().toLowerCase();
      var groups = document.querySelectorAll('.toc-group[data-group]');
      var visibleTotal = 0;

      groups.forEach(function (grp) {
        var gName = grp.getAttribute('data-group');
        var groupAllowed = activeGroup === 'all' || activeGroup === gName;
        var items = grp.querySelectorAll('.toc-item');
        var visibleInGroup = 0;

        items.forEach(function (li) {
          var hay = (li.textContent + ' ' + (li.getAttribute('data-keywords') || '')).toLowerCase();
          var match = groupAllowed && (!q || hay.indexOf(q) !== -1);
          li.hidden = !match;
          if (match) visibleInGroup++;
        });

        grp.hidden = visibleInGroup === 0;
        visibleTotal += visibleInGroup;
      });

      var empty = document.getElementById('toc-empty');
      if (empty) empty.hidden = visibleTotal > 0;
    }

    if (search) search.addEventListener('input', update);
    pills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        activeGroup = pill.getAttribute('data-toc-filter');
        pills.forEach(function (p) {
          p.setAttribute('aria-pressed', String(p === pill));
        });
        update();
      });
    });
  }

  /* Отслеживание прокрутки на страницах чтения */
  var scrollSaveTimer = null;
  var autoMarked = false;
  function initReadingProgress() {
    var bar = document.getElementById('progress-fill');
    function onScroll() {
      var pct = getScrollPercent();
      if (bar) bar.style.width = (currentPage.reading ? pct : 0) + '%';

      if (currentPage.reading) {
        if (pct >= 86 && !autoMarked && !isRead(currentFile)) {
          autoMarked = true;
          setRead(currentFile, true, true);
        }
        clearTimeout(scrollSaveTimer);
        scrollSaveTimer = setTimeout(function () {
          storageSet(KEY_LAST, {
            file: currentFile,
            y: Math.round(window.scrollY),
            pct: pct,
            at: Date.now()
          });
        }, 250);
      }
    }

    if (currentPage.reading) {
      storageSet(KEY_LAST, {
        file: currentFile,
        y: Math.round(window.scrollY),
        pct: getScrollPercent(),
        at: Date.now()
      });
      function jumpToHashPos() {
        var m = (window.location.hash || '').match(/^#pos=(\d+)$/);
        if (m) {
          var targetY = parseInt(m[1], 10);
          if (!isNaN(targetY) && targetY >= 0) {
            closeDrawer();
            setTimeout(function () {
              window.scrollTo({ top: targetY, behavior: 'smooth' });
            }, 60);
          }
        }
      }
      jumpToHashPos();
      window.addEventListener('hashchange', jumpToHashPos);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();
  }

  /* Сноски, зеркальный стих и акростих */
  function initTextWidgets() {
    document.querySelectorAll('.fn-ref[aria-controls]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = document.getElementById(btn.getAttribute('aria-controls'));
        if (!target) return;
        var open = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!open));
        target.hidden = open;
      });
    });

    var mirrorBtn = document.querySelector('[data-mirror-btn]');
    if (mirrorBtn) {
      var surface = document.getElementById('mirror-surface');
      var status = document.getElementById('mirror-status');
      mirrorBtn.addEventListener('click', function () {
        var mirrored = surface.classList.toggle('is-mirrored');
        mirrorBtn.textContent = mirrored ? 'Приложить зеркало' : 'Повернуть, как в книге';
        if (status) {
          status.textContent = mirrored
            ? 'Зазеркальная запись (справа налево)'
            : 'Отражение в каминном зеркале';
        }
      });
    }

    var acBtn = document.querySelector('[data-acrostic-btn]');
    if (acBtn) {
      var acBox = document.getElementById('acrostic-box');
      var acReveal = document.getElementById('acrostic-reveal');
      acBtn.addEventListener('click', function () {
        var on = acBox.classList.toggle('is-highlighted');
        acBtn.textContent = on ? 'Скрыть подсветку' : 'Подсветить акростих';
        if (acReveal) acReveal.hidden = !on;
      });
    }
  }

  /* Словарь героев (personazhi.html) */
  function initGlossary() {
    var app = document.getElementById('glossary-app');
    if (!app) return;
    var search = document.getElementById('glossary-search');
    var pills = app.querySelectorAll('[data-gl-filter]');
    var active = 'all';

    function update() {
      var q = (search ? search.value : '').trim().toLowerCase();
      var total = 0;
      app.querySelectorAll('.glossary-section').forEach(function (sec) {
        var cat = sec.getAttribute('data-cat');
        var allowed = active === 'all' || active === cat;
        var count = 0;
        sec.querySelectorAll('.glossary-card').forEach(function (card) {
          var ok = allowed && (!q || card.textContent.toLowerCase().indexOf(q) !== -1);
          card.hidden = !ok;
          if (ok) count++;
        });
        sec.hidden = count === 0;
        total += count;
      });
      var empty = document.getElementById('glossary-empty');
      if (empty) empty.hidden = total > 0;
    }

    if (search) search.addEventListener('input', update);
    pills.forEach(function (p) {
      p.addEventListener('click', function () {
        active = p.getAttribute('data-gl-filter');
        pills.forEach(function (x) { x.setAttribute('aria-pressed', String(x === p)); });
        update();
      });
    });
  }

  /* Интерактивная шахматная задача 1871 года (shahmaty.html) */
  function initChessApp() {
    var root = document.getElementById('chess-app');
    if (!root) return;

    var GLYPHS = {
      wK: '♔', wQ: '♕', wR: '♖', wN: '♘', wP: '♙',
      rK: '♚', rQ: '♛', rN: '♞'
    };

    var INITIAL = {
      c6: { t: 'wK', name: 'Белый Король' },
      c1: { t: 'wQ', name: 'Белая Королева' },
      f1: { t: 'wR', name: 'Белая Ладья' },
      f5: { t: 'wN', name: 'Белый Конь' },
      d2: { t: 'wP', name: 'Белая пешка (Алиса)', alice: true },
      e4: { t: 'rK', name: 'Чёрный (Красный) Король' },
      e2: { t: 'rQ', name: 'Чёрная (Красная) Королева' },
      g8: { t: 'rN', name: 'Чёрный (Красный) Конь' }
    };

    var STEPS = [
      {
        code: 'Старт',
        short: 'Расстановка фигур (1871)',
        title: 'Начальная позиция на доске',
        desc: 'Алиса начинает партию как пешка Белой Королевы на поле d2. По замыслу Льюиса Кэрролла, белые должны довести её до восьмой горизонтали и поставить мат Королю на e4.',
        link: 'prolog.html',
        linkText: 'Открыть Пролог'
      },
      {
        code: '1… Фh5',
        short: 'Чёрная Королева уходит вдаль',
        from: 'e2', to: 'h5',
        title: 'Встреча в Саду живых цветов',
        desc: 'Чёрная (в английском оригинале — Красная) Королева объясняет Алисе правила страны-доски, заставляет бежать изо всех сил, чтобы остаться на месте, и стремительно уносится на h5.',
        link: 'glava-02.html',
        linkText: 'Читать главу II'
      },
      {
        code: '2. d4',
        short: 'Алиса едет поездом через два поля',
        from: 'd2', to: 'd4',
        title: 'Двойной первый ход пешки',
        desc: 'Согласно шахматному правилу, пешка может в первый ход шагнуть через два поля. Поэтому третье поле Алиса проскакивает в поезде и попадает прямо на d4.',
        link: 'glava-03.html',
        linkText: 'Читать главу III'
      },
      {
        code: '3. Фc4',
        short: 'Белая Королева ловит шаль',
        from: 'c1', to: 'c4',
        title: 'У леса Труляля и Траляля',
        desc: 'Пока Алиса слушает балладу о Тюлене и Плотнике и наблюдает за спящим Королём, Белая Королева спешит через доску вслед за улетевшей шалью.',
        link: 'glava-04.html',
        linkText: 'Читать главу IV'
      },
      {
        code: '4. Фc5',
        short: 'Белая Королева встречает Алису',
        from: 'c4', to: 'c5',
        title: 'Шаль поймана',
        desc: 'Белая Королева переходит на пятую горизонталь. Она рассказывает о жизни задом наперёд и о варенье, которое бывает «вчера и завтра, но никогда сегодня».',
        link: 'glava-05.html',
        linkText: 'Читать главу V'
      },
      {
        code: '5. d5',
        short: 'Алиса пересекает ручей в лавку',
        from: 'd4', to: 'd5',
        title: 'Переход на пятую горизонталь',
        desc: 'Вместе с Королевой Алиса перепрыгивает ручей. Королева превращается в Овцу, уютная лавка — в лодку среди душистых камышей, а потом снова в лавку.',
        link: 'glava-05.html',
        linkText: 'Читать главу V'
      },
      {
        code: '6. Фf8',
        short: 'Белая Королева оставляет Алису',
        from: 'c5', to: 'f8',
        title: 'Яйцо на полке',
        desc: 'Белая Королева уходит вглубь доски, а яйцо, купленное Алисой в лавке, становится всё больше и превращается в Шалтая-Болтая.',
        link: 'glava-05.html',
        linkText: 'Читать главу V'
      },
      {
        code: '7. d6',
        short: 'Алиса переходит к шестому полю',
        from: 'd5', to: 'd6',
        title: 'После беседы с Шалтаем-Болтаем',
        desc: 'Узнав смысл «слов-бумажников» из загадочного стихотворения и услышав оглушительный грохот за спиной, Алиса шагает на шестую горизонталь.',
        link: 'glava-06.html',
        linkText: 'Читать главу VI'
      },
      {
        code: '8. Фc8',
        short: 'Белая Королева спасается бегством',
        from: 'f8', to: 'c8',
        title: 'Лев и Единорог',
        desc: 'Через лес мчится вся королевская рать. Белая Королева убегает на c8, пока в городе Лев и Единорог делят корону и угощают всех зазеркальным пирогом.',
        link: 'glava-07.html',
        linkText: 'Читать главу VII'
      },
      {
        code: '9. d7',
        short: 'Алиса вступает в лес (d7)',
        from: 'd6', to: 'd7',
        title: 'Один шаг до короны',
        desc: 'Перепрыгнув ручей после оглушительного барабанного боя, Алиса оказывается на седьмом поле — в тихом лесу, всего в шаге от заветной восьмой линии.',
        link: 'glava-08.html',
        linkText: 'Читать главу VIII'
      },
      {
        code: '10. … Кe7+',
        short: 'Чёрный Конь берёт Алису в плен',
        from: 'g8', to: 'e7',
        title: 'Шах Белому Королю!',
        desc: 'На Алису налетел Чёрный Конь с криком «Сдавайся, ты в плену!» — и на шахматной доске этот ход действительно объявляет шах Белому Королю на c6.',
        link: 'glava-08.html',
        linkText: 'Читать главу VIII'
      },
      {
        code: '11. К×e7',
        short: 'Белый Конь освобождает Алису',
        from: 'f5', to: 'e7',
        title: 'Поединок двух Рыцарей',
        desc: 'Белый Конь сбивает противника (снимает с доски Чёрного Коня) и нежно провожает Алису к опушке, хвастаясь своими диковинными изобретениями.',
        link: 'glava-08.html',
        linkText: 'Читать главу VIII'
      },
      {
        code: '12. Кf5',
        short: 'Белый Конь прощается',
        from: 'e7', to: 'f5',
        title: 'Прощальная песня на закате',
        desc: 'Спев тихую балладу о старике на воротах, Белый Конь просит Алису помахать ему платком и возвращается обратно на f5.',
        link: 'glava-08.html',
        linkText: 'Читать главу VIII'
      },
      {
        code: '13. d8=Ф',
        short: 'Алиса становится Королевой',
        from: 'd7', to: 'd8', promote: 'wQ',
        title: 'Золотая корона',
        desc: 'Алиса перепрыгивает последний ручей, ступает на мягкий мох восьмой горизонтали — и обнаруживает на своей голове тяжёлую золотую корону.',
        link: 'glava-09.html',
        linkText: 'Читать главу IX'
      },
      {
        code: '14. … Фe8',
        short: 'Чёрная Королева приходит на пир',
        from: 'h5', to: 'e8',
        title: 'Экзамен и дворец трёх Королев',
        desc: 'Чёрная Королева появляется рядом на e8; вместе с Белой она устраивает Алисе шуточный экзамен, после чего все три входят во дворец («рокировка»).',
        link: 'glava-09.html',
        linkText: 'Читать главу IX'
      },
      {
        code: '15. Фa6',
        short: 'Белая Королева исчезает в супе',
        from: 'c8', to: 'a6',
        title: 'Переполох за столом',
        desc: 'На пиру оживают свечи, бутылки и пудинг. Белая Королева ныряет в супницу — её переход на a6 перекрывает диагональ a6–d3, запирая вражеского Короля!',
        link: 'glava-09.html',
        linkText: 'Читать главу IX'
      },
      {
        code: '16. Ф×e8#',
        short: 'Алиса трясёт Королеву — мат!',
        from: 'd8', to: 'e8',
        title: 'Мат Чёрному Королю',
        desc: 'Алиса хватает Чёрную Королеву и трясёт её, пока та не превращается в котёнка Китти. На e4 у Короля нет ни одного свободного поля: партия и сон завершены.',
        link: 'glava-10.html',
        linkText: 'Читать главу X'
      }
    ];

    var boardEl = document.getElementById('chess-grid');
    var listEl = document.getElementById('chess-move-list');
    var stepTag = document.getElementById('chess-step-tag');
    var stepTitle = document.getElementById('chess-step-title');
    var stepDesc = document.getElementById('chess-step-desc');
    var stepLink = document.getElementById('chess-step-link');
    var btnPrev = document.getElementById('chess-prev');
    var btnNext = document.getElementById('chess-next');
    var btnPlay = document.getElementById('chess-play');
    var btnReset = document.getElementById('chess-reset');

    var files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    var step = 0;
    var timer = null;

    function computePosition(targetStep) {
      var pos = {};
      Object.keys(INITIAL).forEach(function (sq) {
        pos[sq] = Object.assign({}, INITIAL[sq]);
      });
      for (var i = 1; i <= targetStep; i++) {
        var mv = STEPS[i];
        if (mv.from && mv.to && pos[mv.from]) {
          var piece = pos[mv.from];
          delete pos[mv.from];
          if (mv.promote) {
            piece = { t: mv.promote, name: 'Королева Алиса', alice: true };
          }
          pos[mv.to] = piece;
        }
      }
      return pos;
    }

    function stopPlay() {
      if (timer) {
        clearInterval(timer);
        timer = null;
        if (btnPlay) btnPlay.textContent = '▶ Автопоказ';
      }
    }

    function render(nextStep) {
      step = Math.max(0, Math.min(STEPS.length - 1, nextStep));
      var pos = computePosition(step);
      var cur = STEPS[step];

      var html = '';
      for (var rank = 8; rank >= 1; rank--) {
        for (var f = 0; f < 8; f++) {
          var sq = files[f] + rank;
          var cls = 'sq ' + ((rank + f) % 2 === 0 ? 'dark' : 'light');
          if (cur.from === sq) cls += ' hl-from';
          if (cur.to === sq) cls += ' hl-to';
          var piece = pos[sq];
          var pHtml = piece
            ? '<span class="piece ' + piece.t[0] + (piece.alice ? ' alice' : '') + '" title="' + piece.name + '">' + GLYPHS[piece.t] + '</span>'
            : '';
          var rLabel = f === 0 ? '<span class="sq-coord-rank">' + rank + '</span>' : '';
          var fLabel = rank === 1 ? '<span class="sq-coord-file">' + files[f] + '</span>' : '';
          html += '<div class="' + cls + '" role="gridcell" aria-label="Поле ' + sq + (piece ? ': ' + piece.name : '') + '">' + rLabel + fLabel + pHtml + '</div>';
        }
      }
      boardEl.innerHTML = html;

      stepTag.textContent = step === 0 ? 'Исходная позиция' : 'Шаг ' + step + ' из ' + (STEPS.length - 1) + ' · ' + cur.code;
      stepTitle.textContent = cur.title;
      stepDesc.textContent = cur.desc;
      stepLink.href = cur.link;
      stepLink.textContent = cur.linkText + ' →';

      btnPrev.disabled = step === 0;
      btnNext.disabled = step === STEPS.length - 1;

      listEl.querySelectorAll('.move-btn').forEach(function (b, idx) {
        if (idx === step) b.setAttribute('aria-current', 'step');
        else b.removeAttribute('aria-current');
      });
    }

    listEl.innerHTML = STEPS.map(function (s, idx) {
      return (
        '<li><button type="button" class="move-btn" data-step="' + idx + '">' +
          '<span class="move-num">' + (idx === 0 ? '•' : idx) + '</span>' +
          '<span class="move-code">' + s.code + '</span>' +
          '<span>' + s.short + '</span>' +
        '</button></li>'
      );
    }).join('');

    listEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-step]');
      if (!btn) return;
      stopPlay();
      render(parseInt(btn.getAttribute('data-step'), 10));
    });

    btnPrev.addEventListener('click', function () { stopPlay(); render(step - 1); });
    btnNext.addEventListener('click', function () { stopPlay(); render(step + 1); });
    btnReset.addEventListener('click', function () { stopPlay(); render(0); });
    btnPlay.addEventListener('click', function () {
      if (timer) {
        stopPlay();
        return;
      }
      if (step >= STEPS.length - 1) render(0);
      btnPlay.textContent = '⏸ Пауза';
      timer = setInterval(function () {
        if (step >= STEPS.length - 1) {
          stopPlay();
        } else {
          render(step + 1);
        }
      }, 1500);
    });

    render(0);
  }

  /* Глобальные события интерфейса */
  function bindEvents() {
    document.addEventListener('click', function (e) {
      var themeBtn = e.target.closest('[data-set-theme]');
      if (themeBtn) {
        prefs.theme = themeBtn.getAttribute('data-set-theme');
        savePrefs();
        return;
      }

      var fontBtn = e.target.closest('[data-set-font]');
      if (fontBtn) {
        prefs.font = fontBtn.getAttribute('data-set-font');
        savePrefs();
        return;
      }

      var measureBtn = e.target.closest('[data-set-measure]');
      if (measureBtn) {
        prefs.measure = measureBtn.getAttribute('data-set-measure');
        savePrefs();
        return;
      }

      var leadingBtn = e.target.closest('[data-set-leading]');
      if (leadingBtn) {
        prefs.leading = leadingBtn.getAttribute('data-set-leading');
        savePrefs();
        return;
      }

      var rmMark = e.target.closest('[data-remove-mark]');
      if (rmMark) {
        removeBookmark(rmMark.getAttribute('data-remove-mark'));
        return;
      }

      var target = e.target.closest('button');
      if (target) {
        if (target.id === 'btn-font-dec') { prefs.sizeIdx--; savePrefs(); return; }
        if (target.id === 'btn-font-inc') { prefs.sizeIdx++; savePrefs(); return; }
        if (target.id === 'btn-prefs-reset') {
          prefs = Object.assign({}, DEFAULT_PREFS);
          savePrefs();
          showToast('Настройки сброшены');
          return;
        }
        if (target.id === 'btn-prefs') {
          var pop = document.getElementById('prefs-popover');
          var willOpen = pop.hidden;
          closeDrawer();
          pop.hidden = !willOpen;
          target.setAttribute('aria-expanded', String(willOpen));
          return;
        }
        if (target.id === 'btn-toc') { openDrawer('toc'); return; }
        if (target.id === 'btn-marks') { openDrawer('marks'); return; }
        if (target.id === 'btn-mark-here' || target.id === 'btn-chapter-bookmark') { toggleBookmark(); return; }
        if (target.id === 'btn-chapter-read') { setRead(currentFile, !isRead(currentFile)); return; }
        if (target.id === 'btn-drawer-close') { closeDrawer(); return; }
        if (target.id === 'tab-toc') { openDrawer('toc'); return; }
        if (target.id === 'tab-marks') { openDrawer('marks'); return; }
      }

      if (e.target.id === 'drawer-backdrop') {
        closeDrawer();
        return;
      }

      var popover = document.getElementById('prefs-popover');
      if (popover && !popover.hidden && !popover.contains(e.target) && !e.target.closest('#btn-prefs')) {
        closePrefs();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closePrefs();
        closeDrawer();
        return;
      }
      var tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return;

      if (currentPage.reading && (e.key === 'b' || e.key === 'B' || e.key === 'и' || e.key === 'И')) {
        toggleBookmark();
      } else if (e.key === 'ArrowLeft') {
        var prev = document.getElementById('pager-prev');
        if (prev) window.location.href = prev.getAttribute('href');
      } else if (e.key === 'ArrowRight') {
        var next = document.getElementById('pager-next');
        if (next) window.location.href = next.getAttribute('href');
      }
    });
  }

  function init() {
    buildChrome();
    applyPrefs();
    syncBookmarkAndReadUI();
    renderHomeStatus();
    initHomeToc();
    initReadingProgress();
    initTextWidgets();
    initGlossary();
    initChessApp();
    bindEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
