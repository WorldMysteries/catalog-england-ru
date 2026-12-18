/* ============================================================
   Саломея — Оскар Уайльд · читательские функции (чистый JS)
   Прогресс чтения, темы, размер шрифта, закладки, память позиции.
   Всё хранится в localStorage и работает автономно.
   ============================================================ */
(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var KEYS = {
    theme: "salome.theme",
    fs: "salome.fs",
    visited: "salome.visited",
    marks: "salome.bookmarks",
    pos: "salome.pos.",
    jump: "salome.pendingJump"
  };

  var EPISODES = ["terrasa", "pir", "tanets", "golova", "potseluy", "smert"];

  var TITLES = {
    index: "Оглавление",
    terrasa: "Эпизод 1 · Терраса дворца",
    pir: "Эпизод 2 · Пир у тетрарха",
    tanets: "Эпизод 3 · Танец семи покровов",
    golova: "Эпизод 4 · Голова пророка",
    potseluy: "Эпизод 5 · Поцелуй",
    smert: "Эпизод 6 · Смерть Саломеи",
    personazhi: "Персонажи",
    tsitaty: "Цитаты",
    istoriya: "О пьесе"
  };

  var THEMES = ["light", "sepia", "dark"];
  var THEME_ICONS = { light: "☀", sepia: "◐", dark: "☾" };
  var THEME_NAMES = { light: "Дневная тема", sepia: "Сепия", dark: "Ночная тема" };

  var FONT_STEPS = [0.92, 1, 1.08, 1.17, 1.28];

  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function readJSON(k) { var v = read(k); if (!v) return null; try { return JSON.parse(v); } catch (e) { return null; } }

  var slug = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
  var isEpisode = EPISODES.indexOf(slug) !== -1;

  /* ---------- тема ---------- */
  var themeBtn = $("#themeBtn"), themeIcon = $("#themeIcon");
  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") || "light";
  }
  function paintTheme() {
    var t = currentTheme();
    if (themeIcon) themeIcon.textContent = THEME_ICONS[t] || "☀";
    if (themeBtn) themeBtn.title = THEME_NAMES[t] + " — нажмите, чтобы сменить";
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var t = currentTheme();
      var next = THEMES[(THEMES.indexOf(t) + 1) % THEMES.length];
      document.documentElement.setAttribute("data-theme", next);
      store(KEYS.theme, next);
      paintTheme();
    });
  }
  paintTheme();

  /* ---------- размер шрифта ---------- */
  var fontUp = $("#fontUp"), fontDown = $("#fontDown");
  function currentScale() {
    var v = parseFloat(read(KEYS.fs));
    if (isNaN(v)) v = 1;
    return v;
  }
  function nearestIndex(v) {
    var best = 0, bd = Infinity;
    for (var i = 0; i < FONT_STEPS.length; i++) {
      var d = Math.abs(FONT_STEPS[i] - v);
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }
  function setScale(v) {
    v = Math.min(FONT_STEPS[FONT_STEPS.length - 1], Math.max(FONT_STEPS[0], v));
    document.documentElement.style.setProperty("--read-scale", v);
    store(KEYS.fs, String(v));
  }
  if (fontUp) fontUp.addEventListener("click", function () {
    setScale(FONT_STEPS[Math.min(FONT_STEPS.length - 1, nearestIndex(currentScale()) + 1)]);
  });
  if (fontDown) fontDown.addEventListener("click", function () {
    setScale(FONT_STEPS[Math.max(0, nearestIndex(currentScale()) - 1)]);
  });

  /* ---------- прогресс прокрутки страницы ---------- */
  var bar = $("#progressBar");
  var toTop = $("#toTop");
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var h = document.documentElement;
      var max = h.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (bar) bar.style.width = (p * 100).toFixed(2) + "%";
      if (toTop) toTop.classList.toggle("show", window.scrollY > 700);
      savePos();
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- память позиции чтения ---------- */
  var saveTimer = null;
  function savePos() {
    if (saveTimer) return;
    saveTimer = setTimeout(function () {
      saveTimer = null;
      if (window.scrollY > 60) store(KEYS.pos + slug, String(Math.round(window.scrollY)));
    }, 400);
  }
  function restorePos() {
    var jump = readJSON(KEYS.jump);
    if (jump && jump.page === slug) {
      try { localStorage.removeItem(KEYS.jump); } catch (e) {}
      window.setTimeout(function () { window.scrollTo(0, jump.y || 0); }, 60);
      return;
    }
    var y = parseInt(read(KEYS.pos + slug), 10);
    if (y > 60) window.setTimeout(function () { window.scrollTo(0, y); }, 60);
  }

  /* ---------- время чтения ---------- */
  function readingTime() {
    var root = document.querySelector("[data-read-target]") || $("main");
    if (!root) return 0;
    var text = root.textContent || "";
    var words = text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 170));
  }
  $$("[data-reading-time]").forEach(function (el) {
    el.textContent = "≈ " + readingTime() + " мин чтения";
  });

  /* ---------- прочитанные эпизоды ---------- */
  var visited = readJSON(KEYS.visited) || [];
  if (isEpisode && visited.indexOf(slug) === -1) {
    visited.push(slug);
    store(KEYS.visited, JSON.stringify(visited));
  }
  function episodeProgress() {
    var n = EPISODES.filter(function (e) { return visited.indexOf(e) !== -1; }).length;
    return { n: n, total: EPISODES.length };
  }
  function paintProgress() {
    var p = episodeProgress();
    var pct = Math.round((p.n / p.total) * 100);
    var txt = $("#bpText"), pctEl = $("#bpPct"), barEl = $("#bpBar");
    if (txt) txt.innerHTML = "Прочитано эпизодов: <strong>" + p.n + " из " + p.total + "</strong>";
    if (pctEl) pctEl.textContent = pct + "%";
    if (barEl) barEl.style.width = pct + "%";
    $$("#tocCards .card").forEach(function (c) {
      var ep = c.getAttribute("data-ep");
      var done = ep && visited.indexOf(ep) !== -1;
      c.classList.toggle("read", !!done);
      var d = $(".done", c);
      if (d) d.hidden = !done;
    });
    var cont = $("#continueBtn");
    if (cont) {
      var next = EPISODES.filter(function (e) { return visited.indexOf(e) === -1; })[0];
      if (p.n > 0 && next) {
        cont.hidden = false;
        cont.setAttribute("href", next + ".html");
        cont.textContent = "Продолжить: эпизод " + (EPISODES.indexOf(next) + 1);
      } else {
        cont.hidden = true;
      }
    }
  }
  paintProgress();

  /* ---------- активная ссылка навигации ---------- */
  var navSlug = (slug === "index" || isEpisode) ? "index" : slug;
  $$(".site-nav a").forEach(function (a) {
    a.classList.toggle("active", a.getAttribute("data-nav") === navSlug);
  });

  /* ---------- мобильное меню ---------- */
  var navToggle = $("#navToggle"), siteNav = $("#siteNav");
  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      var open = siteNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("a", siteNav).forEach(function (a) {
      a.addEventListener("click", function () { siteNav.classList.remove("open"); });
    });
  }

  /* ---------- «наверх» ---------- */
  if (toTop) toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------- закладки ---------- */
  var bmPanel = $("#bmPanel"), bmList = $("#bmList"), bmEmpty = $("#bmEmpty"),
      bmCount = $("#bmCount"), scrim = $("#scrim"),
      bmAdd = $("#bmAdd"), bmToggle = $("#bmToggle"), bmClose = $("#bmClose");

  function getMarks() { return readJSON(KEYS.marks) || []; }
  function setMarks(m) { store(KEYS.marks, JSON.stringify(m)); }

  function snippetAt() {
    var els = $$(".prose p, .prose h2, .prose blockquote, .prose li, .hero-lede, .card p, .sec-lede");
    var y = window.scrollY + 150, best = null;
    for (var i = 0; i < els.length; i++) {
      var top = els[i].getBoundingClientRect().top + window.scrollY;
      if (top <= y) best = els[i]; else break;
    }
    var t = best ? best.textContent : document.title;
    return t.replace(/\s+/g, " ").trim().slice(0, 150);
  }

  function paintMarks() {
    var marks = getMarks();
    if (bmCount) {
      bmCount.hidden = marks.length === 0;
      bmCount.textContent = String(marks.length);
    }
    if (!bmList) return;
    bmList.innerHTML = "";
    if (bmEmpty) bmEmpty.style.display = marks.length ? "none" : "";
    marks.slice().reverse().forEach(function (m, revIdx) {
      var idx = marks.length - 1 - revIdx;
      var li = document.createElement("li");
      li.className = "bm-item";
      var a = document.createElement("a");
      a.href = m.page + ".html";
      a.addEventListener("click", function (ev) {
        ev.preventDefault();
        store(KEYS.jump, JSON.stringify({ page: m.page, y: m.y }));
        location.href = m.page + ".html";
      });
      var pg = document.createElement("div");
      pg.className = "bm-page";
      pg.textContent = TITLES[m.page] || m.page;
      var tx = document.createElement("div");
      tx.className = "bm-text";
      tx.textContent = m.text || "";
      a.appendChild(pg); a.appendChild(tx);
      var del = document.createElement("button");
      del.className = "bm-del";
      del.title = "Удалить закладку";
      del.setAttribute("aria-label", "Удалить закладку");
      del.textContent = "✕";
      del.addEventListener("click", function () {
        var ms = getMarks();
        ms.splice(idx, 1);
        setMarks(ms);
        paintMarks();
      });
      li.appendChild(a); li.appendChild(del);
      bmList.appendChild(li);
    });
  }

  function openPanel(open) {
    if (!bmPanel) return;
    bmPanel.classList.toggle("open", open);
    bmPanel.setAttribute("aria-hidden", open ? "false" : "true");
    if (scrim) scrim.classList.toggle("show", open);
  }

  if (bmAdd) bmAdd.addEventListener("click", function () {
    var marks = getMarks();
    var y = Math.round(window.scrollY);
    var dupe = marks.findIndex(function (m) { return m.page === slug && Math.abs(m.y - y) < 60; });
    var item = {
      page: slug,
      y: y,
      text: snippetAt(),
      at: Date.now()
    };
    if (dupe !== -1) marks[dupe] = item; else marks.push(item);
    setMarks(marks);
    paintMarks();
    bmAdd.textContent = "✓";
    setTimeout(function () { bmAdd.textContent = "⚑"; }, 1200);
    openPanel(true);
  });
  if (bmToggle) bmToggle.addEventListener("click", function () {
    openPanel(!bmPanel.classList.contains("open"));
  });
  if (bmClose) bmClose.addEventListener("click", function () { openPanel(false); });
  if (scrim) scrim.addEventListener("click", function () { openPanel(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") openPanel(false);
  });
  paintMarks();

  /* ---------- копирование цитат ---------- */
  $$(".copy-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var card = btn.closest(".qcard");
      var tr = card ? $(".tr", card) : null;
      var cite = card ? $("cite", card) : null;
      var text = ((tr ? tr.textContent : "") + (cite ? " — " + cite.textContent : "")).trim();
      function done() {
        btn.textContent = "Скопировано ✓";
        btn.classList.add("copied");
        setTimeout(function () {
          btn.textContent = "Копировать";
          btn.classList.remove("copied");
        }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallback(); });
      } else { fallback(); }
      function fallback() {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(ta);
        done();
      }
    });
  });

  /* ---------- старт ---------- */
  restorePos();
  onScroll();
})();
