/* reader.js — инструменты читателя: кегль, интерлиньяж, ширина полосы,
   номерация строк, оглавление со скролл-шпионом, закладка, перенос между актами */
(function () {
  "use strict";

  var root = document.documentElement;
  var LS = {
    size: "rj:size",
    width: "rj:width",
    lines: "rj:lines",
    pos: "rj:pos:",
    read: "rj:read"
  };
  var act = document.body.getAttribute("data-act") || "0";

  function get(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* ---------- Кегль ---------- */
  var sizes = ["s", "m", "l", "xl"];
  var size = get(LS.size, "m");
  if (sizes.indexOf(size) < 0) size = "m";
  root.setAttribute("data-size", size);

  function bump(dir) {
    var i = Math.min(sizes.length - 1, Math.max(0, sizes.indexOf(size) + dir));
    size = sizes[i];
    root.setAttribute("data-size", size);
    put(LS.size, size);
    syncSize();
  }
  function syncSize() {
    document.querySelectorAll("[data-size-value]").forEach(function (el) {
      el.textContent = { s: "малый", m: "обычный", l: "крупный", xl: "очень крупный" }[size];
    });
    document.querySelectorAll("[data-size-reset]").forEach(function (el) {
      el.setAttribute("aria-pressed", String(size === "m"));
    });
  }

  /* ---------- Ширина полосы ---------- */
  var width = get(LS.width, "normal");
  root.setAttribute("data-width", width);
  function syncWidth() {
    document.querySelectorAll("[data-width]").forEach(function (el) {
      el.setAttribute("aria-pressed", String(el.getAttribute("data-width") === width));
    });
  }

  /* ---------- Номерация стихов ---------- */
  var lines = get(LS.lines, "off");
  root.setAttribute("data-lines", lines);
  function syncLines() {
    document.querySelectorAll("[data-lines]").forEach(function (el) {
      el.setAttribute("aria-pressed", String(lines === "on"));
    });
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act-control]");
    if (!b) return;
    var cmd = b.getAttribute("data-act-control");
    if (cmd === "inc") bump(1);
    if (cmd === "dec") bump(-1);
    if (cmd === "reset") { size = "m"; root.setAttribute("data-size", size); put(LS.size, size); syncSize(); }
    if (cmd === "width") { width = b.getAttribute("data-width"); root.setAttribute("data-width", width); put(LS.width, width); syncWidth(); }
    if (cmd === "lines") {
      lines = lines === "on" ? "off" : "on";
      root.setAttribute("data-lines", lines);
      put(LS.lines, lines);
      syncLines();
    }
    if (cmd === "toc-open") document.body.classList.add("toc-open");
    if (cmd === "toc-close") document.body.classList.remove("toc-open");
    if (cmd === "mark-read") toggleRead();
  });
  syncSize(); syncWidth(); syncLines();

  /* ---------- Автономмерация стихов по действию ---------- */
  (function () {
    var n = 0;
    document.querySelectorAll('.verse-lines .v').forEach(function (v) {
      if (v.hasAttribute('lang')) return;
      v.setAttribute('data-n', ++n);
    });
    var total = document.querySelector('[data-line-total]');
    if (total) total.textContent = n + ' стиховых строк';
  })();


  /* ---------- Отметка «прочитано» ---------- */
  function readMap() {
    try { return JSON.parse(get(LS.read, "{}")); } catch (e) { return {}; }
  }
  function toggleRead() {
    var m = readMap();
    if (m[act]) delete m[act]; else m[act] = Date.now();
    put(LS.read, JSON.stringify(m));
    paintRead();
  }
  function paintRead() {
    var m = readMap();
    document.querySelectorAll("[data-mark]").forEach(function (el) {
      var a = el.getAttribute("data-mark");
      var on = !!m[a];
      el.classList.toggle("is-read", on);
      var box = el.querySelector("[data-mark-box]");
      if (box) box.textContent = on ? "✓ прочитано" : "отметить прочитанным";
    });
  }
  paintRead();

  /* ---------- Закладка: куда вернуться ---------- */
  function savePos() {
    var y = document.scrollingElement ? document.scrollingElement.scrollTop : root.scrollTop;
    put(LS.pos + act, String(Math.round(y)));
  }
  var st = 0;
  window.addEventListener("scroll", function () {
    clearTimeout(st);
    st = setTimeout(savePos, 400);
  }, { passive: true });

  window.addEventListener("load", function () {
    var anchor = location.hash;
    if (anchor) {
      var t = document.querySelector(anchor);
      if (t) { setTimeout(function () { t.scrollIntoView({ block: "start", behavior: "smooth" }); }, 60); return; }
    }
    var saved = parseInt(get(LS.pos + act, "0"), 10);
    if (saved > 260 && Math.abs(saved - (document.scrollingElement.scrollTop || 0)) > 120) {
      var banner = document.querySelector("[data-resume-banner]");
      if (banner) {
        banner.hidden = false;
        banner.querySelector("button").addEventListener("click", function () {
          window.scrollTo({ top: saved, behavior: "smooth" });
          banner.hidden = true;
        });
        banner.querySelector("[data-resume-dismiss]").addEventListener("click", function () { banner.hidden = true; });
        setTimeout(function () { banner.hidden = true; }, 12000);
      }
    }
  });

  /* ---------- Скролл-шпион оглавления ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".toc a[href^='#']"));
  var scenes = links.map(function (a) { return document.querySelector(a.getAttribute("href")); }).filter(Boolean);
  if ("IntersectionObserver" in window && scenes.length) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = "#" + en.target.id;
        links.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === id); });
      });
    }, { rootMargin: "-15% 0px -70% 0px", threshold: 0 });
    scenes.forEach(function (s) { so.observe(s); });
  }

  /* ---------- Клавиатура: ← / → между актами ---------- */
  var prev = document.querySelector("[data-kbd-prev]");
  var next = document.querySelector("[data-kbd-next]");
  document.addEventListener("keydown", function (e) {
    if (e.target.matches("input, textarea")) return;
    if (e.key === "ArrowRight" && next) location.href = next.href;
    if (e.key === "ArrowLeft" && prev) location.href = prev.href;
  });

  /* ---------- Ссылки на примечания: мягкий переход ---------- */
  document.querySelectorAll(".note-ref").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = b.getAttribute("href");
      var li = document.querySelector(id);
      if (!li) return;
      li.scrollIntoView({ behavior: "smooth", block: "center" });
      li.classList.add("flash");
      setTimeout(function () { li.classList.remove("flash"); }, 1800);
    });
  });
})();
