(function () {
  "use strict";

  var KEYS = {
    theme: "orlando_theme",
    size: "orlando_font_size",
    bookmark: "orlando_bookmark",
    read: "orlando_read_pages"
  };

  var CHAPTERS = [
    { file: "index.html", title: "Оглавление", meta: "Главная" },
    { file: "glava-1.html", title: "Глава I. Юность при дворе и Великий Мороз", meta: "1588–1608" },
    { file: "glava-2.html", title: "Глава II. Уединение, Ник Грин и бегство", meta: "XVII век" },
    { file: "glava-3.html", title: "Глава III. Константинополь и превращение", meta: "ок. 1668–1700" },
    { file: "glava-4.html", title: "Глава IV. «Энчантрес» и салоны XVIII века", meta: "XVIII век" },
    { file: "glava-5.html", title: "Глава V. Сырое облако и Шелмердин", meta: "XIX век" },
    { file: "glava-6.html", title: "Глава VI. «Дуб», дикий гусь и 1928 год", meta: "1901–1928" },
    { file: "posleslovie.html", title: "Послесловие. Вита, Ноул и время", meta: "Очерк" }
  ];

  var EXTRAS = [
    { file: "geroi.html", title: "Герои, эпохи и места", meta: "Справочник" },
    { file: "o-knige.html", title: "О романе и издании", meta: "Справка" }
  ];

  function currentFile() {
    var path = window.location.pathname.split("/").pop();
    return path || "index.html";
  }

  function safeGet(key, fallback) {
    try {
      var val = localStorage.getItem(key);
      return val !== null ? val : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function safeSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      // Игнорируем ограничения приватного режима
    }
  }

  function showToast(msg) {
    var toast = document.getElementById("readerToast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "readerToast";
      toast.className = "toast";
      toast.setAttribute("role", "status");
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2200);
  }

  function applyTheme(theme) {
    if (theme === "paper") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", theme);
    }
    safeSet(KEYS.theme, theme);

    var pills = document.querySelectorAll("[data-theme-btn]");
    pills.forEach(function (btn) {
      var active = btn.getAttribute("data-theme-btn") === theme;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function applyFontSize(size) {
    var clamped = Math.max(15, Math.min(24, Number(size) || 19));
    document.documentElement.style.setProperty("--reader-size", clamped + "px");
    safeSet(KEYS.size, String(clamped));
    return clamped;
  }

  function getBookmark() {
    try {
      var raw = safeGet(KEYS.bookmark, "");
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveBookmark(data) {
    safeSet(KEYS.bookmark, JSON.stringify(data));
  }

  function markCurrentAsRead() {
    var file = currentFile();
    if (file === "index.html" || file === "geroi.html" || file === "o-knige.html") return;
    try {
      var arr = JSON.parse(safeGet(KEYS.read, "[]"));
      if (arr.indexOf(file) === -1) {
        arr.push(file);
        safeSet(KEYS.read, JSON.stringify(arr));
      }
    } catch (e) {}
  }

  function updateProgressBar() {
    var fill = document.getElementById("progressFill");
    if (!fill) return;
    var doc = document.documentElement;
    var scrollTop = window.scrollY || doc.scrollTop || 0;
    var maxScroll = doc.scrollHeight - window.innerHeight;
    var pct = maxScroll > 0 ? Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100)) : 0;
    fill.style.width = pct.toFixed(1) + "%";
  }

  function buildDrawer() {
    var backdrop = document.createElement("div");
    backdrop.className = "drawer-backdrop";
    backdrop.id = "drawerBackdrop";

    var drawer = document.createElement("aside");
    drawer.className = "drawer";
    drawer.id = "tocDrawer";
    drawer.setAttribute("aria-label", "Навигация по книге");

    var file = currentFile();
    var readList = [];
    try {
      readList = JSON.parse(safeGet(KEYS.read, "[]"));
    } catch (e) {}

    function renderItems(items) {
      return items
        .map(function (item) {
          var isCurr = item.file === file;
          var isRead = readList.indexOf(item.file) !== -1;
          var cls = "drawer-link" + (isCurr ? " is-current" : "");
          var badge = isCurr ? "читаете" : isRead ? "прочтено" : item.meta;
          return (
            '<li><a class="' +
            cls +
            '" href="' +
            item.file +
            '"><span>' +
            item.title +
            '</span><span class="drawer-meta">' +
            badge +
            "</span></a></li>"
          );
        })
        .join("");
    }

    drawer.innerHTML =
      '<div class="drawer-head">' +
      "<h2>Орландо</h2>" +
      '<button type="button" class="ctrl-btn" id="drawerClose" aria-label="Закрыть оглавление">✕</button>' +
      "</div>" +
      '<div class="drawer-body">' +
      '<div class="drawer-section-label">Главы и послесловие</div>' +
      '<ul class="drawer-list">' +
      renderItems(CHAPTERS) +
      "</ul>" +
      '<div class="drawer-section-label">Справочный аппарат</div>' +
      '<ul class="drawer-list">' +
      renderItems(EXTRAS) +
      "</ul>" +
      "</div>";

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    function closeDrawer() {
      drawer.classList.remove("is-open");
      backdrop.classList.remove("is-open");
    }

    function openDrawer() {
      drawer.classList.add("is-open");
      backdrop.classList.add("is-open");
    }

    var toggleBtn = document.getElementById("drawerToggle");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", openDrawer);
    }
    document.getElementById("drawerClose").addEventListener("click", closeDrawer);
    backdrop.addEventListener("click", closeDrawer);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeDrawer();
    });
  }

  function initBookmarkControls() {
    var btn = document.getElementById("bookmarkBtn");
    var file = currentFile();
    var existing = getBookmark();

    function syncBookmarkBtn() {
      if (!btn) return;
      var bm = getBookmark();
      var isHere = bm && bm.file === file;
      btn.classList.toggle("is-active", !!isHere);
      btn.setAttribute("aria-pressed", isHere ? "true" : "false");
      btn.textContent = isHere ? "★ В закладках" : "☆ Закладка";
    }

    if (btn) {
      syncBookmarkBtn();
      btn.addEventListener("click", function () {
        var doc = document.documentElement;
        var scrollTop = Math.round(window.scrollY || doc.scrollTop || 0);
        var maxScroll = doc.scrollHeight - window.innerHeight;
        var pct = maxScroll > 0 ? Math.round((scrollTop / maxScroll) * 100) : 0;
        var titleEl = document.querySelector(".chapter-title") || document.querySelector("h1");
        var pageTitle = titleEl ? titleEl.textContent.trim() : document.title;

        saveBookmark({
          file: file,
          title: pageTitle,
          scrollY: scrollTop,
          percent: pct
        });
        syncBookmarkBtn();
        showToast("Закладка сохранена (" + pct + "%)");
      });
    }

    // Восстановление позиции по ?resume=1
    if (window.location.search.indexOf("resume=1") !== -1 && existing && existing.file === file) {
      setTimeout(function () {
        window.scrollTo({ top: existing.scrollY || 0, behavior: "smooth" });
      }, 120);
    }

    // Баннер на главной странице
    var banner = document.getElementById("resumeBanner");
    if (banner && existing && existing.file) {
      var textEl = document.getElementById("resumeText");
      var linkEl = document.getElementById("resumeLink");
      if (textEl && linkEl) {
        textEl.innerHTML =
          "Закладка: <strong>" +
          existing.title +
          "</strong> (" +
          (existing.percent || 0) +
          "% прочитано)";
        linkEl.setAttribute("href", existing.file + "?resume=1");
        banner.classList.add("is-visible");
      }
    }
  }

  function initTocReadBadges() {
    var cards = document.querySelectorAll(".toc-card[href]");
    if (!cards.length) return;
    var readList = [];
    try {
      readList = JSON.parse(safeGet(KEYS.read, "[]"));
    } catch (e) {}
    cards.forEach(function (card) {
      var href = card.getAttribute("href");
      if (readList.indexOf(href) !== -1) {
        card.classList.add("is-read");
        var era = card.querySelector(".toc-card-era");
        if (era && era.textContent.indexOf("✓") === -1) {
          era.textContent = "✓ " + era.textContent;
        }
      }
    });
  }

  function initKeyboardNav() {
    document.addEventListener("keydown", function (e) {
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowLeft") {
        var prev = document.querySelector(".nav-card--prev");
        if (prev) window.location.href = prev.getAttribute("href");
      } else if (e.key === "ArrowRight") {
        var next = document.querySelector(".nav-card--next");
        if (next) window.location.href = next.getAttribute("href");
      }
    });
  }

  function initGlossaryFilters() {
    var btns = document.querySelectorAll(".filter-btn[data-filter]");
    var cards = document.querySelectorAll(".glossary-card[data-category]");
    if (!btns.length || !cards.length) return;

    btns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var filter = btn.getAttribute("data-filter");
        btns.forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        cards.forEach(function (card) {
          var cats = (card.getAttribute("data-category") || "").split(/\s+/);
          card.hidden = filter !== "all" && cats.indexOf(filter) === -1;
        });
      });
    });
  }

  function init() {
    var savedTheme = safeGet(KEYS.theme, "paper");
    applyTheme(savedTheme);

    var currentSize = applyFontSize(safeGet(KEYS.size, "19"));

    document.querySelectorAll("[data-theme-btn]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyTheme(btn.getAttribute("data-theme-btn"));
      });
    });

    var decBtn = document.getElementById("fontDec");
    var incBtn = document.getElementById("fontInc");
    if (decBtn) {
      decBtn.addEventListener("click", function () {
        currentSize = applyFontSize(currentSize - 1);
        showToast("Шрифт: " + currentSize + " px");
      });
    }
    if (incBtn) {
      incBtn.addEventListener("click", function () {
        currentSize = applyFontSize(currentSize + 1);
        showToast("Шрифт: " + currentSize + " px");
      });
    }

    markCurrentAsRead();
    buildDrawer();
    initBookmarkControls();
    initTocReadBadges();
    initKeyboardNav();
    initGlossaryFilters();
    updateProgressBar();
    window.addEventListener("scroll", updateProgressBar, { passive: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
