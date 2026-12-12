(function () {
  "use strict";
  var KEY_S = "hb-settings", KEY_P = "hb-progress", KEY_L = "hb-last", KEY_B = "hb-bookmarks";
  var TOTAL = 15;
  var doc = document.documentElement;
  var body = document.body;
  var page = body.getAttribute("data-page");

  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  var toastEl = $(".toast"), toastT;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove("show"); }, 1800);
  }

  /* ---------- Настройки ---------- */
  var settings = load(KEY_S, {});
  settings.theme = settings.theme || "paper";
  settings.size = settings.size || 19;
  settings.width = settings.width || "normal";
  function applySettings() {
    doc.setAttribute("data-theme", settings.theme);
    doc.style.setProperty("--fs", settings.size + "px");
    doc.setAttribute("data-width", settings.width);
    var out = $("#fs-val"); if (out) out.textContent = settings.size;
    $$("[data-theme-set]").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-theme-set") === settings.theme); });
    $$("[data-width-set]").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-width-set") === settings.width); });
    save(KEY_S, settings);
  }
  applySettings();

  var panel = $("#settings");
  var setBtn = $('[data-action="settings"]');
  if (setBtn && panel) {
    setBtn.addEventListener("click", function (e) { e.stopPropagation(); panel.hidden = !panel.hidden; });
    panel.addEventListener("click", function (e) { e.stopPropagation(); });
    document.addEventListener("click", function () { panel.hidden = true; });
  }
  $$("[data-theme-set]").forEach(function (b) {
    b.addEventListener("click", function () { settings.theme = b.getAttribute("data-theme-set"); applySettings(); });
  });
  $$("[data-width-set]").forEach(function (b) {
    b.addEventListener("click", function () { settings.width = b.getAttribute("data-width-set"); applySettings(); });
  });
  $$("[data-size]").forEach(function (b) {
    b.addEventListener("click", function () {
      settings.size = Math.min(26, Math.max(15, settings.size + Number(b.getAttribute("data-size"))));
      applySettings();
    });
  });

  /* ---------- Прокрутка: прогресс, шапка, кнопка «наверх» ---------- */
  var bar = $(".progress span");
  var topbar = $(".topbar");
  var toTop = $(".to-top");
  var lastY = window.scrollY;
  function pct() {
    var h = doc.scrollHeight - window.innerHeight;
    return h > 0 ? Math.min(100, Math.max(0, Math.round(window.scrollY / h * 100))) : 100;
  }

  var slug = body.getAttribute("data-slug");
  var num = Number(body.getAttribute("data-num"));
  var title = body.getAttribute("data-title");
  var saveT;

  function onScroll() {
    var p = pct();
    if (bar) bar.style.width = p + "%";
    var y = window.scrollY;
    if (topbar) topbar.classList.toggle("hide", y > lastY && y > 200 && (!panel || panel.hidden));
    lastY = y;
    if (toTop) toTop.hidden = y < 800;
    if (page === "chapter") {
      clearTimeout(saveT);
      saveT = setTimeout(function () { record(p); }, 250);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  if (toTop) toTop.addEventListener("click", function () { window.scrollTo({ top: 0 }); });

  function record(p) {
    var prog = load(KEY_P, {});
    var cur = prog[slug] || 0;
    if (p > cur) { prog[slug] = p >= 95 ? 100 : p; save(KEY_P, prog); }
    save(KEY_L, { slug: slug, num: num, title: title, pct: p, t: Date.now() });
  }

  function scrollToPct(p) {
    var h = doc.scrollHeight - window.innerHeight;
    doc.style.scrollBehavior = "auto";
    window.scrollTo(0, h * p / 100);
    doc.style.scrollBehavior = "";
  }

  /* ---------- Страница главы ---------- */
  if (page === "chapter") {
    var m = location.hash.match(/^#pos=(\d+)/);
    if (m) {
      var target = Number(m[1]);
      var go = function () { scrollToPct(target); history.replaceState(null, "", location.pathname); };
      if (document.readyState === "complete") go(); else window.addEventListener("load", go);
    }
    record(pct());

    var bmBtn = $('[data-action="bookmark"]');
    var refreshBm = function () {
      var list = load(KEY_B, []);
      var has = list.some(function (b) { return b.slug === slug; });
      if (bmBtn) bmBtn.classList.toggle("on", has);
    };
    refreshBm();
    if (bmBtn) bmBtn.addEventListener("click", function () {
      var list = load(KEY_B, []);
      var p = pct();
      var i = -1;
      list.forEach(function (b, k) { if (b.slug === slug) i = k; });
      if (i >= 0 && Math.abs(list[i].pct - p) < 3) {
        list.splice(i, 1); toast("Закладка удалена");
      } else {
        if (i >= 0) list.splice(i, 1);
        list.unshift({ slug: slug, num: num, title: title, pct: p, t: Date.now() });
        toast("Закладка сохранена: глава " + num + ", " + p + "%");
      }
      save(KEY_B, list.slice(0, 20));
      refreshBm();
    });

    document.addEventListener("keydown", function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || /input|textarea/i.test(e.target.tagName)) return;
      if (e.key === "ArrowRight") location.href = body.getAttribute("data-next");
      if (e.key === "ArrowLeft") location.href = body.getAttribute("data-prev");
    });
  }

  /* ---------- Оглавление ---------- */
  if (page === "toc") {
    var prog = load(KEY_P, {});
    var read = 0;
    $$("li[data-slug]").forEach(function (li) {
      var v = prog[li.getAttribute("data-slug")] || 0;
      if (v >= 100) { li.classList.add("read"); read++; }
      else if (v > 5) { li.classList.add("partial"); var s = $(".toc-state", li); if (s) s.setAttribute("data-pct", "прочитано " + v + "%"); li.setAttribute("data-pct", v); s && (s.textContent = "· прочитано " + v + "%"); }
    });
    var ot = $("#overall-text"), ob = $("#overall-bar");
    if (ot) ot.textContent = "Прочитано " + read + " из " + TOTAL + " глав";
    if (ob) ob.style.width = (read / TOTAL * 100) + "%";

    var last = load(KEY_L, null);
    if (last && last.slug) {
      $("#resume").hidden = false;
      $("#resume-title").textContent = "Глава " + last.num + ". " + last.title;
      $("#resume-bar").style.width = last.pct + "%";
      $("#resume-link").href = last.slug + ".html#pos=" + last.pct;
      var sb = $("#start-btn"); if (sb) sb.textContent = "Читать с начала";
    }

    var renderBm = function () {
      var list = load(KEY_B, []);
      var wrap = $("#bookmarks"), ul = $("#bm-list");
      wrap.hidden = !list.length;
      ul.innerHTML = "";
      list.forEach(function (b, k) {
        var li = document.createElement("li");
        var a = document.createElement("a");
        a.href = b.slug + ".html#pos=" + b.pct;
        a.textContent = "Глава " + b.num + ". " + b.title;
        var sm = document.createElement("small");
        sm.textContent = b.pct + "% · " + new Date(b.t).toLocaleDateString("ru-RU");
        a.appendChild(sm);
        var del = document.createElement("button");
        del.setAttribute("aria-label", "Удалить закладку"); del.textContent = "×";
        del.addEventListener("click", function () { var l = load(KEY_B, []); l.splice(k, 1); save(KEY_B, l); renderBm(); });
        li.appendChild(a); li.appendChild(del); ul.appendChild(li);
      });
    };
    renderBm();
  }

  /* ---------- Словарь героев ---------- */
  if (page === "people") {
    var input = $("#filter");
    if (input) input.addEventListener("input", function () {
      var q = input.value.trim().toLowerCase();
      $$(".entry").forEach(function (en) { en.hidden = q && en.textContent.toLowerCase().indexOf(q) === -1; });
      $$(".dict").forEach(function (d) { d.hidden = !$$(".entry", d).some(function (en) { return !en.hidden; }); });
    });
    if (location.hash) {
      var el = document.getElementById(location.hash.slice(1));
      if (el) { el.classList.add("flash"); setTimeout(function () { el.classList.remove("flash"); }, 2500); }
    }
  }

  onScroll();
})();
