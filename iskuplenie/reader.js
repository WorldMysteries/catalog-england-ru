/* Иэн Макьюэн — Искупление · Навигация и читательские настройки */
(function () {
  'use strict';

  var STORAGE_PREFS = 'atonement_reader_prefs_v1';
  var STORAGE_STATE = 'atonement_reader_state_v1';

  var DEFAULT_PREFS = {
    theme: 'paper',
    font: 'serif',
    fs: 18.5,
    lh: 1.78,
    measure: 41.5
  };

  var PAGES = [
    {
      id: 'arabella',
      href: 'arabella.html',
      num: '01',
      group: 'p1',
      groupLabel: 'Часть первая · Поместье Таллисов, 1935',
      short: 'Испытания Арабеллы',
      title: '«Испытания Арабеллы»',
      mins: '5 мин',
      desc: 'Тринадцатилетняя Брайони Таллис завершает домашнюю пьесу к приезду брата Леона, в то время как кузены с севера разрушают её идеальный замысел.',
      tags: 'Брайони Леон Лола Джексон Пьеро Джек Эмили пьеса усадьба Таллис жара'
    },
    {
      id: 'fontan',
      href: 'fontan.html',
      num: '02',
      group: 'p1',
      groupLabel: 'Часть первая · Поместье Таллисов, 1935',
      short: 'У фонтана Тритона',
      title: 'У фонтана Тритона',
      mins: '6 мин',
      desc: 'Сесилия и Робби спорят над мейсенской вазой, осколок падает в бассейн, а взгляд Брайони из окна превращает пробуждение любви в сцену угрозы.',
      tags: 'Сесилия Робби Брайони фонтан Тритон ваза Мейсен Кембридж окно'
    },
    {
      id: 'pismo',
      href: 'pismo.html',
      num: '03',
      group: 'p1',
      groupLabel: 'Часть первая · Поместье Таллисов, 1935',
      short: 'Письмо в конверте',
      title: 'Письмо в конверте',
      mins: '5 мин',
      desc: 'Робби на пишущей машинке набрасывает извинение и по роковой ошибке отдаёт Брайони черновик, не предназначенный для чужих глаз.',
      tags: 'Робби Сесилия Брайони письмо машинка черновик бунгало ошибка'
    },
    {
      id: 'biblioteka',
      href: 'biblioteka.html',
      num: '04',
      group: 'p1',
      groupLabel: 'Часть первая · Поместье Таллисов, 1935',
      short: 'Сумерки в библиотеке',
      title: 'Сумерки в библиотеке',
      mins: '5 мин',
      desc: 'В полумраке библиотеки напряжение между Сесилией и Робби разрешается признанием — за мгновение до того, как приоткрывается дверь.',
      tags: 'Сесилия Робби Брайони библиотека полки сумерки зелёное платье'
    },
    {
      id: 'uzhin',
      href: 'uzhin.html',
      num: '05',
      group: 'p1',
      groupLabel: 'Часть первая · Поместье Таллисов, 1935',
      short: 'Званый ужин',
      title: 'Званый ужин',
      mins: '5 мин',
      desc: 'Жаркое в самый душный вечер лета, приторные беседы Пола Маршалла о шоколадных батончиках «Амо» и записка близнецов, срывающая праздник.',
      tags: 'Леон Пол Маршалл Лола Джексон Пьеро Сесилия Робби Эмили шоколад Амо ужин'
    },
    {
      id: 'temnota',
      href: 'temnota.html',
      num: '06',
      group: 'p1',
      groupLabel: 'Часть первая · Поместье Таллисов, 1935',
      short: 'В парке у храма',
      title: 'В парке у храма',
      mins: '5 мин',
      desc: 'Поиск беглецов разводит всех по ночному парку. У островка с колоннадой Брайони замечает отступающую мужскую тень и рыдающую Лолу.',
      tags: 'Брайони Лола Пол Маршалл парк остров храм темнота озеро фонарь'
    },
    {
      id: 'obvinenie',
      href: 'obvinenie.html',
      num: '07',
      group: 'p1',
      groupLabel: 'Часть первая · Поместье Таллисов, 1935',
      short: 'Рассвет и обвинение',
      title: 'Рассвет и обвинение',
      mins: '6 мин',
      desc: 'Робби выводит спящих близнецов из леса, когда в доме уже готова версия преступления. Полицейская машина увозит его по гравийной аллее.',
      tags: 'Робби Сесилия Брайони полиция арест Грейс Тёрнер мигрень гравий'
    },
    {
      id: 'doroga-k-moryu',
      href: 'doroga-k-moryu.html',
      num: '08',
      group: 'p2',
      groupLabel: 'Часть вторая · Франция, май 1940',
      short: 'Дорога к морю',
      title: 'Дорога к морю',
      mins: '6 мин',
      desc: 'После тюрьмы и призыва Робби Тёрнер с двумя капралами пробирается через разоружённую Францию к Ла-Маншу, держась за письма Сесилии.',
      tags: 'Робби Неттл Мейс Франция война 1940 ранение отступление Сент-Омер письма'
    },
    {
      id: 'brei-dyun',
      href: 'brei-dyun.html',
      num: '09',
      group: 'p2',
      groupLabel: 'Часть вторая · Франция, май 1940',
      short: 'Берег Брей-Дюн',
      title: 'Берег Брей-Дюн',
      mins: '6 мин',
      desc: 'Бесконечный пляж под Дюнкерком, бессмысленная ярость толпы против лётчика, лихорадочный бред в сыром подвале и обещание вернуться.',
      tags: 'Робби Дюнкерк Брей-Дюн Неттл Мейс пляж эвакуация подвал сепсис'
    },
    {
      id: 'gospital',
      href: 'gospital.html',
      num: '10',
      group: 'p3',
      groupLabel: 'Часть третья · Лондон, 1940',
      short: 'Палата Сент-Томас',
      title: 'Палата Сент-Томас',
      mins: '6 мин',
      desc: 'Восемнадцатилетняя Брайони отказывается от Кембриджа и учится на медсестру. Первые раненые из Дюнкерка сносят броню её самооправданий.',
      tags: 'Брайони госпиталь Сент-Томас Лондон сестра Драммонд Фиона Люк'
    },
    {
      id: 'balham',
      href: 'balham.html',
      num: '11',
      group: 'p3',
      groupLabel: 'Часть третья · Лондон, 1940',
      short: 'Венчание и Бэлхэм',
      title: 'Венчание и Бэлхэм',
      mins: '6 мин',
      desc: 'Свадьба Лолы и Пола Маршалла, письмо редактора Сирила Коннолли и разговор в маленькой квартире в Бэлхэме, где прощение не даётся легко.',
      tags: 'Брайони Лола Пол Маршалл Сирил Коннолли журнал Горизонт Сесилия Робби Бэлхэм'
    },
    {
      id: 'london-1999',
      href: 'london-1999.html',
      num: '12',
      group: 'p4',
      groupLabel: 'Кода · Лондон, 1999',
      short: 'Лондон, 1999',
      title: 'Лондон, 1999',
      mins: '7 мин',
      desc: 'В день своего семидесятисемилетия известная писательница Брайони Таллис возвращается в бывшее поместье и открывает подлинную судьбу героев.',
      tags: 'Брайони 1999 архив музей деменция правда роман Брей-Дюн станция Бэлхэм искупление'
    }
  ];

  var EXTRAS = [
    {
      id: 'personazhi',
      href: 'personazhi.html',
      title: 'Герои, места и вещи',
      desc: 'Справочник действующих лиц, усадебных пространств, военных маршрутов и ключевых предметов романа.'
    },
    {
      id: 'o-romane',
      href: 'o-romane.html',
      title: 'О романе и издании',
      desc: 'Послесловие о замысле, литературных перекличках, хронология событий и чтение собственной копии книги.'
    }
  ];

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
      /* локальное хранилище может быть ограничено настройками браузера */
    }
  }

  function loadPrefs() {
    var saved = safeGet(STORAGE_PREFS, {});
    return Object.assign({}, DEFAULT_PREFS, saved);
  }

  function loadState() {
    var saved = safeGet(STORAGE_STATE, {});
    return {
      read: Array.isArray(saved.read) ? saved.read : [],
      bookmarks: saved.bookmarks && typeof saved.bookmarks === 'object' ? saved.bookmarks : {},
      last: saved.last && typeof saved.last === 'object' ? saved.last : null
    };
  }

  var prefs = loadPrefs();
  var state = loadState();
  var pageId = document.body.getAttribute('data-page') || 'index';
  var currentMeta = PAGES.find(function (p) { return p.id === pageId; }) || null;

  function applyPrefs() {
    var root = document.documentElement;
    root.setAttribute('data-theme', prefs.theme);
    root.setAttribute('data-font', prefs.font);
    root.style.setProperty('--fs', prefs.fs + 'px');
    root.style.setProperty('--lh', String(prefs.lh));
    root.style.setProperty('--measure', prefs.measure + 'rem');
    safeSet(STORAGE_PREFS, prefs);
    syncPrefsUI();
  }

  function saveState() {
    safeSet(STORAGE_STATE, state);
    syncStateUI();
  }

  function scrollPercent() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    if (max <= 20) return 0;
    return Math.max(0, Math.min(100, Math.round((window.scrollY / max) * 100)));
  }

  var toastTimer = null;
  function showToast(msg) {
    var el = document.getElementById('reader-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.classList.remove('is-show');
    }, 2100);
  }

  function escapeReg(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function highlight(text, q) {
    var safe = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    if (!q) return safe;
    return safe.replace(new RegExp('(' + escapeReg(q) + ')', 'gi'), '<mark>$1</mark>');
  }

  function svgIcon(name) {
    var icons = {
      search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>',
      bookmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 4h12v16l-6-4.2L6 20V4Z"/></svg>',
      bookmarkFill: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M6 4h12v16l-6-4.2L6 20V4Z"/></svg>',
      list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h11"/></svg>'
    };
    return icons[name] || '';
  }

  /* Построение общей верхней панели, попапа настроек, шторки и поиска */
  function mountChrome() {
    var mount = document.getElementById('chrome-top');
    if (!mount) return;

    var locText = currentMeta
      ? 'Глава ' + currentMeta.num + ' · ' + currentMeta.short
      : (pageId === 'personazhi' ? 'Герои и места' : (pageId === 'o-romane' ? 'О романе' : 'Иэн Макьюэн · 2001'));

    mount.innerHTML =
      '<div class="progress-track" aria-hidden="true"><div class="progress-fill" id="progress-fill"></div></div>' +
      '<header class="topbar">' +
        '<div class="topbar-inner">' +
          '<div class="brand-group">' +
            '<a class="brand-link" href="index.html">Искупление</a>' +
            '<span class="brand-sep" aria-hidden="true">/</span>' +
            '<span class="brand-loc">' + locText + '</span>' +
          '</div>' +
          '<nav class="toolbar" aria-label="Инструменты чтения">' +
            '<button class="tool-btn" type="button" id="btn-search" title="Поиск по изданию (/)">' +
              svgIcon('search') + '<span class="tool-label">Поиск</span>' +
            '</button>' +
            (currentMeta
              ? '<button class="tool-btn" type="button" id="btn-bm-toggle" aria-pressed="false" title="Поставить или снять закладку (B)">' +
                  '<span id="btn-bm-icon">' + svgIcon('bookmark') + '</span><span class="tool-label">Закладка</span>' +
                '</button>'
              : '') +
            '<button class="tool-btn" type="button" id="btn-prefs" aria-expanded="false" aria-controls="prefs-popover" title="Внешний вид и шрифт">' +
              '<span>Аа</span>' +
            '</button>' +
            '<button class="tool-btn" type="button" id="btn-drawer" aria-expanded="false" aria-controls="nav-drawer" title="Оглавление и закладки (T)">' +
              svgIcon('list') + '<span class="tool-label">Оглавление</span><span class="bm-count" id="nav-bm-count"></span>' +
            '</button>' +
          '</nav>' +
        '</div>' +
      '</header>' +
      '<div class="popover" id="prefs-popover" hidden role="dialog" aria-label="Настройки чтения">' +
        '<div class="pref-row">' +
          '<div class="pref-label"><span>Тема</span></div>' +
          '<div class="seg-group">' +
            '<button class="seg-btn" type="button" data-set-theme="paper"><span class="theme-dot" style="background:#f5f1e8"></span>Бумага</button>' +
            '<button class="seg-btn" type="button" data-set-theme="sepia"><span class="theme-dot" style="background:#ede3cf"></span>Сепия</button>' +
            '<button class="seg-btn" type="button" data-set-theme="night"><span class="theme-dot" style="background:#181d1a"></span>Ночь</button>' +
          '</div>' +
        '</div>' +
        '<div class="pref-row">' +
          '<div class="pref-label"><span>Гарнитура</span></div>' +
          '<div class="seg-group">' +
            '<button class="seg-btn" type="button" data-set-font="serif">Книжная</button>' +
            '<button class="seg-btn" type="button" data-set-font="classic">Антиква</button>' +
            '<button class="seg-btn" type="button" data-set-font="sans">Без засечек</button>' +
          '</div>' +
        '</div>' +
        '<div class="pref-row">' +
          '<div class="pref-label"><span>Кегль</span></div>' +
          '<div class="stepper">' +
            '<button class="seg-btn" type="button" data-step="fs" data-delta="-1" aria-label="Уменьшить шрифт">А−</button>' +
            '<span class="stepper-val" id="val-fs"></span>' +
            '<button class="seg-btn" type="button" data-step="fs" data-delta="1" aria-label="Увеличить шрифт">А+</button>' +
          '</div>' +
        '</div>' +
        '<div class="pref-row">' +
          '<div class="pref-label"><span>Интерлиньяж</span></div>' +
          '<div class="stepper">' +
            '<button class="seg-btn" type="button" data-step="lh" data-delta="-0.1" aria-label="Уменьшить междустрочный интервал">У́же</button>' +
            '<span class="stepper-val" id="val-lh"></span>' +
            '<button class="seg-btn" type="button" data-step="lh" data-delta="0.1" aria-label="Увеличить междустрочный интервал">Шире</button>' +
          '</div>' +
        '</div>' +
        '<div class="pref-row">' +
          '<div class="pref-label"><span>Ширина строки</span></div>' +
          '<div class="seg-group">' +
            '<button class="seg-btn" type="button" data-set-measure="36">Узкая</button>' +
            '<button class="seg-btn" type="button" data-set-measure="41.5">Средняя</button>' +
            '<button class="seg-btn" type="button" data-set-measure="48">Широкая</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="backdrop" id="overlay-backdrop" hidden></div>' +
      '<aside class="drawer" id="nav-drawer" hidden aria-label="Оглавление и закладки">' +
        '<div class="drawer-head">' +
          '<div class="drawer-tabs" role="tablist">' +
            '<button class="drawer-tab is-active" type="button" role="tab" aria-selected="true" data-drawer-tab="toc">Оглавление</button>' +
            '<button class="drawer-tab" type="button" role="tab" aria-selected="false" data-drawer-tab="bm">Закладки</button>' +
          '</div>' +
          '<button class="close-btn" type="button" id="btn-drawer-close" aria-label="Закрыть">×</button>' +
        '</div>' +
        '<div class="drawer-body" id="drawer-body"></div>' +
      '</aside>' +
      '<div class="modal" id="search-modal" hidden role="dialog" aria-label="Поиск по изданию">' +
        '<div class="search-top">' +
          svgIcon('search') +
          '<input class="search-input" id="search-input" type="search" placeholder="Найти главу, героя или место…" autocomplete="off">' +
          '<button class="close-btn" type="button" id="btn-search-close" aria-label="Закрыть поиск">×</button>' +
        '</div>' +
        '<div class="search-results" id="search-results"></div>' +
      '</div>' +
      '<div class="toast" id="reader-toast" role="status" aria-live="polite"></div>';
  }

  function closeOverlays() {
    var pop = document.getElementById('prefs-popover');
    var drawer = document.getElementById('nav-drawer');
    var modal = document.getElementById('search-modal');
    var back = document.getElementById('overlay-backdrop');
    var bPrefs = document.getElementById('btn-prefs');
    var bDrawer = document.getElementById('btn-drawer');
    if (pop) pop.hidden = true;
    if (drawer) drawer.hidden = true;
    if (modal) modal.hidden = true;
    if (back) back.hidden = true;
    if (bPrefs) bPrefs.setAttribute('aria-expanded', 'false');
    if (bDrawer) bDrawer.setAttribute('aria-expanded', 'false');
  }

  var activeDrawerTab = 'toc';

  function renderDrawer() {
    var body = document.getElementById('drawer-body');
    if (!body) return;

    document.querySelectorAll('[data-drawer-tab]').forEach(function (btn) {
      var on = btn.getAttribute('data-drawer-tab') === activeDrawerTab;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    if (activeDrawerTab === 'toc') {
      var html = '<a class="drawer-link' + (pageId === 'index' ? ' is-current' : '') + '" href="index.html"><span>Титульная страница</span></a>';
      var lastGroup = '';
      PAGES.forEach(function (p) {
        if (p.group !== lastGroup) {
          lastGroup = p.group;
          html += '<div class="drawer-part">' + p.groupLabel + '</div>';
        }
        var isRead = state.read.indexOf(p.id) !== -1;
        var isBm = Boolean(state.bookmarks[p.id]);
        html +=
          '<a class="drawer-link' + (pageId === p.id ? ' is-current' : '') + '" href="' + p.href + '">' +
            '<span>' + p.num + '. ' + p.title + '</span>' +
            '<span class="drawer-dots">' +
              (isBm ? '<span class="dot-bm" title="В закладках">●</span>' : '') +
              (isRead ? '<span class="dot-read" title="Прочитано">✓</span>' : '') +
            '</span>' +
          '</a>';
      });
      html += '<div class="drawer-part">Справочный раздел</div>';
      EXTRAS.forEach(function (e) {
        html += '<a class="drawer-link' + (pageId === e.id ? ' is-current' : '') + '" href="' + e.href + '"><span>' + e.title + '</span></a>';
      });
      body.innerHTML = html;
      return;
    }

    var ids = Object.keys(state.bookmarks);
    if (!ids.length) {
      body.innerHTML = '<p class="search-empty">Закладок пока нет. Откройте любую главу и нажмите «Закладка» или клавишу B.</p>';
      return;
    }
    ids.sort(function (a, b) {
      return (state.bookmarks[b].savedAt || 0) - (state.bookmarks[a].savedAt || 0);
    });
    body.innerHTML = ids.map(function (id) {
      var p = PAGES.find(function (item) { return item.id === id; });
      if (!p) return '';
      var pct = state.bookmarks[id].pct || 0;
      return (
        '<div class="bm-row">' +
          '<a href="' + p.href + '#resume">' + p.num + '. ' + p.title +
            '<small>' + p.groupLabel + ' · ' + pct + '%</small>' +
          '</a>' +
          '<button class="bm-del" type="button" data-remove-bm="' + id + '" aria-label="Удалить закладку">×</button>' +
        '</div>'
      );
    }).join('');
  }

  function renderSearch(query) {
    var box = document.getElementById('search-results');
    if (!box) return;
    var q = (query || '').trim().toLowerCase();
    var hits = [];

    PAGES.forEach(function (p) {
      var hay = (p.num + ' ' + p.title + ' ' + p.desc + ' ' + p.groupLabel + ' ' + p.tags).toLowerCase();
      if (!q || hay.indexOf(q) !== -1) {
        hits.push({
          href: p.href,
          title: p.num + '. ' + p.title,
          sub: p.groupLabel + ' — ' + p.desc
        });
      }
    });

    EXTRAS.forEach(function (e) {
      var hay = (e.title + ' ' + e.desc).toLowerCase();
      if (!q || hay.indexOf(q) !== -1) {
        hits.push({ href: e.href, title: e.title, sub: e.desc });
      }
    });

    if (!hits.length) {
      box.innerHTML = '<div class="search-empty">По запросу ничего не найдено. Попробуйте имя героя (Брайони, Сесилия, Робби, Лола) или место (фонтан, Дюнкерк, Бэлхэм).</div>';
      return;
    }

    box.innerHTML = hits.map(function (h) {
      return '<a class="search-hit" href="' + h.href + '"><strong>' + highlight(h.title, q) + '</strong><span>' + highlight(h.sub, q) + '</span></a>';
    }).join('');
  }

  function syncPrefsUI() {
    document.querySelectorAll('[data-set-theme]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-set-theme') === prefs.theme);
    });
    document.querySelectorAll('[data-set-font]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-set-font') === prefs.font);
    });
    document.querySelectorAll('[data-set-measure]').forEach(function (b) {
      b.classList.toggle('is-active', Number(b.getAttribute('data-set-measure')) === Number(prefs.measure));
    });
    var vFs = document.getElementById('val-fs');
    var vLh = document.getElementById('val-lh');
    if (vFs) vFs.textContent = Math.round(prefs.fs) + ' px';
    if (vLh) vLh.textContent = prefs.lh.toFixed(2);
  }

  function syncStateUI() {
    var bmTotal = Object.keys(state.bookmarks).length;
    var badge = document.getElementById('nav-bm-count');
    if (badge) badge.textContent = bmTotal ? String(bmTotal) : '';

    if (currentMeta) {
      var isBm = Boolean(state.bookmarks[pageId]);
      var isRead = state.read.indexOf(pageId) !== -1;

      var topBm = document.getElementById('btn-bm-toggle');
      var topIcon = document.getElementById('btn-bm-icon');
      if (topBm) topBm.setAttribute('aria-pressed', isBm ? 'true' : 'false');
      if (topIcon) topIcon.innerHTML = svgIcon(isBm ? 'bookmarkFill' : 'bookmark');

      var footBm = document.getElementById('chapter-bm-btn');
      if (footBm) {
        footBm.classList.toggle('is-active', isBm);
        footBm.textContent = isBm ? 'Закладка сохранена' : 'Поставить закладку';
      }

      var footRead = document.getElementById('chapter-read-btn');
      if (footRead) {
        footRead.classList.toggle('is-done', isRead);
        footRead.textContent = isRead ? '✓ Глава прочитана' : 'Отметить прочитанной';
      }
    }

    /* Обновление оглавления на титульной странице */
    if (pageId === 'index') {
      var readCount = state.read.length;
      var statusText = document.getElementById('progress-label');
      var meter = document.getElementById('progress-meter-fill');
      if (statusText) {
        statusText.textContent = 'Прочитано ' + readCount + ' из ' + PAGES.length + ' глав';
      }
      if (meter) {
        meter.style.width = Math.round((readCount / PAGES.length) * 100) + '%';
      }

      document.querySelectorAll('.toc-card[data-chapter]').forEach(function (card) {
        var cid = card.getAttribute('data-chapter');
        card.classList.toggle('is-read', state.read.indexOf(cid) !== -1);
        card.classList.toggle('is-bookmarked', Boolean(state.bookmarks[cid]));
      });

      var startBtn = document.getElementById('hero-start-btn');
      var resumeHint = document.getElementById('resume-hint');
      if (startBtn && state.last) {
        var lastPage = PAGES.find(function (p) { return p.id === state.last.id; });
        if (lastPage) {
          startBtn.setAttribute('href', lastPage.href + '#resume');
          startBtn.textContent = 'Продолжить: гл. ' + lastPage.num + ' →';
          if (resumeHint) {
            resumeHint.textContent = 'Вы остановились на «' + lastPage.short + '» (' + (state.last.pct || 0) + '%).';
          }
        }
      }
    }

    var drawer = document.getElementById('nav-drawer');
    if (drawer && !drawer.hidden) {
      renderDrawer();
    }
  }

  function toggleBookmark() {
    if (!currentMeta) return;
    if (state.bookmarks[pageId]) {
      delete state.bookmarks[pageId];
      showToast('Закладка снята');
    } else {
      var pct = scrollPercent();
      state.bookmarks[pageId] = { pct: pct, savedAt: Date.now() };
      showToast('Закладка сохранена (' + pct + '%)');
    }
    saveState();
  }

  function toggleRead(forceOn) {
    if (!currentMeta) return;
    var idx = state.read.indexOf(pageId);
    if (forceOn === true) {
      if (idx === -1) {
        state.read.push(pageId);
        saveState();
      }
      return;
    }
    if (idx === -1) {
      state.read.push(pageId);
      showToast('Глава отмечена прочитанной');
    } else {
      state.read.splice(idx, 1);
      showToast('Отметка снята');
    }
    saveState();
  }

  /* Интерактивные сноски в тексте глав */
  function initFootnotes() {
    document.querySelectorAll('.fn-ref[data-fn]').forEach(function (btn) {
      btn.setAttribute('aria-expanded', 'false');
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-fn');
        var src = document.getElementById('fn-' + id);
        var hostPara = btn.closest('p, blockquote, li');
        if (!src || !hostPara) return;

        var existing = hostPara.nextElementSibling;
        if (existing && existing.classList.contains('fn-box') && existing.getAttribute('data-fn-for') === id) {
          existing.remove();
          btn.setAttribute('aria-expanded', 'false');
          return;
        }

        document.querySelectorAll('.fn-box').forEach(function (b) { b.remove(); });
        document.querySelectorAll('.fn-ref').forEach(function (r) { r.setAttribute('aria-expanded', 'false'); });

        var box = document.createElement('aside');
        box.className = 'fn-box';
        box.setAttribute('data-fn-for', id);
        box.innerHTML = '<strong>Примечание ' + id + '.</strong> ' + src.innerHTML;
        hostPara.insertAdjacentElement('afterend', box);
        btn.setAttribute('aria-expanded', 'true');
      });
    });
  }

  /* Фильтр оглавления на главной */
  function initIndexFilters() {
    var chips = document.querySelectorAll('[data-toc-filter]');
    if (!chips.length) return;
    var empty = document.getElementById('toc-empty');

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var mode = chip.getAttribute('data-toc-filter');
        chips.forEach(function (c) { c.classList.toggle('is-active', c === chip); });
        var visibleCount = 0;

        document.querySelectorAll('.toc-group[data-group]').forEach(function (group) {
          var gKey = group.getAttribute('data-group');
          var groupShown = 0;
          group.querySelectorAll('.toc-item[data-chapter]').forEach(function (item) {
            var cid = item.getAttribute('data-chapter');
            var show = mode === 'all' || mode === gKey || (mode === 'bm' && Boolean(state.bookmarks[cid]));
            item.hidden = !show;
            if (show) {
              groupShown++;
              visibleCount++;
            }
          });
          group.hidden = groupShown === 0;
        });

        if (empty) empty.hidden = visibleCount > 0;
      });
    });
  }

  /* Фильтр словаря героев и мест */
  function initDictionary() {
    var chips = document.querySelectorAll('[data-dict-filter]');
    var input = document.getElementById('dict-search');
    var cards = document.querySelectorAll('.dict-card[data-kind]');
    var empty = document.getElementById('dict-empty');
    if (!cards.length) return;

    var currentKind = 'all';
    function apply() {
      var q = input ? input.value.trim().toLowerCase() : '';
      var count = 0;
      cards.forEach(function (card) {
        var kindOk = currentKind === 'all' || card.getAttribute('data-kind') === currentKind;
        var textOk = !q || card.textContent.toLowerCase().indexOf(q) !== -1;
        card.hidden = !(kindOk && textOk);
        if (kindOk && textOk) count++;
      });
      if (empty) empty.hidden = count > 0;
    }

    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        currentKind = c.getAttribute('data-dict-filter');
        chips.forEach(function (btn) { btn.classList.toggle('is-active', btn === c); });
        apply();
      });
    });
    if (input) input.addEventListener('input', apply);
  }

  /* Чтение собственной локальной копии (.txt / .fb2) на странице «О романе» */
  function initLocalReader() {
    var input = document.getElementById('local-book-input');
    var out = document.getElementById('local-book-output');
    var clearBtn = document.getElementById('local-book-clear');
    var metaEl = document.getElementById('local-book-meta');
    if (!input || !out) return;

    function renderParagraphs(title, paras) {
      var frag = document.createDocumentFragment();
      if (title) {
        var h = document.createElement('h2');
        h.textContent = title;
        frag.appendChild(h);
      }
      var limit = Math.min(paras.length, 4000);
      for (var i = 0; i < limit; i++) {
        var t = paras[i].trim();
        if (!t) continue;
        var p = document.createElement('p');
        p.textContent = t;
        frag.appendChild(p);
      }
      out.innerHTML = '';
      out.appendChild(frag);
      out.hidden = false;
      if (clearBtn) clearBtn.hidden = false;
      if (metaEl) metaEl.textContent = 'Открыто абзацев: ' + limit + (paras.length > limit ? ' (показана первая часть файла).' : '. Файл читается только в вашем браузере.');
    }

    input.addEventListener('change', function () {
      var file = input.files && input.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var raw = String(reader.result || '');
        if (/\.fb2$/i.test(file.name)) {
          try {
            var xml = new DOMParser().parseFromString(raw, 'application/xml');
            var bt = xml.querySelector('book-title');
            var nodes = xml.querySelectorAll('body p');
            var list = Array.prototype.map.call(nodes, function (n) { return n.textContent || ''; });
            renderParagraphs(bt ? bt.textContent : file.name, list);
            return;
          } catch (e) {
            /* откат к обычному тексту */
          }
        }
        renderParagraphs(file.name.replace(/\.[^.]+$/, ''), raw.split(/\r?\n\s*\r?\n|\r?\n/));
      };
      reader.readAsText(file, 'utf-8');
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        out.innerHTML = '';
        out.hidden = true;
        clearBtn.hidden = true;
        input.value = '';
        if (metaEl) metaEl.textContent = '';
      });
    }
  }

  /* Автоматическое отслеживание прокрутки и возврат к месту чтения */
  function initScrollTracking() {
    var fill = document.getElementById('progress-fill');
    var saveTimer = null;

    function update() {
      var pct = scrollPercent();
      if (fill) fill.style.width = pct + '%';

      if (currentMeta) {
        if (pct >= 82 && state.read.indexOf(pageId) === -1) {
          toggleRead(true);
        }
        window.clearTimeout(saveTimer);
        saveTimer = window.setTimeout(function () {
          state.last = { id: pageId, pct: pct, at: Date.now() };
          safeSet(STORAGE_STATE, state);
        }, 280);
      }
    }

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();

    if (currentMeta) {
      if (window.location.hash === '#resume') {
        var targetPct = (state.bookmarks[pageId] && state.bookmarks[pageId].pct) ||
                        (state.last && state.last.id === pageId && state.last.pct) || 0;
        if (targetPct > 3) {
          window.setTimeout(function () {
            var max = document.documentElement.scrollHeight - window.innerHeight;
            window.scrollTo({ top: Math.round((targetPct / 100) * max), behavior: 'smooth' });
          }, 90);
        }
      }
      state.last = { id: pageId, pct: scrollPercent(), at: Date.now() };
      safeSet(STORAGE_STATE, state);
    }
  }

  /* Слушатели кнопок и горячих клавиш */
  function bindEvents() {
    var btnPrefs = document.getElementById('btn-prefs');
    var pop = document.getElementById('prefs-popover');
    var btnDrawer = document.getElementById('btn-drawer');
    var drawer = document.getElementById('nav-drawer');
    var btnSearch = document.getElementById('btn-search');
    var modal = document.getElementById('search-modal');
    var back = document.getElementById('overlay-backdrop');
    var searchInput = document.getElementById('search-input');

    if (btnPrefs && pop) {
      btnPrefs.addEventListener('click', function (e) {
        e.stopPropagation();
        var willOpen = pop.hidden;
        closeOverlays();
        pop.hidden = !willOpen;
        btnPrefs.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });
    }

    if (btnDrawer && drawer) {
      btnDrawer.addEventListener('click', function () {
        var willOpen = drawer.hidden;
        closeOverlays();
        if (willOpen) {
          renderDrawer();
          drawer.hidden = false;
          back.hidden = false;
          btnDrawer.setAttribute('aria-expanded', 'true');
        }
      });
    }

    if (btnSearch && modal) {
      btnSearch.addEventListener('click', function () {
        closeOverlays();
        modal.hidden = false;
        back.hidden = false;
        renderSearch(searchInput.value);
        searchInput.focus();
      });
    }

    var bCloseDrawer = document.getElementById('btn-drawer-close');
    var bCloseSearch = document.getElementById('btn-search-close');
    if (bCloseDrawer) bCloseDrawer.addEventListener('click', closeOverlays);
    if (bCloseSearch) bCloseSearch.addEventListener('click', closeOverlays);
    if (back) back.addEventListener('click', closeOverlays);

    document.addEventListener('click', function (e) {
      var target = e.target.closest('button');
      if (target) {
        var th = target.getAttribute('data-set-theme');
        if (th) { prefs.theme = th; applyPrefs(); return; }

        var fn = target.getAttribute('data-set-font');
        if (fn) { prefs.font = fn; applyPrefs(); return; }

        var ms = target.getAttribute('data-set-measure');
        if (ms) { prefs.measure = Number(ms); applyPrefs(); return; }

        var step = target.getAttribute('data-step');
        if (step) {
          var delta = Number(target.getAttribute('data-delta'));
          if (step === 'fs') prefs.fs = Math.max(15, Math.min(24, Number((prefs.fs + delta).toFixed(1))));
          if (step === 'lh') prefs.lh = Math.max(1.48, Math.min(2.08, Number((prefs.lh + delta).toFixed(2))));
          applyPrefs();
          return;
        }

        var dTab = target.getAttribute('data-drawer-tab');
        if (dTab) {
          activeDrawerTab = dTab;
          renderDrawer();
          return;
        }

        var remBm = target.getAttribute('data-remove-bm');
        if (remBm) {
          delete state.bookmarks[remBm];
          saveState();
          renderDrawer();
          showToast('Закладка удалена');
          return;
        }
      }

      if (pop && !pop.hidden && !pop.contains(e.target) && e.target !== btnPrefs) {
        pop.hidden = true;
        btnPrefs.setAttribute('aria-expanded', 'false');
      }
    });

    var topBm = document.getElementById('btn-bm-toggle');
    var footBm = document.getElementById('chapter-bm-btn');
    var footRead = document.getElementById('chapter-read-btn');
    if (topBm) topBm.addEventListener('click', toggleBookmark);
    if (footBm) footBm.addEventListener('click', toggleBookmark);
    if (footRead) footRead.addEventListener('click', function () { toggleRead(); });

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        renderSearch(searchInput.value);
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeOverlays();
        return;
      }
      var tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '/') {
        e.preventDefault();
        if (btnSearch) btnSearch.click();
      } else if (e.key === 't' || e.key === 'T' || e.key === 'е' || e.key === 'Е') {
        if (btnDrawer) btnDrawer.click();
      } else if ((e.key === 'b' || e.key === 'B' || e.key === 'и' || e.key === 'И') && currentMeta) {
        toggleBookmark();
      } else if (e.key === 'ArrowLeft') {
        var prev = document.querySelector('link[rel="prev"]');
        if (prev && prev.href) window.location.href = prev.getAttribute('href');
      } else if (e.key === 'ArrowRight') {
        var next = document.querySelector('link[rel="next"]');
        if (next && next.href) window.location.href = next.getAttribute('href');
      }
    });
  }

  /* Точка входа */
  mountChrome();
  applyPrefs();
  bindEvents();
  initFootnotes();
  initIndexFilters();
  initDictionary();
  initLocalReader();
  syncStateUI();
  initScrollTracking();
})();
