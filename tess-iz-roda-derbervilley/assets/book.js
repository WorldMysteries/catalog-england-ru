/* ==========================================================================
   Тэсс из рода д’Эрбервиллей — Спутник читателя
   Темы оформления, масштаб текста, закладки, прогресс и оглавление
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "tess_edition_state_v1";

  const BOOK_PAGES = [
    { id: "index", href: "index.html", label: "Оглавление", short: "Обложка и список фаз" },
    { id: "faza-1", href: "faza-1.html", num: "I", label: "Фаза I. Девушка", short: "Главы I–XI · Марлотт и Чейз" },
    { id: "faza-2", href: "faza-2.html", num: "II", label: "Фаза II. Девушка уже не девушка", short: "Главы XII–XV · Жнитво и Сорроу" },
    { id: "faza-3", href: "faza-3.html", num: "III", label: "Фаза III. Пробуждение", short: "Главы XVI–XXIV · Талботхейс" },
    { id: "faza-4", href: "faza-4.html", num: "IV", label: "Фаза IV. Последствие", short: "Главы XXV–XXXIV · Уэлбридж" },
    { id: "faza-5", href: "faza-5.html", num: "V", label: "Фаза V. Женщина расплачивается", short: "Главы XXXV–XLIV · Флинткомб-Эш" },
    { id: "faza-6", href: "faza-6.html", num: "VI", label: "Фаза VI. Обращённый", short: "Главы XLV–LII · Кингсбир и Сэндборн" },
    { id: "faza-7", href: "faza-7.html", num: "VII", label: "Фаза VII. Осуществление", short: "Главы LIII–LIX · Стоунхендж и Уинтончестер" },
    { id: "posleslovie", href: "posleslovie.html", num: "Эп.", label: "Послесловие. Судьба романа", short: "Цензура, Уэссекс и наследие" },
    { id: "geroi", href: "geroi.html", label: "Герои и места", short: "Справочник персонажей" },
    { id: "wessex", href: "wessex.html", label: "Карта Уэссекса", short: "Маршрут странствий Тэсс" },
    { id: "o-romane", href: "o-romane.html", label: "О романе и словарь", short: "История создания и пояснения" }
  ];

  const PHASE_IDS = ["faza-1", "faza-2", "faza-3", "faza-4", "faza-5", "faza-6", "faza-7"];

  const defaultState = {
    theme: "light",
    fontSize: 19,
    wideMode: false,
    readPages: [],
    bookmark: null // { id, href, label, scrollY, savedAt }
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return Object.assign({}, defaultState);
      const parsed = JSON.parse(raw);
      return Object.assign({}, defaultState, parsed, {
        readPages: Array.isArray(parsed.readPages) ? parsed.readPages : []
      });
    } catch (e) {
      return Object.assign({}, defaultState);
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // ignore quota errors
    }
  }

  const state = loadState();
  const currentPageId = document.body.dataset.pageId || "index";

  function applyPreferences() {
    if (state.theme === "sepia") {
      document.documentElement.setAttribute("data-theme", "sepia");
    } else if (state.theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }

    document.documentElement.style.setProperty("--reader-size", state.fontSize + "px");

    const article = document.querySelector(".reader-article");
    if (article) {
      article.classList.toggle("wide-mode", !!state.wideMode);
    }

    document.querySelectorAll("[data-set-theme]").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.setTheme === state.theme);
    });

    const widthBtn = document.querySelector("[data-toggle-width]");
    if (widthBtn) {
      widthBtn.classList.toggle("is-active", !!state.wideMode);
    }
  }

  // Toast notifications
  let toastTimer = null;
  function showToast(msg) {
    let el = document.getElementById("reader-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "reader-toast";
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  // Build shared slide-out drawer for Table of Contents, Bookmarks & Reading Settings
  function buildDrawer() {
    const backdrop = document.createElement("div");
    backdrop.className = "drawer-backdrop";
    backdrop.id = "drawer-backdrop";

    const panel = document.createElement("aside");
    panel.className = "drawer-panel";
    panel.id = "drawer-panel";
    panel.setAttribute("aria-label", "Оглавление и настройки чтения");

    const phasesHtml = BOOK_PAGES.slice(1, 9).map(p => {
      const isCur = p.id === currentPageId ? "current" : "";
      const isRead = state.readPages.includes(p.id) ? "is-read" : "";
      return `<li><a href="${p.href}" class="${isCur} ${isRead}" data-nav-id="${p.id}">
        <span>${p.label}</span>
        <span class="drawer-read-dot" title="Прочитано"></span>
      </a></li>`;
    }).join("");

    const extrasHtml = BOOK_PAGES.slice(9).map(p => {
      const isCur = p.id === currentPageId ? "current" : "";
      return `<li><a href="${p.href}" class="${isCur}"><span>${p.label}</span></a></li>`;
    }).join("");

    const bm = state.bookmark;
    const bookmarkBlock = bm
      ? `<div style="padding:0.75rem 0.85rem;background:var(--accent-soft);border-radius:4px;font-family:var(--font-ui);font-size:0.82rem;">
          <div style="color:var(--text-muted);font-size:0.7rem;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:0.25rem;">Сохранённая закладка</div>
          <a href="${bm.href}#restore-bm" style="font-weight:600;color:var(--accent);display:block;margin-bottom:0.3rem;">${bm.label}</a>
          <button type="button" id="clear-bm-btn" style="background:none;border:none;padding:0;font-size:0.74rem;color:var(--text-secondary);text-decoration:underline;">Убрать закладку</button>
        </div>`
      : `<div style="font-family:var(--font-ui);font-size:0.82rem;color:var(--text-muted);">Закладка пока не установлена. Нажмите значок закладки в верхней панели, чтобы запомнить место.</div>`;

    panel.innerHTML = `
      <div class="drawer-header">
        <h3 class="drawer-title">Навигация и вид</h3>
        <button type="button" class="tool-btn" id="drawer-close-btn" aria-label="Закрыть панель">
          <svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <div class="drawer-body">
        <div class="drawer-section-label">Оформление страницы</div>
        <div class="drawer-settings-row">
          <span>Тема бумаги</span>
          <div class="theme-pills">
            <button type="button" class="theme-pill" data-set-theme="light">Светлая</button>
            <button type="button" class="theme-pill" data-set-theme="sepia">Сепия</button>
            <button type="button" class="theme-pill" data-set-theme="dark">Ночь</button>
          </div>
        </div>
        <div class="drawer-settings-row">
          <span>Размер шрифта</span>
          <div style="display:flex;align-items:center;gap:0.4rem;">
            <button type="button" class="theme-pill" data-font-delta="-1">A−</button>
            <span id="font-size-indicator" style="min-width:2.3rem;text-align:center;">${state.fontSize}</span>
            <button type="button" class="theme-pill" data-font-delta="1">A+</button>
          </div>
        </div>

        <div class="drawer-section-label">Закладка</div>
        <div id="drawer-bookmark-slot">${bookmarkBlock}</div>

        <div class="drawer-section-label">Семь фаз и послесловие</div>
        <ul class="drawer-list">
          <li><a href="index.html" class="${currentPageId === "index" ? "current" : ""}"><span>Оглавление издания</span></a></li>
          ${phasesHtml}
        </ul>

        <div class="drawer-section-label">Материалы к роману</div>
        <ul class="drawer-list">${extrasHtml}</ul>
      </div>
    `;

    document.body.appendChild(backdrop);
    document.body.appendChild(panel);

    const openDrawer = () => {
      backdrop.classList.add("open");
      panel.classList.add("open");
    };
    const closeDrawer = () => {
      backdrop.classList.remove("open");
      panel.classList.remove("open");
    };

    backdrop.addEventListener("click", closeDrawer);
    panel.querySelector("#drawer-close-btn").addEventListener("click", closeDrawer);

    document.querySelectorAll("[data-open-drawer]").forEach(btn => {
      btn.addEventListener("click", openDrawer);
    });

    panel.querySelectorAll("[data-set-theme]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.theme = btn.dataset.setTheme;
        saveState(state);
        applyPreferences();
      });
    });

    panel.querySelectorAll("[data-font-delta]").forEach(btn => {
      btn.addEventListener("click", () => {
        changeFontSize(parseInt(btn.dataset.fontDelta, 10));
      });
    });

    const clearBtn = panel.querySelector("#clear-bm-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        state.bookmark = null;
        saveState(state);
        updateBookmarkUI();
        panel.querySelector("#drawer-bookmark-slot").innerHTML =
          `<div style="font-family:var(--font-ui);font-size:0.82rem;color:var(--text-muted);">Закладка убрана.</div>`;
        showToast("Закладка удалена");
      });
    }

    document.addEventListener("keydown", e => {
      if (e.key === "Escape") closeDrawer();
    });
  }

  function changeFontSize(delta) {
    state.fontSize = Math.max(15, Math.min(25, state.fontSize + delta));
    saveState(state);
    applyPreferences();
    const ind = document.getElementById("font-size-indicator");
    if (ind) ind.textContent = state.fontSize;
    showToast("Размер шрифта: " + state.fontSize + " пт");
  }

  function cycleTheme() {
    const order = ["light", "sepia", "dark"];
    const names = { light: "Светлая бумага", sepia: "Тёплая сепия", dark: "Ночное чтение" };
    const idx = order.indexOf(state.theme);
    state.theme = order[(idx + 1) % order.length];
    saveState(state);
    applyPreferences();
    showToast("Тема: " + names[state.theme]);
  }

  function updateBookmarkUI() {
    const isBookmarkedHere = state.bookmark && state.bookmark.id === currentPageId;
    document.querySelectorAll("[data-toggle-bookmark]").forEach(btn => {
      btn.classList.toggle("is-active", !!isBookmarkedHere);
      btn.setAttribute("title", isBookmarkedHere ? "Обновить закладку на этой странице" : "Поставить закладку");
    });

    const continueBtn = document.getElementById("continue-bookmark-btn");
    if (continueBtn) {
      if (state.bookmark) {
        continueBtn.style.display = "inline-flex";
        continueBtn.href = state.bookmark.href + "#restore-bm";
        const span = continueBtn.querySelector(".bm-label");
        if (span) span.textContent = "Продолжить: " + state.bookmark.label;
      } else {
        continueBtn.style.display = "none";
      }
    }
  }

  function updateReadStatusUI() {
    const markBtn = document.querySelector("[data-mark-read]");
    if (markBtn) {
      const done = state.readPages.includes(currentPageId);
      markBtn.classList.toggle("is-read", done);
      markBtn.innerHTML = done
        ? "✓ Глава отмечена как прочитанная"
        : "Отметить фазу прочитанной";
    }

    // Update pips & badges on index.html
    const readPhasesCount = PHASE_IDS.filter(id => state.readPages.includes(id)).length;
    const counter = document.getElementById("read-count-text");
    if (counter) {
      counter.textContent = readPhasesCount + " из 7";
    }

    PHASE_IDS.forEach(id => {
      const pip = document.querySelector(`[data-pip="${id}"]`);
      if (pip) pip.classList.toggle("done", state.readPages.includes(id));

      const badge = document.querySelector(`[data-read-badge="${id}"]`);
      if (badge) badge.style.display = state.readPages.includes(id) ? "inline-block" : "none";
    });
  }

  function initProgressRibbon() {
    const ribbon = document.querySelector(".progress-ribbon");
    if (!ribbon) return;

    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      ribbon.style.width = pct.toFixed(1) + "%";
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function initFootnotes() {
    document.querySelectorAll(".fn-ref").forEach(btn => {
      btn.addEventListener("click", () => {
        const targetId = btn.dataset.fnTarget;
        const pop = document.getElementById(targetId);
        if (!pop) return;
        const isOpen = pop.classList.contains("open");
        document.querySelectorAll(".fn-popover.open").forEach(el => el.classList.remove("open"));
        if (!isOpen) {
          pop.classList.add("open");
          pop.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      });
    });
  }

  function initKeyboardNav() {
    const prevLink = document.querySelector(".pager-link.prev");
    const nextLink = document.querySelector(".pager-link.next");
    document.addEventListener("keydown", e => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowLeft" && prevLink) {
        window.location.href = prevLink.href;
      } else if (e.key === "ArrowRight" && nextLink) {
        window.location.href = nextLink.href;
      }
    });
  }

  // Restore scroll position if navigating from bookmark link
  function maybeRestoreBookmark() {
    if (window.location.hash === "#restore-bm" && state.bookmark && state.bookmark.id === currentPageId) {
      setTimeout(() => {
        window.scrollTo({ top: state.bookmark.scrollY || 0, behavior: "smooth" });
        showToast("Возврат к закладке");
      }, 120);
      if (history.replaceState) {
        history.replaceState(null, "", window.location.pathname);
      }
    }
  }

  // Wire up controls once DOM is ready
  applyPreferences();

  document.addEventListener("DOMContentLoaded", () => {
    applyPreferences();
    buildDrawer();
    initProgressRibbon();
    initFootnotes();
    initKeyboardNav();
    updateBookmarkUI();
    updateReadStatusUI();
    maybeRestoreBookmark();

    document.querySelectorAll("[data-cycle-theme]").forEach(btn => {
      btn.addEventListener("click", cycleTheme);
    });

    document.querySelectorAll("[data-font-delta]").forEach(btn => {
      if (!btn.closest(".drawer-panel")) {
        btn.addEventListener("click", () => changeFontSize(parseInt(btn.dataset.fontDelta, 10)));
      }
    });

    document.querySelectorAll("[data-toggle-width]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.wideMode = !state.wideMode;
        saveState(state);
        applyPreferences();
        showToast(state.wideMode ? "Широкая колонка" : "Классическая ширина строки");
      });
    });

    document.querySelectorAll("[data-toggle-bookmark]").forEach(btn => {
      btn.addEventListener("click", () => {
        const pageMeta = BOOK_PAGES.find(p => p.id === currentPageId) || {
          id: currentPageId,
          href: window.location.pathname.split("/").pop() || "index.html",
          label: document.title.split("—")[0].trim()
        };
        state.bookmark = {
          id: pageMeta.id,
          href: pageMeta.href,
          label: pageMeta.label,
          scrollY: Math.round(window.scrollY),
          savedAt: Date.now()
        };
        saveState(state);
        updateBookmarkUI();
        showToast("Закладка сохранена: " + pageMeta.label);
      });
    });

    const markBtn = document.querySelector("[data-mark-read]");
    if (markBtn) {
      markBtn.addEventListener("click", () => {
        const idx = state.readPages.indexOf(currentPageId);
        if (idx === -1) {
          state.readPages.push(currentPageId);
          showToast("Фаза отмечена как прочитанная");
        } else {
          state.readPages.splice(idx, 1);
          showToast("Отметка снята");
        }
        saveState(state);
        updateReadStatusUI();
      });
    }
  });
})();
