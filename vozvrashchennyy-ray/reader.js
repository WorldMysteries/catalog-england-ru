/* Возвращённый рай — чистый JavaScript для чтения. Без библиотек. */
(function () {
  "use strict";
  var PREFIX = "vozvrashchenny-ray:";
  var THEME_KEY = PREFIX + "theme";
  var FONT_KEY = PREFIX + "font";
  var READ_KEY = PREFIX + "read";
  var BOOKMARK_KEY = PREFIX + "bookmark";
  var root = document.documentElement;

  function lsGet(key, fallback) {
    try { var v = localStorage.getItem(key); return v === null ? fallback : v; } catch (e) { return fallback; }
  }
  function lsSet(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
  function lsJson(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
  }
  function lsJsonSet(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} }

  /* --- Тема: Пергамент / Бумага / Ночь --- */
  var themes = ["parchment", "paper", "night"];
  var themeLabels = { parchment: "Пергамент", paper: "Бумага", night: "Ночь" };
  function applyTheme(name) {
    if (themes.indexOf(name) === -1) name = "parchment";
    root.setAttribute("data-theme", name);
    lsSet(THEME_KEY, name);
    var btn = document.querySelector("[data-theme-toggle]");
    if (btn) {
      var idx = themes.indexOf(name);
      var next = themes[(idx + 1) % themes.length];
      btn.setAttribute("aria-pressed", name !== "parchment" ? "true" : "false");
      btn.title = "Тема: " + themeLabels[name] + ". Нажмите — " + themeLabels[next];
      var label = btn.querySelector("[data-theme-label]");
      if (label) label.textContent = themeLabels[name];
    }
    document.querySelectorAll("[data-theme-set]").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-theme-set") === name ? "true" : "false");
    });
  }
  applyTheme(lsGet(THEME_KEY, "parchment"));
  var themeToggle = document.querySelector("[data-theme-toggle]");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var cur = root.getAttribute("data-theme") || "parchment";
      applyTheme(themes[(themes.indexOf(cur) + 1) % themes.length]);
    });
  }
  document.querySelectorAll("[data-theme-set]").forEach(function (b) {
    b.addEventListener("click", function () { applyTheme(b.getAttribute("data-theme-set")); });
  });

  /* --- Размер шрифта --- */
  var MIN_F = 16, MAX_F = 26;
  function applyFont(px) {
    px = Math.max(MIN_F, Math.min(MAX_F, px));
    root.style.setProperty("--fs", px + "px");
    lsSet(FONT_KEY, String(px));
    var val = document.querySelector("[data-font-val]");
    if (val) val.textContent = px;
  }
  applyFont(parseInt(lsGet(FONT_KEY, "19"), 10) || 19);
  var decBtn = document.querySelector("[data-font-dec]");
  var incBtn = document.querySelector("[data-font-inc]");
  if (decBtn) decBtn.addEventListener("click", function () { applyFont((parseInt(lsGet(FONT_KEY, "19"), 10) || 19) - 1); });
  if (incBtn) incBtn.addEventListener("click", function () { applyFont((parseInt(lsGet(FONT_KEY, "19"), 10) || 19) + 1); });

  /* --- Полоса прогресса чтения страницы --- */
  var bar = document.querySelector(".top-progress");
  function onScroll() {
    if (!bar) return;
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var pct = max > 0 ? (h.scrollTop / max) * 100 : 100;
    bar.style.width = pct.toFixed(2) + "%";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* --- Мобильное оглавление --- */
  var tocBtn = document.querySelector("[data-toc-toggle]");
  var sidebar = document.querySelector(".sidebar");
  if (tocBtn && sidebar) {
    tocBtn.addEventListener("click", function () {
      var open = sidebar.classList.toggle("open");
      tocBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* --- Прочитано / закладка --- */
  var pageId = document.body.getAttribute("data-page") || "";
  var pageTitle = document.body.getAttribute("data-title") || document.title;
  var pagePath = pageId ? pageId + ".html" : "index.html";

  function readSet() {
    var arr = lsJson(READ_KEY, []);
    if (!Array.isArray(arr)) arr = [];
    return arr;
  }
  function paintReadStates() {
    var set = readSet();
    document.querySelectorAll("[data-read-badge-for]").forEach(function (el) {
      var id = el.getAttribute("data-read-badge-for");
      el.style.display = set.indexOf(id) !== -1 ? "" : "none";
    });
    document.querySelectorAll(".toc a[data-page-link]").forEach(function (a) {
      var id = a.getAttribute("data-page-link");
      var done = a.querySelector(".done");
      if (done) done.style.display = set.indexOf(id) !== -1 ? "" : "none";
    });
    var fill = document.querySelector("[data-progress-fill]");
    var books = ["book-1", "book-2", "book-3", "book-4"];
    var doneBooks = books.filter(function (b) { return set.indexOf(b) !== -1; }).length;
    if (fill) fill.style.width = (doneBooks / books.length * 100) + "%";
    var txt = document.querySelector("[data-progress-text]");
    if (txt) {
      txt.textContent = doneBooks === 0
        ? "Вы ещё не отметили ни одной книги. Отмечайте книгу в конце страницы — прогресс сохранится в этом браузере."
        : "Прочитано книг: " + doneBooks + " из 4" + (doneBooks === 4 ? " — путь от Иордана до храма пройден." : ".");
    }
    var btn = document.querySelector("[data-mark-read]");
    if (btn && pageId) {
      var isRead = set.indexOf(pageId) !== -1;
      btn.setAttribute("aria-pressed", isRead ? "true" : "false");
      var lbl = btn.querySelector("[data-mark-label]");
      if (lbl) lbl.textContent = isRead ? "Книга прочитана" : "Отметить как прочитанную";
    }
  }
  var markBtn = document.querySelector("[data-mark-read]");
  if (markBtn && pageId) {
    markBtn.addEventListener("click", function () {
      var set = readSet();
      var i = set.indexOf(pageId);
      if (i === -1) set.push(pageId); else set.splice(i, 1);
      lsJsonSet(READ_KEY, set);
      paintReadStates();
    });
  }

  var bookmarkBtn = document.querySelector("[data-bookmark]");
  function paintBookmark() {
    if (!bookmarkBtn) return;
    var bm = lsJson(BOOKMARK_KEY, null);
    var isMine = bm && bm.id === pageId && pageId !== "";
    bookmarkBtn.setAttribute("aria-pressed", isMine ? "true" : "false");
    var lbl = bookmarkBtn.querySelector("[data-bookmark-label]");
    if (lbl) lbl.textContent = isMine ? "Ваша закладка здесь" : "Закладка";
  }
  if (bookmarkBtn && pageId) {
    bookmarkBtn.addEventListener("click", function () {
      var bm = lsJson(BOOKMARK_KEY, null);
      if (bm && bm.id === pageId) { try { localStorage.removeItem(BOOKMARK_KEY); } catch (e) {} }
      else lsJsonSet(BOOKMARK_KEY, { id: pageId, path: pagePath, title: pageTitle, at: Date.now() });
      paintBookmark();
      paintContinue();
    });
  }

  /* --- Кнопка «Продолжить чтение» на оглавлении --- */
  function paintContinue() {
    var btn = document.querySelector("[data-continue]");
    if (!btn) return;
    var bm = lsJson(BOOKMARK_KEY, null);
    var set = readSet();
    var nextBook = null;
    var order = ["book-1", "book-2", "book-3", "book-4"];
    for (var i = 0; i < order.length; i++) {
      if (set.indexOf(order[i]) === -1) { nextBook = order[i]; break; }
    }
    if (bm && bm.path) {
      btn.setAttribute("href", bm.path);
      btn.querySelector("[data-continue-label]").textContent = "Продолжить: " + (bm.title || "с остановленного места");
    } else if (nextBook) {
      btn.setAttribute("href", nextBook + ".html");
      btn.querySelector("[data-continue-label]").textContent = "Начать с Книги первой";
    } else {
      btn.setAttribute("href", "book-1.html");
      btn.querySelector("[data-continue-label]").textContent = "Перечитать с начала";
    }
  }

  /* --- Клавиатура: стрелки влево / вправо --- */
  var prevLink = document.querySelector("[data-prev-link]");
  var nextLink = document.querySelector("[data-next-link]");
  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.key === "ArrowRight" && nextLink) window.location.href = nextLink.getAttribute("href");
    if (e.key === "ArrowLeft" && prevLink) window.location.href = prevLink.getAttribute("href");
  });

  /* --- Печать --- */
  var printBtn = document.querySelector("[data-print]");
  if (printBtn) printBtn.addEventListener("click", function () { window.print(); });

  /* --- Активный пункт оглавления по имени файла --- */
  var file = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
  if (file === "" || file === "index.html") file = "index.html";
  document.querySelectorAll(".toc a, .top-nav a").forEach(function (a) {
    var href = (a.getAttribute("href") || "").toLowerCase();
    if (href === file || (file === "index.html" && (href === "index.html" || href === "./index.html"))) {
      a.setAttribute("aria-current", "page");
    }
  });

  paintReadStates();
  paintBookmark();
  paintContinue();
})();
