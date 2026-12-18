/* «Ода греческой вазе» — поведение читального издания. Чистый JS. */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var KEY = "ode.prefs.v1";
  var POS = "ode.pos.v1";

  var prefs = { theme: "clay", size: "m", en: null };
  try {
    var raw = localStorage.getItem(KEY);
    if (raw) prefs = Object.assign(prefs, JSON.parse(raw));
  } catch (e) {}

  function savePrefs() {
    try {
      localStorage.setItem(KEY, JSON.stringify(prefs));
    } catch (e) {}
  }

  /* ---------- настройки оформления ---------- */
  function apply() {
    root.setAttribute("data-theme", prefs.theme);
    root.setAttribute("data-size", prefs.size);
    var en = prefs.en;
    if (!en) en = window.innerWidth >= 1024 ? "on" : "off";
    root.setAttribute("data-en", en);

    doc.querySelectorAll("[data-set-theme]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.setTheme === prefs.theme));
    });
    doc.querySelectorAll("[data-set-size]").forEach(function (b) {
      b.setAttribute(
        "aria-pressed",
        String(
          (b.dataset.setSize === "s" && prefs.size === "s") ||
            (b.dataset.setSize === "l" && prefs.size === "l")
        )
      );
    });
    var enBtn = doc.querySelector("[data-toggle-en]");
    if (enBtn) {
      enBtn.setAttribute("aria-pressed", String(en === "on"));
      enBtn.textContent = en === "on" ? "EN · вкл" : "EN · выкл";
    }
  }

  doc.addEventListener("click", function (ev) {
    var t = ev.target.closest ? ev.target.closest("[data-set-theme],[data-set-size],[data-toggle-en]") : null;
    if (!t) return;
    if (t.dataset.setTheme) prefs.theme = t.dataset.setTheme;
    if (t.dataset.setSize) prefs.size = t.dataset.setSize;
    if (t.hasAttribute("data-toggle-en")) {
      prefs.en = root.getAttribute("data-en") === "on" ? "off" : "on";
    }
    savePrefs();
    apply();
  });

  /* ---------- полоса прогресса чтения ---------- */
  var prog = doc.querySelector(".prog");
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var h = doc.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
      if (prog) prog.style.width = (p * 100).toFixed(2) + "%";
      spy();
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  /* ---------- проявление строф и блоков ---------- */
  var revealables = doc.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("is-in");
            io.unobserve(en.target);
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0 }
    );
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- боковое оглавление: текущий раздел ---------- */
  var railLinks = Array.prototype.slice.call(doc.querySelectorAll(".rail a[href^='#']"));
  var targets = railLinks
    .map(function (a) {
      var el = doc.getElementById(a.getAttribute("href").slice(1));
      return el ? { a: a, el: el } : null;
    })
    .filter(Boolean);

  function spy() {
    if (!targets.length) return;
    var y = window.scrollY + window.innerHeight * 0.28;
    var cur = targets[0];
    for (var i = 0; i < targets.length; i++) {
      if (targets[i].el.offsetTop <= y) cur = targets[i];
    }
    targets.forEach(function (t) {
      t.a.classList.toggle("is-here", t === cur);
    });
  }

  /* ---------- закладка: запомнить место и предложить продолжить ---------- */
  var page = location.pathname.split("/").pop() || "index.html";
  var resume = doc.querySelector("[data-resume]");
  if (resume) {
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(POS) || "null"); } catch (e) {}
    if (saved && saved.page === page && saved.y > 400) {
      var diff = Math.abs(saved.y - window.scrollY);
      if (diff > 600) {
        resume.hidden = false;
        var label = resume.querySelector("[data-resume-label]");
        if (label) label.textContent = saved.label || "ранее сохранённое место";
      }
    }
    resume.addEventListener("click", function () {
      var s = null;
      try { s = JSON.parse(localStorage.getItem(POS) || "null"); } catch (e) {}
      if (s && s.page === page) window.scrollTo({ top: s.y, behavior: "smooth" });
      resume.hidden = true;
    });
  }

  var markTimer;
  window.addEventListener(
    "scroll",
    function () {
      clearTimeout(markTimer);
      markTimer = setTimeout(function () {
        var heads = doc.querySelectorAll("[id]");
        var label = "";
        for (var i = 0; i < heads.length; i++) {
          var el = heads[i];
          if (el.classList.contains("skip")) continue;
          if (el.getBoundingClientRect().top < window.innerHeight * 0.35) {
            var t = (el.textContent || "").trim().replace(/\s+/g, " ");
            if (t && t.length < 90) label = t;
          }
        }
        try {
          localStorage.setItem(
            POS,
            JSON.stringify({ page: page, y: Math.round(window.scrollY), label: label })
          );
        } catch (e) {}
      }, 400);
    },
    { passive: true }
  );

  /* ---------- подсветка текущего пункта подвала ---------- */
  doc.querySelectorAll(".ftr__nav a").forEach(function (a) {
    var href = a.getAttribute("href");
    if (href === page || (page === "" && href === "index.html")) {
      a.setAttribute("aria-current", "page");
    }
  });

  apply();
  onScroll();
  spy();
})();
