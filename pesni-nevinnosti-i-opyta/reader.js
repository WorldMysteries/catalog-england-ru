/* ============================================================
   reader.js — Автономное чтение: темы, шрифт, закладки,
   прогресс чтения, режим билингвы и навигация клавишами
   ============================================================ */
(function () {
  "use strict";

  const STORAGE = {
    theme: "blake_theme_v1",
    size: "blake_size_v1",
    lang: "blake_lang_v1",
    bookmarks: "blake_bookmarks_v1",
    read: "blake_read_v1",
    lastPage: "blake_last_page_v1"
  };

  function getStored(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v !== null ? v : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function setStored(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch (e) { /* ignore storage restrictions */ }
  }

  function getJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function setJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) { /* ignore */ }
  }

  const root = document.documentElement;

  /* 1. Apply saved theme & font size immediately */
  function applyTheme(theme) {
    const valid = ["paper", "sepia", "night"].includes(theme) ? theme : "paper";
    root.setAttribute("data-theme", valid);
    setStored(STORAGE.theme, valid);
    document.querySelectorAll("[data-set-theme]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-set-theme") === valid);
    });
  }

  const SIZES = ["sm", "md", "lg", "xl"];
  function applySize(size) {
    const valid = SIZES.includes(size) ? size : "md";
    root.setAttribute("data-size", valid);
    setStored(STORAGE.size, valid);
    document.querySelectorAll("[data-size-label]").forEach(function (el) {
      const labels = { sm: "Мелкий", md: "Обычный", lg: "Крупный", xl: "Очень крупный" };
      el.textContent = labels[valid] || "Обычный";
    });
  }

  function stepSize(delta) {
    const cur = root.getAttribute("data-size") || "md";
    const idx = SIZES.indexOf(cur);
    const next = Math.max(0, Math.min(SIZES.length - 1, idx + delta));
    applySize(SIZES[next]);
  }

  /* 2. Language / Bilingual Mode */
  function applyLangMode(mode) {
    const valid = ["ru", "both", "en"].includes(mode) ? mode : "ru";
    setStored(STORAGE.lang, valid);
    const bodyEl = document.querySelector(".poem-body");
    const containerEl = document.querySelector(".container--reading");
    if (bodyEl) {
      bodyEl.setAttribute("data-mode", valid);
    }
    if (containerEl) {
      containerEl.classList.toggle("container--bilingual", valid === "both");
    }
    document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-set-lang") === valid);
    });
  }

  /* 3. Progress Ribbon on Scroll */
  function initScrollProgress() {
    const bar = document.querySelector(".progress-ribbon__bar");
    if (!bar) return;
    function update() {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      bar.style.width = pct.toFixed(1) + "%";
    }
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  /* 4. Bookmarks & Read Tracking */
  function currentSlug() {
    return document.body.getAttribute("data-slug") || "";
  }

  function updateBookmarkBtn() {
    const btn = document.querySelector("[data-bookmark-toggle]");
    if (!btn) return;
    const slug = currentSlug();
    const list = getJSON(STORAGE.bookmarks, []);
    const saved = list.some(function (b) { return b.slug === slug; });
    btn.classList.toggle("is-saved", saved);
    btn.innerHTML = saved
      ? '<span aria-hidden="true">★</span> В закладках'
      : '<span aria-hidden="true">☆</span> Закладка';
  }

  function toggleBookmark() {
    const slug = currentSlug();
    if (!slug) return;
    const title = document.body.getAttribute("data-title") || document.title;
    let list = getJSON(STORAGE.bookmarks, []);
    const exists = list.some(function (b) { return b.slug === slug; });
    if (exists) {
      list = list.filter(function (b) { return b.slug !== slug; });
    } else {
      list.unshift({ slug: slug, title: title });
    }
    setJSON(STORAGE.bookmarks, list);
    updateBookmarkBtn();
  }

  function markCurrentAsRead() {
    const slug = currentSlug();
    if (!slug || !slug.endsWith(".html") || slug === "index.html") return;
    const title = document.body.getAttribute("data-title") || document.title;
    const isPoem = document.body.getAttribute("data-kind") === "poem";
    if (isPoem) {
      const readList = getJSON(STORAGE.read, []);
      if (!readList.includes(slug)) {
        readList.push(slug);
        setJSON(STORAGE.read, readList);
      }
      setJSON(STORAGE.lastPage, { slug: slug, title: title });
    }
  }

  /* 5. Index Page Enhancements (Resume, Bookmarks, Read badges, Search & Filter) */
  function initIndexFeatures() {
    const resumeWrap = document.getElementById("resume-slot");
    const progressText = document.getElementById("read-progress-text");
    const bookmarksWrap = document.getElementById("bookmarks-slot");
    const readList = getJSON(STORAGE.read, []);
    const lastPage = getJSON(STORAGE.lastPage, null);
    const bookmarks = getJSON(STORAGE.bookmarks, []);

    if (progressText) {
      const totalPoems = document.querySelectorAll(".toc-card[data-part]").length || 45;
      progressText.innerHTML = "Прочитано: <strong>" + readList.length + " из " + totalPoems + "</strong>";
    }

    if (resumeWrap && lastPage && lastPage.slug) {
      resumeWrap.innerHTML =
        '<a class="btn btn--primary" href="' + lastPage.slug + '">Продолжить: ' + escapeHtml(lastPage.title) + " →</a>";
    }

    if (bookmarksWrap) {
      if (bookmarks.length > 0) {
        bookmarksWrap.hidden = false;
        const chips = bookmarks.map(function (b) {
          return '<a class="bookmark-chip" href="' + b.slug + '">★ ' + escapeHtml(b.title) + "</a>";
        }).join("");
        bookmarksWrap.querySelector(".bookmarks-panel__list").innerHTML = chips;
      } else {
        bookmarksWrap.hidden = true;
      }
    }

    document.querySelectorAll(".toc-card[data-slug]").forEach(function (card) {
      const slug = card.getAttribute("data-slug");
      if (readList.includes(slug)) {
        card.classList.add("is-read");
        const foot = card.querySelector(".toc-card__status");
        if (foot) foot.textContent = "Прочитано";
      }
    });

    /* Search & Filter */
    const searchInput = document.getElementById("toc-search-input");
    const filterButtons = document.querySelectorAll("[data-filter-part]");
    let activePart = "all";

    function applyFilter() {
      const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
      document.querySelectorAll(".toc-card[data-part]").forEach(function (card) {
        const part = card.getAttribute("data-part");
        const text = card.textContent.toLowerCase();
        const partOk = activePart === "all" || part === activePart;
        const queryOk = !q || text.includes(q);
        const li = card.closest("li");
        if (li) li.style.display = (partOk && queryOk) ? "" : "none";
      });
      document.querySelectorAll(".toc-section[data-section-part]").forEach(function (sec) {
        const visible = sec.querySelectorAll("li:not([style*='display: none'])").length;
        sec.style.display = visible > 0 ? "" : "none";
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", applyFilter);
    }
    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activePart = btn.getAttribute("data-filter-part");
        filterButtons.forEach(function (b) { b.classList.toggle("is-active", b === btn); });
        applyFilter();
      });
    });
  }

  /* 6. Keyboard Navigation (← / →) */
  function initKeyboardNav() {
    document.addEventListener("keydown", function (e) {
      if (e.target && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowLeft") {
        const prev = document.querySelector(".pager__link--prev");
        if (prev) prev.click();
      } else if (e.key === "ArrowRight") {
        const next = document.querySelector(".pager__link--next");
        if (next) next.click();
      }
    });
  }

  /* 7. Fallback ONLY when opened inside a single-file about:srcdoc sandbox */
  function initSrcdocFallback() {
    if (window.location.protocol !== "about:" || !window.BLAKE_POEMS) return;
    document.addEventListener("click", function (e) {
      const link = e.target.closest("a[href]");
      if (!link) return;
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("http")) return;
      e.preventDefault();
      if (href === "index.html") {
        window.location.reload();
        return;
      }
      const poem = window.BLAKE_POEMS.find(function (p) { return p.slug === href; });
      if (poem) {
        renderVirtualPoem(poem);
        window.scrollTo(0, 0);
      }
    });
  }

  function renderVirtualPoem(poem) {
    const idx = window.BLAKE_POEMS.indexOf(poem);
    const prev = idx > 0 ? window.BLAKE_POEMS[idx - 1] : null;
    const next = idx < window.BLAKE_POEMS.length - 1 ? window.BLAKE_POEMS[idx + 1] : null;
    const pair = poem.pair ? window.BLAKE_POEMS.find(function (p) { return p.slug === poem.pair; }) : null;
    const main = document.querySelector("main.container");
    if (!main) return;

    document.body.setAttribute("data-slug", poem.slug);
    document.body.setAttribute("data-title", poem.ruTitle);
    document.body.setAttribute("data-kind", "poem");
    main.className = "container container--reading";

    const ruHtml = poem.ru.map(function (s) { return '<p class="stanza">' + escapeHtml(s) + "</p>"; }).join("");
    const enHtml = poem.en.map(function (s) { return '<p class="stanza">' + escapeHtml(s) + "</p>"; }).join("");
    const kickerClass = poem.part === "experience" ? "poem-header__kicker poem-header__kicker--experience" : "poem-header__kicker";
    const kickerText = poem.part === "experience" ? "Песни Опыта · 1794" : "Песни Невинности · 1789";

    main.innerHTML =
      '<header class="poem-header">' +
        '<div class="' + kickerClass + '">' + kickerText + " · Лист " + (idx + 1) + " из " + window.BLAKE_POEMS.length + "</div>" +
        '<h1 class="poem-header__title">' + escapeHtml(poem.ruTitle) + "</h1>" +
        '<p class="poem-header__orig">' + escapeHtml(poem.enTitle) + "</p>" +
        '<div class="lang-switch" role="group" aria-label="Язык отображения">' +
          '<button type="button" data-set-lang="ru">Русский</button>' +
          '<button type="button" data-set-lang="both">Билингва</button>' +
          '<button type="button" data-set-lang="en">English</button>' +
        "</div>" +
      "</header>" +
      '<div class="poem-body" data-mode="ru">' +
        '<div class="poem-col poem-col--ru"><div class="poem-col__label">Русский перевод</div>' + ruHtml + "</div>" +
        '<div class="poem-col poem-col--en"><div class="poem-col__label">English Original</div>' + enHtml + "</div>" +
      "</div>" +
      '<section class="editorial-notes">' +
        '<div class="note-box"><h2 class="note-box__title">Комментарий к произведению</h2><p>' + escapeHtml(poem.note) + "</p></div>" +
        (pair ? '<div class="pair-box"><div><span class="pair-box__label">Парное стихотворение («противоположное состояние души»)</span><strong>' + escapeHtml(pair.ruTitle) + '</strong> (' + escapeHtml(pair.enTitle) + ')</div><a class="btn" href="' + pair.slug + '">Перейти к паре →</a></div>' : "") +
      "</section>" +
      '<nav class="pager" aria-label="Переход между страницами">' +
        (prev ? '<a class="pager__link pager__link--prev" href="' + prev.slug + '"><span class="pager__dir">← Предыдущая</span><span class="pager__name">' + escapeHtml(prev.ruTitle) + "</span></a>" : "<span></span>") +
        '<a class="pager__toc" href="index.html">Оглавление</a>' +
        (next ? '<a class="pager__link pager__link--next" href="' + next.slug + '"><span class="pager__dir">Следующая →</span><span class="pager__name">' + escapeHtml(next.ruTitle) + "</span></a>" : "<span></span>") +
      "</nav>";

    bindLangButtons();
    applyLangMode(getStored(STORAGE.lang, "ru"));
    markCurrentAsRead();
    updateBookmarkBtn();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function bindLangButtons() {
    document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyLangMode(btn.getAttribute("data-set-lang"));
      });
    });
  }

  /* Initialize on DOM Ready */
  document.addEventListener("DOMContentLoaded", function () {
    applyTheme(getStored(STORAGE.theme, "paper"));
    applySize(getStored(STORAGE.size, "md"));
    applyLangMode(getStored(STORAGE.lang, "ru"));

    document.querySelectorAll("[data-set-theme]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyTheme(btn.getAttribute("data-set-theme"));
      });
    });

    document.querySelectorAll("[data-size-step]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        stepSize(parseInt(btn.getAttribute("data-size-step"), 10) || 0);
      });
    });

    bindLangButtons();

    const bmBtn = document.querySelector("[data-bookmark-toggle]");
    if (bmBtn) {
      bmBtn.addEventListener("click", toggleBookmark);
    }

    initScrollProgress();
    markCurrentAsRead();
    updateBookmarkBtn();
    initIndexFeatures();
    initKeyboardNav();
    initSrcdocFallback();
  });
})();
