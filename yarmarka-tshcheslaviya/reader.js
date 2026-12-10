/* ==========================================================================
   Ярмарка тщеславия — чистый JS для комфортного чтения
   Темы, типографика, лента прогресса, закладки, глоссы, поиск, клавиши
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE = {
    settings: "vf_reader_settings_v1",
    read: "vf_read_pages_v1",
    bookmarks: "vf_bookmarks_v1",
    last: "vf_last_page_v1",
    scrollPrefix: "vf_scroll_"
  };

  const DEFAULTS = {
    theme: "paper",      // paper | sepia | night
    fontSize: 19,        // 16 | 17.5 | 19 | 21 | 23
    lineHeight: 1.78,    // 1.6 | 1.78 | 1.96
    width: "65ch",       // 56ch | 65ch | 75ch
    font: "lora"         // lora | classic | sans
  };

  const FONT_STEPS = [16, 17.5, 19, 21, 23];

  function safeRead(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function safeWrite(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      /* локальное хранилище недоступно */
    }
  }

  function safeRemove(key) {
    try {
      localStorage.removeItem(key);
    } catch (_) {}
  }

  function escapeText(str) {
    const div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  function formatDate(ts) {
    try {
      return new Date(ts).toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "short"
      });
    } catch (_) {
      return "";
    }
  }

  const catalog = window.VF_CATALOG || { reading: [], reference: [] };
  const pageId = document.body ? document.body.dataset.page || "" : "";
  const currentIndex = catalog.reading.findIndex((p) => p.id === pageId);
  const currentEntry = currentIndex >= 0 ? catalog.reading[currentIndex] : null;

  let settings = Object.assign({}, DEFAULTS, safeRead(STORAGE.settings, {}));
  let readPages = new Set(safeRead(STORAGE.read, []));
  let bookmarks = safeRead(STORAGE.bookmarks, []);

  /* -------------------- Применение настроек чтения -------------------- */
  function applySettings(s) {
    const root = document.documentElement;
    root.setAttribute("data-theme", s.theme || "paper");
    root.setAttribute("data-font", s.font || "lora");
    root.style.setProperty("--reader-size", (s.fontSize || 19) + "px");
    root.style.setProperty("--reader-lh", String(s.lineHeight || 1.78));
    root.style.setProperty("--reader-width", s.width || "65ch");
    syncSettingsUI();
  }

  function updateSetting(patch) {
    settings = Object.assign({}, settings, patch);
    safeWrite(STORAGE.settings, settings);
    applySettings(settings);
  }

  /* -------------------- Уведомления (toast) -------------------- */
  let toastEl = null;
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2300);
  }

  /* -------------------- Поповер настроек (Aa) -------------------- */
  let settingsPopover = null;
  let aaBtn = null;

  function buildSettingsPopover() {
    aaBtn = document.querySelector("[data-action='toggle-settings']");
    if (!aaBtn) return;

    settingsPopover = document.createElement("div");
    settingsPopover.className = "settings-popover";
    settingsPopover.id = "settings-popover";
    settingsPopover.setAttribute("role", "dialog");
    settingsPopover.setAttribute("aria-label", "Настройки чтения");
    settingsPopover.innerHTML = `
      <div class="setting-group">
        <div class="setting-label">
          <span>Тема оформления</span>
          <span class="setting-value" data-readout="theme">Бумага</span>
        </div>
        <div class="theme-grid">
          <button type="button" class="theme-btn" data-set-theme="paper">
            <span class="theme-swatch swatch-paper"></span>
            <span>Бумага</span>
          </button>
          <button type="button" class="theme-btn" data-set-theme="sepia">
            <span class="theme-swatch swatch-sepia"></span>
            <span>Сепия</span>
          </button>
          <button type="button" class="theme-btn" data-set-theme="night">
            <span class="theme-swatch swatch-night"></span>
            <span>Ночь</span>
          </button>
        </div>
      </div>

      <div class="setting-group">
        <div class="setting-label">
          <span>Размер шрифта</span>
          <span class="setting-value" data-readout="size">19 пк</span>
        </div>
        <div class="size-stepper">
          <button type="button" class="step-btn" data-step-size="-1" aria-label="Уменьшить шрифт">A−</button>
          <span class="step-readout" data-readout="size-num">19</span>
          <button type="button" class="step-btn" data-step-size="1" aria-label="Увеличить шрифт">A+</button>
        </div>
      </div>

      <div class="setting-group">
        <div class="setting-label"><span>Гарнитура</span></div>
        <div class="seg-control">
          <button type="button" class="seg-btn" data-set-font="lora">Антиква</button>
          <button type="button" class="seg-btn" data-set-font="classic">Классика</button>
          <button type="button" class="seg-btn" data-set-font="sans">Гротеск</button>
        </div>
      </div>

      <div class="setting-group">
        <div class="setting-label"><span>Межстрочный интервал</span></div>
        <div class="seg-control">
          <button type="button" class="seg-btn" data-set-lh="1.6">Плотнее</button>
          <button type="button" class="seg-btn" data-set-lh="1.78">Книжный</button>
          <button type="button" class="seg-btn" data-set-lh="1.96">Шире</button>
        </div>
      </div>

      <div class="setting-group">
        <div class="setting-label"><span>Ширина полосы</span></div>
        <div class="seg-control">
          <button type="button" class="seg-btn" data-set-width="56ch">Узкая</button>
          <button type="button" class="seg-btn" data-set-width="65ch">Средняя</button>
          <button type="button" class="seg-btn" data-set-width="75ch">Широкая</button>
        </div>
      </div>
    `;
    document.body.appendChild(settingsPopover);

    aaBtn.setAttribute("aria-controls", "settings-popover");
    aaBtn.setAttribute("aria-expanded", "false");

    aaBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = settingsPopover.classList.contains("open");
      closeAllOverlays();
      if (!isOpen) {
        settingsPopover.classList.add("open");
        aaBtn.setAttribute("aria-expanded", "true");
      }
    });

    settingsPopover.addEventListener("click", (e) => {
      e.stopPropagation();
      const themeBtn = e.target.closest("[data-set-theme]");
      if (themeBtn) {
        updateSetting({ theme: themeBtn.dataset.setTheme });
        return;
      }
      const stepBtn = e.target.closest("[data-step-size]");
      if (stepBtn) {
        const delta = parseInt(stepBtn.dataset.stepSize, 10);
        const curIdx = FONT_STEPS.indexOf(Number(settings.fontSize));
        const idx = curIdx >= 0 ? curIdx : 2;
        const nextIdx = Math.max(0, Math.min(FONT_STEPS.length - 1, idx + delta));
        updateSetting({ fontSize: FONT_STEPS[nextIdx] });
        return;
      }
      const fontBtn = e.target.closest("[data-set-font]");
      if (fontBtn) {
        updateSetting({ font: fontBtn.dataset.setFont });
        return;
      }
      const lhBtn = e.target.closest("[data-set-lh]");
      if (lhBtn) {
        updateSetting({ lineHeight: parseFloat(lhBtn.dataset.setLh) });
        return;
      }
      const wBtn = e.target.closest("[data-set-width]");
      if (wBtn) {
        updateSetting({ width: wBtn.dataset.setWidth });
      }
    });

    syncSettingsUI();
  }

  function syncSettingsUI() {
    if (!settingsPopover) return;
    const names = { paper: "Бумага", sepia: "Сепия", night: "Ночь" };
    const tOut = settingsPopover.querySelector("[data-readout='theme']");
    if (tOut) tOut.textContent = names[settings.theme] || "Бумага";

    const sOut = settingsPopover.querySelector("[data-readout='size']");
    const sNum = settingsPopover.querySelector("[data-readout='size-num']");
    if (sOut) sOut.textContent = settings.fontSize + " px";
    if (sNum) sNum.textContent = String(settings.fontSize);

    const curIdx = FONT_STEPS.indexOf(Number(settings.fontSize));
    const decBtn = settingsPopover.querySelector("[data-step-size='-1']");
    const incBtn = settingsPopover.querySelector("[data-step-size='1']");
    if (decBtn) decBtn.disabled = curIdx <= 0;
    if (incBtn) incBtn.disabled = curIdx >= FONT_STEPS.length - 1;

    settingsPopover.querySelectorAll("[data-set-theme]").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.setTheme === settings.theme);
    });
    settingsPopover.querySelectorAll("[data-set-font]").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.setFont === settings.font);
    });
    settingsPopover.querySelectorAll("[data-set-lh]").forEach((b) => {
      b.classList.toggle("is-active", Math.abs(parseFloat(b.dataset.setLh) - settings.lineHeight) < 0.01);
    });
    settingsPopover.querySelectorAll("[data-set-width]").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.setWidth === settings.width);
    });
  }

  /* -------------------- Выдвижное оглавление (Drawer) -------------------- */
  let backdrop = null;
  let tocDrawer = null;
  let tocBtn = null;

  function buildTocDrawer() {
    tocBtn = document.querySelector("[data-action='toggle-toc']");
    if (!tocBtn) return;

    backdrop = document.createElement("div");
    backdrop.className = "drawer-backdrop";
    backdrop.addEventListener("click", closeAllOverlays);

    tocDrawer = document.createElement("aside");
    tocDrawer.className = "drawer";
    tocDrawer.id = "toc-drawer";
    tocDrawer.setAttribute("role", "dialog");
    tocDrawer.setAttribute("aria-modal", "true");
    tocDrawer.setAttribute("aria-label", "Оглавление издания");

    tocDrawer.innerHTML = `
      <div class="drawer-head">
        <h2 class="drawer-title">Оглавление</h2>
        <button type="button" class="drawer-close" data-action="close-drawer" aria-label="Закрыть оглавление">×</button>
      </div>
      <div class="drawer-tools">
        <div class="search-wrap" style="max-width:100%">
          <svg class="icon search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input type="search" class="search-input" id="drawer-search" placeholder="Найти выпуск, главу или героя…" autocomplete="off">
        </div>
        <div class="drawer-progress">
          <span id="drawer-progress-text">Прочитано 0 из ${catalog.reading.length}</span>
          <span id="drawer-progress-pct">0%</span>
        </div>
        <div class="drawer-bar"><span id="drawer-progress-fill"></span></div>
      </div>
      <div class="drawer-body" id="drawer-list"></div>
      <div class="drawer-footer">
        <a href="index.html">Титульный лист</a>
        <a href="personazhi.html">Герои и места</a>
        <a href="o-knige.html">О романе</a>
        <a href="zakladki.html">Закладки</a>
      </div>
    `;

    document.body.appendChild(backdrop);
    document.body.appendChild(tocDrawer);

    tocDrawer.querySelector("[data-action='close-drawer']").addEventListener("click", closeAllOverlays);
    const dSearch = tocDrawer.querySelector("#drawer-search");
    dSearch.addEventListener("input", () => renderDrawerList(dSearch.value));

    tocBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const open = tocDrawer.classList.contains("open");
      closeAllOverlays();
      if (!open) {
        renderDrawerList(dSearch.value);
        updateDrawerProgress();
        tocDrawer.classList.add("open");
        backdrop.classList.add("open");
        tocBtn.setAttribute("aria-expanded", "true");
        const active = tocDrawer.querySelector(".drawer-link.is-current");
        if (active) active.scrollIntoView({ block: "center" });
      }
    });
  }

  function renderDrawerList(query) {
    const container = document.getElementById("drawer-list");
    if (!container) return;
    const q = (query || "").trim().toLowerCase();
    let html = "";
    let lastGroup = "";
    let matches = 0;

    catalog.reading.forEach((item) => {
      const hay = (item.label + " " + item.title + " " + item.chapters + " " + item.desc + " " + item.keywords).toLowerCase();
      if (q && !hay.includes(q)) return;
      matches++;
      if (item.groupLabel !== lastGroup) {
        lastGroup = item.groupLabel;
        html += `<div class="drawer-group-label">${escapeText(lastGroup)}</div>`;
      }
      const isCurrent = item.id === pageId;
      const isRead = readPages.has(item.id);
      const hasBm = bookmarks.some((b) => b.pageId === item.id);
      const mark = isRead ? "✓" : hasBm ? "★" : "";
      html += `
        <a class="drawer-link ${isCurrent ? "is-current" : ""}" href="${item.file}">
          <span>
            ${escapeText(item.label)}. ${escapeText(item.title)}
            <span class="drawer-link-sub">${escapeText(item.chapters)} · ${escapeText(item.date)}</span>
          </span>
          <span class="drawer-check" aria-hidden="true">${mark}</span>
        </a>
      `;
    });

    if (!matches) {
      html = `<p style="padding:18px 10px;text-align:center;color:var(--ink-muted);font-family:var(--font-ui);font-size:13px;">Ничего не найдено по запросу «${escapeText(query)}».</p>`;
    }
    container.innerHTML = html;
  }

  function updateDrawerProgress() {
    const total = catalog.reading.length;
    const count = catalog.reading.filter((p) => readPages.has(p.id)).length;
    const pct = total ? Math.round((count / total) * 100) : 0;
    const t = document.getElementById("drawer-progress-text");
    const p = document.getElementById("drawer-progress-pct");
    const f = document.getElementById("drawer-progress-fill");
    if (t) t.textContent = `Прочитано ${count} из ${total}`;
    if (p) p.textContent = `${pct}%`;
    if (f) f.style.width = `${pct}%`;
  }

  function closeAllOverlays() {
    if (settingsPopover) settingsPopover.classList.remove("open");
    if (aaBtn) aaBtn.setAttribute("aria-expanded", "false");
    if (tocDrawer) tocDrawer.classList.remove("open");
    if (backdrop) backdrop.classList.remove("open");
    if (tocBtn) tocBtn.setAttribute("aria-expanded", "false");
    closeGloss();
  }

  /* -------------------- Лента прогресса прокрутки и сохранение места -------------------- */
  function initScrollProgress() {
    const bar = document.getElementById("reading-progress-bar");
    const toTop = document.getElementById("to-top-btn");
    let scrollSaveTimer = null;
    let autoMarked = false;

    function updateScrollUI(persist) {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop || 0;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));

      if (bar) {
        bar.style.width = (doc.scrollHeight <= window.innerHeight + 40 ? 0 : ratio * 100).toFixed(2) + "%";
      }
      if (toTop) {
        toTop.classList.toggle("visible", scrollTop > 420);
      }

      if (persist && currentEntry) {
        clearTimeout(scrollSaveTimer);
        scrollSaveTimer = setTimeout(() => {
          safeWrite(STORAGE.scrollPrefix + currentEntry.id, Math.round(scrollTop));
          safeWrite(STORAGE.last, {
            id: currentEntry.id,
            file: currentEntry.file,
            label: currentEntry.label,
            title: currentEntry.title,
            ratio: Math.round(ratio * 100),
            ts: Date.now()
          });
        }, 250);

        if (!autoMarked && ratio > 0.92 && maxScroll > 350 && !readPages.has(currentEntry.id)) {
          autoMarked = true;
          readPages.add(currentEntry.id);
          safeWrite(STORAGE.read, Array.from(readPages));
          syncReadButton();
          updateDrawerProgress();
        }
      }
    }

    window.addEventListener("scroll", () => updateScrollUI(true), { passive: true });
    window.addEventListener("resize", () => updateScrollUI(false), { passive: true });

    if (toTop) {
      toTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    if (currentEntry) {
      const prevLast = safeRead(STORAGE.last, null);
      const keepRatio = prevLast && prevLast.id === currentEntry.id ? prevLast.ratio : 0;
      safeWrite(STORAGE.last, {
        id: currentEntry.id,
        file: currentEntry.file,
        label: currentEntry.label,
        title: currentEntry.title,
        ratio: keepRatio,
        ts: Date.now()
      });
      const params = new URLSearchParams(window.location.search);
      if (params.get("resume") === "1" && !window.location.hash) {
        const savedY = safeRead(STORAGE.scrollPrefix + currentEntry.id, 0);
        if (savedY > 120) {
          requestAnimationFrame(() => {
            window.scrollTo({ top: savedY, behavior: "auto" });
            updateScrollUI(false);
          });
        }
      }
    }

    updateScrollUI(false);
  }

  /* -------------------- Статус «Прочитано» -------------------- */
  function syncReadButton() {
    const btn = document.querySelector("[data-action='toggle-read']");
    if (!btn || !currentEntry) return;
    const isRead = readPages.has(currentEntry.id);
    btn.classList.toggle("is-read", isRead);
    btn.setAttribute("aria-pressed", String(isRead));
    btn.innerHTML = isRead
      ? `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg> Прочитано`
      : `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/></svg> Отметить прочитанным`;
  }

  function initReadToggle() {
    const btn = document.querySelector("[data-action='toggle-read']");
    if (!btn || !currentEntry) return;
    syncReadButton();
    btn.addEventListener("click", () => {
      if (readPages.has(currentEntry.id)) {
        readPages.delete(currentEntry.id);
        showToast("Отметка о прочтении снята");
      } else {
        readPages.add(currentEntry.id);
        showToast("Выпуск отмечен как прочитанный");
      }
      safeWrite(STORAGE.read, Array.from(readPages));
      syncReadButton();
      updateDrawerProgress();
    });
  }

  /* -------------------- Закладки (страницы и абзацы) -------------------- */
  function updateBookmarkBadge() {
    document.querySelectorAll("[data-bm-badge]").forEach((el) => {
      el.dataset.count = String(bookmarks.length);
      el.textContent = bookmarks.length > 0 ? String(bookmarks.length) : "";
    });
  }

  function isPageBookmarked(pid) {
    return bookmarks.some((b) => b.pageId === pid && !b.paraId);
  }

  function togglePageBookmark() {
    if (!currentEntry) return;
    const idx = bookmarks.findIndex((b) => b.pageId === currentEntry.id && !b.paraId);
    if (idx >= 0) {
      bookmarks.splice(idx, 1);
      showToast("Закладка на выпуск удалена");
    } else {
      bookmarks.unshift({
        uid: currentEntry.id + "::page",
        pageId: currentEntry.id,
        file: currentEntry.file,
        label: currentEntry.label,
        title: currentEntry.title,
        paraId: null,
        excerpt: currentEntry.desc,
        note: "",
        ts: Date.now()
      });
      showToast("Выпуск добавлен в закладки");
    }
    safeWrite(STORAGE.bookmarks, bookmarks);
    syncPageBookmarkButtons();
    updateBookmarkBadge();
  }

  function syncPageBookmarkButtons() {
    if (!currentEntry) return;
    const saved = isPageBookmarked(currentEntry.id);
    document.querySelectorAll("[data-action='toggle-bookmark']").forEach((btn) => {
      btn.classList.toggle("is-active", saved);
      btn.setAttribute("aria-pressed", String(saved));
      if (!btn.classList.contains("icon-only")) {
        btn.innerHTML = saved
          ? `<svg class="icon icon-filled" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v16l-6-4-6 4V4z"/></svg> В закладках`
          : `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v16l-6-4-6 4V4z"/></svg> В закладки`;
      }
    });
  }

  function initParagraphBookmarks() {
    if (!currentEntry) return;
    const prose = document.querySelector(".prose");
    if (!prose) return;

    const paras = prose.querySelectorAll(":scope > p:not(.scene-break)");
    paras.forEach((p, idx) => {
      const pid = p.id || "p" + (idx + 1);
      p.id = pid;
      const uid = currentEntry.id + "::" + pid;
      const isSaved = bookmarks.some((b) => b.uid === uid);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "p-bookmark-btn" + (isSaved ? " is-saved" : "");
      btn.title = isSaved ? "Убрать закладку с абзаца" : "Поставить закладку на этот абзац";
      btn.setAttribute("aria-label", btn.title);
      btn.innerHTML = `<svg class="icon ${isSaved ? "icon-filled" : ""}" style="width:14px;height:14px" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v16l-6-4-6 4V4z"/></svg>`;

      if (isSaved) p.classList.add("has-bookmark");

      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const existingIdx = bookmarks.findIndex((b) => b.uid === uid);
        if (existingIdx >= 0) {
          bookmarks.splice(existingIdx, 1);
          p.classList.remove("has-bookmark");
          btn.classList.remove("is-saved");
          btn.querySelector("svg").classList.remove("icon-filled");
          btn.title = "Поставить закладку на этот абзац";
          showToast("Закладка снята");
        } else {
          const clone = p.cloneNode(true);
          clone.querySelectorAll(".p-bookmark-btn").forEach((n) => n.remove());
          const raw = (clone.textContent || "").replace(/\s+/g, " ").trim();
          const excerpt = raw.length > 190 ? raw.slice(0, 188).trim() + "…" : raw;
          bookmarks.unshift({
            uid,
            pageId: currentEntry.id,
            file: currentEntry.file,
            label: currentEntry.label,
            title: currentEntry.title,
            paraId: pid,
            excerpt,
            note: "",
            ts: Date.now()
          });
          p.classList.add("has-bookmark");
          btn.classList.add("is-saved");
          btn.querySelector("svg").classList.add("icon-filled");
          btn.title = "Убрать закладку с абзаца";
          showToast("Абзац сохранён в закладках");
        }
        btn.setAttribute("aria-label", btn.title);
        safeWrite(STORAGE.bookmarks, bookmarks);
        updateBookmarkBadge();
      });

      p.appendChild(btn);
    });

    if (window.location.hash) {
      const target = document.getElementById(window.location.hash.slice(1));
      if (target) {
        target.classList.add("is-target");
      }
    }
  }

  /* -------------------- Всплывающие примечания (глоссы) -------------------- */
  let glossPop = null;
  let activeGloss = null;

  function closeGloss() {
    if (glossPop) glossPop.classList.remove("open");
    if (activeGloss) {
      activeGloss.setAttribute("aria-expanded", "false");
      activeGloss = null;
    }
  }

  function initGlosses() {
    const items = document.querySelectorAll(".gloss[data-note]");
    if (!items.length) return;

    glossPop = document.createElement("div");
    glossPop.className = "gloss-popover";
    glossPop.setAttribute("role", "note");
    glossPop.innerHTML = `
      <button type="button" class="gloss-close" aria-label="Закрыть примечание">×</button>
      <span class="gloss-popover-term"></span>
      <div class="gloss-popover-text"></div>
    `;
    document.body.appendChild(glossPop);
    glossPop.querySelector(".gloss-close").addEventListener("click", closeGloss);
    glossPop.addEventListener("click", (e) => e.stopPropagation());

    items.forEach((el) => {
      if (el.tagName !== "BUTTON") {
        el.setAttribute("role", "button");
        el.setAttribute("tabindex", "0");
      }
      el.setAttribute("aria-expanded", "false");

      const open = (e) => {
        e.stopPropagation();
        if (activeGloss === el && glossPop.classList.contains("open")) {
          closeGloss();
          return;
        }
        closeAllOverlays();
        activeGloss = el;
        el.setAttribute("aria-expanded", "true");
        glossPop.querySelector(".gloss-popover-term").textContent = el.dataset.term || el.textContent.trim();
        glossPop.querySelector(".gloss-popover-text").textContent = el.dataset.note || "";
        glossPop.classList.add("open");

        const rect = el.getBoundingClientRect();
        const popRect = glossPop.getBoundingClientRect();
        let left = rect.left + rect.width / 2 - popRect.width / 2;
        left = Math.max(14, Math.min(window.innerWidth - popRect.width - 14, left));
        let top = rect.bottom + 10;
        if (top + popRect.height > window.innerHeight - 14) {
          top = Math.max(14, rect.top - popRect.height - 10);
        }
        glossPop.style.left = left + "px";
        glossPop.style.top = top + "px";
      };

      el.addEventListener("click", open);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open(e);
        }
      });
    });

    window.addEventListener("scroll", closeGloss, { passive: true });
  }

  /* -------------------- Главная страница (index.html) -------------------- */
  function initHomePage() {
    if (pageId !== "index") return;

    const total = catalog.reading.length;
    const readCount = catalog.reading.filter((p) => readPages.has(p.id)).length;
    const pct = total ? Math.round((readCount / total) * 100) : 0;
    const last = safeRead(STORAGE.last, null);

    const readEl = document.getElementById("home-read-count");
    if (readEl) readEl.textContent = `${readCount} из ${total} (${pct}%)`;

    const bmEl = document.getElementById("home-bm-count");
    if (bmEl) bmEl.textContent = String(bookmarks.length);

    const contEl = document.getElementById("home-continue");
    const heroPrimary = document.getElementById("hero-start-btn");
    if (last && last.file) {
      const targetUrl = last.file + (last.ratio > 5 && last.ratio < 95 ? "?resume=1" : "");
      if (contEl) {
        contEl.href = targetUrl;
        contEl.textContent = `Продолжить: ${last.label} →`;
        contEl.hidden = false;
      }
      if (heroPrimary && readCount > 0) {
        heroPrimary.href = targetUrl;
        heroPrimary.textContent = "Продолжить чтение";
      }
    }

    // Сегментная лента прогресса по 21 странице чтения
    const segBox = document.getElementById("home-segments");
    if (segBox) {
      segBox.innerHTML = catalog.reading
        .map((p) => {
          const isRead = readPages.has(p.id);
          const isLast = last && last.id === p.id && !isRead;
          const cls = "segment" + (isRead ? " is-read" : isLast ? " is-current" : "");
          return `<a class="${cls}" href="${p.file}" title="${escapeText(p.label + ". " + p.title + (isRead ? " — прочитано" : ""))}" aria-label="${escapeText(p.label + ". " + p.title)}"></a>`;
        })
        .join("");
    }

    // Отметки «прочитано» и «закладка» в оглавлении
    document.querySelectorAll(".toc-item[data-id]").forEach((li) => {
      const id = li.dataset.id;
      const meta = li.querySelector(".toc-meta");
      if (!meta) return;
      if (readPages.has(id)) {
        const badge = document.createElement("span");
        badge.className = "toc-status";
        badge.textContent = "✓ прочитано";
        meta.appendChild(badge);
      } else if (bookmarks.some((b) => b.pageId === id)) {
        const badge = document.createElement("span");
        badge.className = "toc-status bookmark-flag";
        badge.textContent = "★ закладка";
        meta.appendChild(badge);
      }
    });

    // Живой поиск по оглавлению
    const input = document.getElementById("toc-search");
    const clearBtn = document.getElementById("toc-search-clear");
    const empty = document.getElementById("toc-empty");
    if (input) {
      const runFilter = () => {
        const q = input.value.trim().toLowerCase();
        if (clearBtn) clearBtn.classList.toggle("visible", q.length > 0);
        let anyVisible = false;
        document.querySelectorAll(".toc-group").forEach((group) => {
          let groupVisible = 0;
          group.querySelectorAll(".toc-item").forEach((item) => {
            const id = item.dataset.id;
            const entry = catalog.reading.find((x) => x.id === id);
            const hay = (item.textContent + " " + (entry ? entry.keywords : "")).toLowerCase();
            const show = !q || hay.includes(q);
            item.hidden = !show;
            if (show) {
              groupVisible++;
              anyVisible = true;
            }
          });
          group.hidden = groupVisible === 0;
        });
        if (empty) empty.classList.toggle("visible", !anyVisible);
      };
      input.addEventListener("input", runFilter);
      if (clearBtn) {
        clearBtn.addEventListener("click", () => {
          input.value = "";
          input.focus();
          runFilter();
        });
      }
    }
  }

  /* -------------------- Словарь героев и мест (personazhi.html) -------------------- */
  function initGlossaryPage() {
    if (pageId !== "personazhi") return;
    const tabs = document.querySelectorAll("[data-filter-group]");
    const input = document.getElementById("glossary-search");
    const empty = document.getElementById("glossary-empty");
    let activeGroup = "all";

    function applyFilter() {
      const q = input ? input.value.trim().toLowerCase() : "";
      let totalShown = 0;
      document.querySelectorAll(".glossary-section").forEach((sec) => {
        const g = sec.dataset.group;
        const groupMatch = activeGroup === "all" || activeGroup === g;
        let secShown = 0;
        sec.querySelectorAll(".entry-card").forEach((card) => {
          const textMatch = !q || card.textContent.toLowerCase().includes(q);
          const show = groupMatch && textMatch;
          card.hidden = !show;
          if (show) {
            secShown++;
            totalShown++;
          }
        });
        sec.hidden = secShown === 0;
      });
      if (empty) empty.classList.toggle("visible", totalShown === 0);
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        activeGroup = tab.dataset.filterGroup;
        tabs.forEach((t) => t.classList.toggle("is-active", t === tab));
        applyFilter();
      });
    });

    if (input) input.addEventListener("input", applyFilter);
  }

  /* -------------------- Страница закладок (zakladki.html) -------------------- */
  function initBookmarksPage() {
    if (pageId !== "zakladki") return;
    const listEl = document.getElementById("bookmarks-container");
    const readListEl = document.getElementById("read-pages-container");
    const resetBtn = document.getElementById("reset-progress-btn");
    const clearBmBtn = document.getElementById("clear-bookmarks-btn");
    const statRead = document.getElementById("stat-read");
    const statBm = document.getElementById("stat-bm");

    function render() {
      const total = catalog.reading.length;
      const readCount = catalog.reading.filter((p) => readPages.has(p.id)).length;
      if (statRead) statRead.textContent = `${readCount} / ${total}`;
      if (statBm) statBm.textContent = String(bookmarks.length);

      if (listEl) {
        if (!bookmarks.length) {
          listEl.innerHTML = `
            <div class="empty-state">
              <h3>Закладок пока нет</h3>
              <p>Во время чтения нажмите «В закладки» внизу выпуска (или клавишу B), либо наведите курсор на любой абзац и нажмите значок ленточки на левом поле.</p>
              <a class="btn btn-primary" href="pered-zanavesom.html">Открыть пролог</a>
            </div>
          `;
        } else {
          listEl.innerHTML = bookmarks
            .map((b) => {
              const href = b.file + (b.paraId ? "#" + b.paraId : "");
              const kind = b.paraId ? "Закладка на абзац" : "Закладка на выпуск";
              return `
                <article class="bm-card" data-uid="${escapeText(b.uid)}">
                  <div class="bm-head">
                    <a class="bm-title" href="${escapeText(href)}">${escapeText(b.label)}. ${escapeText(b.title)}</a>
                    <span class="bm-meta">${kind} · ${escapeText(formatDate(b.ts))}</span>
                  </div>
                  ${b.excerpt ? `<p class="bm-quote">«${escapeText(b.excerpt)}»</p>` : ""}
                  <textarea class="bm-note-input" rows="1" placeholder="Добавить заметку на полях…" data-note-uid="${escapeText(b.uid)}">${escapeText(b.note || "")}</textarea>
                  <div class="bm-footer">
                    <a href="${escapeText(href)}">Перейти к месту чтения →</a>
                    <button type="button" class="bm-remove" data-remove-uid="${escapeText(b.uid)}">Удалить</button>
                  </div>
                </article>
              `;
            })
            .join("");

          listEl.querySelectorAll("[data-remove-uid]").forEach((btn) => {
            btn.addEventListener("click", () => {
              const uid = btn.dataset.removeUid;
              bookmarks = bookmarks.filter((x) => x.uid !== uid);
              safeWrite(STORAGE.bookmarks, bookmarks);
              updateBookmarkBadge();
              render();
              showToast("Закладка удалена");
            });
          });

          listEl.querySelectorAll("[data-note-uid]").forEach((area) => {
            area.addEventListener("input", () => {
              const uid = area.dataset.noteUid;
              const item = bookmarks.find((x) => x.uid === uid);
              if (item) {
                item.note = area.value;
                safeWrite(STORAGE.bookmarks, bookmarks);
              }
            });
          });
        }
      }

      if (readListEl) {
        const readItems = catalog.reading.filter((p) => readPages.has(p.id));
        if (!readItems.length) {
          readListEl.innerHTML = `<p style="color:var(--ink-muted);font-size:14.5px;margin:0;">Вы ещё не отметили ни одного прочитанного выпуска. Они отмечаются автоматически, когда вы дочитываете страницу до конца, или кнопкой внизу выпуска.</p>`;
        } else {
          readListEl.innerHTML = `<div class="cast-list">${readItems
            .map((p) => `<a class="cast-chip" href="${p.file}">✓ ${escapeText(p.label)}: ${escapeText(p.title)}</a>`)
            .join("")}</div>`;
        }
      }
    }

    if (clearBmBtn) {
      clearBmBtn.addEventListener("click", () => {
        if (!bookmarks.length) return;
        if (confirm("Удалить все сохранённые закладки и заметки?")) {
          bookmarks = [];
          safeWrite(STORAGE.bookmarks, bookmarks);
          updateBookmarkBadge();
          render();
          showToast("Все закладки очищены");
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (confirm("Сбросить отметки о прочитанных выпусках и сохранённые позиции чтения?")) {
          readPages.clear();
          safeRemove(STORAGE.read);
          safeRemove(STORAGE.last);
          catalog.reading.forEach((p) => safeRemove(STORAGE.scrollPrefix + p.id));
          render();
          showToast("Прогресс чтения сброшен");
        }
      });
    }

    render();
  }

  /* -------------------- Клавиатурная навигация -------------------- */
  function initKeyboard() {
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAllOverlays();
        return;
      }
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }

      if (e.key === "ArrowLeft" && currentIndex > 0) {
        window.location.href = catalog.reading[currentIndex - 1].file;
      } else if (e.key === "ArrowRight" && currentIndex >= 0 && currentIndex < catalog.reading.length - 1) {
        window.location.href = catalog.reading[currentIndex + 1].file;
      } else if ((e.key === "b" || e.key === "B" || e.key === "и" || e.key === "И") && currentEntry) {
        togglePageBookmark();
      } else if ((e.key === "t" || e.key === "T" || e.key === "е" || e.key === "Е") && tocBtn) {
        tocBtn.click();
      } else if (e.key === "/") {
        const s = document.getElementById("toc-search") || document.getElementById("glossary-search");
        if (s) {
          e.preventDefault();
          s.focus();
        }
      }
    });
  }

  /* -------------------- Инициализация -------------------- */
  function init() {
    applySettings(settings);
    buildSettingsPopover();
    buildTocDrawer();
    initScrollProgress();
    initReadToggle();

    document.querySelectorAll("[data-action='toggle-bookmark']").forEach((btn) => {
      btn.addEventListener("click", togglePageBookmark);
    });
    syncPageBookmarkButtons();
    updateBookmarkBadge();
    initParagraphBookmarks();
    initGlosses();
    initHomePage();
    initGlossaryPage();
    initBookmarksPage();
    initKeyboard();

    document.addEventListener("click", () => {
      if (settingsPopover && settingsPopover.classList.contains("open")) {
        settingsPopover.classList.remove("open");
        if (aaBtn) aaBtn.setAttribute("aria-expanded", "false");
      }
      closeGloss();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
