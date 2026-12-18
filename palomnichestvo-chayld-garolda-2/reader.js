/* ============================================================
   Паломничество Чайльд-Гарольда — общая логика издания.
   Чистый JS: лента прогресса, темы, размер шрифта, закладки,
   отметки прочитанных страниц. Всё хранится в localStorage.
   ============================================================ */
(function () {
  "use strict";

  var PAGES = [
    { id: "index",  f: "index.html",   t: "Оглавление и обложка издания",                    r: "Старт" },
    { id: "p11", f: "pesn-1-1.html", t: "Песнь I · Прощание с Англией и Португалия",        r: "Песнь I · 1812 · 1/2" },
    { id: "p12", f: "pesn-1-2.html", t: "Песнь I · Испания: Севилья, Кордова, Гранада",     r: "Песнь I · 1812 · 2/2" },
    { id: "p21", f: "pesn-2-1.html", t: "Песнь II · Греция и Албания",                      r: "Песнь II · 1812 · 1/2" },
    { id: "p22", f: "pesn-2-2.html", t: "Песнь II · Война греков и проводы с Востока",      r: "Песнь II · 1812 · 2/2" },
    { id: "p31", f: "pesn-3-1.html", t: "Песнь III · Прощание с Англией; Ватерлоо",         r: "Песнь III · 1816 · 1/2" },
    { id: "p32", f: "pesn-3-2.html", t: "Песнь III · Рейн, Драхенфельс и Швейцария",        r: "Песнь III · 1816 · 2/2" },
    { id: "p41", f: "pesn-4-1.html", t: "Песнь IV · Венеция и дорога на юг",                r: "Песнь IV · 1818 · 1/3" },
    { id: "p42", f: "pesn-4-2.html", t: "Песнь IV · Флоренция, Пиза и Рим",                 r: "Песнь IV · 1818 · 2/3" },
    { id: "p43", f: "pesn-4-3.html", t: "Песнь IV · Ватикан, Альбанские холмы и Океан",     r: "Песнь IV · 1818 · 3/3" },
    { id: "slovar", f: "slovar.html",  t: "Словарь мест, лиц и реалий",                       r: "Справка" },
    { id: "opoeme", f: "o-poeme.html", t: "О поэме: замысел, история издания, форма, влияние", r: "Справка" },
    { id: "bayron", f: "bayron.html",  t: "О Байроне: жизнь, 1788–1824",                      r: "Справка" }
  ];
  var READING = ["p11", "p12", "p21", "p22", "p31", "p32", "p41", "p42", "p43"];
  var THEMES = ["light", "sepia", "dark"];
  var THEME_ICON = { light: "☀", sepia: "◐", dark: "☾" };
  var FONT_MIN = 15, FONT_MAX = 26, FONT_DEF = 19;

  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  function curId() { return document.body.getAttribute("data-page") || "index"; }
  function byId(id) { for (var i = 0; i < PAGES.length; i++) if (PAGES[i].id === id) return PAGES[i]; return null; }
  function visited() { return LS.get("chp-visited", []); }
  function bookmarks() { return LS.get("chp-bookmarks", []); }

  /* ---- отметка о прочтении текущей страницы ---- */
  var cur = curId();
  if (byId(cur)) {
    var v = visited();
    if (v.indexOf(cur) === -1) { v.push(cur); LS.set("chp-visited", v); }
  }

  /* ---- лента прогресса прокрутки страницы ---- */
  var fill = document.getElementById("progressFill");
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      var p = max > 0 ? (h.scrollTop || document.body.scrollTop) / max : 0;
      if (fill) fill.style.width = (p * 100).toFixed(2) + "%";
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- сводка прогресса по книге ---- */
  function progressText() {
    var v = visited(), n = 0;
    for (var i = 0; i < READING.length; i++) if (v.indexOf(READING[i]) !== -1) n++;
    return "Прочитано страниц чтения: " + n + " из " + READING.length + " · закладок: " + bookmarks().length;
  }
  function paintProgressText() {
    var els = document.querySelectorAll(".js-progress");
    for (var i = 0; i < els.length; i++) els[i].textContent = progressText();
  }

  /* ---- тема оформления ---- */
  var themeBtn = document.getElementById("themeBtn");
  function curTheme() {
    return document.documentElement.getAttribute("data-theme") || "light";
  }
  function paintThemeBtn() {
    if (themeBtn) { themeBtn.textContent = THEME_ICON[curTheme()] || "◐"; themeBtn.title = "Тема: " + curTheme() + " (нажмите, чтобы сменить)"; }
  }
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    LS.set("chp-theme", t);
    paintThemeBtn();
  }
  if (themeBtn) themeBtn.addEventListener("click", function () {
    var i = THEMES.indexOf(curTheme());
    applyTheme(THEMES[(i + 1) % THEMES.length]);
  });
  paintThemeBtn();

  /* ---- размер шрифта ---- */
  var fMinus = document.getElementById("fontMinus");
  var fPlus = document.getElementById("fontPlus");
  function curFont() {
    var s = getComputedStyle(document.documentElement).getPropertyValue("--fs");
    var n = parseFloat(s);
    return isNaN(n) ? FONT_DEF : n;
  }
  function applyFont(n) {
    n = Math.max(FONT_MIN, Math.min(FONT_MAX, Math.round(n)));
    document.documentElement.style.setProperty("--fs", n + "px");
    LS.set("chp-fs", n);
  }
  if (fMinus) fMinus.addEventListener("click", function () { applyFont(curFont() - 1); });
  if (fPlus) fPlus.addEventListener("click", function () { applyFont(curFont() + 1); });

  /* ---- закладки ---- */
  var bmBtn = document.getElementById("bookmarkBtn");
  function paintBookmarkBtn() {
    if (!bmBtn) return;
    var on = bookmarks().indexOf(cur) !== -1;
    bmBtn.textContent = on ? "★" : "☆";
    bmBtn.classList.toggle("active", on);
    bmBtn.title = on ? "Убрать закладку с этой страницы" : "Поставить закладку на эту страницу";
  }
  if (bmBtn) bmBtn.addEventListener("click", function () {
    var b = bookmarks(), i = b.indexOf(cur);
    if (i === -1) b.push(cur); else b.splice(i, 1);
    LS.set("chp-bookmarks", b);
    paintBookmarkBtn();
    buildMenu();
    paintProgressText();
    paintTocMarks();
  });
  paintBookmarkBtn();

  /* ---- выдвижное оглавление ---- */
  var menu = document.getElementById("menu");
  var backdrop = document.getElementById("backdrop");
  var menuBtn = document.getElementById("menuBtn");
  var menuClose = document.getElementById("menuClose");
  var menuNav = document.getElementById("menuNav");

  function marksFor(id) {
    var v = visited(), b = bookmarks(), s = "";
    if (b.indexOf(id) !== -1) s += "★";
    if (v.indexOf(id) !== -1) s += (s ? " " : "") + "✓";
    return s;
  }

  function buildMenu() {
    if (!menuNav) return;
    var html = "";
    html += '<h3>Паломничество — страницы чтения</h3><ol>';
    var n = 0;
    for (var i = 0; i < PAGES.length; i++) {
      var p = PAGES[i];
      if (READING.indexOf(p.id) === -1 && p.id !== "index") continue;
      n++;
      var num = p.id === "index" ? "—" : (n < 10 ? "0" + n : "" + n);
      html += '<li><a href="' + p.f + '"' + (p.id === cur ? ' class="cur"' : "") + '>' +
        '<span class="num">' + num + "</span>" +
        '<span class="mt">' + p.t + "</span>" +
        '<span class="st">' + marksFor(p.id) + "</span></a></li>";
    }
    html += "</ol>";
    html += '<h3>Справка</h3><ol>';
    for (var j = 0; j < PAGES.length; j++) {
      var q = PAGES[j];
      if (READING.indexOf(q.id) !== -1 || q.id === "index") continue;
      html += '<li><a href="' + q.f + '"' + (q.id === cur ? ' class="cur"' : "") + '>' +
        '<span class="num">·</span><span class="mt">' + q.t + "</span>" +
        '<span class="st">' + marksFor(q.id) + "</span></a></li>";
    }
    html += "</ol>";
    var b = bookmarks();
    if (b.length) {
      html += '<h3>Закладки</h3><ol>';
      for (var k = 0; k < b.length; k++) {
        var bp = byId(b[k]);
        if (bp) html += '<li><a href="' + bp.f + '"><span class="num">★</span><span class="mt">' + bp.t + "</span></a></li>";
      }
      html += "</ol>";
    } else {
      html += '<p class="empty">Закладок пока нет — нажмите ☆ вверху страницы.</p>';
    }
    menuNav.innerHTML = html;
  }

  function openMenu() {
    buildMenu();
    paintProgressText();
    if (menu) menu.hidden = false;
    if (backdrop) backdrop.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeMenu() {
    if (menu) menu.hidden = true;
    if (backdrop) backdrop.hidden = true;
    document.body.style.overflow = "";
  }
  if (menuBtn) menuBtn.addEventListener("click", openMenu);
  if (menuClose) menuClose.addEventListener("click", closeMenu);
  if (backdrop) backdrop.addEventListener("click", closeMenu);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
  if (menuNav) menuNav.addEventListener("click", function (e) { if (e.target.closest("a")) closeMenu(); });

  /* ---- отметки на оглавлении главной страницы ---- */
  function paintTocMarks() {
    var links = document.querySelectorAll("a[data-page]");
    for (var i = 0; i < links.length; i++) {
      var id = links[i].getAttribute("data-page");
      var st = links[i].querySelector(".st");
      if (!st) continue;
      var m = marksFor(id);
      if (id === cur) m = (m ? m + " " : "") + "●";
      st.textContent = m;
      links[i].classList.toggle("cur", id === cur);
    }
  }
  paintTocMarks();
  paintProgressText();

  /* ---- содержание текущей страницы (из h2 с id) ---- */
  var reader = document.querySelector(".reader");
  if (reader) {
    var hs = reader.querySelectorAll("h2[id]");
    if (hs.length > 1) {
      var box = document.createElement("nav");
      box.className = "intoc";
      var title = document.createElement("p");
      title.className = "intoc-title";
      title.textContent = "На этой странице";
      box.appendChild(title);
      var ol = document.createElement("ol");
      for (var i = 0; i < hs.length; i++) {
        var li = document.createElement("li");
        var a = document.createElement("a");
        a.href = "#" + hs[i].id;
        a.textContent = hs[i].textContent;
        li.appendChild(a);
        ol.appendChild(li);
      }
      box.appendChild(ol);
      var head = reader.querySelector(".meta") || reader.querySelector("h1");
      if (head && head.parentNode) head.parentNode.insertBefore(box, head.nextSibling);
    }
  }
})();
