(function () {
  "use strict";

  var KEYS = {
    theme: "theatre_reader_theme",
    fontSize: "theatre_reader_fontsize",
    bookmark: "theatre_reader_bookmark",
    read: "theatre_reader_read"
  };

  var CHAPTERS = [
    { group: "Акт I. Примадонна и бухгалтер", file: "glava-01.html", num: "01", title: "Кабинет в «Сиддонс-театре»" },
    { group: "Акт I. Примадонна и бухгалтер", file: "glava-02.html", num: "02", title: "Мидлпул и Джимми Лэнгтон" },
    { group: "Акт I. Примадонна и бухгалтер", file: "glava-03.html", num: "03", title: "Долли де Фриз и рождение «Сиддонса»" },
    { group: "Акт I. Примадонна и бухгалтер", file: "glava-04.html", num: "04", title: "Чай в гримёрной и квартира Тома" },
    { group: "Акт II. Поклонение, тщеславие и ревность", file: "glava-05.html", num: "05", title: "Молодость взаймы: подарки и свет" },
    { group: "Акт II. Поклонение, тщеславие и ревность", file: "glava-06.html", num: "06", title: "Лето в Тэплоу: усадьба и Роджер" },
    { group: "Акт II. Поклонение, тщеславие и ревность", file: "glava-07.html", num: "07", title: "Оскорбительное письмо и примирение" },
    { group: "Акт II. Поклонение, тщеславие и ревность", file: "glava-08.html", num: "08", title: "Джоан Денвер и Эвис Крайтон" },
    { group: "Акт III. Испытание сценой и триумф в «Беркли»", file: "glava-09.html", num: "09", title: "Сен-Мало и «старая» правда матери" },
    { group: "Акт III. Испытание сценой и триумф в «Беркли»", file: "glava-10.html", num: "10", title: "Опыт с Чарльзом и ночной Лондон" },
    { group: "Акт III. Испытание сценой и триумф в «Беркли»", file: "glava-11.html", num: "11", title: "«В наше время» и правда Роджера" },
    { group: "Акт III. Испытание сценой и триумф в «Беркли»", file: "glava-12.html", num: "12", title: "Премьера, разгром соперницы и ужин в «Беркли»" },
    { group: "Послесловие и справочник", file: "epilog.html", num: "★", title: "Послесловие. Маска, реальность и судьба романа" },
    { group: "Послесловие и справочник", file: "personazhi.html", num: "§", title: "Действующие лица и места" },
    { group: "Послесловие и справочник", file: "o-romane.html", num: "¶", title: "О романе: замысел и воплощения" }
  ];

  var READABLE_FILES = CHAPTERS.slice(0, 13).map(function (c) {
    return c.file;
  });

  function currentFile() {
    var path = window.location.pathname || "";
    var name = path.split("/").pop();
    if (!name || name === "") return "index.html";
    return name;
  }

  function safeGet(key, fallback) {
    try {
      var val = localStorage.getItem(key);
      return val !== null ? val : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function safeSet(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch (e) {}
  }

  function safeRemove(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) {}
  }

  function getReadList() {
    try {
      var raw = safeGet(KEYS.read, "[]");
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function markAsRead(file) {
    if (READABLE_FILES.indexOf(file) === -1) return;
    var list = getReadList();
    if (list.indexOf(file) === -1) {
      list.push(file);
      safeSet(KEYS.read, JSON.stringify(list));
      updateIndexStatuses();
      syncDrawerMarks();
    }
  }

  function getBookmark() {
    try {
      var raw = safeGet(KEYS.bookmark, "");
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function showToast(msg) {
    var toast = document.getElementById("reader-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "reader-toast";
      toast.className = "reader-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  /* Theme Handling */
  function applyTheme(theme) {
    var valid = ["paper", "sepia", "night"];
    if (valid.indexOf(theme) === -1) theme = "paper";
    document.documentElement.setAttribute("data-theme", theme);
    safeSet(KEYS.theme, theme);

    var btns = document.querySelectorAll("[data-theme-btn]");
    for (var i = 0; i < btns.length; i++) {
      var isMatch = btns[i].getAttribute("data-theme-btn") === theme;
      btns[i].setAttribute("aria-pressed", isMatch ? "true" : "false");
    }
  }

  /* Font Size Handling */
  var FONT_MIN = 15;
  var FONT_MAX = 24;
  var FONT_DEFAULT = 19;

  function getFontSize() {
    var n = parseInt(safeGet(KEYS.fontSize, String(FONT_DEFAULT)), 10);
    if (isNaN(n) || n < FONT_MIN || n > FONT_MAX) return FONT_DEFAULT;
    return n;
  }

  function applyFontSize(size) {
    size = Math.max(FONT_MIN, Math.min(FONT_MAX, size));
    document.documentElement.style.setProperty("--reader-font-size", size + "px");
    safeSet(KEYS.fontSize, String(size));
    var label = document.querySelector("[data-font-label]");
    if (label) label.textContent = size + "px";
  }

  /* Scroll Progress */
  function getScrollRatio() {
    var doc = document.documentElement;
    var scrollable = doc.scrollHeight - window.innerHeight;
    if (scrollable <= 0) return 0;
    return Math.max(0, Math.min(1, window.scrollY / scrollable));
  }

  function updateScrollProgress() {
    var fill = document.getElementById("reading-progress-fill");
    var ratio = getScrollRatio();
    if (fill) {
      fill.style.width = Math.round(ratio * 100) + "%";
    }
    var file = currentFile();
    if (ratio >= 0.72 && READABLE_FILES.indexOf(file) !== -1) {
      markAsRead(file);
    }
  }

  /* Bookmark Logic */
  function updateBookmarkButton() {
    var btn = document.querySelector("[data-bookmark-btn]");
    if (!btn) return;
    var bm = getBookmark();
    var file = currentFile();
    var active = bm && bm.file === file;
    btn.classList.toggle("is-bookmarked", !!active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
    var textEl = btn.querySelector("[data-bookmark-text]");
    if (textEl) {
      textEl.textContent = active ? "Закладка (" + Math.round((bm.ratio || 0) * 100) + "%)" : "Закладка";
    }
  }

  function handleBookmarkClick() {
    var file = currentFile();
    var bm = getBookmark();
    var ratio = getScrollRatio();

    if (bm && bm.file === file && Math.abs((bm.ratio || 0) - ratio) < 0.06) {
      safeRemove(KEYS.bookmark);
      updateBookmarkButton();
      updateIndexStatuses();
      showToast("Закладка снята");
      return;
    }

    var pageTitleEl = document.querySelector("[data-chapter-title]");
    var pageLabelEl = document.querySelector("[data-chapter-label]");
    var title = pageTitleEl ? pageTitleEl.textContent.trim() : document.title.split(" — ")[0];
    var label = pageLabelEl ? pageLabelEl.textContent.trim() : "";

    safeSet(
      KEYS.bookmark,
      JSON.stringify({
        file: file,
        title: title,
        label: label,
        ratio: Math.round(ratio * 100) / 100,
        savedAt: Date.now()
      })
    );
    updateBookmarkButton();
    updateIndexStatuses();
    showToast("Закладка сохранена (" + Math.round(ratio * 100) + "%)");
  }

  function restoreBookmarkPositionIfRequested() {
    if (window.location.hash !== "#resume") return;
    var bm = getBookmark();
    if (!bm || bm.file !== currentFile()) return;
    setTimeout(function () {
      var doc = document.documentElement;
      var scrollable = doc.scrollHeight - window.innerHeight;
      var targetY = Math.round((bm.ratio || 0) * scrollable);
      window.scrollTo({ top: targetY, behavior: "smooth" });
      showToast("Возврат к закладке (" + Math.round((bm.ratio || 0) * 100) + "%)");
      if (history.replaceState) {
        history.replaceState(null, "", window.location.pathname);
      }
    }, 80);
  }

  /* Index Page Progress & Bookmark Banner */
  function updateIndexStatuses() {
    var readList = getReadList();
    var bm = getBookmark();

    var readCountEl = document.querySelector("[data-read-count]");
    var readTotalEl = document.querySelector("[data-read-total]");
    var readBarEl = document.querySelector("[data-read-bar]");
    if (readCountEl && readTotalEl) {
      readCountEl.textContent = String(readList.length);
      readTotalEl.textContent = String(READABLE_FILES.length);
      if (readBarEl) {
        var pct = Math.round((readList.length / READABLE_FILES.length) * 100);
        readBarEl.style.width = pct + "%";
      }
    }

    var resumeBtn = document.querySelector("[data-resume-btn]");
    if (resumeBtn) {
      if (bm && bm.file) {
        resumeBtn.href = bm.file + "#resume";
        var bmPct = Math.round((bm.ratio || 0) * 100);
        resumeBtn.textContent = "Продолжить: " + (bm.title || bm.file) + (bmPct > 0 ? " (" + bmPct + "%)" : "");
        resumeBtn.hidden = false;
      } else {
        resumeBtn.hidden = true;
      }
    }

    var tocLinks = document.querySelectorAll(".toc__link[href]");
    for (var i = 0; i < tocLinks.length; i++) {
      var link = tocLinks[i];
      var href = link.getAttribute("href");
      var aside = link.querySelector(".toc__aside");
      if (!aside) continue;

      var oldBadges = aside.querySelectorAll(".status-pill");
      for (var j = 0; j < oldBadges.length; j++) {
        oldBadges[j].remove();
      }

      if (bm && bm.file === href) {
        var bPill = document.createElement("span");
        bPill.className = "status-pill status-pill--bookmark";
        bPill.textContent = "Закладка · " + Math.round((bm.ratio || 0) * 100) + "%";
        aside.appendChild(bPill);
      }

      if (readList.indexOf(href) !== -1) {
        var rPill = document.createElement("span");
        rPill.className = "status-pill status-pill--read";
        rPill.textContent = "✓ Прочитано";
        aside.appendChild(rPill);
      }
    }
  }

  /* Quick TOC Drawer */
  function buildDrawer() {
    var openBtns = document.querySelectorAll("[data-drawer-open]");
    if (!openBtns.length) return;

    var backdrop = document.createElement("div");
    backdrop.className = "drawer-backdrop";
    backdrop.setAttribute("aria-hidden", "true");

    var drawer = document.createElement("aside");
    drawer.className = "drawer";
    drawer.setAttribute("aria-label", "Оглавление книги");
    drawer.setAttribute("aria-hidden", "true");

    var header = document.createElement("div");
    header.className = "drawer__header";
    header.innerHTML =
      '<h2 class="drawer__title">Оглавление</h2>' +
      '<button type="button" class="drawer__close" data-drawer-close aria-label="Закрыть оглавление">Закрыть ✕</button>';

    var content = document.createElement("div");
    content.className = "drawer__content";
    content.id = "drawer-toc-content";

    drawer.appendChild(header);
    drawer.appendChild(content);
    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    function renderDrawerLinks() {
      var readList = getReadList();
      var bm = getBookmark();
      var cur = currentFile();
      var html = "";
      var lastGroup = "";

      html += '<ul class="drawer__list" style="margin-bottom:0.75rem">';
      html +=
        '<li><a class="drawer__item" href="index.html"' +
        (cur === "index.html" ? ' aria-current="page"' : "") +
        "><span>Титул и полное оглавление</span></a></li>";
      html += "</ul>";

      for (var i = 0; i < CHAPTERS.length; i++) {
        var ch = CHAPTERS[i];
        if (ch.group !== lastGroup) {
          if (lastGroup !== "") html += "</ul>";
          html += '<div class="drawer__group-label">' + ch.group + "</div>";
          html += '<ul class="drawer__list">';
          lastGroup = ch.group;
        }
        var isCur = cur === ch.file;
        var mark = "";
        if (bm && bm.file === ch.file) mark = "🔖";
        else if (readList.indexOf(ch.file) !== -1) mark = "✓";

        html +=
          '<li><a class="drawer__item" href="' +
          ch.file +
          '"' +
          (isCur ? ' aria-current="page"' : "") +
          ">" +
          "<span>" +
          ch.num +
          ". " +
          ch.title +
          "</span>" +
          (mark ? '<span class="drawer__mark">' + mark + "</span>" : "") +
          "</a></li>";
      }
      if (lastGroup !== "") html += "</ul>";
      content.innerHTML = html;
    }

    function openDrawer() {
      renderDrawerLinks();
      backdrop.classList.add("is-open");
      drawer.classList.add("is-open");
      drawer.setAttribute("aria-hidden", "false");
    }

    function closeDrawer() {
      backdrop.classList.remove("is-open");
      drawer.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
    }

    for (var i = 0; i < openBtns.length; i++) {
      openBtns[i].addEventListener("click", openDrawer);
    }
    backdrop.addEventListener("click", closeDrawer);
    drawer.querySelector("[data-drawer-close]").addEventListener("click", closeDrawer);

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        closeDrawer();
      }
    });
  }

  function syncDrawerMarks() {
    // Re-rendered on open
  }

  /* Commentary Accordions */
  function initCommentaries() {
    var toggles = document.querySelectorAll("[data-note-toggle]");
    for (var i = 0; i < toggles.length; i++) {
      toggles[i].addEventListener("click", function () {
        var expanded = this.getAttribute("aria-expanded") === "true";
        var targetId = this.getAttribute("aria-controls");
        var body = targetId ? document.getElementById(targetId) : this.nextElementSibling;
        this.setAttribute("aria-expanded", expanded ? "false" : "true");
        var icon = this.querySelector("[data-note-icon]");
        if (icon) icon.textContent = expanded ? "Показать" : "Скрыть";
        if (body) body.hidden = expanded;
      });
    }
  }

  /* Glossary Filter & Search */
  function initGlossary() {
    var filterBtns = document.querySelectorAll("[data-glossary-filter]");
    var searchInput = document.querySelector("[data-glossary-search]");
    if (!filterBtns.length && !searchInput) return;

    var activeCategory = "all";

    function updateGlossary() {
      var query = searchInput ? searchInput.value.trim().toLowerCase() : "";
      var groups = document.querySelectorAll("[data-glossary-group]");

      for (var i = 0; i < groups.length; i++) {
        var group = groups[i];
        var cat = group.getAttribute("data-glossary-group");
        var catMatches = activeCategory === "all" || cat === activeCategory;
        var cards = group.querySelectorAll(".glossary-card");
        var visibleInGroup = 0;

        for (var j = 0; j < cards.length; j++) {
          var card = cards[j];
          var text = card.textContent.toLowerCase();
          var textMatches = !query || text.indexOf(query) !== -1;
          var show = catMatches && textMatches;
          card.hidden = !show;
          if (show) visibleInGroup++;
        }

        group.hidden = visibleInGroup === 0;
      }
    }

    for (var i = 0; i < filterBtns.length; i++) {
      filterBtns[i].addEventListener("click", function () {
        activeCategory = this.getAttribute("data-glossary-filter") || "all";
        for (var k = 0; k < filterBtns.length; k++) {
          filterBtns[k].setAttribute("aria-pressed", filterBtns[k] === this ? "true" : "false");
        }
        updateGlossary();
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", updateGlossary);
    }
  }

  /* Keyboard Navigation Across Chapters */
  function initKeyboardNav() {
    document.addEventListener("keydown", function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      var tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.key === "ArrowLeft") {
        var prev = document.querySelector("[data-prev-chapter]");
        if (prev && prev.getAttribute("href")) {
          window.location.href = prev.getAttribute("href");
        }
      } else if (e.key === "ArrowRight") {
        var next = document.querySelector("[data-next-chapter]");
        if (next && next.getAttribute("href")) {
          markAsRead(currentFile());
          window.location.href = next.getAttribute("href");
        }
      }
    });
  }

  /* Init */
  document.addEventListener("DOMContentLoaded", function () {
    applyTheme(safeGet(KEYS.theme, "paper"));
    applyFontSize(getFontSize());
    updateBookmarkButton();
    updateIndexStatuses();
    updateScrollProgress();
    buildDrawer();
    initCommentaries();
    initGlossary();
    initKeyboardNav();
    restoreBookmarkPositionIfRequested();

    var themeBtns = document.querySelectorAll("[data-theme-btn]");
    for (var i = 0; i < themeBtns.length; i++) {
      themeBtns[i].addEventListener("click", function () {
        applyTheme(this.getAttribute("data-theme-btn"));
      });
    }

    var fontDown = document.querySelector("[data-font-down]");
    var fontUp = document.querySelector("[data-font-up]");
    if (fontDown) {
      fontDown.addEventListener("click", function () {
        applyFontSize(getFontSize() - 1);
      });
    }
    if (fontUp) {
      fontUp.addEventListener("click", function () {
        applyFontSize(getFontSize() + 1);
      });
    }

    var bookmarkBtn = document.querySelector("[data-bookmark-btn]");
    if (bookmarkBtn) {
      bookmarkBtn.addEventListener("click", handleBookmarkClick);
    }

    var nextLink = document.querySelector("[data-next-chapter]");
    if (nextLink) {
      nextLink.addEventListener("click", function () {
        markAsRead(currentFile());
      });
    }

    var resetBtn = document.querySelector("[data-reset-progress]");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        safeRemove(KEYS.read);
        safeRemove(KEYS.bookmark);
        updateIndexStatuses();
        showToast("Прогресс и закладка сброшены");
      });
    }

    window.addEventListener("scroll", updateScrollProgress, { passive: true });
  });
})();
