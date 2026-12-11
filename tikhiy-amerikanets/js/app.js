/* «Тихий американец» — движок издания (чистый JS, без библиотек) */
(function () {
  "use strict";

  var LS = {
    theme: "qa.theme",
    set: "qa.settings",
    last: "qa.last",
    bm: "qa.bookmarks"
  };

  var BOOK = {
    title: "Тихий американец",
    author: "Грэм Грин",
    year: "1955",
    parts: [
      { n: 1, name: "Часть первая", sub: "Смерть на мосту" },
      { n: 2, name: "Часть вторая", sub: "Третья сила" },
      { n: 3, name: "Часть третья", sub: "Пустая комната" },
      { n: 4, name: "Часть четвертая", sub: "Убийство" }
    ],
    chapters: [
      { slug: "glava-01", part: 1, n: 1, title: "Комната над рю Катина", min: 6,
        desc: "Фаулер ждёт Пайла; Вигот приводит в морг — под мостом найден утопленник." },
      { slug: "glava-02", part: 1, n: 2, title: "Континенталь и книга Хардинга", min: 6,
        desc: "Первая встреча с Пайлом, разговор о войне и о «Третьей силе»." },
      { slug: "glava-03", part: 1, n: 3, title: "Фаун", min: 6,
        desc: "Танец в «Шале», сестра мисс Хэ и страх потерять своё счастье." },
      { slug: "glava-04", part: 1, n: 4, title: "Фат-Дием", min: 7,
        desc: "Канал, полный тел, колокольня собора — и признание, привезённое с юга." },
      { slug: "glava-05", part: 1, n: 5, title: "Ночь под миномётами", min: 6,
        desc: "Миномётный обстрел площади, мёртвый ребёнок и мокрая глина." },
      { slug: "glava-06", part: 2, n: 1, title: "«Нет»", min: 6,
        desc: "Фаулер переводит чужое признание — и Фаун отвечает одним словом." },
      { slug: "glava-07", part: 2, n: 2, title: "Вышка и храм", min: 7,
        desc: "Кончился бензин, ночлег в сторожевой башне — и ночь, когда Пайл спас Фаулера." },
      { slug: "glava-08", part: 2, n: 3, title: "Диолактон", min: 7,
        desc: "Бочка и форма на свалке мистера Чоу; телеграмма, разобравшая все легенды." },
      { slug: "glava-09", part: 3, n: 1, title: "Пустая комната", min: 6,
        desc: "Фаун ушла. Север, вертикальная бомбёжка и капитан Трюэн." },
      { slug: "glava-10", part: 3, n: 2, title: "Обеденное время", min: 6,
        desc: "Взрыв среди кофеен европейского квартала; Пайл говорит о плане." },
      { slug: "glava-11", part: 4, n: 1, title: "Убитый на большом расстоянии", min: 5,
        desc: "Вигот приходит с бутылкой — и знает, что Фаулер виделся с Пайлом." },
      { slug: "glava-12", part: 4, n: 2, title: "Приглашение к обеду", min: 6,
        desc: "Свалка, сигнал у окна и пьяный Грейнджер с историей о полио." },
      { slug: "glava-13", part: 4, n: 3, title: "Телеграмма", min: 5,
        desc: "Развод получен, Фаун вернулась — и не с кем сказать, что жалеешь." }
    ],
    extra: [
      { slug: "personazhi.html", name: "Герои и места", desc: "Действующие лица, топография Сайгона и глоссарий" },
      { slug: "o-knige.html", name: "О романе", desc: "История текста, публикации, переводы и экранизации" },
      { slug: "posleslovie.html", name: "Послесловие", desc: "Невинность, нейтральность и цена выбора" },
      { slug: "izdanie.html", name: "Об этом издании", desc: "Как устроено чтение и как добавить полный текст" }
    ]
  };

  window.QA_BOOK = BOOK;

  /* ---------- утилиты ---------- */
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function slug() {
    var p = location.pathname.split("/").pop();
    return p === "" || p === "index.html" ? "index" : p.replace(/\.html$/, "");
  }
  function chapterBySlug(s) {
    for (var i = 0; i < BOOK.chapters.length; i++) if (BOOK.chapters[i].slug === s) return BOOK.chapters[i];
    return null;
  }
  function idxOf(s) {
    for (var i = 0; i < BOOK.chapters.length; i++) if (BOOK.chapters[i].slug === s) return i;
    return -1;
  }
  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(localStorage.getItem(key) || "null");
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) { return null; }
  }
  function fmtTime(ts) {
    var d = new Date(ts);
    var m = d.getMonth() + 1, day = d.getDate();
    return day + "." + (m < 10 ? "0" + m : m) + "." + String(d.getFullYear()).slice(2);
  }

  /* ---------- тема и типографика ---------- */
  var THEMES = ["paper", "sepia", "night"];

  function applySettings(s) {
    var r = document.documentElement;
    r.setAttribute("data-theme", s.theme);
    r.style.setProperty("--fs", s.size + "rem");
    r.style.setProperty("--lh", s.lh);
    r.style.setProperty("--measure", s.width + "rem");
    document.body.style.fontFamily = s.face === "sans" ? "var(--sans)" : "var(--serif)";
  }

  function settings() {
    var s = store(LS.set) || {};
    if (THEMES.indexOf(s.theme) < 0) s.theme = "paper";
    if (!s.size) s.size = 1.0625;
    if (!s.lh) s.lh = 1.78;
    if (!s.width) s.width = 34;
    if (s.face !== "sans" && s.face !== "serif") s.face = "serif";
    return s;
  }

  var cur = settings();
  applySettings(cur);

  function cycleTheme(dir) {
    var i = THEMES.indexOf(cur.theme);
    i = (i + (dir || 1) + THEMES.length) % THEMES.length;
    cur.theme = THEMES[i];
    store(LS.set, cur);
    applySettings(cur);
    syncControls();
  }

  /* ---------- лента прогресса ---------- */
  var ribbon = el("div");
  ribbon.id = "ribbon";
  document.body.appendChild(ribbon);

  function paintRibbon() {
    var h = document.body.scrollHeight - window.innerHeight;
    var p = h > 0 ? (window.pageYOffset / h) * 100 : 0;
    if (p < 0) p = 0; if (p > 100) p = 100;
    ribbon.style.width = p + "%";
  }

  /* ---------- шапка: кнопки ---------- */
  var topbar = document.querySelector(".topbar");
  var isChapter = !!chapterBySlug(slug());

  if (topbar) {
    var sp = topbar.querySelector(".spacer");
    function btn(label, id, title) {
      var b = el("button");
      b.type = "button"; b.textContent = label; b.id = id;
      b.title = title || label;
      topbar.insertBefore(b, sp);
      return b;
    }
    btn("Оглавление", "btn-toc", "Оглавление издания (клавиша O)");
    if (isChapter) btn("Закладка", "btn-bm", "Поставить закладку (B)");
    btn("Аа", "btn-set", "Оформление и шрифт (клавиша S)");
    btn("Тема", "btn-theme", "Сменить тему (клавиша T)");
  }

  /* ---------- оверлеи ---------- */
  var veil = el("div", "veil");
  document.body.appendChild(veil);

  function openPanel(node) {
    closePanels();
    node.classList.add("open");
    veil.classList.add("open");
    document.body.style.overflow = "hidden";
    var f = node.querySelector("a,button");
    if (f) f.focus();
  }
  function closePanels() {
    var all = document.querySelectorAll(".drawer.open");
    for (var i = 0; i < all.length; i++) all[i].classList.remove("open");
    veil.classList.remove("open");
    document.body.style.overflow = "";
  }
  veil.addEventListener("click", closePanels);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closePanels();
    var t = e.target.tagName;
    if (t === "INPUT" || t === "TEXTAREA" || e.metaKey || e.ctrlKey) return;
    if (e.key === "t" || e.key === "T" || e.key === "е") cycleTheme(1);
    if (e.key === "s" || e.key === "S") { ensureDrawers(); drawerSet.classList.contains("open") ? closePanels() : openPanel(drawerSet); }
    if (e.key === "o" || e.key === "O") { ensureDrawers(); drawerToc.classList.contains("open") ? closePanels() : openPanel(drawerToc); renderBm(); }
    if ((e.key === "b" || e.key === "B") && document.getElementById("btn-bm")) document.getElementById("btn-bm").click();
    if (e.key === "ArrowLeft" && prevHref()) location.href = prevHref();
    if (e.key === "ArrowRight" && nextHref()) location.href = nextHref();
  });

  function prevHref() {
    var i = idxOf(slug());
    if (i < 0) return null;
    return i === 0 ? "index.html" : BOOK.chapters[i - 1].slug + ".html";
  }
  function nextHref() {
    var i = idxOf(slug());
    if (i < 0) return null;
    return i === BOOK.chapters.length - 1 ? "posleslovie.html" : BOOK.chapters[i + 1].slug + ".html";
  }

  /* ---------- панель оглавления ---------- */
  function buildToc() {
    var d = el("aside", "drawer");
    d.id = "drawer-toc";
    var head = el("header");
    head.appendChild(el("span", null, "Оглавление"));
    var x = el("button", null, "×");
    x.addEventListener("click", closePanels);
    head.appendChild(x);
    d.appendChild(head);
    var body = el("div", "body");

    BOOK.parts.forEach(function (p) {
      var g = el("div", "tocgroup");
      g.appendChild(el("h4", null, p.name + " — " + p.sub));
      var ol = el("ol");
      BOOK.chapters.forEach(function (c) {
        if (c.part !== p.n) return;
        var li = el("li");
        var a = el("a", null, "<span class='n'>" + c.n + "</span>" + c.title);
        a.href = c.slug + ".html";
        if (c.slug === slug()) a.setAttribute("aria-current", "page");
        ol.appendChild(li);
        li.appendChild(a);
      });
      g.appendChild(ol);
      body.appendChild(g);
    });

    var g2 = el("div", "tocgroup");
    g2.appendChild(el("h4", null, "Приложения"));
    var ol2 = el("ol");
    BOOK.extra.forEach(function (x2) {
      var li = el("li"), a = el("a", null, x2.name);
      a.href = x2.slug;
      if (x2.slug === location.pathname.split("/").pop()) a.setAttribute("aria-current", "page");
      ol2.appendChild(li); li.appendChild(a);
    });
    g2.appendChild(ol2);
    body.appendChild(g2);

    if (isChapter) {
      var bmh = el("h4", null, "Закладки");
      bmh.style.marginTop = "1.4rem";
      var wrap = el("div", "tocgroup");
      wrap.appendChild(bmh);
      wrap.appendChild(el("ul", "bm", "<li class='empty' style='border:0'>Пока нет закладок.</li>"));
      body.appendChild(wrap);
    }
    d.appendChild(body);
    document.body.appendChild(d);
    return d;
  }

  /* ---------- панель настроек ---------- */
  function buildSet() {
    var d = el("aside", "drawer");
    d.id = "drawer-set";
    var head = el("header");
    head.appendChild(el("span", null, "Оформление"));
    var x = el("button", null, "×");
    x.addEventListener("click", closePanels);
    head.appendChild(x);
    d.appendChild(head);
    var body = el("div", "body");

    function seg(label, items, get, set) {
      var w = el("div", "opt");
      w.appendChild(el("label", null, label));
      var s = el("div", "seg");
      items.forEach(function (it) {
        var b = el("button");
        b.type = "button"; b.textContent = it.l;
        b.setAttribute("aria-pressed", String(get() === it.v));
        b.addEventListener("click", function () { set(it.v); store(LS.set, cur); applySettings(cur); syncControls(); });
        s.appendChild(b);
      });
      w.appendChild(s);
      body.appendChild(w);
    }

    // темы
    var tw = el("div", "opt");
    tw.appendChild(el("label", null, "Тема"));
    var sw = el("div", "swatches");
    var cols = { paper: "#f7f2e7", sepia: "#eaddc4", night: "#14181b" };
    var names = { paper: "Бумага", sepia: "Сепия", night: "Ночь" };
    THEMES.forEach(function (t) {
      var b = el("button");
      b.type = "button"; b.title = names[t]; b.style.background = cols[t];
      b.setAttribute("data-theme-btn", t);
      b.addEventListener("click", function () { cur.theme = t; store(LS.set, cur); applySettings(cur); syncControls(); });
      sw.appendChild(b);
    });
    tw.appendChild(sw);
    body.appendChild(tw);

    seg("Размер шрифта", [
      { l: "A−", v: 0.9375 }, { l: "A", v: 1.0625 }, { l: "A+", v: 1.1875 }, { l: "A++", v: 1.3125 }
    ], function () { return cur.size; }, function (v) { cur.size = v; });

    seg("Междустрочный интервал", [
      { l: "плотно", v: 1.55 }, { l: "обычно", v: 1.78 }, { l: "просто­рно", v: 2.05 }
    ], function () { return cur.lh; }, function (v) { cur.lh = v; });

    seg("Ширина колонки", [
      { l: "узкая", v: 30 }, { l: "книжная", v: 34 }, { l: "широкая", v: 40 }
    ], function () { return cur.width; }, function (v) { cur.width = v; });

    seg("Шрифт", [
      { l: "Антиква", v: "serif" }, { l: "Гротеск", v: "sans" }
    ], function () { return cur.face; }, function (v) { cur.face = v; });

    body.appendChild(el("p", "hint",
      "Клавиши: <kbd>O</kbd> оглавление · <kbd>S</kbd> оформление · <kbd>T</kbd> тема · <kbd>B</kbd> закладка · <kbd>←</kbd>/<kbd>→</kbd> страницы. Настройки хранятся в вашем браузере и работают без сети."));

    d.appendChild(body);
    document.body.appendChild(d);
    return d;
  }

  function syncControls() {
    var sw = document.querySelectorAll("[data-theme-btn]");
    for (var i = 0; i < sw.length; i++)
      sw[i].setAttribute("aria-pressed", String(sw[i].getAttribute("data-theme-btn") === cur.theme));
    var b = document.getElementById("btn-theme");
    if (b) b.textContent = cur.theme === "night" ? "Ночь" : cur.theme === "sepia" ? "Сепия" : "Бумага";
  }

  var drawerToc = null, drawerSet = null;
  function ensureDrawers() {
    if (!drawerToc) drawerToc = buildToc();
    if (!drawerSet) drawerSet = buildSet();
    syncControls();
  }

  if (document.getElementById("btn-toc"))
    document.getElementById("btn-toc").addEventListener("click", function () { ensureDrawers(); openPanel(drawerToc); renderBm(); });
  if (document.getElementById("btn-set"))
    document.getElementById("btn-set").addEventListener("click", function () { ensureDrawers(); openPanel(drawerSet); });
  if (document.getElementById("btn-theme"))
    document.getElementById("btn-theme").addEventListener("click", function () { cycleTheme(1); });

  /* ---------- закладки ---------- */
  function renderBm() {
    var list = document.querySelector("#drawer-toc .bm");
    if (!list) return;
    var arr = store(LS.bm) || [];
    if (!arr.length) { list.innerHTML = "<li class='empty' style='border:0'>Пока нет закладок.</li>"; return; }
    list.innerHTML = "";
    arr.slice().reverse().forEach(function (m) {
      var li = el("li");
      var a = el("a", null, (m.label || m.slug));
      a.href = m.slug + ".html#bm=" + m.top;
      li.appendChild(a);
      li.appendChild(el("span", "when", fmtTime(m.ts)));
      var del = el("button", null, "убрать");
      del.addEventListener("click", function () {
        var rest = (store(LS.bm) || []).filter(function (z) { return z.ts !== m.ts; });
        store(LS.bm, rest);
        renderBm();
      });
      li.appendChild(del);
      list.appendChild(li);
    });
  }

  if (document.getElementById("btn-bm")) {
    document.getElementById("btn-bm").addEventListener("click", function () {
      var c = chapterBySlug(slug());
      if (!c) return;
      var top = Math.round(window.pageYOffset);
      var arr = store(LS.bm) || [];
      arr.push({ slug: c.slug, top: top, ts: Date.now(), label: "Ч." + c.n + " · " + c.title });
      store(LS.bm, arr);
      this.classList.add("on");
      this.textContent = "Есть";
      setTimeout(function () {
        var b = document.getElementById("btn-bm");
        if (b) { b.classList.remove("on"); b.textContent = "Закладка"; }
      }, 1400);
    });
  }

  /* ---------- переходы «назад/вперёд» ---------- */
  var nav = document.querySelector(".pagenav");
  if (nav) {
    var i = idxOf(slug());
    if (i >= 0) {
      nav.hidden = false;
      if (i > 0 || true) {
        var back = el("a", "prev");
        back.href = i === 0 ? "index.html" : BOOK.chapters[i - 1].slug + ".html";
        back.innerHTML = "<span class='k'>" + (i === 0 ? "К титулу" : "Назад") + "</span><span class='t'>" +
          (i === 0 ? "Титул и оглавление" : "Глава " + BOOK.chapters[i - 1].n + ". " + BOOK.chapters[i - 1].title) + "</span>";
        nav.appendChild(back);
      }
      var fwd = el("a", "next");
      var last = i === BOOK.chapters.length - 1;
      fwd.href = last ? "posleslovie.html" : BOOK.chapters[i + 1].slug + ".html";
      fwd.innerHTML = "<span class='k'>" + (last ? "Послесловие" : "Вперёд") + "</span><span class='t'>" +
        (last ? "Невинность и цена выбора" : "Глава " + BOOK.chapters[i + 1].n + ". " + BOOK.chapters[i + 1].title) + "</span>";
      nav.appendChild(fwd);
    } else {
      nav.hidden = false;
      var extra = BOOK.extra.map(function (x) { return x.slug; });
      var k = extra.indexOf(location.pathname.split("/").pop());
      if (k >= 0) {
        var a1 = el("a", "prev", "<span class='k'>Назад</span><span class='t'>" + (k > 0 ? BOOK.extra[k - 1].name : "Оглавление издания") + "</span>");
        a1.href = k > 0 ? BOOK.extra[k - 1].slug : "index.html";
        var a2 = el("a", "next", "<span class='k'>Вперёд</span><span class='t'>" + (k < extra.length - 1 ? BOOK.extra[k + 1].name : "К титулу и оглавлению") + "</span>");
        a2.href = k < extra.length - 1 ? BOOK.extra[k + 1].slug : "index.html";
        nav.appendChild(a1); nav.appendChild(a2);
      } else {
        var a3 = el("a", "next", "<span class='k'>Вперёд</span><span class='t'>Глава 1. Комната над рю Катина</span>");
        a3.href = "glava-01.html";
        nav.appendChild(a3);
      }
    }
  }

  /* ---------- позиция чтения ---------- */
  var curSlug = slug();
  function remember() {
    if (!isChapter) return;
    store(LS.last, { slug: curSlug, top: Math.round(window.pageYOffset), ts: Date.now(), pct: paintPct() });
  }
  function paintPct() {
    var h = document.body.scrollHeight - window.innerHeight;
    return h > 0 ? Math.round((window.pageYOffset / h) * 100) : 0;
  }
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { paintRibbon(); remember(); ticking = false; });
  }, { passive: true });

  window.addEventListener("load", function () {
    paintRibbon();
    var last = store(LS.last);
    var h = location.hash;
    if (h && h.indexOf("#bm=") === 0) {
      var t = parseInt(h.slice(4), 10);
      if (!isNaN(t)) setTimeout(function () { window.scrollTo(0, t); }, 60);
      return;
    }
    if (last && last.slug === curSlug && last.top > 400) {
      setTimeout(function () { window.scrollTo(0, last.top); }, 40);
    }
  });
  paintRibbon();
})();
