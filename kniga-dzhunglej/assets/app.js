(function () {
  "use strict";
  var KEY = "jungle:";
  var root = document.documentElement;

  function get(k, d) { try { var v = localStorage.getItem(KEY + k); return v === null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(KEY + k, v); } catch (e) {} }
  function readJSON(k, d) { try { var v = JSON.parse(get(k, "")); return v === null ? d : v; } catch (e) { return d; } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- theme ---------- */
  function setTheme(t) {
    root.setAttribute("data-theme", t);
    set("theme", t);
    var bs = document.querySelectorAll("[data-set-theme]");
    for (var i = 0; i < bs.length; i++) bs[i].setAttribute("aria-pressed", bs[i].getAttribute("data-set-theme") === t ? "true" : "false");
  }
  setTheme(root.getAttribute("data-theme") || "paper");
  var tbs = document.querySelectorAll("[data-set-theme]");
  for (var i = 0; i < tbs.length; i++) tbs[i].addEventListener("click", function (e) { setTheme(e.currentTarget.getAttribute("data-set-theme")); });

  /* ---------- font size ---------- */
  function fs(d) {
    var c = parseInt(root.getAttribute("data-fs") || "1", 10);
    c = Math.max(0, Math.min(3, c + d));
    root.setAttribute("data-fs", String(c));
    set("fs", String(c));
  }
  var up = document.getElementById("fs-up"), dn = document.getElementById("fs-down");
  if (up) up.addEventListener("click", function () { fs(1); });
  if (dn) dn.addEventListener("click", function () { fs(-1); });

  /* ---------- TOC modal (any page) ---------- */
  var tocBtn = document.getElementById("toc-open");
  var dlg = document.getElementById("toc-dlg");
  if (tocBtn && dlg && typeof dlg.showModal === "function") {
    tocBtn.addEventListener("click", function () { dlg.showModal(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a");
      if (a) dlg.close();
    });
  }

  /* ---------- reader page ---------- */
  var body = document.body;
  var slug = body.getAttribute("data-slug");
  if (slug) {
    var title = body.getAttribute("data-title");
    var num = body.getAttribute("data-num");
    var order = body.getAttribute("data-order");
    var bar = document.getElementById("bar");
    var tick = false;

    var m = location.hash.match(/^#pos=([0-9.]+)/);
    if (m) {
      var f = parseFloat(m[1]);
      window.addEventListener("load", function () {
        var h = document.documentElement;
        window.scrollTo(0, (h.scrollHeight - h.clientHeight) * f);
      });
    }

    function pos() {
      var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
      return max > 0 ? Math.min(1, Math.max(0, (window.pageYOffset || h.scrollTop) / max)) : 0;
    }
    function onScroll() {
      if (tick) return;
      tick = true;
      requestAnimationFrame(function () {
        tick = false;
        var p = pos();
        if (bar) bar.style.width = (p * 100).toFixed(1) + "%";
        set("last", JSON.stringify({ slug: slug, title: title, num: num, order: order, pos: +p.toFixed(3) }));
        if (p > 0.9) {
          var done = readJSON("done", {});
          if (!done[slug]) { done[slug] = 1; set("done", JSON.stringify(done)); }
        }
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    var bm = document.getElementById("bm");
    function paint() {
      var all = readJSON("bm", {});
      var on = !!all[slug];
      if (bm) {
        bm.setAttribute("aria-pressed", on ? "true" : "false");
        bm.textContent = on ? "Закладка стоит — снять" : "Поставить закладку";
      }
    }
    if (bm) {
      paint();
      bm.addEventListener("click", function () {
        var all = readJSON("bm", {});
        if (all[slug]) delete all[slug];
        else all[slug] = { title: title, num: num, order: order, pos: +pos().toFixed(3) };
        set("bm", JSON.stringify(all));
        paint();
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (dlg && dlg.open) return;
      var t = e.target && e.target.tagName;
      if (t === "INPUT" || t === "TEXTAREA") return;
      var r = e.key === "ArrowRight" ? "next" : e.key === "ArrowLeft" ? "prev" : null;
      if (!r) return;
      var a = document.querySelector('a[rel="' + r + '"]');
      if (a) location.href = a.href;
    });
  }

  /* ---------- home page ---------- */
  var ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X",
               "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];
  // Older saves stored the sequential index in `num`; render those as Roman.
  function label(r) {
    var n = String(r.num == null ? "" : r.num);
    if (/^\d+$/.test(n)) n = ROMAN[parseInt(n, 10)] || n;
    return n ? n + ". " : "";
  }

  if (body.classList.contains("page-home")) {
    var last = readJSON("last", null), rs = document.getElementById("resume");
    if (last && last.slug && rs) {
      rs.hidden = false;
      rs.innerHTML = 'Вы остановились на рассказе <a href="' + esc(last.slug) + '.html#pos=' + last.pos + '">' +
        esc(label(last)) + esc(last.title) + "</a> — " + Math.round(last.pos * 100) + "%";
    }

    var doneMap = readJSON("done", {});
    var tocLinks = document.querySelectorAll(".toc li a[data-slug]");
    for (var d = 0; d < tocLinks.length; d++) {
      if (doneMap[tocLinks[d].getAttribute("data-slug")]) tocLinks[d].classList.add("done");
    }

    function list() {
      var all = readJSON("bm", {}), ks = Object.keys(all), box = document.getElementById("mine"),
        ul = document.getElementById("bm-list");
      if (!box || !ul) return;
      box.hidden = ks.length === 0;
      ul.innerHTML = "";
      ks.sort(function (a, b) { return (parseInt(all[a].order || 0, 10)) - (parseInt(all[b].order || 0, 10)); });
      ks.forEach(function (k) {
        var li = document.createElement("li");
        li.innerHTML = '<a href="' + esc(k) + '.html#pos=' + all[k].pos + '">' +
          esc(label(all[k])) + esc(all[k].title) + " (" + Math.round(all[k].pos * 100) + "%)</a>" +
          '<button type="button" data-del="' + esc(k) + '">Удалить</button>';
        ul.appendChild(li);
      });
    }
    var bl = document.getElementById("bm-list");
    if (bl) {
      bl.addEventListener("click", function (e) {
        var k = e.target.getAttribute && e.target.getAttribute("data-del");
        if (!k) return;
        var all = readJSON("bm", {});
        delete all[k];
        set("bm", JSON.stringify(all));
        list();
      });
    }
    list();

    var chips = document.querySelectorAll(".chip"), groups = document.querySelectorAll(".toc-group");
    for (var j = 0; j < chips.length; j++) chips[j].addEventListener("click", function (e) {
      var f = e.currentTarget.getAttribute("data-filter");
      for (var a = 0; a < chips.length; a++) chips[a].setAttribute("aria-pressed", chips[a] === e.currentTarget ? "true" : "false");
      for (var b = 0; b < groups.length; b++) groups[b].hidden = !(f === "all" || groups[b].getAttribute("data-group") === f);
    });
  }
})();
