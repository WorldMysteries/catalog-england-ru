/* ==========================================================================
   Интерактивное сопровождение чтения — «Возвращение домой»
   Чистый JavaScript без сторонних библиотек
   ========================================================================== */

(function () {
  "use strict";

  var STORE_PREFS = "homecoming_prefs_v1";
  var STORE_MARKS = "homecoming_bookmarks_v1";
  var STORE_READ = "homecoming_read_v1";
  var STORE_LAST = "homecoming_last_v1";

  var DEFAULT_PREFS = {
    theme: "paper",
    size: "md",
    font: "serif",
    width: "normal",
    leading: "normal"
  };

  var THEME_NAMES = {
    paper: "Бумага",
    sepia: "Сепия",
    night: "Ночь"
  };

  var DATA = window.HOMECOMING_EDITION || { pages: [], readingIds: [] };
  var PAGES = DATA.pages || [];
  var READING_IDS = DATA.readingIds || [];

  var currentId = document.body.getAttribute("data-page") || "index";
  var currentPage = findPage(currentId);

  function findPage(id) {
    for (var i = 0; i < PAGES.length; i++) {
      if (PAGES[i].id === id) return PAGES[i];
    }
    return null;
  }

  function loadJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* приватный режим без записи */
    }
  }

  /* ------------------------------------------------------------------------
     Настройки оформления и шрифта
     ------------------------------------------------------------------------ */

  var prefs = Object.assign({}, DEFAULT_PREFS, loadJSON(STORE_PREFS, {}));

  function applyPrefs(next) {
    prefs = Object.assign({}, prefs, next || {});
    var root = document.documentElement;
    root.setAttribute("data-theme", prefs.theme);
    root.setAttribute("data-size", prefs.size);
    root.setAttribute("data-font", prefs.font);
    root.setAttribute("data-width", prefs.width);
    root.setAttribute("data-leading", prefs.leading);
    saveJSON(STORE_PREFS, prefs);
    syncSettingControls();
  }

  function cycleTheme() {
    var order = ["paper", "sepia", "night"];
    var idx = order.indexOf(prefs.theme);
    var next = order[(idx + 1) % order.length];
    applyPrefs({ theme: next });
    showToast("Тема: " + THEME_NAMES[next]);
  }

  /* ------------------------------------------------------------------------
     Закладки и прочитанные страницы
     ------------------------------------------------------------------------ */

  function getBookmarks() {
    return loadJSON(STORE_MARKS, []);
  }

  function isBookmarked(id) {
    var list = getBookmarks();
    return list.some(function (b) { return b.id === id; });
  }

  function getScrollRatio() {
    var doc = document.documentElement;
    var scrollable = doc.scrollHeight - window.innerHeight;
    if (scrollable <= 0) return 0;
    return Math.min(1, Math.max(0, window.scrollY / scrollable));
  }

  function toggleBookmark(id) {
    var page = findPage(id);
    if (!page) return;
    var list = getBookmarks();
    var idx = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) { idx = i; break; }
    }
    if (idx >= 0) {
      list.splice(idx, 1);
      saveJSON(STORE_MARKS, list);
      showToast("Закладка удалена");
    } else {
      list.unshift({
        id: page.id,
        url: page.url,
        title: page.title,
        kind: page.kind,
        percent: Math.round(getScrollRatio() * 100),
        savedAt: new Date().toLocaleDateString("ru-RU", {
          day: "numeric", month: "long"
        })
      });
      saveJSON(STORE_MARKS, list);
      showToast("Добавлено в закладки");
    }
    syncBookmarkUI();
    renderBookmarksPage();
    renderTocBadges();
  }

  function getReadSet() {
    return loadJSON(STORE_READ, []);
  }

  function isRead(id) {
    return getReadSet().indexOf(id) >= 0;
  }

  function markRead(id, forceState) {
    if (READING_IDS.indexOf(id) < 0) return;
    var set = getReadSet();
    var idx = set.indexOf(id);
    var shouldBeRead = typeof forceState === "boolean" ? forceState : true;
    if (shouldBeRead && idx < 0) {
      set.push(id);
      saveJSON(STORE_READ, set);
      showToast("Отмечено как прочитанное");
    } else if (!shouldBeRead && idx >= 0) {
      set.splice(idx, 1);
      saveJSON(STORE_READ, set);
      showToast("Отметка снята");
    }
    syncReadUI();
    renderTocBadges();
    renderOverallProgress();
  }

  function saveLastVisited() {
    if (!currentPage || READING_IDS.indexOf(currentId) < 0) return;
    saveJSON(STORE_LAST, {
      id: currentPage.id,
      url: currentPage.url,
      title: currentPage.title,
      kind: currentPage.kind,
      percent: Math.round(getScrollRatio() * 100)
    });
  }

  /* ------------------------------------------------------------------------
     Уведомления (Toast)
     ------------------------------------------------------------------------ */

  var toastEl = null;
  var toastTimer = null;

  function showToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("is-open");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-open");
    }, 2200);
  }

  /* ------------------------------------------------------------------------
     Построение общей шапки, панелей и поиска
     ------------------------------------------------------------------------ */

  var ICONS = {
    menu: '<svg viewBox="0 0 24 24"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="14" y2="17"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="21" y2="21"/></svg>',
    bookmark: '<svg class="bookmark-icon" viewBox="0 0 24 24"><path d="M6 4h12v17l-6-4-6 4z"/></svg>',
    settings: '<svg viewBox="0 0 24 24"><text x="2" y="18" font-family="Georgia, serif" font-size="16" stroke="none" fill="currentColor">Аа</text></svg>',
    close: '<svg viewBox="0 0 24 24"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>',
    check: '<svg viewBox="0 0 24 24"><polyline points="5 13 10 18 19 7"/></svg>'
  };

  function buildChrome() {
    /* Линия прогресса */
    var bar = document.createElement("div");
    bar.className = "reading-progress";
    bar.id = "reading-progress";
    document.body.insertBefore(bar, document.body.firstChild);

    /* Шапка */
    var header = document.createElement("header");
    header.className = "topbar";
    var centerLabel = currentPage
      ? (currentPage.kind + " — " + currentPage.short)
      : "Полный путеводитель по пьесе (1965)";

    var showBookmarkBtn = currentPage && READING_IDS.indexOf(currentId) >= 0;

    header.innerHTML =
      '<div class="topbar-inner">' +
        '<div class="topbar-left">' +
          '<button type="button" class="icon-btn" id="btn-open-toc" aria-label="Открыть оглавление" title="Оглавление">' +
            ICONS.menu + '<span class="btn-label">Оглавление</span>' +
          '</button>' +
          '<a class="brand-link" href="index.html">' +
            '<span>Возвращение домой</span>' +
            '<span class="brand-author">Г. Пинтер</span>' +
          '</a>' +
        '</div>' +
        '<div class="topbar-center">' + escapeHtml(centerLabel) + '</div>' +
        '<div class="topbar-right">' +
          '<button type="button" class="icon-btn" id="btn-open-search" aria-label="Поиск по изданию" title="Поиск ( / )">' +
            ICONS.search +
          '</button>' +
          (showBookmarkBtn
            ? '<button type="button" class="icon-btn" id="btn-top-bookmark" aria-label="Добавить или убрать закладку" aria-pressed="false" title="Закладка ( B )">' +
                ICONS.bookmark +
              '</button>'
            : '') +
          '<button type="button" class="icon-btn" id="btn-open-settings" aria-label="Настройки чтения" title="Оформление и шрифт">' +
            ICONS.settings +
          '</button>' +
        '</div>' +
      '</div>';

    document.body.insertBefore(header, bar.nextSibling);

    /* Подложка */
    var overlay = document.createElement("div");
    overlay.className = "overlay";
    overlay.id = "ui-overlay";
    document.body.appendChild(overlay);

    /* Левая панель: оглавление */
    var tocDrawer = document.createElement("aside");
    tocDrawer.className = "drawer drawer--left";
    tocDrawer.id = "drawer-toc";
    tocDrawer.setAttribute("aria-label", "Оглавление книги");
    tocDrawer.innerHTML =
      '<div class="drawer-head">' +
        '<span>Оглавление</span>' +
        '<button type="button" class="icon-btn" data-close-drawer aria-label="Закрыть">' + ICONS.close + '</button>' +
      '</div>' +
      '<div class="drawer-body" id="drawer-toc-body"></div>';
    document.body.appendChild(tocDrawer);

    /* Правая панель: настройки чтения */
    var setDrawer = document.createElement("aside");
    setDrawer.className = "drawer drawer--right";
    setDrawer.id = "drawer-settings";
    setDrawer.setAttribute("aria-label", "Настройки чтения");
    setDrawer.innerHTML =
      '<div class="drawer-head">' +
        '<span>Настройки чтения</span>' +
        '<button type="button" class="icon-btn" data-close-drawer aria-label="Закрыть">' + ICONS.close + '</button>' +
      '</div>' +
      '<div class="drawer-body">' +
        '<div class="setting-row">' +
          '<span class="setting-label">Тема оформления</span>' +
          '<div class="theme-swatches">' +
            '<button type="button" class="theme-swatch" data-theme-opt="paper">Бумага</button>' +
            '<button type="button" class="theme-swatch" data-theme-opt="sepia">Сепия</button>' +
            '<button type="button" class="theme-swatch" data-theme-opt="night">Ночь</button>' +
          '</div>' +
        '</div>' +
        '<div class="setting-row">' +
          '<span class="setting-label">Размер шрифта</span>' +
          '<div class="segmented">' +
            '<button type="button" data-size-opt="sm">А−</button>' +
            '<button type="button" data-size-opt="md">А</button>' +
            '<button type="button" data-size-opt="lg">А+</button>' +
            '<button type="button" data-size-opt="xl">А++</button>' +
          '</div>' +
        '</div>' +
        '<div class="setting-row">' +
          '<span class="setting-label">Начертание</span>' +
          '<div class="segmented">' +
            '<button type="button" data-font-opt="serif">Антиква</button>' +
            '<button type="button" data-font-opt="sans">Гротеск</button>' +
          '</div>' +
        '</div>' +
        '<div class="setting-row">' +
          '<span class="setting-label">Ширина колонки</span>' +
          '<div class="segmented">' +
            '<button type="button" data-width-opt="narrow">Узкая</button>' +
            '<button type="button" data-width-opt="normal">Средняя</button>' +
            '<button type="button" data-width-opt="wide">Широкая</button>' +
          '</div>' +
        '</div>' +
        '<div class="setting-row">' +
          '<span class="setting-label">Межстрочный интервал</span>' +
          '<div class="segmented">' +
            '<button type="button" data-leading-opt="tight">Плотный</button>' +
            '<button type="button" data-leading-opt="normal">Обычный</button>' +
            '<button type="button" data-leading-opt="loose">Свободный</button>' +
          '</div>' +
        '</div>' +
        '<div class="setting-row" style="margin-top:28px; padding-top:16px; border-top:1px solid var(--border); font-size:12px; color:var(--text-muted); line-height:1.55;">' +
          'Все настройки, закладки и отметки о прочитанном хранятся только в памяти вашего браузера.<br><br>' +
          'Клавиши: <kbd>←</kbd> <kbd>→</kbd> переходы · <kbd>B</kbd> закладка · <kbd>T</kbd> тема · <kbd>/</kbd> поиск' +
        '</div>' +
      '</div>';
    document.body.appendChild(setDrawer);

    /* Модальный поиск */
    var searchModal = document.createElement("div");
    searchModal.className = "search-modal";
    searchModal.id = "search-modal";
    searchModal.setAttribute("role", "dialog");
    searchModal.setAttribute("aria-label", "Поиск по изданию");
    searchModal.innerHTML =
      '<div class="search-input-wrap">' +
        ICONS.search +
        '<input type="search" id="search-input" placeholder="Искать эпизод, героя, мотив (например: стакан, Джесси, пауза)…" autocomplete="off">' +
        '<button type="button" class="icon-btn" data-close-drawer aria-label="Закрыть поиск">' + ICONS.close + '</button>' +
      '</div>' +
      '<div class="search-results" id="search-results"></div>';
    document.body.appendChild(searchModal);

    /* Привязка событий */
    document.getElementById("btn-open-toc").addEventListener("click", function () {
      renderDrawerToc();
      openLayer("drawer-toc");
    });
    document.getElementById("btn-open-settings").addEventListener("click", function () {
      syncSettingControls();
      openLayer("drawer-settings");
    });
    document.getElementById("btn-open-search").addEventListener("click", function () {
      openLayer("search-modal");
      setTimeout(function () {
        var inp = document.getElementById("search-input");
        if (inp) { inp.focus(); runSearch(inp.value); }
      }, 60);
    });
    var topBm = document.getElementById("btn-top-bookmark");
    if (topBm) {
      topBm.addEventListener("click", function () { toggleBookmark(currentId); });
    }
    overlay.addEventListener("click", closeAllLayers);
    document.querySelectorAll("[data-close-drawer]").forEach(function (btn) {
      btn.addEventListener("click", closeAllLayers);
    });

    /* Клики по настройкам */
    setDrawer.querySelectorAll("[data-theme-opt]").forEach(function (b) {
      b.addEventListener("click", function () { applyPrefs({ theme: b.getAttribute("data-theme-opt") }); });
    });
    setDrawer.querySelectorAll("[data-size-opt]").forEach(function (b) {
      b.addEventListener("click", function () { applyPrefs({ size: b.getAttribute("data-size-opt") }); });
    });
    setDrawer.querySelectorAll("[data-font-opt]").forEach(function (b) {
      b.addEventListener("click", function () { applyPrefs({ font: b.getAttribute("data-font-opt") }); });
    });
    setDrawer.querySelectorAll("[data-width-opt]").forEach(function (b) {
      b.addEventListener("click", function () { applyPrefs({ width: b.getAttribute("data-width-opt") }); });
    });
    setDrawer.querySelectorAll("[data-leading-opt]").forEach(function (b) {
      b.addEventListener("click", function () { applyPrefs({ leading: b.getAttribute("data-leading-opt") }); });
    });

    var searchInput = document.getElementById("search-input");
    searchInput.addEventListener("input", function () {
      runSearch(searchInput.value);
    });

    /* Кнопки внутри страницы эпизода */
    var inlineBm = document.getElementById("btn-episode-bookmark");
    if (inlineBm) {
      inlineBm.addEventListener("click", function () { toggleBookmark(currentId); });
    }
    var inlineRead = document.getElementById("btn-episode-read");
    if (inlineRead) {
      inlineRead.addEventListener("click", function () {
        markRead(currentId, !isRead(currentId));
      });
    }
  }

  function openLayer(id) {
    closeAllLayers();
    document.getElementById("ui-overlay").classList.add("is-open");
    var el = document.getElementById(id);
    if (el) el.classList.add("is-open");
  }

  function closeAllLayers() {
    var ov = document.getElementById("ui-overlay");
    if (ov) ov.classList.remove("is-open");
    document.querySelectorAll(".drawer, .search-modal").forEach(function (el) {
      el.classList.remove("is-open");
    });
  }

  function syncSettingControls() {
    document.querySelectorAll("[data-theme-opt]").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-theme-opt") === prefs.theme);
    });
    document.querySelectorAll("[data-size-opt]").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-size-opt") === prefs.size);
    });
    document.querySelectorAll("[data-font-opt]").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-font-opt") === prefs.font);
    });
    document.querySelectorAll("[data-width-opt]").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-width-opt") === prefs.width);
    });
    document.querySelectorAll("[data-leading-opt]").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-leading-opt") === prefs.leading);
    });
  }

  function syncBookmarkUI() {
    var active = isBookmarked(currentId);
    var topBm = document.getElementById("btn-top-bookmark");
    if (topBm) {
      topBm.classList.toggle("is-active", active);
      topBm.setAttribute("aria-pressed", active ? "true" : "false");
    }
    var inlineBm = document.getElementById("btn-episode-bookmark");
    if (inlineBm) {
      inlineBm.classList.toggle("is-active", active);
      inlineBm.innerHTML = active ? "★ В закладках" : "☆ В закладки";
    }
  }

  function syncReadUI() {
    var done = isRead(currentId);
    var inlineRead = document.getElementById("btn-episode-read");
    if (inlineRead) {
      inlineRead.classList.toggle("is-active", done);
      inlineRead.innerHTML = done ? "✓ Прочитано" : "Отметить прочитанным";
    }
  }

  function renderDrawerToc() {
    var body = document.getElementById("drawer-toc-body");
    if (!body) return;
    var readSet = getReadSet();
    var groups = [
      { key: "act1", label: "Акт первый — Ночь и утро" },
      { key: "act2", label: "Акт второй — День, сделка и финал" },
      { key: "fin",  label: "Послесловие" },
      { key: "ref",  label: "Справочный аппарат" }
    ];
    var html = '<ul class="drawer-nav-list"><li><a href="index.html" class="' + (currentId === "index" ? "is-current" : "") + '"><span>Обложка и оглавление</span></a></li></ul>';
    groups.forEach(function (g) {
      html += '<div class="drawer-group-label">' + g.label + '</div><ul class="drawer-nav-list">';
      PAGES.filter(function (p) { return p.group === g.key; }).forEach(function (p) {
        var prefix = p.num ? p.num + ". " : "";
        var check = readSet.indexOf(p.id) >= 0 ? '<span class="drawer-check" title="Прочитано">✓</span>' : "";
        html += '<li><a href="' + p.url + '" class="' + (p.id === currentId ? "is-current" : "") + '"><span>' + escapeHtml(prefix + p.short) + '</span>' + check + '</a></li>';
      });
      html += '</ul>';
    });
    body.innerHTML = html;
  }

  /* ------------------------------------------------------------------------
     Поиск
     ------------------------------------------------------------------------ */

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }

  function highlightMatch(text, query) {
    var safe = escapeHtml(text);
    if (!query) return safe;
    var escQ = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return safe.replace(new RegExp("(" + escQ + ")", "gi"), "<mark>$1</mark>");
  }

  function runSearch(raw) {
    var box = document.getElementById("search-results");
    if (!box) return;
    var q = (raw || "").trim().toLowerCase();
    var hits = PAGES.filter(function (p) {
      if (!q) return true;
      var hay = (p.title + " " + p.summary + " " + (p.keywords || "") + " " + p.kind).toLowerCase();
      return hay.indexOf(q) >= 0;
    });
    if (!hits.length) {
      box.innerHTML = '<div style="padding:26px 12px;text-align:center;color:var(--text-muted);font-size:14px;">По запросу «' + escapeHtml(raw) + '» ничего не найдено.</div>';
      return;
    }
    var list = q ? hits : hits.slice(0, 8);
    box.innerHTML = list.map(function (p) {
      return '<a class="search-hit" href="' + p.url + '">' +
        '<div class="search-hit-kind">' + escapeHtml(p.kind) + '</div>' +
        '<div class="search-hit-title">' + highlightMatch(p.title, q) + '</div>' +
        '<div class="search-hit-snippet">' + highlightMatch(p.summary, q) + '</div>' +
      '</a>';
    }).join("");
  }

  /* ------------------------------------------------------------------------
     Отображение прогресса и бейджей на главной странице
     ------------------------------------------------------------------------ */

  function renderOverallProgress() {
    var countEl = document.getElementById("overall-read-count");
    var fillEl = document.getElementById("overall-progress-fill");
    if (!countEl && !fillEl) return;
    var read = getReadSet().filter(function (id) { return READING_IDS.indexOf(id) >= 0; }).length;
    var total = READING_IDS.length;
    var pct = total ? Math.round((read / total) * 100) : 0;
    if (countEl) countEl.textContent = "Прочитано: " + read + " из " + total + " (" + pct + "%)";
    if (fillEl) fillEl.style.width = pct + "%";
  }

  function renderResumeBar() {
    var bar = document.getElementById("resume-bar");
    if (!bar) return;
    var last = loadJSON(STORE_LAST, null);
    if (!last || !last.url) return;
    var meta = bar.querySelector(".resume-meta");
    var link = bar.querySelector(".resume-link");
    if (meta) {
      meta.innerHTML = 'Вы остановились на: ' + escapeHtml(last.kind) +
        '<strong>' + escapeHtml(last.title) + (last.percent ? ' · ' + last.percent + '%' : '') + '</strong>';
    }
    if (link) link.href = last.url;
    bar.classList.add("is-visible");
  }

  function renderTocBadges() {
    var readSet = getReadSet();
    var marks = getBookmarks().map(function (b) { return b.id; });
    document.querySelectorAll("[data-toc-id]").forEach(function (el) {
      var id = el.getAttribute("data-toc-id");
      var slot = el.querySelector(".toc-badges");
      if (!slot) return;
      var html = "";
      if (readSet.indexOf(id) >= 0) html += '<span class="toc-badge toc-badge--read">✓ Прочитано</span>';
      if (marks.indexOf(id) >= 0) html += '<span class="toc-badge toc-badge--bookmark">★ Закладка</span>';
      slot.innerHTML = html;
    });
  }

  /* ------------------------------------------------------------------------
     Страница пауз (фильтрация по типам)
     ------------------------------------------------------------------------ */

  function initPauseFilters() {
    var tabs = document.querySelectorAll("[data-pause-filter]");
    if (!tabs.length) return;
    var cards = document.querySelectorAll("[data-pause-type]");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var filter = tab.getAttribute("data-pause-filter");
        tabs.forEach(function (t) { t.classList.toggle("is-active", t === tab); });
        cards.forEach(function (card) {
          var show = filter === "all" || card.getAttribute("data-pause-type") === filter;
          card.hidden = !show;
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     Страница закладок (zakladki.html)
     ------------------------------------------------------------------------ */

  function renderBookmarksPage() {
    var box = document.getElementById("bookmarks-list");
    if (!box) return;
    var list = getBookmarks();
    if (!list.length) {
      box.innerHTML = '<div class="empty-state">У вас пока нет сохранённых закладок. Откройте любой эпизод и нажмите значок закладки в верхней панели или клавишу <kbd>B</kbd>.</div>';
    } else {
      box.innerHTML = list.map(function (b) {
        return '<div class="bookmark-row">' +
          '<div>' +
            '<a class="bookmark-row-title" href="' + b.url + '">' + escapeHtml(b.title) + '</a>' +
            '<div class="bookmark-row-meta">' + escapeHtml(b.kind) + ' · Сохранено ' + escapeHtml(b.savedAt || "") + (b.percent ? ' · позиция ~' + b.percent + '%' : '') + '</div>' +
          '</div>' +
          '<button type="button" class="btn-secondary" data-remove-bm="' + b.id + '" style="padding:7px 14px;font-size:12.5px;">Удалить</button>' +
        '</div>';
      }).join("");
      box.querySelectorAll("[data-remove-bm]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          toggleBookmark(btn.getAttribute("data-remove-bm"));
        });
      });
    }

    var readBox = document.getElementById("read-summary-list");
    if (readBox) {
      var readSet = getReadSet();
      readBox.innerHTML = READING_IDS.map(function (id) {
        var p = findPage(id);
        if (!p) return "";
        var done = readSet.indexOf(id) >= 0;
        return '<div class="bookmark-row" style="padding:12px 16px;">' +
          '<a href="' + p.url + '" style="color:var(--text);font-family:var(--font-display);font-size:19px;">' +
            escapeHtml((p.num ? p.num + ". " : "") + p.title) +
          '</a>' +
          '<button type="button" class="btn-secondary" data-toggle-read="' + id + '" style="padding:5px 12px;font-size:12px;">' +
            (done ? "✓ Прочитано" : "Отметить") +
          '</button>' +
        '</div>';
      }).join("");
      readBox.querySelectorAll("[data-toggle-read]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var id = btn.getAttribute("data-toggle-read");
          markRead(id, !isRead(id));
          renderBookmarksPage();
        });
      });
    }

    var resetBtn = document.getElementById("btn-reset-all");
    if (resetBtn && !resetBtn.dataset.bound) {
      resetBtn.dataset.bound = "1";
      resetBtn.addEventListener("click", function () {
        if (!confirm("Сбросить все закладки, историю и отметки о прочитанном?")) return;
        localStorage.removeItem(STORE_MARKS);
        localStorage.removeItem(STORE_READ);
        localStorage.removeItem(STORE_LAST);
        showToast("Данные чтения очищены");
        renderBookmarksPage();
        renderOverallProgress();
      });
    }
  }

  /* ------------------------------------------------------------------------
     Прогресс прокрутки и авто-отметка прочитанного
     ------------------------------------------------------------------------ */

  var autoReadDone = false;

  function onScroll() {
    var ratio = getScrollRatio();
    var bar = document.getElementById("reading-progress");
    if (bar) bar.style.width = (ratio * 100).toFixed(2) + "%";

    if (READING_IDS.indexOf(currentId) >= 0) {
      if (ratio > 0.85 && !autoReadDone && !isRead(currentId)) {
        autoReadDone = true;
        markRead(currentId, true);
      }
      saveLastVisited();
    }
  }

  /* ------------------------------------------------------------------------
     Клавиатурная навигация
     ------------------------------------------------------------------------ */

  function onKeydown(e) {
    var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
    var isTyping = tag === "input" || tag === "textarea" || tag === "select";

    if (e.key === "Escape") {
      closeAllLayers();
      return;
    }
    if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === "/" || e.key === "s" && e.shiftKey) {
      e.preventDefault();
      openLayer("search-modal");
      setTimeout(function () {
        var inp = document.getElementById("search-input");
        if (inp) { inp.focus(); runSearch(inp.value); }
      }, 50);
    } else if (e.key === "b" || e.key === "B" || e.key === "и" || e.key === "И") {
      if (READING_IDS.indexOf(currentId) >= 0) {
        toggleBookmark(currentId);
      }
    } else if (e.key === "t" || e.key === "T" || e.key === "е" || e.key === "Е") {
      cycleTheme();
    } else if (e.key === "ArrowLeft") {
      var prev = document.querySelector("[data-nav-prev]");
      if (prev && prev.href) window.location.href = prev.href;
    } else if (e.key === "ArrowRight") {
      var next = document.querySelector("[data-nav-next]");
      if (next && next.href) window.location.href = next.href;
    }
  }

  /* ------------------------------------------------------------------------
     Запуск
     ------------------------------------------------------------------------ */

  applyPrefs(prefs);
  buildChrome();
  syncSettingControls();
  syncBookmarkUI();
  syncReadUI();
  renderOverallProgress();
  renderResumeBar();
  renderTocBadges();
  initPauseFilters();
  renderBookmarksPage();
  saveLastVisited();

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("keydown", onKeydown);
  onScroll();
})();
