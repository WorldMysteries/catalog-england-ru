/* site.js — общее поведение для всех страниц издания */
(function () {
  "use strict";

  var root = document.documentElement;

  /* ---------- Тема ---------- */
  var THEME_KEY = "rj:theme";
  function setTheme(t) {
    root.setAttribute("data-theme", t);
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
    document.querySelectorAll("[data-theme-toggle]").forEach(function (b) {
      b.setAttribute("aria-label", t === "night" ? "Включить дневной режим" : "Включить ночной режим");
      b.innerHTML = t === "night" ? sunSVG() : moonSVG();
      b.setAttribute("aria-pressed", String(t === "night"));
    });
  }
  function moonSVG() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5Z"/></svg>';
  }
  function sunSVG() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/></svg>';
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-theme-toggle]");
    if (!b) return;
    setTheme(root.getAttribute("data-theme") === "night" ? "paper" : "night");
  });
  setTheme(root.getAttribute("data-theme") || "paper");

  /* ---------- Мобильное меню ---------- */
  var burger = document.querySelector("[data-burger]");
  if (burger) {
    burger.addEventListener("click", function () {
      var open = document.body.classList.toggle("menu-open");
      burger.setAttribute("aria-expanded", String(open));
    });
  }

  /* ---------- Прогресс прокрутки ---------- */
  var bar = document.querySelector(".progress i");
  var readmeterFill = document.querySelector(".readmeter .bar i");
  var readmeterText = document.querySelector(".readmeter .pct");
  var docEl = document.scrollingElement || root;

  function onScroll() {
    var max = docEl.scrollHeight - docEl.clientHeight;
    var p = max > 0 ? Math.min(100, Math.max(0, (docEl.scrollTop / max) * 100)) : 0;
    if (bar) bar.style.width = p.toFixed(1) + "%";
    if (readmeterFill) readmeterFill.style.width = p.toFixed(1) + "%";
    if (readmeterText) readmeterText.textContent = Math.round(p) + " % прочитано";
  }
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { onScroll(); ticking = false; });
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- Появление при прокрутке ---------- */
  var revealables = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealables.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var d = en.target.getAttribute("data-delay");
          en.target.style.transitionDelay = d ? d + "ms" : "0ms";
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Бегущая строка: удваиваем содержимое ---------- */
  document.querySelectorAll(".ticker-track").forEach(function (t) {
    if (t.dataset.dup) return;
    t.innerHTML += t.innerHTML;
    t.dataset.dup = "1";
  });

  /* ---------- Счётчики ---------- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    var dur = 1100, start = performance.now();
    function step(now) {
      var k = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window && counters.length) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { animateCount(en.target); co.unobserve(en.target); }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (c) { co.observe(c); });
  }

  /* ---------- Полоски-меры (реплики) ---------- */
  var meters = document.querySelectorAll(".lines-meter .bar i");
  if ("IntersectionObserver" in window && meters.length) {
    var mo = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.style.width = (el.getAttribute("data-w") || "0") + "%";
        mo.unobserve(el);
      });
    }, { threshold: 0.3 });
    meters.forEach(function (m) { mo.observe(m); });
  }

  /* ---------- Год в подвале ---------- */
  var y = document.querySelector("[data-year]");
  if (y) y.textContent = new Date().getFullYear();

  /* ---------- Клавиши: t — тема ---------- */
  document.addEventListener("keydown", function (e) {
    if (e.target.matches("input, textarea")) return;
    if (e.key === "t" || e.key === "T" || e.key === "е" || e.key === "Е") {
      setTheme(root.getAttribute("data-theme") === "night" ? "paper" : "night");
    }
  });
})();
