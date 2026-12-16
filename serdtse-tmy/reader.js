const STORAGE = {
  settings: "quiet-reader-settings",
  bookmarks: "quiet-reader-bookmarks",
  progress: "quiet-reader-progress",
};
const defaults = { theme: "paper", size: 21, width: "normal", font: "serif" };
const widths = { narrow: "580px", normal: "690px", wide: "810px" };
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const escapeHTML = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const validURL = (url) =>
  typeof url === "string" &&
  /^(chapter-(0[1-9]|1[0-2])|original-[1-3])\.html$/.test(url);
const validParagraph = (paragraph) =>
  typeof paragraph === "string" && /^p-\d+$/.test(paragraph);

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function normalSettings(value) {
  const settings = value && typeof value === "object" ? value : {};
  return {
    theme: ["paper", "light", "dark"].includes(settings.theme)
      ? settings.theme
      : defaults.theme,
    size: Number.isFinite(Number(settings.size))
      ? clamp(Number(settings.size), 17, 29)
      : defaults.size,
    width: ["narrow", "normal", "wide"].includes(settings.width)
      ? settings.width
      : defaults.width,
    font: ["serif", "sans"].includes(settings.font)
      ? settings.font
      : defaults.font,
  };
}

function savedBookmarks() {
  const values = readStorage(STORAGE.bookmarks, []);
  if (!Array.isArray(values)) return [];
  return values
    .filter(
      (item) =>
        item &&
        validURL(item.url) &&
        validParagraph(item.paragraph) &&
        typeof item.title === "string",
    )
    .slice(0, 200)
    .map((item) => ({
      id: `${item.url}#${item.paragraph}`,
      url: item.url,
      paragraph: item.paragraph,
      title: item.title.slice(0, 150),
      excerpt: String(item.excerpt || "").slice(0, 220),
      createdAt: Number.isFinite(item.createdAt) ? item.createdAt : Date.now(),
    }));
}

const bookmarkSVG =
  '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4Z"/></svg>';
const trashSVG =
  '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/></svg>';

export function initBook() {
  const controller = new AbortController();
  const signal = controller.signal;
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  let settings = normalSettings(readStorage(STORAGE.settings, defaults));
  let bookmarks = savedBookmarks();
  let disposed = false;
  let toastTimer, saveTimer, frame;
  let readyToSave = false;
  const reader = $("[data-reader]");
  const paragraphs = reader
    ? [...reader.querySelectorAll("[data-paragraph]")]
    : [];
  const previousProgress = readStorage(STORAGE.progress, null);
  document.documentElement.classList.add("js-enabled");

  function notify(message) {
    const toast = $("[data-toast]");
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 3200);
  }

  function persist(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      notify(
        "Браузер не разрешает сохранять данные. Настройки действуют до закрытия страницы.",
      );
      return false;
    }
  }

  function applySettings(save = false) {
    const root = document.documentElement;
    root.dataset.theme = settings.theme;
    root.style.setProperty("--reading-size", `${settings.size}px`);
    root.style.setProperty("--reading-width", widths[settings.width]);
    root.style.setProperty(
      "--reading-font",
      settings.font === "sans"
        ? "Manrope, Arial, sans-serif"
        : 'Georgia, "Times New Roman", serif',
    );
    $$("[data-theme-choice]").forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.themeChoice === settings.theme),
      ),
    );
    $$("[data-width]").forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.width === settings.width),
      ),
    );
    $$("[data-font-family]").forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.fontFamily === settings.font),
      ),
    );
    const slider = $("#font-size");
    if (slider) slider.value = settings.size;
    $$("[data-font-value]").forEach((label) => {
      label.textContent = `${settings.size} px`;
    });
    $$("[data-font-step]").forEach((button) => {
      button.disabled =
        Number(button.dataset.fontStep) < 0
          ? settings.size <= 17
          : settings.size >= 29;
    });
    $('meta[name="theme-color"]')?.setAttribute(
      "content",
      settings.theme === "dark"
        ? "#1b251f"
        : settings.theme === "light"
          ? "#fffefa"
          : "#f6f5ef",
    );
    if (save) persist(STORAGE.settings, settings);
  }

  function openDialog(id) {
    const dialog = document.getElementById(id);
    if (!dialog) return;
    $$("dialog[open]").forEach((item) => item.close());
    dialog.showModal();
    document.body.classList.add("dialog-open");
  }

  function closeDialog(button) {
    (button?.closest("dialog") || $("dialog[open]"))?.close();
  }

  function currentParagraph() {
    const toolbar = $(".reader-toolbar");
    const offset = (toolbar?.getBoundingClientRect().bottom || 126) + 24;
    let current = paragraphs[0];
    for (const paragraph of paragraphs) {
      if (paragraph.getBoundingClientRect().top <= offset) current = paragraph;
      else break;
    }
    return current;
  }

  function refreshBookmarkButton() {
    if (!reader) return;
    const id = `${reader.dataset.readerUrl}#${currentParagraph()?.id || "p-1"}`;
    const exists = bookmarks.some((bookmark) => bookmark.id === id);
    $$('[data-action="bookmark"]').forEach((button) => {
      const label = exists
        ? "Удалить закладку в этом месте"
        : "Сохранить место чтения";
      button.setAttribute("aria-pressed", String(exists));
      button.setAttribute("aria-label", label);
      button.title = label;
    });
  }

  function renderBookmarks() {
    $$("[data-bookmark-count]").forEach((counter) => {
      counter.hidden = bookmarks.length === 0;
      counter.textContent = String(bookmarks.length);
    });
    $$("[data-saved-count]").forEach((counter) => {
      counter.textContent = String(bookmarks.length);
    });
    $$('[data-action="clear-bookmarks"]').forEach((button) => {
      button.hidden = !bookmarks.length;
    });
    const empty = $("[data-bookmarks-empty]");
    if (empty) empty.hidden = bookmarks.length > 0;
    const list = $("[data-bookmarks-list]");
    if (list) {
      list.replaceChildren();
      [...bookmarks]
        .sort((a, b) => b.createdAt - a.createdAt)
        .forEach((bookmark) => {
          const entry = document.createElement("article");
          entry.className = "bookmark-entry";
          const date = new Date(bookmark.createdAt);
          const dateText = Number.isFinite(date.getTime())
            ? new Intl.DateTimeFormat("ru-RU", {
                day: "numeric",
                month: "short",
              }).format(date)
            : "";
          entry.innerHTML = `${bookmarkSVG}<a href="${escapeHTML(bookmark.id)}"><small>СЕРДЦЕ ТЬМЫ · ${bookmark.url.startsWith("original") ? "ОРИГИНАЛ" : "ЭПИЗОД " + bookmark.url.match(/\d+/)[0]}</small><h3>${escapeHTML(bookmark.title)}</h3><p>${escapeHTML(bookmark.excerpt)}</p></a><time>${escapeHTML(dateText)}</time><button class="icon-button" data-delete-bookmark="${escapeHTML(bookmark.id)}" aria-label="Удалить закладку: ${escapeHTML(bookmark.title)}" title="Удалить закладку">${trashSVG}</button>`;
          list.append(entry);
        });
    }
    refreshBookmarkButton();
  }

  function toggleBookmark() {
    if (!reader) return;
    const paragraph = currentParagraph();
    if (!paragraph) return;
    const id = `${reader.dataset.readerUrl}#${paragraph.id}`;
    if (bookmarks.some((bookmark) => bookmark.id === id)) {
      bookmarks = bookmarks.filter((bookmark) => bookmark.id !== id);
      if (persist(STORAGE.bookmarks, bookmarks)) notify("Закладка удалена");
    } else {
      bookmarks.push({
        id,
        url: reader.dataset.readerUrl,
        title: reader.dataset.readerTitle,
        paragraph: paragraph.id,
        excerpt: paragraph.textContent.trim().slice(0, 170) + "…",
        createdAt: Date.now(),
      });
      if (persist(STORAGE.bookmarks, bookmarks))
        notify("Место сохранено в закладках");
    }
    renderBookmarks();
  }

  function updateResume() {
    const progress = readStorage(STORAGE.progress, null);
    if (
      !progress ||
      !validURL(progress.url) ||
      !validParagraph(progress.paragraph)
    )
      return;
    $$("[data-resume-link]").forEach((link) => {
      link.href = `${progress.url}#${progress.paragraph}`;
    });
    $$("[data-resume-label]").forEach((label) => {
      label.textContent = "Продолжить чтение";
    });
  }

  function updateProgress(save = true) {
    if (!reader || disposed) return;
    const rect = reader.querySelector(".reading-text").getBoundingClientRect();
    const toolbarBottom =
      $(".reader-toolbar")?.getBoundingClientRect().bottom || 126;
    const start = rect.top + window.scrollY - toolbarBottom - 24;
    const end = rect.bottom + window.scrollY - window.innerHeight + 80;
    const local = clamp(
      (window.scrollY - start) / Math.max(1, end - start),
      0,
      1,
    );
    const overall =
      ((Number(reader.dataset.readerIndex) + local) /
        Number(reader.dataset.readerTotal)) *
      100;
    $$("[data-reading-progress],[data-overall-progress]").forEach((bar) => {
      bar.style.width = `${overall}%`;
    });
    $$("[data-progress-label]").forEach((label) => {
      label.textContent = `${Math.round(overall)}%`;
    });
    refreshBookmarkButton();
    if (!save || !readyToSave) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (disposed) return;
      const paragraph = currentParagraph();
      if (paragraph)
        persist(STORAGE.progress, {
          url: reader.dataset.readerUrl,
          title: reader.dataset.readerTitle,
          paragraph: paragraph.id,
          percent: Math.round(overall),
          updatedAt: Date.now(),
        });
    }, 180);
  }

  function scrollHandler() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = undefined;
      updateProgress();
    });
  }

  function focusMode() {
    const anchor = currentParagraph();
    const toolbar = $(".reader-toolbar");
    const oldToolbarBottom = toolbar.getBoundingClientRect().bottom;
    const preservePosition =
      anchor &&
      reader.querySelector(".reading-text").getBoundingClientRect().top <
        oldToolbarBottom;
    const relativeTop = anchor
      ? anchor.getBoundingClientRect().top - oldToolbarBottom
      : 0;
    document.body.classList.toggle("focus-mode");
    if (preservePosition) {
      window.scrollBy({
        top:
          anchor.getBoundingClientRect().top -
          toolbar.getBoundingClientRect().bottom -
          relativeTop,
        behavior: "instant",
      });
    }
    $$('[data-action="focus"]').forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(document.body.classList.contains("focus-mode")),
      ),
    );
    updateProgress();
  }

  function clickHandler(event) {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest("button");
    if (!button || button.disabled) return;
    if (button.dataset.accordion) {
      const expanded = button.getAttribute("aria-expanded") !== "true";
      button.setAttribute("aria-expanded", String(expanded));
      button.closest(".part-section").classList.toggle("is-open", expanded);
      document.getElementById(button.dataset.accordion).inert = !expanded;
    }
    if (button.dataset.themeChoice) {
      settings.theme = button.dataset.themeChoice;
      applySettings(true);
    }
    if (button.dataset.width) {
      settings.width = button.dataset.width;
      applySettings(true);
      updateProgress();
    }
    if (button.dataset.fontFamily) {
      settings.font = button.dataset.fontFamily;
      applySettings(true);
      updateProgress();
    }
    if (button.dataset.fontStep) {
      settings.size = clamp(
        settings.size + Number(button.dataset.fontStep),
        17,
        29,
      );
      applySettings(true);
      updateProgress();
    }
    if (button.dataset.deleteBookmark) {
      bookmarks = bookmarks.filter(
        (bookmark) => bookmark.id !== button.dataset.deleteBookmark,
      );
      persist(STORAGE.bookmarks, bookmarks);
      renderBookmarks();
      notify("Закладка удалена");
    }
    switch (button.dataset.action) {
      case "settings":
        openDialog("settings-dialog");
        break;
      case "menu":
        openDialog("menu-dialog");
        break;
      case "toc":
        openDialog("toc-dialog");
        break;
      case "close-dialog":
        closeDialog(button);
        break;
      case "bookmark":
        toggleBookmark();
        break;
      case "focus":
        focusMode();
        break;
      case "clear-bookmarks":
        if (bookmarks.length) openDialog("clear-dialog");
        break;
      case "confirm-clear":
        bookmarks = [];
        persist(STORAGE.bookmarks, bookmarks);
        renderBookmarks();
        closeDialog(button);
        notify("Все закладки удалены");
        break;
    }
  }

  document.addEventListener("click", clickHandler, { signal });
  window.addEventListener("scroll", scrollHandler, { passive: true, signal });
  window.addEventListener("resize", scrollHandler, { passive: true, signal });
  document.addEventListener(
    "keydown",
    (event) => {
      if (
        event.key === "Escape" &&
        !$("dialog[open]") &&
        document.body.classList.contains("focus-mode")
      )
        focusMode();
    },
    { signal },
  );
  $("#font-size")?.addEventListener(
    "input",
    (event) => {
      settings.size = clamp(Number(event.target.value), 17, 29);
      applySettings(true);
      updateProgress();
    },
    { signal },
  );
  $("#character-search")?.addEventListener(
    "input",
    (event) => {
      const query = event.target.value
        .toLocaleLowerCase("ru")
        .replaceAll("ё", "е")
        .trim();
      let matches = 0;
      $$("[data-search-text]").forEach((entry) => {
        entry.hidden = !entry.dataset.searchText
          .replaceAll("ё", "е")
          .includes(query);
        if (!entry.hidden) matches += 1;
      });
      const empty = $("[data-search-empty]");
      if (empty) empty.hidden = matches > 0;
    },
    { signal },
  );
  $$("dialog").forEach((dialog) => {
    dialog.addEventListener(
      "close",
      () => {
        if (!$("dialog[open]")) document.body.classList.remove("dialog-open");
      },
      { signal },
    );
    dialog.addEventListener(
      "click",
      (event) => {
        if (event.target !== dialog) return;
        const bounds = dialog.getBoundingClientRect();
        if (
          event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom
        )
          dialog.close();
      },
      { signal },
    );
  });
  window.addEventListener(
    "storage",
    (event) => {
      if (event.key === STORAGE.settings) {
        settings = normalSettings(readStorage(STORAGE.settings, defaults));
        applySettings();
      }
      if (event.key === STORAGE.bookmarks) {
        bookmarks = savedBookmarks();
        renderBookmarks();
      }
      if (event.key === STORAGE.progress) updateResume();
    },
    { signal },
  );

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.06 },
  );
  $$(".reveal").forEach((element) => observer.observe(element));
  applySettings();
  renderBookmarks();
  updateResume();

  if (reader) {
    document.fonts.ready.then(() => {
      if (disposed) return;
      // Restore after fonts settle so the saved paragraph does not drift.
      const hash = location.hash.slice(1);
      const restoreId = validParagraph(hash)
        ? hash
        : previousProgress?.url === reader.dataset.readerUrl &&
            validParagraph(previousProgress.paragraph)
          ? previousProgress.paragraph
          : null;
      if (restoreId)
        document
          .getElementById(restoreId)
          ?.scrollIntoView({ block: "start", behavior: "instant" });
      readyToSave = true;
      updateProgress();
    });
  }

  return () => {
    disposed = true;
    controller.abort();
    observer.disconnect();
    clearTimeout(toastTimer);
    clearTimeout(saveTimer);
    if (frame) cancelAnimationFrame(frame);
    document.body.classList.remove("dialog-open", "focus-mode");
  };
}
