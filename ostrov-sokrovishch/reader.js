(function () {
  "use strict";

  const keys = {
    theme: "treasure-island.theme",
    font: "treasure-island.font-size",
    bookmarks: "treasure-island.bookmarks",
    last: "treasure-island.last-read",
  };
  const fallback = {};
  const storage = {
    get(key) {
      try { return localStorage.getItem(key); } catch (_) { return fallback[key] || null; }
    },
    set(key, value) {
      fallback[key] = value;
      try { localStorage.setItem(key, value); } catch (_) { /* Reading still works without storage. */ }
    },
  };

  function readJSON(key, defaultValue) {
    try { return JSON.parse(storage.get(key)) || defaultValue; } catch (_) { return defaultValue; }
  }

  function getBookmarks() {
    const value = readJSON(keys.bookmarks, []);
    return new Set(Array.isArray(value) ? value.map(Number).filter(Number.isInteger) : []);
  }

  function getLastRead() {
    const last = readJSON(keys.last, null);
    return last && Number.isInteger(last.chapter) && last.chapter >= 1 && last.chapter <= 34 ? last : null;
  }

  function applyPreferences() {
    const savedTheme = storage.get(keys.theme);
    const theme = ["light", "sepia", "dark"].includes(savedTheme) ? savedTheme : "light";
    const savedSize = Number(storage.get(keys.font));
    const size = savedSize >= 16 && savedSize <= 28 ? savedSize : 20;
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.setProperty("--reading-size", size + "px");
    document.querySelectorAll("[data-theme-option]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.themeOption === theme));
    });
    document.querySelectorAll("[data-font-value]").forEach((output) => { output.textContent = size + " px"; });
    document.querySelectorAll("[data-font-down]").forEach((button) => { button.disabled = size <= 16; });
    document.querySelectorAll("[data-font-up]").forEach((button) => { button.disabled = size >= 28; });
  }

  function showToast(message) {
    const toast = document.querySelector("[data-toast]");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
  }

  function initContinueLinks() {
    const last = getLastRead();
    document.querySelectorAll("[data-continue]").forEach((link) => {
      link.setAttribute("href", last ? "./chapter-" + String(last.chapter).padStart(2, "0") + ".html?resume=1" : "./chapter-01.html");
      const label = link.querySelector("[data-continue-label]");
      if (label) label.textContent = last ? "Продолжить чтение" : (link.dataset.startLabel || "Начать чтение");
    });
    const summary = document.querySelector("[data-progress-summary]");
    if (summary && last) summary.textContent = "Вы остановились на главе " + last.chapter + ": «" + last.title + "».";
  }

  function initMenu() {
    const button = document.querySelector("[data-menu-toggle]");
    const menu = document.querySelector("[data-mobile-menu]");
    if (!button || !menu || button.dataset.ready) return;
    button.dataset.ready = "true";
    function closeMenu() {
      menu.hidden = true;
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-label", "Открыть меню");
    }
    button.addEventListener("click", () => {
      const open = button.getAttribute("aria-expanded") === "true";
      menu.hidden = open;
      button.setAttribute("aria-expanded", String(!open));
      button.setAttribute("aria-label", open ? "Открыть меню" : "Закрыть меню");
    });
    document.addEventListener("click", (event) => {
      if (!menu.hidden && !menu.contains(event.target) && !button.contains(event.target)) closeMenu();
    });
    document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeMenu(); });
  }

  function initSettings() {
    const trigger = document.querySelector("[data-settings-toggle]");
    const panel = document.querySelector("[data-settings-panel]");
    if (!trigger || !panel || trigger.dataset.ready) return;
    trigger.dataset.ready = "true";
    const close = () => { panel.hidden = true; trigger.setAttribute("aria-expanded", "false"); };
    trigger.addEventListener("click", () => {
      const open = trigger.getAttribute("aria-expanded") === "true";
      panel.hidden = open;
      trigger.setAttribute("aria-expanded", String(!open));
    });
    panel.querySelector("[data-settings-close]").addEventListener("click", () => { close(); trigger.focus(); });
    document.addEventListener("click", (event) => {
      if (!panel.hidden && !panel.contains(event.target) && !trigger.contains(event.target)) close();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !panel.hidden) { close(); trigger.focus(); }
    });
    panel.querySelectorAll("[data-theme-option]").forEach((button) => {
      button.addEventListener("click", () => {
        storage.set(keys.theme, button.dataset.themeOption);
        applyPreferences();
      });
    });
    function changeSize(direction) {
      const size = Number(storage.get(keys.font)) || 20;
      storage.set(keys.font, String(Math.max(16, Math.min(28, size + direction * 2))));
      applyPreferences();
    }
    panel.querySelector("[data-font-down]").addEventListener("click", () => changeSize(-1));
    panel.querySelector("[data-font-up]").addEventListener("click", () => changeSize(1));
  }

  function initBookmark() {
    const button = document.querySelector("[data-bookmark-toggle]");
    const chapter = Number(document.body.dataset.chapter);
    if (!button || !chapter || button.dataset.ready) return;
    button.dataset.ready = "true";
    function update() {
      const bookmarked = getBookmarks().has(chapter);
      const label = bookmarked ? "Убрать главу из закладок" : "Добавить главу в закладки";
      button.setAttribute("aria-pressed", String(bookmarked));
      button.setAttribute("aria-label", label);
      button.title = label;
    }
    button.addEventListener("click", () => {
      const bookmarks = getBookmarks();
      if (bookmarks.has(chapter)) {
        bookmarks.delete(chapter);
        showToast("Закладка удалена");
      } else {
        bookmarks.add(chapter);
        showToast("Глава добавлена в закладки");
      }
      storage.set(keys.bookmarks, JSON.stringify([...bookmarks].sort((a, b) => a - b)));
      update();
    });
    update();
  }

  function initContents() {
    const search = document.querySelector("[data-chapter-search]");
    const filter = document.querySelector("[data-bookmark-filter]");
    if (!search || !filter || search.dataset.ready) return;
    search.dataset.ready = "true";
    const items = [...document.querySelectorAll("[data-chapter-item]")];
    const sections = [...document.querySelectorAll("[data-toc-section]")];
    const empty = document.querySelector("[data-empty-results]");
    let onlyBookmarks = false;
    const normalize = (value) => value.toLocaleLowerCase("ru").replace(/ё/g, "е").trim();
    function update() {
      const bookmarks = getBookmarks();
      const query = normalize(search.value);
      let visible = 0;
      document.querySelector("[data-bookmark-count]").textContent = bookmarks.size;
      items.forEach((item) => {
        const number = Number(item.dataset.chapterItem);
        const marked = bookmarks.has(number);
        const marker = item.querySelector("[data-bookmark-mark]");
        if (marker) marker.hidden = !marked;
        const matches = normalize(item.dataset.search || "").includes(query) && (!onlyBookmarks || marked);
        item.hidden = !matches;
        if (matches) visible += 1;
      });
      sections.forEach((section) => {
        section.hidden = !section.querySelector("[data-chapter-item]:not([hidden])");
      });
      empty.hidden = visible !== 0;
      filter.setAttribute("aria-pressed", String(onlyBookmarks));
    }
    search.addEventListener("input", update);
    filter.addEventListener("click", () => { onlyBookmarks = !onlyBookmarks; update(); });
    update();
  }

  function initProgress() {
    const chapter = Number(document.body.dataset.chapter);
    const progress = document.querySelector("[data-progress]");
    const bar = document.querySelector("[data-progress-bar]");
    if (!chapter || !progress || !bar || progress.dataset.ready) return;
    progress.dataset.ready = "true";
    const last = getLastRead();
    const shouldRestore = new URLSearchParams(location.search).get("resume") === "1" && last && last.chapter === chapter;
    let readyToSave = !shouldRestore;
    let timer;
    function measure() {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      return Math.max(0, Math.min(100, Math.round((window.scrollY / max) * 100)));
    }
    function save() {
      if (!readyToSave) return;
      storage.set(keys.last, JSON.stringify({
        chapter,
        title: document.body.dataset.chapterTitle || "",
        scrollY: Math.round(window.scrollY),
        percent: measure(),
      }));
    }
    function update() {
      const percent = measure();
      bar.style.width = percent + "%";
      progress.setAttribute("aria-valuenow", String(percent));
      clearTimeout(timer);
      timer = setTimeout(save, 140);
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("pagehide", save);
    if (shouldRestore) {
      const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
      fontsReady.then(() => requestAnimationFrame(() => {
        window.scrollTo({ top: Math.max(0, Number(last.scrollY) || 0), behavior: "instant" });
        readyToSave = true;
        update();
      }));
    } else {
      update();
    }
  }

  function initialize() {
    applyPreferences();
    initContinueLinks();
    initMenu();
    initSettings();
    initBookmark();
    initContents();
    initProgress();
  }

  applyPreferences();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initialize);
  else initialize();
  window.addEventListener("reader:rendered", initialize);
})();