(() => {
  const chapters = [
    { slug: "glava-01", file: "glava-01.html", number: "01", title: "Портрет за закрытой дверью" },
    { slug: "glava-02", file: "glava-02.html", number: "02", title: "Отъезд" },
    { slug: "glava-03", file: "glava-03.html", number: "03", title: "Человек без объяснений" },
    { slug: "glava-04", file: "glava-04.html", number: "04", title: "Дирк Стрёв" },
    { slug: "glava-05", file: "glava-05.html", number: "05", title: "В доме на Монпарнасе" },
    { slug: "glava-06", file: "glava-06.html", number: "06", title: "Цена свободы" },
    { slug: "glava-07", file: "glava-07.html", number: "07", title: "Снова в пути" },
    { slug: "glava-08", file: "glava-08.html", number: "08", title: "Остров и Ата" },
    { slug: "glava-09", file: "glava-09.html", number: "09", title: "Дом на склоне" },
    { slug: "glava-10", file: "glava-10.html", number: "10", title: "После смерти" },
  ];
  const extras = [
    { slug: "posleslovie", file: "posleslovie.html", title: "Послесловие" },
    { slug: "personazhi", file: "personazhi.html", title: "Герои и места" },
    { slug: "o-knige", file: "o-knige.html", title: "О романе" },
  ];
  const knownPages = [...chapters, ...extras];
  const storageKey = "luna-i-grosh-reader-v1";
  const themeNames = { paper: "Бумажная тема", sepia: "Теплая тема", night: "Ночная тема" };

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
      return {
        theme: ["paper", "sepia", "night"].includes(saved.theme) ? saved.theme : "paper",
        scale: Number.isFinite(Number(saved.scale)) ? Math.min(1.35, Math.max(0.88, Number(saved.scale))) : 1,
        lastPage: typeof saved.lastPage === "string" ? saved.lastPage : "",
        bookmarks: Array.isArray(saved.bookmarks) ? saved.bookmarks.filter((item) => typeof item === "string") : [],
        visited: Array.isArray(saved.visited) ? saved.visited.filter((item) => typeof item === "string") : [],
      };
    } catch {
      return { theme: "paper", scale: 1, lastPage: "", bookmarks: [], visited: [] };
    }
  }

  const state = loadState();

  function saveState() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // The reader remains usable when browser storage is unavailable.
    }
  }

  function getPage(slug) {
    return knownPages.find((page) => page.slug === slug);
  }

  function applyTheme() {
    document.documentElement.dataset.theme = state.theme;
    document.querySelectorAll('[data-action="theme"]').forEach((button) => {
      button.setAttribute("aria-label", `Сменить оформление. Сейчас: ${themeNames[state.theme]}`);
      button.setAttribute("title", `Сменить оформление. Сейчас: ${themeNames[state.theme]}`);
    });
  }

  function applyScale() {
    document.documentElement.style.setProperty("--reader-scale", state.scale.toFixed(2));
  }

  function renderChapterNavigation() {
    document.querySelectorAll("[data-toc]").forEach((nav) => {
      const current = document.body.dataset.page;
      nav.innerHTML = `<ol>${chapters.map((chapter) => {
        const active = chapter.slug === current;
        return `<li><a href="./${chapter.file}" class="${active ? "is-active" : ""}"${active ? ' aria-current="page"' : ""}><span class="nav-number">${chapter.number}</span><span>${chapter.title}</span></a></li>`;
      }).join("")}</ol>`;
    });
  }

  function renderContinueLink() {
    const lastPage = getPage(state.lastPage);
    if (!lastPage) return;

    document.querySelectorAll("[data-continue-reading]").forEach((continueLink) => {
      continueLink.href = `./${lastPage.file}`;
      const label = continueLink.querySelector("[data-continue-label]");
      if (label) label.textContent = "Продолжить чтение";
    });
    const note = document.querySelector("[data-continue-note]");
    if (note) note.textContent = `Вы остановились: ${lastPage.title}`;
  }

  function renderBookmarks() {
    const section = document.querySelector("[data-saved-reading]");
    if (!section) return;

    const list = document.querySelector("[data-bookmark-list]");
    const savedPages = state.bookmarks.map(getPage).filter(Boolean);
    if (savedPages.length === 0) return;

    section.classList.add("is-visible");
    list.innerHTML = savedPages.map((page) => `<li><a href="./${page.file}">${page.title}</a></li>`).join("");
  }

  function updateBookmarkButtons() {
    const current = document.body.dataset.page;
    const saved = state.bookmarks.includes(current);
    document.querySelectorAll('[data-action="bookmark"]').forEach((button) => {
      button.setAttribute("aria-pressed", String(saved));
      const label = button.querySelector("[data-bookmark-label]");
      if (label) label.textContent = saved ? "В закладках" : "Добавить закладку";
    });
  }

  function updateScrollProgress() {
    const bar = document.querySelector("[data-scroll-progress]");
    if (!bar) return;

    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)) : 0;
    bar.style.width = `${progress}%`;
  }

  function bindControls() {
    document.querySelectorAll('[data-action="theme"]').forEach((button) => {
      button.addEventListener("click", () => {
        const themes = ["paper", "sepia", "night"];
        state.theme = themes[(themes.indexOf(state.theme) + 1) % themes.length];
        applyTheme();
        saveState();
      });
    });

    document.querySelectorAll('[data-action="font-down"]').forEach((button) => {
      button.addEventListener("click", () => {
        state.scale = Math.max(0.88, Math.round((state.scale - 0.08) * 100) / 100);
        applyScale();
        saveState();
      });
    });

    document.querySelectorAll('[data-action="font-up"]').forEach((button) => {
      button.addEventListener("click", () => {
        state.scale = Math.min(1.35, Math.round((state.scale + 0.08) * 100) / 100);
        applyScale();
        saveState();
      });
    });

    document.querySelectorAll('[data-action="bookmark"]').forEach((button) => {
      button.addEventListener("click", () => {
        const current = document.body.dataset.page;
        if (state.bookmarks.includes(current)) {
          state.bookmarks = state.bookmarks.filter((item) => item !== current);
        } else {
          state.bookmarks = [...state.bookmarks, current];
        }
        saveState();
        updateBookmarkButtons();
        renderBookmarks();
      });
    });

    const sidebar = document.querySelector(".chapter-sidebar");
    const toggle = document.querySelector('[data-action="toc-toggle"]');
    const scrim = document.querySelector('[data-action="toc-close"]');
    const closeToc = () => {
      if (!sidebar || !toggle) return;
      sidebar.classList.remove("is-open");
      document.body.classList.remove("toc-open");
      toggle.setAttribute("aria-expanded", "false");
    };

    if (sidebar && toggle) {
      toggle.addEventListener("click", () => {
        const isOpen = sidebar.classList.toggle("is-open");
        document.body.classList.toggle("toc-open", isOpen);
        toggle.setAttribute("aria-expanded", String(isOpen));
      });
      sidebar.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeToc));
      if (scrim) scrim.addEventListener("click", closeToc);
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeToc();
      });
    }
  }

  const currentPage = document.body.dataset.page;
  if (getPage(currentPage)) {
    state.lastPage = currentPage;
    state.visited = [...new Set([...state.visited, currentPage])];
    saveState();
  }

  applyTheme();
  applyScale();
  renderChapterNavigation();
  renderContinueLink();
  renderBookmarks();
  updateBookmarkButtons();
  bindControls();
  updateScrollProgress();

  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      updateScrollProgress();
      ticking = false;
    });
  }, { passive: true });
  window.addEventListener("resize", updateScrollProgress);
})();