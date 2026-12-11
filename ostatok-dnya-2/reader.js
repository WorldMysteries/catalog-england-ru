(function () {
  'use strict';

  var STORAGE_PREFS = 'ostatok_dnya_prefs_v1';
  var STORAGE_READ = 'ostatok_dnya_read_v1';
  var STORAGE_BOOKMARKS = 'ostatok_dnya_bookmarks_v1';
  var STORAGE_LAST = 'ostatok_dnya_last_v1';

  var CHAPTERS = [
    { id: 'prolog', href: 'prolog.html', group: 'Пролог', short: 'Пролог', title: 'Июль 1956. Дарлингтон-холл', meta: 'июль 1956 · 5 мин' },
    { id: 'salisbury-vecher', href: 'salisbury-vecher.html', group: 'Шесть дней путешествия', short: 'День I · вечер', title: 'Солсбери: дорога и величие', meta: '1956 / 1922 · 6 мин' },
    { id: 'salisbury-utro', href: 'salisbury-utro.html', group: 'Шесть дней путешествия', short: 'День II · утро', title: 'Солсбери: достоинство и тень отца', meta: '1956 / 1922 · 6 мин' },
    { id: 'mortimers-pond', href: 'mortimers-pond.html', group: 'Шесть дней путешествия', short: 'День II · полдень', title: 'Мортимерс-Понд: конференция 1923 года', meta: '1956 / 1923 · 7 мин' },
    { id: 'taunton', href: 'taunton.html', group: 'Шесть дней путешествия', short: 'День III · утро', title: 'Тонтон: серебро и уволенные горничные', meta: '1956 / 1930-е · 6 мин' },
    { id: 'moscombe', href: 'moscombe.html', group: 'Шесть дней путешествия', short: 'День III · вечер', title: 'Москомб: спор о достоинстве', meta: 'июль 1956 · 6 мин' },
    { id: 'little-compton', href: 'little-compton.html', group: 'Шесть дней путешествия', short: 'День IV · полдень', title: 'Литл-Комптон: дождь и миссис Бенн', meta: '1956 / 1936 · 7 мин' },
    { id: 'weymouth', href: 'weymouth.html', group: 'Шесть дней путешествия', short: 'День VI · вечер', title: 'Уэймут: сумерки на пирсе', meta: 'июль 1956 · 6 мин' },
    { id: 'posleslovie', href: 'posleslovie.html', group: 'Послесловие', short: 'Послесловие', title: 'Голос памяти и судьба романа', meta: '1989–2017 · 5 мин' }
  ];

  var ROUTE_STOPS = {
    darlington: {
      day: 'Пролог · июль 1956 · Оксфордшир',
      title: 'Дарлингтон-холл',
      desc: 'Отправная точка пути. Полупустое старинное поместье, перешедшее к американцу мистеру Фаррадею. Здесь Стивенс получает письмо от мисс Кентон и решается взять «Форд» на шесть дней.',
      href: 'prolog.html',
      label: 'Открыть пролог →'
    },
    salisbury: {
      day: 'День первый и утро второго · Уилтшир',
      title: 'Солсбери',
      desc: 'Первая ночёвка в пути. Взгляд на безмятежный английский пейзаж с высокого холма запускает долгий внутренний спор о том, что такое истинное величие и достоинство дворецкого.',
      href: 'salisbury-vecher.html',
      label: 'Читать главу →'
    },
    mortimer: {
      day: 'День второй — после полудня · Дорсет',
      title: 'Мортимерс-Понд',
      desc: 'Тихий пруд среди поросших травой берегов. В дневной дремоте Стивенс заново переживает мартовскую конференцию 1923 года и ночь кончины своего отца.',
      href: 'mortimers-pond.html',
      label: 'Читать главу →'
    },
    taunton: {
      day: 'День третий — утро · Сомерсет',
      title: 'Тонтон',
      desc: 'Сельская гостиница на дороге к западу. Воспоминания о блеске столового серебра неожиданно подводят к самой горькой странице тридцатых — увольнению двух еврейских горничных.',
      href: 'taunton.html',
      label: 'Читать главу →'
    },
    moscombe: {
      day: 'День третий — вечер · Девон',
      title: 'Москомб, близ Тавистока',
      desc: 'Вынужденный ночлег из-за пустого радиатора. В скромном доме Тейлоров Стивенса принимают за государственного мужа, а Гарри Смит спорит с ним о свободе и достоинстве гражданина.',
      href: 'moscombe.html',
      label: 'Читать главу →'
    },
    compton: {
      day: 'День четвёртый — после полудня · Корнуолл',
      title: 'Литл-Комптон',
      desc: 'Конечная цель путешествия. Под корнуолльским дождём в чайной гостинице «Роза» Стивенс спустя двадцать лет видит бывшую экономку и слышит то, чего не решался спросить.',
      href: 'little-compton.html',
      label: 'Читать главу →'
    },
    weymouth: {
      day: 'День шестой — вечер · побережье Дорсета',
      title: 'Уэймут',
      desc: 'Сумеречная скамья на морском пирсе. Разговор со случайным отставным слугой, зажигающиеся вдоль бухты огни и тихое согласие принять остаток собственного дня.',
      href: 'weymouth.html',
      label: 'Читать финал →'
    }
  };

  function safeGet(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function safeSet(key, val) {
    try {
      window.localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      /* без сохранения при строгой приватности */
    }
  }

  function getPrefs() {
    var d = { theme: 'paper', size: 18.5, font: 'serif', spacing: 'normal' };
    var p = safeGet(STORAGE_PREFS, null);
    if (!p || typeof p !== 'object') return d;
    return {
      theme: ['paper', 'sepia', 'night'].indexOf(p.theme) > -1 ? p.theme : d.theme,
      size: typeof p.size === 'number' && p.size >= 15 && p.size <= 23 ? p.size : d.size,
      font: p.font === 'sans' ? 'sans' : 'serif',
      spacing: p.spacing === 'airy' ? 'airy' : 'normal'
    };
  }

  function applyPrefs(prefs) {
    var root = document.documentElement;
    root.setAttribute('data-theme', prefs.theme);
    root.setAttribute('data-font', prefs.font);
    root.setAttribute('data-spacing', prefs.spacing);
    root.style.setProperty('--reader-size', prefs.size + 'px');

    document.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-set-theme') === prefs.theme ? 'true' : 'false');
    });
    document.querySelectorAll('[data-set-font]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-set-font') === prefs.font ? 'true' : 'false');
    });
    document.querySelectorAll('[data-set-spacing]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-set-spacing') === prefs.spacing ? 'true' : 'false');
    });
    var readout = document.getElementById('size-readout');
    if (readout) {
      readout.textContent = Math.round(prefs.size * 10) / 10 + ' px';
    }
  }

  function getReadIds() {
    var list = safeGet(STORAGE_READ, []);
    return Array.isArray(list) ? list : [];
  }

  function setRead(id, isRead) {
    var list = getReadIds().filter(function (item) { return item !== id; });
    if (isRead) list.push(id);
    safeSet(STORAGE_READ, list);
  }

  function getBookmarks() {
    var list = safeGet(STORAGE_BOOKMARKS, []);
    return Array.isArray(list) ? list : [];
  }

  function getScrollRatio() {
    var doc = document.documentElement;
    var max = Math.max(0, doc.scrollHeight - window.innerHeight);
    if (max <= 20) return 0;
    return Math.min(1, Math.max(0, window.scrollY / max));
  }

  function currentPageId() {
    return document.body.getAttribute('data-page') || 'index';
  }

  function isReadingPage(id) {
    return CHAPTERS.some(function (c) { return c.id === id; });
  }

  function chapterById(id) {
    for (var i = 0; i < CHAPTERS.length; i++) {
      if (CHAPTERS[i].id === id) return CHAPTERS[i];
    }
    return null;
  }

  function formatPercent(ratio) {
    return Math.round(ratio * 100) + '%';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function ensureOverlays() {
    if (!document.getElementById('settings-popover')) {
      var pop = document.createElement('div');
      pop.id = 'settings-popover';
      pop.className = 'settings-popover';
      pop.setAttribute('role', 'dialog');
      pop.setAttribute('aria-label', 'Настройки чтения');
      pop.hidden = true;
      pop.innerHTML =
        '<div class="setting-group">' +
          '<div class="setting-label"><span>Тема бумаги</span></div>' +
          '<div class="theme-row">' +
            '<button type="button" class="theme-chip" data-set-theme="paper" aria-pressed="true"><span class="theme-swatch swatch-paper"></span>Бумага</button>' +
            '<button type="button" class="theme-chip" data-set-theme="sepia" aria-pressed="false"><span class="theme-swatch swatch-sepia"></span>Сепия</button>' +
            '<button type="button" class="theme-chip" data-set-theme="night" aria-pressed="false"><span class="theme-swatch swatch-night"></span>Ночь</button>' +
          '</div>' +
        '</div>' +
        '<div class="setting-group">' +
          '<div class="setting-label"><span>Размер текста</span><span id="size-readout" class="size-readout">18.5 px</span></div>' +
          '<div class="stepper-row">' +
            '<button type="button" class="seg-btn" id="size-dec" aria-label="Уменьшить шрифт">А−</button>' +
            '<button type="button" class="seg-btn" id="size-reset" aria-label="Сбросить размер">Сброс</button>' +
            '<button type="button" class="seg-btn" id="size-inc" aria-label="Увеличить шрифт">А+</button>' +
          '</div>' +
        '</div>' +
        '<div class="setting-group">' +
          '<div class="setting-label"><span>Шрифт</span></div>' +
          '<div class="seg-two">' +
            '<button type="button" class="seg-btn" data-set-font="serif" aria-pressed="true">С засечками</button>' +
            '<button type="button" class="seg-btn" data-set-font="sans" aria-pressed="false">Без засечек</button>' +
          '</div>' +
        '</div>' +
        '<div class="setting-group">' +
          '<div class="setting-label"><span>Межстрочный интервал</span></div>' +
          '<div class="seg-two">' +
            '<button type="button" class="seg-btn" data-set-spacing="normal" aria-pressed="true">Обычный</button>' +
            '<button type="button" class="seg-btn" data-set-spacing="airy" aria-pressed="false">Свободный</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(pop);
    }

    if (!document.getElementById('drawer-backdrop')) {
      var backdrop = document.createElement('div');
      backdrop.id = 'drawer-backdrop';
      backdrop.className = 'drawer-backdrop';
      backdrop.hidden = true;
      document.body.appendChild(backdrop);

      var drawer = document.createElement('aside');
      drawer.id = 'reader-drawer';
      drawer.className = 'drawer';
      drawer.setAttribute('role', 'dialog');
      drawer.setAttribute('aria-modal', 'true');
      drawer.setAttribute('aria-label', 'Оглавление и закладки');
      drawer.hidden = true;
      drawer.innerHTML =
        '<div class="drawer-head">' +
          '<div class="drawer-tabs" role="tablist">' +
            '<button type="button" class="drawer-tab" role="tab" data-drawer-tab="toc" aria-selected="true">Оглавление</button>' +
            '<button type="button" class="drawer-tab" role="tab" data-drawer-tab="bookmarks" aria-selected="false">Закладки</button>' +
          '</div>' +
          '<button type="button" class="drawer-close" id="drawer-close" aria-label="Закрыть панель">✕</button>' +
        '</div>' +
        '<div class="drawer-body" id="drawer-body"></div>';
      document.body.appendChild(drawer);
    }

    if (!document.getElementById('fn-popover')) {
      var fn = document.createElement('div');
      fn.id = 'fn-popover';
      fn.className = 'fn-popover';
      fn.setAttribute('role', 'dialog');
      fn.setAttribute('aria-label', 'Примечание');
      fn.hidden = true;
      fn.innerHTML =
        '<div class="fn-popover-head">' +
          '<span id="fn-popover-label">Примечание</span>' +
          '<button type="button" id="fn-popover-close" aria-label="Закрыть примечание">✕</button>' +
        '</div>' +
        '<p class="fn-popover-text" id="fn-popover-text"></p>';
      document.body.appendChild(fn);
    }
  }

  var activeDrawerTab = 'toc';
  var drawerEl, backdropEl, settingsEl, fnEl;
  var customNavigate = null;

  function renderDrawer() {
    var body = document.getElementById('drawer-body');
    if (!body) return;
    var pageId = currentPageId();
    var readIds = getReadIds();

    document.querySelectorAll('[data-drawer-tab]').forEach(function (tab) {
      tab.setAttribute('aria-selected', tab.getAttribute('data-drawer-tab') === activeDrawerTab ? 'true' : 'false');
    });

    if (activeDrawerTab === 'toc') {
      var groups = ['Пролог', 'Шесть дней путешествия', 'Послесловие'];
      var out = '';
      groups.forEach(function (group) {
        out += '<p class="drawer-group-title">' + escapeHtml(group) + '</p><ul class="drawer-list">';
        CHAPTERS.filter(function (c) { return c.group === group; }).forEach(function (ch) {
          var isCur = ch.id === pageId;
          var isDone = readIds.indexOf(ch.id) > -1;
          out += '<li><a class="drawer-link' + (isCur ? ' is-current' : '') + '" href="' + ch.href + '" data-nav-href="' + ch.href + '">' +
            '<span><span class="drawer-link-title">' + escapeHtml(ch.short + '. ' + ch.title) + '</span>' +
            '<span class="drawer-link-meta">' + escapeHtml(ch.meta) + '</span></span>' +
            (isDone ? '<span class="read-mark" title="Прочитано"></span>' : '') +
            '</a></li>';
        });
        out += '</ul>';
      });
      out += '<p class="drawer-group-title">Приложения</p><ul class="drawer-list">' +
        '<li><a class="drawer-link' + (pageId === 'index' ? ' is-current' : '') + '" href="index.html" data-nav-href="index.html"><span><span class="drawer-link-title">Главная и полное оглавление</span></span></a></li>' +
        '<li><a class="drawer-link' + (pageId === 'personazhi' ? ' is-current' : '') + '" href="personazhi.html" data-nav-href="personazhi.html"><span><span class="drawer-link-title">Герои, места и реалии</span><span class="drawer-link-meta">справочник</span></span></a></li>' +
        '<li><a class="drawer-link' + (pageId === 'o-knige' ? ' is-current' : '') + '" href="o-knige.html" data-nav-href="o-knige.html"><span><span class="drawer-link-title">О романе, маршруте и хронологии</span><span class="drawer-link-meta">карта и даты</span></span></a></li>' +
        '</ul>';
      body.innerHTML = out;
    } else {
      var bms = getBookmarks();
      var html = '';
      if (isReadingPage(pageId)) {
        html += '<button type="button" class="drawer-action" id="drawer-add-bm">Сохранить текущее место в закладках</button>';
      }
      if (!bms.length) {
        html += '<p class="empty-note">Пока нет сохранённых закладок. Во время чтения нажмите значок закладки в верхней строке — страница и место прокрутки сохранятся в вашем браузере.</p>';
      } else {
        bms.forEach(function (bm, idx) {
          var target = bm.href + (bm.ratio > 0.03 ? '?bm=' + bm.ratio.toFixed(3) : '');
          html += '<div class="bookmark-item">' +
            '<a class="bookmark-item-link" href="' + target + '" data-nav-href="' + bm.href + '" data-bm-ratio="' + bm.ratio + '">' +
              '<span class="drawer-link-title">' + escapeHtml(bm.title) + '</span>' +
              '<span class="drawer-link-meta">' + escapeHtml(bm.sub + ' · ' + formatPercent(bm.ratio)) + '</span>' +
            '</a>' +
            '<button type="button" class="bookmark-remove" data-remove-bm="' + idx + '" aria-label="Удалить закладку">Убрать</button>' +
          '</div>';
        });
      }
      body.innerHTML = html;
      var addBtn = document.getElementById('drawer-add-bm');
      if (addBtn) {
        addBtn.addEventListener('click', function () {
          saveCurrentBookmark(true);
          renderDrawer();
          syncBookmarkButtons();
        });
      }
      body.querySelectorAll('[data-remove-bm]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var i = parseInt(btn.getAttribute('data-remove-bm'), 10);
          var list = getBookmarks();
          list.splice(i, 1);
          safeSet(STORAGE_BOOKMARKS, list);
          renderDrawer();
          syncBookmarkButtons();
        });
      });
    }

    body.querySelectorAll('[data-nav-href]').forEach(function (link) {
      link.addEventListener('click', function (ev) {
        if (customNavigate) {
          var ratioAttr = link.getAttribute('data-bm-ratio');
          var handled = customNavigate(link.getAttribute('data-nav-href'), ratioAttr ? parseFloat(ratioAttr) : 0);
          if (handled) {
            ev.preventDefault();
            closeDrawer();
          }
        }
      });
    });
  }

  function openDrawer(tab) {
    closeSettings();
    closeFootnote();
    activeDrawerTab = tab || 'toc';
    renderDrawer();
    backdropEl.hidden = false;
    drawerEl.hidden = false;
    requestAnimationFrame(function () {
      backdropEl.classList.add('is-open');
      drawerEl.classList.add('is-open');
    });
    var btn = document.getElementById('btn-toc');
    if (btn) btn.setAttribute('aria-expanded', 'true');
  }

  function closeDrawer() {
    if (!drawerEl || drawerEl.hidden) return;
    backdropEl.classList.remove('is-open');
    drawerEl.classList.remove('is-open');
    setTimeout(function () {
      backdropEl.hidden = true;
      drawerEl.hidden = true;
    }, 220);
    var btn = document.getElementById('btn-toc');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function toggleSettings() {
    closeDrawer();
    closeFootnote();
    var opening = settingsEl.hidden;
    settingsEl.hidden = !opening;
    var btn = document.getElementById('btn-settings');
    if (btn) btn.setAttribute('aria-expanded', opening ? 'true' : 'false');
  }

  function closeSettings() {
    if (!settingsEl || settingsEl.hidden) return;
    settingsEl.hidden = true;
    var btn = document.getElementById('btn-settings');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function showFootnote(num, text) {
    closeSettings();
    document.getElementById('fn-popover-label').textContent = 'Примечание ' + num;
    document.getElementById('fn-popover-text').innerHTML = text;
    fnEl.hidden = false;
  }

  function closeFootnote() {
    if (fnEl) fnEl.hidden = true;
  }

  function saveCurrentBookmark(forceUpdate) {
    var id = currentPageId();
    var ch = chapterById(id);
    if (!ch) return false;
    var list = getBookmarks();
    var existing = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) { existing = i; break; }
    }
    var ratio = getScrollRatio();
    if (existing > -1 && !forceUpdate) {
      list.splice(existing, 1);
      safeSet(STORAGE_BOOKMARKS, list);
      return false;
    }
    var entry = { id: ch.id, href: ch.href, title: ch.title, sub: ch.short, ratio: ratio };
    if (existing > -1) list.splice(existing, 1);
    list.unshift(entry);
    safeSet(STORAGE_BOOKMARKS, list.slice(0, 18));
    return true;
  }

  function syncBookmarkButtons() {
    var id = currentPageId();
    var has = getBookmarks().some(function (b) { return b.id === id; });
    var inlineBtn = document.getElementById('inline-bookmark');
    if (inlineBtn) {
      inlineBtn.classList.toggle('is-active', has);
      inlineBtn.setAttribute('aria-pressed', has ? 'true' : 'false');
      var span = inlineBtn.querySelector('span');
      if (span) span.textContent = has ? 'В закладках' : 'В закладки';
    }
    var topBtn = document.getElementById('btn-bookmark');
    if (topBtn) {
      topBtn.classList.toggle('is-active', has);
    }
  }

  function syncReadIndicators() {
    var readIds = getReadIds();
    var pageId = currentPageId();

    var counter = document.getElementById('toc-counter');
    if (counter) {
      counter.textContent = 'Прочитано ' + readIds.length + ' из ' + CHAPTERS.length;
    }

    document.querySelectorAll('[data-toc-id]').forEach(function (row) {
      var id = row.getAttribute('data-toc-id');
      var slot = row.querySelector('.toc-read-tag');
      if (slot) slot.hidden = readIds.indexOf(id) === -1;
    });

    var doneBtn = document.getElementById('done-toggle');
    if (doneBtn) {
      var done = readIds.indexOf(pageId) > -1;
      doneBtn.classList.toggle('is-done', done);
      doneBtn.setAttribute('aria-pressed', done ? 'true' : 'false');
      doneBtn.textContent = done ? '✓ Глава отмечена прочитанной' : 'Отметить главу прочитанной';
    }
  }

  function renderResumeStrip() {
    var strip = document.getElementById('resume-strip');
    if (!strip) return;
    var last = safeGet(STORAGE_LAST, null);
    if (!last || !last.id) {
      strip.hidden = true;
      return;
    }
    var ch = chapterById(last.id);
    if (!ch) {
      strip.hidden = true;
      return;
    }
    var pct = typeof last.ratio === 'number' && last.ratio > 0.03 ? ' · ' + formatPercent(last.ratio) : '';
    var titleEl = strip.querySelector('[data-resume-title]');
    var linkEl = strip.querySelector('[data-resume-link]');
    if (titleEl) titleEl.textContent = ch.short + '. ' + ch.title;
    var metaEl = strip.querySelector('[data-resume-meta]');
    if (metaEl) metaEl.textContent = 'Вы остановились здесь' + pct;
    if (linkEl) {
      linkEl.setAttribute('href', ch.href + (last.ratio > 0.03 ? '?bm=' + last.ratio.toFixed(3) : ''));
      linkEl.setAttribute('data-bm-ratio', last.ratio || 0);
    }
    strip.hidden = false;
  }

  function updateProgress() {
    var fill = document.getElementById('progress-fill');
    var pageId = currentPageId();
    var ratio = getScrollRatio();
    if (fill) {
      fill.style.width = isReadingPage(pageId) ? (ratio * 100).toFixed(2) + '%' : '0%';
    }
    if (isReadingPage(pageId)) {
      safeSet(STORAGE_LAST, { id: pageId, ratio: ratio });
      if (ratio >= 0.86 && getReadIds().indexOf(pageId) === -1) {
        setRead(pageId, true);
        syncReadIndicators();
      }
    }
  }

  function bindPageWidgets() {
    var inlineBm = document.getElementById('inline-bookmark');
    if (inlineBm) {
      inlineBm.onclick = function () {
        saveCurrentBookmark(false);
        syncBookmarkButtons();
      };
    }

    var doneBtn = document.getElementById('done-toggle');
    if (doneBtn) {
      doneBtn.onclick = function () {
        var id = currentPageId();
        var next = getReadIds().indexOf(id) === -1;
        setRead(id, next);
        syncReadIndicators();
      };
    }

    document.querySelectorAll('.fn-ref').forEach(function (ref) {
      ref.onclick = function (ev) {
        ev.preventDefault();
        var id = ref.getAttribute('href').replace(/^#/, '');
        var note = document.getElementById(id);
        if (note) {
          showFootnote(ref.textContent.replace(/[\[\]]/g, ''), note.innerHTML);
        }
      };
    });

    document.querySelectorAll('[data-filter]').forEach(function (btn) {
      btn.onclick = function () {
        var kind = btn.getAttribute('data-filter');
        document.querySelectorAll('[data-filter]').forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        document.querySelectorAll('.glossary-entry').forEach(function (entry) {
          entry.hidden = kind !== 'all' && entry.getAttribute('data-kind') !== kind;
        });
      };
    });

    var nodes = document.querySelectorAll('.route-node');
    if (nodes.length) {
      var selectStop = function (key) {
        var data = ROUTE_STOPS[key];
        if (!data) return;
        nodes.forEach(function (n) {
          var active = n.getAttribute('data-stop') === key;
          n.classList.toggle('is-active', active);
          n.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        var dDay = document.getElementById('route-day');
        var dTitle = document.getElementById('route-title');
        var dDesc = document.getElementById('route-desc');
        var dLink = document.getElementById('route-link');
        if (dDay) dDay.textContent = data.day;
        if (dTitle) dTitle.textContent = data.title;
        if (dDesc) dDesc.textContent = data.desc;
        if (dLink) {
          dLink.textContent = data.label;
          dLink.setAttribute('href', data.href);
        }
      };
      nodes.forEach(function (node) {
        node.onclick = function () { selectStop(node.getAttribute('data-stop')); };
        node.onkeydown = function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            selectStop(node.getAttribute('data-stop'));
          }
        };
      });
    }

    syncBookmarkButtons();
    syncReadIndicators();
    renderResumeStrip();
    updateProgress();
  }

  function applyQueryBookmark() {
    try {
      var params = new URLSearchParams(window.location.search);
      var bm = parseFloat(params.get('bm'));
      if (!isNaN(bm) && bm > 0.02 && bm <= 1) {
        setTimeout(function () {
          var max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          window.scrollTo({ top: Math.round(max * bm), behavior: 'smooth' });
        }, 120);
      }
    } catch (e) {
      /* ignore */
    }
  }

  function init(options) {
    if (options && typeof options.onNavigate === 'function') {
      customNavigate = options.onNavigate;
    }

    var prefs = getPrefs();
    ensureOverlays();
    settingsEl = document.getElementById('settings-popover');
    drawerEl = document.getElementById('reader-drawer');
    backdropEl = document.getElementById('drawer-backdrop');
    fnEl = document.getElementById('fn-popover');
    applyPrefs(prefs);

    var btnSettings = document.getElementById('btn-settings');
    if (btnSettings) btnSettings.addEventListener('click', toggleSettings);

    var btnToc = document.getElementById('btn-toc');
    if (btnToc) btnToc.addEventListener('click', function () { openDrawer('toc'); });

    var btnBm = document.getElementById('btn-bookmark');
    if (btnBm) {
      btnBm.addEventListener('click', function () {
        if (isReadingPage(currentPageId())) {
          saveCurrentBookmark(true);
          syncBookmarkButtons();
        }
        openDrawer('bookmarks');
      });
    }

    document.getElementById('drawer-close').addEventListener('click', closeDrawer);
    backdropEl.addEventListener('click', closeDrawer);
    document.getElementById('fn-popover-close').addEventListener('click', closeFootnote);

    document.querySelectorAll('[data-drawer-tab]').forEach(function (tab) {
      tab.addEventListener('click', function () {
        activeDrawerTab = tab.getAttribute('data-drawer-tab');
        renderDrawer();
      });
    });

    document.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        prefs.theme = btn.getAttribute('data-set-theme');
        applyPrefs(prefs);
        safeSet(STORAGE_PREFS, prefs);
      });
    });

    document.querySelectorAll('[data-set-font]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        prefs.font = btn.getAttribute('data-set-font');
        applyPrefs(prefs);
        safeSet(STORAGE_PREFS, prefs);
      });
    });

    document.querySelectorAll('[data-set-spacing]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        prefs.spacing = btn.getAttribute('data-set-spacing');
        applyPrefs(prefs);
        safeSet(STORAGE_PREFS, prefs);
      });
    });

    document.getElementById('size-dec').addEventListener('click', function () {
      prefs.size = Math.max(15, Math.round((prefs.size - 1) * 10) / 10);
      applyPrefs(prefs);
      safeSet(STORAGE_PREFS, prefs);
    });

    document.getElementById('size-inc').addEventListener('click', function () {
      prefs.size = Math.min(23, Math.round((prefs.size + 1) * 10) / 10);
      applyPrefs(prefs);
      safeSet(STORAGE_PREFS, prefs);
    });

    document.getElementById('size-reset').addEventListener('click', function () {
      prefs.size = 18.5;
      applyPrefs(prefs);
      safeSet(STORAGE_PREFS, prefs);
    });

    document.addEventListener('click', function (ev) {
      if (settingsEl && !settingsEl.hidden) {
        var inside = settingsEl.contains(ev.target) || (btnSettings && btnSettings.contains(ev.target));
        if (!inside) closeSettings();
      }
      if (fnEl && !fnEl.hidden) {
        var inFn = fnEl.contains(ev.target) || ev.target.closest('.fn-ref');
        if (!inFn) closeFootnote();
      }
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        closeSettings();
        closeDrawer();
        closeFootnote();
        return;
      }
      if (ev.target && (ev.target.tagName === 'INPUT' || ev.target.tagName === 'TEXTAREA' || ev.metaKey || ev.ctrlKey || ev.altKey)) {
        return;
      }
      if (ev.key === 'ArrowLeft') {
        var prev = document.querySelector('[data-pager="prev"]');
        if (prev) prev.click();
      } else if (ev.key === 'ArrowRight') {
        var next = document.querySelector('[data-pager="next"]');
        if (next) next.click();
      } else if (ev.key.toLowerCase() === 'b' && isReadingPage(currentPageId())) {
        saveCurrentBookmark(false);
        syncBookmarkButtons();
      }
    });

    var ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) {
        requestAnimationFrame(function () {
          updateProgress();
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });

    bindPageWidgets();
    applyQueryBookmark();
  }

  window.BookReader = {
    init: init,
    refresh: bindPageWidgets,
    chapters: CHAPTERS,
    closeAll: function () { closeSettings(); closeDrawer(); closeFootnote(); }
  };

  if (!document.body.hasAttribute('data-manual-init')) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { init(); });
    } else {
      init();
    }
  }
})();
