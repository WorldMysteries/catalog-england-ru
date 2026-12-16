/* ==========================================================================
   «Сердце тьмы» — Джозеф Конрад
   Автономная логика чтения: темы, типографика, прогресс, закладки,
   цитаты, всплывающие примечания, оглавление, поиск и карта маршрута.
   ========================================================================== */
(function () {
  "use strict";

  var PREFIX = "hod:";
  var TOTAL_READING = 13;
  var FS_LABELS = ["85%", "92%", "100%", "110%", "120%"];
  var DEFAULTS = {
    theme: "light",
    fs: "2",
    font: "serif",
    width: "normal",
    lh: "normal",
    align: "justify"
  };

  function get(key, fallback) {
    try {
      var val = window.localStorage.getItem(PREFIX + key);
      return val === null ? fallback : val;
    } catch (e) {
      return fallback;
    }
  }

  function set(key, val) {
    try {
      window.localStorage.setItem(PREFIX + key, val);
    } catch (e) {
      /* Хранилище может быть недоступно в приватном режиме */
    }
  }

  function del(key) {
    try {
      window.localStorage.removeItem(PREFIX + key);
    } catch (e) {}
  }

  function readJSON(key, fallback) {
    try {
      var raw = get(key, null);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function escReg(str) {
    return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  var root = document.documentElement;
  var body = document.body;

  /* ---------- Уведомления ---------- */
  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 2300);
  }

  /* ---------- Темы и типографика ---------- */
  function syncPressed(attr, value) {
    var nodes = document.querySelectorAll("[" + attr + "]");
    for (var i = 0; i < nodes.length; i++) {
      var on = nodes[i].getAttribute(attr) === String(value);
      nodes[i].setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  function applyPref(name, value, persist) {
    if (name === "fs") {
      var idx = parseInt(value, 10);
      if (isNaN(idx) || idx < 0) idx = 0;
      if (idx > 4) idx = 4;
      value = String(idx);
      var lbl = document.getElementById("fs-val");
      if (lbl) lbl.textContent = FS_LABELS[idx];
      var decs = document.querySelectorAll('[data-fs-step="-1"]');
      var incs = document.querySelectorAll('[data-fs-step="1"]');
      for (var d = 0; d < decs.length; d++) decs[d].disabled = idx <= 0;
      for (var u = 0; u < incs.length; u++) incs[u].disabled = idx >= 4;
    }
    root.setAttribute("data-" + name, value);
    if (persist) set(name, value);
    syncPressed("data-set-" + name, value);
  }

  Object.keys(DEFAULTS).forEach(function (k) {
    applyPref(k, get(k, DEFAULTS[k]), false);
  });

  /* Включаем плавную смену цветов только после первой отрисовки */
  window.requestAnimationFrame(function () {
    root.setAttribute("data-ready", "1");
  });

  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("button") : null;
    if (!t) return;

    var prefKeys = ["theme", "font", "width", "lh", "align", "fs"];
    for (var i = 0; i < prefKeys.length; i++) {
      var k = prefKeys[i];
      if (t.hasAttribute("data-set-" + k)) {
        applyPref(k, t.getAttribute("data-set-" + k), true);
        return;
      }
    }

    if (t.hasAttribute("data-fs-step")) {
      var step = parseInt(t.getAttribute("data-fs-step"), 10) || 0;
      var cur = parseInt(get("fs", DEFAULTS.fs), 10);
      applyPref("fs", (isNaN(cur) ? 2 : cur) + step, true);
      return;
    }

    if (t.id === "prefs-reset") {
      Object.keys(DEFAULTS).forEach(function (k) {
        applyPref(k, DEFAULTS[k], true);
      });
      toast("Настройки чтения сброшены");
    }
  });

  /* ---------- Панель «Аа» и мобильное меню ---------- */
  var aaBtn = document.getElementById("aa-btn");
  var aaPop = document.getElementById("aa-pop");
  var menuBtn = document.getElementById("menu-btn");
  var mobileNav = document.getElementById("mobile-nav");

  function closeAa() {
    if (aaPop && !aaPop.hidden) {
      aaPop.hidden = true;
      if (aaBtn) aaBtn.setAttribute("aria-expanded", "false");
    }
  }

  function closeMobileNav() {
    if (mobileNav && !mobileNav.hidden) {
      mobileNav.hidden = true;
      if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
    }
  }

  if (aaBtn && aaPop) {
    aaBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = aaPop.hidden;
      closeMobileNav();
      aaPop.hidden = !open;
      aaBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = mobileNav.hidden;
      closeAa();
      mobileNav.hidden = !open;
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  document.addEventListener("click", function (e) {
    if (aaPop && !aaPop.hidden && !aaPop.contains(e.target) && e.target !== aaBtn) {
      closeAa();
    }
    if (mobileNav && !mobileNav.hidden && !mobileNav.contains(e.target) && (!menuBtn || !menuBtn.contains(e.target))) {
      closeMobileNav();
    }
  });

  /* ---------- Боковое оглавление и поиск ---------- */
  var backdrop = document.getElementById("backdrop");
  var drawer = document.getElementById("toc-drawer");
  var searchModal = document.getElementById("search-modal");
  var searchInput = document.getElementById("search-input");
  var searchResults = document.getElementById("search-results");
  var lastFocus = null;

  function syncBackdrop() {
    var anyOpen = (drawer && !drawer.hidden) || (searchModal && !searchModal.hidden);
    if (backdrop) backdrop.hidden = !anyOpen;
  }

  function paintDrawerMarks() {
    if (!drawer) return;
    var readMap = readJSON("read", {});
    var bmMap = readJSON("bm", {});
    var links = drawer.querySelectorAll("a[data-slug]");
    for (var i = 0; i < links.length; i++) {
      var s = links[i].getAttribute("data-slug");
      var mark = links[i].querySelector(".drawer-mark");
      if (!mark) continue;
      var parts = [];
      if (bmMap[s]) parts.push("★");
      if (readMap[s]) parts.push("✓");
      mark.textContent = parts.join(" ");
    }
  }

  function openDrawer() {
    if (!drawer) return;
    closeAa();
    closeMobileNav();
    closeSearch();
    lastFocus = document.activeElement;
    paintDrawerMarks();
    drawer.hidden = false;
    syncBackdrop();
    var closeBtn = document.getElementById("drawer-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeDrawer() {
    if (drawer && !drawer.hidden) {
      drawer.hidden = true;
      syncBackdrop();
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
  }

  function openSearch() {
    if (!searchModal) return;
    closeAa();
    closeMobileNav();
    closeDrawer();
    lastFocus = document.activeElement;
    searchModal.hidden = false;
    syncBackdrop();
    if (searchInput) {
      searchInput.focus();
      searchInput.select();
      renderSearch(searchInput.value);
    }
  }

  function closeSearch() {
    if (searchModal && !searchModal.hidden) {
      searchModal.hidden = true;
      syncBackdrop();
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
  }

  var drawerOpenBtns = document.querySelectorAll("[data-open-drawer]");
  for (var di = 0; di < drawerOpenBtns.length; di++) {
    drawerOpenBtns[di].addEventListener("click", openDrawer);
  }
  var drawerCloseBtn = document.getElementById("drawer-close");
  if (drawerCloseBtn) drawerCloseBtn.addEventListener("click", closeDrawer);

  var searchOpenBtns = document.querySelectorAll("[data-open-search]");
  for (var si = 0; si < searchOpenBtns.length; si++) {
    searchOpenBtns[si].addEventListener("click", openSearch);
  }
  var searchCloseBtn = document.getElementById("search-close");
  if (searchCloseBtn) searchCloseBtn.addEventListener("click", closeSearch);

  if (backdrop) {
    backdrop.addEventListener("click", function () {
      closeDrawer();
      closeSearch();
    });
  }

  function makeSnippet(text, query) {
    var lower = text.toLowerCase();
    var q = query.toLowerCase();
    var idx = lower.indexOf(q);
    if (idx === -1) return esc(text.slice(0, 150)) + (text.length > 150 ? "…" : "");
    var start = Math.max(0, idx - 65);
    var end = Math.min(text.length, idx + q.length + 95);
    var slice = (start > 0 ? "…" : "") + text.slice(start, end) + (end < text.length ? "…" : "");
    var re = new RegExp("(" + escReg(esc(query)) + ")", "gi");
    return esc(slice).replace(re, "<mark>$1</mark>");
  }

  function renderSearch(raw) {
    if (!searchResults) return;
    var q = (raw || "").trim();
    var index = window.HOD_SEARCH_INDEX || [];
    if (q.length < 2) {
      searchResults.innerHTML =
        '<div class="search-hint">Введите слово или имя — например: <em>Курц</em>, <em>заклёпки</em>, <em>Таусон</em>, <em>Фреслевен</em>, <em>туман</em>.</div>';
      return;
    }
    var ql = q.toLowerCase();
    var hits = [];
    for (var i = 0; i < index.length; i++) {
      var item = index[i];
      var inTitle = item.t.toLowerCase().indexOf(ql) !== -1;
      var inBody = item.b.toLowerCase().indexOf(ql) !== -1;
      if (inTitle || inBody) {
        hits.push({ item: item, score: inTitle ? 2 : 1 });
      }
    }
    hits.sort(function (a, b) { return b.score - a.score; });
    if (hits.length === 0) {
      searchResults.innerHTML =
        '<div class="search-hint">По запросу «' + esc(q) + '» ничего не найдено.</div>';
      return;
    }
    var html = "";
    var limit = Math.min(hits.length, 18);
    var titleRe = new RegExp("(" + escReg(esc(q)) + ")", "gi");
    for (var h = 0; h < limit; h++) {
      var it = hits[h].item;
      var tHtml = esc(it.t).replace(titleRe, "<mark>$1</mark>");
      html +=
        '<a class="search-item" href="' + esc(it.u) + '">' +
        '<span class="si-kind">' + esc(it.k) + "</span>" +
        '<span class="si-title">' + tHtml + "</span>" +
        '<span class="si-snip">' + makeSnippet(it.b, q) + "</span>" +
        "</a>";
    }
    searchResults.innerHTML = html;
  }

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      renderSearch(searchInput.value);
    });
  }

  /* ---------- Всплывающие примечания (сноски) ---------- */
  var fnPop = document.getElementById("fn-pop");
  var fnPopNum = document.getElementById("fn-pop-num");
  var fnPopBody = document.getElementById("fn-pop-body");
  var fnPopClose = document.getElementById("fn-pop-close");
  var activeFnRef = null;

  function closeFn() {
    if (fnPop && !fnPop.hidden) {
      fnPop.hidden = true;
    }
    if (activeFnRef) {
      activeFnRef.setAttribute("aria-expanded", "false");
      activeFnRef = null;
    }
  }

  if (fnPopClose) fnPopClose.addEventListener("click", closeFn);

  document.addEventListener("click", function (e) {
    var ref = e.target.closest ? e.target.closest("a.fn-ref") : null;
    if (ref && fnPop && fnPopBody) {
      var href = ref.getAttribute("href") || "";
      if (href.charAt(0) === "#") {
        var target = document.getElementById(href.slice(1));
        if (target) {
          e.preventDefault();
          if (activeFnRef === ref && !fnPop.hidden) {
            closeFn();
            return;
          }
          closeFn();
          activeFnRef = ref;
          ref.setAttribute("aria-expanded", "true");
          var clone = target.cloneNode(true);
          var back = clone.querySelector(".fn-back");
          if (back) back.remove();
          if (fnPopNum) fnPopNum.textContent = "Примечание " + ref.textContent.replace(/[\[\]]/g, "");
          fnPopBody.innerHTML = clone.innerHTML;
          fnPop.hidden = false;

          /* Позиционирование рядом со сноской на широких экранах */
          if (window.innerWidth > 560) {
            var rect = ref.getBoundingClientRect();
            var popW = fnPop.offsetWidth;
            var popH = fnPop.offsetHeight;
            var left = Math.min(window.innerWidth - popW - 16, Math.max(16, rect.left - popW / 3));
            var top = rect.bottom + 10;
            if (top + popH > window.innerHeight - 16) {
              top = Math.max(16, rect.top - popH - 10);
            }
            fnPop.style.left = left + "px";
            fnPop.style.top = top + "px";
          }
          return;
        }
      }
    }
    if (fnPop && !fnPop.hidden && !fnPop.contains(e.target)) {
      closeFn();
    }
  });

  /* ---------- Цитаты: показать оригинал и сохранить ---------- */
  function paintQuoteButtons() {
    var saved = readJSON("quotes", {});
    var btns = document.querySelectorAll("[data-save-quote]");
    for (var i = 0; i < btns.length; i++) {
      var id = btns[i].getAttribute("data-save-quote");
      var on = !!saved[id];
      btns[i].setAttribute("aria-pressed", on ? "true" : "false");
      btns[i].textContent = on ? "В цитатах ✓" : "Сохранить цитату";
    }
  }
  paintQuoteButtons();

  document.addEventListener("click", function (e) {
    var origBtn = e.target.closest ? e.target.closest("[data-toggle-orig]") : null;
    if (origBtn) {
      var box = origBtn.closest(".qblock");
      var orig = box ? box.querySelector(".q-orig") : null;
      if (orig) {
        var show = orig.hidden;
        orig.hidden = !show;
        origBtn.setAttribute("aria-expanded", show ? "true" : "false");
        origBtn.textContent = show ? "Скрыть оригинал" : "Оригинал (1902)";
      }
      return;
    }

    var saveBtn = e.target.closest ? e.target.closest("[data-save-quote]") : null;
    if (saveBtn) {
      var qid = saveBtn.getAttribute("data-save-quote");
      var qbox = saveBtn.closest(".qblock");
      var qru = qbox ? qbox.querySelector(".q-ru") : null;
      var saved = readJSON("quotes", {});
      if (saved[qid]) {
        delete saved[qid];
        toast("Цитата удалена из сохранённых");
      } else if (qru) {
        saved[qid] = {
          text: qru.textContent.trim(),
          slug: body.getAttribute("data-slug") || "index",
          title: body.getAttribute("data-title") || "Сердце тьмы"
        };
        toast("Цитата сохранена на главной странице");
      }
      set("quotes", JSON.stringify(saved));
      paintQuoteButtons();
    }
  });

  /* ---------- Страница чтения: прогресс, закладка, прочитано ---------- */
  function scrollPos() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    if (max <= 0) return 0;
    var y = window.pageYOffset || h.scrollTop || 0;
    return Math.min(1, Math.max(0, y / max));
  }

  var slug = body.getAttribute("data-slug");
  var pageTitle = body.getAttribute("data-title");
  var isReading = body.getAttribute("data-reading") === "1";

  if (slug && isReading) {
    var bar = document.getElementById("bar");
    var ticking = false;

    /* Восстановление позиции по #pos=0.42 */
    var m = window.location.hash.match(/^#pos=([0-9.]+)/);
    var restoring = false;
    if (m) {
      var frac = parseFloat(m[1]);
      if (!isNaN(frac) && frac >= 0 && frac <= 1) {
        restoring = true;
        window.addEventListener("load", function () {
          var h = document.documentElement;
          window.scrollTo({ top: (h.scrollHeight - h.clientHeight) * frac, behavior: "auto" });
          restoring = false;
          lastSave = 0;
          onScroll();
        });
      }
    }

    var manualUnread = false;
    var readBtns = document.querySelectorAll("[data-toggle-read]");
    function paintRead() {
      var readMap = readJSON("read", {});
      var on = !!readMap[slug];
      for (var i = 0; i < readBtns.length; i++) {
        readBtns[i].setAttribute("aria-pressed", on ? "true" : "false");
        var span = readBtns[i].querySelector("span");
        if (span) span.textContent = on ? "Прочитано" : "Отметить прочитанным";
      }
    }
    paintRead();

    for (var ri = 0; ri < readBtns.length; ri++) {
      readBtns[ri].addEventListener("click", function () {
        var readMap = readJSON("read", {});
        if (readMap[slug]) {
          delete readMap[slug];
          manualUnread = true;
          toast("Отметка «Прочитано» снята");
        } else {
          readMap[slug] = 1;
          manualUnread = false;
          toast("Глава отмечена как прочитанная");
        }
        set("read", JSON.stringify(readMap));
        paintRead();
      });
    }

    var lastSave = 0;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        var p = scrollPos();
        if (bar) bar.style.width = (p * 100).toFixed(1) + "%";
        if (restoring) return;

        var now = Date.now();
        if (now - lastSave > 220 || p > 0.92) {
          lastSave = now;
          var rounded = +p.toFixed(3);
          set("last", JSON.stringify({ slug: slug, title: pageTitle, pos: rounded }));
          var prog = readJSON("prog", {});
          if (!prog[slug] || rounded > prog[slug]) {
            prog[slug] = rounded;
            set("prog", JSON.stringify(prog));
          }
          if (p >= 0.9 && !manualUnread) {
            var readMap = readJSON("read", {});
            if (!readMap[slug]) {
              readMap[slug] = 1;
              set("read", JSON.stringify(readMap));
              paintRead();
            }
          }
        }
      });
    }
    window.addEventListener("scroll", function () {
      if (fnPop && !fnPop.hidden && window.innerWidth > 560) closeFn();
      onScroll();
    }, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    onScroll();

    /* Закладка и короткая заметка */
    var bmBtns = document.querySelectorAll("[data-toggle-bm]");
    var noteBox = document.getElementById("bm-note-box");
    var noteInput = document.getElementById("bm-note-input");
    var noteSave = document.getElementById("bm-note-save");

    function paintBm() {
      var all = readJSON("bm", {});
      var item = all[slug];
      var on = !!item;
      for (var i = 0; i < bmBtns.length; i++) {
        bmBtns[i].setAttribute("aria-pressed", on ? "true" : "false");
        var sp = bmBtns[i].querySelector("span");
        if (sp) sp.textContent = on ? "В закладках" : "Поставить закладку";
      }
      if (noteBox) {
        noteBox.hidden = !on;
        if (on && noteInput) noteInput.value = item.note || "";
      }
    }
    paintBm();

    for (var bi = 0; bi < bmBtns.length; bi++) {
      bmBtns[bi].addEventListener("click", function () {
        var all = readJSON("bm", {});
        if (all[slug]) {
          delete all[slug];
          set("bm", JSON.stringify(all));
          toast("Закладка снята");
        } else {
          all[slug] = { title: pageTitle, pos: +scrollPos().toFixed(3), note: "" };
          set("bm", JSON.stringify(all));
          toast("Закладка поставлена");
        }
        paintBm();
      });
    }

    if (noteSave && noteInput) {
      var saveNote = function () {
        var all = readJSON("bm", {});
        if (!all[slug]) {
          all[slug] = { title: pageTitle, pos: +scrollPos().toFixed(3), note: "" };
        }
        all[slug].note = noteInput.value.trim();
        set("bm", JSON.stringify(all));
        toast("Заметка к закладке сохранена");
      };
      noteSave.addEventListener("click", saveNote);
      noteInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          saveNote();
        }
      });
    }
  }

  /* ---------- Главная страница ---------- */
  if (body.classList.contains("page-home")) {
    var last = readJSON("last", null);
    var rs = document.getElementById("resume");
    if (last && last.slug && rs) {
      var pct = Math.round((last.pos || 0) * 100);
      var href = esc(last.slug) + ".html" + (last.pos > 0.03 ? "#pos=" + encodeURIComponent(last.pos) : "");
      rs.hidden = false;
      rs.innerHTML =
        '<div class="resume-text">' +
        "<small>Вы остановились здесь</small>" +
        "<strong>" + esc(last.title) + '</strong><span class="pct">· ' + pct + "%</span>" +
        "</div>" +
        '<a class="btn main sm" href="' + href + '">Продолжить чтение →</a>';
    }

    /* Прогресс по книге и метки на карточках оглавления */
    var readMap = readJSON("read", {});
    var progMap = readJSON("prog", {});
    var bmMap = readJSON("bm", {});
    var readCount = 0;
    var cards = document.querySelectorAll(".toc a[data-slug]");
    for (var ci = 0; ci < cards.length; ci++) {
      var cs = cards[ci].getAttribute("data-slug");
      var isRead = !!readMap[cs];
      var pr = progMap[cs] || 0;
      if (isRead) readCount++;
      var badges = cards[ci].querySelector(".card-badges");
      if (badges) {
        if (bmMap[cs]) {
          var bEl = document.createElement("span");
          bEl.className = "badge-bm";
          bEl.title = "Есть закладка";
          bEl.textContent = "★";
          badges.appendChild(bEl);
        }
        if (isRead) {
          var rEl = document.createElement("span");
          rEl.className = "badge-read";
          rEl.textContent = "прочитано ✓";
          badges.appendChild(rEl);
        } else if (pr >= 0.08) {
          var pEl = document.createElement("span");
          pEl.className = "badge-read";
          pEl.textContent = Math.round(pr * 100) + "%";
          badges.appendChild(pEl);
        }
      }
      var cBar = cards[ci].querySelector(".card-bar");
      if (cBar) {
        cBar.style.width = (isRead ? 100 : Math.round(pr * 100)) + "%";
      }
    }

    var statRead = document.getElementById("stat-read");
    var statMeter = document.getElementById("stat-meter");
    if (statRead) statRead.textContent = readCount + " из " + TOTAL_READING;
    if (statMeter) statMeter.style.width = Math.round((readCount / TOTAL_READING) * 100) + "%";

    /* Список закладок и сохранённых цитат */
    var mineBox = document.getElementById("mine");
    var bmWrap = document.getElementById("bm-wrap");
    var bmList = document.getElementById("bm-list");
    var qWrap = document.getElementById("q-wrap");
    var qList = document.getElementById("q-list");

    function renderMine() {
      if (!mineBox) return;
      var bms = readJSON("bm", {});
      var qs = readJSON("quotes", {});
      var bKeys = Object.keys(bms);
      var qKeys = Object.keys(qs);
      mineBox.hidden = bKeys.length === 0 && qKeys.length === 0;

      if (bmWrap && bmList) {
        bmWrap.hidden = bKeys.length === 0;
        bmList.innerHTML = "";
        bKeys.forEach(function (k) {
          var it = bms[k];
          var li = document.createElement("li");
          var posPct = Math.round((it.pos || 0) * 100);
          var url = esc(k) + ".html" + (it.pos > 0.02 ? "#pos=" + encodeURIComponent(it.pos) : "");
          li.innerHTML =
            '<div class="bm-main">' +
            '<a href="' + url + '">' + esc(it.title) + "</a>" +
            '<span class="bm-meta">' + posPct + "%</span>" +
            (it.note ? '<p class="bm-note">' + esc(it.note) + "</p>" : "") +
            "</div>" +
            '<button type="button" class="bm-del" data-del-bm="' + esc(k) + '">Удалить</button>';
          bmList.appendChild(li);
        });
      }

      if (qWrap && qList) {
        qWrap.hidden = qKeys.length === 0;
        qList.innerHTML = "";
        qKeys.forEach(function (k) {
          var it = qs[k];
          var li = document.createElement("li");
          var qt = String(it.text || "").trim();
          var qDisp = (qt.charAt(0) === "«" && qt.charAt(qt.length - 1) === "»") ? qt : ("«" + qt + "»");
          li.innerHTML =
            '<div class="bm-main">' +
            '<p class="bm-note" style="margin:0 0 .2rem">' + esc(qDisp) + "</p>" +
            '<a href="' + esc(it.slug) + '.html" style="font-size:.8rem;color:var(--accent)">' + esc(it.title) + " →</a>" +
            "</div>" +
            '<button type="button" class="bm-del" data-del-q="' + esc(k) + '">Удалить</button>';
          qList.appendChild(li);
        });
      }
    }

    if (mineBox) {
      mineBox.addEventListener("click", function (e) {
        var db = e.target.getAttribute && e.target.getAttribute("data-del-bm");
        if (db) {
          var bms = readJSON("bm", {});
          delete bms[db];
          set("bm", JSON.stringify(bms));
          var star = document.querySelector('.toc a[data-slug="' + db + '"] .badge-bm');
          if (star) star.remove();
          renderMine();
          return;
        }
        var dq = e.target.getAttribute && e.target.getAttribute("data-del-q");
        if (dq) {
          var qs = readJSON("quotes", {});
          delete qs[dq];
          set("quotes", JSON.stringify(qs));
          renderMine();
        }
      });
      renderMine();
    }

    /* Фильтр оглавления по частям */
    var chips = document.querySelectorAll(".toc .chip[data-filter]");
    var groups = document.querySelectorAll(".toc-group[data-group]");
    for (var j = 0; j < chips.length; j++) {
      chips[j].addEventListener("click", function (e) {
        var f = e.currentTarget.getAttribute("data-filter");
        for (var a = 0; a < chips.length; a++) {
          chips[a].setAttribute("aria-pressed", chips[a] === e.currentTarget ? "true" : "false");
        }
        for (var b = 0; b < groups.length; b++) {
          groups[b].hidden = !(f === "all" || groups[b].getAttribute("data-group") === f);
        }
      });
    }
  }

  /* ---------- Фильтрация на справочных страницах (Герои, Словарь) ---------- */
  var filterInput = document.getElementById("ref-filter");
  var refChips = document.querySelectorAll("[data-ref-group]");
  var refSections = document.querySelectorAll(".ref-section[data-group]");
  var refEmpty = document.getElementById("ref-empty");
  if (refSections.length > 0 && (filterInput || refChips.length > 0)) {
    var activeGroup = "all";
    var applyRefFilter = function () {
      var q = filterInput ? filterInput.value.trim().toLowerCase() : "";
      var visibleTotal = 0;
      for (var i = 0; i < refSections.length; i++) {
        var sec = refSections[i];
        var gMatch = activeGroup === "all" || sec.getAttribute("data-group") === activeGroup;
        var entries = sec.querySelectorAll(".entry");
        var secVisible = 0;
        for (var e = 0; e < entries.length; e++) {
          var show = gMatch && (!q || entries[e].textContent.toLowerCase().indexOf(q) !== -1);
          entries[e].hidden = !show;
          if (show) secVisible++;
        }
        sec.hidden = secVisible === 0;
        visibleTotal += secVisible;
      }
      if (refEmpty) refEmpty.hidden = visibleTotal > 0;
    };

    if (filterInput) filterInput.addEventListener("input", applyRefFilter);
    for (var rc = 0; rc < refChips.length; rc++) {
      refChips[rc].addEventListener("click", function (ev) {
        activeGroup = ev.currentTarget.getAttribute("data-ref-group");
        for (var x = 0; x < refChips.length; x++) {
          refChips[x].setAttribute("aria-pressed", refChips[x] === ev.currentTarget ? "true" : "false");
        }
        applyRefFilter();
      });
    }
  }

  /* ---------- Интерактивная карта маршрута (marshrut.html) ---------- */
  var stopsData = window.HOD_ROUTE_STOPS;
  var stopDetail = document.getElementById("stop-detail");
  if (stopsData && stopsData.length && stopDetail) {
    var curStop = 0;
    var selectStop = function (idx) {
      if (idx < 0) idx = stopsData.length - 1;
      if (idx >= stopsData.length) idx = 0;
      curStop = idx;
      var st = stopsData[idx];
      var pins = document.querySelectorAll("[data-stop-idx]");
      for (var i = 0; i < pins.length; i++) {
        var on = parseInt(pins[i].getAttribute("data-stop-idx"), 10) === idx;
        pins[i].setAttribute("aria-pressed", on ? "true" : "false");
      }
      stopDetail.innerHTML =
        "<div>" +
        '<span class="stop-k">Точка ' + (idx + 1) + " из " + stopsData.length + " · " + esc(st.stage) + "</span>" +
        "<h2>" + esc(st.title) + "</h2>" +
        '<p class="stop-proto"><strong>Реальный прототип:</strong> ' + esc(st.proto) + " · <strong>Ориентир:</strong> " + esc(st.dist) + "</p>" +
        '<p class="stop-desc">' + esc(st.desc) + "</p>" +
        "</div>" +
        '<div class="stop-nav">' +
        '<a class="btn main sm" href="' + esc(st.url) + '">Читать эпизод →</a>' +
        '<div class="stop-arrows">' +
        '<button type="button" class="btn sm" id="stop-prev" aria-label="Предыдущая точка">← Назад</button>' +
        '<button type="button" class="btn sm" id="stop-next" aria-label="Следующая точка">Далее →</button>' +
        "</div>" +
        "</div>";
      var prevB = document.getElementById("stop-prev");
      var nextB = document.getElementById("stop-next");
      if (prevB) prevB.addEventListener("click", function () { selectStop(curStop - 1); });
      if (nextB) nextB.addEventListener("click", function () { selectStop(curStop + 1); });
    };

    document.addEventListener("click", function (e) {
      var el = e.target.closest ? e.target.closest("[data-stop-idx]") : null;
      if (el) selectStop(parseInt(el.getAttribute("data-stop-idx"), 10) || 0);
    });
    document.addEventListener("keydown", function (e) {
      var el = e.target.closest ? e.target.closest(".m-stop[data-stop-idx]") : null;
      if (el && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        selectStop(parseInt(el.getAttribute("data-stop-idx"), 10) || 0);
      }
    });
    selectStop(0);
  }

  /* ---------- Управление данными на странице «О повести» ---------- */
  var dataSummary = document.getElementById("data-summary");
  var exportBtn = document.getElementById("export-notes");
  var resetBtn = document.getElementById("reset-data");
  if (dataSummary) {
    var refreshSummary = function () {
      var rc = Object.keys(readJSON("read", {})).length;
      var bc = Object.keys(readJSON("bm", {})).length;
      var qc = Object.keys(readJSON("quotes", {})).length;
      dataSummary.textContent =
        "Сейчас в этом браузере сохранено: прочитано глав — " + rc + " из " + TOTAL_READING +
        ", закладок — " + bc + ", сохранённых цитат — " + qc +
        ". Все сведения хранятся только на вашем устройстве и никуда не отправляются.";
    };
    refreshSummary();

    if (exportBtn) {
      exportBtn.addEventListener("click", function () {
        var bms = readJSON("bm", {});
        var qs = readJSON("quotes", {});
        var lines = ["Джозеф Конрад — «Сердце тьмы»", "Закладки и сохранённые цитаты", ""];
        var bk = Object.keys(bms);
        lines.push("ЗАКЛАДКИ (" + bk.length + "):");
        if (!bk.length) lines.push("  — нет");
        bk.forEach(function (k) {
          var it = bms[k];
          lines.push("• " + it.title + " (" + Math.round((it.pos || 0) * 100) + "%)");
          if (it.note) lines.push("  Заметка: " + it.note);
        });
        lines.push("");
        var qk = Object.keys(qs);
        lines.push("ЦИТАТЫ (" + qk.length + "):");
        if (!qk.length) lines.push("  — нет");
        qk.forEach(function (k) {
          var it = qs[k];
          lines.push("«" + it.text + "» — " + it.title);
          lines.push("");
        });
        var blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = "serdtse-tmy-zametki.txt";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        toast("Файл с заметками скачан");
      });
    }

    if (resetBtn) {
      var armed = false;
      var armTimer = null;
      resetBtn.addEventListener("click", function () {
        if (!armed) {
          armed = true;
          resetBtn.textContent = "Нажмите ещё раз для сброса";
          clearTimeout(armTimer);
          armTimer = setTimeout(function () {
            armed = false;
            resetBtn.textContent = "Сбросить прогресс и закладки";
          }, 4000);
          return;
        }
        ["last", "read", "prog", "bm", "quotes"].forEach(del);
        armed = false;
        resetBtn.textContent = "Сбросить прогресс и закладки";
        refreshSummary();
        toast("Прогресс чтения и закладки очищены");
      });
    }
  }

  /* ---------- Горячие клавиши ---------- */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeFn();
      closeAa();
      closeMobileNav();
      closeDrawer();
      closeSearch();
      return;
    }

    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var tag = e.target && e.target.tagName;
    var inField = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target && e.target.isContentEditable);

    if (e.key === "/" && !inField) {
      e.preventDefault();
      openSearch();
      return;
    }

    if (inField || e.shiftKey) return;
    if ((searchModal && !searchModal.hidden) || (drawer && !drawer.hidden)) return;

    if (isReading) {
      var rel = e.key === "ArrowRight" ? "next" : e.key === "ArrowLeft" ? "prev" : null;
      if (rel) {
        var link = document.querySelector('.pager a[rel="' + rel + '"]');
        if (link) window.location.href = link.getAttribute("href");
      }
    }
  });
})();
