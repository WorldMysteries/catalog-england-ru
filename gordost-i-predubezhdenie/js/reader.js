/* ==========================================================================
   «Гордость и предубеждение» — Сценарий чтения (чистый скрипт без библиотек)
   ========================================================================== */

(function () {
  'use strict';

  var STORAGE_PREFIX = 'austen_pp_';
  var TOTAL_READING_PAGES = 19; // 18 глав + послесловие
  var FONT_MIN = 15;
  var FONT_MAX = 23;
  var FONT_STEP = 2;

  var defaults = {
    theme: 'light',
    fontSize: 19,
    lineHeight: '1.78',
    fontFamily: 'serif',
    align: 'left'
  };

  var CHAPTER_INDEX = [
    { group: 'Том I', num: '01', id: '01-longborn', file: '01-longborn.html', title: 'Незерфилд сдан: визит мистера Беннета' },
    { group: 'Том I', num: '02', id: '02-bal-v-meritone', file: '02-bal-v-meritone.html', title: 'Бал в Меритоне: первое оскорбление' },
    { group: 'Том I', num: '03', id: '03-luch-krasoty', file: '03-luch-krasoty.html', title: 'Прекрасные глаза и прогулка под дождём' },
    { group: 'Том I', num: '04', id: '04-nezerfild', file: '04-nezerfild.html', title: 'Гостиная Незерфилда: гордость под прицелом' },
    { group: 'Том I', num: '05', id: '05-kollinz-i-uikem', file: '05-kollinz-i-uikem.html', title: 'Мистер Коллинз и рассказ Джорджа Уикема' },
    { group: 'Том I', num: '06', id: '06-bal-v-nezerfilde', file: '06-bal-v-nezerfilde.html', title: 'Бал в Незерфилде, отказ Коллинзу и отъезд' },
    { group: 'Том II', num: '07', id: '07-zima-i-razluka', file: '07-zima-i-razluka.html', title: 'Зима в Лондоне: горечь Джейн и брак Шарлотты' },
    { group: 'Том II', num: '08', id: '08-doroga-v-kent', file: '08-doroga-v-kent.html', title: 'Путь в Кент и приём в Розингс-парке' },
    { group: 'Том II', num: '09', id: '09-klavesin-i-tropinki', file: '09-klavesin-i-tropinki.html', title: 'У клавесина и на парковых аллеях' },
    { group: 'Том II', num: '10', id: '10-pervoe-predlozhenie', file: '10-pervoe-predlozhenie.html', title: 'Первое предложение: буря объяснения' },
    { group: 'Том II', num: '11', id: '11-pismo-darsi', file: '11-pismo-darsi.html', title: 'Утреннее письмо: крушение предубеждения' },
    { group: 'Том II', num: '12', id: '12-vozvrashchenie', file: '12-vozvrashchenie.html', title: 'Возвращение домой и отъезд Лидии в Брайтон' },
    { group: 'Том III', num: '13', id: '13-pemberli', file: '13-pemberli.html', title: 'Пемберли: портрет и неожиданный хозяин' },
    { group: 'Том III', num: '14', id: '14-lembton', file: '14-lembton.html', title: 'Джорджиана и тёплые дни в Лэмбтоне' },
    { group: 'Том III', num: '15', id: '15-begstvo-lidii', file: '15-begstvo-lidii.html', title: 'Два письма из Лонгборна: побег Лидии' },
    { group: 'Том III', num: '16', id: '16-spasenie', file: '16-spasenie.html', title: 'Сделка в тени: возвращение и тайна свадьбы' },
    { group: 'Том III', num: '17', id: '17-ledi-ketrin', file: '17-ledi-ketrin.html', title: 'Возвращение Бингли и визит леди Кэтрин' },
    { group: 'Том III', num: '18', id: '18-primirenie', file: '18-primirenie.html', title: 'Прогулка вдвоём и финал трёх домов' },
    { group: 'Приложения', num: 'XIX', id: 'posleslovie', file: 'posleslovie.html', title: 'Послесловие: судьба романа' },
    { group: 'Приложения', num: '§', id: 'pisma', file: 'pisma.html', title: 'Письма романа' },
    { group: 'Приложения', num: '§', id: 'personazhi', file: 'personazhi.html', title: 'Герои и поместья' },
    { group: 'Приложения', num: '§', id: 'o-knige', file: 'o-knige.html', title: 'О романе и эпохе' }
  ];

  var drawerMode = 'bookmarks'; // 'bookmarks' | 'toc'
  var toastTimer = null;
  var scrollRaf = 0;
  var embeddedPages = null;
  var nativeFilesVerified = null; // null = не проверено, true = реальные файлы доступны, false = автономный режим одного файла

  /* ---------- Безопасное хранилище ---------- */

  function readStore(key, fallback) {
    try {
      var raw = window.localStorage.getItem(STORAGE_PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function writeStore(key, value) {
    try {
      window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    } catch (e) {
      // Хранилище недоступно (приватный режим или ограничения окна)
    }
  }

  function readSession(key) {
    try {
      var val = window.sessionStorage.getItem(STORAGE_PREFIX + key);
      if (val !== null) window.sessionStorage.removeItem(STORAGE_PREFIX + key);
      return val ? JSON.parse(val) : null;
    } catch (e) {
      return null;
    }
  }

  function writeSession(key, value) {
    try {
      window.sessionStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    } catch (e) {
      // Пропускаем
    }
  }

  /* ---------- Состояние текущей страницы ---------- */

  function getPageInfo() {
    var body = document.body;
    return {
      id: body.getAttribute('data-page-id') || 'index',
      file: body.getAttribute('data-page-file') || 'index.html',
      kind: body.getAttribute('data-page-kind') || 'info',
      title: body.getAttribute('data-page-title') || document.title,
      meta: body.getAttribute('data-page-meta') || '',
      prev: body.getAttribute('data-prev') || '',
      next: body.getAttribute('data-next') || ''
    };
  }

  function getSettings() {
    return {
      theme: readStore('theme', defaults.theme),
      fontSize: readStore('fontSize', defaults.fontSize),
      lineHeight: String(readStore('lineHeight', defaults.lineHeight)),
      fontFamily: readStore('fontFamily', defaults.fontFamily),
      align: readStore('align', defaults.align)
    };
  }

  function getBookmarks() {
    var list = readStore('bookmarks', []);
    return Array.isArray(list) ? list : [];
  }

  function saveBookmarks(list) {
    writeStore('bookmarks', list);
  }

  function getReadMap() {
    var map = readStore('read', {});
    return map && typeof map === 'object' ? map : {};
  }

  function saveReadMap(map) {
    writeStore('read', map);
  }

  function getScrollPercent() {
    var doc = document.documentElement;
    var scrollable = doc.scrollHeight - window.innerHeight;
    if (scrollable <= 40) return 100;
    var pct = Math.round((window.scrollY / scrollable) * 100);
    return Math.max(0, Math.min(100, pct));
  }

  /* ---------- Применение типографики и темы ---------- */

  function applySettings(s) {
    var root = document.documentElement;
    root.setAttribute('data-theme', s.theme);
    root.setAttribute('data-font', s.fontFamily);
    root.setAttribute('data-align', s.align);
    root.style.setProperty('--reading-size', s.fontSize + 'px');
    root.style.setProperty('--reading-leading', s.lineHeight);
    syncSettingsControls(s);
  }

  function syncSettingsControls(s) {
    document.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-set-theme') === s.theme));
    });
    document.querySelectorAll('[data-set-font]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-set-font') === s.fontFamily));
    });
    document.querySelectorAll('[data-set-leading]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-set-leading') === s.lineHeight));
    });
    document.querySelectorAll('[data-set-align]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-set-align') === s.align));
    });
    var readout = document.getElementById('font-size-readout');
    if (readout) readout.textContent = s.fontSize + ' пт';
    var dec = document.querySelector('[data-size-step="-1"]');
    var inc = document.querySelector('[data-size-step="1"]');
    if (dec) dec.disabled = s.fontSize <= FONT_MIN;
    if (inc) inc.disabled = s.fontSize >= FONT_MAX;
  }

  /* ---------- Уведомление ---------- */

  function showToast(message) {
    var el = document.getElementById('reader-toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.classList.remove('is-visible');
    }, 2200);
  }

  /* ---------- Закладки ---------- */

  function isBookmarked(pageId) {
    return getBookmarks().some(function (b) {
      return b.id === pageId;
    });
  }

  function toggleBookmark() {
    var page = getPageInfo();
    if (page.kind !== 'chapter') {
      openDrawer();
      return;
    }
    var list = getBookmarks();
    var idx = list.findIndex(function (b) {
      return b.id === page.id;
    });

    if (idx !== -1) {
      list.splice(idx, 1);
      saveBookmarks(list);
      showToast('Закладка снята');
    } else {
      var pct = getScrollPercent();
      list.unshift({
        id: page.id,
        file: page.file,
        title: page.title,
        meta: page.meta,
        scrollY: Math.round(window.scrollY),
        percent: pct,
        savedAt: Date.now()
      });
      saveBookmarks(list);
      showToast(pct > 3 ? 'Закладка сохранена (' + pct + '%)' : 'Глава добавлена в закладки');
    }

    syncBookmarkButtons();
    renderBookmarksDrawer();
    enhanceIndexPage();
  }

  function syncBookmarkButtons() {
    var page = getPageInfo();
    var marks = getBookmarks();
    var marked = page.kind === 'chapter' && isBookmarked(page.id);

    var headerPin = document.getElementById('header-bookmark-toggle');
    if (headerPin) {
      headerPin.hidden = page.kind !== 'chapter';
      headerPin.classList.toggle('is-bookmarked', marked);
      headerPin.setAttribute('aria-pressed', String(marked));
      headerPin.setAttribute('aria-label', marked ? 'Снять закладку' : 'Поставить закладку');
      var path = headerPin.querySelector('path');
      if (path) path.setAttribute('fill', marked ? 'currentColor' : 'none');
    }

    var badge = document.getElementById('bookmarks-count');
    if (badge) {
      badge.textContent = marks.length > 0 ? String(marks.length) : '';
      badge.setAttribute('data-count', String(marks.length));
    }

    document.querySelectorAll('[data-toggle-bookmark]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(marked));
      var span = btn.querySelector('span');
      if (span) span.textContent = marked ? 'В закладках' : 'Поставить закладку';
      var p = btn.querySelector('path');
      if (p) p.setAttribute('fill', marked ? 'currentColor' : 'none');
    });
  }

  function renderDrawerToc(container, readMap) {
    var currentId = getPageInfo().id;
    var frag = document.createDocumentFragment();
    var lastGroup = '';
    var ul = null;

    CHAPTER_INDEX.forEach(function (ch) {
      if (ch.group !== lastGroup) {
        lastGroup = ch.group;
        var h = document.createElement('div');
        h.className = 'drawer-toc-group';
        h.textContent = ch.group;
        frag.appendChild(h);
        ul = document.createElement('ul');
        ul.className = 'drawer-toc-list';
        frag.appendChild(ul);
      }

      var li = document.createElement('li');
      var a = document.createElement('a');
      a.className = 'drawer-toc-link' + (ch.id === currentId ? ' is-current' : '');
      a.href = ch.file;
      a.addEventListener('click', closeDrawer);

      var left = document.createElement('span');
      left.className = 'drawer-toc-left';
      var num = document.createElement('span');
      num.className = 'drawer-toc-num';
      num.textContent = ch.num;
      var txt = document.createElement('span');
      txt.textContent = ch.title;
      left.appendChild(num);
      left.appendChild(txt);
      a.appendChild(left);

      if (readMap[ch.id]) {
        var chk = document.createElement('span');
        chk.className = 'drawer-toc-check';
        chk.setAttribute('aria-label', 'прочитано');
        chk.textContent = '✓';
        a.appendChild(chk);
      }

      li.appendChild(a);
      ul.appendChild(li);
    });

    container.innerHTML = '';
    container.appendChild(frag);
  }

  function renderBookmarksDrawer() {
    var container = document.getElementById('bookmarks-content');
    if (!container) return;
    var marks = getBookmarks();
    var readMap = getReadMap();
    var readCount = Object.keys(readMap).length;

    document.querySelectorAll('[data-drawer-tab]').forEach(function (tab) {
      tab.setAttribute('aria-selected', String(tab.getAttribute('data-drawer-tab') === drawerMode));
    });

    var tally = document.getElementById('drawer-read-tally');
    if (tally) {
      tally.textContent = 'Прочитано: ' + Math.min(readCount, TOTAL_READING_PAGES) + ' из ' + TOTAL_READING_PAGES;
    }

    if (drawerMode === 'toc') {
      renderDrawerToc(container, readMap);
      return;
    }

    if (marks.length === 0) {
      container.innerHTML =
        '<div class="drawer-empty">' +
        'Пока нет ни одной закладки.<br>' +
        'Откройте любую главу и нажмите значок ленты — издание запомнит точное место на странице.' +
        '</div>';
      return;
    }

    var ul = document.createElement('ul');
    ul.className = 'bookmark-list';

    marks.forEach(function (item) {
      var li = document.createElement('li');
      li.className = 'bookmark-item';

      var link = document.createElement('a');
      link.className = 'bookmark-link';
      link.href = item.file;
      link.setAttribute('data-jump-scroll', String(item.scrollY || 0));
      link.setAttribute('data-jump-id', item.id);

      var title = document.createElement('span');
      title.className = 'bookmark-title';
      title.textContent = item.title;

      var meta = document.createElement('span');
      meta.className = 'bookmark-meta';
      var posText = item.percent && item.percent > 2 ? ' · около ' + item.percent + '%' : ' · начало главы';
      meta.textContent = (item.meta || 'Глава') + posText;

      link.appendChild(title);
      link.appendChild(meta);

      link.addEventListener('click', function () {
        if (item.scrollY > 0) {
          writeSession('pending_scroll', { id: item.id, y: item.scrollY });
        }
        closeDrawer();
      });

      var removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'bookmark-remove';
      removeBtn.setAttribute('aria-label', 'Удалить закладку «' + item.title + '»');
      removeBtn.innerHTML = '&times;';
      removeBtn.addEventListener('click', function () {
        var next = getBookmarks().filter(function (b) {
          return b.id !== item.id;
        });
        saveBookmarks(next);
        syncBookmarkButtons();
        renderBookmarksDrawer();
        enhanceIndexPage();
        showToast('Закладка удалена');
      });

      li.appendChild(link);
      li.appendChild(removeBtn);
      ul.appendChild(li);
    });

    container.innerHTML = '';
    container.appendChild(ul);
  }

  /* ---------- Отметка «Прочитано» ---------- */

  function isRead(pageId) {
    return Boolean(getReadMap()[pageId]);
  }

  function setRead(pageId, value, silent) {
    var map = getReadMap();
    var prev = Boolean(map[pageId]);
    if (prev === value) return;
    if (value) {
      map[pageId] = true;
    } else {
      delete map[pageId];
    }
    saveReadMap(map);
    syncReadButtons();
    renderBookmarksDrawer();
    enhanceIndexPage();
    if (!silent) {
      showToast(value ? 'Глава отмечена как прочитанная' : 'Отметка о прочтении снята');
    }
  }

  function syncReadButtons() {
    var page = getPageInfo();
    var read = page.kind === 'chapter' && isRead(page.id);
    document.querySelectorAll('[data-toggle-read]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(read));
      var span = btn.querySelector('span');
      if (span) span.textContent = read ? 'Прочитано' : 'Отметить прочитанным';
    });
  }

  /* ---------- Прогресс прокрутки и последняя страница ---------- */

  function updateProgress() {
    var bar = document.getElementById('reading-progress-bar');
    if (!bar) return;
    var page = getPageInfo();

    if (page.kind === 'chapter') {
      var pct = getScrollPercent();
      bar.style.width = pct + '%';

      writeStore('lastRead', {
        id: page.id,
        file: page.file,
        title: page.title,
        meta: page.meta,
        scrollY: Math.round(window.scrollY),
        percent: pct,
        updatedAt: Date.now()
      });

      if (pct >= 84 && !isRead(page.id)) {
        setRead(page.id, true, true);
      }
    } else if (page.id === 'index') {
      var readCount = Object.keys(getReadMap()).length;
      var overall = Math.round((Math.min(readCount, TOTAL_READING_PAGES) / TOTAL_READING_PAGES) * 100);
      bar.style.width = overall + '%';
    } else {
      bar.style.width = getScrollPercent() + '%';
    }
  }

  function onScroll() {
    if (scrollRaf) return;
    scrollRaf = window.requestAnimationFrame(function () {
      scrollRaf = 0;
      updateProgress();
    });
  }

  function restorePendingScroll() {
    var page = getPageInfo();
    var pending = readSession('pending_scroll');
    if (pending && pending.id === page.id && pending.y > 0) {
      window.setTimeout(function () {
        window.scrollTo({ top: pending.y, behavior: 'auto' });
      }, 40);
    }
  }

  /* ---------- Поповер настроек, меню и шторка закладок ---------- */

  function togglePopover(force) {
    var pop = document.getElementById('reader-popover');
    var btn = document.getElementById('settings-toggle');
    if (!pop || !btn) return;
    var next = typeof force === 'boolean' ? force : !pop.classList.contains('is-open');
    pop.classList.toggle('is-open', next);
    btn.setAttribute('aria-expanded', String(next));
    if (next) closeMobileNav();
  }

  function openDrawer() {
    togglePopover(false);
    closeMobileNav();
    renderBookmarksDrawer();
    var drawer = document.getElementById('bookmarks-drawer');
    var backdrop = document.getElementById('drawer-backdrop');
    if (drawer) drawer.classList.add('is-open');
    if (backdrop) backdrop.classList.add('is-open');
    var closeBtn = drawer ? drawer.querySelector('.drawer-close') : null;
    if (closeBtn) closeBtn.focus();
  }

  function closeDrawer() {
    var drawer = document.getElementById('bookmarks-drawer');
    var backdrop = document.getElementById('drawer-backdrop');
    if (drawer) drawer.classList.remove('is-open');
    if (backdrop) backdrop.classList.remove('is-open');
  }

  function toggleMobileNav() {
    var nav = document.getElementById('mobile-nav');
    var btn = document.getElementById('menu-toggle');
    if (!nav || !btn) return;
    var open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    if (open) togglePopover(false);
  }

  function closeMobileNav() {
    var nav = document.getElementById('mobile-nav');
    var btn = document.getElementById('menu-toggle');
    if (nav) nav.classList.remove('is-open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  /* ---------- Главная страница: прогресс, продолжить чтение, фильтры ---------- */

  function enhanceIndexPage() {
    var toc = document.getElementById('toc');
    if (!toc) return;

    var readMap = getReadMap();
    var marks = getBookmarks();
    var markSet = {};
    marks.forEach(function (m) {
      markSet[m.id] = true;
    });

    var readCount = 0;
    toc.querySelectorAll('.toc-link[data-entry-id]').forEach(function (link) {
      var id = link.getAttribute('data-entry-id');
      var isChapter = link.getAttribute('data-entry-kind') === 'chapter';
      var read = Boolean(readMap[id]);
      var marked = Boolean(markSet[id]);
      if (isChapter && read) readCount += 1;

      link.classList.toggle('is-read', read);

      var badges = link.querySelector('.toc-badges');
      if (badges) {
        badges.innerHTML = '';
        if (marked) {
          var mSpan = document.createElement('span');
          mSpan.className = 'toc-flag toc-flag-mark';
          mSpan.textContent = 'закладка';
          badges.appendChild(mSpan);
        }
        if (read) {
          var rSpan = document.createElement('span');
          rSpan.className = 'toc-flag toc-flag-read';
          rSpan.textContent = 'прочитано';
          badges.appendChild(rSpan);
        }
      }
    });

    var tallyText = document.getElementById('toc-tally-text');
    var tallyFill = document.getElementById('toc-tally-fill');
    var pct = Math.round((readCount / TOTAL_READING_PAGES) * 100);
    if (tallyText) tallyText.textContent = 'Прочитано ' + readCount + ' из ' + TOTAL_READING_PAGES;
    if (tallyFill) tallyFill.style.width = pct + '%';

    var banner = document.getElementById('resume-banner');
    var last = readStore('lastRead', null);
    if (banner && last && last.file && last.id) {
      banner.hidden = false;
      var t = document.getElementById('resume-title');
      var m = document.getElementById('resume-meta');
      var a = document.getElementById('resume-link');
      if (t) t.textContent = last.title;
      if (m) {
        var pos = last.percent && last.percent > 2 ? ' · прочитано около ' + last.percent + '%' : '';
        m.textContent = (last.meta || 'Последняя открытая страница') + pos;
      }
      if (a) {
        a.href = last.file;
        a.onclick = function () {
          if (last.scrollY > 0) {
            writeSession('pending_scroll', { id: last.id, y: last.scrollY });
          }
        };
      }
    } else if (banner) {
      banner.hidden = true;
    }

    bindFilterButtons(toc, '[data-toc-filter]', '.toc-group', 'data-group');
  }

  function bindFilterButtons(scope, btnSelector, itemSelector, attrName) {
    var buttons = scope.querySelectorAll(btnSelector);
    if (!buttons.length) return;
    buttons.forEach(function (btn) {
      btn.onclick = function () {
        var filter = btn.getAttribute(btnSelector.slice(1, -1));
        buttons.forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        scope.querySelectorAll(itemSelector).forEach(function (item) {
          var val = item.getAttribute(attrName);
          item.hidden = filter !== 'all' && val !== filter;
        });
      };
    });
  }

  /* ---------- Словарь героев: фильтр, поиск и подсветка якоря ---------- */

  function enhanceCharactersPage() {
    var root = document.getElementById('characters-page');
    if (!root) return;

    var activeGroup = 'all';
    var searchInput = document.getElementById('character-search');
    var emptyBox = document.getElementById('characters-empty');
    var buttons = root.querySelectorAll('[data-char-filter]');

    function applyFilter() {
      var query = searchInput ? searchInput.value.trim().toLowerCase() : '';
      var visibleTotal = 0;

      root.querySelectorAll('.glossary-section').forEach(function (sec) {
        var group = sec.getAttribute('data-group');
        var groupOk = activeGroup === 'all' || group === activeGroup;
        var visibleInSec = 0;

        sec.querySelectorAll('.character-card').forEach(function (card) {
          var text = card.textContent.toLowerCase();
          var match = groupOk && (!query || text.indexOf(query) !== -1);
          card.hidden = !match;
          if (match) {
            visibleInSec += 1;
            visibleTotal += 1;
          }
        });

        sec.hidden = visibleInSec === 0;
      });

      if (emptyBox) emptyBox.hidden = visibleTotal > 0;
    }

    buttons.forEach(function (btn) {
      btn.onclick = function () {
        activeGroup = btn.getAttribute('data-char-filter');
        buttons.forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        applyFilter();
      };
    });

    if (searchInput) {
      searchInput.oninput = applyFilter;
    }
  }

  /* ---------- Архив писем: фильтр по томам ---------- */

  function enhanceLettersPage() {
    var root = document.getElementById('letters-page');
    if (!root) return;
    bindFilterButtons(root, '[data-letter-filter]', '.letter-entry', 'data-volume');
  }

  /* ---------- Кнопки внутри текущей главы ---------- */

  function bindChapterControls() {
    document.querySelectorAll('[data-toggle-bookmark]').forEach(function (btn) {
      btn.onclick = toggleBookmark;
    });
    document.querySelectorAll('[data-toggle-read]').forEach(function (btn) {
      btn.onclick = function () {
        var page = getPageInfo();
        setRead(page.id, !isRead(page.id), false);
      };
    });
  }

  /* ---------- Глобальные обработчики ---------- */

  function initGlobalEvents() {
    var settingsBtn = document.getElementById('settings-toggle');
    if (settingsBtn) {
      settingsBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        togglePopover();
      });
    }

    var pinBtn = document.getElementById('header-bookmark-toggle');
    if (pinBtn) {
      pinBtn.addEventListener('click', toggleBookmark);
    }

    var drawerBtn = document.getElementById('bookmarks-open');
    if (drawerBtn) {
      drawerBtn.addEventListener('click', openDrawer);
    }

    var backdrop = document.getElementById('drawer-backdrop');
    if (backdrop) {
      backdrop.addEventListener('click', closeDrawer);
    }

    document.querySelectorAll('[data-close-drawer]').forEach(function (btn) {
      btn.addEventListener('click', closeDrawer);
    });

    document.querySelectorAll('[data-drawer-tab]').forEach(function (tab) {
      tab.addEventListener('click', function () {
        drawerMode = tab.getAttribute('data-drawer-tab') || 'bookmarks';
        renderBookmarksDrawer();
      });
    });

    var menuBtn = document.getElementById('menu-toggle');
    if (menuBtn) {
      menuBtn.addEventListener('click', toggleMobileNav);
    }

    var resetBtn = document.getElementById('reset-progress-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (!window.confirm('Очистить отметки о прочитанных главах и все закладки?')) return;
        saveBookmarks([]);
        saveReadMap({});
        writeStore('lastRead', null);
        syncBookmarkButtons();
        syncReadButtons();
        renderBookmarksDrawer();
        enhanceIndexPage();
        updateProgress();
        showToast('История чтения очищена');
      });
    }

    document.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var s = getSettings();
        s.theme = btn.getAttribute('data-set-theme');
        writeStore('theme', s.theme);
        applySettings(s);
      });
    });

    document.querySelectorAll('[data-set-font]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var s = getSettings();
        s.fontFamily = btn.getAttribute('data-set-font');
        writeStore('fontFamily', s.fontFamily);
        applySettings(s);
      });
    });

    document.querySelectorAll('[data-set-leading]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var s = getSettings();
        s.lineHeight = btn.getAttribute('data-set-leading');
        writeStore('lineHeight', s.lineHeight);
        applySettings(s);
      });
    });

    document.querySelectorAll('[data-set-align]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var s = getSettings();
        s.align = btn.getAttribute('data-set-align');
        writeStore('align', s.align);
        applySettings(s);
      });
    });

    document.querySelectorAll('[data-size-step]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var step = parseInt(btn.getAttribute('data-size-step'), 10);
        var s = getSettings();
        s.fontSize = Math.max(FONT_MIN, Math.min(FONT_MAX, s.fontSize + step * FONT_STEP));
        writeStore('fontSize', s.fontSize);
        applySettings(s);
      });
    });

    document.addEventListener('click', function (e) {
      var pop = document.getElementById('reader-popover');
      var btn = document.getElementById('settings-toggle');
      if (pop && pop.classList.contains('is-open') && !pop.contains(e.target) && (!btn || !btn.contains(e.target))) {
        togglePopover(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        togglePopover(false);
        closeDrawer();
        closeMobileNav();
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      var page = getPageInfo();
      if (e.key === 'ArrowLeft' && page.prev) {
        navigateToHref(page.prev);
      } else if (e.key === 'ArrowRight' && page.next) {
        navigateToHref(page.next);
      }
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  }

  /* ---------- Переход между страницами и защита для изолированного предпросмотра ---------- */

  function loadEmbeddedBundle() {
    if (embeddedPages !== null) return embeddedPages;
    var node = document.getElementById('edition-bundle');
    if (!node) {
      embeddedPages = false;
      return false;
    }
    try {
      embeddedPages = JSON.parse(node.textContent);
    } catch (e) {
      embeddedPages = false;
    }
    return embeddedPages;
  }

  function isIsolatedContext() {
    var proto = window.location.protocol;
    return proto === 'about:' || proto === 'blob:' || proto === 'data:';
  }

  function parseRelativeHref(href) {
    if (!href || /^(https?:|mailto:|tel:|#)/i.test(href)) return null;
    var parts = href.split('#');
    var file = parts[0].replace(/^\.\//, '');
    if (!file || file.indexOf('/') !== -1) return null;
    if (file.slice(-5) !== '.html') return null;
    return { file: file, anchor: parts[1] || '' };
  }

  function renderEmbeddedPage(file, anchor, pushHash) {
    var bundle = loadEmbeddedBundle();
    if (!bundle || !bundle[file]) return false;

    var entry = bundle[file];
    var main = document.getElementById('main-content');
    if (!main) return false;

    document.title = entry.docTitle;
    document.body.setAttribute('data-page-id', entry.id);
    document.body.setAttribute('data-page-file', file);
    document.body.setAttribute('data-page-kind', entry.kind);
    document.body.setAttribute('data-page-title', entry.title);
    document.body.setAttribute('data-page-meta', entry.meta || '');
    document.body.setAttribute('data-prev', entry.prev || '');
    document.body.setAttribute('data-next', entry.next || '');

    main.innerHTML = entry.main;

    document.querySelectorAll('.site-nav a, .mobile-nav a').forEach(function (a) {
      var navFile = (a.getAttribute('href') || '').replace(/^\.\//, '');
      if (navFile === entry.navKey) {
        a.setAttribute('aria-current', 'page');
      } else {
        a.removeAttribute('aria-current');
      }
    });

    closeMobileNav();
    togglePopover(false);
    closeDrawer();

    initPageView();

    if (pushHash) {
      var hashStr = file === 'index.html' && !anchor ? '' : '#p=' + encodeURIComponent(file) + (anchor ? '&a=' + encodeURIComponent(anchor) : '');
      try {
        window.history.pushState({ file: file, anchor: anchor }, '', hashStr || window.location.pathname);
      } catch (e) {
        if (hashStr) window.location.hash = hashStr;
      }
    }

    var pending = readSession('pending_scroll');
    if (pending && pending.id === entry.id && pending.y > 0) {
      window.scrollTo({ top: pending.y, behavior: 'auto' });
    } else if (anchor) {
      var target = document.getElementById(anchor);
      if (target) {
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
        document.querySelectorAll('.is-highlighted').forEach(function (el) {
          el.classList.remove('is-highlighted');
        });
        target.classList.add('is-highlighted');
        window.setTimeout(function () {
          target.classList.remove('is-highlighted');
        }, 2600);
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    updateProgress();
    return true;
  }

  function navigateToHref(href) {
    var parsed = parseRelativeHref(href);
    if (!parsed) {
      window.location.href = href;
      return;
    }

    if (window.location.protocol === 'file:' || nativeFilesVerified === true) {
      window.location.href = href;
      return;
    }

    var bundle = loadEmbeddedBundle();
    if (!bundle || !bundle[parsed.file]) {
      window.location.href = href;
      return;
    }

    if (isIsolatedContext() || nativeFilesVerified === false) {
      renderEmbeddedPage(parsed.file, parsed.anchor, true);
      return;
    }

    window.fetch(parsed.file, { method: 'GET', cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('missing');
        return res.text();
      })
      .then(function (text) {
        var expected = 'data-page-id="' + bundle[parsed.file].id + '"';
        if (text.indexOf(expected) !== -1) {
          nativeFilesVerified = true;
          window.location.href = href;
        } else {
          nativeFilesVerified = false;
          renderEmbeddedPage(parsed.file, parsed.anchor, true);
        }
      })
      .catch(function () {
        nativeFilesVerified = false;
        renderEmbeddedPage(parsed.file, parsed.anchor, true);
      });
  }

  function initLinkInterception() {
    if (!loadEmbeddedBundle()) return;

    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var link = e.target.closest ? e.target.closest('a[href]') : null;
      if (!link || link.target === '_blank' || link.hasAttribute('download')) return;

      var parsed = parseRelativeHref(link.getAttribute('href'));
      if (!parsed) return;
      if (window.location.protocol === 'file:' || nativeFilesVerified === true) return;

      e.preventDefault();
      navigateToHref(link.getAttribute('href'));
    });

    function syncFromHash() {
      var hash = window.location.hash || '';
      if (hash.indexOf('#p=') === 0) {
        var raw = hash.slice(3);
        var segs = raw.split('&a=');
        var file = decodeURIComponent(segs[0]);
        var anchor = segs[1] ? decodeURIComponent(segs[1]) : '';
        nativeFilesVerified = false;
        renderEmbeddedPage(file, anchor, false);
      } else if (hash.length > 1) {
        var anchorEl = document.getElementById(decodeURIComponent(hash.slice(1)));
        if (anchorEl) {
          anchorEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          document.querySelectorAll('.is-highlighted').forEach(function (el) {
            el.classList.remove('is-highlighted');
          });
          anchorEl.classList.add('is-highlighted');
          window.setTimeout(function () {
            anchorEl.classList.remove('is-highlighted');
          }, 2600);
        }
      } else if (nativeFilesVerified === false && getPageInfo().file !== 'index.html') {
        renderEmbeddedPage('index.html', '', false);
      }
    }

    window.addEventListener('popstate', syncFromHash);
    window.addEventListener('hashchange', syncFromHash);
    if (window.location.hash && window.location.hash.indexOf('#p=') === 0) {
      syncFromHash();
    }
  }

  /* ---------- Инициализация содержимого текущей страницы ---------- */

  function initPageView() {
    bindChapterControls();
    syncBookmarkButtons();
    syncReadButtons();
    enhanceIndexPage();
    enhanceCharactersPage();
    enhanceLettersPage();
  }

  function boot() {
    applySettings(getSettings());
    initGlobalEvents();
    initPageView();
    restorePendingScroll();
    initLinkInterception();
    updateProgress();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
