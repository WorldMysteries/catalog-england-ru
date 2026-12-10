(function () {
  "use strict";
  var BOOK = [
    { id: "netherfield", n: 1, ch: "Главы 1–6", t: "Незерфилд сдан" },
    { id: "dozhd", n: 2, ch: "Главы 7–12", t: "Дождь, насморк и гостиная Незерфилда" },
    { id: "wickham", n: 3, ch: "Главы 13–18", t: "Мистер Коллинз, мистер Уикхем и бал" },
    { id: "kollinz", n: 4, ch: "Главы 19–23", t: "Предложение мистера Коллинза" },
    { id: "rosings", n: 5, ch: "Главы 24–32", t: "Хансфорд и Розингс" },
    { id: "pismo", n: 6, ch: "Главы 33–36", t: "Первое предложение и письмо" },
    { id: "brighton", n: 7, ch: "Главы 37–42", t: "Брайтон и путешествие на север" },
    { id: "pemberley", n: 8, ch: "Главы 43–46", t: "Пемберли" },
    { id: "lydia", n: 9, ch: "Главы 47–52", t: "Побег Лидии" },
    { id: "vozvrashchenie", n: 10, ch: "Главы 53–55", t: "Возвращение мистера Бингли" },
    { id: "ledi-ketrin", n: 11, ch: "Главы 56–60", t: "Визит леди Кэтрин и второе объяснение" },
    { id: "final", n: 12, ch: "Глава 61", t: "Финал: Пемберли и Лонгборн" },
    { id: "posleslovie", n: "✦", ch: "Послесловие", t: "Судьба романа" }
  ];
  var EXTRA = [
    { id: "index", t: "Оглавление" },
    { id: "personazhi", t: "Герои и места" },
    { id: "o-knige", t: "О романе" }
  ];
  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem("pp:" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem("pp:" + k, JSON.stringify(v)); } catch (e) {} }
  };
  var html = document.documentElement;
  var page = document.body.getAttribute("data-page") || "index";
  var idx = BOOK.findIndex(function (b) { return b.id === page; });
  var isChapter = idx > -1;

  /* ---------- settings apply ---------- */
  function apply() {
    html.setAttribute("data-theme", LS.get("theme", "light"));
    html.style.setProperty("--fs", LS.get("fs", window.innerWidth < 600 ? 18 : 20) + "px");
    html.style.setProperty("--lh", LS.get("lh", 1.72));
    html.style.setProperty("--measure", LS.get("w", 40) + "rem");
    html.style.setProperty("--serif", LS.get("font", "serif") === "sans"
      ? '-apple-system,"Segoe UI",Roboto,Arial,sans-serif'
      : '"Literata","Georgia","PT Serif","Times New Roman",serif');
  }
  apply();

  function el(tag, attrs, inner) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (inner != null) e.innerHTML = inner;
    return e;
  }

  /* ---------- progress bar ---------- */
  var prog = el("div", { "class": "progress" }, "<span></span>");
  document.body.prepend(prog);
  var bar = prog.firstChild;

  /* ---------- topbar ---------- */
  var top = el("header", { "class": "topbar" });
  top.innerHTML =
    '<a class="brand" href="index.html"><b>Гордость и предубеждение</b> · Джейн Остин</a>' +
    '<div class="tools">' +
    '<button class="btn" id="bToc" title="Оглавление (T)">☰<span class="lbl"> Оглавление</span></button>' +
    (isChapter ? '<button class="btn" id="bMark" title="Закладка (B)">🔖<span class="lbl"> Закладка</span></button>' : "") +
    '<button class="btn" id="bSet" title="Оформление">Аа</button>' +
    "</div>";
  prog.after(top);

  /* ---------- drawer ---------- */
  var overlay = el("div", { "class": "overlay" });
  var drawer = el("nav", { "class": "drawer", "aria-label": "Оглавление" });
  function renderDrawer() {
    var done = LS.get("done", {});
    var marks = LS.get("marks", []);
    var s = "<h3>Гордость и предубеждение</h3><p class='sub'>Джейн Остин, 1813 · 12 эпизодов и послесловие</p>";
    s += "<div class='group'>Издание</div><ol>";
    EXTRA.forEach(function (x) {
      s += "<li><a href='" + x.id + ".html'" + (x.id === page ? " class='current'" : "") + "><span class='n'>·</span>" + x.t + "</a></li>";
    });
    s += "</ol><div class='group'>Роман</div><ol>";
    BOOK.forEach(function (b) {
      s += "<li><a href='" + b.id + ".html'" + (b.id === page ? " class='current'" : "") + "><span class='n'>" + b.n + "</span><span>" + b.t +
        "<br><small style='color:var(--muted)'>" + b.ch + "</small></span>" + (done[b.id] ? "<span class='done'>✓</span>" : "") + "</a></li>";
    });
    s += "</ol>";
    if (marks.length) {
      s += "<div class='group'>Закладки</div><ol>";
      marks.forEach(function (m) {
        var b = BOOK.find(function (x) { return x.id === m.id; });
        if (b) s += "<li><a href='" + b.id + ".html#pos=" + m.pos + "'><span class='n'>🔖</span><span>" + b.t + "<br><small style='color:var(--muted)'>" + Math.round(m.pos * 100) + "% страницы</small></span></a></li>";
      });
      s += "</ol>";
    }
    drawer.innerHTML = s;
  }
  document.body.append(overlay, drawer);

  /* ---------- settings panel ---------- */
  var set = el("div", { "class": "settings", role: "dialog", "aria-label": "Оформление" });
  set.innerHTML =
    "<div class='row'><label>Тема</label><div class='seg' data-k='theme'>" +
    "<button class='btn' data-v='light'>Светлая</button><button class='btn' data-v='sepia'>Сепия</button><button class='btn' data-v='dark'>Ночь</button></div></div>" +
    "<div class='row'><label>Размер шрифта</label><div class='seg'><button class='btn' data-fs='-1'>A−</button><button class='btn' id='fsv' disabled></button><button class='btn' data-fs='1'>A+</button></div></div>" +
    "<div class='row'><label>Шрифт</label><div class='seg' data-k='font'><button class='btn' data-v='serif' style='font-family:Georgia,serif'>С засечками</button><button class='btn' data-v='sans'>Без засечек</button></div></div>" +
    "<div class='row'><label>Межстрочный интервал</label><div class='seg' data-k='lh'><button class='btn' data-v='1.5'>Плотно</button><button class='btn' data-v='1.72'>Обычно</button><button class='btn' data-v='1.95'>Свободно</button></div></div>" +
    "<div class='row'><label>Ширина колонки</label><div class='seg' data-k='w'><button class='btn' data-v='34'>Узкая</button><button class='btn' data-v='40'>Средняя</button><button class='btn' data-v='48'>Широкая</button></div></div>";
  document.body.append(set);
  function syncSet() {
    set.querySelectorAll(".seg[data-k]").forEach(function (g) {
      var k = g.getAttribute("data-k");
      var def = { theme: "light", font: "serif", lh: 1.72, w: 40 }[k];
      var cur = String(LS.get(k, def));
      g.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-v") === cur); });
    });
    set.querySelector("#fsv").textContent = LS.get("fs", window.innerWidth < 600 ? 18 : 20) + " px";
  }
  set.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var g = b.closest(".seg[data-k]");
    if (g) {
      var k = g.getAttribute("data-k"), v = b.getAttribute("data-v");
      LS.set(k, k === "lh" || k === "w" ? parseFloat(v) : v);
    } else if (b.hasAttribute("data-fs")) {
      var fs = LS.get("fs", window.innerWidth < 600 ? 18 : 20) + parseInt(b.getAttribute("data-fs"), 10);
      LS.set("fs", Math.max(14, Math.min(30, fs)));
    }
    apply(); syncSet();
  });

  /* ---------- toast ---------- */
  var toast = el("div", { "class": "toast" });
  document.body.append(toast);
  var tt;
  function say(m) { toast.textContent = m; toast.classList.add("show"); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove("show"); }, 1800); }

  /* ---------- open/close ---------- */
  function openToc() { renderDrawer(); drawer.classList.add("open"); overlay.classList.add("open"); set.classList.remove("open"); }
  function closeAll() { drawer.classList.remove("open"); overlay.classList.remove("open"); set.classList.remove("open"); }
  top.querySelector("#bToc").onclick = openToc;
  top.querySelector("#bSet").onclick = function (e) { e.stopPropagation(); syncSet(); set.classList.toggle("open"); };
  overlay.onclick = closeAll;
  document.addEventListener("click", function (e) { if (set.classList.contains("open") && !set.contains(e.target) && e.target.id !== "bSet") set.classList.remove("open"); });

  /* ---------- scroll ---------- */
  function ratio() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    return h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 1;
  }
  var lastY = 0, saveT;
  var totop = el("button", { "class": "btn totop", title: "Наверх" }, "↑");
  totop.onclick = function () { window.scrollTo({ top: 0 }); };
  document.body.append(totop);
  window.addEventListener("scroll", function () {
    var r = ratio();
    bar.style.width = (r * 100) + "%";
    var y = window.scrollY;
    top.classList.toggle("hide", y > lastY && y > 200 && !drawer.classList.contains("open"));
    lastY = y;
    totop.classList.toggle("show", y > 900);
    if (isChapter) {
      clearTimeout(saveT);
      saveT = setTimeout(function () {
        LS.set("last", { id: page, pos: r, t: Date.now() });
        var pos = LS.get("pos", {}); pos[page] = r; LS.set("pos", pos);
        if (r > 0.92) { var d = LS.get("done", {}); if (!d[page]) { d[page] = 1; LS.set("done", d); } }
      }, 250);
    }
  }, { passive: true });

  /* ---------- restore position ---------- */
  function goTo(r) {
    requestAnimationFrame(function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: h * r, behavior: "instant" });
    });
  }
  if (isChapter) {
    var m = location.hash.match(/pos=([\d.]+)/);
    var saved = LS.get("pos", {})[page];
    if (m) goTo(parseFloat(m[1]));
    else if (saved && saved > 0.03 && saved < 0.97) {
      goTo(saved);
      setTimeout(function () { say("Продолжаем с места, где вы остановились"); }, 300);
    }
  }

  /* ---------- bookmark ---------- */
  var bMark = top.querySelector("#bMark");
  if (bMark) bMark.onclick = function () {
    var marks = LS.get("marks", []).filter(function (x) { return x.id !== page; });
    marks.unshift({ id: page, pos: Math.round(ratio() * 1000) / 1000 });
    LS.set("marks", marks.slice(0, 12));
    say("Закладка сохранена — она в оглавлении");
  };

  /* ---------- pager ---------- */
  var pager = document.querySelector(".pager");
  if (pager && isChapter) {
    var prev = BOOK[idx - 1], next = BOOK[idx + 1], s = "";
    s += prev ? "<a class='prev' href='" + prev.id + ".html'><small>← Назад · " + prev.ch + "</small><span>" + prev.t + "</span></a>"
              : "<a class='prev' href='index.html'><small>← Оглавление</small><span>К началу издания</span></a>";
    s += next ? "<a class='next' href='" + next.id + ".html'><small>Дальше · " + next.ch + " →</small><span>" + next.t + "</span></a>"
              : "<a class='next' href='personazhi.html'><small>Дальше →</small><span>Герои и места</span></a>";
    pager.innerHTML = s;
  }

  /* ---------- keyboard ---------- */
  document.addEventListener("keydown", function (e) {
    if (e.target.matches("input,textarea") || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Escape") closeAll();
    if (e.key === "t" || e.key === "е") openToc();
    if ((e.key === "b" || e.key === "и") && bMark) bMark.click();
    if (isChapter && e.key === "ArrowRight" && BOOK[idx + 1]) location.href = BOOK[idx + 1].id + ".html";
    if (isChapter && e.key === "ArrowLeft" && BOOK[idx - 1]) location.href = BOOK[idx - 1].id + ".html";
  });

  /* ---------- index page: resume + read marks ---------- */
  var resume = document.querySelector(".resume");
  if (resume) {
    var last = LS.get("last", null);
    if (last) {
      var b = BOOK.find(function (x) { return x.id === last.id; });
      if (b) {
        resume.innerHTML = "Вы остановились: <a href='" + b.id + ".html'>Эпизод " + b.n + ". " + b.t + "</a> · " + Math.round(last.pos * 100) + "%";
        resume.classList.add("show");
      }
    }
  }
  var done = LS.get("done", {});
  document.querySelectorAll(".toc a[href]").forEach(function (a) {
    var id = a.getAttribute("href").replace(".html", "");
    var mEl = a.querySelector(".m");
    if (done[id] && mEl) mEl.innerHTML += " · <span class='ok'>✓ прочитано</span>";
  });
})();
