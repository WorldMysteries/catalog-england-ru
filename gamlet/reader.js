(function () {
  "use strict";

  var STORAGE_THEME = "hamlet_theme_v1";
  var STORAGE_FONT = "hamlet_font_v1";
  var STORAGE_READ = "hamlet_read_v1";
  var STORAGE_BOOKMARKS = "hamlet_bookmarks_v1";
  var STORAGE_LAST = "hamlet_last_v1";

  var MIN_FONT = 15;
  var MAX_FONT = 24;
  var DEFAULT_FONT = 18.5;

  var BOOK_ACTS = [
    {
      act: "Акт I",
      items: [
        { file: "act1-1.html", label: "Сцена 1. Крепостная стена Эльсинора" },
        { file: "act1-2.html", label: "Сцена 2. Тронный зал: свадьба и траур" },
        { file: "act1-3.html", label: "Сцена 3. Дом Полония: прощание Лаэрта" },
        { file: "act1-4.html", label: "Сцена 4. Ночной вал: ожидание духа" },
        { file: "act1-5.html", label: "Сцена 5. Откровение Призрака" }
      ]
    },
    {
      act: "Акт II",
      items: [
        { file: "act2-1.html", label: "Сцена 1. Рейнальдо и визит к Офелии" },
        { file: "act2-2.html", label: "Сцена 2. Друзья детства и актёры" }
      ]
    },
    {
      act: "Акт III",
      items: [
        { file: "act3-1.html", label: "Сцена 1. «Быть или не быть»" },
        { file: "act3-2.html", label: "Сцена 2. «Мышеловка» при дворе" },
        { file: "act3-3.html", label: "Сцена 3. Молитва Клавдия" },
        { file: "act3-4.html", label: "Сцена 4. Покои королевы" }
      ]
    },
    {
      act: "Акт IV",
      items: [
        { file: "act4-1.html", label: "Сцена 1. Ночное бегство" },
        { file: "act4-2.html", label: "Сцена 2. «Губка короля»" },
        { file: "act4-3.html", label: "Сцена 3. Ссылка в Англию" },
        { file: "act4-4.html", label: "Сцена 4. Войско Фортинбраса" },
        { file: "act4-5.html", label: "Сцена 5. Безумие Офелии и мятеж" },
        { file: "act4-6.html", label: "Сцена 6. Письмо от пиратов" },
        { file: "act4-7.html", label: "Сцена 7. Заговор и гибель Офелии" }
      ]
    },
    {
      act: "Акт V и Послесловие",
      items: [
        { file: "act5-1.html", label: "Сцена 1. Кладбище: череп Йорика" },
        { file: "act5-2.html", label: "Сцена 2. Поединок и тишина" },
        { file: "epilogo.html", label: "Послесловие. Судьба трагедии" }
      ]
    },
    {
      act: "Справочные разделы",
      items: [
        { file: "index.html", label: "Оглавление" },
        { file: "personazhi.html", label: "Действующие лица и места" },
        { file: "o-knige.html", label: "О трагедии и ранних изданиях" }
      ]
    }
  ];

  function safeGetJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function safeSetJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      /* ignore storage errors */
    }
  }

  function getCurrentFile() {
    var path = window.location.pathname;
    var name = path.split("/").pop();
    return name || "index.html";
  }

  /* ---------- Темы ---------- */
  function applyTheme(theme) {
    var allowed = ["paper", "sepia", "night"];
    if (allowed.indexOf(theme) === -1) theme = "paper";
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(STORAGE_THEME, theme);
    } catch (e) {}

    var btns = document.querySelectorAll("[data-set-theme]");
    btns.forEach(function (btn) {
      var isCurrent = btn.getAttribute("data-set-theme") === theme;
      btn.classList.toggle("is-active", isCurrent);
      btn.setAttribute("aria-pressed", isCurrent ? "true" : "false");
    });
  }

  /* ---------- Размер шрифта ---------- */
  function getFontSize() {
    try {
      var v = parseFloat(localStorage.getItem(STORAGE_FONT));
      if (!isNaN(v) && v >= MIN_FONT && v <= MAX_FONT) return v;
    } catch (e) {}
    return DEFAULT_FONT;
  }

  function applyFontSize(size) {
    var clamped = Math.max(MIN_FONT, Math.min(MAX_FONT, size));
    document.documentElement.style.setProperty("--reader-size", clamped + "px");
    try {
      localStorage.setItem(STORAGE_FONT, String(clamped));
    } catch (e) {}
    var label = document.querySelector("[data-font-label]");
    if (label) {
      label.textContent = Math.round((clamped / DEFAULT_FONT) * 100) + "%";
    }
  }

  /* ---------- Прогресс и прочитанное ---------- */
  function getReadSet() {
    var arr = safeGetJSON(STORAGE_READ, []);
    return Array.isArray(arr) ? arr : [];
  }

  function markAsRead(file, forceState) {
    var list = getReadSet();
    var idx = list.indexOf(file);
    var changed = false;
    if (forceState === false) {
      if (idx !== -1) {
        list.splice(idx, 1);
        changed = true;
      }
    } else {
      if (idx === -1) {
        list.push(file);
        changed = true;
      }
    }
    if (changed) safeSetJSON(STORAGE_READ, list);
    updateReadUI(file, list.indexOf(file) !== -1);
  }

  function updateReadUI(file, isRead) {
    var toggleBtn = document.querySelector("[data-toggle-read]");
    if (toggleBtn) {
      toggleBtn.textContent = isRead ? "✓ Прочитано" : "Отметить прочитанной";
      toggleBtn.classList.toggle("is-active", isRead);
    }
  }

  /* ---------- Закладки ---------- */
  function getBookmarks() {
    var arr = safeGetJSON(STORAGE_BOOKMARKS, []);
    return Array.isArray(arr) ? arr : [];
  }

  function isBookmarked(file) {
    return getBookmarks().some(function (b) {
      return b.file === file;
    });
  }

  function toggleBookmark(file, title) {
    var list = getBookmarks();
    var idx = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].file === file) {
        idx = i;
        break;
      }
    }
    if (idx !== -1) {
      list.splice(idx, 1);
    } else {
      list.unshift({
        file: file,
        title: title,
        scroll: Math.round(window.scrollY || 0),
        savedAt: Date.now()
      });
    }
    safeSetJSON(STORAGE_BOOKMARKS, list);
    updateBookmarkButton(file);
    renderIndexPanels();
  }

  function updateBookmarkButton(file) {
    var btn = document.querySelector("[data-bookmark-btn]");
    if (!btn) return;
    var active = isBookmarked(file);
    btn.classList.toggle("is-bookmarked", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
    btn.innerHTML = active ? "★ В закладках" : "☆ Закладка";
  }

  /* ---------- Лента прогресса ---------- */
  function initScrollRibbon(currentFile, isScenePage) {
    var bar = document.querySelector(".progress-ribbon__bar");
    if (!bar) return;

    var autoMarked = false;
    var ticking = false;

    function update() {
      ticking = false;
      var doc = document.documentElement;
      var scrollTop = window.scrollY || doc.scrollTop || 0;
      var maxScroll = (doc.scrollHeight || 1) - window.innerHeight;
      var pct = maxScroll > 0 ? Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100)) : 100;
      bar.style.width = pct.toFixed(1) + "%";

      if (isScenePage && pct >= 72 && !autoMarked) {
        autoMarked = true;
        markAsRead(currentFile, true);
      }

      if (isScenePage && scrollTop > 120) {
        safeSetJSON(STORAGE_LAST, {
          file: currentFile,
          title: document.body.getAttribute("data-scene-title") || document.title,
          scroll: Math.round(scrollTop)
        });
      }
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

  /* ---------- Панели на главной (оглавлении) ---------- */
  function renderIndexPanels() {
    var readList = getReadSet();

    // Подсветка прочитанных карточек в оглавлении
    document.querySelectorAll("[data-toc-file]").forEach(function (card) {
      var file = card.getAttribute("data-toc-file");
      var badge = card.querySelector("[data-read-badge]");
      if (!badge) return;
      if (readList.indexOf(file) !== -1) {
        badge.textContent = "прочитано";
        badge.classList.add("toc-badge--read");
      }
    });

    // Баннер «Продолжить чтение»
    var resumeHost = document.getElementById("resume-host");
    if (resumeHost) {
      var last = safeGetJSON(STORAGE_LAST, null);
      var totalScenes = 21;
      var readCount = readList.filter(function (f) {
        return f.indexOf("act") === 0 || f === "epilogo.html";
      }).length;

      if (last && last.file && last.file !== "index.html") {
        resumeHost.innerHTML =
          '<div class="resume-strip">' +
          '<div class="resume-strip__meta">' +
          "<strong>Продолжить чтение: " +
          escapeHtml(last.title) +
          "</strong>" +
          "<span>Прочитано разделов: " +
          readCount +
          " из " +
          totalScenes +
          "</span>" +
          "</div>" +
          '<a class="btn-primary" href="' +
          encodeURI(last.file) +
          '">Вернуться к чтению →</a>' +
          "</div>";
      } else if (readCount > 0) {
        resumeHost.innerHTML =
          '<div class="resume-strip">' +
          '<div class="resume-strip__meta">' +
          "<strong>Ваш прогресс чтения</strong>" +
          "<span>Прочитано разделов: " +
          readCount +
          " из " +
          totalScenes +
          "</span>" +
          "</div>" +
          '<a class="btn-secondary" href="act1-1.html">Сначала</a>' +
          "</div>";
      } else {
        resumeHost.innerHTML = "";
      }
    }

    // Панель закладок
    var bmHost = document.getElementById("bookmarks-host");
    if (bmHost) {
      var bms = getBookmarks();
      if (bms.length === 0) {
        bmHost.innerHTML = "";
      } else {
        var itemsHtml = bms
          .map(function (bm) {
            return (
              "<li>" +
              '<a href="' +
              encodeURI(bm.file) +
              '">' +
              escapeHtml(bm.title) +
              "</a>" +
              '<button type="button" title="Удалить закладку" data-remove-bm="' +
              escapeHtml(bm.file) +
              '">×</button>' +
              "</li>"
            );
          })
          .join("");

        bmHost.innerHTML =
          '<div class="bookmarks-panel">' +
          '<div class="bookmarks-panel__title">Сохранённые закладки</div>' +
          '<ul class="bookmarks-list">' +
          itemsHtml +
          "</ul>" +
          "</div>";

        bmHost.querySelectorAll("[data-remove-bm]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            var f = btn.getAttribute("data-remove-bm");
            toggleBookmark(f, "");
          });
        });
      }
    }
  }

  /* ---------- Выдвижное оглавление (Drawer) ---------- */
  function buildDrawer(currentFile) {
    var backdrop = document.getElementById("toc-drawer");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "toc-drawer";
      backdrop.className = "drawer-backdrop";
      backdrop.setAttribute("role", "dialog");
      backdrop.setAttribute("aria-modal", "true");
      backdrop.setAttribute("aria-label", "Быстрый переход по трагедии");

      var readList = getReadSet();
      var sectionsHtml = BOOK_ACTS.map(function (group) {
        var linksHtml = group.items
          .map(function (item) {
            var isCur = item.file === currentFile;
            var isDone = readList.indexOf(item.file) !== -1;
            return (
              '<li><a class="drawer__link' +
              (isCur ? " is-current" : "") +
              '" href="' +
              item.file +
              '">' +
              "<span>" +
              escapeHtml(item.label) +
              "</span>" +
              (isDone ? '<span aria-label="Прочитано">✓</span>' : "") +
              "</a></li>"
            );
          })
          .join("");
        return (
          '<div class="drawer__act">' +
          '<h3 class="drawer__act-title">' +
          escapeHtml(group.act) +
          "</h3>" +
          '<ul class="drawer__list">' +
          linksHtml +
          "</ul></div>"
        );
      }).join("");

      backdrop.innerHTML =
        '<div class="drawer">' +
        '<div class="drawer__header">' +
        '<h2 class="drawer__title">Оглавление трагедии</h2>' +
        '<button type="button" class="ctrl-btn" data-close-drawer aria-label="Закрыть оглавление">Закрыть ✕</button>' +
        "</div>" +
        '<div class="drawer__body">' +
        sectionsHtml +
        "</div>" +
        "</div>";

      document.body.appendChild(backdrop);

      backdrop.addEventListener("click", function (e) {
        if (e.target === backdrop || e.target.hasAttribute("data-close-drawer")) {
          backdrop.classList.remove("is-open");
        }
      });
    }
    return backdrop;
  }

  /* ---------- Клавиатурная навигация ← / → ---------- */
  function initKeyboardNav() {
    document.addEventListener("keydown", function (e) {
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "Escape") {
        var dr = document.getElementById("toc-drawer");
        if (dr) dr.classList.remove("is-open");
        return;
      }

      if (e.key === "ArrowLeft") {
        var prev = document.querySelector("[data-prev-page]");
        if (prev && prev.getAttribute("href")) {
          window.location.href = prev.getAttribute("href");
        }
      } else if (e.key === "ArrowRight") {
        var next = document.querySelector("[data-next-page]");
        if (next && next.getAttribute("href")) {
          window.location.href = next.getAttribute("href");
        }
      }
    });
  }

  /* ---------- Фильтр персонажей и мест ---------- */
  function initGlossaryFilter() {
    var search = document.getElementById("glossary-search");
    var cards = document.querySelectorAll(".glossary-card");
    var tabs = document.querySelectorAll("[data-filter-group]");
    if (!cards.length) return;

    var activeGroup = "all";

    function applyFilter() {
      var q = search ? search.value.trim().toLowerCase() : "";
      var visible = 0;
      cards.forEach(function (card) {
        var group = card.getAttribute("data-group") || "";
        var text = card.textContent.toLowerCase();
        var matchGroup = activeGroup === "all" || group === activeGroup;
        var matchQuery = !q || text.indexOf(q) !== -1;
        var show = matchGroup && matchQuery;
        card.style.display = show ? "" : "none";
        if (show) visible++;
      });
      var emptyMsg = document.getElementById("glossary-empty");
      if (emptyMsg) emptyMsg.style.display = visible === 0 ? "block" : "none";
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        activeGroup = tab.getAttribute("data-filter-group");
        tabs.forEach(function (t) {
          t.classList.toggle("is-active", t === tab);
        });
        applyFilter();
      });
    });

    if (search) {
      search.addEventListener("input", applyFilter);
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------- Инициализация ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    var currentFile = getCurrentFile();
    var isScenePage = document.body.getAttribute("data-page-type") === "scene";

    // Тема и шрифт
    try {
      applyTheme(localStorage.getItem(STORAGE_THEME) || "paper");
    } catch (e) {
      applyTheme("paper");
    }
    applyFontSize(getFontSize());

    document.querySelectorAll("[data-set-theme]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyTheme(btn.getAttribute("data-set-theme"));
      });
    });

    var decBtn = document.querySelector("[data-font-dec]");
    var incBtn = document.querySelector("[data-font-inc]");
    if (decBtn) {
      decBtn.addEventListener("click", function () {
        applyFontSize(getFontSize() - 1);
      });
    }
    if (incBtn) {
      incBtn.addEventListener("click", function () {
        applyFontSize(getFontSize() + 1);
      });
    }

    // Закладка
    updateBookmarkButton(currentFile);
    var bmBtn = document.querySelector("[data-bookmark-btn]");
    if (bmBtn) {
      bmBtn.addEventListener("click", function () {
        var title =
          document.body.getAttribute("data-scene-title") ||
          document.title.split("—")[0].trim();
        toggleBookmark(currentFile, title);
      });
    }

    // Отметка «Прочитано»
    if (isScenePage) {
      safeSetJSON(STORAGE_LAST, {
        file: currentFile,
        title: document.body.getAttribute("data-scene-title") || document.title,
        scroll: 0
      });
      var readList = getReadSet();
      updateReadUI(currentFile, readList.indexOf(currentFile) !== -1);
      var readToggle = document.querySelector("[data-toggle-read]");
      if (readToggle) {
        readToggle.addEventListener("click", function () {
          var isCurrentlyRead = getReadSet().indexOf(currentFile) !== -1;
          markAsRead(currentFile, !isCurrentlyRead);
        });
      }
    }

    // Быстрое оглавление
    document.querySelectorAll("[data-open-drawer]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var drawer = buildDrawer(currentFile);
        drawer.classList.add("is-open");
      });
    });

    initScrollRibbon(currentFile, isScenePage);
    renderIndexPanels();
    initKeyboardNav();
    initGlossaryFilter();
  });
})();
