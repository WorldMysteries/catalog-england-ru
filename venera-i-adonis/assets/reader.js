/* ==========================================================================
   Уильям Шекспир — «Венера и Адонис» (1593)
   Интерактивность издания: темы, шрифт, закладки, прогресс, сноски, поиск
   ========================================================================== */

(function () {
  "use strict";

  var KEY = "va1593:";
  var root = document.documentElement;
  var cleanupFns = [];
  var toastTimer = null;

  function on(el, ev, fn, opts) {
    if (!el) return;
    el.addEventListener(ev, fn, opts);
    cleanupFns.push(function () {
      el.removeEventListener(ev, fn, opts);
    });
  }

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
    } catch (e) {
      /* Хранилище может быть недоступно в приватном режиме */
    }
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
    return String(str).replace(/[&<>"']/g, function (c) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[c];
    });
  }

  function norm(str) {
    return String(str).toLowerCase().replace(/ё/g, "е");
  }

  function scrollRatio() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    if (max <= 0) return 1;
    var y = window.pageYOffset || h.scrollTop || 0;
    return Math.min(1, Math.max(0, y / max));
  }

  function showToast(msg) {
    var el = document.getElementById("va-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "va-toast";
      el.className = "toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("is-open");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("is-open");
    }, 2200);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { showToast("Строфа скопирована"); },
        function () { fallbackCopy(text); }
      );
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast("Строфа скопирована");
    } catch (e) {
      showToast("Не удалось скопировать");
    }
  }

  function navigateTo(href) {
    if (typeof window.__VA_NAV__ === "function") {
      window.__VA_NAV__(href);
    } else {
      window.location.href = href;
    }
  }

  /* ---- Темы и типографика ---- */
  function applyTheme(theme) {
    if (theme !== "paper" && theme !== "sepia" && theme !== "night") {
      theme = "paper";
    }
    root.setAttribute("data-theme", theme);
    set("theme", theme);
    var btns = document.querySelectorAll("[data-set-theme]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute(
        "aria-pressed",
        btns[i].getAttribute("data-set-theme") === theme ? "true" : "false"
      );
    }
  }

  function applyFontSize(level) {
    var n = parseInt(level, 10);
    if (isNaN(n)) n = 2;
    n = Math.max(0, Math.min(4, n));
    root.setAttribute("data-fs", String(n));
    set("fs", String(n));
    var dn = document.getElementById("fs-down");
    var up = document.getElementById("fs-up");
    if (dn) dn.disabled = n <= 0;
    if (up) up.disabled = n >= 4;
  }

  function applyNums(mode) {
    var onState = mode !== "off";
    root.setAttribute("data-nums", onState ? "on" : "off");
    set("nums", onState ? "on" : "off");
    var btn = document.getElementById("toggle-nums");
    if (btn) {
      btn.setAttribute("aria-pressed", onState ? "true" : "false");
    }
  }

  function applyLeading(mode) {
    var wide = mode === "wide";
    root.setAttribute("data-lh", wide ? "wide" : "normal");
    set("lh", wide ? "wide" : "normal");
    var btn = document.getElementById("toggle-lh");
    if (btn) {
      btn.setAttribute("aria-pressed", wide ? "true" : "false");
      btn.textContent = wide ? "Интервал: широкий" : "Интервал: обычный";
    }
  }

  /* ---- Единая инициализация текущей страницы ---- */
  function initPage() {
    while (cleanupFns.length) {
      var fn = cleanupFns.pop();
      try { fn(); } catch (e) {}
    }

    var savedTheme = root.getAttribute("data-theme") || get("theme", "paper");
    applyTheme(savedTheme);

    var themeBtns = document.querySelectorAll("[data-set-theme]");
    for (var i = 0; i < themeBtns.length; i++) {
      on(themeBtns[i], "click", function (e) {
        applyTheme(e.currentTarget.getAttribute("data-set-theme"));
      });
    }

    var savedFs = root.getAttribute("data-fs");
    if (savedFs === null || savedFs === "") savedFs = get("fs", "2");
    applyFontSize(savedFs);

    on(document.getElementById("fs-down"), "click", function () {
      applyFontSize(parseInt(root.getAttribute("data-fs") || "2", 10) - 1);
    });
    on(document.getElementById("fs-up"), "click", function () {
      applyFontSize(parseInt(root.getAttribute("data-fs") || "2", 10) + 1);
    });

    applyNums(get("nums", "on"));
    on(document.getElementById("toggle-nums"), "click", function () {
      var cur = root.getAttribute("data-nums") !== "off";
      applyNums(cur ? "off" : "on");
    });

    applyLeading(get("lh", "normal"));
    on(document.getElementById("toggle-lh"), "click", function () {
      var cur = root.getAttribute("data-lh") === "wide";
      applyLeading(cur ? "normal" : "wide");
    });

    var body = document.body;
    var slug = body.getAttribute("data-slug");
    var title = body.getAttribute("data-title");
    var trackRead = body.getAttribute("data-track") === "1";

    if (body.classList.contains("page-reader") && slug) {
      initReader(slug, title, trackRead);
    }
    if (body.classList.contains("page-home")) {
      initHome();
    }
    if (body.classList.contains("page-glossary")) {
      initGlossary();
    }
    if (body.classList.contains("page-search")) {
      initSearch();
    }

    /* Перелистывание клавишами ← / → на всех страницах с переходом (кроме поиска) */
    if (!body.classList.contains("page-search")) {
      on(document, "keydown", function (e) {
        if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
        var tag = e.target && e.target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target && e.target.isContentEditable)) return;
        var rel = e.key === "ArrowRight" ? "next" : e.key === "ArrowLeft" ? "prev" : null;
        if (!rel) return;
        var link = document.querySelector('.pager a[rel="' + rel + '"]');
        if (link) {
          e.preventDefault();
          if (rel === "next" && trackRead && slug) markDone(slug);
          navigateTo(link.getAttribute("href"));
        }
      });
    }
  }

  /* ---- Страница чтения ---- */
  function markDone(slug) {
    var done = readJSON("done", {});
    if (!done[slug]) {
      done[slug] = 1;
      set("done", JSON.stringify(done));
    }
  }

  function initReader(slug, title, trackRead) {
    var bar = document.getElementById("bar");
    var ticking = false;
    var doneMarked = false;

    /* Переход к позиции или строфе из хэша */
    var rawHash = window.location.hash || "";
    var subHashMatch = rawHash.match(/(pos=[0-9.]+|stanza-[0-9]+|note-[0-9]+)/);
    var target = subHashMatch ? subHashMatch[1] : "";

    if (target.indexOf("pos=") === 0) {
      var ratio = parseFloat(target.slice(4));
      if (!isNaN(ratio) && ratio > 0) {
        setTimeout(function () {
          var h = document.documentElement;
          window.scrollTo(0, Math.round((h.scrollHeight - h.clientHeight) * ratio));
        }, 60);
      }
    } else if (target.indexOf("stanza-") === 0) {
      setTimeout(function () {
        var st = document.getElementById(target);
        if (st) {
          st.scrollIntoView({ behavior: "smooth", block: "center" });
          st.classList.remove("is-target");
          void st.offsetWidth;
          st.classList.add("is-target");
        }
      }, 80);
    }

    function updateScroll() {
      ticking = false;
      var p = scrollRatio();
      if (bar) bar.style.width = (p * 100).toFixed(1) + "%";
      if (trackRead) {
        set("last", JSON.stringify({
          slug: slug,
          title: title,
          pos: +p.toFixed(3)
        }));
        if (!doneMarked && p >= 0.82) {
          doneMarked = true;
          markDone(slug);
        }
      }
    }

    on(window, "scroll", function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScroll);
      }
    }, { passive: true });
    updateScroll();

    /* Отметка прочитанного при переходе к следующей главе */
    var nextLink = document.querySelector('.pager a[rel="next"]');
    if (nextLink && trackRead) {
      on(nextLink, "click", function () {
        markDone(slug);
      });
    }

    /* Закладка на страницу */
    var bmBtn = document.getElementById("bm");
    var pageKey = "page:" + slug;

    function paintPageBookmark() {
      if (!bmBtn) return;
      var all = readJSON("bm", {});
      var active = !!all[pageKey];
      bmBtn.setAttribute("aria-pressed", active ? "true" : "false");
      bmBtn.textContent = active ? "Закладка стоит (снять)" : "Поставить закладку";
    }

    if (bmBtn) {
      paintPageBookmark();
      on(bmBtn, "click", function () {
        var all = readJSON("bm", {});
        if (all[pageKey]) {
          delete all[pageKey];
          showToast("Закладка снята");
        } else {
          all[pageKey] = {
            kind: "page",
            slug: slug,
            title: title,
            pos: +scrollRatio().toFixed(3),
            at: Date.now()
          };
          showToast("Закладка сохранена");
        }
        set("bm", JSON.stringify(all));
        paintPageBookmark();
      });
    }

    /* Закладки и копирование отдельных строф */
    var stanzas = document.querySelectorAll(".stanza[data-stanza]");

    function paintStanzas() {
      var all = readJSON("bm", {});
      for (var i = 0; i < stanzas.length; i++) {
        var st = stanzas[i];
        var num = st.getAttribute("data-stanza");
        var roman = st.getAttribute("data-roman") || num;
        var key = "stanza:" + num;
        var active = !!all[key];
        st.classList.toggle("is-bookmarked", active);
        var btn = st.querySelector(".st-bm");
        if (btn) {
          btn.setAttribute("aria-pressed", active ? "true" : "false");
          var lbl = active
            ? "Снять закладку со строфы " + roman
            : "Добавить строфу " + roman + " в закладки";
          btn.setAttribute("title", lbl);
          btn.setAttribute("aria-label", lbl);
        }
      }
    }

    if (stanzas.length) {
      paintStanzas();
      for (var s = 0; s < stanzas.length; s++) {
        (function (st) {
          var num = st.getAttribute("data-stanza");
          var roman = st.getAttribute("data-roman") || num;
          var bmSt = st.querySelector(".st-bm");
          var cpSt = st.querySelector(".st-copy");

          on(bmSt, "click", function () {
            var all = readJSON("bm", {});
            var key = "stanza:" + num;
            if (all[key]) {
              delete all[key];
              showToast("Закладка со строфы " + roman + " снята");
            } else {
              var firstLine = st.querySelector(".line");
              var snippet = firstLine ? firstLine.textContent.replace(/\s*\d+\s*$/, "").trim() : "";
              all[key] = {
                kind: "stanza",
                slug: slug,
                title: title,
                stanza: num,
                roman: roman,
                quote: snippet,
                at: Date.now()
              };
              showToast("Строфа " + roman + " добавлена в закладки");
            }
            set("bm", JSON.stringify(all));
            paintStanzas();
          });

          on(cpSt, "click", function () {
            var lines = st.querySelectorAll(".line");
            var arr = [];
            for (var k = 0; k < lines.length; k++) {
              var clone = lines[k].cloneNode(true);
              var refs = clone.querySelectorAll(".fn-ref");
              for (var r = 0; r < refs.length; r++) refs[r].remove();
              arr.push(clone.textContent.trim());
            }
            var full = arr.join("\n") + "\n\n— Уильям Шекспир, «Венера и Адонис» (пер. А. М. Фёдорова), строфа " + roman;
            copyText(full);
          });
        })(stanzas[s]);
      }
    }

    /* Раскрывающиеся сноски внутри текста */
    var fnRefs = document.querySelectorAll(".fn-ref[data-note]");
    function closeAllNotes() {
      var openBoxes = document.querySelectorAll(".fn-inline");
      for (var i = 0; i < openBoxes.length; i++) openBoxes[i].remove();
      for (var j = 0; j < fnRefs.length; j++) fnRefs[j].setAttribute("aria-expanded", "false");
    }

    for (var f = 0; f < fnRefs.length; f++) {
      on(fnRefs[f], "click", function (e) {
        var btn = e.currentTarget;
        var noteId = btn.getAttribute("data-note");
        var wasOpen = btn.getAttribute("aria-expanded") === "true";
        closeAllNotes();
        if (wasOpen) return;

        var srcItem = document.getElementById(noteId);
        if (!srcItem) return;
        var textNode = srcItem.querySelector(".n-body");
        if (!textNode) return;

        var box = document.createElement("aside");
        box.className = "fn-inline";
        box.setAttribute("role", "note");
        box.innerHTML =
          '<div class="fn-inline-text">' + textNode.innerHTML + "</div>" +
          '<button type="button" class="fn-close" aria-label="Закрыть пояснение">×</button>';

        var stanza = btn.closest(".stanza");
        if (stanza) {
          stanza.appendChild(box);
        } else {
          var para = btn.closest("p") || btn.parentElement;
          para.insertAdjacentElement("afterend", box);
        }
        btn.setAttribute("aria-expanded", "true");

        box.querySelector(".fn-close").addEventListener("click", function () {
          closeAllNotes();
          btn.focus();
        });
      });
    }

    /* Esc закрывает открытую сноску */
    on(document, "keydown", function (e) {
      if (e.key === "Escape") {
        closeAllNotes();
      }
    });
  }

  /* ---- Главная страница ---- */
  function initHome() {
    var bar = document.getElementById("bar");
    if (bar) bar.style.width = "0";

    /* Продолжить чтение */
    var last = readJSON("last", null);
    var resumeEl = document.getElementById("resume");
    if (resumeEl) {
      if (last && last.slug && last.title) {
        var pct = Math.round((last.pos || 0) * 100);
        resumeEl.hidden = false;
        resumeEl.innerHTML =
          'Вы остановились на странице: <a href="' + esc(last.slug) + ".html#pos=" + esc(last.pos || 0) + '">' +
          esc(last.title) + "</a>" + (pct > 0 ? " (" + pct + "%)" : "");
      } else {
        resumeEl.hidden = true;
      }
    }

    /* Прогресс по главам */
    var done = readJSON("done", {});
    var tocLinks = document.querySelectorAll('.toc a[data-track-slug]');
    var total = tocLinks.length;
    var count = 0;
    for (var i = 0; i < tocLinks.length; i++) {
      var s = tocLinks[i].getAttribute("data-track-slug");
      var isDone = !!done[s];
      tocLinks[i].classList.toggle("is-done", isDone);
      if (isDone) count++;
    }
    var stat = document.getElementById("book-stat");
    if (stat && total > 0 && count > 0) {
      stat.hidden = false;
      var pctAll = Math.round((count / total) * 100);
      stat.innerHTML =
        '<span>Прочитано ' + count + " из " + total + "</span>" +
        '<span class="book-stat-bar" aria-hidden="true"><i style="width:' + pctAll + '%"></i></span>';
    } else if (stat) {
      stat.hidden = true;
    }

    /* Закладки */
    var mineBox = document.getElementById("mine");
    var bmList = document.getElementById("bm-list");
    var bmCount = document.getElementById("mine-count");

    function renderBookmarks() {
      if (!mineBox || !bmList) return;
      var all = readJSON("bm", {});
      var keys = Object.keys(all).sort(function (a, b) {
        return (all[b].at || 0) - (all[a].at || 0);
      });
      mineBox.hidden = keys.length === 0;
      if (bmCount) bmCount.textContent = String(keys.length);
      bmList.innerHTML = "";
      for (var k = 0; k < keys.length; k++) {
        var key = keys[k];
        var item = all[key];
        var li = document.createElement("li");
        var href, label, extra = "";
        if (item.kind === "stanza") {
          href = esc(item.slug) + ".html#stanza-" + esc(item.stanza);
          label = esc(item.title) + " — строфа " + esc(item.roman || item.stanza);
          if (item.quote) extra = '<span class="bm-quote">«' + esc(item.quote) + "»</span>";
        } else {
          var p = Math.round((item.pos || 0) * 100);
          href = esc(item.slug) + ".html#pos=" + esc(item.pos || 0);
          label = esc(item.title) + (p > 0 ? " (" + p + "%)" : "");
        }
        li.innerHTML =
          '<div><a href="' + href + '">' + label + "</a>" + extra + "</div>" +
          '<button type="button" data-del="' + esc(key) + '">Удалить</button>';
        bmList.appendChild(li);
      }
    }

    if (bmList) {
      renderBookmarks();
      on(bmList, "click", function (e) {
        var btn = e.target.closest ? e.target.closest("[data-del]") : null;
        if (!btn) return;
        var key = btn.getAttribute("data-del");
        var all = readJSON("bm", {});
        delete all[key];
        set("bm", JSON.stringify(all));
        renderBookmarks();
        showToast("Закладка удалена");
      });
    }

    /* Фильтр оглавления */
    var chips = document.querySelectorAll('.toc-head .chip[data-filter]');
    var groups = document.querySelectorAll('.toc .toc-group[data-group]');
    for (var c = 0; c < chips.length; c++) {
      on(chips[c], "click", function (e) {
        var f = e.currentTarget.getAttribute("data-filter");
        for (var a = 0; a < chips.length; a++) {
          chips[a].setAttribute("aria-pressed", chips[a].getAttribute("data-filter") === f ? "true" : "false");
        }
        for (var b = 0; b < groups.length; b++) {
          groups[b].hidden = !(f === "all" || groups[b].getAttribute("data-group") === f);
        }
      });
    }
  }

  /* ---- Словарь героев и символов ---- */
  function initGlossary() {
    var bar = document.getElementById("bar");
    if (bar) bar.style.width = "0";
    var chips = document.querySelectorAll('.geroi-filter .chip[data-filter]');
    var groups = document.querySelectorAll('.glossary-group[data-group]');
    for (var i = 0; i < chips.length; i++) {
      on(chips[i], "click", function (e) {
        var f = e.currentTarget.getAttribute("data-filter");
        for (var a = 0; a < chips.length; a++) {
          chips[a].setAttribute("aria-pressed", chips[a].getAttribute("data-filter") === f ? "true" : "false");
        }
        for (var b = 0; b < groups.length; b++) {
          groups[b].hidden = !(f === "all" || groups[b].getAttribute("data-group") === f);
        }
      });
    }
  }

  /* ---- Поиск по тексту поэмы и словарю ---- */
  function highlight(text, rawQuery) {
    var q = norm(rawQuery.trim());
    if (!q) return esc(text);
    var nt = norm(text);
    var out = "";
    var pos = 0;
    var idx;
    while ((idx = nt.indexOf(q, pos)) !== -1) {
      out += esc(text.slice(pos, idx)) + "<mark>" + esc(text.slice(idx, idx + q.length)) + "</mark>";
      pos = idx + q.length;
    }
    out += esc(text.slice(pos));
    return out;
  }

  function initSearch() {
    var bar = document.getElementById("bar");
    if (bar) bar.style.width = "0";

    var input = document.getElementById("search-input");
    var clearBtn = document.getElementById("search-clear");
    var status = document.getElementById("search-status");
    var list = document.getElementById("search-results");
    var suggs = document.querySelectorAll("[data-suggest]");
    if (!input || !list || !status) return;

    function run(query) {
      var q = String(query || "").trim();
      if (clearBtn) clearBtn.hidden = !q;
      var index = window.__VA_SEARCH__ || [];
      list.innerHTML = "";

      if (q.length < 2) {
        status.textContent = "Введите не менее двух букв — поиск идёт по всем 199 строфам поэмы, посвящению и словарю.";
        return;
      }

      var nq = norm(q);
      var hits = [];
      for (var i = 0; i < index.length; i++) {
        var item = index[i];
        if (norm(item.t).indexOf(nq) !== -1 || (item.m && norm(item.m).indexOf(nq) !== -1)) {
          hits.push(item);
        }
      }

      if (hits.length === 0) {
        status.textContent = "По запросу «" + q + "» ничего не найдено. Попробуйте изменить слово или ввести основу (например, «вепр», «поцелу», «голуб»).";
        return;
      }

      var maxShow = 60;
      status.textContent =
        "Найдено совпадений: " + hits.length +
        (hits.length > maxShow ? " (показаны первые " + maxShow + ")" : "");

      var limit = Math.min(hits.length, maxShow);
      for (var h = 0; h < limit; h++) {
        var it = hits[h];
        var li = document.createElement("li");
        li.innerHTML =
          '<a href="' + esc(it.u) + '">' +
          '<span class="sr-meta">' + esc(it.m) + "</span>" +
          '<span class="sr-text">' + highlight(it.t, q) + "</span>" +
          "</a>";
        list.appendChild(li);
      }
    }

    on(input, "input", function () {
      run(input.value);
    });

    on(clearBtn, "click", function () {
      input.value = "";
      run("");
      input.focus();
    });

    for (var s = 0; s < suggs.length; s++) {
      on(suggs[s], "click", function (e) {
        var val = e.currentTarget.getAttribute("data-suggest");
        input.value = val;
        run(val);
        input.focus();
      });
    }

    /* Поддержка ?q=... */
    var qMatch = (window.location.search || "").match(/[?&]q=([^&]+)/);
    if (qMatch) {
      try {
        input.value = decodeURIComponent(qMatch[1].replace(/\+/g, " "));
      } catch (e) {}
    }
    run(input.value);
  }

  window.__VA_INIT__ = initPage;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPage);
  } else {
    initPage();
  }
})();
