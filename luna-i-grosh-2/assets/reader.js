/* «Луна и грош» — Сомерсет Моэм. Логика чтения, закладок, заметок и поиска. */
(function () {
  "use strict";

  var KEY = "luna1919:";
  var TOTAL_CHAPTERS = 58;
  var root = document.documentElement;
  var body = document.body;

  /* ---------- Хранилище ---------- */
  function get(k, d) {
    try {
      var v = localStorage.getItem(KEY + k);
      return v === null ? d : v;
    } catch (e) {
      return d;
    }
  }

  function set(k, v) {
    try {
      localStorage.setItem(KEY + k, v);
    } catch (e) {}
  }

  function readJSON(k, d) {
    try {
      var raw = get(k, "");
      if (!raw) return d;
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : d;
    } catch (e) {
      return d;
    }
  }

  function writeJSON(k, v) {
    set(k, JSON.stringify(v));
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function norm(s) {
    return String(s || "").toLowerCase().replace(/ё/g, "е").trim();
  }

  function plural(n, one, few, many) {
    var m10 = n % 10;
    var m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }

  function fmtDate(ts) {
    if (!ts) return "";
    try {
      return new Date(ts).toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
    } catch (e) {
      return "";
    }
  }

  function copyText(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        toast(okMsg || "Скопировано");
      }, function () {
        fallbackCopy(text, okMsg);
      });
    } else {
      fallbackCopy(text, okMsg);
    }
  }

  function fallbackCopy(text, okMsg) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      toast(okMsg || "Скопировано");
    } catch (e) {
      toast("Не удалось скопировать");
    }
    document.body.removeChild(ta);
  }

  /* ---------- Уведомление ---------- */
  var toastEl = null;
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-show");
    }, 2300);
  }

  /* ---------- Настройки оформления ---------- */
  var FS_LABELS = ["16", "17,5", "19", "21", "23"];

  function syncPressed(selector, attr, val) {
    var els = document.querySelectorAll(selector);
    for (var i = 0; i < els.length; i++) {
      els[i].setAttribute("aria-pressed", els[i].getAttribute(attr) === val ? "true" : "false");
    }
  }

  function setTheme(t) {
    if (t !== "paper" && t !== "sepia" && t !== "night") t = "paper";
    root.setAttribute("data-theme", t);
    set("theme", t);
    syncPressed("[data-set-theme]", "data-set-theme", t);
  }

  function setFs(n) {
    var c = Math.max(0, Math.min(4, n));
    root.setAttribute("data-fs", String(c));
    set("fs", String(c));
    var downs = document.querySelectorAll("[data-fs-step='-1']");
    var ups = document.querySelectorAll("[data-fs-step='1']");
    for (var i = 0; i < downs.length; i++) downs[i].disabled = c <= 0;
    for (var j = 0; j < ups.length; j++) ups[j].disabled = c >= 4;
    var lbl = document.getElementById("fs-val");
    if (lbl) lbl.textContent = FS_LABELS[c] + " пт";
  }

  function setPref(name, val, allowed, def) {
    if (allowed.indexOf(val) === -1) val = def;
    root.setAttribute("data-" + name, val);
    set(name, val);
    syncPressed("[data-set-" + name + "]", "data-set-" + name, val);
  }

  function setFocus(on) {
    var v = on ? "1" : "0";
    root.setAttribute("data-focus", v);
    set("focus", v);
    var btn = document.getElementById("focus-toggle");
    if (btn) {
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      var st = btn.querySelector("[data-focus-state]");
      if (st) st.textContent = on ? "Вкл." : "Выкл.";
    }
  }

  // Инициализация сохранённых настроек
  setTheme(root.getAttribute("data-theme") || "paper");
  setFs(parseInt(root.getAttribute("data-fs") || "2", 10));
  setPref("font", get("font", "literata"), ["literata", "classic", "sans"], "literata");
  setPref("lh", get("lh", "normal"), ["tight", "normal", "loose"], "normal");
  setPref("width", get("width", "normal"), ["narrow", "normal", "wide"], "normal");
  setPref("para", get("para", "indent"), ["indent", "spaced"], "indent");
  setPref("align", get("align", "left"), ["left", "justify"], "left");
  setFocus(get("focus", "0") === "1");

  document.addEventListener("click", function (e) {
    var el = e.target.closest ? e.target.closest("button") : null;
    if (!el) return;
    if (el.hasAttribute("data-set-theme")) setTheme(el.getAttribute("data-set-theme"));
    else if (el.hasAttribute("data-fs-step")) {
      var cur = parseInt(root.getAttribute("data-fs") || "2", 10);
      setFs(cur + parseInt(el.getAttribute("data-fs-step"), 10));
    } else if (el.hasAttribute("data-set-font")) {
      setPref("font", el.getAttribute("data-set-font"), ["literata", "classic", "sans"], "literata");
    } else if (el.hasAttribute("data-set-lh")) {
      setPref("lh", el.getAttribute("data-set-lh"), ["tight", "normal", "loose"], "normal");
    } else if (el.hasAttribute("data-set-width")) {
      setPref("width", el.getAttribute("data-set-width"), ["narrow", "normal", "wide"], "normal");
    } else if (el.hasAttribute("data-set-para")) {
      setPref("para", el.getAttribute("data-set-para"), ["indent", "spaced"], "indent");
    } else if (el.hasAttribute("data-set-align")) {
      setPref("align", el.getAttribute("data-set-align"), ["left", "justify"], "left");
    } else if (el.id === "focus-toggle") {
      setFocus(root.getAttribute("data-focus") !== "1");
    }
  });

  /* ---------- Счётчик закладок и цитат в меню ---------- */
  function updateNavCounts() {
    var bms = Object.keys(readJSON("bm", {})).length;
    var qs = readJSON("quotes", []).length;
    var total = bms + qs;
    var badges = document.querySelectorAll("[data-bm-count]");
    for (var i = 0; i < badges.length; i++) {
      badges[i].textContent = String(total);
      badges[i].hidden = total === 0;
    }
  }
  updateNavCounts();

  function countReadChapters() {
    var read = readJSON("read", {});
    var n = 0;
    for (var k in read) {
      if (Object.prototype.hasOwnProperty.call(read, k) && read[k] && /^glava-\d\d$/.test(k)) n++;
    }
    return n;
  }

  /* ---------- Мобильное меню ---------- */
  var menuBtn = document.getElementById("menu-toggle");
  var mobileNav = document.getElementById("mobile-nav");
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", function () {
      var open = mobileNav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* ---------- Панель «Аа» (настройки текста) ---------- */
  var aaBtn = document.getElementById("aa-btn");
  var aaPop = document.getElementById("aa-pop");
  function closeAa() {
    if (aaPop && !aaPop.hidden) {
      aaPop.hidden = true;
      if (aaBtn) aaBtn.setAttribute("aria-expanded", "false");
    }
  }
  if (aaBtn && aaPop) {
    aaBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var willOpen = aaPop.hidden;
      aaPop.hidden = !willOpen;
      aaBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
      if (willOpen && window.innerWidth > 600) {
        aaPop.style.left = "0";
        aaPop.style.right = "auto";
        var r = aaPop.getBoundingClientRect();
        if (r.right > window.innerWidth - 16) {
          aaPop.style.left = "auto";
          aaPop.style.right = "0";
        }
      } else if (willOpen) {
        aaPop.style.left = "";
        aaPop.style.right = "";
      }
    });
    document.addEventListener("click", function (e) {
      if (!aaPop.hidden && !aaPop.contains(e.target) && !aaBtn.contains(e.target)) closeAa();
    });
  }

  /* ---------- Выдвижное содержание ---------- */
  var drawerEl = null;
  var drawerBackdrop = null;
  var drawerInput = null;
  var drawerBody = null;
  var currentSlug = body.getAttribute("data-slug") || "";

  function renderDrawerList(filter) {
    if (!drawerBody || !window.MOON_TOC) return;
    var q = norm(filter);
    var read = readJSON("read", {});
    var bm = readJSON("bm", {});
    var prog = readJSON("prog", {});
    var html = "";
    var lastGroup = "";
    var shown = 0;

    for (var i = 0; i < window.MOON_TOC.length; i++) {
      var item = window.MOON_TOC[i];
      var hay = norm(item.num + " " + item.n + " " + item.title + " " + item.part);
      if (q && hay.indexOf(q) === -1) continue;
      if (item.part !== lastGroup) {
        lastGroup = item.part;
        html += '<div class="drawer-group-title">' + esc(item.part) + "</div>";
      }
      var cls = "drawer-item" + (item.slug === currentSlug ? " is-current" : "");
      var mark = "";
      var markCls = "d-mark";
      if (bm[item.slug]) mark += "★ ";
      if (read[item.slug]) {
        mark += "✓";
        markCls += " is-read";
      } else if (prog[item.slug] && prog[item.slug] >= 0.05) {
        mark += Math.round(prog[item.slug] * 100) + "%";
      } else {
        mark += item.min + " мин";
      }
      html += '<a class="' + cls + '" href="' + esc(item.slug) + '.html">' +
        '<span class="d-num">' + esc(item.num) + "</span>" +
        '<span class="d-title">' + esc(item.title) + "</span>" +
        '<span class="' + markCls + '">' + esc(mark.trim()) + "</span>" +
        "</a>";
      shown++;
    }
    if (!shown) {
      html = '<p class="toc-empty" style="margin:16px 8px">Ничего не найдено</p>';
    }
    drawerBody.innerHTML = html;
  }

  function ensureDrawer() {
    if (drawerEl) return;
    drawerBackdrop = document.createElement("div");
    drawerBackdrop.className = "drawer-backdrop";
    drawerBackdrop.hidden = true;

    drawerEl = document.createElement("aside");
    drawerEl.className = "drawer";
    drawerEl.setAttribute("role", "dialog");
    drawerEl.setAttribute("aria-modal", "true");
    drawerEl.setAttribute("aria-label", "Содержание книги");
    drawerEl.innerHTML =
      '<div class="drawer-head">' +
        "<h2>Содержание</h2>" +
        '<button type="button" class="icon-btn" id="drawer-close" aria-label="Закрыть содержание">✕</button>' +
      "</div>" +
      '<div class="drawer-search">' +
        '<input type="search" class="input-search" id="drawer-filter" placeholder="Глава, номер или тема…" aria-label="Фильтр глав">' +
      "</div>" +
      '<div class="drawer-body" id="drawer-body"></div>';

    document.body.appendChild(drawerBackdrop);
    document.body.appendChild(drawerEl);
    drawerInput = document.getElementById("drawer-filter");
    drawerBody = document.getElementById("drawer-body");

    drawerBackdrop.addEventListener("click", closeDrawer);
    document.getElementById("drawer-close").addEventListener("click", closeDrawer);
    drawerInput.addEventListener("input", function () {
      renderDrawerList(drawerInput.value);
    });
  }

  function openDrawer() {
    if (!window.MOON_TOC) {
      location.href = "index.html#toc";
      return;
    }
    ensureDrawer();
    renderDrawerList(drawerInput.value || "");
    drawerBackdrop.hidden = false;
    requestAnimationFrame(function () {
      drawerEl.classList.add("is-open");
      var cur = drawerBody.querySelector(".is-current");
      if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: "center" });
    });
    document.body.style.overflow = "hidden";
  }

  function closeDrawer() {
    if (!drawerEl || !drawerEl.classList.contains("is-open")) return;
    drawerEl.classList.remove("is-open");
    drawerBackdrop.hidden = true;
    document.body.style.overflow = "";
  }

  var tocOpeners = document.querySelectorAll("[data-open-toc]");
  for (var ti = 0; ti < tocOpeners.length; ti++) {
    tocOpeners[ti].addEventListener("click", openDrawer);
  }

  /* ---------- Всплывающие примечания ---------- */
  var fnPop = null;
  var activeFnBtn = null;

  function closeFnPop() {
    if (fnPop) fnPop.hidden = true;
    if (activeFnBtn) {
      activeFnBtn.setAttribute("aria-expanded", "false");
      activeFnBtn = null;
    }
  }

  function openFnPop(btn) {
    var id = btn.getAttribute("data-fn");
    var li = id ? document.getElementById(id) : null;
    if (!li) return;
    if (activeFnBtn === btn && fnPop && !fnPop.hidden) {
      closeFnPop();
      return;
    }
    closeFnPop();
    if (!fnPop) {
      fnPop = document.createElement("div");
      fnPop.className = "fn-popover";
      fnPop.setAttribute("role", "dialog");
      fnPop.setAttribute("aria-label", "Примечание");
      document.body.appendChild(fnPop);
    }
    var clone = li.cloneNode(true);
    var back = clone.querySelector(".fn-back");
    if (back) back.remove();
    var num = btn.textContent.trim();
    fnPop.innerHTML =
      '<div class="fn-pop-head">' +
        "<span>Примечание " + esc(num) + "</span>" +
        '<button type="button" class="fn-pop-close" aria-label="Закрыть">×</button>' +
      "</div>" +
      '<p class="fn-pop-body">' + clone.innerHTML.trim() + "</p>" +
      '<div class="fn-pop-foot"><a href="#' + esc(id) + '">К списку примечаний ↓</a></div>';
    fnPop.hidden = false;
    fnPop.querySelector(".fn-pop-close").addEventListener("click", closeFnPop);
    fnPop.querySelector(".fn-pop-foot a").addEventListener("click", closeFnPop);

    var r = btn.getBoundingClientRect();
    var pw = fnPop.offsetWidth;
    var ph = fnPop.offsetHeight;
    var left = Math.max(14, Math.min(window.innerWidth - pw - 14, r.left + r.width / 2 - pw / 2));
    var top = r.bottom + 10;
    if (top + ph > window.innerHeight - 14 && r.top - ph - 10 > 14) {
      top = r.top - ph - 10;
    }
    fnPop.style.left = left + "px";
    fnPop.style.top = top + "px";
    btn.setAttribute("aria-expanded", "true");
    activeFnBtn = btn;
  }

  document.addEventListener("click", function (e) {
    var fnBtn = e.target.closest ? e.target.closest(".fn-ref") : null;
    if (fnBtn) {
      e.preventDefault();
      e.stopPropagation();
      openFnPop(fnBtn);
      return;
    }
    if (fnPop && !fnPop.hidden && !fnPop.contains(e.target)) closeFnPop();
  });

  /* ---------- Страница чтения (глава или послесловие) ---------- */
  function scrollPos() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    return max > 0 ? Math.min(1, Math.max(0, (window.pageYOffset || h.scrollTop) / max)) : 1;
  }

  function highlightTargetParagraph() {
    var m = location.hash.match(/^#(p-\d+)$/);
    if (!m) return;
    var el = document.getElementById(m[1]);
    if (!el) return;
    var prev = document.querySelectorAll(".prose p.is-target");
    for (var i = 0; i < prev.length; i++) prev[i].classList.remove("is-target");
    el.classList.add("is-target");
    setTimeout(function () {
      el.classList.remove("is-target");
    }, 4500);
  }

  var pageTitle = body.getAttribute("data-title") || "";
  if (currentSlug) {
    var bar = document.getElementById("bar");
    var floatTools = document.getElementById("float-tools");
    var ticking = false;
    var saveTimer = null;
    var isChapter = /^glava-\d\d$/.test(currentSlug);
    var autoMarked = false;

    // Восстановление позиции #pos=0.xx
    var posMatch = location.hash.match(/^#pos=([0-9.]+)/);
    if (posMatch) {
      var frac = Math.max(0, Math.min(1, parseFloat(posMatch[1]) || 0));
      window.addEventListener("load", function () {
        var h = document.documentElement;
        window.scrollTo({ top: (h.scrollHeight - h.clientHeight) * frac, behavior: "auto" });
      });
    } else if (/^#p-\d+$/.test(location.hash)) {
      window.addEventListener("load", highlightTargetParagraph);
    }
    window.addEventListener("hashchange", highlightTargetParagraph);

    // Кнопка «Прочитано»
    var readBtns = document.querySelectorAll("[data-toggle-read]");
    function paintRead() {
      var read = readJSON("read", {});
      var on = !!read[currentSlug];
      for (var i = 0; i < readBtns.length; i++) {
        readBtns[i].setAttribute("aria-pressed", on ? "true" : "false");
        var span = readBtns[i].querySelector("span");
        if (span) span.textContent = on ? "Прочитано ✓" : "Отметить прочитанной";
      }
    }
    function setChapterRead(on, silent) {
      var read = readJSON("read", {});
      if (on) read[currentSlug] = Date.now();
      else delete read[currentSlug];
      writeJSON("read", read);
      paintRead();
      if (!silent) toast(on ? "Глава отмечена как прочитанная" : "Отметка о прочтении снята");
    }
    for (var ri = 0; ri < readBtns.length; ri++) {
      readBtns[ri].addEventListener("click", function () {
        var read = readJSON("read", {});
        setChapterRead(!read[currentSlug], false);
      });
    }
    paintRead();

    // Закладка на страницу
    var bmBtns = document.querySelectorAll("[data-toggle-bm]");
    function paintBm() {
      var all = readJSON("bm", {});
      var on = !!all[currentSlug];
      for (var i = 0; i < bmBtns.length; i++) {
        bmBtns[i].setAttribute("aria-pressed", on ? "true" : "false");
        var span = bmBtns[i].querySelector("span");
        if (span) span.textContent = on ? "В закладках" : "Закладка";
        bmBtns[i].setAttribute("title", on ? "Снять закладку (B)" : "Поставить закладку (B)");
      }
    }
    function toggleBm() {
      var all = readJSON("bm", {});
      if (all[currentSlug]) {
        delete all[currentSlug];
        writeJSON("bm", all);
        toast("Закладка снята");
      } else {
        var p = +scrollPos().toFixed(3);
        all[currentSlug] = { title: pageTitle, pos: p, ts: Date.now() };
        writeJSON("bm", all);
        toast("Закладка поставлена (" + Math.round(p * 100) + "%)");
      }
      paintBm();
      updateNavCounts();
    }
    for (var bi = 0; bi < bmBtns.length; bi++) {
      bmBtns[bi].addEventListener("click", toggleBm);
    }
    paintBm();

    // Сохранение позиции при прокрутке
    function persistScroll(p) {
      var rounded = +p.toFixed(3);
      writeJSON("last", { slug: currentSlug, title: pageTitle, pos: rounded, ts: Date.now() });
      var prog = readJSON("prog", {});
      if (!prog[currentSlug] || rounded > prog[currentSlug]) {
        prog[currentSlug] = rounded;
        writeJSON("prog", prog);
      }
      if (isChapter && !autoMarked && p >= 0.90) {
        var h = document.documentElement;
        if (h.scrollHeight - h.clientHeight > 120) {
          var read = readJSON("read", {});
          if (!read[currentSlug]) {
            autoMarked = true;
            setChapterRead(true, true);
          }
        }
      }
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var p = scrollPos();
        if (bar) bar.style.width = (p * 100).toFixed(1) + "%";
        if (floatTools) {
          var y = window.pageYOffset || document.documentElement.scrollTop;
          floatTools.classList.toggle("is-visible", y > 420);
        }
        if (fnPop && !fnPop.hidden) closeFnPop();
        clearTimeout(saveTimer);
        saveTimer = setTimeout(function () { persistScroll(p); }, 250);
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    var topBtn = document.getElementById("to-top");
    if (topBtn) {
      topBtn.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    // Сохранение цитаты
    function saveQuote(text, pid) {
      var clean = String(text || "").replace(/\s+/g, " ").trim();
      if (clean.length < 6) return;
      if (clean.length > 900) clean = clean.slice(0, 900).trim() + "…";
      var list = readJSON("quotes", []);
      for (var i = 0; i < list.length; i++) {
        if (list[i].slug === currentSlug && list[i].text === clean) {
          toast("Эта цитата уже сохранена");
          return;
        }
      }
      list.unshift({
        id: "q" + Date.now() + Math.floor(Math.random() * 1000),
        slug: currentSlug,
        title: pageTitle,
        pid: pid || "",
        text: clean,
        note: "",
        ts: Date.now()
      });
      writeJSON("quotes", list);
      updateNavCounts();
      toast("Цитата сохранена в «Закладки»");
    }

    // Якорь-кнопка на полях абзаца (копирование ссылки)
    var prose = document.querySelector(".prose[data-book-text]");
    if (prose) {
      var ps = prose.querySelectorAll("p[id^='p-']");
      for (var pi = 0; pi < ps.length; pi++) {
        (function (pEl) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "p-anchor";
          btn.textContent = "¶";
          btn.setAttribute("aria-label", "Скопировать ссылку на абзац");
          btn.setAttribute("title", "Скопировать ссылку на абзац (Shift+клик — в цитаты)");
          btn.addEventListener("click", function (ev) {
            ev.stopPropagation();
            if (ev.shiftKey) {
              var clone = pEl.cloneNode(true);
              var extra = clone.querySelectorAll(".p-anchor, .fn-ref");
              for (var x = 0; x < extra.length; x++) extra[x].remove();
              saveQuote(clone.textContent, pEl.id);
              btn.classList.add("is-saved");
              return;
            }
            var url = location.href.split("#")[0] + "#" + pEl.id;
            copyText(url, "Ссылка на абзац скопирована");
          });
          pEl.appendChild(btn);
        })(ps[pi]);
      }

      // Всплывающая кнопка при выделении текста
      var qPop = null;
      var pendingQuote = null;
      function hideQuotePop() {
        if (qPop) qPop.hidden = true;
        pendingQuote = null;
      }
      function checkSelection() {
        var sel = window.getSelection ? window.getSelection() : null;
        if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
          hideQuotePop();
          return;
        }
        var txt = sel.toString().replace(/\s+/g, " ").trim();
        if (txt.length < 10 || txt.length > 1000) {
          hideQuotePop();
          return;
        }
        var range = sel.getRangeAt(0);
        var node = range.commonAncestorContainer;
        var el = node.nodeType === 1 ? node : node.parentElement;
        if (!el || !prose.contains(el)) {
          hideQuotePop();
          return;
        }
        var pHost = el.closest ? el.closest("p[id^='p-']") : null;
        var rect = range.getBoundingClientRect();
        if (!rect.width && !rect.height) return;
        pendingQuote = { text: txt, pid: pHost ? pHost.id : "" };
        if (!qPop) {
          qPop = document.createElement("div");
          qPop.className = "quote-pop";
          qPop.innerHTML =
            '<button type="button" data-q-save>Сохранить цитату</button>' +
            '<button type="button" data-q-copy>Копировать</button>';
          document.body.appendChild(qPop);
          qPop.querySelector("[data-q-save]").addEventListener("mousedown", function (e) {
            e.preventDefault();
            if (pendingQuote) saveQuote(pendingQuote.text, pendingQuote.pid);
            if (window.getSelection) window.getSelection().removeAllRanges();
            hideQuotePop();
          });
          qPop.querySelector("[data-q-copy]").addEventListener("mousedown", function (e) {
            e.preventDefault();
            if (pendingQuote) {
              copyText("«" + pendingQuote.text + "» — С. Моэм, «Луна и грош» (" + pageTitle + ")", "Цитата скопирована");
            }
            if (window.getSelection) window.getSelection().removeAllRanges();
            hideQuotePop();
          });
        }
        qPop.hidden = false;
        var cx = Math.max(115, Math.min(window.innerWidth - 115, rect.left + rect.width / 2));
        var cy = Math.max(54, rect.top - 10);
        qPop.style.left = cx + "px";
        qPop.style.top = cy + "px";
      }
      document.addEventListener("mouseup", function () { setTimeout(checkSelection, 20); });
      document.addEventListener("scroll", hideQuotePop, { passive: true });
    }
  }

  /* ---------- Горячие клавиши ---------- */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeFnPop();
      closeAa();
      closeDrawer();
      if (mobileNav && mobileNav.classList.contains("is-open")) {
        mobileNav.classList.remove("is-open");
        if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
      }
      return;
    }
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target && e.target.isContentEditable)) return;

    if (e.key === "/") {
      var localInput = document.getElementById("search-input") || document.getElementById("gloss-search");
      if (localInput) {
        e.preventDefault();
        localInput.focus();
      } else {
        e.preventDefault();
        location.href = "poisk.html";
      }
      return;
    }

    if (currentSlug) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        var rel = e.key === "ArrowRight" ? "next" : "prev";
        var link = document.querySelector('a[rel="' + rel + '"]');
        if (link) location.href = link.href;
      } else if (e.key === "t" || e.key === "T" || e.key === "е" || e.key === "Е") {
        if (drawerEl && drawerEl.classList.contains("is-open")) closeDrawer();
        else openDrawer();
      } else if (e.key === "b" || e.key === "B" || e.key === "и" || e.key === "И") {
        var bmBtn = document.querySelector("[data-toggle-bm]");
        if (bmBtn) bmBtn.click();
      }
    }
  });

  /* ---------- Главная страница (index.html) ---------- */
  if (body.classList.contains("page-home")) {
    var readMap = readJSON("read", {});
    var progMap = readJSON("prog", {});
    var bmMap = readJSON("bm", {});
    var readCount = countReadChapters();

    // Общий прогресс
    var opWrap = document.getElementById("overall-prog");
    var opText = document.getElementById("overall-text");
    var opFill = document.getElementById("overall-fill");
    if (opWrap && opText && opFill) {
      var pct = Math.round((readCount / TOTAL_CHAPTERS) * 100);
      opText.textContent = "Прочитано " + readCount + " из " + TOTAL_CHAPTERS + " (" + pct + "%)";
      opFill.style.width = pct + "%";
    }

    // Блок «Продолжить чтение»
    var last = readJSON("last", null);
    var resumeEl = document.getElementById("resume");
    if (last && last.slug && resumeEl) {
      var lp = Math.round((last.pos || 0) * 100);
      resumeEl.hidden = false;
      resumeEl.innerHTML =
        '<div class="resume-info">' +
          '<span class="resume-label">Вы остановились</span>' +
          '<span class="resume-title">' + esc(last.title) + "</span>" +
          '<span class="resume-meta">На этой странице: ' + lp + "% · всего прочитано " + readCount + " из " + TOTAL_CHAPTERS + " " + plural(TOTAL_CHAPTERS, "главы", "глав", "глав") + "</span>" +
        "</div>" +
        '<a class="btn primary sm" href="' + esc(last.slug) + ".html#pos=" + esc(last.pos || 0) + '">Продолжить →</a>';
    }

    // Блок закладок
    function renderHomeBookmarks() {
      var all = readJSON("bm", {});
      var keys = Object.keys(all);
      var box = document.getElementById("mine");
      var ul = document.getElementById("bm-list");
      if (!box || !ul) return;
      keys.sort(function (a, b) { return (all[b].ts || 0) - (all[a].ts || 0); });
      box.hidden = keys.length === 0;
      ul.innerHTML = "";
      keys.slice(0, 6).forEach(function (k) {
        var li = document.createElement("li");
        var p = Math.round((all[k].pos || 0) * 100);
        li.innerHTML =
          '<a href="' + esc(k) + ".html#pos=" + esc(all[k].pos || 0) + '">' +
            '<span class="bm-t">' + esc(all[k].title) + "</span>" +
            '<span class="bm-p">Позиция ' + p + "%" + (all[k].ts ? " · " + esc(fmtDate(all[k].ts)) : "") + "</span>" +
          "</a>" +
          '<button type="button" class="bm-del" data-del-bm="' + esc(k) + '" aria-label="Удалить закладку">Снять</button>';
        ul.appendChild(li);
      });
    }
    var bmListEl = document.getElementById("bm-list");
    if (bmListEl) {
      bmListEl.addEventListener("click", function (e) {
        var k = e.target.getAttribute && e.target.getAttribute("data-del-bm");
        if (!k) return;
        var all = readJSON("bm", {});
        delete all[k];
        writeJSON("bm", all);
        bmMap = all;
        renderHomeBookmarks();
        paintTocStatuses();
        updateNavCounts();
      });
    }
    renderHomeBookmarks();

    // Отметки статуса у глав в оглавлении
    function paintTocStatuses() {
      var items = document.querySelectorAll(".toc-list li[data-slug]");
      for (var i = 0; i < items.length; i++) {
        var sl = items[i].getAttribute("data-slug");
        var slot = items[i].querySelector(".toc-status");
        if (!slot) continue;
        var out = "";
        if (bmMap[sl]) out += '<span class="toc-badge is-bm">закладка</span>';
        if (readMap[sl]) out += '<span class="toc-badge is-read">✓ прочитано</span>';
        else if (progMap[sl] && progMap[sl] >= 0.05) {
          out += '<span class="toc-badge is-prog">' + Math.round(progMap[sl] * 100) + "%</span>";
        }
        slot.innerHTML = out;
      }
    }
    paintTocStatuses();

    // Фильтр оглавления по частям и поисковой строке
    var activeFilter = "all";
    var tocSearch = document.getElementById("toc-search");
    var tocGroups = document.querySelectorAll(".toc-group");
    var tocChips = document.querySelectorAll("[data-toc-filter]");
    var tocEmpty = document.getElementById("toc-empty");

    function applyTocFilter() {
      var q = norm(tocSearch ? tocSearch.value : "");
      var anyVisible = false;
      for (var g = 0; g < tocGroups.length; g++) {
        var grp = tocGroups[g];
        var gKey = grp.getAttribute("data-group");
        var groupMatch = activeFilter === "all" || gKey === activeFilter;
        if (!groupMatch) {
          grp.hidden = true;
          continue;
        }
        var lis = grp.querySelectorAll("li");
        var vis = 0;
        for (var i = 0; i < lis.length; i++) {
          var ok = !q || norm(lis[i].textContent + " " + (lis[i].getAttribute("data-n") || "")).indexOf(q) !== -1;
          lis[i].hidden = !ok;
          if (ok) vis++;
        }
        grp.hidden = vis === 0;
        if (vis > 0) anyVisible = true;
      }
      if (tocEmpty) tocEmpty.hidden = anyVisible;
    }

    for (var ci = 0; ci < tocChips.length; ci++) {
      tocChips[ci].addEventListener("click", function (e) {
        activeFilter = e.currentTarget.getAttribute("data-toc-filter");
        for (var a = 0; a < tocChips.length; a++) {
          tocChips[a].setAttribute("aria-pressed", tocChips[a] === e.currentTarget ? "true" : "false");
        }
        applyTocFilter();
      });
    }
    if (tocSearch) tocSearch.addEventListener("input", applyTocFilter);

    // Переключатель «Подробно / Компактно»
    var tocSec = document.getElementById("toc");
    var viewBtns = document.querySelectorAll("[data-toc-view]");
    function setTocView(v) {
      if (v !== "compact") v = "full";
      if (tocSec) tocSec.setAttribute("data-view", v);
      set("tocview", v);
      syncPressed("[data-toc-view]", "data-toc-view", v);
    }
    setTocView(get("tocview", "full"));
    for (var vi = 0; vi < viewBtns.length; vi++) {
      viewBtns[vi].addEventListener("click", function (e) {
        setTocView(e.currentTarget.getAttribute("data-toc-view"));
      });
    }

    // Клик по карточке маршрута: сбрасывает фильтр и плавно ведёт к нужной части
    var jLinks = document.querySelectorAll("[data-jump-group]");
    for (var ji = 0; ji < jLinks.length; ji++) {
      jLinks[ji].addEventListener("click", function () {
        if (activeFilter !== "all" || (tocSearch && tocSearch.value)) {
          activeFilter = "all";
          if (tocSearch) tocSearch.value = "";
          syncPressed("[data-toc-filter]", "data-toc-filter", "all");
          applyTocFilter();
        }
      });
    }
  }

  /* ---------- Словарь героев и мест (personazhi.html) ---------- */
  if (body.classList.contains("page-glossary")) {
    var gFilter = "all";
    var gChips = document.querySelectorAll("[data-gloss-filter]");
    var gInput = document.getElementById("gloss-search");
    var gSecs = document.querySelectorAll(".gloss-section");
    var gEmpty = document.getElementById("gloss-empty");

    function applyGloss() {
      var q = norm(gInput ? gInput.value : "");
      var total = 0;
      for (var s = 0; s < gSecs.length; s++) {
        var sec = gSecs[s];
        var cat = sec.getAttribute("data-cat");
        if (gFilter !== "all" && cat !== gFilter) {
          sec.hidden = true;
          continue;
        }
        var cards = sec.querySelectorAll(".gloss-card");
        var vis = 0;
        for (var c = 0; c < cards.length; c++) {
          var ok = !q || norm(cards[c].textContent).indexOf(q) !== -1;
          cards[c].hidden = !ok;
          if (ok) vis++;
        }
        sec.hidden = vis === 0;
        total += vis;
      }
      if (gEmpty) gEmpty.hidden = total > 0;
    }

    for (var gi = 0; gi < gChips.length; gi++) {
      gChips[gi].addEventListener("click", function (e) {
        gFilter = e.currentTarget.getAttribute("data-gloss-filter");
        syncPressed("[data-gloss-filter]", "data-gloss-filter", gFilter);
        applyGloss();
      });
    }
    if (gInput) gInput.addEventListener("input", applyGloss);
  }

  /* ---------- Поиск по всему роману (poisk.html) ---------- */
  if (body.classList.contains("page-search")) {
    var sInput = document.getElementById("search-input");
    var sForm = document.getElementById("search-form");
    var sStatus = document.getElementById("search-status");
    var sList = document.getElementById("search-results");
    var sMore = document.getElementById("search-more");
    var sChips = document.querySelectorAll("[data-search-part]");
    var sPart = "all";
    var allHits = [];
    var shownCount = 0;
    var PAGE = 30;
    var lastTerms = [];

    function highlightSnippet(text, terms) {
      var lower = text.toLowerCase().replace(/ё/g, "е");
      var firstIdx = -1;
      for (var t = 0; t < terms.length; t++) {
        var idx = lower.indexOf(terms[t]);
        if (idx !== -1 && (firstIdx === -1 || idx < firstIdx)) firstIdx = idx;
      }
      if (firstIdx === -1) firstIdx = 0;
      var start = Math.max(0, firstIdx - 110);
      var end = Math.min(text.length, firstIdx + 210);
      if (start > 0) {
        var sp = text.indexOf(" ", start);
        if (sp !== -1 && sp < firstIdx) start = sp + 1;
      }
      if (end < text.length) {
        var ep = text.lastIndexOf(" ", end);
        if (ep > firstIdx + 20) end = ep;
      }
      var slice = text.slice(start, end);
      var sliceLow = slice.toLowerCase().replace(/ё/g, "е");
      // Собираем интервалы совпадений
      var ranges = [];
      for (var k = 0; k < terms.length; k++) {
        var term = terms[k];
        if (!term) continue;
        var pos = 0;
        while ((pos = sliceLow.indexOf(term, pos)) !== -1) {
          ranges.push([pos, pos + term.length]);
          pos += term.length;
        }
      }
      ranges.sort(function (a, b) { return a[0] - b[0]; });
      var merged = [];
      for (var r = 0; r < ranges.length; r++) {
        if (!merged.length || ranges[r][0] > merged[merged.length - 1][1]) {
          merged.push([ranges[r][0], ranges[r][1]]);
        } else if (ranges[r][1] > merged[merged.length - 1][1]) {
          merged[merged.length - 1][1] = ranges[r][1];
        }
      }
      var out = "";
      var cur = 0;
      for (var m = 0; m < merged.length; m++) {
        out += esc(slice.slice(cur, merged[m][0]));
        out += "<mark>" + esc(slice.slice(merged[m][0], merged[m][1])) + "</mark>";
        cur = merged[m][1];
      }
      out += esc(slice.slice(cur));
      return (start > 0 ? "… " : "") + out + (end < text.length ? " …" : "");
    }

    function renderMore() {
      var next = allHits.slice(shownCount, shownCount + PAGE);
      var frag = document.createDocumentFragment();
      for (var i = 0; i < next.length; i++) {
        var h = next[i];
        var li = document.createElement("li");
        li.className = "search-hit";
        li.innerHTML =
          '<div class="search-hit-head">' +
            '<a href="' + esc(h.slug) + ".html#p-" + h.p + '">Глава ' + esc(h.num) + ". " + esc(h.title) + "</a>" +
            "<span>" + esc(h.partName) + " · абзац " + h.p + "</span>" +
          "</div>" +
          "<p>" + highlightSnippet(h.text, lastTerms) + "</p>";
        frag.appendChild(li);
      }
      sList.appendChild(frag);
      shownCount += next.length;
      if (sMore) {
        sMore.hidden = shownCount >= allHits.length;
        if (!sMore.hidden) {
          sMore.textContent = "Показать ещё (" + (allHits.length - shownCount) + ")";
        }
      }
    }

    function runSearch(raw, pushUrl) {
      var idx = window.MOON_INDEX || [];
      var q = norm(raw);
      sList.innerHTML = "";
      allHits = [];
      shownCount = 0;
      if (sMore) sMore.hidden = true;

      if (q.length < 2) {
        sStatus.textContent = "Введите слово или фразу (не короче двух букв) — поиск идёт по всем 58 главам романа, буквы «е» и «ё» не различаются.";
        return;
      }

      var exact = /^["«].*["»]$/.test(raw.trim());
      var terms = exact
        ? [norm(raw.trim().replace(/^["«]|["»]$/g, ""))]
        : q.split(/\s+/).filter(function (w) { return w.length >= 2; });
      if (!terms.length) terms = [q];
      lastTerms = terms;

      var chSet = {};
      for (var c = 0; c < idx.length; c++) {
        var ch = idx[c];
        if (sPart !== "all" && ch.g !== sPart) continue;
        for (var p = 0; p < ch.ps.length; p++) {
          var txt = ch.ps[p];
          var low = txt.toLowerCase().replace(/ё/g, "е");
          var ok = true;
          for (var t = 0; t < terms.length; t++) {
            if (low.indexOf(terms[t]) === -1) { ok = false; break; }
          }
          if (ok) {
            chSet[ch.s] = 1;
            allHits.push({
              slug: ch.s,
              num: ch.r,
              title: ch.t,
              partName: ch.pn,
              p: p + 1,
              text: txt
            });
          }
        }
      }

      var chCount = Object.keys(chSet).length;
      if (!allHits.length) {
        sStatus.textContent = "По запросу «" + raw.trim() + "» ничего не найдено. Попробуйте более короткую основу слова или снимите фильтр части.";
      } else {
        sStatus.textContent = "Найдено " + allHits.length + " " +
          plural(allHits.length, "фрагмент", "фрагмента", "фрагментов") +
          " в " + chCount + " " + plural(chCount, "главе", "главах", "главах") + ".";
        renderMore();
      }

      if (pushUrl && history.replaceState) {
        try {
          var u = "?q=" + encodeURIComponent(raw.trim()) + (sPart !== "all" ? "&part=" + encodeURIComponent(sPart) : "");
          history.replaceState(null, "", u);
        } catch (e) {}
      }
    }

    var sTimer = null;
    if (sInput) {
      sInput.addEventListener("input", function () {
        clearTimeout(sTimer);
        sTimer = setTimeout(function () { runSearch(sInput.value, true); }, 180);
      });
    }
    if (sForm) {
      sForm.addEventListener("submit", function (e) {
        e.preventDefault();
        runSearch(sInput.value, true);
      });
    }
    if (sMore) sMore.addEventListener("click", renderMore);

    for (var si = 0; si < sChips.length; si++) {
      sChips[si].addEventListener("click", function (e) {
        sPart = e.currentTarget.getAttribute("data-search-part");
        syncPressed("[data-search-part]", "data-search-part", sPart);
        if (sInput && sInput.value.trim().length >= 2) runSearch(sInput.value, true);
      });
    }

    var presets = document.querySelectorAll("[data-preset]");
    for (var pr = 0; pr < presets.length; pr++) {
      presets[pr].addEventListener("click", function (e) {
        var val = e.currentTarget.getAttribute("data-preset");
        if (sInput) {
          sInput.value = val;
          runSearch(val, true);
        }
      });
    }

    // Запрос из адресной строки
    try {
      var params = new URLSearchParams(location.search);
      var initPart = params.get("part");
      if (initPart) {
        sPart = initPart;
        syncPressed("[data-search-part]", "data-search-part", sPart);
      }
      var initQ = params.get("q");
      if (initQ && sInput) {
        sInput.value = initQ;
        runSearch(initQ, false);
      }
    } catch (e) {}
  }

  /* ---------- Закладки, цитаты и карта чтения (zakladki.html) ---------- */
  if (body.classList.contains("page-notebook")) {
    var mapEl = document.getElementById("chapter-map");
    var statEl = document.getElementById("nb-stat");
    var fillEl = document.getElementById("nb-fill");
    var nbBm = document.getElementById("nb-bm-list");
    var nbBmEmpty = document.getElementById("nb-bm-empty");
    var nbQ = document.getElementById("nb-quotes");
    var nbQEmpty = document.getElementById("nb-quotes-empty");
    var exportBtn = document.getElementById("export-notes");
    var resetBtn = document.getElementById("reset-progress");
    var resetConfirm = document.getElementById("reset-confirm");
    var resetYes = document.getElementById("reset-yes");
    var resetNo = document.getElementById("reset-no");

    function renderNotebook() {
      var read = readJSON("read", {});
      var prog = readJSON("prog", {});
      var bm = readJSON("bm", {});
      var quotes = readJSON("quotes", []);
      var rc = countReadChapters();
      var pct = Math.round((rc / TOTAL_CHAPTERS) * 100);

      if (statEl) statEl.textContent = "Прочитано " + rc + " из " + TOTAL_CHAPTERS + " глав (" + pct + "%)";
      if (fillEl) fillEl.style.width = pct + "%";

      if (mapEl && window.MOON_TOC) {
        var html = "";
        for (var i = 0; i < window.MOON_TOC.length; i++) {
          var it = window.MOON_TOC[i];
          if (!/^glava-\d\d$/.test(it.slug)) continue;
          var cls = "map-cell";
          if (read[it.slug]) cls += " is-read";
          else if (prog[it.slug] && prog[it.slug] >= 0.05) cls += " is-prog";
          if (bm[it.slug]) cls += " is-bm";
          html += '<a class="' + cls + '" href="' + esc(it.slug) + '.html" title="Глава ' + esc(it.num) + ". " + esc(it.title) + '">' + esc(it.num) + "</a>";
        }
        mapEl.innerHTML = html;
      }

      var bKeys = Object.keys(bm).sort(function (a, b) { return (bm[b].ts || 0) - (bm[a].ts || 0); });
      if (nbBm && nbBmEmpty) {
        nbBm.innerHTML = "";
        nbBmEmpty.hidden = bKeys.length > 0;
        bKeys.forEach(function (k) {
          var li = document.createElement("li");
          var p = Math.round((bm[k].pos || 0) * 100);
          li.innerHTML =
            '<a href="' + esc(k) + ".html#pos=" + esc(bm[k].pos || 0) + '">' +
              '<span class="bm-t">' + esc(bm[k].title) + "</span>" +
              '<span class="bm-p">Позиция ' + p + "%" + (bm[k].ts ? " · " + esc(fmtDate(bm[k].ts)) : "") + "</span>" +
            "</a>" +
            '<button type="button" class="bm-del" data-nb-del-bm="' + esc(k) + '">Удалить</button>';
          nbBm.appendChild(li);
        });
      }

      if (nbQ && nbQEmpty) {
        nbQ.innerHTML = "";
        nbQEmpty.hidden = quotes.length > 0;
        quotes.forEach(function (q) {
          var card = document.createElement("article");
          card.className = "quote-card";
          var href = esc(q.slug) + ".html" + (q.pid ? "#" + esc(q.pid) : "");
          card.innerHTML =
            "<blockquote>«" + esc(q.text) + "»</blockquote>" +
            '<div class="quote-card-foot">' +
              '<span><a href="' + href + '">' + esc(q.title) + "</a>" + (q.ts ? " · " + esc(fmtDate(q.ts)) : "") + "</span>" +
              '<div class="quote-card-actions">' +
                '<button type="button" class="btn sm" data-q-copy-id="' + esc(q.id) + '">Копировать</button>' +
                '<button type="button" class="btn sm ghost" data-q-del-id="' + esc(q.id) + '">Удалить</button>' +
              "</div>" +
            "</div>" +
            '<textarea data-q-note-id="' + esc(q.id) + '" placeholder="Личная заметка к цитате (сохраняется автоматически)…" aria-label="Заметка к цитате">' + esc(q.note || "") + "</textarea>";
          nbQ.appendChild(card);
        });
      }

      if (exportBtn) exportBtn.disabled = bKeys.length === 0 && quotes.length === 0;
      updateNavCounts();
    }

    if (nbBm) {
      nbBm.addEventListener("click", function (e) {
        var k = e.target.getAttribute && e.target.getAttribute("data-nb-del-bm");
        if (!k) return;
        var all = readJSON("bm", {});
        delete all[k];
        writeJSON("bm", all);
        renderNotebook();
        toast("Закладка удалена");
      });
    }

    if (nbQ) {
      nbQ.addEventListener("click", function (e) {
        var delId = e.target.getAttribute && e.target.getAttribute("data-q-del-id");
        var cpId = e.target.getAttribute && e.target.getAttribute("data-q-copy-id");
        if (delId) {
          var list = readJSON("quotes", []).filter(function (x) { return x.id !== delId; });
          writeJSON("quotes", list);
          renderNotebook();
          toast("Цитата удалена");
        } else if (cpId) {
          var found = readJSON("quotes", []).filter(function (x) { return x.id === cpId; })[0];
          if (found) {
            copyText("«" + found.text + "» — У. С. Моэм, «Луна и грош» (" + found.title + ")", "Цитата скопирована");
          }
        }
      });
      nbQ.addEventListener("input", function (e) {
        var id = e.target.getAttribute && e.target.getAttribute("data-q-note-id");
        if (!id) return;
        var list = readJSON("quotes", []);
        for (var i = 0; i < list.length; i++) {
          if (list[i].id === id) { list[i].note = e.target.value; break; }
        }
        writeJSON("quotes", list);
      });
    }

    if (exportBtn) {
      exportBtn.addEventListener("click", function () {
        var bm = readJSON("bm", {});
        var quotes = readJSON("quotes", []);
        var lines = ["Уильям Сомерсет Моэм — «Луна и грош»", "Закладки и выписки", "====================================", ""];
        var bk = Object.keys(bm);
        if (bk.length) {
          lines.push("ЗАКЛАДКИ:");
          bk.forEach(function (k) {
            lines.push("• " + bm[k].title + " (" + Math.round((bm[k].pos || 0) * 100) + "%)");
          });
          lines.push("");
        }
        if (quotes.length) {
          lines.push("ЦИТАТЫ:");
          quotes.forEach(function (q, i) {
            lines.push((i + 1) + ". «" + q.text + "»");
            lines.push("   — " + q.title);
            if (q.note && q.note.trim()) lines.push("   Заметка: " + q.note.trim());
            lines.push("");
          });
        }
        var blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "luna-i-grosh-zametki.txt";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
        toast("Файл заметок сохранён");
      });
    }

    if (resetBtn && resetConfirm) {
      resetBtn.addEventListener("click", function () {
        resetBtn.hidden = true;
        resetConfirm.hidden = false;
      });
      if (resetNo) resetNo.addEventListener("click", function () {
        resetConfirm.hidden = true;
        resetBtn.hidden = false;
      });
      if (resetYes) resetYes.addEventListener("click", function () {
        writeJSON("read", {});
        writeJSON("prog", {});
        try { localStorage.removeItem(KEY + "last"); } catch (e) {}
        resetConfirm.hidden = true;
        resetBtn.hidden = false;
        renderNotebook();
        toast("Прогресс чтения сброшен");
      });
    }

    renderNotebook();
  }
})();
