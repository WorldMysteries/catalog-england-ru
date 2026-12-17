/* ============================================================
   «Дэвид Копперфилд» — клиентские скрипты (без зависимостей)
   ============================================================ */
(function () {
  "use strict";

  var root = document.documentElement;
  var STORE = {
    theme: "dc-theme",
    fs: "dc-fontsize",
    line: "dc-lineheight",
    marks: "dc-bookmarks",
    focus: "dc-focus"
  };

  /* ---------- Хранилище ---------- */
  function get(key, fallback) {
    try {
      var v = localStorage.getItem(key);
      return v === null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }
  function set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {}
  }

  /* ---------- Тема ---------- */
  var THEMES = ["paper", "sepia", "night"];
  var THEME_LABEL = { paper: "Бумага", sepia: "Пергамент", night: "Ночь" };

  function applyTheme(name) {
    if (THEMES.indexOf(name) === -1) name = "paper";
    root.setAttribute("data-theme", name);
    var btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.textContent = THEME_LABEL[name];
      btn.setAttribute("title", "Тема оформления: " + THEME_LABEL[name]);
    }
    set(STORE.theme, name);
  }

  function cycleTheme() {
    var current = root.getAttribute("data-theme") || "paper";
    var next = THEMES[(THEMES.indexOf(current) + 1) % THEMES.length];
    applyTheme(next);
  }

  /* ---------- Кегль и интерлиньяж ---------- */
  var FS = [15, 16, 17, 18, 19, 20, 21, 23, 25, 27];
  function applyFont(px) {
    var idx = FS.indexOf(px);
    if (idx === -1) {
      idx = FS.length - 1;
      for (var i = 0; i < FS.length; i++) {
        if (FS[i] >= px) {
          idx = i;
          break;
        }
      }
    }
    root.style.setProperty("--fs", FS[idx] + "px");
    set(STORE.fs, String(FS[idx]));
  }
  function changeFont(delta) {
    var current = parseInt(get(STORE.fs, "19"), 10) || 19;
    var idx = FS.indexOf(current);
    if (idx === -1) idx = FS.indexOf(19);
    var next = Math.min(FS.length - 1, Math.max(0, idx + delta));
    applyFont(FS[next]);
  }

  var LH = [1.5, 1.62, 1.72, 1.85, 2];
  function applyLine(idx) {
    root.style.setProperty("--lh", String(LH[idx]));
    set(STORE.line, String(idx));
  }
  function changeLine(delta) {
    var idx = parseInt(get(STORE.line, "2"), 10) || 2;
    idx = Math.min(LH.length - 1, Math.max(0, idx + delta));
    applyLine(idx);
  }

  /* ---------- Элементы ---------- */
  var sidebar = document.getElementById("sidebar");
  var scrim = document.getElementById("scrim");
  var menuBtn = document.getElementById("menu-toggle");
  var panel = document.getElementById("panel");
  var progressBar = document.getElementById("progress-bar");
  var toTop = document.getElementById("to-top");
  var bmToggle = document.getElementById("bm-toggle");

  function openSidebar() {
    if (!sidebar) return;
    sidebar.classList.add("is-open");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "true");
    if (scrim) scrim.classList.add("is-visible");
  }
  function closeSidebar() {
    if (!sidebar) return;
    sidebar.classList.remove("is-open");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
    if (scrim) scrim.classList.remove("is-visible");
  }
  function toggleSidebar() {
    if (!sidebar) return;
    sidebar.classList.contains("is-open") ? closeSidebar() : openSidebar();
  }
  if (menuBtn) menuBtn.addEventListener("click", toggleSidebar);
  if (scrim) scrim.addEventListener("click", closeSidebar);

  /* ---------- Панель закладок ---------- */
  function readMarks() {
    try {
      var data = JSON.parse(get(STORE.marks, "[]"));
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  }
  function writeMarks(list) {
    set(STORE.marks, JSON.stringify(list));
    renderMarks();
  }
  function currentPageInfo() {
    var el = document.getElementById("content");
    var title = document.title.split("—")[0].trim();
    return { url: location.pathname + location.hash, title: title || "Страница" };
  }
  function isMarked() {
    var url = currentPageInfo().url;
    return readMarks().some(function (m) { return m.url === url; });
  }
  function toggleMark() {
    var info = currentPageInfo();
    var list = readMarks();
    var idx = -1;
    for (var i = 0; i < list.length; i++) if (list[i].url === info.url) idx = i;
    if (idx > -1) {
      list.splice(idx, 1);
    } else {
      list.unshift({ url: info.url, title: info.title, at: new Date().toISOString() });
    }
    writeMarks(list);
    syncMarkButton();
  }
  function syncMarkButton() {
    if (!bmToggle) return;
    var on = isMarked();
    bmToggle.setAttribute("aria-pressed", on ? "true" : "false");
    bmToggle.textContent = on ? "★" : "☆";
    bmToggle.setAttribute("title", on ? "Убрать из закладок" : "Добавить в закладки");
  }
  function renderMarks() {
    var list = document.getElementById("bm-list");
    if (!list) return;
    var data = readMarks();
    if (!data.length) {
      list.innerHTML = '<li style="display:block;border:0"><p>Закладок пока нет. Нажмите «☆» в шапке, чтобы отметить страницу.</p></li>';
      return;
    }
    list.innerHTML = data
      .map(function (m) {
        var title = (m.title || "Без названия").replace(/[<>&]/g, "");
        return (
          '<li><a href="' + m.url + '">' + title + '</a><button type="button" data-rm="' + m.url + '" aria-label="Удалить закладку">✕</button></li>'
        );
      })
      .join("");
  }
  if (bmToggle) {
    bmToggle.addEventListener("click", function () {
      toggleMark();
      openPanel();
    });
  }
  function openPanel() {
    if (!panel) return;
    renderMarks();
    panel.classList.add("is-open");
    if (scrim) scrim.classList.add("is-visible");
  }
  function closePanel() {
    if (!panel) return;
    panel.classList.remove("is-open");
    if (sidebar && sidebar.classList.contains("is-open")) return;
    if (scrim) scrim.classList.remove("is-visible");
  }
  var panelClose = document.getElementById("panel-close");
  if (panelClose) panelClose.addEventListener("click", closePanel);
  document.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest("[data-rm]") : null;
    if (btn) {
      var url = btn.getAttribute("data-rm");
      writeMarks(readMarks().filter(function (m) { return m.url !== url; }));
      syncMarkButton();
    }
  });

  /* ---------- Прогресс чтения ---------- */
  var posKey = "dc-pos:" + location.pathname;
  var posTimer = null;

  function updateProgress() {
    var doc = document.documentElement;
    var scrollTop = window.pageYOffset || doc.scrollTop;
    var height = doc.scrollHeight - window.innerHeight;
    var pct = height > 0 ? Math.min(100, Math.max(0, (scrollTop / height) * 100)) : 0;
    if (progressBar) progressBar.style.width = pct.toFixed(2) + "%";
    if (toTop) toTop.classList.toggle("is-visible", scrollTop > 600);
    if (posTimer) clearTimeout(posTimer);
    posTimer = setTimeout(function () {
      set(posKey, String(Math.round(scrollTop)));
    }, 400);
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  window.addEventListener("beforeunload", function () {
    set(posKey, String(Math.round(window.pageYOffset || 0)));
  });

  function restorePosition() {
    var saved = parseInt(get(posKey, "0"), 10);
    if (!saved) return;
    window.scrollTo(0, saved);
  }
  window.addEventListener("load", restorePosition);
  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- Сноски ---------- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[href^='#note-'], a[href^='#ref-']") : null;
    if (!a) return;
    var id = a.getAttribute("href").slice(1);
    var target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    target.classList.add("flash");
    setTimeout(function () { target.classList.remove("flash"); }, 1400);
  });

  /* ---------- Навигация стрелками ---------- */
  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    switch (e.key) {
      case "ArrowRight":
      case "PageDown":
        if (e.key === "ArrowRight" && !e.shiftKey) {
          var next = document.querySelector("a.pager-next");
          if (next) { location.href = next.href; }
        }
        break;
      case "ArrowLeft":
        var prev = document.querySelector("a.pager-prev");
        if (prev) { location.href = prev.href; }
        break;
      case "t":
      case "T":
      case "ъ":
        cycleTheme();
        break;
      case "+":
      case "=":
        changeFont(1);
        break;
      case "-":
      case "_":
        changeFont(-1);
        break;
      case "l":
      case "L":
      case "д":
        changeLine(1);
        break;
      case "m":
      case "M":
      case "ь":
        toggleSidebar();
        break;
      case "b":
      case "B":
      case "и":
        toggleMark();
        break;
      case "f":
      case "F":
      case "а":
        document.body.classList.toggle("focus-mode");
        set(STORE.focus, document.body.classList.contains("focus-mode") ? "1" : "0");
        break;
      case "Escape":
        closeSidebar();
        closePanel();
        break;
    }
  });

  /* ---------- Поиск по книге ---------- */
  var searchBox = document.getElementById("search-box");
  var searchInput = document.getElementById("search");
  var searchResults = document.getElementById("search-results");

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  if (searchInput && searchResults) {
    searchInput.addEventListener("input", function () {
      var q = searchInput.value.trim().toLowerCase();
      if (q.length < 2) {
        searchResults.classList.remove("is-open");
        searchResults.innerHTML = "";
        return;
      }
      var index = window.DC_INDEX || [];
      var list = [];
      for (var i = 0; i < index.length && list.length < 12; i++) {
        var item = index[i];
        var haystack = (item.t + " " + item.s + " " + item.g + " " + (item.k || "")).toLowerCase();
        if (haystack.indexOf(q) > -1) list.push(item);
      }
      if (!list.length) {
        searchResults.innerHTML = '<p class="search__empty">Ничего не найдено. Попробуйте «микаубер», «борг» или «ласточка».</p>';
      } else {
        searchResults.innerHTML = list
          .map(function (r) {
            return (
              '<a href="' + r.u + '"><b>' + escapeHtml(r.t) + '</b><span>' + escapeHtml(r.s) + "</span><em>" + escapeHtml(r.g) + "</em></a>"
            );
          })
          .join("");
      }
      searchResults.classList.add("is-open");
    });

    searchInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        var first = searchResults.querySelector("a");
        if (first) location.href = first.getAttribute("href");
      }
      if (e.key === "Escape") {
        searchResults.classList.remove("is-open");
        searchInput.blur();
      }
    });

    document.addEventListener("click", function (e) {
      if (searchBox && !searchBox.contains(e.target)) {
        searchResults.classList.remove("is-open");
      }
    });
  }

  /* ---------- Инициализация ---------- */
  applyTheme(get(STORE.theme, "paper"));
  applyFont(parseInt(get(STORE.fs, "19"), 10) || 19);
  applyLine(parseInt(get(STORE.line, "2"), 10) || 2);
  if (get(STORE.focus, "0") === "1") document.body.classList.add("focus-mode");
  syncMarkButton();
  renderMarks();
  updateProgress();

  var themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) themeBtn.addEventListener("click", cycleTheme);
  var fsUp = document.getElementById("font-up");
  var fsDown = document.getElementById("font-down");
  if (fsUp) fsUp.addEventListener("click", function () { changeFont(1); });
  if (fsDown) fsDown.addEventListener("click", function () { changeFont(-1); });
  var lhBtn = document.getElementById("line-toggle");
  if (lhBtn) lhBtn.addEventListener("click", function () { changeLine(1); });

  /* Плавный переход по «вперёд/назад» из выпадающего списка */
  var jump = document.getElementById("jump");
  if (jump) {
    jump.addEventListener("change", function () {
      if (jump.value) location.href = jump.value;
    });
  }

  /* Скрываем боковое меню после перехода по ссылке на мобильных */
  document.querySelectorAll(".sidebar a").forEach(function (link) {
    link.addEventListener("click", function () {
      if (window.innerWidth <= 1080) closeSidebar();
    });
  });
})();
