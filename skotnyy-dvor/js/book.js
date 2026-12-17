(function () {
  "use strict";

  var STORAGE_PREFS = "af_prefs_v1";
  var STORAGE_PROGRESS = "af_progress_v1";
  var STORAGE_BOOKMARKS = "af_bookmarks_v1";
  var STORAGE_READ = "af_read_v1";
  var STORAGE_SCROLL = "af_scroll_v1";

  var CHAPTERS = [
    { id: "glava-1", num: "I", title: "Помещичья ферма: сон Старого Майора", file: "glava-1.html", group: "story" },
    { id: "glava-2", num: "II", title: "Восстание и Семь заповедей", file: "glava-2.html", group: "story" },
    { id: "glava-3", num: "III", title: "Первый сенокос и флаг", file: "glava-3.html", group: "story" },
    { id: "glava-4", num: "IV", title: "Битва у коровника", file: "glava-4.html", group: "story" },
    { id: "glava-5", num: "V", title: "Ветряная мельница и изгнание Снежка", file: "glava-5.html", group: "story" },
    { id: "glava-6", num: "VI", title: "Камень для мельницы и первые уступки", file: "glava-6.html", group: "story" },
    { id: "glava-7", num: "VII", title: "Голодная зима и покаяние", file: "glava-7.html", group: "story" },
    { id: "glava-8", num: "VIII", title: "Битва у мельницы и стихи о вожде", file: "glava-8.html", group: "story" },
    { id: "glava-9", num: "IX", title: "Последний путь Боксёра", file: "glava-9.html", group: "story" },
    { id: "glava-10", num: "X", title: "Пир в доме: лица не различить", file: "glava-10.html", group: "story" },
    { id: "posleslovie", num: "П", title: "Послесловие: судьба повести", file: "posleslovie.html", group: "extra" }
  ];

  var COMPANIONS = [
    { id: "zapovedi", title: "Семь заповедей: хроника подмены", file: "zapovedi.html" },
    { id: "personazhi", title: "Действующие лица и места", file: "personazhi.html" },
    { id: "o-knige", title: "О повести и об издании", file: "o-knige.html" },
    { id: "zakladki", title: "Закладки и прогресс чтения", file: "zakladki.html" }
  ];

  var FONT_SIZES = [16, 18, 19, 21, 23];

  function safeGet(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function safeSet(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      /* private mode or quota */
    }
  }

  var defaultPrefs = {
    theme: "paper",
    fontSize: 19,
    font: "serif",
    leading: "normal",
    align: "left",
    showNotes: false
  };

  var prefs = Object.assign({}, defaultPrefs, safeGet(STORAGE_PREFS, {}));

  function applyPrefs() {
    var root = document.documentElement;
    root.setAttribute("data-theme", prefs.theme);
    root.setAttribute("data-font", prefs.font);
    root.setAttribute("data-leading", prefs.leading);
    root.setAttribute("data-align", prefs.align);
    root.style.setProperty("--font-size", prefs.fontSize + "px");
    if (document.body) {
      document.body.classList.toggle("show-all-notes", !!prefs.showNotes);
    }
    var notesBtn = document.getElementById("btn-notes");
    if (notesBtn) {
      notesBtn.setAttribute("aria-pressed", prefs.showNotes ? "true" : "false");
    }
    syncSettingsUI();
  }

  function savePrefs() {
    safeSet(STORAGE_PREFS, prefs);
    applyPrefs();
  }

  function syncSettingsUI() {
    var readout = document.getElementById("font-size-readout");
    if (readout) readout.textContent = prefs.fontSize + " пт";

    document.querySelectorAll("[data-pref-theme]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-pref-theme") === prefs.theme);
    });
    document.querySelectorAll("[data-pref-font]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-pref-font") === prefs.font);
    });
    document.querySelectorAll("[data-pref-leading]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-pref-leading") === prefs.leading);
    });
    document.querySelectorAll("[data-pref-align]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-pref-align") === prefs.align);
    });
  }

  function buildChrome() {
    var body = document.body;
    var pageId = body.getAttribute("data-page") || "";

    // Progress hairline
    if (!document.querySelector(".progress-rail")) {
      var rail = document.createElement("div");
      rail.className = "progress-rail";
      rail.innerHTML = '<div class="progress-fill" id="progress-fill"></div>';
      body.insertBefore(rail, body.firstChild);
    }

    // Settings popover
    if (!document.getElementById("settings-panel")) {
      var pop = document.createElement("div");
      pop.id = "settings-panel";
      pop.className = "settings-popover";
      pop.setAttribute("role", "dialog");
      pop.setAttribute("aria-label", "Настройки чтения");
      pop.innerHTML = [
        '<div class="setting-row">',
        '  <div class="setting-label"><span>Оформление</span></div>',
        '  <div class="segmented">',
        '    <button type="button" class="seg-btn" data-pref-theme="paper">Бумага</button>',
        '    <button type="button" class="seg-btn" data-pref-theme="sepia">Сепия</button>',
        '    <button type="button" class="seg-btn" data-pref-theme="night">Ночь</button>',
        '  </div>',
        '</div>',
        '<div class="setting-row">',
        '  <div class="setting-label"><span>Размер текста</span><span class="size-readout" id="font-size-readout">19 пт</span></div>',
        '  <div class="size-stepper">',
        '    <button type="button" class="size-btn" id="font-dec" aria-label="Уменьшить шрифт">А−</button>',
        '    <button type="button" class="size-btn" id="font-reset" style="width:auto;padding:0 12px;font-family:var(--font-sans);font-size:12px;">Сброс</button>',
        '    <button type="button" class="size-btn" id="font-inc" aria-label="Увеличить шрифт">А+</button>',
        '  </div>',
        '</div>',
        '<div class="setting-row">',
        '  <div class="setting-label"><span>Шрифт</span></div>',
        '  <div class="segmented">',
        '    <button type="button" class="seg-btn" data-pref-font="serif">Антиква</button>',
        '    <button type="button" class="seg-btn" data-pref-font="sans">Гротеск</button>',
        '  </div>',
        '</div>',
        '<div class="setting-row">',
        '  <div class="setting-label"><span>Межстрочный интервал</span></div>',
        '  <div class="segmented">',
        '    <button type="button" class="seg-btn" data-pref-leading="compact">Плотнее</button>',
        '    <button type="button" class="seg-btn" data-pref-leading="normal">Обычный</button>',
        '    <button type="button" class="seg-btn" data-pref-leading="spacious">Шире</button>',
        '  </div>',
        '</div>',
        '<div class="setting-row">',
        '  <div class="setting-label"><span>Выключка строк</span></div>',
        '  <div class="segmented">',
        '    <button type="button" class="seg-btn" data-pref-align="left">По левому</button>',
        '    <button type="button" class="seg-btn" data-pref-align="justify">По ширине</button>',
        '  </div>',
        '</div>',
        '<div class="setting-hint">Навигация клавишами: <strong>←</strong> и <strong>→</strong> — соседние главы, <strong>B</strong> — закладка.</div>'
      ].join("");
      body.appendChild(pop);

      pop.addEventListener("click", function (e) {
        var t = e.target;
        if (t.hasAttribute("data-pref-theme")) {
          prefs.theme = t.getAttribute("data-pref-theme");
          savePrefs();
        } else if (t.hasAttribute("data-pref-font")) {
          prefs.font = t.getAttribute("data-pref-font");
          savePrefs();
        } else if (t.hasAttribute("data-pref-leading")) {
          prefs.leading = t.getAttribute("data-pref-leading");
          savePrefs();
        } else if (t.hasAttribute("data-pref-align")) {
          prefs.align = t.getAttribute("data-pref-align");
          savePrefs();
        } else if (t.id === "font-dec") {
          var i = FONT_SIZES.indexOf(prefs.fontSize);
          prefs.fontSize = i > 0 ? FONT_SIZES[i - 1] : Math.max(15, prefs.fontSize - 1);
          savePrefs();
        } else if (t.id === "font-inc") {
          var j = FONT_SIZES.indexOf(prefs.fontSize);
          prefs.fontSize = j >= 0 && j < FONT_SIZES.length - 1 ? FONT_SIZES[j + 1] : Math.min(24, prefs.fontSize + 1);
          savePrefs();
        } else if (t.id === "font-reset") {
          prefs = Object.assign({}, defaultPrefs, { theme: prefs.theme });
          savePrefs();
        }
      });
    }

    // TOC Drawer
    if (!document.getElementById("toc-drawer")) {
      var backdrop = document.createElement("div");
      backdrop.id = "drawer-backdrop";
      backdrop.className = "drawer-backdrop";
      body.appendChild(backdrop);

      var drawer = document.createElement("aside");
      drawer.id = "toc-drawer";
      drawer.className = "toc-drawer";
      drawer.setAttribute("aria-label", "Оглавление книги");

      var readMap = safeGet(STORAGE_READ, {});
      var listHtml = '<a href="index.html" class="drawer-link ' + (pageId === "index" ? "is-current" : "") + '"><span>Обложка и оглавление</span></a>';
      listHtml += '<div class="drawer-group">Главы повести</div>';
      CHAPTERS.forEach(function (ch) {
        if (ch.group !== "story") return;
        var mark = readMap[ch.id] ? '<span class="read-check" title="Прочитано">✓</span>' : "";
        listHtml += '<a href="' + ch.file + '" class="drawer-link ' + (pageId === ch.id ? "is-current" : "") + '">' +
          '<span style="display:flex;gap:8px;align-items:baseline;"><span class="drawer-link-num">' + ch.num + '.</span><span>' + ch.title + '</span></span>' +
          mark + '</a>';
      });
      listHtml += '<div class="drawer-group">Послесловие и материалы</div>';
      var ep = CHAPTERS[CHAPTERS.length - 1];
      listHtml += '<a href="' + ep.file + '" class="drawer-link ' + (pageId === ep.id ? "is-current" : "") + '"><span>' + ep.title + '</span>' + (readMap[ep.id] ? '<span class="read-check">✓</span>' : "") + '</a>';
      COMPANIONS.forEach(function (c) {
        listHtml += '<a href="' + c.file + '" class="drawer-link ' + (pageId === c.id ? "is-current" : "") + '"><span>' + c.title + '</span></a>';
      });

      drawer.innerHTML = [
        '<div class="drawer-head">',
        '  <span class="drawer-title">Скотный двор</span>',
        '  <button type="button" class="nav-btn" id="drawer-close" aria-label="Закрыть оглавление">✕</button>',
        '</div>',
        '<div class="drawer-scroll">' + listHtml + '</div>'
      ].join("");
      body.appendChild(drawer);

      backdrop.addEventListener("click", closeDrawers);
      document.getElementById("drawer-close").addEventListener("click", closeDrawers);
    }

    // Bind top bar controls
    var btnSettings = document.getElementById("btn-settings");
    if (btnSettings) {
      btnSettings.addEventListener("click", function (e) {
        e.stopPropagation();
        var pop = document.getElementById("settings-panel");
        var open = !pop.classList.contains("is-open");
        closeDrawers();
        pop.classList.toggle("is-open", open);
        btnSettings.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }

    var btnToc = document.getElementById("btn-toc");
    if (btnToc) {
      btnToc.addEventListener("click", function () {
        document.getElementById("settings-panel").classList.remove("is-open");
        document.getElementById("toc-drawer").classList.add("is-open");
        document.getElementById("drawer-backdrop").classList.add("is-open");
      });
    }

    var btnNotes = document.getElementById("btn-notes");
    if (btnNotes) {
      btnNotes.addEventListener("click", function () {
        prefs.showNotes = !prefs.showNotes;
        savePrefs();
      });
    }

    document.addEventListener("click", function (e) {
      var pop = document.getElementById("settings-panel");
      if (pop && pop.classList.contains("is-open") && !pop.contains(e.target) && e.target !== btnSettings) {
        pop.classList.remove("is-open");
        if (btnSettings) btnSettings.setAttribute("aria-expanded", "false");
      }
    });
  }

  function closeDrawers() {
    var pop = document.getElementById("settings-panel");
    var drawer = document.getElementById("toc-drawer");
    var backdrop = document.getElementById("drawer-backdrop");
    var btnSettings = document.getElementById("btn-settings");
    if (pop) pop.classList.remove("is-open");
    if (drawer) drawer.classList.remove("is-open");
    if (backdrop) backdrop.classList.remove("is-open");
    if (btnSettings) btnSettings.setAttribute("aria-expanded", "false");
  }

  /* Bookmarks */
  function getBookmarks() {
    return safeGet(STORAGE_BOOKMARKS, []);
  }

  function isBookmarked(pageId) {
    return getBookmarks().some(function (b) { return b.id === pageId; });
  }

  function toggleBookmark(pageId, title, file) {
    var list = getBookmarks();
    var idx = list.findIndex(function (b) { return b.id === pageId; });
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      var pct = getScrollPercent();
      list.unshift({
        id: pageId,
        title: title,
        file: file,
        pct: Math.round(pct),
        date: new Date().toLocaleDateString("ru-RU")
      });
    }
    safeSet(STORAGE_BOOKMARKS, list);
    updateBookmarkButton();
    return idx < 0;
  }

  function updateBookmarkButton() {
    var btn = document.getElementById("btn-bookmark");
    if (!btn) return;
    var pageId = document.body.getAttribute("data-page") || "";
    var active = isBookmarked(pageId);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
    btn.classList.toggle("is-active", active);
    var label = btn.querySelector(".bm-label");
    if (label) label.textContent = active ? "В закладках" : "Закладка";
    var icon = btn.querySelector("svg path");
    if (icon) icon.setAttribute("fill", active ? "currentColor" : "none");
  }

  function getScrollPercent() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    if (max <= 0) return 0;
    return Math.min(100, Math.max(0, (window.scrollY / max) * 100));
  }

  function markChapterRead(pageId, status) {
    var readMap = safeGet(STORAGE_READ, {});
    if (status) readMap[pageId] = true;
    else delete readMap[pageId];
    safeSet(STORAGE_READ, readMap);
    var btn = document.getElementById("btn-mark-read");
    if (btn) {
      btn.textContent = readMap[pageId] ? "✓ Глава прочитана" : "Отметить прочитанной";
      btn.classList.toggle("btn-secondary", !!readMap[pageId]);
      btn.classList.toggle("btn-primary", !readMap[pageId]);
    }
  }

  /* Inline footnotes */
  function initFootnotes() {
    document.querySelectorAll(".fn-ref").forEach(function (btn) {
      btn.setAttribute("aria-expanded", "false");
      btn.addEventListener("click", function () {
        var noteId = btn.getAttribute("data-note");
        var card = document.getElementById(noteId);
        if (!card) return;
        var open = card.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });
  }

  /* Reader progress, scroll restore & chapter controls */
  function initReader() {
    var body = document.body;
    var pageId = body.getAttribute("data-page") || "";
    var isReadingPage = CHAPTERS.some(function (c) { return c.id === pageId; });
    var chObj = CHAPTERS.find(function (c) { return c.id === pageId; });

    var btnBookmark = document.getElementById("btn-bookmark");
    if (btnBookmark && chObj) {
      updateBookmarkButton();
      btnBookmark.addEventListener("click", function () {
        toggleBookmark(chObj.id, (chObj.group === "story" ? "Глава " + chObj.num + ". " : "") + chObj.title, chObj.file);
      });
    }

    var btnMarkRead = document.getElementById("btn-mark-read");
    if (btnMarkRead && chObj) {
      var readMap = safeGet(STORAGE_READ, {});
      btnMarkRead.textContent = readMap[chObj.id] ? "✓ Глава прочитана" : "Отметить прочитанной";
      btnMarkRead.addEventListener("click", function () {
        var cur = !!safeGet(STORAGE_READ, {})[chObj.id];
        markChapterRead(chObj.id, !cur);
      });
    }

    var fill = document.getElementById("progress-fill");
    var scrollTimer = null;

    function onScroll() {
      var pct = getScrollPercent();
      if (fill) fill.style.width = pct.toFixed(1) + "%";

      if (isReadingPage) {
        if (scrollTimer) clearTimeout(scrollTimer);
        scrollTimer = setTimeout(function () {
          var scrolls = safeGet(STORAGE_SCROLL, {});
          scrolls[pageId] = Math.round(pct);
          safeSet(STORAGE_SCROLL, scrolls);
          if (pct > 1) {
            safeSet(STORAGE_PROGRESS, {
              id: pageId,
              title: (chObj.group === "story" ? "Глава " + chObj.num + ". " : "") + chObj.title,
              file: chObj.file,
              pct: Math.round(pct)
            });
          }
          if (pct >= 80 && !safeGet(STORAGE_READ, {})[pageId]) {
            markChapterRead(pageId, true);
          }
        }, 250);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Offer resume toast if chapter was partially read previously
    if (isReadingPage) {
      var scrolls = safeGet(STORAGE_SCROLL, {});
      var savedPct = scrolls[pageId] || 0;
      if (savedPct >= 12 && savedPct <= 92 && window.scrollY < 100) {
        var toast = document.createElement("div");
        toast.className = "resume-toast";
        toast.innerHTML = '<span>Вы остановились на ' + savedPct + '% главы</span>' +
          '<button type="button" class="toast-btn" id="toast-go">Перейти</button>' +
          '<button type="button" style="background:none;border:none;color:inherit;opacity:.7;cursor:pointer;font-size:15px;" id="toast-close" aria-label="Скрыть">×</button>';
        body.appendChild(toast);
        setTimeout(function () { toast.classList.add("is-open"); }, 450);

        document.getElementById("toast-go").addEventListener("click", function () {
          var max = document.documentElement.scrollHeight - window.innerHeight;
          window.scrollTo({ top: (savedPct / 100) * max, behavior: "smooth" });
          toast.classList.remove("is-open");
        });
        document.getElementById("toast-close").addEventListener("click", function () {
          toast.classList.remove("is-open");
        });
      }
    }

    // Keyboard shortcuts
    document.addEventListener("keydown", function (e) {
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape") {
        closeDrawers();
      } else if (e.key === "ArrowLeft") {
        var prev = body.getAttribute("data-prev");
        if (prev) window.location.href = prev;
      } else if (e.key === "ArrowRight") {
        var next = body.getAttribute("data-next");
        if (next) window.location.href = next;
      } else if ((e.key === "b" || e.key === "B" || e.key === "и" || e.key === "И") && chObj) {
        toggleBookmark(chObj.id, (chObj.group === "story" ? "Глава " + chObj.num + ". " : "") + chObj.title, chObj.file);
      }
    });
  }

  /* Index Page Progress & Resume Banner */
  function initIndex() {
    if (document.body.getAttribute("data-page") !== "index") return;

    var readMap = safeGet(STORAGE_READ, {});
    var bmIds = getBookmarks().map(function (b) { return b.id; });
    var count = 0;

    CHAPTERS.forEach(function (ch) {
      var el = document.querySelector('[data-toc-id="' + ch.id + '"]');
      if (readMap[ch.id]) {
        count++;
        if (el) {
          var badge = el.querySelector(".toc-status");
          if (badge) badge.innerHTML = '<span class="read-check" title="Прочитано">✓</span>';
        }
      }
      if (bmIds.indexOf(ch.id) >= 0 && el) {
        var titleEl = el.querySelector(".toc-chapter-title");
        if (titleEl && !titleEl.querySelector(".bookmark-dot")) {
          var dot = document.createElement("span");
          dot.className = "bookmark-dot";
          dot.title = "В закладках";
          dot.textContent = "★";
          titleEl.appendChild(dot);
        }
      }
    });

    var statText = document.getElementById("reading-stat-text");
    var statFill = document.getElementById("reading-stat-fill");
    var total = CHAPTERS.length;
    if (statText) statText.textContent = "Прочитано " + count + " из " + total + " разделов";
    if (statFill) statFill.style.width = Math.round((count / total) * 100) + "%";

    var last = safeGet(STORAGE_PROGRESS, null);
    var banner = document.getElementById("resume-banner");
    if (last && banner) {
      banner.hidden = false;
      var t = document.getElementById("resume-title");
      var a = document.getElementById("resume-link");
      if (t) t.textContent = last.title + " (" + (last.pct || 0) + "%)";
      if (a) a.setAttribute("href", last.file);
    }
  }

  /* Bookmarks Management Page */
  function initBookmarksPage() {
    if (document.body.getAttribute("data-page") !== "zakladki") return;

    function render() {
      var readMap = safeGet(STORAGE_READ, {});
      var grid = document.getElementById("bm-progress-grid");
      var readCount = 0;
      if (grid) {
        grid.innerHTML = CHAPTERS.map(function (ch) {
          var ok = !!readMap[ch.id];
          if (ok) readCount++;
          return '<a href="' + ch.file + '" class="bm-pill ' + (ok ? "is-read" : "") + '">' +
            '<span>' + (ch.group === "story" ? "Глава " + ch.num : "Послесловие") + '</span>' +
            '<span>' + (ok ? "✓" : "·") + '</span></a>';
        }).join("");
      }
      var sumEl = document.getElementById("bm-summary-text");
      if (sumEl) {
        sumEl.textContent = "Завершено разделов: " + readCount + " из " + CHAPTERS.length + ".";
      }

      var listEl = document.getElementById("bm-list");
      var list = getBookmarks();
      if (!listEl) return;
      if (!list.length) {
        listEl.innerHTML = '<div class="bm-empty">Закладок пока нет. Откройте любую главу и нажмите «Закладка» в верхней панели (или клавишу <strong>B</strong>).</div>';
        return;
      }
      listEl.innerHTML = list.map(function (b) {
        return '<div class="bm-card">' +
          '<div><a class="bm-title" href="' + b.file + '">' + b.title + '</a>' +
          '<span class="bm-sub">Добавлено ' + (b.date || "") + ' · позиция ' + (b.pct || 0) + '%</span></div>' +
          '<button type="button" class="nav-btn" data-remove-bm="' + b.id + '" aria-label="Удалить закладку">Удалить</button>' +
          '</div>';
      }).join("");

      listEl.querySelectorAll("[data-remove-bm]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var id = btn.getAttribute("data-remove-bm");
          var next = getBookmarks().filter(function (x) { return x.id !== id; });
          safeSet(STORAGE_BOOKMARKS, next);
          render();
        });
      });
    }

    var resetBtn = document.getElementById("btn-reset-progress");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        if (window.confirm("Сбросить весь прогресс чтения и очистить закладки?")) {
          localStorage.removeItem(STORAGE_READ);
          localStorage.removeItem(STORAGE_PROGRESS);
          localStorage.removeItem(STORAGE_SCROLL);
          localStorage.removeItem(STORAGE_BOOKMARKS);
          render();
        }
      });
    }

    render();
  }

  /* Characters Search & Filter Page */
  function initCharactersPage() {
    if (document.body.getAttribute("data-page") !== "personazhi") return;

    var input = document.getElementById("char-search");
    var chips = document.querySelectorAll("[data-char-filter]");
    var activeGroup = "all";

    function applyFilter() {
      var q = (input ? input.value : "").trim().toLowerCase();
      document.querySelectorAll(".char-card").forEach(function (card) {
        var g = card.getAttribute("data-group") || "";
        var text = card.textContent.toLowerCase();
        var matchGroup = activeGroup === "all" || g === activeGroup;
        var matchText = !q || text.indexOf(q) >= 0;
        card.style.display = matchGroup && matchText ? "" : "none";
      });
      document.querySelectorAll("[data-char-section]").forEach(function (sec) {
        var anyVisible = Array.prototype.some.call(sec.querySelectorAll(".char-card"), function (c) {
          return c.style.display !== "none";
        });
        sec.style.display = anyVisible ? "" : "none";
      });
    }

    if (input) input.addEventListener("input", applyFilter);
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        activeGroup = chip.getAttribute("data-char-filter");
        chips.forEach(function (c) { c.classList.toggle("is-active", c === chip); });
        applyFilter();
      });
    });
  }

  /* Interactive Commandments Chronicle */
  function initCommandmentsPage() {
    if (document.body.getAttribute("data-page") !== "zapovedi") return;

    var STAGES = {
      ch2: {
        kicker: "Глава II · Утро после восстания",
        title: "Семь заповедей",
        note: "Белой краской на просмоленной стене большого амбара Снежок выводит семь незыблемых правил анимализма. Звери учат их наизусть: они должны оставаться неизменными на веки вечные.",
        link: "glava-2.html",
        linkLabel: "Читать главу II →",
        items: [
          { num: "1.", text: "Тот, кто ходит на двух ногах, — враг." },
          { num: "2.", text: "Тот, кто ходит на четырёх ногах или имеет крылья, — друг." },
          { num: "3.", text: "Никакое животное не должно носить одежду." },
          { num: "4.", text: "Никакое животное не должно спать в кровати." },
          { num: "5.", text: "Никакое животное не должно пить спиртное." },
          { num: "6.", text: "Никакое животное не должно убивать другое животное." },
          { num: "7.", text: "Все животные равны." }
        ]
      },
      ch6: {
        kicker: "Глава VI · Свиньи переезжают в дом",
        title: "Семь заповедей",
        note: "Кловер замечает, что свиньи спят в хозяйских постелях, но у стены Визгун убеждает её: запрещались не кровати, а лишь простыни — изобретение людей.",
        link: "glava-6.html",
        linkLabel: "Читать главу VI →",
        items: [
          { num: "1.", text: "Тот, кто ходит на двух ногах, — враг." },
          { num: "2.", text: "Тот, кто ходит на четырёх ногах или имеет крылья, — друг." },
          { num: "3.", text: "Никакое животное не должно носить одежду." },
          { num: "4.", text: "Никакое животное не должно спать в кровати с простынями.", altered: true, diff: "Добавлено: «с простынями»" },
          { num: "5.", text: "Никакое животное не должно пить спиртное." },
          { num: "6.", text: "Никакое животное не должно убивать другое животное." },
          { num: "7.", text: "Все животные равны." }
        ]
      },
      ch7: {
        kicker: "Глава VII · После показательных казней",
        title: "Семь заповедей",
        note: "Через несколько дней после кровавой расправы на дворе Кловер снова просит Мюриель прочитать шестую заповедь. Оказывается, животные «забыли» два последних слова.",
        link: "glava-7.html",
        linkLabel: "Читать главу VII →",
        items: [
          { num: "1.", text: "Тот, кто ходит на двух ногах, — враг." },
          { num: "2.", text: "Тот, кто ходит на четырёх ногах или имеет крылья, — друг." },
          { num: "3.", text: "Никакое животное не должно носить одежду." },
          { num: "4.", text: "Никакое животное не должно спать в кровати с простынями.", altered: true, diff: "Правка из гл. VI" },
          { num: "5.", text: "Никакое животное не должно пить спиртное." },
          { num: "6.", text: "Никакое животное не должно убивать другое животное без причины.", altered: true, diff: "Добавлено: «без причины»" },
          { num: "7.", text: "Все животные равны." }
        ]
      },
      ch8: {
        kicker: "Глава VIII · После попойки с виски",
        title: "Семь заповедей",
        note: "Очнувшись после тяжёлого похмелья, свиньи решают засеять ячменем бывший выгон. Глубокой ночью грохает лестница, а наутро Визгуна находят у стены с кистью и банкой белил.",
        link: "glava-8.html",
        linkLabel: "Читать главу VIII →",
        items: [
          { num: "1.", text: "Тот, кто ходит на двух ногах, — враг." },
          { num: "2.", text: "Тот, кто ходит на четырёх ногах или имеет крылья, — друг." },
          { num: "3.", text: "Никакое животное не должно носить одежду." },
          { num: "4.", text: "Никакое животное не должно спать в кровати с простынями.", altered: true, diff: "Правка из гл. VI" },
          { num: "5.", text: "Никакое животное не должно пить спиртное чрезмерно.", altered: true, diff: "Добавлено: «чрезмерно»" },
          { num: "6.", text: "Никакое животное не должно убивать другое животное без причины.", altered: true, diff: "Правка из гл. VII" },
          { num: "7.", text: "Все животные равны." }
        ]
      },
      ch10: {
        kicker: "Глава X · Спустя много лет",
        title: "Одна заповедь",
        note: "Бенджамин впервые за все годы нарушает своё молчание и читает вслух то, что осталось на просмоленной стене амбара. Шесть первых заповедей бесследно стёрты.",
        link: "glava-10.html",
        linkLabel: "Читать главу X →",
        single: true,
        items: [
          { num: "1.", text: "Тот, кто ходит на двух ногах, — враг.", erased: true },
          { num: "2.", text: "Тот, кто ходит на четырёх ногах или имеет крылья, — друг.", erased: true },
          { num: "3.", text: "Никакое животное не должно носить одежду.", erased: true },
          { num: "4.", text: "Никакое животное не должно спать в кровати с простынями.", erased: true },
          { num: "5.", text: "Никакое животное не должно пить спиртное чрезмерно.", erased: true },
          { num: "6.", text: "Никакое животное не должно убивать другое животное без причины.", erased: true },
          { num: "★", text: "ВСЕ ЖИВОТНЫЕ РАВНЫ, НО НЕКОТОРЫЕ ЖИВОТНЫЕ РАВНЕЕ ДРУГИХ.", altered: true, diff: "Единственный оставшийся закон на стене" }
        ]
      }
    };

    var kicker = document.getElementById("wall-kicker");
    var title = document.getElementById("wall-title");
    var list = document.getElementById("wall-list");
    var note = document.getElementById("wall-note");
    var link = document.getElementById("wall-chapter-link");

    function renderStage(key) {
      var s = STAGES[key];
      if (!s) return;
      document.querySelectorAll("[data-stage]").forEach(function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-stage") === key);
      });
      kicker.textContent = s.kicker;
      title.textContent = s.title;
      note.textContent = s.note;
      link.setAttribute("href", s.link);
      link.textContent = s.linkLabel;
      list.innerHTML = s.items.map(function (item) {
        var cls = "wall-item";
        if (item.altered) cls += " is-altered";
        if (item.erased) cls += " is-erased";
        return '<li class="' + cls + '">' +
          '<span class="wall-num">' + item.num + '</span>' +
          '<div class="wall-text">' + item.text + (item.diff ? '<span class="wall-diff">' + item.diff + '</span>' : "") + '</div>' +
          '</li>';
      }).join("");
    }

    document.querySelectorAll("[data-stage]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        renderStage(btn.getAttribute("data-stage"));
      });
    });

    renderStage("ch2");
  }

  /* Boot */
  applyPrefs();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  function boot() {
    applyPrefs();
    buildChrome();
    initFootnotes();
    initReader();
    initIndex();
    initBookmarksPage();
    initCharactersPage();
    initCommandmentsPage();
  }
})();
