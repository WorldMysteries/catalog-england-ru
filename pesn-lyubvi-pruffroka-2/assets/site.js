/* =========================================================
   Prufrock — shared behaviour (vanilla JS, no dependencies)
   ========================================================= */
(function () {
  "use strict";

  var root = document.documentElement;
  var THEME_KEY = "prufrock-theme";
  var SIZE_KEY = "prufrock-fontsize";
  var THEMES = ["dark", "light", "sepia"];

  /* ---------- storage helpers ---------- */
  function get(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function set(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* private mode */ }
  }

  /* ---------- theme ---------- */
  function applyTheme(theme, persist) {
    if (THEMES.indexOf(theme) === -1) { theme = "dark"; }
    root.setAttribute("data-theme", theme);
    if (persist) { set(THEME_KEY, theme); }
    var buttons = document.querySelectorAll("[data-theme-set]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].classList.toggle("is-active", buttons[i].getAttribute("data-theme-set") === theme);
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme === "dark" ? "#0c0b0a" : theme === "sepia" ? "#f2e8d5" : "#f8f4ea");
    }
  }

  /* ---------- font size ---------- */
  var SIZES = [0.94, 1, 1.07];
  function applySize(index, persist) {
    if (typeof index !== "number" || index < 0 || index > SIZES.length - 1) { index = 1; }
    root.style.fontSize = (16 * SIZES[index]) + "px";
    var label = document.querySelector("[data-font-label]");
    if (label) { label.textContent = Math.round(SIZES[index] * 100) + "%"; }
    if (persist) { set(SIZE_KEY, String(index)); }
  }

  /* ---------- scroll progress + back to top ---------- */
  var bar = document.getElementById("progress");
  var toTop = document.querySelector(".to-top");
  var ticking = false;

  function onScroll() {
    var height = document.documentElement.scrollHeight - window.innerHeight;
    var progress = height > 0 ? Math.min(1, Math.max(0, window.scrollY / height)) : 0;
    if (bar) { bar.style.width = (progress * 100).toFixed(2) + "%"; }
    if (toTop) { toTop.classList.toggle("is-visible", window.scrollY > 700); }
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- mobile navigation ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (event) {
      if (event.target.tagName === "A") {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- active page in main nav ---------- */
  function fileName(urlPath) {
    var clean = String(urlPath).split("#")[0].split("?")[0];
    if (clean.charAt(clean.length - 1) === "/") { clean += "index.html"; }
    var parts = clean.split("/");
    return parts[parts.length - 1] || "index.html";
  }
  var currentFile = fileName(window.location.pathname);
  var links = document.querySelectorAll(".nav a[href]");
  for (var j = 0; j < links.length; j++) {
    var href = links[j].getAttribute("href");
    try {
      var url = new URL(href, window.location.href);
      if (fileName(url.pathname) === currentFile) { links[j].classList.add("is-active"); }
    } catch (e) { /* ignore malformed href */ }
  }

  /* ---------- reading time ---------- */
  var article = document.querySelector(".article-body");
  if (article) {
    var words = (article.textContent || "").trim().split(/\s+/).length;
    var minutes = Math.max(1, Math.round(words / 190));
    var slots = document.querySelectorAll("[data-reading-time]");
    for (var k = 0; k < slots.length; k++) {
      slots[k].textContent = "≈ " + minutes + " мин чтения";
    }
  }

  /* ---------- reveal on scroll ---------- */
  var revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealItems.length) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    for (var m = 0; m < revealItems.length; m++) { revealObserver.observe(revealItems[m]); }
  } else {
    for (var n = 0; n < revealItems.length; n++) { revealItems[n].classList.add("is-in"); }
  }

  /* ---------- table of contents highlighting ---------- */
  var tocLinks = document.querySelectorAll(".toc a[href^='#']");
  if (tocLinks.length && "IntersectionObserver" in window) {
    var sections = [];
    for (var t = 0; t < tocLinks.length; t++) {
      var id = tocLinks[t].getAttribute("href").slice(1);
      var target = document.getElementById(id);
      if (target) { sections.push(target); }
    }
    var tocObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        for (var l = 0; l < tocLinks.length; l++) {
          tocLinks[l].classList.toggle("is-active", tocLinks[l].getAttribute("href") === "#" + entry.target.id);
        }
      });
    }, { rootMargin: "-88px 0px -70% 0px", threshold: 0 });
    sections.forEach(function (section) { tocObserver.observe(section); });
  }

  /* ---------- glossary / search filters ---------- */
  var filter = document.querySelector("[data-filter]");
  if (filter) {
    var scope = document.querySelector(filter.getAttribute("data-filter"));
    var items = scope ? scope.querySelectorAll("[data-term]") : [];
    var empty = document.querySelector(".empty-note");
    filter.addEventListener("input", function () {
      var query = filter.value.trim().toLowerCase();
      var visible = 0;
      for (var i = 0; i < items.length; i++) {
        var match = items[i].textContent.toLowerCase().indexOf(query) !== -1;
        items[i].hidden = !match;
        if (match) { visible++; }
      }
      if (empty) { empty.classList.toggle("is-visible", visible === 0); }
    });
  }

  /* ---------- boot ---------- */
  var savedTheme = get(THEME_KEY);
  applyTheme(savedTheme || "dark", false);
  applySize(parseInt(get(SIZE_KEY), 10) || 1, false);

  document.addEventListener("click", function (event) {
    var themeButton = event.target.closest("[data-theme-set]");
    if (themeButton) { applyTheme(themeButton.getAttribute("data-theme-set"), true); }

    var sizeButton = event.target.closest("[data-font-step]");
    if (sizeButton) {
      var current = parseInt(get(SIZE_KEY), 10);
      if (isNaN(current)) { current = 1; }
      var step = parseInt(sizeButton.getAttribute("data-font-step"), 10);
      applySize(Math.min(SIZES.length - 1, Math.max(0, current + step)), true);
    }

    var reset = event.target.closest("[data-reset]");
    if (reset) {
      root.style.fontSize = "16px";
      applySize(1, true);
    }
  });
})();
