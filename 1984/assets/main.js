/* ============================================================
   1984 · общая логика страницы (чистый JS, без зависимостей)
   ============================================================ */
(function () {
  "use strict";

  var html = document.documentElement;
  var THEMES = ["paper", "night", "sepia"];
  var THEME_LABEL = { paper: "Бума́га", night: "Полночь", sepia: "Пресс" };
  var SIZES = ["s", "m", "l", "xl"];
  var SIZE_LABEL = { s: "А−", m: "А", l: "А+", xl: "А++" };

  /* ---------- хранилище ---------- */
  function storeGet(key, fallback) {
    try {
      var v = localStorage.getItem(key);
      return v === null ? fallback : JSON.parse(v);
    } catch (e) { return fallback; }
  }
  function storeSet(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  /* ---------- тема ---------- */
  function applyTheme(t) {
    if (THEMES.indexOf(t) === -1) t = "paper";
    html.setAttribute("data-theme", t);
    storeSet("orwell-theme", t);
    var btn = document.getElementById("themeBtn");
    if (btn) btn.querySelector(".ctl-label").textContent = THEME_LABEL[t];
    var next = THEMES[(THEMES.indexOf(t) + 1) % THEMES.length];
    if (btn) btn.setAttribute("title", "Тема: " + THEME_LABEL[t] + " — переключить");
  }
  function cycleTheme() {
    var cur = html.getAttribute("data-theme") || "paper";
    var next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
    applyTheme(next);
    toast("Тема: " + THEME_LABEL[next]);
  }

  /* ---------- размер шрифта ---------- */
  function applySize(s) {
    if (SIZES.indexOf(s) === -1) s = "m";
    html.setAttribute("data-fs", s);
    storeSet("orwell-fs", s);
    var btn = document.getElementById("sizeBtn");
    if (btn) btn.querySelector(".ctl-label").textContent = SIZE_LABEL[s];
  }
  function cycleSize() {
    var cur = html.getAttribute("data-fs") || "m";
    var next = SIZES[(SIZES.indexOf(cur) + 1) % SIZES.length];
    applySize(next);
  }

  /* ---------- прогресс ---------- */
  var progressBar = document.getElementById("progressBar");
  function updateProgress() {
    if (!progressBar) return;
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
    progressBar.style.width = pct.toFixed(2) + "%";
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);

  /* ---------- выравнивание активной страницы ---------- */
  var navLinks = document.querySelectorAll(".main-nav a, .footer-col a, .chapter-nav a");
  var self = location.pathname.split("/").pop() || "index.html";
  navLinks.forEach(function (a) {
    var href = (a.getAttribute("href") || "").split("#")[0].split("/").pop();
    if (href === self && href !== "") a.classList.add("active");
  });

  /* ---------- scrollspy для TOC ---------- */
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll(".toc a"));
  var scrollTargets = tocLinks.map(function (a) {
    var id = a.getAttribute("href");
    return id && id.charAt(0) === "#" ? document.querySelector(id) : null;
  });
  if (tocLinks.length && scrollTargets.some(Boolean)) {
    var linkById = {};
    tocLinks.forEach(function (a) { linkById[a.getAttribute("href")] = a; });
    if ("IntersectionObserver" in window) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            tocLinks.forEach(function (a) { a.classList.remove("active"); });
            var link = linkById["#" + entry.target.id];
            if (link) link.classList.add("active");
          }
        });
      }, { rootMargin: "-30% 0px -55% 0px", threshold: 0 });
      scrollTargets.forEach(function (el) { if (el) spy.observe(el); });
    }
  }

  /* ---------- reveal ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("in"); io.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- закладки ---------- */
  var BM_KEY = "orwell-bookmarks";
  var drawer = document.getElementById("drawer");
  var overlay = document.getElementById("drawerOverlay");
  var drawerBody = document.getElementById("drawerBody");
  var drawerBtn = document.getElementById("bmBtn");
  var bmCount = document.getElementById("bmCount");

  function bookmarkKey() { return self; }
  function bookmarks() { return storeGet(BM_KEY, []); }

  function currentPageMeta() {
    var h1 = document.querySelector(".page-head h1, .hero h1");
    var kicker = document.querySelector(".kicker, .hero-kicker");
    return {
      href: self,
      title: h1 ? h1.textContent.trim().replace(/\s+/g, " ") : "Главная",
      kicker: kicker ? kicker.textContent.trim() : "1984"
    };
  }

  function syncBMUI() {
    var bm = bookmarks();
    if (bmCount) {
      var n = bm.length;
      bmCount.textContent = n ? String(n) : "";
      bmCount.style.display = n ? "inline-flex" : "none";
    }
    var inList = bm.some(function (b) { return b.href === bookmarkKey(); });
    if (drawerBtn) drawerBtn.dataset.saved = inList ? "true" : "false";
  }

  function renderDrawer() {
    if (!drawerBody) return;
    var bm = bookmarks();
    if (!bm.length) {
      drawerBody.innerHTML = '<div class="drawer-empty">Нет сохранённых мест<span class="big">Нажмите на закладку, чтобы отметить страницу</span></div>';
      return;
    }
    drawerBody.innerHTML = "";
    bm.forEach(function (b) {
      var item = document.createElement("div");
      item.className = "drawer-item";
      var a = document.createElement("a");
      a.href = b.href;
      var small = document.createElement("small");
      small.textContent = b.kicker || "1984";
      a.appendChild(small);
      a.appendChild(document.createTextNode(b.title));
      var rm = document.createElement("button");
      rm.className = "rm";
      rm.type = "button";
      rm.title = "Убрать закладку";
      rm.textContent = "×";
      rm.addEventListener("click", function () {
        storeSet(BM_KEY, bookmarks().filter(function (x) { return x.href !== b.href; }));
        syncBMUI(); renderDrawer();
        toast("Закладка удалена");
      });
      item.appendChild(a); item.appendChild(rm);
      drawerBody.appendChild(item);
    });
  }

  function openDrawer() {
    if (!drawer) return;
    renderDrawer();
    drawer.classList.add("open");
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove("open");
    overlay.classList.remove("open");
    document.body.style.overflow = "";
  }

  function toggleBookmark() {
    var bm = bookmarks();
    var meta = currentPageMeta();
    var existing = bm.find(function (b) { return b.href === meta.href; });
    if (existing) {
      storeSet(BM_KEY, bm.filter(function (x) { return x.href !== meta.href; }));
      toast("Закладка убрана");
    } else {
      bm.push(meta);
      storeSet(BM_KEY, bm);
      toast("Страница отмечена — <b>закладки</b>");
    }
    syncBMUI(); renderDrawer();
  }

  if (drawerBtn) {
    drawerBtn.addEventListener("click", function () {
      if (drawer.classList.contains("open")) return;
      toggleBookmark();
    });
  }

  /* drawer open/close via global button outside controls */
  var navBookmarkOpen = document.getElementById("bmOpenBtn");
  if (navBookmarkOpen) navBookmarkOpen.addEventListener("click", openDrawer);

  // bind every "BM" control: bookmark toggle + drawer opener
  document.querySelectorAll("[data-open-drawer]").forEach(function (el) {
    el.addEventListener("click", openDrawer);
  });
  document.querySelectorAll("[data-close-drawer]").forEach(function (el) {
    el.addEventListener("click", closeDrawer);
  });
  if (overlay) overlay.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeDrawer();
  });

  /* ---------- тост ---------- */
  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.innerHTML = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2400);
  }

  /* ---------- back-to-top ---------- */
  var toTop = document.getElementById("toTop");
  function syncToTop() {
    if (!toTop) return;
    if (window.scrollY > 520) toTop.classList.add("show");
    else toTop.classList.remove("show");
  }
  if (toTop) {
    toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
    window.addEventListener("scroll", syncToTop, { passive: true });
  }

  /* ---------- init ---------- */
  applyTheme(storeGet("orwell-theme", "paper"));
  applySize(storeGet("orwell-fs", "m"));
  syncBMUI();
  syncToTop();
  updateProgress();

  var themeBtn = document.getElementById("themeBtn");
  var sizeBtn = document.getElementById("sizeBtn");
  if (themeBtn) themeBtn.addEventListener("click", cycleTheme);
  if (sizeBtn) sizeBtn.addEventListener("click", cycleSize);

  // make bookmarks button also openable via count badge click
  var bmBadge = document.getElementById("bmOpenBtn");
  if (bmBadge) bmBadge.addEventListener("click", function () { openDrawer(); });
})();
