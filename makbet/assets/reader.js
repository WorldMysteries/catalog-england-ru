/* ==========================================================================
   Уильям Шекспир — «Макбет»
   Чистый JS: темы, типографика, лента прогресса, закладки, оглавление,
   глоссарий, поиск героев и интерактивная карта Шотландии.
   ========================================================================== */

(function () {
  'use strict';

  var STORAGE_PREFS = 'macbeth_edition_prefs_v1';
  var STORAGE_READ = 'macbeth_edition_read_v1';
  var STORAGE_BOOKMARKS = 'macbeth_edition_bookmarks_v1';
  var STORAGE_LAST = 'macbeth_edition_last_v1';

  var FONT_SIZES = [16, 17.5, 19, 20.5, 22, 23.5];

  var BOOK_GROUPS = [
    {
      label: 'Акт I · Пророчество на пустоши',
      items: [
        { file: 'vedmy-i-bitva.html', num: 'I.1–2', title: 'Пустошь и поле боя', time: '5 мин' },
        { file: 'prorochestvo.html', num: 'I.3–4', title: 'Три титула на пустоши', time: '6 мин' },
        { file: 'inverness.html', num: 'I.5–7', title: 'Замок Инвернесс', time: '6 мин' }
      ]
    },
    {
      label: 'Акт II · Кровь и бессонница',
      items: [
        { file: 'kinzhal.html', num: 'II.1–2', title: 'Призрачный кинжал', time: '6 мин' },
        { file: 'priuratnik.html', num: 'II.3–4', title: 'Стук в ворота', time: '6 мин' }
      ]
    },
    {
      label: 'Акт III · Венец без покоя',
      items: [
        { file: 'banko.html', num: 'III.1–3', title: 'Бесплодный скипетр', time: '6 мин' },
        { file: 'pir-i-prizrak.html', num: 'III.4–6', title: 'Королевский пир', time: '6 мин' }
      ]
    },
    {
      label: 'Акт IV · Бездна пророчеств',
      items: [
        { file: 'kotel-vedm.html', num: 'IV.1', title: 'Пещера и котёл', time: '5 мин' },
        { file: 'fajf-i-angliya.html', num: 'IV.2–3', title: 'Файф и испытание Малкольма', time: '7 мин' }
      ]
    },
    {
      label: 'Акт V · Бирнамский лес идёт на Дунсинан',
      items: [
        { file: 'lunatizm.html', num: 'V.1', title: 'Пятно на ладони', time: '5 мин' },
        { file: 'zavtra.html', num: 'V.2–5', title: '«Завтра, и завтра, и завтра»', time: '6 мин' },
        { file: 'dunsinan.html', num: 'V.6–8', title: 'Последний бой у Дунсинана', time: '6 мин' }
      ]
    },
    {
      label: 'Послесловие',
      items: [
        { file: 'epilog.html', num: 'Эпилог', title: '«Шотландская пьеса»: судьба текста', time: '5 мин' }
      ]
    }
  ];

  var REFERENCE_PAGES = [
    { file: 'index.html', title: 'Оглавление' },
    { file: 'personazhi.html', title: 'Герои и места' },
    { file: 'hronologiya.html', title: 'Карта и хроника' },
    { file: 'o-tragedii.html', title: 'О трагедии' }
  ];

  var READING_LIST = [];
  BOOK_GROUPS.forEach(function (g) {
    g.items.forEach(function (it) {
      READING_LIST.push(it);
    });
  });

  var MAP_LOCATIONS = {
    forres: {
      kicker: 'Резиденция королей · Север Шотландии',
      title: 'Форрес',
      desc: 'Дворец шотландских королей на северном побережье Мори. Здесь Дункан выслушивает весть о победе над мятежниками, объявляет наследником Малкольма — и здесь же позже восседает коронованный Макбет, созывая роковой пир, на котором является призрак Банко.',
      links: [
        { file: 'vedmy-i-bitva.html', label: 'Акт I.1–2 · Лагерь под Форресом' },
        { file: 'prorochestvo.html', label: 'Акт I.3–4 · Дворец и объявление наследника' },
        { file: 'pir-i-prizrak.html', label: 'Акт III.4–6 · Королевский пир и призрак' }
      ]
    },
    heath: {
      kicker: 'Между Форресом и Инвернессом',
      title: 'Вересковая пустошь',
      desc: 'Продуваемое ветрами и грозами пограничье, где рушится привычный порядок мира. Три вещие сестры встречают здесь возвращающихся с битвы Макбета и Банко и бросают в душу полководца семя тройного пророчества.',
      links: [
        { file: 'vedmy-i-bitva.html', label: 'Акт I.1–2 · «Зло есть добро, добро есть зло»' },
        { file: 'prorochestvo.html', label: 'Акт I.3–4 · Три титула на пустоши' },
        { file: 'kotel-vedm.html', label: 'Акт IV.1 · Пещера ведьм и три видения' }
      ]
    },
    cawdor: {
      kicker: 'Владение к востоку от Инвернесса',
      title: 'Кавдор',
      desc: 'Богатое владение изменника-тана, перешедшего на сторону норвежцев. Пожалование этого титула Макбету становится первым «залогом» истинности ведьмовских речей — и роковой приманкой на пути к короне.',
      links: [
        { file: 'vedmy-i-bitva.html', label: 'Акт I.1–2 · Измена и приговор тана Кавдорского' },
        { file: 'prorochestvo.html', label: 'Акт I.3–4 · Смерть прежнего тана и новый титул' }
      ]
    },
    inverness: {
      kicker: 'Замок Макбета · Нагорье',
      title: 'Инвернесс',
      desc: 'Родовая крепость Макбета, окружённая чистым воздухом и гнёздами ласточек. Под кровлей гостеприимного дома леди Макбет призывает духов тьмы, здесь Макбет видит воздушный кинжал и совершает цареубийство, а в южные ворота гремит неумолимый стук.',
      links: [
        { file: 'inverness.html', label: 'Акт I.5–7 · Приезд короля Дункана' },
        { file: 'kinzhal.html', label: 'Акт II.1–2 · Призрачный кинжал и убийство' },
        { file: 'priuratnik.html', label: 'Акт II.3–4 · Привратник и открытие злодеяния' }
      ]
    },
    scone: {
      kicker: 'Древняя столица · Камень Судьбы',
      title: 'Скоун',
      desc: 'Аббатство и священный холм, где на Камне Судьбы веками венчали шотландских королей. Сюда едет Макбет после бегства сыновей Дункана, сюда отказывается ехать Макдуф — и именно сюда в финале Малкольм созывает танов, чтобы начать новое правление.',
      links: [
        { file: 'priuratnik.html', label: 'Акт II.3–4 · Коронация Макбета' },
        { file: 'dunsinan.html', label: 'Акт V.6–8 · Призыв Малкольма на коронацию' }
      ]
    },
    fife: {
      kicker: 'Восточное побережье · Владение Макдуфа',
      title: 'Файф',
      desc: 'Крепость тана Макдуфа — очаг молчаливого сопротивления узурпатору. Оставив семью ради похода в Англию за помощью, Макдуф становится мишенью слепой мести Макбета: резня в Файфе превращает политическую борьбу в личную расплату.',
      links: [
        { file: 'kotel-vedm.html', label: 'Акт IV.1 · Приказ о расправе над родом Макдуфа' },
        { file: 'fajf-i-angliya.html', label: 'Акт IV.2–3 · Гибель леди Макдуф и её детей' }
      ]
    },
    birnam: {
      kicker: 'Пертшир · Лесной массив',
      title: 'Бирнамский лес',
      desc: 'Древний дубовый и буковый лес примерно в двенадцати милях от холма Дунсинан. Здесь соединяются шотландские лорды и английское войско; приказ Малкольма срубить ветви для маскировки превращает невозможное пророчество в буквальную явь.',
      links: [
        { file: 'kotel-vedm.html', label: 'Акт IV.1 · Пророчество о Бирнамском лесе' },
        { file: 'zavtra.html', label: 'Акт V.2–5 · Ветви Бирнама и движение леса' }
      ]
    },
    dunsinane: {
      kicker: 'Высокий укреплённый холм · Финал трагедии',
      title: 'Дунсинан',
      desc: 'Последний оплот осаждённого Макбета. В его ночных залах леди Макбет пытается отмыть невидимое пятно с ладони, здесь Макбет слышит весть о её смерти и произносит монолог о «завтра», а у стен крепости сходится в последнем поединке с Макдуфом.',
      links: [
        { file: 'lunatizm.html', label: 'Акт V.1 · Ночное хождение леди Макбет' },
        { file: 'zavtra.html', label: 'Акт V.2–5 · Осада и монолог «Завтра»' },
        { file: 'dunsinan.html', label: 'Акт V.6–8 · Поединок с Макдуфом' }
      ]
    },
    england: {
      kicker: 'Двор короля Эдуарда Исповедника',
      title: 'Англия',
      desc: 'Пространство света, милосердия и законной власти, противопоставленное погружённой во тьму Шотландии. Здесь укрывается Малкольм, испытывает преданность Макдуфа и собирает десятитысячное войско старого Сиварда.',
      links: [
        { file: 'pir-i-prizrak.html', label: 'Акт III.4–6 · Вести о бегстве в Англию' },
        { file: 'fajf-i-angliya.html', label: 'Акт IV.2–3 · Испытание Малкольма и клятва мести' }
      ]
    }
  };

  /* ---------- Утилиты хранилища ---------- */

  function readJSON(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* игнорируем при приватном режиме без хранилища */
    }
  }

  function getPrefs() {
    var def = { theme: 'paper', fontSize: 19, font: 'serif', width: 'normal' };
    var saved = readJSON(STORAGE_PREFS, null);
    if (!saved) return def;
    return {
      theme: saved.theme || def.theme,
      fontSize: typeof saved.fontSize === 'number' ? saved.fontSize : def.fontSize,
      font: saved.font || def.font,
      width: saved.width || def.width
    };
  }

  function savePrefs(prefs) {
    writeJSON(STORAGE_PREFS, prefs);
  }

  function getReadMap() {
    return readJSON(STORAGE_READ, {});
  }

  function markChapterRead(file) {
    if (!isReadingChapter(file)) return;
    var map = getReadMap();
    if (!map[file]) {
      map[file] = Date.now();
      writeJSON(STORAGE_READ, map);
      updateDrawerAndTocStates();
    }
  }

  function getBookmarks() {
    return readJSON(STORAGE_BOOKMARKS, []);
  }

  function saveBookmarks(list) {
    writeJSON(STORAGE_BOOKMARKS, list);
  }

  function getCurrentFile() {
    var pageAttr = document.body.getAttribute('data-page');
    if (pageAttr) return pageAttr;
    var path = window.location.pathname || '';
    var seg = path.split('/').pop();
    return seg && seg.indexOf('.html') !== -1 ? seg : 'index.html';
  }

  function isReadingChapter(file) {
    return READING_LIST.some(function (it) {
      return it.file === file;
    });
  }

  function findChapterMeta(file) {
    for (var i = 0; i < READING_LIST.length; i++) {
      if (READING_LIST[i].file === file) return READING_LIST[i];
    }
    for (var j = 0; j < REFERENCE_PAGES.length; j++) {
      if (REFERENCE_PAGES[j].file === file) return REFERENCE_PAGES[j];
    }
    return { file: file, title: document.title || 'Макбет' };
  }

  /* ---------- Применение настроек оформления ---------- */

  function applyPrefs(prefs) {
    var root = document.documentElement;
    if (prefs.theme === 'paper') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', prefs.theme);
    }

    root.style.setProperty('--reader-size', prefs.fontSize + 'px');

    if (prefs.font === 'sans') {
      root.setAttribute('data-font', 'sans');
    } else {
      root.removeAttribute('data-font');
    }

    if (prefs.width === 'narrow' || prefs.width === 'wide') {
      root.setAttribute('data-width', prefs.width);
    } else {
      root.removeAttribute('data-width');
    }

    syncToolbarPrefs(prefs);
  }

  function syncToolbarPrefs(prefs) {
    var swatches = document.querySelectorAll('[data-set-theme]');
    swatches.forEach(function (btn) {
      var active = btn.getAttribute('data-set-theme') === prefs.theme;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      if (btn.classList.contains('segmented__btn')) {
        btn.classList.toggle('is-active', active);
      }
    });

    document.querySelectorAll('[data-set-font]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-set-font') === prefs.font);
    });

    document.querySelectorAll('[data-set-width]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-set-width') === prefs.width);
    });

    var sizeLabel = document.getElementById('drawer-font-size-val');
    if (sizeLabel) {
      sizeLabel.textContent = Math.round(prefs.fontSize) + ' пт';
    }
  }

  /* ---------- Тост-уведомление ---------- */

  var toastTimer = null;

  function showToast(message) {
    var el = document.getElementById('reader-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'reader-toast';
      el.className = 'reader-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.classList.remove('is-visible');
    }, 2200);
  }

  /* ---------- Лента прогресса и автосохранение позиции ---------- */

  var scrollSaveTimer = null;

  function getScrollPercent() {
    var doc = document.documentElement;
    var scrollTop = window.scrollY || doc.scrollTop || 0;
    var maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    return Math.min(100, Math.max(0, Math.round((scrollTop / maxScroll) * 100)));
  }

  function updateReadingProgress() {
    var bar = document.getElementById('reading-progress-bar');
    var pct = getScrollPercent();
    if (bar) {
      bar.style.width = pct + '%';
    }

    var currentFile = getCurrentFile();
    if (isReadingChapter(currentFile)) {
      if (pct >= 68) {
        markChapterRead(currentFile);
      }
      window.clearTimeout(scrollSaveTimer);
      scrollSaveTimer = window.setTimeout(function () {
        var meta = findChapterMeta(currentFile);
        writeJSON(STORAGE_LAST, {
          file: currentFile,
          title: meta.title,
          num: meta.num || '',
          pct: pct,
          y: Math.round(window.scrollY || 0),
          ts: Date.now()
        });
      }, 220);
    }
  }

  /* ---------- Закладки ---------- */

  function isBookmarked(file) {
    return getBookmarks().some(function (b) {
      return b.file === file;
    });
  }

  function syncBookmarkButton() {
    var btn = document.getElementById('btn-bookmark');
    if (!btn) return;
    var active = isBookmarked(getCurrentFile());
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.setAttribute('title', active ? 'Убрать страницу из закладок (B)' : 'Добавить страницу в закладки (B)');
  }

  function toggleCurrentBookmark() {
    var file = getCurrentFile();
    var list = getBookmarks();
    var idx = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].file === file) {
        idx = i;
        break;
      }
    }

    if (idx >= 0) {
      list.splice(idx, 1);
      saveBookmarks(list);
      showToast('Закладка удалена');
    } else {
      var meta = findChapterMeta(file);
      var heading = document.querySelector('h1');
      var displayTitle = heading ? heading.textContent.trim() : meta.title;
      list.unshift({
        file: file,
        title: displayTitle,
        num: meta.num || '',
        pct: getScrollPercent(),
        y: Math.round(window.scrollY || 0),
        ts: Date.now()
      });
      saveBookmarks(list);
      showToast('Страница сохранена в закладках');
    }

    syncBookmarkButton();
    renderBookmarksPanel();
  }

  /* ---------- Построение единой панели (Drawer) ---------- */

  function buildDrawerHTML() {
    return (
      '<div class="drawer-backdrop" id="drawer-backdrop"></div>' +
      '<aside class="reader-drawer" id="reader-drawer" aria-label="Навигация, закладки и настройки" aria-hidden="true">' +
        '<div class="reader-drawer__head">' +
          '<h2 class="reader-drawer__title">Книга и чтение</h2>' +
          '<button type="button" class="drawer-close" id="drawer-close" aria-label="Закрыть панель">&times;</button>' +
        '</div>' +
        '<div class="drawer-tabs" role="tablist">' +
          '<button type="button" class="drawer-tab is-active" data-drawer-tab="toc" role="tab" aria-selected="true">Оглавление</button>' +
          '<button type="button" class="drawer-tab" data-drawer-tab="bookmarks" role="tab" aria-selected="false">Закладки</button>' +
          '<button type="button" class="drawer-tab" data-drawer-tab="settings" role="tab" aria-selected="false">Настройки</button>' +
        '</div>' +
        '<div class="drawer-body">' +
          '<div class="drawer-panel is-active" id="drawer-panel-toc"></div>' +
          '<div class="drawer-panel" id="drawer-panel-bookmarks"></div>' +
          '<div class="drawer-panel" id="drawer-panel-settings">' +
            '<div class="setting-block">' +
              '<span class="setting-block__label">Тема оформления</span>' +
              '<div class="segmented">' +
                '<button type="button" class="segmented__btn" data-set-theme="paper">Бумага</button>' +
                '<button type="button" class="segmented__btn" data-set-theme="sepia">Сепия</button>' +
                '<button type="button" class="segmented__btn" data-set-theme="night">Ночь</button>' +
              '</div>' +
            '</div>' +
            '<div class="setting-block">' +
              '<span class="setting-block__label">Размер шрифта (<span id="drawer-font-size-val">19 пт</span>)</span>' +
              '<div class="segmented">' +
                '<button type="button" class="segmented__btn" data-font-step="-1">А&minus; Меньше</button>' +
                '<button type="button" class="segmented__btn" data-font-reset="1">Обычный</button>' +
                '<button type="button" class="segmented__btn" data-font-step="1">А+ Больше</button>' +
              '</div>' +
            '</div>' +
            '<div class="setting-block">' +
              '<span class="setting-block__label">Гарнитура текста</span>' +
              '<div class="segmented segmented--two">' +
                '<button type="button" class="segmented__btn" data-set-font="serif">Антиква</button>' +
                '<button type="button" class="segmented__btn" data-set-font="sans">Без засечек</button>' +
              '</div>' +
            '</div>' +
            '<div class="setting-block">' +
              '<span class="setting-block__label">Ширина колонки</span>' +
              '<div class="segmented">' +
                '<button type="button" class="segmented__btn" data-set-width="narrow">Узкая</button>' +
                '<button type="button" class="segmented__btn" data-set-width="normal">Обычная</button>' +
                '<button type="button" class="segmented__btn" data-set-width="wide">Широкая</button>' +
              '</div>' +
            '</div>' +
            '<div class="setting-block">' +
              '<span class="setting-block__label">Память чтения</span>' +
              '<button type="button" class="setting-danger" id="btn-reset-progress">Сбросить отметки прочитанного и закладки</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</aside>'
    );
  }

  function ensureDrawer() {
    if (document.getElementById('reader-drawer')) return;
    var wrap = document.createElement('div');
    wrap.innerHTML = buildDrawerHTML();
    while (wrap.firstChild) {
      document.body.appendChild(wrap.firstChild);
    }

    document.getElementById('drawer-backdrop').addEventListener('click', closeDrawer);
    document.getElementById('drawer-close').addEventListener('click', closeDrawer);

    document.querySelectorAll('[data-drawer-tab]').forEach(function (tab) {
      tab.addEventListener('click', function () {
        switchDrawerTab(tab.getAttribute('data-drawer-tab'));
      });
    });

    var resetBtn = document.getElementById('btn-reset-progress');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        writeJSON(STORAGE_READ, {});
        writeJSON(STORAGE_BOOKMARKS, []);
        writeJSON(STORAGE_LAST, null);
        updateDrawerAndTocStates();
        renderBookmarksPanel();
        syncBookmarkButton();
        renderHomeProgress();
        showToast('Прогресс чтения и закладки очищены');
      });
    }
  }

  function switchDrawerTab(name) {
    document.querySelectorAll('[data-drawer-tab]').forEach(function (t) {
      var active = t.getAttribute('data-drawer-tab') === name;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    document.querySelectorAll('.drawer-panel').forEach(function (p) {
      p.classList.toggle('is-active', p.id === 'drawer-panel-' + name);
    });
  }

  function openDrawer(tabName) {
    ensureDrawer();
    renderDrawerToc();
    renderBookmarksPanel();
    syncToolbarPrefs(getPrefs());
    if (tabName) switchDrawerTab(tabName);
    document.getElementById('drawer-backdrop').classList.add('is-open');
    var drawer = document.getElementById('reader-drawer');
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
  }

  function closeDrawer() {
    var backdrop = document.getElementById('drawer-backdrop');
    var drawer = document.getElementById('reader-drawer');
    if (backdrop) backdrop.classList.remove('is-open');
    if (drawer) {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
    }
  }

  function renderDrawerToc() {
    var panel = document.getElementById('drawer-panel-toc');
    if (!panel) return;
    var current = getCurrentFile();
    var readMap = getReadMap();

    var html = '<div class="drawer-toc-group"><p class="drawer-toc-group__label">Разделы издания</p><ul class="drawer-toc-list">';
    REFERENCE_PAGES.forEach(function (p) {
      var cls = 'drawer-toc-link' + (p.file === current ? ' is-current' : '');
      html += '<li><a class="' + cls + '" href="' + p.file + '"><span>' + p.title + '</span></a></li>';
    });
    html += '</ul></div>';

    BOOK_GROUPS.forEach(function (g) {
      html += '<div class="drawer-toc-group"><p class="drawer-toc-group__label">' + g.label + '</p><ul class="drawer-toc-list">';
      g.items.forEach(function (it) {
        var cls = 'drawer-toc-link' + (it.file === current ? ' is-current' : '');
        var check = readMap[it.file] ? '<span class="drawer-toc-check" title="Прочитано">&#10003;</span>' : '';
        html += '<li><a class="' + cls + '" href="' + it.file + '"><span>' + it.num + '. ' + it.title + '</span>' + check + '</a></li>';
      });
      html += '</ul></div>';
    });

    panel.innerHTML = html;
  }

  function renderBookmarksPanel() {
    var panel = document.getElementById('drawer-panel-bookmarks');
    if (!panel) return;
    var list = getBookmarks();
    if (!list.length) {
      panel.innerHTML =
        '<div class="empty-state">' +
          '<p style="margin:0 0 8px;color:var(--ink);font-weight:700;">Закладок пока нет</p>' +
          '<p style="margin:0;font-size:13px;">Нажмите значок закладки в верхней панели или клавишу <strong>B</strong> на любой странице, чтобы вернуться к ней позже.</p>' +
        '</div>';
      return;
    }

    var html = '<ul class="bookmark-list">';
    list.forEach(function (b, idx) {
      var dateStr = '';
      try {
        dateStr = new Date(b.ts).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
      } catch (e) {
        dateStr = '';
      }
      var meta = (b.num ? b.num + ' · ' : '') + 'Прокрутка: ' + (b.pct || 0) + '%' + (dateStr ? ' · ' + dateStr : '');
      html +=
        '<li class="bookmark-item">' +
          '<a class="bookmark-item__link" href="' + b.file + '" data-bookmark-scroll="' + (b.y || 0) + '">' +
            '<span class="bookmark-item__title">' + escapeHTML(b.title) + '</span>' +
            '<span class="bookmark-item__meta">' + escapeHTML(meta) + '</span>' +
          '</a>' +
          '<button type="button" class="bookmark-item__remove" data-remove-bm="' + idx + '" aria-label="Удалить закладку">&times;</button>' +
        '</li>';
    });
    html += '</ul>';
    panel.innerHTML = html;

    panel.querySelectorAll('[data-remove-bm]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.getAttribute('data-remove-bm'), 10);
        var cur = getBookmarks();
        cur.splice(idx, 1);
        saveBookmarks(cur);
        syncBookmarkButton();
        renderBookmarksPanel();
        showToast('Закладка удалена');
      });
    });

    panel.querySelectorAll('[data-bookmark-scroll]').forEach(function (a) {
      a.addEventListener('click', function () {
        var y = parseInt(a.getAttribute('data-bookmark-scroll'), 10) || 0;
        if (y > 40) {
          try {
            window.sessionStorage.setItem('macbeth_jump_y', String(y));
          } catch (e) {}
        }
        closeDrawer();
      });
    });
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ---------- Прогресс и «Продолжить чтение» на главной ---------- */

  function updateDrawerAndTocStates() {
    var readMap = getReadMap();
    document.querySelectorAll('.toc-card[data-chapter]').forEach(function (card) {
      var file = card.getAttribute('data-chapter');
      card.classList.toggle('is-read', Boolean(readMap[file]));
    });
    renderDrawerToc();
    renderHomeProgress();
  }

  function renderHomeProgress() {
    var readMap = getReadMap();
    var readCount = 0;
    READING_LIST.forEach(function (it) {
      if (readMap[it.file]) readCount++;
    });

    var countEl = document.getElementById('stat-read-count');
    var totalEl = document.getElementById('stat-total-count');
    var pctEl = document.getElementById('stat-pct');
    var fillEl = document.getElementById('stat-fill');

    var pct = Math.round((readCount / READING_LIST.length) * 100);
    if (countEl) countEl.textContent = String(readCount);
    if (totalEl) totalEl.textContent = String(READING_LIST.length);
    if (pctEl) pctEl.textContent = pct + '%';
    if (fillEl) fillEl.style.width = pct + '%';

    var resumeSlot = document.getElementById('resume-reading-slot');
    if (resumeSlot) {
      var last = readJSON(STORAGE_LAST, null);
      if (last && last.file && isReadingChapter(last.file)) {
        resumeSlot.innerHTML =
          '<a class="btn btn--resume" href="' + last.file + '" id="btn-resume-link">' +
            'Продолжить: ' + escapeHTML(last.title) + (last.pct ? ' (' + last.pct + '%)' : '') +
          '</a>';
        var link = document.getElementById('btn-resume-link');
        if (link && last.y > 40) {
          link.addEventListener('click', function () {
            try {
              window.sessionStorage.setItem('macbeth_jump_y', String(last.y));
            } catch (e) {}
          });
        }
      } else {
        resumeSlot.innerHTML = '';
      }
    }
  }

  /* ---------- Встроенные пояснения (Глоссарий) ---------- */

  var activeGlossTrigger = null;

  function ensureGlossPopover() {
    var pop = document.getElementById('gloss-popover');
    if (pop) return pop;
    pop = document.createElement('div');
    pop.id = 'gloss-popover';
    pop.className = 'gloss-popover';
    pop.setAttribute('role', 'dialog');
    pop.innerHTML =
      '<div class="gloss-popover__head">' +
        '<span class="gloss-popover__term" id="gloss-popover-term"></span>' +
        '<button type="button" class="gloss-popover__close" id="gloss-popover-close" aria-label="Закрыть пояснение">&times;</button>' +
      '</div>' +
      '<div id="gloss-popover-text"></div>';
    document.body.appendChild(pop);
    document.getElementById('gloss-popover-close').addEventListener('click', closeGlossPopover);
    return pop;
  }

  function closeGlossPopover() {
    var pop = document.getElementById('gloss-popover');
    if (pop) pop.classList.remove('is-open');
    if (activeGlossTrigger) {
      activeGlossTrigger.setAttribute('aria-expanded', 'false');
      activeGlossTrigger = null;
    }
  }

  function openGlossPopover(trigger) {
    var pop = ensureGlossPopover();
    if (activeGlossTrigger === trigger && pop.classList.contains('is-open')) {
      closeGlossPopover();
      return;
    }
    if (activeGlossTrigger) activeGlossTrigger.setAttribute('aria-expanded', 'false');

    var term = trigger.getAttribute('data-term') || trigger.textContent.trim();
    var desc = trigger.getAttribute('data-gloss') || '';

    document.getElementById('gloss-popover-term').textContent = term;
    document.getElementById('gloss-popover-text').textContent = desc;

    pop.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    activeGlossTrigger = trigger;

    var rect = trigger.getBoundingClientRect();
    var popRect = pop.getBoundingClientRect();
    var left = rect.left + rect.width / 2 - popRect.width / 2;
    left = Math.max(12, Math.min(window.innerWidth - popRect.width - 12, left));

    var top = rect.bottom + 10;
    if (top + popRect.height > window.innerHeight - 12) {
      top = Math.max(12, rect.top - popRect.height - 10);
    }

    pop.style.left = left + 'px';
    pop.style.top = top + 'px';
  }

  /* ---------- Фильтр и поиск на странице «Герои и места» ---------- */

  function initCharacterFilter() {
    var searchInput = document.getElementById('character-search');
    var pills = document.querySelectorAll('[data-filter-group]');
    if (!searchInput && !pills.length) return;

    var activeGroup = 'all';

    function runFilter() {
      var q = searchInput ? searchInput.value.trim().toLowerCase() : '';
      var sections = document.querySelectorAll('.glossary-section');
      var visibleTotal = 0;

      sections.forEach(function (sec) {
        var group = sec.getAttribute('data-group');
        var groupMatch = activeGroup === 'all' || group === activeGroup;
        var cards = sec.querySelectorAll('.person-card');
        var visibleInSec = 0;

        cards.forEach(function (card) {
          var hay = card.textContent.toLowerCase();
          var show = groupMatch && (!q || hay.indexOf(q) !== -1);
          card.style.display = show ? '' : 'none';
          if (show) {
            visibleInSec++;
            visibleTotal++;
          }
        });

        sec.style.display = visibleInSec > 0 ? '' : 'none';
      });

      var empty = document.getElementById('character-empty');
      if (empty) {
        empty.style.display = visibleTotal === 0 ? 'block' : 'none';
      }
    }

    pills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        activeGroup = pill.getAttribute('data-filter-group') || 'all';
        pills.forEach(function (p) {
          p.classList.toggle('is-active', p === pill);
        });
        runFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', runFilter);
    }
  }

  /* ---------- Интерактивная карта Шотландии (hronologiya.html) ---------- */

  function initScotlandMap() {
    var pins = document.querySelectorAll('[data-map-loc]');
    var panelTitle = document.getElementById('map-panel-title');
    if (!pins.length || !panelTitle) return;

    function selectLocation(key) {
      var data = MAP_LOCATIONS[key];
      if (!data) return;

      document.querySelectorAll('[data-map-loc]').forEach(function (el) {
        var active = el.getAttribute('data-map-loc') === key;
        el.classList.toggle('is-active', active);
        if (el.tagName.toLowerCase() === 'button') {
          el.setAttribute('aria-pressed', active ? 'true' : 'false');
        }
      });

      var kicker = document.getElementById('map-panel-kicker');
      var desc = document.getElementById('map-panel-desc');
      var links = document.getElementById('map-panel-links');

      if (kicker) kicker.textContent = data.kicker;
      panelTitle.textContent = data.title;
      if (desc) desc.textContent = data.desc;
      if (links) {
        links.innerHTML = data.links
          .map(function (l) {
            return '<a href="' + l.file + '"><span>' + escapeHTML(l.label) + '</span><span>&rarr;</span></a>';
          })
          .join('');
      }
    }

    pins.forEach(function (pin) {
      pin.addEventListener('click', function () {
        selectLocation(pin.getAttribute('data-map-loc'));
      });
      pin.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          selectLocation(pin.getAttribute('data-map-loc'));
        }
      });
    });

    selectLocation('inverness');
  }

  /* ---------- Общие обработчики кликов и клавиатуры ---------- */

  var globalBound = false;

  function bindGlobalControls() {
    if (globalBound) return;
    globalBound = true;

    document.addEventListener('click', function (ev) {
      var target = ev.target;
      if (!target || !target.closest) return;

      var themeBtn = target.closest('[data-set-theme]');
      if (themeBtn) {
        var prefs = getPrefs();
        prefs.theme = themeBtn.getAttribute('data-set-theme');
        savePrefs(prefs);
        applyPrefs(prefs);
        return;
      }

      var stepBtn = target.closest('[data-font-step]');
      if (stepBtn) {
        var delta = parseInt(stepBtn.getAttribute('data-font-step'), 10);
        var p = getPrefs();
        var curIdx = 2;
        var minDiff = 999;
        for (var i = 0; i < FONT_SIZES.length; i++) {
          var d = Math.abs(FONT_SIZES[i] - p.fontSize);
          if (d < minDiff) {
            minDiff = d;
            curIdx = i;
          }
        }
        var nextIdx = Math.max(0, Math.min(FONT_SIZES.length - 1, curIdx + delta));
        p.fontSize = FONT_SIZES[nextIdx];
        savePrefs(p);
        applyPrefs(p);
        showToast('Размер шрифта: ' + Math.round(p.fontSize) + ' пт');
        return;
      }

      var resetFontBtn = target.closest('[data-font-reset]');
      if (resetFontBtn) {
        var pr = getPrefs();
        pr.fontSize = 19;
        savePrefs(pr);
        applyPrefs(pr);
        showToast('Размер шрифта: 19 пт');
        return;
      }

      var fontBtn = target.closest('[data-set-font]');
      if (fontBtn) {
        var pf = getPrefs();
        pf.font = fontBtn.getAttribute('data-set-font');
        savePrefs(pf);
        applyPrefs(pf);
        return;
      }

      var widthBtn = target.closest('[data-set-width]');
      if (widthBtn) {
        var pw = getPrefs();
        pw.width = widthBtn.getAttribute('data-set-width');
        savePrefs(pw);
        applyPrefs(pw);
        return;
      }

      var bmBtn = target.closest('#btn-bookmark');
      if (bmBtn) {
        toggleCurrentBookmark();
        return;
      }

      var drawerBtn = target.closest('#btn-drawer');
      if (drawerBtn) {
        openDrawer();
        return;
      }

      var glossBtn = target.closest('.gloss');
      if (glossBtn) {
        ev.preventDefault();
        openGlossPopover(glossBtn);
        return;
      }

      if (!target.closest('#gloss-popover')) {
        closeGlossPopover();
      }
    });

    document.addEventListener('keydown', function (ev) {
      var tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : '';
      var inField = tag === 'input' || tag === 'textarea' || tag === 'select';

      if (ev.key === 'Escape') {
        closeDrawer();
        closeGlossPopover();
        return;
      }

      if (inField || ev.ctrlKey || ev.metaKey || ev.altKey) return;

      if (ev.key === 'ArrowLeft') {
        var prevLink = document.querySelector('.pager-link--prev');
        if (prevLink) prevLink.click();
      } else if (ev.key === 'ArrowRight') {
        var nextLink = document.querySelector('.pager-link--next');
        if (nextLink) nextLink.click();
      } else if (ev.key === 'b' || ev.key === 'B' || ev.key === 'и' || ev.key === 'И') {
        toggleCurrentBookmark();
      } else if (ev.key === 'm' || ev.key === 'M' || ev.key === 'ь' || ev.key === 'Ь') {
        var dr = document.getElementById('reader-drawer');
        if (dr && dr.classList.contains('is-open')) {
          closeDrawer();
        } else {
          openDrawer();
        }
      }
    });

    window.addEventListener('scroll', updateReadingProgress, { passive: true });
    window.addEventListener('resize', closeGlossPopover, { passive: true });
  }

  /* ---------- Инициализация текущей страницы ---------- */

  function refreshPage() {
    applyPrefs(getPrefs());
    ensureDrawer();
    syncBookmarkButton();
    updateDrawerAndTocStates();
    renderBookmarksPanel();
    initCharacterFilter();
    initScotlandMap();
    closeGlossPopover();

    // Подсветка активного пункта в шапке
    var current = getCurrentFile();
    document.querySelectorAll('.site-nav a').forEach(function (a) {
      var href = (a.getAttribute('href') || '').split('#')[0];
      if (href === current) {
        a.setAttribute('aria-current', 'page');
      } else {
        a.removeAttribute('aria-current');
      }
    });

    // Переход к сохранённой глубине прокрутки (при переходе из закладки / «Продолжить»)
    try {
      var jumpY = window.sessionStorage.getItem('macbeth_jump_y');
      if (jumpY) {
        window.sessionStorage.removeItem('macbeth_jump_y');
        var yNum = parseInt(jumpY, 10);
        if (yNum > 40 && !window.location.hash) {
          window.setTimeout(function () {
            window.scrollTo({ top: yNum, behavior: 'smooth' });
          }, 80);
        }
      }
    } catch (e) {}

    updateReadingProgress();
  }

  function boot() {
    bindGlobalControls();
    refreshPage();
  }

  window.MacbethReader = {
    refreshPage: refreshPage,
    closeDrawer: closeDrawer,
    openDrawer: openDrawer,
    showToast: showToast
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
