/* ==========================================================================
   Франкенштейн, или Современный Прометей — Движок чтения (чистый JS)
   Автономно работает на всех страницах, сохраняет настройки в localStorage
   ========================================================================== */

(function () {
  "use strict";

  var KEYS = {
    prefs: "frankenstein_prefs_v1",
    read: "frankenstein_read_v1",
    bookmarks: "frankenstein_bookmarks_v1",
    last: "frankenstein_last_v1"
  };

  var DEFAULT_PREFS = {
    theme: "paper", // paper | sepia | night
    font: "serif",  // serif | sans
    size: 19,       // 16 .. 23
    leading: "relaxed" // relaxed | compact
  };

  var BOOK_PAGES = [
    { href: "letter-1.html", id: "letter-1", title: "Письмо I. Петербург", group: "Письма Уолтона" },
    { href: "letter-2.html", id: "letter-2", title: "Письмо II. Архангельск", group: "Письма Уолтона" },
    { href: "letter-3.html", id: "letter-3", title: "Письмо III. В море", group: "Письма Уолтона" },
    { href: "letter-4.html", id: "letter-4", title: "Письмо IV. Полярные льды", group: "Письма Уолтона" },
    { href: "chapter-01.html", id: "chapter-01", title: "Глава I. Род Франкенштейнов", group: "Том I" },
    { href: "chapter-02.html", id: "chapter-02", title: "Глава II. Детство и Элизабет", group: "Том I" },
    { href: "chapter-03.html", id: "chapter-03", title: "Глава III. Прощание и Ингольштадт", group: "Том I" },
    { href: "chapter-04.html", id: "chapter-04", title: "Глава IV. Тайна жизни", group: "Том I" },
    { href: "chapter-05.html", id: "chapter-05", title: "Глава V. Ноябрьская ночь", group: "Том I" },
    { href: "chapter-06.html", id: "chapter-06", title: "Глава VI. Письмо из Женевы", group: "Том I" },
    { href: "chapter-07.html", id: "chapter-07", title: "Глава VII. Смерть Уильяма", group: "Том I" },
    { href: "chapter-08.html", id: "chapter-08", title: "Глава VIII. Суд над Жюстиной", group: "Том I" },
    { href: "chapter-09.html", id: "chapter-09", title: "Глава IX. Ущелья Савойи", group: "Том II" },
    { href: "chapter-10.html", id: "chapter-10", title: "Глава X. Встреча на Мер-де-Глас", group: "Том II" },
    { href: "chapter-11.html", id: "chapter-11", title: "Глава XI. Пробуждение чувств", group: "Том II" },
    { href: "chapter-12.html", id: "chapter-12", title: "Глава XII. Хижина Де Ласи", group: "Том II" },
    { href: "chapter-13.html", id: "chapter-13", title: "Глава XIII. Сафи и уроки речи", group: "Том II" },
    { href: "chapter-14.html", id: "chapter-14", title: "Глава XIV. Судьба изгнанников", group: "Том II" },
    { href: "chapter-15.html", id: "chapter-15", title: "Глава XV. Книги и отвержение", group: "Том II" },
    { href: "chapter-16.html", id: "chapter-16", title: "Глава XVI. Пожар и клятва мести", group: "Том II" },
    { href: "chapter-17.html", id: "chapter-17", title: "Глава XVII. Требование спутницы", group: "Том III" },
    { href: "chapter-18.html", id: "chapter-18", title: "Глава XVIII. Дорога в Англию", group: "Том III" },
    { href: "chapter-19.html", id: "chapter-19", title: "Глава XIX. Оркнейские острова", group: "Том III" },
    { href: "chapter-20.html", id: "chapter-20", title: "Глава XX. Растерзанный труд", group: "Том III" },
    { href: "chapter-21.html", id: "chapter-21", title: "Глава XXI. Берег Ирландии", group: "Том III" },
    { href: "chapter-22.html", id: "chapter-22", title: "Глава XXII. Возвращение и свадьба", group: "Том III" },
    { href: "chapter-23.html", id: "chapter-23", title: "Глава XXIII. Брачная ночь", group: "Том III" },
    { href: "chapter-24.html", id: "chapter-24", title: "Глава XXIV. Погоня на север", group: "Том III" },
    { href: "epilogue.html", id: "epilogue", title: "Послесловие. Вилла Диодати и миф", group: "Послесловие" }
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
      // Игнорируем ограничения приватного режима
    }
  }

  function getPrefs() {
    var saved = safeGet(KEYS.prefs, {});
    return Object.assign({}, DEFAULT_PREFS, saved || {});
  }

  function applyPrefs(prefs) {
    var root = document.documentElement;
    root.setAttribute("data-theme", prefs.theme || "paper");
    root.setAttribute("data-font", prefs.font || "serif");
    root.setAttribute("data-leading", prefs.leading || "relaxed");
    var size = Math.min(23, Math.max(16, Number(prefs.size) || 19));
    root.style.setProperty("--reader-size", size + "px");
  }

  function getReadMap() {
    return safeGet(KEYS.read, {});
  }

  function markPageRead(pageId, isRead) {
    if (!pageId) return;
    var map = getReadMap();
    if (isRead) {
      map[pageId] = Date.now();
    } else {
      delete map[pageId];
    }
    safeSet(KEYS.read, map);
  }

  function getBookmarks() {
    var list = safeGet(KEYS.bookmarks, []);
    return Array.isArray(list) ? list : [];
  }

  function saveBookmarks(list) {
    safeSet(KEYS.bookmarks, list);
  }

  function showToast(msg) {
    var toast = document.getElementById("reader-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "reader-toast";
      toast.className = "reader-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("is-visible");
    window.clearTimeout(toast._timer);
    toast._timer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2200);
  }

  function getCurrentPageId() {
    var main = document.querySelector("[data-page]");
    if (main) return main.getAttribute("data-page");
    var path = window.location.pathname.split("/").pop() || "index.html";
    return path.replace(/\.html$/, "") || "index";
  }

  function isReadingChapter(pageId) {
    return BOOK_PAGES.some(function (p) {
      return p.id === pageId;
    });
  }

  function renderDrawerContents() {
    var body = document.getElementById("toc-drawer-body");
    if (!body) return;
    var currentId = getCurrentPageId();
    var readMap = getReadMap();

    var groups = [];
    var byGroup = {};
    BOOK_PAGES.forEach(function (p) {
      if (!byGroup[p.group]) {
        byGroup[p.group] = [];
        groups.push(p.group);
      }
      byGroup[p.group].push(p);
    });

    var html = "";
    groups.forEach(function (groupName) {
      html += '<div class="drawer-group">';
      html += '<p class="drawer-group__label">' + escapeHtml(groupName) + "</p>";
      html += '<ul class="drawer-list">';
      byGroup[groupName].forEach(function (item) {
        var isCurrent = item.id === currentId;
        var isRead = Boolean(readMap[item.id]);
        var cls = "drawer-link" + (isCurrent ? " is-current" : "") + (isRead ? " is-read" : "");
        html +=
          '<li><a class="' +
          cls +
          '" href="' +
          item.href +
          '"><span>' +
          escapeHtml(item.title) +
          '</span><span class="drawer-link__check" title="Прочитано">✓</span></a></li>';
      });
      html += "</ul></div>";
    });

    html += '<div class="drawer-group">';
    html += '<p class="drawer-group__label">Справочник и издание</p>';
    html += '<ul class="drawer-list">';
    html +=
      '<li><a class="drawer-link' +
      (currentId === "index" ? " is-current" : "") +
      '" href="index.html"><span>Оглавление</span></a></li>';
    html +=
      '<li><a class="drawer-link' +
      (currentId === "characters" ? " is-current" : "") +
      '" href="characters.html"><span>Герои и места</span></a></li>';
    html +=
      '<li><a class="drawer-link' +
      (currentId === "about" ? " is-current" : "") +
      '" href="about.html"><span>О романе</span></a></li>';
    html += "</ul></div>";

    body.innerHTML = html;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderBookmarksPopover() {
    var listEl = document.getElementById("bookmark-list");
    if (!listEl) return;
    var bookmarks = getBookmarks();
    if (bookmarks.length === 0) {
      listEl.innerHTML =
        '<li class="bookmark-item"><span class="bookmark-meta">Закладок пока нет. Нажмите значок закладки на любой главе, чтобы сохранить место чтения.</span></li>';
      return;
    }
    listEl.innerHTML = bookmarks
      .map(function (b) {
        var pct = typeof b.scrollPct === "number" ? " · " + b.scrollPct + "%" : "";
        return (
          '<li class="bookmark-item">' +
          '<a href="' +
          escapeHtml(b.href) +
          '">' +
          escapeHtml(b.title) +
          '<span class="bookmark-meta">' +
          escapeHtml(b.dateLabel || "") +
          escapeHtml(pct) +
          "</span></a>" +
          '<button type="button" class="bookmark-remove" data-remove-bm="' +
          escapeHtml(b.id) +
          '" aria-label="Удалить закладку">✕</button>' +
          "</li>"
        );
      })
      .join("");

    listEl.querySelectorAll("[data-remove-bm]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var targetId = btn.getAttribute("data-remove-bm");
        var next = getBookmarks().filter(function (b) {
          return b.id !== targetId;
        });
        saveBookmarks(next);
        renderBookmarksPopover();
        syncBookmarkButtons();
        showToast("Закладка удалена");
      });
    });
  }

  function syncBookmarkButtons() {
    var pageId = getCurrentPageId();
    var bookmarks = getBookmarks();
    var isBookmarked = bookmarks.some(function (b) {
      return b.id === pageId;
    });

    document.querySelectorAll("[data-toggle-bookmark]").forEach(function (btn) {
      btn.classList.toggle("is-active", isBookmarked);
      btn.setAttribute("aria-pressed", isBookmarked ? "true" : "false");
      var label = btn.querySelector("[data-bm-label]");
      if (label) {
        label.textContent = isBookmarked ? "В закладках ✓" : "В закладки";
      }
    });
  }

  function syncReadButton() {
    var pageId = getCurrentPageId();
    var readMap = getReadMap();
    var isRead = Boolean(readMap[pageId]);
    document.querySelectorAll("[data-toggle-read]").forEach(function (btn) {
      btn.classList.toggle("is-active", isRead);
      btn.setAttribute("aria-pressed", isRead ? "true" : "false");
      var label = btn.querySelector("[data-read-label]");
      if (label) {
        label.textContent = isRead ? "Прочитано ✓" : "Отметить прочитанной";
      }
    });
  }

  function getScrollPercent() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    if (max <= 0) return 100;
    return Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100)));
  }

  function toggleBookmarkCurrent() {
    var pageId = getCurrentPageId();
    if (!isReadingChapter(pageId)) {
      showToast("Откройте главу или письмо, чтобы поставить закладку");
      return;
    }
    var pageInfo = BOOK_PAGES.find(function (p) {
      return p.id === pageId;
    });
    var bookmarks = getBookmarks();
    var existingIdx = bookmarks.findIndex(function (b) {
      return b.id === pageId;
    });

    if (existingIdx >= 0) {
      bookmarks.splice(existingIdx, 1);
      saveBookmarks(bookmarks);
      syncBookmarkButtons();
      renderBookmarksPopover();
      showToast("Закладка снята");
      return;
    }

    var now = new Date();
    var dateLabel = now.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "short"
    });
    var pct = getScrollPercent();
    bookmarks.unshift({
      id: pageId,
      href: pageInfo ? pageInfo.href : pageId + ".html",
      title: pageInfo ? pageInfo.title : document.title,
      scrollPct: pct,
      dateLabel: dateLabel
    });
    saveBookmarks(bookmarks);
    syncBookmarkButtons();
    renderBookmarksPopover();
    showToast("Сохранено в закладки (" + pct + "%)");
  }

  function syncSettingsUI(prefs) {
    document.querySelectorAll("[data-set-theme]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-set-theme") === prefs.theme);
    });
    document.querySelectorAll("[data-set-font]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-set-font") === prefs.font);
    });
    document.querySelectorAll("[data-set-leading]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-set-leading") === prefs.leading);
    });
    var sizeVal = document.getElementById("font-size-val");
    if (sizeVal) {
      sizeVal.textContent = prefs.size + " px";
    }
  }

  function syncIndexState() {
    var readMap = getReadMap();
    var total = BOOK_PAGES.length;
    var readCount = 0;

    document.querySelectorAll(".toc-card[data-page-id]").forEach(function (card) {
      var id = card.getAttribute("data-page-id");
      var read = Boolean(readMap[id]);
      card.classList.toggle("is-read", read);
      var statusEl = card.querySelector(".toc-badge--status");
      if (statusEl) {
        statusEl.textContent = read ? "прочитано ✓" : card.getAttribute("data-default-badge") || "глава";
      }
      if (read) readCount++;
    });

    var meterLabel = document.getElementById("overall-progress-text");
    var meterPct = document.getElementById("overall-progress-pct");
    var meterBar = document.getElementById("overall-progress-bar");
    var pct = Math.round((readCount / total) * 100);
    if (meterLabel) {
      meterLabel.textContent = "Прочитано глав и писем: " + readCount + " из " + total;
    }
    if (meterPct) {
      meterPct.textContent = pct + "%";
    }
    if (meterBar) {
      meterBar.style.width = pct + "%";
    }

    // Кнопка «Продолжить чтение»
    var resumeBtn = document.getElementById("resume-reading-btn");
    if (resumeBtn) {
      var bookmarks = getBookmarks();
      var last = safeGet(KEYS.last, null);
      var target = bookmarks[0] || last;
      if (target && target.href) {
        resumeBtn.href = target.href;
        resumeBtn.hidden = false;
        resumeBtn.textContent = "Продолжить: " + (target.title || "к чтению");
      } else {
        resumeBtn.hidden = true;
      }
    }
  }

  function initIndexFilters() {
    var searchInput = document.getElementById("toc-search-input");
    var filterButtons = document.querySelectorAll("[data-toc-filter]");
    var emptyNote = document.getElementById("toc-empty-note");
    if (!searchInput && filterButtons.length === 0) return;

    var activeGroup = "all";

    function applyFilter() {
      var query = searchInput ? searchInput.value.trim().toLowerCase() : "";
      var visibleCards = 0;

      document.querySelectorAll(".toc-section[data-toc-group]").forEach(function (section) {
        var groupName = section.getAttribute("data-toc-group");
        var groupMatch = activeGroup === "all" || activeGroup === groupName;
        var sectionVisible = 0;

        section.querySelectorAll(".toc-card").forEach(function (card) {
          var text = card.textContent.toLowerCase();
          var textMatch = !query || text.indexOf(query) !== -1;
          var show = groupMatch && textMatch;
          card.hidden = !show;
          if (show) {
            sectionVisible++;
            visibleCards++;
          }
        });

        section.hidden = sectionVisible === 0;
      });

      if (emptyNote) {
        emptyNote.classList.toggle("is-visible", visibleCards === 0);
      }
    }

    if (searchInput) {
      searchInput.addEventListener("input", applyFilter);
    }

    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeGroup = btn.getAttribute("data-toc-filter") || "all";
        filterButtons.forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        applyFilter();
      });
    });
  }

  function closePopovers() {
    document.querySelectorAll(".reader-popover.is-open").forEach(function (el) {
      el.classList.remove("is-open");
    });
    document.querySelectorAll("[data-popover-target]").forEach(function (btn) {
      btn.setAttribute("aria-expanded", "false");
    });
  }

  function setDrawerOpen(open) {
    var drawer = document.getElementById("toc-drawer");
    var backdrop = document.getElementById("drawer-backdrop");
    if (!drawer || !backdrop) return;
    drawer.classList.toggle("is-open", open);
    backdrop.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", open ? "false" : "true");
    if (open) {
      renderDrawerContents();
    }
  }

  var globalEventsBound = false;
  var scrollTimer = null;

  function bindGlobalEventsOnce() {
    if (globalEventsBound) return;
    globalEventsBound = true;

    document.addEventListener("click", function (e) {
      var target = e.target;

      // Открытие/закрытие поповеров (Настройки, Закладки)
      var popBtn = target.closest("[data-popover-target]");
      if (popBtn) {
        e.stopPropagation();
        var id = popBtn.getAttribute("data-popover-target");
        var pop = document.getElementById(id);
        if (!pop) return;
        var willOpen = !pop.classList.contains("is-open");
        closePopovers();
        if (willOpen) {
          if (id === "bookmarks-popover") renderBookmarksPopover();
          pop.classList.add("is-open");
          popBtn.setAttribute("aria-expanded", "true");
        }
        return;
      }

      if (!target.closest(".reader-popover")) {
        closePopovers();
      }

      // Кнопки настроек
      var themeBtn = target.closest("[data-set-theme]");
      if (themeBtn) {
        var prefs = getPrefs();
        prefs.theme = themeBtn.getAttribute("data-set-theme");
        safeSet(KEYS.prefs, prefs);
        applyPrefs(prefs);
        syncSettingsUI(prefs);
        return;
      }

      var fontBtn = target.closest("[data-set-font]");
      if (fontBtn) {
        var prefsF = getPrefs();
        prefsF.font = fontBtn.getAttribute("data-set-font");
        safeSet(KEYS.prefs, prefsF);
        applyPrefs(prefsF);
        syncSettingsUI(prefsF);
        return;
      }

      var leadBtn = target.closest("[data-set-leading]");
      if (leadBtn) {
        var prefsL = getPrefs();
        prefsL.leading = leadBtn.getAttribute("data-set-leading");
        safeSet(KEYS.prefs, prefsL);
        applyPrefs(prefsL);
        syncSettingsUI(prefsL);
        return;
      }

      var sizeStepBtn = target.closest("[data-size-delta]");
      if (sizeStepBtn) {
        var prefsS = getPrefs();
        var delta = Number(sizeStepBtn.getAttribute("data-size-delta")) || 0;
        prefsS.size = Math.min(23, Math.max(16, (Number(prefsS.size) || 19) + delta));
        safeSet(KEYS.prefs, prefsS);
        applyPrefs(prefsS);
        syncSettingsUI(prefsS);
        return;
      }

      // Закладка
      if (target.closest("[data-toggle-bookmark]")) {
        toggleBookmarkCurrent();
        return;
      }

      // Отметка о прочтении
      if (target.closest("[data-toggle-read]")) {
        var pageId = getCurrentPageId();
        var readMap = getReadMap();
        var nextState = !readMap[pageId];
        markPageRead(pageId, nextState);
        syncReadButton();
        renderDrawerContents();
        showToast(nextState ? "Глава отмечена прочитанной" : "Отметка снята");
        return;
      }

      // Открытие / закрытие оглавления
      if (target.closest("[data-open-drawer]")) {
        setDrawerOpen(true);
        return;
      }
      if (target.closest("[data-close-drawer]") || target.id === "drawer-backdrop") {
        setDrawerOpen(false);
        return;
      }
    });

    window.addEventListener(
      "scroll",
      function () {
        var fill = document.getElementById("read-progress-fill");
        var pct = getScrollPercent();
        if (fill) {
          fill.style.width = pct + "%";
        }
        var pageId = getCurrentPageId();
        if (isReadingChapter(pageId)) {
          window.clearTimeout(scrollTimer);
          scrollTimer = window.setTimeout(function () {
            if (pct >= 78) {
              var map = getReadMap();
              if (!map[pageId]) {
                markPageRead(pageId, true);
                syncReadButton();
              }
            }
            // Если текущая страница в закладках, мягко обновим прогресс
            var bookmarks = getBookmarks();
            var idx = bookmarks.findIndex(function (b) {
              return b.id === pageId;
            });
            if (idx >= 0) {
              bookmarks[idx].scrollPct = pct;
              saveBookmarks(bookmarks);
            }
          }, 180);
        }
      },
      { passive: true }
    );

    document.addEventListener("keydown", function (e) {
      var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea" || e.metaKey || e.ctrlKey || e.altKey) {
        if (e.key === "Escape") {
          closePopovers();
          setDrawerOpen(false);
        }
        return;
      }

      if (e.key === "Escape") {
        closePopovers();
        setDrawerOpen(false);
      } else if (e.key === "ArrowLeft") {
        var prev = document.querySelector('[data-nav="prev"]');
        if (prev && prev.getAttribute("href")) {
          prev.click();
        }
      } else if (e.key === "ArrowRight") {
        var next = document.querySelector('[data-nav="next"]');
        if (next && next.getAttribute("href")) {
          next.click();
        }
      } else if (e.key === "b" || e.key === "B" || e.key === "и" || e.key === "И") {
        if (isReadingChapter(getCurrentPageId())) {
          toggleBookmarkCurrent();
        }
      }
    });
  }

  function initPage() {
    var prefs = getPrefs();
    applyPrefs(prefs);
    syncSettingsUI(prefs);
    bindGlobalEventsOnce();

    var pageId = getCurrentPageId();
    if (isReadingChapter(pageId)) {
      var info = BOOK_PAGES.find(function (p) {
        return p.id === pageId;
      });
      if (info) {
        safeSet(KEYS.last, {
          id: info.id,
          href: info.href,
          title: info.title,
          at: Date.now()
        });
      }
      // Восстановление прокрутки при наличии закладки (если не задан якорь)
      if (!window.location.hash || window.location.hash.indexOf(".html") !== -1) {
        var bookmarks = getBookmarks();
        var bm = bookmarks.find(function (b) {
          return b.id === pageId;
        });
        if (bm && typeof bm.scrollPct === "number" && bm.scrollPct > 5 && bm.scrollPct < 95) {
          window.requestAnimationFrame(function () {
            var doc = document.documentElement;
            var max = doc.scrollHeight - window.innerHeight;
            if (max > 120) {
              window.scrollTo(0, Math.round((bm.scrollPct / 100) * max));
            }
          });
        }
      }
    }

    syncBookmarkButtons();
    syncReadButton();
    renderDrawerContents();
    renderBookmarksPopover();

    var fill = document.getElementById("read-progress-fill");
    if (fill) {
      fill.style.width = getScrollPercent() + "%";
    }

    if (pageId === "index") {
      syncIndexState();
      initIndexFilters();
    }
  }

  window.FrankensteinReader = {
    init: initPage,
    applyPrefs: applyPrefs,
    getPrefs: getPrefs,
    BOOK_PAGES: BOOK_PAGES
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPage);
  } else {
    initPage();
  }
})();
