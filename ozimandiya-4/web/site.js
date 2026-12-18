/* Читательские возможности издания: темы, кегль, номера строк, подстрочник,
   копирование, прогресс, закладки, панель содержания. Без внешних зависимостей. */
(function () {
  "use strict";

  var KEY = "ozymandias:reading:v1";
  var THEMES = ["parchment", "sepia", "night"];
  var THEME_COLORS = { parchment: "#f5efe4", sepia: "#e9dcc5", night: "#131210" };
  var root = document.documentElement;
  var doc = document;
  var body = doc.body || doc.getElementsByTagName("body")[0];
  var pageId = body.getAttribute("data-page") || "";
  var kind = body.getAttribute("data-kind") || "";
  var isChapter = kind === "chapter";

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function el(tag, cls, text) {
    var node = doc.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  /* ---------- сведения о страницах из оглавления ---------- */
  function chapterIds() {
    var ids = [];
    $all("#toc .toc-row[data-chapter]").forEach(function (row) {
      var id = row.getAttribute("data-chapter");
      if (id && ids.indexOf(id) === -1) ids.push(id);
    });
    return ids;
  }

  function pageInfo(id) {
    if (!id || !/^[a-z]+$/.test(id)) return null;
    var row = $('#toc .toc-row[data-chapter="' + id + '"]');
    if (row) {
      var t = $(".toc-row__title", row);
      var n = $(".toc-row__num", row);
      var label = "";
      if (t) {
        var clone = t.cloneNode(true);
        Array.prototype.forEach.call(clone.querySelectorAll(".toc-row__work"), function (w) {
          if (w.parentNode) w.parentNode.removeChild(w);
        });
        label = clone.textContent.replace(/\s+/g, " ").trim();
      }
      return {
        file: row.getAttribute("href"),
        id: id,
        num: n ? n.textContent.replace(/\s+/g, " ").trim() : "",
        title: label || id,
        chapter: true
      };
    }
    var extra = $('#toc [data-extra="' + id + '"]');
    if (extra) {
      return {
        file: extra.getAttribute("href"),
        id: id,
        num: "",
        title: extra.textContent.replace(/\s+/g, " ").trim(),
        chapter: false
      };
    }
    return null;
  }

  function iconArrow() {
    var svg = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "ico");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    var p = doc.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", "M4.5 12h14.5M13 6l6 6-6 6");
    p.setAttribute("fill", "none");
    p.setAttribute("stroke", "currentColor");
    p.setAttribute("stroke-width", "1.5");
    p.setAttribute("stroke-linecap", "round");
    p.setAttribute("stroke-linejoin", "round");
    svg.appendChild(p);
    return svg;
  }

  /* ---------- состояние ---------- */
  function defaultState() {
    return {
      theme: root.getAttribute("data-theme") || "parchment",
      fs: parseInt(root.getAttribute("data-fs") || "3", 10) || 3,
      linenums: root.getAttribute("data-linenums") !== "off",
      parallel: root.getAttribute("data-parallel") === "on",
      read: {},
      bookmarks: {},
      last: null
    };
  }

  function loadState() {
    var s = defaultState();
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return s;
      var p = JSON.parse(raw);
      if (!p || typeof p !== "object") return s;
      if (THEMES.indexOf(p.theme) !== -1) s.theme = p.theme;
      if (Number(p.fs) >= 1 && Number(p.fs) <= 5) s.fs = Math.round(Number(p.fs));
      if (typeof p.linenums === "boolean") s.linenums = p.linenums;
      if (typeof p.parallel === "boolean") s.parallel = p.parallel;
      if (p.read && typeof p.read === "object") {
        var ids = chapterIds();
        Object.keys(p.read).forEach(function (k) { if (ids.indexOf(k) !== -1) s.read[k] = p.read[k]; });
      }
      if (p.bookmarks && typeof p.bookmarks === "object") {
        Object.keys(p.bookmarks).forEach(function (k) { if (pageInfo(k)) s.bookmarks[k] = true; });
      }
      if (p.last && typeof p.last === "object" && typeof p.last.id === "string" && pageInfo(p.last.id)) {
        s.last = { id: p.last.id, scroll: Math.max(0, Number(p.last.scroll) || 0), at: Number(p.last.at) || 0 };
      }
    } catch (e) {}
    return s;
  }

  function saveState() {
    try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  var state = loadState();

  /* ---------- уведомления ---------- */
  var toastTimer = null;
  function toast(message) {
    var node = $("[data-toast]");
    if (!node) return;
    node.textContent = message;
    node.classList.add("is-on");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { node.classList.remove("is-on"); }, 2400);
  }

  /* ---------- тема ---------- */
  function applyTheme(theme, persist) {
    if (THEMES.indexOf(theme) === -1) theme = "parchment";
    state.theme = theme;
    root.setAttribute("data-theme", theme);
    $all("[data-theme-set]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-theme-set") === theme ? "true" : "false");
    });
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", THEME_COLORS[theme]);
    if (persist !== false) saveState();
  }
  $all("[data-theme-set]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyTheme(btn.getAttribute("data-theme-set"));
    });
  });

  /* ---------- размер текста ---------- */
  function applyFs(value, persist) {
    var fs = Math.max(1, Math.min(5, Math.round(Number(value) || 3)));
    state.fs = fs;
    root.setAttribute("data-fs", String(fs));
    $all("[data-size]").forEach(function (btn) {
      var dir = btn.getAttribute("data-size");
      btn.disabled = (dir === "minus" && fs <= 1) || (dir === "plus" && fs >= 5);
    });
    $all(".size-meter").forEach(function (meter) {
      $all("i", meter).forEach(function (bar, i) { bar.classList.toggle("is-on", i < fs); });
      meter.setAttribute("aria-label", "Размер текста: " + fs + " из 5");
    });
    if (persist !== false) saveState();
  }
  $all("[data-size]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyFs(state.fs + (btn.getAttribute("data-size") === "plus" ? 1 : -1));
    });
  });

  /* ---------- нумерация строк ---------- */
  function applyNums(on, persist) {
    state.linenums = !!on;
    root.setAttribute("data-linenums", on ? "on" : "off");
    $all("[data-nums-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (persist !== false) saveState();
  }
  $all("[data-nums-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () { applyNums(!state.linenums); });
  });

  /* ---------- подстрочник ---------- */
  function applyParallel(on, persist) {
    state.parallel = !!on;
    root.setAttribute("data-parallel", on ? "on" : "off");
    $all("[data-parallel-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (persist !== false) saveState();
  }
  $all("[data-parallel-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () { applyParallel(!state.parallel); });
  });

  /* ---------- чтение и отметки ---------- */
  function renderReadMarks() {
    var ids = chapterIds();
    var total = ids.length;
    var done = 0;
    ids.forEach(function (id) {
      var on = !!state.read[id];
      if (on) done++;
      $all('.toc-row[data-chapter="' + id + '"]').forEach(function (row) {
        row.classList.toggle("is-read", on);
      });
    });
    $all("[data-progress-text]").forEach(function (node) {
      node.textContent = "Прочитано " + done + " из " + total;
    });
    $all("[data-progress-bar]").forEach(function (node) {
      node.style.width = (total ? Math.round((done / total) * 100) : 0) + "%";
    });
  }

  function markRead(id) {
    if (!id || state.read[id]) return;
    state.read[id] = Date.now();
    saveState();
    renderReadMarks();
  }

  function saveLast() {
    if (!isChapter) return;
    var y = Math.round(window.pageYOffset || root.scrollTop || 0);
    state.last = { id: pageId, scroll: y, at: Date.now() };
    saveState();
  }

  var lastSaveTimer = null;
  function queueSaveLast() {
    if (!isChapter || lastSaveTimer) return;
    lastSaveTimer = window.setTimeout(function () { lastSaveTimer = null; saveLast(); }, 450);
  }

  var readDelayPassed = false;
  function checkRead() {
    if (!isChapter || state.read[pageId] || !readDelayPassed) return;
    var y = window.pageYOffset || root.scrollTop || 0;
    var full = Math.max(root.scrollHeight, body.scrollHeight);
    if (y + window.innerHeight >= full - 340) markRead(pageId);
  }

  var rafPending = false;
  function updateScrollbar() {
    var y = window.pageYOffset || root.scrollTop || 0;
    var full = Math.max(root.scrollHeight, body.scrollHeight);
    var max = full - window.innerHeight;
    var ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    var bar = $("[data-scrollbar]");
    if (bar) bar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
  }
  function onScroll() {
    if (!rafPending) {
      rafPending = true;
      window.requestAnimationFrame(function () { rafPending = false; updateScrollbar(); });
    }
    checkRead();
    queueSaveLast();
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", updateScrollbar);
  window.addEventListener("pagehide", function () { if (isChapter) saveLast(); });

  if (isChapter) {
    window.setTimeout(function () {
      readDelayPassed = true;
      checkRead();
      if ("IntersectionObserver" in window) {
        var sentinel = doc.getElementById("article-end");
        if (sentinel) {
          var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) { if (entry.isIntersecting) markRead(pageId); });
          }, { rootMargin: "0px 0px -8% 0px", threshold: 0 });
          io.observe(sentinel);
        }
      }
    }, 2600);
  }

  /* ---------- «продолжить чтение» ---------- */
  function renderResume() {
    var last = state.last;
    var info = last && pageInfo(last.id);
    $all("[data-resume]").forEach(function (slot) {
      slot.textContent = "";
      var inDrawer = !!slot.closest(".drawer");
      if (!info || (inDrawer && last.id === pageId)) { slot.hidden = true; return; }

      var link = el("a", "resume__link");
      link.href = info.file + "?resume=1";
      link.setAttribute("aria-label", "Продолжить чтение: " + info.title);
      var wrap = el("span", "resume__body");
      wrap.appendChild(el("span", "resume__eyebrow", "Продолжить чтение"));
      var title = el("span", "resume__title");
      if (info.num) title.appendChild(el("span", "resume__num", info.num + " "));
      title.appendChild(el("span", null, info.title));
      wrap.appendChild(title);
      wrap.appendChild(el("span", "resume__hint", "Открыть с того места, где вы остановились"));
      link.appendChild(wrap);
      var arrow = el("span", "resume__arrow");
      arrow.setAttribute("aria-hidden", "true");
      arrow.appendChild(iconArrow());
      link.appendChild(arrow);
      slot.appendChild(link);
      slot.hidden = false;
    });
  }

  function restoreScrollFromQuery() {
    try {
      if (!window.URLSearchParams) return;
      var params = new window.URLSearchParams(window.location.search);
      if (!params.has("resume") || !state.last || state.last.id !== pageId) return;
      var y = Number(state.last.scroll) || 0;
      var jump = function () {
        var previous = root.style.scrollBehavior;
        root.style.scrollBehavior = "auto";
        window.scrollTo(0, y);
        root.style.scrollBehavior = previous;
      };
      window.requestAnimationFrame(function () { window.requestAnimationFrame(jump); });
      if (doc.fonts && doc.fonts.ready && doc.fonts.ready.then) { doc.fonts.ready.then(jump); }
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", window.location.pathname + window.location.hash);
      }
    } catch (e) {}
  }

  /* ---------- закладки ---------- */
  function renderBookmarkButtons() {
    var on = !!state.bookmarks[pageId];
    $all("[data-bookmark-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.setAttribute("aria-label", on ? "Убрать страницу из закладок" : "Добавить страницу в закладки");
      btn.title = on ? "Убрать из закладок" : "В закладки";
    });
  }

  function renderBookmarks() {
    var list = $("[data-bookmark-list]");
    var section = $("[data-bookmarks]");
    if (!list || !section) return;
    var entries = Object.keys(state.bookmarks).map(pageInfo).filter(Boolean);
    list.textContent = "";
    if (!entries.length) { section.hidden = true; return; }
    section.hidden = false;
    entries.forEach(function (info) {
      var li = el("li", "bookmark-item");
      var a = el("a", "bookmark-item__link");
      a.href = info.file;
      if (info.num) a.appendChild(el("span", "bookmark-item__num", info.num));
      a.appendChild(el("span", null, info.title));
      li.appendChild(a);
      var remove = el("button", "bookmark-item__remove", "Убрать");
      remove.type = "button";
      remove.setAttribute("aria-label", "Убрать «" + info.title + "» из закладок");
      remove.addEventListener("click", function () {
        delete state.bookmarks[info.id];
        saveState();
        renderBookmarkButtons();
        renderBookmarks();
        toast("Закладка снята");
      });
      li.appendChild(remove);
      list.appendChild(li);
    });
  }

  $all("[data-bookmark-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var on = !state.bookmarks[pageId];
      if (on) state.bookmarks[pageId] = true; else delete state.bookmarks[pageId];
      saveState();
      renderBookmarkButtons();
      renderBookmarks();
      toast(on ? "Страница добавлена в закладки" : "Закладка снята");
    });
  });

  /* ---------- копирование стихотворения ---------- */
  function fallbackCopy(text) {
    var ta = el("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "readonly");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.opacity = "0";
    doc.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = doc.execCommand("copy"); } catch (e) { ok = false; }
    doc.body.removeChild(ta);
    return ok;
  }
  function copyText(text) {
    return new Promise(function (resolve) {
      if (window.navigator.clipboard && window.navigator.clipboard.writeText) {
        window.navigator.clipboard.writeText(text).then(
          function () { resolve(true); },
          function () { resolve(fallbackCopy(text)); }
        );
      } else {
        resolve(fallbackCopy(text));
      }
    });
  }
  function poemText(block) {
    var out = [];
    $all(".poem__stanza", block).forEach(function (stanza, si) {
      if (si) out.push("");
      $all(".poem__line", stanza).forEach(function (line) {
        var txt = $(".poem__txt", line);
        if (!txt) return;
        var clone = txt.cloneNode(true);
        $all(".poem__fn", clone).forEach(function (fn) { if (fn.parentNode) fn.parentNode.removeChild(fn); });
        out.push(clone.textContent.replace(/\s+$/, ""));
      });
    });
    var credit = $(".poem-credit", block);
    if (credit) {
      out.push("");
      out.push(credit.textContent.replace(/\s+/g, " ").trim());
    }
    return out.join("\n");
  }
  $all("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-copy");
      var block = $('[data-poem-figure="' + id + '"]');
      if (!block) return;
      copyText(poemText(block)).then(function (ok) {
        toast(ok ? "Текст стихотворения скопирован" : "Не удалось скопировать текст");
        if (ok) {
          btn.textContent = "Скопировано";
          window.setTimeout(function () { btn.textContent = "Копировать"; }, 2000);
        }
      });
    });
  });

  /* ---------- панель содержания ---------- */
  var drawer = doc.getElementById("toc");
  var panel = drawer ? $(".drawer__panel", drawer) : null;
  var lastFocus = null;
  var closeTimer = null;

  function openDrawer() {
    if (!drawer || !panel) return;
    if (closeTimer) { window.clearTimeout(closeTimer); closeTimer = null; }
    if (!drawer.hidden && drawer.classList.contains("is-open")) return;
    lastFocus = doc.activeElement;
    drawer.hidden = false;
    root.classList.add("has-drawer");
    $all("[data-toc-open]").forEach(function (b) { b.setAttribute("aria-expanded", "true"); });
    window.requestAnimationFrame(function () { drawer.classList.add("is-open"); });
    try { panel.focus({ preventScroll: true }); } catch (e) { panel.focus(); }
  }
  function closeDrawer(restoreFocus) {
    if (!drawer || drawer.hidden) return;
    drawer.classList.remove("is-open");
    root.classList.remove("has-drawer");
    $all("[data-toc-open]").forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
    closeTimer = window.setTimeout(function () {
      drawer.hidden = true;
      closeTimer = null;
      if (restoreFocus !== false && lastFocus && lastFocus.focus) {
        try { lastFocus.focus({ preventScroll: true }); } catch (e) { try { lastFocus.focus(); } catch (e2) {} }
      }
    }, 300);
  }
  $all("[data-toc-open]").forEach(function (btn) {
    btn.addEventListener("click", function (e) { e.preventDefault(); openDrawer(); });
  });
  if (drawer) {
    $all("[data-toc-close]", drawer).forEach(function (node) {
      node.addEventListener("click", function () { closeDrawer(); });
    });
    $all("a", drawer).forEach(function (a) {
      a.addEventListener("click", function () { closeDrawer(false); });
    });
    doc.addEventListener("keydown", function (e) {
      if (drawer.hidden || !drawer.classList.contains("is-open")) return;
      if (e.key === "Escape" || e.key === "Esc") { e.preventDefault(); closeDrawer(); return; }
      if (e.key !== "Tab" || !panel) return;
      var focusables = $all('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', panel).filter(function (n) {
        return n.offsetParent !== null;
      });
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && (doc.activeElement === first || doc.activeElement === panel)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* ---------- запуск ---------- */
  applyTheme(state.theme, false);
  applyFs(state.fs, false);
  applyNums(state.linenums, false);
  applyParallel(state.parallel, false);
  renderBookmarkButtons();
  renderReadMarks();
  renderResume();
  renderBookmarks();
  updateScrollbar();
  restoreScrollFromQuery();
})();
