/* «На маяк» — читалка. Чистый JS, без зависимостей. */
(function () {
  "use strict";

  var body = document.body;
  var root = document.documentElement;
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------- тема, размер, ширина ---------- */
  function applyTheme(t) {
    if (["day", "dusk", "night"].indexOf(t) === -1) t = "day";
    body.dataset.theme = t;
    store.set("tol-theme", t);
    sync("[data-set-theme]", function (b) { return b.dataset.setTheme === t; });
  }
  function applyScale(s) {
    s = Math.min(1.35, Math.max(0.8, parseFloat(s) || 1));
    root.style.setProperty("--rscale", s);
    store.set("tol-scale", String(s));
    var out = document.getElementById("fsOut");
    if (out) out.textContent = Math.round(s * 100) + "%";
    var minus = document.getElementById("fsMinus");
    var plus = document.getElementById("fsPlus");
    if (minus) minus.disabled = s <= 0.8;
    if (plus) plus.disabled = s >= 1.35;
  }
  function applyWidth(w) {
    if (["narrow", "normal", "wide"].indexOf(w) === -1) w = "normal";
    var map = { narrow: "36em", normal: "42em", wide: "50em" };
    root.style.setProperty("--measure", map[w]);
    store.set("tol-width", w);
    sync("[data-set-width]", function (b) { return b.dataset.setWidth === w; });
  }
  function sync(sel, test) {
    Array.prototype.forEach.call(document.querySelectorAll(sel), function (b) {
      b.classList.toggle("on", test(b));
      b.setAttribute("aria-pressed", test(b) ? "true" : "false");
    });
  }

  applyTheme(store.get("tol-theme", "day"));
  applyScale(store.get("tol-scale", "1"));
  applyWidth(store.get("tol-width", "normal"));

  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-set-theme],[data-set-width],#fsMinus,#fsPlus") : null;
    if (!t) return;
    if (t.dataset && t.dataset.setTheme) applyTheme(t.dataset.setTheme);
    if (t.dataset && t.dataset.setWidth) applyWidth(t.dataset.setWidth);
    if (t.id === "fsMinus") applyScale((parseFloat(root.style.getPropertyValue("--rscale")) || 1) - 0.05);
    if (t.id === "fsPlus") applyScale((parseFloat(root.style.getPropertyValue("--rscale")) || 1) + 0.05);
  });

  /* ---------- прогресс чтения ---------- */
  var bar = document.getElementById("progress");
  function onScroll() {
    if (bar) {
      var h = root.scrollHeight - window.innerHeight;
      var p = h > 0 ? Math.min(1, Math.max(0, (window.scrollY || root.scrollTop) / h)) : 0;
      bar.style.transform = "scaleX(" + p + ")";
    }
    var top = document.getElementById("toTop");
    if (top) top.classList.toggle("show", (window.scrollY || 0) > 700);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var toTop = document.getElementById("toTop");
  if (toTop) toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  /* ---------- шторка оглавления ---------- */
  var drawer = document.getElementById("drawer");
  var scrim = document.querySelector(".scrim");
  var panel = document.getElementById("settings");

  function openDrawer(v) {
    if (!drawer) return;
    drawer.classList.toggle("open", v);
    if (scrim) scrim.classList.toggle("on", v);
    var btn = document.getElementById("btnToc");
    if (btn) btn.setAttribute("aria-expanded", v ? "true" : "false");
    if (v) closePanel(false);
  }
  function closePanel(v) {
    if (!panel) return;
    panel.classList.toggle("open", v);
    var btn = document.getElementById("btnSet");
    if (btn) btn.setAttribute("aria-expanded", v ? "true" : "false");
  }

  var btnToc = document.getElementById("btnToc");
  var btnSet = document.getElementById("btnSet");
  if (btnToc) btnToc.addEventListener("click", function () { openDrawer(!drawer.classList.contains("open")); });
  if (btnSet) btnSet.addEventListener("click", function (e) { e.stopPropagation(); closePanel(!panel.classList.contains("open")); });
  var dClose = document.getElementById("drawerClose");
  if (dClose) dClose.addEventListener("click", function () { openDrawer(false); });
  if (scrim) scrim.addEventListener("click", function () { openDrawer(false); });
  if (panel) panel.addEventListener("click", function (e) { e.stopPropagation(); });
  document.addEventListener("click", function (e) {
    if (panel && panel.classList.contains("open") && !(e.target.closest && e.target.closest("#settings,#btnSet"))) closePanel(false);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { openDrawer(false); closePanel(false); return; }
    if (drawer && drawer.classList.contains("open")) return;
    if (e.target && /^(input|textarea|select)$/i.test(e.target.tagName)) return;
    var link = null;
    if (e.key === "ArrowRight") link = document.querySelector('link[rel="next"]');
    if (e.key === "ArrowLeft") link = document.querySelector('link[rel="prev"]');
    if (link && link.href) {
      e.preventDefault();
      window.location.href = link.href;
    }
  });

  /* ---------- свайпы между главами ---------- */
  var sx = null, sy = null;
  document.addEventListener("touchstart", function (e) {
    if (e.touches.length !== 1) { sx = null; return; }
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, { passive: true });
  document.addEventListener("touchend", function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    var dy = e.changedTouches[0].clientY - sy;
    sx = null;
    if (Math.abs(dx) < 72 || Math.abs(dy) > 56) return;
    var rel = dx < 0 ? "next" : "prev";
    var link = document.querySelector('link[rel="' + rel + '"]');
    if (link && link.href) window.location.href = link.href;
  }, { passive: true });

  /* ---------- подсветка текущей главы в оглавлении ---------- */
  var part = body.dataset.part, chap = body.dataset.chapter;
  if (part && chap) {
    var cur = document.querySelector('.d-link[data-part="' + part + '"][data-chapter="' + chap + '"]');
    if (cur) {
      cur.classList.add("current");
      if (cur.scrollIntoView) cur.scrollIntoView({ block: "center" });
    }
  }
})();
