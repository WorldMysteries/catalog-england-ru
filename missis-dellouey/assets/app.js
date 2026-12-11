/* ==========================================================================
   Миссис Дэллоуэй — навигация, прогресс, закладки и настройки чтения
   Чистый JavaScript, без внешних зависимостей
   ========================================================================== */
(function () {
  "use strict";

  const chapters = [
    { n: 1, href: "chapter-01.html", title: "Цветы для вечера", kicker: "Утро · Вестминстер", glyph: "❀", minutes: 5,
      blurb: "Кларисса выходит за цветами, а Лондон начинает свой день: автомобиль, самолёт и двое, идущие по самому краю." },
    { n: 2, href: "chapter-02.html", title: "Дом и зелёное платье", kicker: "Бортон · память", glyph: "⌂", minutes: 5,
      blurb: "Запах лилий, лопнувший шов на шёлке и голос юности: Салли, Питер и выбор, который сделал Клариссу Клариссой." },
    { n: 3, href: "chapter-03.html", title: "Питер Уолш", kicker: "Пять лет разлуки", glyph: "✉", minutes: 5,
      blurb: "Старый друг влетает в гостиную с ножом в кулаке — и с вопросом, на который у неё нет ответа." },
    { n: 4, href: "chapter-04.html", title: "Пропорция", kicker: "Харли-стрит · полдень", glyph: "◷", minutes: 5,
      blurb: "Сэр Уильям Брэдшоу ставит диагноз, в котором нет места человеку. Септимус слышит голоса мёртвых." },
    { n: 5, href: "chapter-05.html", title: "Розы Ричарда", kicker: "Обед у леди Брутн", glyph: "❦", minutes: 4,
      blurb: "Ричард покупает розы, но не решается сказать главное. Кларисса слышит его и без слов." },
    { n: 6, href: "chapter-06.html", title: "Мисс Килман", kicker: "После полудня", glyph: "◻", minutes: 5,
      blurb: "Элизабет пьёт чай с учительницей, а Кларисса боится потерять дочь. Битва за любовь идёт без слов." },
    { n: 7, href: "chapter-07.html", title: "Соломенная шляпка", kicker: "Комната Реции", glyph: "◇", minutes: 5,
      blurb: "Крошечное чудо в обычном дне: шляпка, смех и несколько минут тишины перед ударом в дверь." },
    { n: 8, href: "chapter-08.html", title: "Окно", kicker: "Между днём и вечером", glyph: "☾", minutes: 5,
      blurb: "Доктор Холмс поднимается по лестнице. Септимус выбирает окно — и жизнь, которую нельзя отдать." },
    { n: 9, href: "chapter-09.html", title: "Перед приёмом", kicker: "Смеркается", glyph: "✦", minutes: 4,
      blurb: "Свечи, скатерти, премьер-министр и очень много тишины под люстрой. Кларисса собирает вечер, как себя." },
    { n: 10, href: "chapter-10.html", title: "Премьер-министр", kicker: "Вечер · гостиная", glyph: "♕", minutes: 5,
      blurb: "Салли, Питер, Хью и первые лица империи. Праздник идёт, а прошлое стоит в дверях." },
    { n: 11, href: "chapter-11.html", title: "Маленькая комната", kicker: "Тихая дверь", glyph: "◌", minutes: 5,
      blurb: "Известие о самоубийстве на чужом языке. В комнате гаснет свет — и в нём становится видно главное." },
    { n: 12, href: "chapter-12.html", title: "For there she was", kicker: "Последний жест", glyph: "∞", minutes: 5,
      blurb: "Она возвращается на свет, и Питер наконец видит её. Вот и всё. И это всё." }
  ];

  const STORE = {
    theme: "md-theme",
    size: "md-size",
    width: "md-width",
    font: "md-font",
    read: "md-read",
    bookmarks: "md-bookmarks",
    last: "md-last"
  };

  const ICON = {
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h12"/></svg>',
    settings: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.3"/><circle cx="15" cy="17" r="2.3"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19L19 5M9 5h10v10"/></svg>',
    right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4.3L6 21V4.5z"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.3l3.4 2"/></svg>',
    place: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15 12 21 12 21z"/><circle cx="12" cy="10" r="2.2"/></svg>',
    book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4.5h5.5A3 3 0 0 1 12 7v13a2.7 2.7 0 0 0-2.7-2.7H4zM20 4.5h-5.5A3 3 0 0 0 12 7v13a2.7 2.7 0 0 1 2.7-2.7H20z"/></svg>',
    spark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z"/></svg>',
    eye: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/></svg>'
  };

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function safeGet(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch (e) { return fallback; }
  }
  function safeSet(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* приватный режим */ }
  }
  function readJSON(key, fallback) {
    try {
      const parsed = JSON.parse(safeGet(key, "null"));
      return parsed === null ? fallback : parsed;
    } catch (e) { return fallback; }
  }
  function saveJSON(key, value) { safeSet(key, JSON.stringify(value)); }
  function currentPage() { return document.documentElement.dataset.page || "landing"; }
  function currentChapterNumber() { return parseInt(document.documentElement.dataset.chapter || "0", 10); }
  function pad(n) { return String(n).padStart(2, "0"); }
  function normalizePath(href) { return (href || "").split("?")[0].split("/").pop(); }
  function currentFile() { return normalizePath(window.location.pathname) || "index.html"; }
  function chapterByHref() {
    const file = currentFile();
    return chapters.find(function (c) { return c.href === file; }) || null;
  }
  function readList() { return readJSON(STORE.read, []); }
  function isRead(n) { return readList().indexOf(n) > -1; }

  function themeOptionsForDrawer() {
    const theme = document.documentElement.dataset.theme || "paper";
    return [
      { key: "paper", name: "Бумага", swatch: "swatch-paper" },
      { key: "sepia", name: "Сепия", swatch: "swatch-sepia" },
      { key: "night", name: "Ночь", swatch: "swatch-night" }
    ].map(function (o) {
      return '<button class="theme-option" type="button" data-set-theme="' + o.key + '" aria-pressed="' + (theme === o.key) + '">' +
        '<span class="theme-swatch ' + o.swatch + '"></span><span class="theme-name">' + o.name + '</span></button>';
    }).join("");
  }

  function drawerContentsMarkup() {
    const items = chapters.map(function (c) {
      return '<li><a href="' + c.href + '" class="' + (isRead(c.n) ? "is-read" : "") + '">' +
        '<span class="drawer-toc-num">' + pad(c.n) + '</span><span><strong>' + c.title + '</strong><small>' + c.kicker + ' · ' + c.minutes + ' мин</small></span></a></li>';
    }).join("");
    return '<div class="drawer-head"><h2 id="contentsTitle">Содержание</h2>' +
      '<button class="drawer-close" type="button" data-close-drawer aria-label="Закрыть содержание">' + ICON.close + '</button></div>' +
      '<div class="drawer-body"><ul class="drawer-toc">' + items + '</ul>' +
      '<div class="drawer-extra">' +
      '<button class="rail-mini-link" type="button" data-open="settings" style="width:100%;background:transparent;border:0;border-bottom:1px solid var(--line);padding:11px 0;text-align:left">' + ICON.settings + ' Настройки чтения</button>' +
      '<a href="hronika.html">Маршрут одного дня ' + ICON.arrow + '</a>' +
      '<a href="personazhi.html">Герои и места ' + ICON.arrow + '</a>' +
      '<a href="o-knige.html">О романе ' + ICON.arrow + '</a>' +
      '<a href="posleslovie.html">Послесловие ' + ICON.arrow + '</a>' +
      '</div></div>';
  }

  function drawerSettingsMarkup() {
    const size = document.documentElement.dataset.size || "m";
    const width = document.documentElement.dataset.width || "normal";
    const font = document.documentElement.dataset.font || "serif";
    const sizeNames = { s: "Мелкий", m: "Обычный", l: "Крупный", xl: "Очень крупный" };
    return '<div class="drawer-head"><h2 id="settingsTitle">Настройки чтения</h2>' +
      '<button class="drawer-close" type="button" data-close-drawer aria-label="Закрыть настройки">' + ICON.close + '</button></div>' +
      '<div class="drawer-body">' +
      '<div class="setting-group"><p class="setting-title">Оформление</p><div class="theme-options">' + themeOptionsForDrawer() + '</div>' +
      '<p class="setting-hint">Тема сохранится в вашем браузере и будет ждать вас на каждой странице.</p></div>' +
      '<div class="setting-group"><p class="setting-title">Размер текста</p>' +
      '<div class="size-control"><button class="size-btn" type="button" data-size-step="-1" aria-label="Уменьшить текст">А−</button>' +
      '<span class="size-value" id="sizeValue">' + sizeNames[size] + '</span>' +
      '<button class="size-btn" type="button" data-size-step="1" aria-label="Увеличить текст">А+</button></div></div>' +
      '<div class="setting-group"><p class="setting-title">Ширина колонки</p>' +
      '<div class="segmented" data-setting="width">' +
      '<button type="button" data-set-width="narrow" aria-pressed="' + (width === "narrow") + '">Узко</button>' +
      '<button type="button" data-set-width="normal" aria-pressed="' + (width === "normal") + '">Средне</button>' +
      '<button type="button" data-set-width="wide" aria-pressed="' + (width === "wide") + '">Широко</button></div></div>' +
      '<div class="setting-group"><p class="setting-title">Гарнитура</p>' +
      '<div class="segmented" style="grid-template-columns:1fr 1fr">' +
      '<button type="button" data-set-font="serif" aria-pressed="' + (font === "serif") + '">С засечками</button>' +
      '<button type="button" data-set-font="sans" aria-pressed="' + (font === "sans") + '">Без засечек</button></div></div>' +
      '<div class="setting-group"><p class="setting-title">Мои закладки</p><ul class="bookmark-list" id="bookmarkList"></ul>' +
      '<p class="setting-hint" id="bookmarkHint"></p></div>' +
      '<button class="btn btn-ghost drawer-reset" type="button" data-reset-settings>Сбросить оформление</button>' +
      '</div>';
  }

  function initChrome() {
    const header = $("#siteHeader");
    const page = currentPage();
    const file = currentFile();
    const chapter = chapterByHref();
    const navCurrent = {
      "index.html": "home", "hronika.html": "route", "personazhi.html": "people",
      "o-knige.html": "about", "posleslovie.html": "after"
    }[file] || "";
    if (header) {
      header.innerHTML =
        '<div class="header-inner">' +
        '<a class="brand" href="index.html" aria-label="Миссис Дэллоуэй — на главную">' +
        '<span class="brand-mark">VW</span><span class="brand-text"><span class="brand-author">Вирджиния Вулф</span><span class="brand-title">Миссис Дэллоуэй</span></span></a>' +
        '<nav class="main-nav" aria-label="Основная навигация">' +
        '<a class="nav-link" href="index.html" ' + (navCurrent === "home" ? 'aria-current="page"' : "") + '>Обложка</a>' +
        '<a class="nav-link" href="index.html#contents">Оглавление</a>' +
        '<a class="nav-link" href="hronika.html" ' + (navCurrent === "route" ? 'aria-current="page"' : "") + '>Маршрут дня</a>' +
        '<a class="nav-link" href="personazhi.html" ' + (navCurrent === "people" ? 'aria-current="page"' : "") + '>Герои</a>' +
        '<a class="nav-link" href="o-knige.html" ' + (navCurrent === "about" ? 'aria-current="page"' : "") + '>О романе</a>' +
        '</nav>' +
        '<div class="header-actions">' +
        (chapter ? '<span class="header-episode">Эпизод <b>' + pad(chapter.n) + '</b> / ' + pad(chapters.length) + '</span>' : '') +
        '<button class="icon-btn" type="button" data-open="settings" aria-label="Настройки чтения" title="Настройки чтения">' + ICON.settings + '</button>' +
        '<button class="icon-btn menu-toggle" type="button" data-open="contents" aria-label="Открыть содержание" title="Содержание">' + ICON.menu + '</button>' +
        '</div></div>';
    }

    const footer = $("#siteFooter");
    if (footer) {
      footer.innerHTML =
        '<div class="shell">' +
        '<div class="footer-top"><div class="footer-brand"><span class="brand-mark">VW</span><div>' +
        '<p class="footer-brand-title">Миссис Дэллоуэй</p>' +
        '<p>Роман Вирджинии Вулф, 1925. Издание для медленного чтения: двенадцать эпизодов одного лондонского дня.</p>' +
        '</div></div><div class="footer-nav">' +
        '<div class="footer-col"><h4>Чтение</h4><a href="chapter-01.html">Начать с начала</a><a href="index.html#contents">Все эпизоды</a><a href="posleslovie.html">Послесловие</a></div>' +
        '<div class="footer-col"><h4>Путеводитель</h4><a href="personazhi.html">Герои и места</a><a href="hronika.html">Маршрут дня</a><a href="o-knige.html">О романе</a></div>' +
        '<div class="footer-col"><h4>Внутри</h4><a href="#" data-open="settings">Настройки чтения</a><a href="#" data-open="contents">Содержание</a><a href="posleslovie.html#sources">Об издании</a></div>' +
        '</div></div><div class="footer-bottom"><p>Вирджиния Вулф. «Миссис Дэллоуэй», 1925. Оригинальный роман находится в общественном достоянии. Это издание-путеводитель: редакционный пересказ, сцены и разборы, а не текст романа и не текст русского перевода.</p>' +
        '<p class="footer-note">«Один день. Одна женщина. Целый город.»</p></div></div>';
    }

    if (!$("#readingProgressGlobal")) {
      const bar = document.createElement("div");
      bar.className = "reading-progress-global";
      bar.id = "readingProgressGlobal";
      bar.setAttribute("aria-hidden", "true");
      bar.innerHTML = "<span></span>";
      document.body.appendChild(bar);
    }
    if (page === "reading" && !$(".reading-progress")) {
      const bar = document.createElement("div");
      bar.className = "reading-progress";
      bar.id = "readingProgress";
      bar.setAttribute("aria-hidden", "true");
      bar.innerHTML = "<span></span>";
      document.body.appendChild(bar);
    }

    if (!$("#overlay")) {
      const overlay = document.createElement("div");
      overlay.className = "overlay";
      overlay.id = "overlay";
      overlay.setAttribute("data-close-drawer", "");
      document.body.appendChild(overlay);
    }
    if (!$("#settingsDrawer")) {
      const drawer = document.createElement("aside");
      drawer.className = "drawer settings-drawer";
      drawer.id = "settingsDrawer";
      drawer.setAttribute("role", "dialog");
      drawer.setAttribute("aria-modal", "true");
      drawer.setAttribute("aria-labelledby", "settingsTitle");
      drawer.innerHTML = drawerSettingsMarkup();
      document.body.appendChild(drawer);
    }
    if (!$("#contentsDrawer")) {
      const drawer = document.createElement("aside");
      drawer.className = "drawer drawer-left contents-drawer";
      drawer.id = "contentsDrawer";
      drawer.setAttribute("role", "dialog");
      drawer.setAttribute("aria-modal", "true");
      drawer.setAttribute("aria-labelledby", "contentsTitle");
      drawer.innerHTML = drawerContentsMarkup();
      document.body.appendChild(drawer);
    }
    if (!$("#toast")) {
      const toast = document.createElement("div");
      toast.className = "toast";
      toast.id = "toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }

    renderBookmarkList();
    bindChromeEvents();
    updateSettingButtons();
  }

  function bindChromeEvents() {
    document.addEventListener("click", function (event) {
      const open = event.target.closest("[data-open]");
      if (open) {
        event.preventDefault();
        openDrawer(open.getAttribute("data-open"));
        return;
      }
      if (event.target.closest("[data-close-drawer]") || event.target.id === "overlay") {
        closeDrawers();
        return;
      }
      const themeBtn = event.target.closest("[data-set-theme]");
      if (themeBtn) {
        setTheme(themeBtn.getAttribute("data-set-theme"));
        return;
      }
      const sizeBtn = event.target.closest("[data-size-step]");
      if (sizeBtn) {
        changeSize(parseInt(sizeBtn.getAttribute("data-size-step"), 10));
        return;
      }
      const widthBtn = event.target.closest("[data-set-width]");
      if (widthBtn) {
        document.documentElement.dataset.width = widthBtn.getAttribute("data-set-width");
        safeSet(STORE.width, widthBtn.getAttribute("data-set-width"));
        updateSettingButtons();
        return;
      }
      const fontBtn = event.target.closest("[data-set-font]");
      if (fontBtn) {
        document.documentElement.dataset.font = fontBtn.getAttribute("data-set-font");
        safeSet(STORE.font, fontBtn.getAttribute("data-set-font"));
        updateSettingButtons();
        return;
      }
      if (event.target.closest("[data-reset-settings]")) {
        document.documentElement.dataset.theme = "paper";
        document.documentElement.dataset.size = "m";
        document.documentElement.dataset.width = "normal";
        document.documentElement.dataset.font = "serif";
        safeSet(STORE.theme, "paper");
        safeSet(STORE.size, "m");
        safeSet(STORE.width, "normal");
        safeSet(STORE.font, "serif");
        refreshSettingsDrawer();
        updateSettingButtons();
        showToast("Оформление возвращено к исходному");
        return;
      }
      const remove = event.target.closest("[data-remove-bookmark]");
      if (remove) {
        event.preventDefault();
        removeBookmark(remove.getAttribute("data-remove-bookmark"));
        return;
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeDrawers();
    });

    let lastY = window.scrollY;
    window.addEventListener("scroll", function () {
      const y = window.scrollY;
      if (Math.abs(y - lastY) > 8) {
        const header = $("#siteHeader");
        if (header) header.classList.toggle("is-scrolled", y > 18);
        lastY = y;
      }
    }, { passive: true });
    const header = $("#siteHeader");
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 18);
  }

  function openDrawer(name) {
    const drawer = name === "contents" ? $("#contentsDrawer") : $("#settingsDrawer");
    if (!drawer) return;
    if (name === "settings") refreshSettingsDrawer();
    if (name === "contents") {
      drawer.innerHTML = drawerContentsMarkup();
    }
    closeDrawers(true);
    document.getElementById("overlay").classList.add("is-open");
    drawer.classList.add("is-open");
    drawer.removeAttribute("aria-hidden");
    document.body.style.overflow = "hidden";
    const focusable = drawer.querySelector("button, a, [tabindex]");
    if (focusable) setTimeout(function () { focusable.focus(); }, 60);
    document.documentElement.dataset.drawer = name;
  }

  function closeDrawers(keepOverlay) {
    $$(".drawer").forEach(function (d) { d.classList.remove("is-open"); d.setAttribute("aria-hidden", "true"); });
    if (!keepOverlay) {
      const overlay = $("#overlay");
      if (overlay) overlay.classList.remove("is-open");
      document.body.style.overflow = "";
      delete document.documentElement.dataset.drawer;
    }
  }

  function refreshSettingsDrawer() {
    const drawer = $("#settingsDrawer");
    if (!drawer) return;
    drawer.innerHTML = drawerSettingsMarkup();
    renderBookmarkList();
    updateSettingButtons();
  }

  function updateSettingButtons() {
    const sizeNames = { s: "Мелкий", m: "Обычный", l: "Крупный", xl: "Очень крупный" };
    const value = $("#sizeValue");
    if (value) value.textContent = sizeNames[document.documentElement.dataset.size || "m"];
    $$("[data-set-theme]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-set-theme") === (document.documentElement.dataset.theme || "paper")));
    });
    $$("[data-set-width]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-set-width") === (document.documentElement.dataset.width || "normal")));
    });
    $$("[data-set-font]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-set-font") === (document.documentElement.dataset.font || "serif")));
    });
  }

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    safeSet(STORE.theme, theme);
    updateSettingButtons();
    showToast(theme === "night" ? "Ночное чтение" : theme === "sepia" ? "Тёплая сепия" : "Бумажная тема");
  }

  function changeSize(direction) {
    const sizes = ["s", "m", "l", "xl"];
    const current = document.documentElement.dataset.size || "m";
    let i = sizes.indexOf(current);
    if (i < 0) i = 1;
    i = Math.max(0, Math.min(sizes.length - 1, i + direction));
    document.documentElement.dataset.size = sizes[i];
    safeSet(STORE.size, sizes[i]);
    updateSettingButtons();
  }

  function showToast(message) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(function () { toast.classList.remove("is-visible"); }, 2400);
  }

  function getScrollRatio() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max <= 0) return 0;
    return Math.min(1, Math.max(0, window.scrollY / max));
  }

  function getBookmarks() { return readJSON(STORE.bookmarks, []); }
  function saveBookmarks(list) { saveJSON(STORE.bookmarks, list); renderBookmarkList(); syncBookmarkButtons(); }

  function saveBookmark(n, title, href) {
    const list = getBookmarks();
    const ratio = Math.min(0.99, getScrollRatio());
    const existing = list.findIndex(function (b) { return normalizePath(b.href) === normalizePath(href); });
    const item = { n: n, title: title, href: href, ratio: Number(ratio.toFixed(4)), date: Date.now() };
    if (existing > -1) list[existing] = item; else list.unshift(item);
    saveBookmarks(list);
    showToast("Место сохранено — вернётесь сюда позже");
  }

  function removeBookmark(href) {
    const list = getBookmarks().filter(function (b) { return normalizePath(b.href) !== normalizePath(href); });
    saveBookmarks(list);
    showToast("Закладка снята");
  }

  function toggleBookmark(n, title, href) {
    const list = getBookmarks();
    const existing = list.find(function (b) { return normalizePath(b.href) === normalizePath(href); });
    if (existing) removeBookmark(href);
    else saveBookmark(n, title, href);
  }

  function renderBookmarkList() {
    const host = $("#bookmarkList");
    if (!host) return;
    const list = getBookmarks();
    const hint = $("#bookmarkHint");
    if (!list.length) {
      host.innerHTML = '<li><p class="empty-state">Пока пусто. Нажмите «Сохранить место» в конце эпизода или у правого края — и страница запомнит, где вы остановились.</p></li>';
      if (hint) hint.textContent = "";
      return;
    }
    host.innerHTML = list.map(function (b) {
      return '<li><div class="bookmark-item">' +
        '<a href="' + b.href + "?p=" + b.ratio + '"><span class="bookmark-title">' + b.title + '</span><span class="bookmark-meta">Эпизод ' + pad(b.n) + ' · ' + Math.round(b.ratio * 100) + '% страницы</span></a>' +
        '<button class="bookmark-remove" type="button" data-remove-bookmark="' + b.href + '" aria-label="Удалить закладку" title="Удалить">×</button></div></li>';
    }).join("");
    if (hint) hint.textContent = "Закладки хранятся в этом браузере.";
  }

  function syncBookmarkButtons() {
    const list = getBookmarks();
    const file = currentFile();
    const saved = list.some(function (b) { return normalizePath(b.href) === file; });
    $$("[data-bookmark]").forEach(function (btn) {
      btn.classList.toggle("is-saved", saved);
      const label = btn.querySelector("[data-bookmark-label]");
      if (label) label.textContent = saved ? "Место сохранено" : "Сохранить место";
      btn.setAttribute("aria-pressed", String(saved));
      if (btn.classList.contains("rail-bookmark")) {
        btn.innerHTML = ICON.bookmark + (saved ? " Место сохранено" : " Сохранить место");
      }
    });
  }

  function markChapterRead(n) {
    if (!n) return;
    const list = readList();
    if (list.indexOf(n) < 0) {
      list.push(n);
      saveJSON(STORE.read, list);
    }
  }

  function saveLastRead() {
    const chapter = chapterByHref();
    if (!chapter) return;
    if (getScrollRatio() < 0.03) return;
    saveJSON(STORE.last, { n: chapter.n, href: chapter.href, title: chapter.title, ratio: Number(getScrollRatio().toFixed(4)) });
  }

  function initReading() {
    const chapter = chapterByHref();
    if (!chapter) return;
    syncBookmarkButtons();

    $$("[data-bookmark]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        toggleBookmark(chapter.n, chapter.title, chapter.href);
      });
    });

    renderPager(chapter);
    renderRail(chapter);

    let ticking = false;
    let saveTimer = null;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        updateReadingProgress();
        ticking = false;
      });
      clearTimeout(saveTimer);
      saveTimer = setTimeout(saveLastRead, 700);
    }, { passive: true });
    updateReadingProgress();

    document.addEventListener("keydown", function (event) {
      if (document.documentElement.dataset.drawer) return;
      if (event.target.matches("input, textarea, select")) return;
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.key === "ArrowRight" && chapter.n < chapters.length) {
        window.location.href = chapters[chapter.n].href;
      } else if (event.key === "ArrowLeft" && chapter.n > 1) {
        window.location.href = chapters[chapter.n - 2].href;
      }
    });

    const param = new URLSearchParams(window.location.search).get("p");
    if (param !== null && !isNaN(parseFloat(param))) {
      const ratio = Math.min(0.995, Math.max(0, parseFloat(param)));
      setTimeout(function () {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        window.scrollTo({ top: max * ratio, behavior: "auto" });
        showToast("Возвращаемся к сохранённому месту");
      }, 180);
    }
  }

  function updateReadingProgress() {
    const ratio = getScrollRatio();
    const globalBar = $("#readingProgressGlobal span");
    if (globalBar) globalBar.style.width = (ratio * 100).toFixed(2) + "%";
    const chapterBar = $("#readingProgress span");
    if (chapterBar) chapterBar.style.width = (ratio * 100).toFixed(2) + "%";
    const railBar = $(".rail-track span");
    if (railBar) railBar.style.width = (ratio * 100).toFixed(2) + "%";
    const railPercent = $("#railPercent");
    if (railPercent) railPercent.textContent = Math.round(ratio * 100) + "%";
    const chapter = chapterByHref();
    if (ratio > 0.8 && chapter) {
      markChapterRead(chapter.n);
      document.body.dataset.read = "true";
    }
  }

  function renderPager(chapter) {
    const host = $("#chapterPager");
    if (!host) return;
    const prev = chapter.n > 1 ? chapters[chapter.n - 2] : null;
    const next = chapter.n < chapters.length ? chapters[chapter.n] : null;
    host.innerHTML =
      (prev ? '<a class="pager-link prev" href="' + prev.href + '"><span class="pager-label">← Предыдущий эпизод</span><span class="pager-title">' + prev.title + '</span></a>' : '<span class="pager-link prev is-empty"></span>') +
      (next ? '<a class="pager-link next" href="' + next.href + '"><span class="pager-label">Следующий эпизод →</span><span class="pager-title">' + next.title + '</span></a>' : '<a class="pager-link next" href="index.html#contents"><span class="pager-label">Возвращение</span><span class="pager-title">К оглавлению</span></a>');
  }

  function renderRail(chapter) {
    const host = $("#readerRail");
    if (!host) return;
    const headings = $$(".prose h2");
    headings.forEach(function (h, i) {
      if (!h.id) h.id = "section-" + (i + 1);
    });
    const toc = headings.map(function (h, i) {
      return '<li><a href="#' + h.id + '"><span class="toc-num">' + pad(i + 1) + '</span>' + h.textContent.trim() + '</a></li>';
    }).join("");
    const readCount = readList().filter(function (n) { return n >= 1 && n <= chapters.length; }).length;
    host.innerHTML =
      '<p class="rail-label">Прогресс чтения</p>' +
      '<div class="rail-progress"><strong id="railPercent">0%</strong><span>этого эпизода</span></div>' +
      '<div class="rail-track" aria-hidden="true"><span></span></div>' +
      (toc ? '<p class="rail-label">В этом эпизоде</p><ul class="rail-toc">' + toc + '</ul>' : '') +
      '<button class="rail-bookmark" type="button" data-bookmark aria-pressed="false">' + ICON.bookmark + ' Сохранить место</button>' +
      '<div class="rail-divider"></div>' +
      '<p class="rail-label">Эпизод ' + pad(chapter.n) + ' из ' + pad(chapters.length) + '</p>' +
      '<p class="rail-quote">Прочитано ' + readCount + ' из ' + chapters.length + '.</p>' +
      '<div class="rail-divider"></div>' +
      '<a class="rail-mini-link" href="personazhi.html">Герои и места ' + ICON.arrow + '</a>' +
      '<a class="rail-mini-link" href="hronika.html">Маршрут дня ' + ICON.arrow + '</a>' +
      '<button class="rail-mini-link" type="button" data-open="settings" style="background:transparent;border:0;padding-left:0;padding-right:0;width:100%;text-align:left">Оформление ' + ICON.settings + '</button>' +
      '<div class="rail-divider"></div>' +
      '<p class="rail-label">Дальше</p>' +
      '<a class="rail-mini-link" href="' + (chapter.n < chapters.length ? chapters[chapter.n].href : "index.html#contents") + '">' + (chapter.n < chapters.length ? chapters[chapter.n].title : "К оглавлению") + ' ' + ICON.right + '</a>';
    const railBookmark = host.querySelector("[data-bookmark]");
    if (railBookmark) {
      railBookmark.addEventListener("click", function () {
        toggleBookmark(chapter.n, chapter.title, chapter.href);
      });
    }
    syncBookmarkButtons();
    initRailToc();
  }

  function initRailToc() {
    const links = $$(".rail-toc a");
    if (!links.length || !("IntersectionObserver" in window)) return;
    const map = new Map();
    links.forEach(function (link) {
      const id = link.getAttribute("href").slice(1);
      const heading = document.getElementById(id);
      if (heading) map.set(heading, link);
    });
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          links.forEach(function (l) { l.classList.remove("is-active"); });
          const link = map.get(entry.target);
          if (link) link.classList.add("is-active");
        }
      });
    }, { rootMargin: "-15% 0px -70% 0px", threshold: 0 });
    map.forEach(function (_, heading) { observer.observe(heading); });
  }

  function initIndex() {
    const grid = $("#episodeGrid");
    if (grid) {
      grid.innerHTML = chapters.map(function (c) {
        const read = isRead(c.n);
        return '<a class="episode-card ' + (read ? "is-read" : "") + '" href="' + c.href + '">' +
          '<span class="ep-number">' + pad(c.n) + '<sup>' + c.glyph + '</sup></span>' +
          '<div class="ep-body"><span class="ep-kicker">' + c.kicker + '</span><h3 class="ep-title">' + c.title + '</h3><p class="ep-blurb">' + c.blurb + '</p>' +
          '<span class="ep-meta"><span>' + c.minutes + ' мин чтения</span><i></i><span>Лондон, июнь 1923</span>' + (read ? '<span class="read-dot" title="Прочитано"></span>' : '') + '</span></div>' +
          '<span class="ep-arrow" aria-hidden="true">' + ICON.arrow + '</span></a>';
      }).join("");
    }
    const mini = $("#contentsDrawer");
    if (mini && mini.querySelector(".drawer-toc")) { /* drawer was built before read state can change */ }

    const resume = $("#resumeSlot");
    if (resume) {
      const last = readJSON(STORE.last, null);
      if (last && last.href && last.n) {
        const chapter = chapters.find(function (c) { return c.n === Number(last.n); });
        if (chapter && chapter.href !== currentFile()) {
          resume.innerHTML = '<div class="resume-bar"><p><strong>Вы остановились в эпизоде ' + pad(chapter.n) + '.</strong> «' + chapter.title + '», ' + Math.round((last.ratio || 0) * 100) + '% страницы.</p>' +
            '<div class="resume-actions"><a class="btn btn-quiet" href="' + chapter.href + "?p=" + (last.ratio || 0) + '">Продолжить ' + ICON.right + '</a>' +
            '<button class="dismiss-btn" type="button" data-dismiss-resume aria-label="Скрыть">×</button></div></div>';
          const dismiss = resume.querySelector("[data-dismiss-resume]");
          if (dismiss) dismiss.addEventListener("click", function () { resume.innerHTML = ""; });
        }
      }
    }
  }

  function initCharacters() {
    const filterWrap = $("[data-character-filters]");
    if (!filterWrap) return;
    const cards = $$("[data-character-group]");
    const buttons = $$("[data-filter]");
    const search = $("#characterSearch");
    const empty = $("#characterEmpty");
    let activeGroup = "all";

    function apply() {
      const query = search ? search.value.trim().toLowerCase() : "";
      let visibleCount = 0;
      cards.forEach(function (card) {
        const matchesGroup = activeGroup === "all" || card.getAttribute("data-character-group") === activeGroup;
        const matchesQuery = !query || card.textContent.toLowerCase().indexOf(query) > -1;
        const visible = matchesGroup && matchesQuery;
        card.classList.toggle("is-hidden", !visible);
        if (visible) visibleCount += 1;
      });
      if (empty) empty.hidden = visibleCount > 0;
      buttons.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute("data-filter") === activeGroup));
      });
    }
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeGroup = btn.getAttribute("data-filter");
        apply();
      });
    });
    if (search) search.addEventListener("input", apply);
  }

  function initReveal() {
    const elements = $$(".reveal");
    if (!elements.length) return;
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      elements.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    elements.forEach(function (el) { observer.observe(el); });
  }

  function updateGlobalProgress() {
    const bar = $("#readingProgressGlobal span");
    if (!bar) return;
    bar.style.width = (getScrollRatio() * 100).toFixed(2) + "%";
  }

  function applyStoredPreferences() {
    const theme = safeGet(STORE.theme, "paper");
    const size = safeGet(STORE.size, "m");
    const width = safeGet(STORE.width, "normal");
    const font = safeGet(STORE.font, "serif");
    document.documentElement.dataset.theme = theme === "paper" || theme === "sepia" || theme === "night" ? theme : "paper";
    document.documentElement.dataset.size = ["s", "m", "l", "xl"].indexOf(size) > -1 ? size : "m";
    document.documentElement.dataset.width = ["narrow", "normal", "wide"].indexOf(width) > -1 ? width : "normal";
    document.documentElement.dataset.font = font === "sans" ? "sans" : "serif";
  }

  function init() {
    applyStoredPreferences();
    initChrome();
    initReading();
    initIndex();
    initCharacters();
    initReveal();
    updateGlobalProgress();
    window.addEventListener("scroll", updateGlobalProgress, { passive: true });
    window.addEventListener("resize", updateReadingProgress, { passive: true });
    document.querySelectorAll("a[href='#']").forEach(function (link) {
      if (!link.dataset.open) link.addEventListener("click", function (event) { event.preventDefault(); });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
