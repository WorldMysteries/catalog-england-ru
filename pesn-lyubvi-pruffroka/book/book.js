/* «Любовная песнь Дж. Альфреда Пруфрока» — читательские механики издания.
   Чистый JS без зависимостей: темы, кегль, прогресс, закладки, полка на главной. */
(function () {
  "use strict";

  var KEY = "eliot.";
  var root = document.documentElement;
  var body = document.body;
  var page = body.getAttribute("data-page") || "";

  function $sel(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pctText(p) { return Math.round(clamp(p, 0, 1) * 100) + "%"; }

  var store = {
    get: function (k, d) {
      try { var v = localStorage.getItem(KEY + k); return v === null ? d : v; } catch (e) { return d; }
    },
    set: function (k, v) {
      try { localStorage.setItem(KEY + k, v); return true; } catch (e) { return false; }
    },
    json: function (k, d) {
      var raw = this.get(k, null);
      if (!raw) return d;
      try { return JSON.parse(raw); } catch (e) { return d; }
    }
  };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  /* ---------- Уведомления ---------- */
  var toastEl = null, toastTimer = null;
  function toast(message) {
    if (!toastEl) {
      toastEl = el("div", "toast");
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add("is-on");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toastEl.classList.remove("is-on"); }, 2400);
  }

  /* ---------- Темы оформления ---------- */
  var THEMES = { paper: "#F4EEE2", sepia: "#E8DCC5", night: "#12161B" };
  function setTheme(theme) {
    if (!THEMES[theme]) theme = "paper";
    root.setAttribute("data-theme", theme);
    store.set("theme", theme);
    $all("[data-theme-set]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-theme-set") === theme ? "true" : "false");
    });
    var meta = $sel("#themeColor");
    if (meta) meta.setAttribute("content", THEMES[theme]);
  }
  setTheme(root.getAttribute("data-theme") || "paper");
  $all("[data-theme-set]").forEach(function (btn) {
    btn.addEventListener("click", function () { setTheme(btn.getAttribute("data-theme-set")); });
  });

  /* ---------- Размер основного текста ---------- */
  function setFontSize(delta) {
    var current = parseInt(root.getAttribute("data-fs"), 10);
    if (isNaN(current)) current = 1;
    var next = clamp(current + delta, 0, 3);
    root.setAttribute("data-fs", String(next));
    store.set("fs", String(next));
  }
  $all("[data-fs-step]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var step = parseInt(btn.getAttribute("data-fs-step"), 10);
      setFontSize(isNaN(step) ? 0 : step);
    });
  });

  /* ---------- Стрелки ← → листают соседние страницы ---------- */
  document.addEventListener("keydown", function (event) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    var target = event.target;
    var tag = target && target.tagName ? target.tagName.toLowerCase() : "";
    if (tag === "input" || tag === "textarea" || tag === "select" || (target && target.isContentEditable)) return;
    var rel = event.key === "ArrowRight" ? "next" : "prev";
    var link = $sel('.pager a[rel="' + rel + '"]');
    if (!link) return;
    if (link.getAttribute("aria-disabled") === "true") return;
    event.preventDefault();
    window.location.href = link.getAttribute("href");
  });

  /* ---------- Полка читателя на главной ---------- */
  function recordFrom(target) {
    return {
      slug: target.slug,
      title: target.title,
      sub: target.sub || "",
      href: target.href,
      p: typeof target.p === "number" ? target.p : 0,
      ts: target.ts || Date.now()
    };
  }

  function renderShelf() {
    var shelf = $sel("#shelf");
    if (!shelf) return;
    var lastBox = $sel("#shelfLast");
    var marksBox = $sel("#shelfMarks");
    var marksList = $sel("#shelfMarksList");
    if (!lastBox || !marksBox || !marksList) return;

    var last = store.json("last", null);
    var marks = store.json("marks", {}) || {};
    var keys = Object.keys(marks).filter(function (k) {
      return marks[k] && typeof marks[k] === "object" && marks[k].title && marks[k].href;
    }).sort(function (a, b) { return (marks[b].ts || 0) - (marks[a].ts || 0); });

    lastBox.textContent = "";
    var hasLast = last && typeof last === "object" && last.title && last.href && typeof last.p === "number" && last.p > 0.002;
    if (hasLast) {
      lastBox.appendChild(el("p", "last__k", "Вы остановились"));
      var link = el("a", "last__link");
      link.href = last.href + "?resume=1";
      link.appendChild(el("span", "last__t", last.title));
      link.appendChild(el("span", "last__m", (last.sub ? last.sub + " · " : "") + "прочитано " + pctText(last.p)));
      var bar = el("div", "last__bar");
      bar.setAttribute("aria-hidden", "true");
      var fill = el("span");
      fill.style.width = pctText(last.p);
      bar.appendChild(fill);
      lastBox.appendChild(link);
      lastBox.appendChild(bar);
    } else {
      lastBox.appendChild(el("p", "last__k", "Вы ещё не начали читать"));
      lastBox.appendChild(el("p", "last__empty", "Откройте поэму — издание запомнит, где вы остановились, и предложит продолжить с этого места."));
    }

    marksList.textContent = "";
    keys.forEach(function (key) {
      var m = marks[key];
      var li = el("li", "marks__item");
      var a = el("a", "marks__link");
      a.href = m.href + "?mark=1";
      a.appendChild(el("span", "marks__t", m.title));
      a.appendChild(el("span", "marks__p", pctText(m.p)));
      var rm = el("button", "marks__rm", "убрать");
      rm.type = "button";
      rm.setAttribute("aria-label", "Убрать закладку: " + m.title);
      rm.addEventListener("click", function () {
        var all = store.json("marks", {}) || {};
        delete all[key];
        store.set("marks", JSON.stringify(all));
        renderShelf();
        toast("Закладка убрана");
      });
      li.appendChild(a);
      li.appendChild(rm);
      marksList.appendChild(li);
    });

    marksBox.hidden = keys.length === 0;
    shelf.hidden = !(hasLast || keys.length);
  }

  if (page === "home") renderShelf();

  /* ---------- Читальня: прогресс, место, закладка, подсказка «Далее» ---------- */
  var slug = body.getAttribute("data-slug");
  if (page === "reader" && slug) {
    var docEl = document.documentElement;
    var bar = $sel("#progressBar");
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var currentPage = {
      slug: slug,
      title: body.getAttribute("data-title") || slug,
      sub: body.getAttribute("data-sub") || "",
      href: body.getAttribute("data-href") || (window.location.pathname.split("/").pop() || "index.html")
    };
    var armed = false;
    var saveTimer = null;

    function scrollTop() { return window.pageYOffset || docEl.scrollTop || 0; }
    function maxScroll() { return Math.max(0, docEl.scrollHeight - window.innerHeight); }
    function ratio() {
      var max = maxScroll();
      return max > 0 ? clamp(scrollTop() / max, 0, 1) : 0;
    }

    function updateBar() {
      if (bar) bar.style.width = (ratio() * 100).toFixed(1) + "%";
    }

    function saveLast() {
      if (!armed) return;
      if (scrollTop() <= 0) return;
      var target = recordFrom(currentPage);
      target.p = +ratio().toFixed(4);
      store.set("last", JSON.stringify(target));
    }

    function onScroll() {
      var ticking = false;
      return function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
          ticking = false;
          updateBar();
          updateDock();
          if (saveTimer !== null) return;
          saveTimer = window.setTimeout(function () { saveTimer = null; saveLast(); }, 350);
        });
      };
    }

    var bmButtons = $all("[data-bookmark]");
    function paintBookmark() {
      var marks = store.json("marks", {}) || {};
      var m = marks[slug];
      bmButtons.forEach(function (btn) {
        btn.hidden = false;
        btn.setAttribute("aria-pressed", m ? "true" : "false");
        var caption = m ? "Снять закладку" : "Поставить закладку в этом месте";
        btn.title = caption;
        if (btn.classList.contains("dock__mark")) {
          btn.setAttribute("aria-label", caption);
        } else {
          var label = $sel(".bm__label", btn);
          if (label) label.textContent = m ? "Закладка · " + pctText(m.p) : "Закладка";
        }
      });
    }

    /* Восстановление позиции по ?resume=1 или ?mark=1 */
    var restoreRatio = null;
    try {
      var params = new URLSearchParams(window.location.search);
      if (!window.location.hash) {
        if (params.has("resume")) {
          var savedLast = store.json("last", null);
          if (savedLast && savedLast.slug === slug && typeof savedLast.p === "number") restoreRatio = savedLast.p;
        } else if (params.has("mark")) {
          var savedMarks = store.json("marks", {}) || {};
          if (savedMarks[slug] && typeof savedMarks[slug].p === "number") restoreRatio = savedMarks[slug].p;
        }
      }
    } catch (e) { restoreRatio = null; }

    function applyRatio(value) {
      var max = maxScroll();
      if (max <= 0) return;
      window.scrollTo(0, Math.round(max * clamp(value, 0, 1)));
    }

    function restorePosition() {
      if (restoreRatio === null) { armed = true; updateBar(); return; }
      applyRatio(restoreRatio);
      updateBar();
      updateDock();
      armed = true;
      if (window.history && window.history.replaceState) {
        try { window.history.replaceState(null, "", window.location.pathname + window.location.hash); } catch (e) { /* не критично */ }
      }
    }

    /* Плавающая подсказка «Далее»: следующее движение/раздел или следующая страница */
    var dock = $sel("#dock");
    var dockGo = $sel("#dockGo");
    var dockTitle = $sel("#dockTitle");
    var stops = $all("[data-stop]");

    function nextTarget() {
      var line = scrollTop() + 140;
      var index = -1;
      for (var i = 0; i < stops.length; i++) {
        var top = stops[i].getBoundingClientRect().top + scrollTop();
        if (top <= line) index = i;
      }
      var nextStop = stops[index + 1];
      if (nextStop) {
        return { label: nextStop.getAttribute("data-stop-title") || "следующий раздел", stop: nextStop };
      }
      var nextLink = $sel('.pager a[rel="next"]');
      if (nextLink) {
        var titleEl = $sel(".pager__t", nextLink);
        return { label: titleEl ? titleEl.textContent : "следующая страница", href: nextLink.getAttribute("href") };
      }
      return null;
    }

    function updateDock() {
      if (!dock) return;
      var nearBottom = maxScroll() - scrollTop() < 110;
      if (scrollTop() < 420 || nearBottom) { dock.hidden = true; return; }
      var target = nextTarget();
      if (!target) { dock.hidden = true; return; }
      if (dockTitle) dockTitle.textContent = target.label;
      if (dockGo) dockGo.setAttribute("aria-label", "Далее: " + target.label);
      dock.hidden = false;
    }

    if (dockGo) {
      dockGo.addEventListener("click", function () {
        var target = nextTarget();
        if (!target) return;
        if (target.stop) {
          target.stop.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        } else if (target.href) {
          window.location.href = target.href;
        }
      });
    }

    function toggleBookmark() {
      var marks = store.json("marks", {}) || {};
      if (marks[slug]) {
        delete marks[slug];
        store.set("marks", JSON.stringify(marks));
        toast("Закладка снята");
      } else {
        var target = recordFrom(currentPage);
        target.p = +ratio().toFixed(4);
        target.ts = Date.now();
        marks[slug] = target;
        store.set("marks", JSON.stringify(marks));
        toast("Закладка поставлена: " + pctText(target.p) + " текста");
      }
      paintBookmark();
    }
    bmButtons.forEach(function (btn) { btn.addEventListener("click", toggleBookmark); });
    paintBookmark();

    window.addEventListener("scroll", onScroll(), { passive: true });
    window.addEventListener("resize", function () { updateBar(); updateDock(); });
    window.addEventListener("pagehide", saveLast);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") saveLast();
    });

    window.addEventListener("load", function () {
      restorePosition();
      if (document.fonts && document.fonts.ready && restoreRatio !== null) {
        document.fonts.ready.then(function () {
          applyRatio(restoreRatio);
          updateBar();
        });
      }
    });

    updateBar();
    updateDock();
  }
})();
