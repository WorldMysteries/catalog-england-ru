(function () {
  "use strict";

  var PREFIX = "mezhdu-strok:";
  var root = document.documentElement;

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }
  function write(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch (e) { /* storage may be unavailable */ }
  }
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* ——— preferences: theme and type ——— */
  var savedTheme = read("theme", "paper");
  if (["paper", "sepia", "night"].indexOf(savedTheme) === -1) savedTheme = "paper";
  var savedFont = String(read("font", "1"));
  if (["0", "1", "2", "3"].indexOf(savedFont) === -1) savedFont = "1";
  root.setAttribute("data-theme", savedTheme);
  root.setAttribute("data-fs", savedFont);

  function applyTheme(theme, persist) {
    if (["paper", "sepia", "night"].indexOf(theme) === -1) return;
    root.setAttribute("data-theme", theme);
    if (persist !== false) write("theme", theme);
    $$("[data-theme-set]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-theme-set") === theme));
    });
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "night" ? "#121714" : theme === "sepia" ? "#e7dbc0" : "#f2ecdf");
  }
  function applyFont(size, persist) {
    var n = Math.max(0, Math.min(3, parseInt(size, 10)));
    root.setAttribute("data-fs", String(n));
    if (persist !== false) write("font", String(n));
    $$("[data-font-set]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-font-set") === String(n)));
    });
  }
  applyTheme(savedTheme, false);
  applyFont(savedFont, false);

  $$("[data-theme-set]").forEach(function (b) {
    b.addEventListener("click", function () { applyTheme(b.getAttribute("data-theme-set")); });
  });
  $$("[data-font-set]").forEach(function (b) {
    b.addEventListener("click", function () { applyFont(b.getAttribute("data-font-set")); });
  });

  /* prefs popover */
  var prefs = $("#prefs");
  $$("[data-prefs-toggle]").forEach(function (toggle) {
    toggle.addEventListener("click", function (e) {
      e.stopPropagation();
      if (!prefs) return;
      var open = prefs.hasAttribute("hidden");
      if (open) prefs.removeAttribute("hidden"); else prefs.setAttribute("hidden", "");
      toggle.setAttribute("aria-expanded", String(open));
    });
  });
  if (prefs) {
    var prefsClose = $("[data-prefs-close]");
    if (prefsClose) prefsClose.addEventListener("click", function () {
      prefs.setAttribute("hidden", "");
      $$("[data-prefs-toggle]").forEach(function (t) { t.setAttribute("aria-expanded", "false"); });
    });
    document.addEventListener("click", function (e) {
      if (prefs.hasAttribute("hidden")) return;
      if (prefs.contains(e.target) || e.target.closest("[data-prefs-toggle]")) return;
      prefs.setAttribute("hidden", "");
      $$("[data-prefs-toggle]").forEach(function (t) { t.setAttribute("aria-expanded", "false"); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        prefs.setAttribute("hidden", "");
        $$("[data-prefs-toggle]").forEach(function (t) { t.setAttribute("aria-expanded", "false"); });
      }
    });
  }

  /* mobile navigation */
  var burger = $("[data-burger]");
  var mobileNav = $("#mobile-nav");
  if (burger && mobileNav) {
    burger.addEventListener("click", function () {
      var open = !mobileNav.classList.contains("open");
      mobileNav.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("no-scroll", open);
    });
    $$("a", mobileNav).forEach(function (a) {
      a.addEventListener("click", function () {
        mobileNav.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
        document.body.classList.remove("no-scroll");
      });
    });
  }

  /* ——— toast ——— */
  var toast = $("#toast");
  var toastTimer;
  function notify(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2300);
  }

  /* ——— reading memory ——— */
  var readList = read("read", []);
  if (!Array.isArray(readList)) readList = [];
  var bookmarkList = read("bookmarks", []);
  if (!Array.isArray(bookmarkList)) bookmarkList = [];
  bookmarkList = bookmarkList.filter(function (b) { return b && b.slug; });

  function isRead(slug) { return readList.indexOf(slug) !== -1; }
  function isBookmarked(slug) {
    return bookmarkList.some(function (b) { return b.slug === slug; });
  }
  function addBookmark(info) {
    if (isBookmarked(info.slug)) return;
    bookmarkList.push(info);
    write("bookmarks", bookmarkList);
  }
  function removeBookmark(slug) {
    bookmarkList = bookmarkList.filter(function (b) { return b.slug !== slug; });
    write("bookmarks", bookmarkList);
  }
  function setRead(slug, done) {
    readList = readList.filter(function (s) { return s !== slug; });
    if (done) readList.push(slug);
    write("read", readList);
  }
  function updateBmBadge() {
    $$("[data-bm-count]").forEach(function (el) {
      el.textContent = String(bookmarkList.length);
      el.hidden = bookmarkList.length === 0;
    });
  }

  /* ——— individual episode links ——— */
  function links() {
    var seen = {};
    var out = [];
    $$("a[data-slug]").forEach(function (a) {
      var slug = a.getAttribute("data-slug");
      if (!slug || seen[slug]) return;
      seen[slug] = true;
      out.push({
        slug: slug,
        title: a.getAttribute("data-title") || a.textContent.trim(),
        href: a.getAttribute("href"),
        num: a.getAttribute("data-num") || ""
      });
    });
    return out;
  }
  function linkBySlug(slug) {
    return links().filter(function (l) { return l.slug === slug; })[0] || null;
  }

  /* ——— reader page ——— */
  var chapter = $(".chapter[data-slug]");
  if (chapter) {
    var slug = chapter.getAttribute("data-slug");
    var title = chapter.getAttribute("data-title") || document.title;
    var href = chapter.getAttribute("data-href") || location.pathname.split("/").pop();
    var part = chapter.getAttribute("data-part") || "";
    var total = parseInt(chapter.getAttribute("data-total") || "18", 10);

    /* record last opened */
    var last = read("last", null);
    write("last", {
      slug: slug,
      title: title,
      href: href,
      part: part,
      percent: last && last.slug === slug && typeof last.percent === "number" ? last.percent : 0,
      at: Date.now()
    });

    /* bookmark button */
    var bmBtn = $("[data-bookmark]");
    if (bmBtn) {
      function renderBm() {
        var on = isBookmarked(slug);
        bmBtn.setAttribute("aria-pressed", String(on));
        var label = $("[data-bookmark-label]", bmBtn);
        if (label) label.textContent = on ? "В закладках" : "В закладки";
      }
      bmBtn.addEventListener("click", function () {
        if (isBookmarked(slug)) {
          removeBookmark(slug);
          notify("Убрано из закладок");
        } else {
          addBookmark({ slug: slug, title: title, href: href, num: chapter.getAttribute("data-num") || "", part: part });
          notify("Добавлено в закладки");
        }
        renderBm();
        updateBmBadge();
      });
      renderBm();
    }

    /* mark as read */
    var readBtn = $("[data-mark-read]");
    if (readBtn) {
      function renderRead() {
        var on = isRead(slug);
        readBtn.classList.toggle("is-done", on);
        readBtn.setAttribute("aria-pressed", String(on));
        var label = $("[data-read-label]", readBtn);
        if (label) label.textContent = on ? "Прочитано" : "Отметить прочитанным";
      }
      readBtn.addEventListener("click", function () {
        var now = !isRead(slug);
        setRead(slug, now);
        renderRead();
        notify(now ? "Эпизод отмечен как прочитанный" : "Отметка снята");
      });
      renderRead();
    }

    /* copy link and print */
    $$("[data-copy-link]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var url = location.href;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(function () { notify("Ссылка скопирована"); }, function () { notify("Не удалось скопировать ссылку"); });
        } else {
          notify(url);
        }
      });
    });
    $$("[data-print]").forEach(function (btn) {
      btn.addEventListener("click", function () { window.print(); });
    });

    /* scroll progress */
    var bar = $("#reading-fill");
    var mini = $("#mini-fill");
    var miniMargin = $("#mini-fill-margin");
    var miniPct = $("#mini-pct");
    function onScroll() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      if (bar) bar.style.width = pct.toFixed(2) + "%";
      if (mini) mini.style.width = pct.toFixed(2) + "%";
      if (miniMargin) miniMargin.style.width = pct.toFixed(2) + "%";
      if (miniPct) miniPct.textContent = Math.round(pct) + "%";
    }
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { onScroll(); ticking = false; });
    }, { passive: true });
    onScroll();

    /* persist position */
    var saveTimer;
    function rememberPosition() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100))) : 0;
      var current = read("last", null) || {};
      write("last", {
        slug: slug,
        title: title,
        href: href,
        part: part,
        percent: Math.max(pct, typeof current.percent === "number" ? current.percent : 0),
        at: Date.now()
      });
    }
    window.addEventListener("scroll", function () {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(rememberPosition, 700);
    }, { passive: true });
    window.addEventListener("beforeunload", rememberPosition);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") rememberPosition();
    });

    /* table of contents drawer */
    var toc = $("#reader-toc");
    var backdrop = $("#toc-backdrop");
    function setToc(open) {
      if (!toc) return;
      toc.classList.toggle("open", open);
      if (backdrop) backdrop.classList.toggle("show", open);
      document.body.classList.toggle("no-scroll", open);
      $$("[data-toc-toggle]").forEach(function (b) { b.setAttribute("aria-expanded", String(open)); });
    }
    $$("[data-toc-toggle]").forEach(function (b) {
      b.addEventListener("click", function () { setToc(!toc.classList.contains("open")); });
    });
    $$("[data-toc-close]").forEach(function (b) { b.addEventListener("click", function () { setToc(false); }); });
    if (backdrop) backdrop.addEventListener("click", function () { setToc(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setToc(false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 860 && toc.classList.contains("open")) setToc(false);
    });

    /* keyboard page navigation */
    document.addEventListener("keydown", function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      var tag = (document.activeElement && document.activeElement.tagName) || "";
      if (/INPUT|TEXTAREA|SELECT|BUTTON|A/.test(tag)) return;
      if (e.key === "ArrowRight") {
        var next = $(".pager a.next");
        if (next && !next.classList.contains("empty")) location.href = next.getAttribute("href");
      } else if (e.key === "ArrowLeft") {
        var prev = $(".pager a.prev");
        if (prev && !prev.classList.contains("empty")) location.href = prev.getAttribute("href");
      }
    });
  }

  /* ——— home page ——— */
  var catalog = $("#contents");
  if (catalog) {
    var catalogLinks = links();
    var totalEpisodes = catalogLinks.length;
    var readCount = catalogLinks.filter(function (l) { return isRead(l.slug); }).length;

    /* state on episode links */
    catalogLinks.forEach(function (l) {
      var a = $('a[data-slug="' + l.slug + '"]', catalog);
      if (!a) return;
      a.classList.toggle("is-read", isRead(l.slug));
      a.classList.toggle("is-bookmarked", isBookmarked(l.slug));
      var state = $(".ep-state", a);
      if (state) {
        state.title = isRead(l.slug) ? "Прочитано" : isBookmarked(l.slug) ? "В закладках" : "Не прочитано";
      }
    });

    /* progress card */
    var last = read("last", null);
    var ring = $("#resume-ring");
    var pctRead = totalEpisodes ? Math.round((readCount / totalEpisodes) * 100) : 0;
    if (ring) {
      ring.style.setProperty("--p", pctRead);
      var ringNum = $("b", ring);
      if (ringNum) ringNum.textContent = pctRead + "%";
    }
    var readCountEl = $("#read-count");
    if (readCountEl) readCountEl.textContent = readCount + " из " + totalEpisodes;
    var resumeFill = $("#resume-fill");
    if (resumeFill) resumeFill.style.width = pctRead + "%";
    var resumeLink = $("#resume-link");
    var resumeTitle = $("#resume-title");
    var resumeLabel = $("#resume-label");
    var resumeEmpty = $("#resume-empty");
    var heroStart = $("#hero-start");
    var heroStartLabel = $("#hero-start-label");
    if (last && last.slug && last.href && linkBySlug(last.slug)) {
      if (heroStart) heroStart.href = last.href;
      if (heroStartLabel) heroStartLabel.textContent = "Продолжить чтение";
    }
    if (last && last.slug && last.href && linkBySlug(last.slug)) {
      if (resumeLink) {
        resumeLink.href = last.href;
        resumeLink.hidden = false;
      }
      if (resumeTitle) {
        resumeTitle.textContent = last.title;
        resumeTitle.hidden = false;
      }
      if (resumeLabel) resumeLabel.textContent = last.percent > 1 ? "Продолжить · " + last.percent + "%" : "Продолжить чтение";
      if (resumeLink) {
        resumeLink.textContent = last.percent > 1 ? "Продолжить · " + last.percent + "%" : "Продолжить чтение";
        resumeLink.hidden = false;
      }
      if (resumeEmpty) resumeEmpty.hidden = true;
    } else {
      if (resumeLink) {
        resumeLink.href = totalEpisodes ? catalogLinks[0].href : "epizod-01.html";
        resumeLink.hidden = totalEpisodes === 0;
      }
      if (resumeEmpty) {
        resumeEmpty.hidden = false;
      }
      if (resumeLabel) resumeLabel.textContent = "Начать с первого эпизода";
    }

    /* bookmarks card */
    var bmList = $("#bookmark-list");
    var bmEmpty = $("#bookmark-empty");
    function renderBookmarks() {
      if (!bmList) return;
      bmList.innerHTML = "";
      var valid = bookmarkList.filter(function (b) { return linkBySlug(b.slug); });
      bookmarkList = valid;
      write("bookmarks", bookmarkList);
      if (bmEmpty) bmEmpty.hidden = valid.length > 0;
      valid.forEach(function (b) {
        var li = document.createElement("li");
        var link = document.createElement("a");
        link.href = b.href || (linkBySlug(b.slug) || {}).href || "#";
        link.innerHTML = "<b>" + (b.num || "·") + "</b><span>" + escapeHtml(b.title || (linkBySlug(b.slug) || {}).title || "Эпизод") + "</span>";
        var rm = document.createElement("button");
        rm.type = "button";
        rm.className = "bm-remove";
        rm.setAttribute("aria-label", "Убрать закладку");
        rm.textContent = "×";
        rm.style.cssText = "border:0;background:none;color:var(--faint);cursor:pointer;font-size:1rem;line-height:1;padding:0 2px";
        rm.addEventListener("click", function () {
          removeBookmark(b.slug);
          renderBookmarks();
          updateBmBadge();
          catalogLinks.forEach(function (l) {
            var a = $('a[data-slug="' + l.slug + '"]', catalog);
            if (a) a.classList.remove("is-bookmarked");
          });
          notify("Закладка удалена");
        });
        li.appendChild(link);
        li.appendChild(rm);
        bmList.appendChild(li);
      });
    }
    function escapeHtml(s) {
      return String(s).replace(/[&<>"']/g, function (c) {
        return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
      });
    }
    renderBookmarks();

    /* filters */
    var filterButtons = $$("[data-filter]");
    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var value = btn.getAttribute("data-filter");
        filterButtons.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
        $$("[data-toc-group]").forEach(function (group) {
          var show = value === "all" || group.getAttribute("data-toc-group") === value;
          group.hidden = !show;
        });
      });
    });

    /* random episode */
    $$("[data-random]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var pool = catalogLinks.filter(function (l) { return !isRead(l.slug); });
        if (!pool.length) pool = catalogLinks;
        if (!pool.length) return;
        var pick = pool[Math.floor(Math.random() * pool.length)];
        location.href = pick.href;
      });
    });

    /* resume bm badge */
    updateBmBadge();
  }

  /* ——— filterable character / glossary page ——— */
  var filterRoot = $("[data-filter-root]");
  if (filterRoot) {
    var cards = $$("[data-char-card]", filterRoot);
    var groupButtons = $$("[data-char-filter]", filterRoot);
    var search = $("[data-char-search]", filterRoot);
    var noResults = $("[data-no-results]", filterRoot);
    var currentGroup = "all";
    function filterCharacters() {
      var query = search ? search.value.trim().toLowerCase() : "";
      var shown = 0;
      cards.forEach(function (card) {
        var groupOk = currentGroup === "all" || card.getAttribute("data-group") === currentGroup;
        var queryOk = !query || card.textContent.toLowerCase().indexOf(query) !== -1;
        var show = groupOk && queryOk;
        card.hidden = !show;
        if (show) shown++;
      });
      $$("[data-char-group]", filterRoot).forEach(function (group) {
        var visible = $$("[data-char-card]", group).some(function (c) { return !c.hidden; });
        group.hidden = !visible;
      });
      if (noResults) noResults.classList.toggle("show", shown === 0);
    }
    groupButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        currentGroup = btn.getAttribute("data-char-filter");
        groupButtons.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
        filterCharacters();
      });
    });
    if (search) search.addEventListener("input", filterCharacters);
    filterCharacters();
  }

  /* ——— generic reveal / year ——— */
  $$("[data-current-year]").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  updateBmBadge();
})();
