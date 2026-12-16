(function () {
  "use strict";

  var KEY = "sheridan_scandal:";
  var root = document.documentElement;
  var globalBound = false;
  var pageController = null;
  var toastTimer = null;
  var activeSpeaker = null;
  var activeFnNum = null;
  var restoringPos = false;
  var popoverScrollY = 0;

  function get(k, fallback) {
    try {
      var v = localStorage.getItem(KEY + k);
      return v === null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }

  function set(k, v) {
    try {
      localStorage.setItem(KEY + k, v);
    } catch (e) {}
  }

  function readJSON(k, fallback) {
    try {
      var raw = get(k, "");
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function esc(str) {
    return String(str).replace(/[&<>"]/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch];
    });
  }

  function normRu(str) {
    return String(str).toLowerCase().replace(/ё/g, "е");
  }

  function scrollFraction() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    if (max <= 0) return 0;
    var y = window.pageYOffset || h.scrollTop || 0;
    return Math.min(1, Math.max(0, y / max));
  }

  function ensureToast() {
    var el = document.getElementById("reader-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "reader-toast";
      el.className = "toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    return el;
  }

  function showToast(msg) {
    var el = ensureToast();
    el.textContent = msg;
    el.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("is-show");
    }, 2200);
  }

  function setTheme(theme) {
    if (theme !== "paper" && theme !== "sepia" && theme !== "night") theme = "paper";
    root.setAttribute("data-theme", theme);
    set("theme", theme);
    var btns = document.querySelectorAll("[data-set-theme]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute("aria-pressed", btns[i].getAttribute("data-set-theme") === theme ? "true" : "false");
    }
  }

  function setFontSize(level) {
    var c = Math.max(0, Math.min(3, level));
    root.setAttribute("data-fs", String(c));
    set("fs", String(c));
    var dn = document.getElementById("fs-down");
    var up = document.getElementById("fs-up");
    if (dn) dn.disabled = c <= 0;
    if (up) up.disabled = c >= 3;
  }

  function currentFontSize() {
    var v = parseInt(root.getAttribute("data-fs") || "1", 10);
    return isNaN(v) ? 1 : v;
  }

  function syncDoneMarks() {
    var done = readJSON("done", {});
    var links = document.querySelectorAll("[data-page-slug]");
    var count = 0;
    var counted = {};
    for (var i = 0; i < links.length; i++) {
      var slug = links[i].getAttribute("data-page-slug");
      var isDone = !!done[slug];
      links[i].classList.toggle("is-done", isDone);
      if (isDone && !counted[slug] && links[i].getAttribute("data-track") === "1") {
        counted[slug] = true;
        count++;
      }
    }
    var stat = document.getElementById("toc-stat");
    if (stat) {
      var total = parseInt(stat.getAttribute("data-total") || "17", 10);
      stat.textContent = count > 0 ? "Прочитано " + count + " из " + total : total + " страниц чтения";
    }
  }

  function captureVisibleSnippet() {
    var speeches = document.querySelectorAll(".speech, .verse-line");
    var topY = 96;
    for (var i = 0; i < speeches.length; i++) {
      var rect = speeches[i].getBoundingClientRect();
      if (rect.bottom > topY) {
        var txt = (speeches[i].textContent || "").replace(/§/g, "").replace(/\s+/g, " ").trim();
        if (txt.length > 90) txt = txt.slice(0, 88).replace(/\s+\S*$/, "") + "…";
        return txt;
      }
    }
    return "";
  }

  /* Drawer */
  function openDrawer() {
    var d = document.getElementById("toc-drawer");
    var b = document.getElementById("drawer-backdrop");
    if (!d || !b) return;
    d.classList.add("is-open");
    b.classList.add("is-open");
    d.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    var cur = d.querySelector('a[aria-current="page"]');
    if (cur) {
      try { cur.scrollIntoView({ block: "center" }); } catch (e) {}
    }
    var closeBtn = d.querySelector(".drawer-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeDrawer() {
    var d = document.getElementById("toc-drawer");
    var b = document.getElementById("drawer-backdrop");
    if (!d || !b) return;
    d.classList.remove("is-open");
    b.classList.remove("is-open");
    d.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  /* Footnote popover */
  function ensurePopover() {
    var pop = document.getElementById("fn-popover");
    if (!pop) {
      pop = document.createElement("div");
      pop.id = "fn-popover";
      pop.className = "fn-popover";
      pop.setAttribute("role", "dialog");
      pop.setAttribute("aria-label", "Примечание");
      pop.hidden = true;
      pop.innerHTML =
        '<div class="fn-popover-head"><span id="fn-popover-label">Примечание</span>' +
        '<button type="button" class="fn-popover-close" aria-label="Закрыть">×</button></div>' +
        '<div id="fn-popover-body"></div>';
      document.body.appendChild(pop);
      pop.querySelector(".fn-popover-close").addEventListener("click", closeFootnote);
    }
    return pop;
  }

  function closeFootnote() {
    var pop = document.getElementById("fn-popover");
    if (pop) pop.hidden = true;
    activeFnNum = null;
  }

  function openFootnote(refEl, num) {
    if (activeFnNum === num) {
      closeFootnote();
      return true;
    }
    var li = document.getElementById("fn-" + num);
    if (!li) return false;
    activeFnNum = num;
    var clone = li.cloneNode(true);
    var backs = clone.querySelectorAll(".fn-back");
    for (var i = 0; i < backs.length; i++) backs[i].remove();

    var pop = ensurePopover();
    document.getElementById("fn-popover-label").textContent = "Примечание " + num;
    document.getElementById("fn-popover-body").innerHTML = clone.innerHTML.trim();
    pop.hidden = false;
    pop.style.left = "0px";
    pop.style.top = "0px";

    var rect = refEl.getBoundingClientRect();
    var pw = pop.offsetWidth;
    var ph = pop.offsetHeight;
    var margin = 12;
    var left = rect.left + rect.width / 2 - pw / 2;
    left = Math.max(margin, Math.min(window.innerWidth - pw - margin, left));

    var top = rect.bottom + 8;
    if (top + ph > window.innerHeight - margin) {
      top = Math.max(margin + 48, rect.top - ph - 8);
    }
    pop.style.left = Math.round(left) + "px";
    pop.style.top = Math.round(top) + "px";
    popoverScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    return true;
  }

  /* Speaker highlight */
  function setSpeakerHighlight(speakerId) {
    activeSpeaker = activeSpeaker === speakerId ? null : speakerId;
    var speeches = document.querySelectorAll(".speech[data-speaker]");
    var stages = document.querySelectorAll(".play-text .stage");
    for (var i = 0; i < speeches.length; i++) {
      var sid = speeches[i].getAttribute("data-speaker");
      speeches[i].classList.toggle("is-hl", !!activeSpeaker && sid === activeSpeaker);
      speeches[i].classList.toggle("is-dim", !!activeSpeaker && sid !== activeSpeaker);
    }
    for (var j = 0; j < stages.length; j++) {
      stages[j].classList.toggle("is-dim", !!activeSpeaker);
    }
    var pills = document.querySelectorAll(".tag-btn[data-speaker]");
    for (var k = 0; k < pills.length; k++) {
      pills[k].setAttribute("aria-pressed", pills[k].getAttribute("data-speaker") === activeSpeaker ? "true" : "false");
    }
    var reset = document.getElementById("cast-reset");
    if (reset) reset.hidden = !activeSpeaker;
  }

  function applyHashPosition(explicitHash) {
    var h = typeof explicitHash === "string" ? explicitHash : location.hash;
    if (!h) return;
    var pm = h.match(/#pos=([0-9.]+)/);
    if (pm) {
      var frac = parseFloat(pm[1]);
      if (!isNaN(frac)) {
        restoringPos = true;
        setTimeout(function () {
          var doc = document.documentElement;
          window.scrollTo({ top: Math.round((doc.scrollHeight - doc.clientHeight) * frac), behavior: "auto" });
          var bar = document.getElementById("bar");
          if (bar) bar.style.width = (frac * 100).toFixed(1) + "%";
          setTimeout(function () { restoringPos = false; }, 120);
        }, 45);
      }
      return;
    }
    var rm = h.match(/^#([a-zA-Z0-9_-]+)$/);
    if (rm) {
      var target = document.getElementById(rm[1]);
      if (target) {
        setTimeout(function () {
          target.scrollIntoView({ block: "center", behavior: "smooth" });
          if (target.classList.contains("speech")) {
            target.classList.remove("is-flash");
            void target.offsetWidth;
            target.classList.add("is-flash");
          }
        }, 60);
      }
    }
  }

  function navigateTo(href) {
    if (window.SheridanNav && window.SheridanNav.isActive()) {
      window.SheridanNav.go(href);
    } else {
      location.href = href;
    }
  }

  /* Filter chip groups (TOC / Characters / Glossary) */
  function bindFilterChips(signal) {
    var chips = document.querySelectorAll(".chip[data-filter]");
    var groups = document.querySelectorAll("[data-group]");
    if (!chips.length || !groups.length) return;
    for (var i = 0; i < chips.length; i++) {
      chips[i].addEventListener(
        "click",
        function (e) {
          var f = e.currentTarget.getAttribute("data-filter");
          for (var j = 0; j < chips.length; j++) {
            chips[j].setAttribute("aria-pressed", chips[j].getAttribute("data-filter") === f ? "true" : "false");
          }
          for (var k = 0; k < groups.length; k++) {
            var g = groups[k].getAttribute("data-group");
            groups[k].hidden = f !== "all" && g !== f;
          }
        },
        { signal: signal }
      );
    }
  }

  /* Home page bindings */
  function initHome(signal) {
    var last = readJSON("last", null);
    var rs = document.getElementById("resume");
    if (last && last.slug && rs) {
      var pct = Math.round((last.pos || 0) * 100);
      rs.hidden = false;
      rs.innerHTML =
        'Вы остановились на странице: <a href="' +
        esc(last.slug) +
        ".html#pos=" +
        esc(last.pos || 0) +
        '">' +
        esc(last.title) +
        "</a>" +
        (pct > 2 ? " (" + pct + "%)" : "");
      var ctaMain = document.getElementById("cta-read");
      if (ctaMain) {
        ctaMain.textContent = "Продолжить чтение";
        ctaMain.setAttribute("href", last.slug + ".html#pos=" + (last.pos || 0));
      }
    }

    function renderBookmarks() {
      var box = document.getElementById("mine");
      var ul = document.getElementById("bm-list");
      if (!box || !ul) return;
      var all = readJSON("bm", {});
      var keys = Object.keys(all);
      box.hidden = keys.length === 0;
      ul.innerHTML = "";
      for (var i = 0; i < keys.length; i++) {
        var slug = keys[i];
        var item = all[slug];
        var pct = Math.round((item.pos || 0) * 100);
        var li = document.createElement("li");
        var left = document.createElement("div");
        left.innerHTML =
          '<a class="bm-link" href="' +
          esc(slug) +
          ".html#pos=" +
          esc(item.pos || 0) +
          '">' +
          esc(item.title) +
          (pct > 0 ? " · " + pct + "%" : "") +
          "</a>" +
          (item.snippet ? '<span class="bm-meta">«' + esc(item.snippet) + "»</span>" : "");
        var btn = document.createElement("button");
        btn.type = "button";
        btn.setAttribute("data-del", slug);
        btn.textContent = "Удалить";
        li.appendChild(left);
        li.appendChild(btn);
        ul.appendChild(li);
      }
    }

    var ul = document.getElementById("bm-list");
    if (ul) {
      ul.addEventListener(
        "click",
        function (e) {
          var k = e.target && e.target.getAttribute("data-del");
          if (!k) return;
          var all = readJSON("bm", {});
          delete all[k];
          set("bm", JSON.stringify(all));
          renderBookmarks();
          showToast("Закладка удалена");
        },
        { signal: signal }
      );
      renderBookmarks();
    }
  }

  /* Reading page bindings */
  function initReaderPage(slug, title, signal) {
    var bar = document.getElementById("bar");
    var tick = false;
    var trackDone = document.body.getAttribute("data-track") === "1";

    function markDone() {
      if (!trackDone) return;
      var done = readJSON("done", {});
      if (!done[slug]) {
        done[slug] = 1;
        set("done", JSON.stringify(done));
        syncDoneMarks();
      }
    }

    function onScroll() {
      if (tick) return;
      tick = true;
      requestAnimationFrame(function () {
        tick = false;
        if (restoringPos) return;
        var p = scrollFraction();
        if (bar) bar.style.width = (p * 100).toFixed(1) + "%";
        set("last", JSON.stringify({ slug: slug, title: title, pos: +p.toFixed(3) }));
        if (p >= 0.85) markDone();
        var pop = document.getElementById("fn-popover");
        if (pop && !pop.hidden) {
          var curY = window.pageYOffset || document.documentElement.scrollTop || 0;
          if (Math.abs(curY - popoverScrollY) > 140) closeFootnote();
        }
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true, signal: signal });
    onScroll();

    // Very short pages that don't scroll much
    setTimeout(function () {
      if (signal.aborted) return;
      var h = document.documentElement;
      if (h.scrollHeight - h.clientHeight < 180) {
        if (bar) bar.style.width = "100%";
        markDone();
      }
    }, 2500);

    // Bookmark toggle
    var bm = document.getElementById("bm");
    if (bm) {
      function paintBm() {
        var all = readJSON("bm", {});
        var on = !!all[slug];
        bm.setAttribute("aria-pressed", on ? "true" : "false");
        bm.textContent = on ? "★ Закладка сохранена" : "☆ Поставить закладку";
      }
      paintBm();
      bm.addEventListener(
        "click",
        function () {
          var all = readJSON("bm", {});
          if (all[slug]) {
            delete all[slug];
            set("bm", JSON.stringify(all));
            paintBm();
            showToast("Закладка снята");
          } else {
            all[slug] = {
              title: title,
              pos: +scrollFraction().toFixed(3),
              snippet: captureVisibleSnippet()
            };
            set("bm", JSON.stringify(all));
            paintBm();
            showToast("Закладка сохранена в браузере");
          }
        },
        { signal: signal }
      );
    }

    // Cast pills & clickable speaker names
    var castPills = document.querySelectorAll(".tag-btn[data-speaker]");
    for (var i = 0; i < castPills.length; i++) {
      castPills[i].addEventListener(
        "click",
        function (e) {
          setSpeakerHighlight(e.currentTarget.getAttribute("data-speaker"));
        },
        { signal: signal }
      );
    }
    var reset = document.getElementById("cast-reset");
    if (reset) {
      reset.addEventListener(
        "click",
        function () {
          if (activeSpeaker) setSpeakerHighlight(activeSpeaker);
        },
        { signal: signal }
      );
    }

    var playText = document.querySelector(".play-text");
    if (playText) {
      playText.addEventListener(
        "click",
        function (e) {
          var sp = e.target.closest && e.target.closest(".speaker");
          if (sp) {
            var block = sp.closest(".speech[data-speaker]");
            if (block) setSpeakerHighlight(block.getAttribute("data-speaker"));
            return;
          }
          var fn = e.target.closest && e.target.closest(".fn-ref[data-fn]");
          if (fn) {
            e.preventDefault();
            openFootnote(fn, fn.getAttribute("data-fn"));
            return;
          }
          var anc = e.target.closest && e.target.closest(".speech-anchor");
          if (anc) {
            e.preventDefault();
            var id = anc.getAttribute("href");
            if (id && id.charAt(0) === "#") {
              var nextHash = window.SheridanNav && window.SheridanNav.isActive() ? "#!" + slug + "~" + id.slice(1) : id;
              try { history.replaceState(null, "", nextHash); } catch (err) {}
              if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(location.href).then(
                  function () { showToast("Ссылка на реплику скопирована"); },
                  function () {}
                );
              }
            }
          }
        },
        { signal: signal }
      );
    }

    // Also handle footnotes outside .play-text (e.g. dedication/header)
    var otherFns = document.querySelectorAll(".ch .fn-ref[data-fn], .verse-dedication .fn-ref[data-fn], .prose .fn-ref[data-fn]");
    for (var f = 0; f < otherFns.length; f++) {
      otherFns[f].addEventListener(
        "click",
        function (e) {
          e.preventDefault();
          openFootnote(e.currentTarget, e.currentTarget.getAttribute("data-fn"));
        },
        { signal: signal }
      );
    }
  }

  /* Search page */
  function initSearch(signal) {
    var input = document.getElementById("search-input");
    var status = document.getElementById("search-status");
    var list = document.getElementById("search-results");
    var tips = document.getElementById("search-tips");
    if (!input || !status || !list) return;

    function highlightText(raw, queryNorm) {
      var rawNorm = normRu(raw);
      var idx = rawNorm.indexOf(queryNorm);
      if (idx === -1) return esc(raw.slice(0, 220)) + (raw.length > 220 ? "…" : "");
      var start = Math.max(0, idx - 65);
      var end = Math.min(raw.length, idx + queryNorm.length + 125);
      var prefix = start > 0 ? "…" : "";
      var suffix = end < raw.length ? "…" : "";
      var slice = raw.slice(start, end);
      var rel = idx - start;
      return (
        prefix +
        esc(slice.slice(0, rel)) +
        "<mark>" +
        esc(slice.slice(rel, rel + queryNorm.length)) +
        "</mark>" +
        esc(slice.slice(rel + queryNorm.length)) +
        suffix
      );
    }

    var timer = null;
    function runSearch() {
      var q = input.value.trim();
      var data = window.SHERIDAN_SEARCH || [];
      if (q.length < 2) {
        status.textContent = "Введите не менее двух букв — поиск идёт по всем репликам и стихам комедии.";
        list.innerHTML = "";
        if (tips) tips.hidden = false;
        return;
      }
      if (!data.length) {
        status.textContent = "Индекс поиска загружается…";
        return;
      }
      if (tips) tips.hidden = true;
      var qn = normRu(q);
      var hits = [];
      var maxHits = 60;
      for (var i = 0; i < data.length; i++) {
        var row = data[i];
        // row: [slug, pageTitle, id, speaker, text]
        if (normRu(row[4]).indexOf(qn) !== -1 || normRu(row[3]).indexOf(qn) !== -1) {
          hits.push(row);
        }
      }
      if (!hits.length) {
        status.textContent = "По запросу «" + q + "» ничего не найдено.";
        list.innerHTML = "";
        return;
      }
      status.textContent =
        "Найдено совпадений: " +
        hits.length +
        (hits.length > maxHits ? " (показаны первые " + maxHits + ")" : "") +
        ".";
      var frag = document.createDocumentFragment();
      var limit = Math.min(hits.length, maxHits);
      for (var j = 0; j < limit; j++) {
        var r = hits[j];
        var li = document.createElement("li");
        var href = r[0] + ".html" + (r[2] ? "#" + r[2] : "");
        li.innerHTML =
          '<a href="' +
          esc(href) +
          '"><span class="sr-meta">' +
          esc(r[1]) +
          (r[3] ? " · " + esc(r[3]) : "") +
          '</span><span class="sr-snippet">' +
          highlightText(r[4], qn) +
          "</span></a>";
        frag.appendChild(li);
      }
      list.innerHTML = "";
      list.appendChild(frag);
    }

    input.addEventListener(
      "input",
      function () {
        clearTimeout(timer);
        timer = setTimeout(runSearch, 110);
      },
      { signal: signal }
    );

    if (tips) {
      tips.addEventListener(
        "click",
        function (e) {
          var b = e.target.closest && e.target.closest("button[data-q]");
          if (!b) return;
          input.value = b.getAttribute("data-q");
          input.focus();
          runSearch();
        },
        { signal: signal }
      );
    }

    if (input.value.trim().length >= 2) runSearch();
    if (window.innerWidth > 720) {
      try { input.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function bindGlobalOnce() {
    if (globalBound) return;
    globalBound = true;

    document.addEventListener("click", function (e) {
      var themeBtn = e.target.closest && e.target.closest("[data-set-theme]");
      if (themeBtn) {
        setTheme(themeBtn.getAttribute("data-set-theme"));
        return;
      }
      if (e.target.closest && e.target.closest("#fs-up")) {
        setFontSize(currentFontSize() + 1);
        return;
      }
      if (e.target.closest && e.target.closest("#fs-down")) {
        setFontSize(currentFontSize() - 1);
        return;
      }
      if (e.target.closest && e.target.closest(".menu-btn")) {
        openDrawer();
        return;
      }
      if (
        (e.target.closest && e.target.closest(".drawer-close")) ||
        e.target.id === "drawer-backdrop"
      ) {
        closeDrawer();
        return;
      }
      var pop = document.getElementById("fn-popover");
      if (
        pop &&
        !pop.hidden &&
        !pop.contains(e.target) &&
        !(e.target.closest && e.target.closest(".fn-ref"))
      ) {
        closeFootnote();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeFootnote();
        closeDrawer();
        return;
      }
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      var tag = e.target && e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (!document.body.getAttribute("data-slug")) return;
      var rel = e.key === "ArrowRight" ? "next" : e.key === "ArrowLeft" ? "prev" : null;
      if (!rel) return;
      var a = document.querySelector('.pager a[rel="' + rel + '"]');
      if (a) {
        e.preventDefault();
        navigateTo(a.getAttribute("href"));
      }
    });
  }

  function init(explicitHash) {
    if (pageController) pageController.abort();
    pageController = typeof AbortController !== "undefined" ? new AbortController() : { signal: {}, abort: function () {} };
    var signal = pageController.signal;

    activeSpeaker = null;
    restoringPos = false;
    closeFootnote();
    closeDrawer();
    bindGlobalOnce();

    setTheme(root.getAttribute("data-theme") || "paper");
    setFontSize(currentFontSize());

    var bar = document.getElementById("bar");
    if (bar) bar.style.width = "0";

    var body = document.body;
    var slug = body.getAttribute("data-slug");
    var title = body.getAttribute("data-title");

    // Update active state inside drawer
    var drawerLinks = document.querySelectorAll("#toc-drawer a[data-nav]");
    var currentNav = body.getAttribute("data-page") || (slug ? slug + ".html" : "index.html");
    for (var i = 0; i < drawerLinks.length; i++) {
      if (drawerLinks[i].getAttribute("data-nav") === currentNav) {
        drawerLinks[i].setAttribute("aria-current", "page");
      } else {
        drawerLinks[i].removeAttribute("aria-current");
      }
    }

    syncDoneMarks();
    bindFilterChips(signal);

    if (body.classList.contains("page-home")) {
      initHome(signal);
    }
    if (slug) {
      initReaderPage(slug, title, signal);
    }
    if (body.classList.contains("page-search")) {
      initSearch(signal);
    }

    // Bind footnote popovers on glossary/reference pages too
    if (!slug) {
      var refFns = document.querySelectorAll(".fn-ref[data-fn]");
      for (var r = 0; r < refFns.length; r++) {
        refFns[r].addEventListener(
          "click",
          function (e) {
            e.preventDefault();
            openFootnote(e.currentTarget, e.currentTarget.getAttribute("data-fn"));
          },
          { signal: signal }
        );
      }
    }

    applyHashPosition(explicitHash);
  }

  window.SheridanReader = {
    init: init,
    closeDrawer: closeDrawer,
    closeFootnote: closeFootnote,
    syncDoneMarks: syncDoneMarks
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { init(); });
  } else {
    init();
  }
})();
