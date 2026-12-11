(function () {
  "use strict";

  var STORE_PREFS = "bnw_reader_prefs_v1";
  var STORE_READ = "bnw_reader_read_v1";
  var STORE_BOOKMARKS = "bnw_reader_bookmarks_v1";
  var STORE_LAST = "bnw_reader_last_v1";
  var STORE_SCROLL_TARGET = "bnw_reader_scroll_target_v1";

  var SIZES = [16, 17.5, 19, 21, 23];
  var DEFAULTS = {
    theme: "paper",
    size: 19,
    leading: "1.74",
    measure: "41rem",
    font: "serif"
  };

  var CHAPTERS = [
    { id: "glava-01-inkubatorij", num: "I", short: "Глава 1", title: "Центрально-лондонский инкубаторий", href: "glava-01-inkubatorij.html" },
    { id: "glava-02-pavlov", num: "II", short: "Глава 2", title: "Розы, книги и ночной шёпот", href: "glava-02-pavlov.html" },
    { id: "glava-03-sad-i-golosa", num: "III", short: "Глава 3", title: "Сад, история и три голоса", href: "glava-03-sad-i-golosa.html" },
    { id: "glava-04-lift-i-krysha", num: "IV", short: "Глава 4", title: "Лифт, крыша и двое непохожих", href: "glava-04-lift-i-krysha.html" },
    { id: "glava-05-edinenie", num: "V", short: "Глава 5", title: "Ночь единения и приход большего", href: "glava-05-edinenie.html" },
    { id: "glava-06-nado-li-byt-soboj", num: "VI", short: "Глава 6", title: "Над тёмным морем: право на свободу", href: "glava-06-nado-li-byt-soboj.html" },
    { id: "glava-07-malpais", num: "VII", short: "Глава 7", title: "Мальпаис: барабаны, старость и Линда", href: "glava-07-malpais.html" },
    { id: "glava-08-istoriya-dzhona", num: "VIII", short: "Глава 8", title: "История Дикаря и том Шекспира", href: "glava-08-istoriya-dzhona.html" },
    { id: "glava-09-spyashchaya-lenajna", num: "IX", short: "Глава 9", title: "Спящая Ленайна и ночной звонок", href: "glava-09-spyashchaya-lenajna.html" },
    { id: "glava-10-opala-direktora", num: "X", short: "Глава 10", title: "Опала Директора: слово «мать»", href: "glava-10-opala-direktora.html" },
    { id: "glava-11-chudo-dlya-londona", num: "XI", short: "Глава 11", title: "Чудо для Лондона и чувствилки", href: "glava-11-chudo-dlya-londona.html" },
    { id: "glava-12-bunt-dikarya", num: "XII", short: "Глава 12", title: "Пустой приём и стихи для Гельмгольца", href: "glava-12-bunt-dikarya.html" },
    { id: "glava-13-burya-i-yarost", num: "XIII", short: "Глава 13", title: "Свидание: нежность и ярость", href: "glava-13-burya-i-yarost.html" },
    { id: "glava-14-bolnica-umiraniya", num: "XIV", short: "Глава 14", title: "Больница для умирающих", href: "glava-14-bolnica-umiraniya.html" },
    { id: "glava-15-vybroshennaya-soma", num: "XV", short: "Глава 15", title: "Выброшенная сома и бунт в приёмной", href: "glava-15-vybroshennaya-soma.html" },
    { id: "glava-16-beseda-o-stabilnosti", num: "XVI", short: "Глава 16", title: "Кабинет Мустафы Монда: цена стабильности", href: "glava-16-beseda-o-stabilnosti.html" },
    { id: "glava-17-pravo-na-neschaste", num: "XVII", short: "Глава 17", title: "Право на несчастье", href: "glava-17-pravo-na-neschaste.html" },
    { id: "glava-18-mayak-v-surree", num: "XVIII", short: "Глава 18", title: "Старый маяк в Суррее", href: "glava-18-mayak-v-surree.html" },
    { id: "posleslovie", num: "∗", short: "Послесловие", title: "Судьба романа: от 1932 года до наших дней", href: "posleslovie.html" }
  ];

  var GLOSSARY_HINTS = {
    soma: {
      title: "Сома",
      text: "Легальное успокоительное и эйфорическое средство без похмелья, которым в Мировом Государстве мгновенно снимают тревогу, скуку и горе.",
      href: "personazhi.html#soma"
    },
    bokanovskizaciya: {
      title: "Бокановскизация",
      text: "Лабораторный способ деления одной оплодотворённой яйцеклетки до 96 генетически идентичных близнецов — основа каст нижнего уровня.",
      href: "personazhi.html#bokanovskizaciya"
    },
    gipnopediya: {
      title: "Гипнопедия",
      text: "Внушение во сне: тысячи ночных повторений коротких рифмованных формул закрепляют мораль, вкус к потреблению и любовь к своей касте.",
      href: "personazhi.html#gipnopediya"
    },
    "era-forda": {
      title: "Эра Форда",
      text: "Официальное летоисчисление нового мира, начинающееся с 1908 года — выхода серийного автомобиля «Форд-Т». 632 год соответствует 2540 году.",
      href: "personazhi.html#era-forda"
    },
    chuvstvilki: {
      title: "Чувствилки",
      text: "Кинематограф будущего с запахами и осязательными эффектами, передающимися зрителю через металлические рукоятки кресла.",
      href: "personazhi.html#chuvstvilki"
    },
    "den-edineniya": {
      title: "Вечер единения",
      text: "Двухнедельный коллективный ритуал двенадцати участников с пением, круговой чашей сомы и экстатическим танцем, растворяющим личное «я».",
      href: "personazhi.html#den-edineniya"
    },
    "maltuzianskij-poyas": {
      title: "Мальтузианский пояс",
      text: "Обязательная принадлежность женского гардероба с набором средств контрацепции, подчёркивающая разрыв между близостью и деторождением.",
      href: "personazhi.html#maltuzianskij-poyas"
    },
    kondicionirovanie: {
      title: "Воспитательное привитие",
      text: "Система условных рефлексов и биохимической обработки, заранее определяющая склонности, выносливость и границы воображения каждого человека.",
      href: "personazhi.html#kondicionirovanie"
    },
    alfy: {
      title: "Альфы",
      text: "Высшая каста, не подвергаемая бокановскизации: руководители, учёные, преподаватели и управляющие. Их цвет в одежде — серый.",
      href: "personazhi.html#alfy"
    },
    bety: {
      title: "Беты",
      text: "Вторая каста квалифицированных исполнителей и специалистов, также рождающихся индивидуально. Традиционный цвет — малиновый.",
      href: "personazhi.html#bety"
    },
    delty: {
      title: "Дельты",
      text: "Массовая каста одинаковых близнецов, занятых на фабриках, транспорте и обслуживании. Носят одежду цвета хаки.",
      href: "personazhi.html#delty"
    },
    epsilony: {
      title: "Эпсилоны",
      text: "Низшая каста для самого тяжёлого и однообразного труда; их не учат чтению, а в эмбриональном периоде снижают подачу кислорода. Цвет — чёрный.",
      href: "personazhi.html#epsilony"
    },
    malpais: {
      title: "Мальпаис",
      text: "Огороженная резервация в Нью-Мексико (исп. «дурная земля»), где без сомы и лабораторий сохранились старение, болезни, семья и древние обряды.",
      href: "personazhi.html#malpais"
    },
    mayak: {
      title: "Старый маяк в Суррее",
      text: "Заброшенная железобетонная башня воздушного маяка среди вересковых холмов к югу от Лондона, где Джон пытается жить в одиночестве и аскезе.",
      href: "personazhi.html#mayak"
    },
    ostrova: {
      title: "Острова",
      text: "Отдалённые земли вроде Исландии, Фолклендов или Маркизских островов, куда Главноуправители ссылают недовольных мыслителей, поэтов и одиночек.",
      href: "personazhi.html#ostrova"
    }
  };

  function readJSON(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      /* локальное хранилище может быть отключено */
    }
  }

  function getPrefs() {
    var saved = readJSON(STORE_PREFS, {});
    return {
      theme: saved.theme || DEFAULTS.theme,
      size: typeof saved.size === "number" ? saved.size : DEFAULTS.size,
      leading: saved.leading || DEFAULTS.leading,
      measure: saved.measure || DEFAULTS.measure,
      font: saved.font || DEFAULTS.font
    };
  }

  function applyPrefs(prefs) {
    var root = document.documentElement;
    root.setAttribute("data-theme", prefs.theme);
    root.setAttribute("data-font", prefs.font);
    root.style.setProperty("--read-size", prefs.size + "px");
    root.style.setProperty("--read-leading", prefs.leading);
    root.style.setProperty("--read-measure", prefs.measure);
    syncSettingsUI(prefs);
  }

  function syncSettingsUI(prefs) {
    document.querySelectorAll("[data-set-theme]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-set-theme") === prefs.theme));
    });
    document.querySelectorAll("[data-set-leading]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-set-leading") === prefs.leading));
    });
    document.querySelectorAll("[data-set-measure]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-set-measure") === prefs.measure));
    });
    document.querySelectorAll("[data-set-font]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-set-font") === prefs.font));
    });
    var sizeOut = document.getElementById("font-size-val");
    if (sizeOut) {
      sizeOut.textContent = Math.round((prefs.size / DEFAULTS.size) * 100) + "%";
    }
  }

  function getReadSet() {
    var arr = readJSON(STORE_READ, []);
    return Array.isArray(arr) ? arr : [];
  }

  function isPageRead(id) {
    return getReadSet().indexOf(id) !== -1;
  }

  function setPageRead(id, flag) {
    var arr = getReadSet();
    var idx = arr.indexOf(id);
    if (flag && idx === -1) arr.push(id);
    if (!flag && idx !== -1) arr.splice(idx, 1);
    writeJSON(STORE_READ, arr);
    syncReadUI();
  }

  function getBookmarks() {
    var list = readJSON(STORE_BOOKMARKS, []);
    return Array.isArray(list) ? list : [];
  }

  function findBookmark(id) {
    return getBookmarks().find(function (b) { return b.id === id; });
  }

  function getScrollRatio() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (max <= 20) return 0;
    return Math.max(0, Math.min(1, window.scrollY / max));
  }

  function toggleBookmark() {
    var id = document.body.getAttribute("data-page-id");
    var kind = document.body.getAttribute("data-page-kind");
    if (!id || kind !== "chapter") return;
    var ch = CHAPTERS.find(function (c) { return c.id === id; });
    if (!ch) return;
    var list = getBookmarks();
    var idx = list.findIndex(function (b) { return b.id === id; });
    if (idx !== -1) {
      list.splice(idx, 1);
    } else {
      list.unshift({
        id: ch.id,
        href: ch.href,
        short: ch.short,
        title: ch.title,
        ratio: Number(getScrollRatio().toFixed(3)),
        savedAt: Date.now()
      });
    }
    writeJSON(STORE_BOOKMARKS, list);
    syncBookmarkUI();
    renderDrawerContent();
  }

  function syncBookmarkUI() {
    var id = document.body.getAttribute("data-page-id");
    var btn = document.getElementById("btn-bookmark");
    if (btn) {
      var active = Boolean(id && findBookmark(id));
      btn.classList.toggle("is-bookmarked", active);
      btn.setAttribute("aria-pressed", String(active));
      btn.setAttribute("title", active ? "Убрать закладку (B)" : "Поставить закладку (B)");
    }
    syncIndexFlags();
  }

  function syncReadUI() {
    var id = document.body.getAttribute("data-page-id");
    var btn = document.getElementById("btn-mark-read");
    if (btn && id) {
      var done = isPageRead(id);
      btn.classList.toggle("is-done", done);
      btn.setAttribute("aria-pressed", String(done));
      btn.textContent = done ? "✓ Глава прочитана" : "Отметить как прочитанную";
    }
    syncIndexFlags();
  }

  function syncIndexFlags() {
    var kind = document.body.getAttribute("data-page-kind");
    if (kind !== "index") return;
    var readSet = getReadSet();
    var bookmarks = getBookmarks();
    var bmMap = {};
    bookmarks.forEach(function (b) { bmMap[b.id] = true; });

    document.querySelectorAll("[data-toc-id]").forEach(function (row) {
      var cid = row.getAttribute("data-toc-id");
      var slot = row.querySelector("[data-toc-flags]");
      if (!slot) return;
      var parts = [];
      if (bmMap[cid]) parts.push('<span class="toc-flag toc-flag--bm" title="В закладках">★</span>');
      if (readSet.indexOf(cid) !== -1) parts.push('<span class="toc-flag toc-flag--read" title="Прочитано">✓</span>');
      slot.innerHTML = parts.join("");
    });

    var stats = document.getElementById("toc-progress-stats");
    if (stats) {
      if (readSet.length > 0) {
        stats.textContent = "Прочитано " + readSet.length + " из " + CHAPTERS.length + " · 18 глав и послесловие";
      } else {
        stats.textContent = "18 глав и послесловие · 19 страниц чтения";
      }
    }

    var fill = document.getElementById("progress-fill");
    if (fill) {
      fill.style.width = ((readSet.length / CHAPTERS.length) * 100).toFixed(1) + "%";
    }

    var banner = document.getElementById("resume-banner");
    if (banner) {
      var last = readJSON(STORE_LAST, null);
      if (last && last.href && last.title) {
        banner.hidden = false;
        var labelEl = document.getElementById("resume-label");
        var titleEl = document.getElementById("resume-title");
        var linkEl = document.getElementById("resume-link");
        var bmBtn = document.getElementById("resume-bookmarks-btn");
        if (labelEl) {
          var pct = Math.round((last.ratio || 0) * 100);
          labelEl.textContent = readSet.length
            ? "Продолжить чтение · пройдено " + readSet.length + " из " + CHAPTERS.length + (pct > 5 ? " · " + pct + "% страницы" : "")
            : "Вы остановились здесь" + (pct > 5 ? " · " + pct + "% страницы" : "");
        }
        if (titleEl) titleEl.textContent = (last.short ? last.short + ". " : "") + last.title;
        if (linkEl) {
          linkEl.setAttribute("href", last.href);
          linkEl.setAttribute("data-restore-ratio", String(last.ratio || 0));
        }
        if (bmBtn) {
          bmBtn.hidden = bookmarks.length === 0;
          bmBtn.textContent = "Закладки (" + bookmarks.length + ")";
        }
      } else if (bookmarks.length > 0) {
        banner.hidden = false;
        var first = bookmarks[0];
        var lEl = document.getElementById("resume-label");
        var tEl = document.getElementById("resume-title");
        var aEl = document.getElementById("resume-link");
        var bBtn = document.getElementById("resume-bookmarks-btn");
        if (lEl) lEl.textContent = "Сохранённая закладка";
        if (tEl) tEl.textContent = first.short + ". " + first.title;
        if (aEl) {
          aEl.setAttribute("href", first.href);
          aEl.setAttribute("data-restore-ratio", String(first.ratio || 0));
        }
        if (bBtn) {
          bBtn.hidden = false;
          bBtn.textContent = "Все закладки (" + bookmarks.length + ")";
        }
      } else {
        banner.hidden = true;
      }
    }
  }

  var drawerTab = "toc";
  var drawerQuery = "";

  function openDrawer(tab) {
    if (tab) drawerTab = tab;
    closeSettings();
    closeTooltip();
    var drawer = document.getElementById("toc-drawer");
    var backdrop = document.getElementById("drawer-backdrop");
    var trigger = document.getElementById("btn-drawer");
    if (!drawer || !backdrop) return;
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    backdrop.classList.add("is-open");
    if (trigger) trigger.setAttribute("aria-expanded", "true");
    document.getElementById("site-header")?.classList.remove("is-hidden");
    renderDrawerContent();
  }

  function closeDrawer() {
    var drawer = document.getElementById("toc-drawer");
    var backdrop = document.getElementById("drawer-backdrop");
    var trigger = document.getElementById("btn-drawer");
    if (!drawer || !backdrop) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    backdrop.classList.remove("is-open");
    if (trigger) trigger.setAttribute("aria-expanded", "false");
  }

  function renderDrawerContent() {
    var body = document.getElementById("drawer-body");
    var searchWrap = document.getElementById("drawer-search-wrap");
    if (!body) return;
    document.querySelectorAll("[data-drawer-tab]").forEach(function (t) {
      t.setAttribute("aria-pressed", String(t.getAttribute("data-drawer-tab") === drawerTab));
    });
    if (searchWrap) searchWrap.hidden = drawerTab !== "toc";

    var currentId = document.body.getAttribute("data-page-id");
    var readSet = getReadSet();
    var bookmarks = getBookmarks();
    var bmMap = {};
    bookmarks.forEach(function (b) { bmMap[b.id] = true; });

    if (drawerTab === "toc") {
      var q = drawerQuery.trim().toLowerCase();
      var items = CHAPTERS.filter(function (c) {
        if (!q) return true;
        return (c.short + " " + c.title + " " + c.num).toLowerCase().indexOf(q) !== -1;
      });
      if (!items.length) {
        body.innerHTML = '<p class="empty-search">Главы по запросу не найдены.</p>';
        return;
      }
      var html = '<ul class="drawer-list">';
      items.forEach(function (c) {
        var cls = "drawer-item" + (c.id === currentId ? " is-current" : "");
        var marks = (bmMap[c.id] ? '<span class="toc-flag toc-flag--bm">★</span>' : "") +
          (readSet.indexOf(c.id) !== -1 ? '<span class="toc-flag toc-flag--read">✓</span>' : "");
        html += '<li><a class="' + cls + '" href="' + c.href + '">' +
          '<span><span class="drawer-num">' + c.num + '</span> ' + escapeHtml(c.title) + '</span>' +
          '<span style="display:flex;gap:4px;flex-shrink:0;">' + marks + '</span>' +
          '</a></li>';
      });
      html += "</ul>";
      body.innerHTML = html;
    } else {
      if (!bookmarks.length) {
        body.innerHTML = '<p class="empty-search">Закладок пока нет. Нажмите на значок ленты в верхней панели любой главы, чтобы вернуться к нужному месту позже.</p>';
        return;
      }
      var bHtml = '<ul class="drawer-list">';
      bookmarks.forEach(function (b) {
        var pct = Math.round((b.ratio || 0) * 100);
        bHtml += '<li class="drawer-bm-row">' +
          '<a class="drawer-bm-link" href="' + b.href + '" data-restore-ratio="' + (b.ratio || 0) + '">' +
          escapeHtml(b.short + ". " + b.title) +
          '<small>' + (pct > 3 ? "Позиция: " + pct + "%" : "Начало главы") + '</small>' +
          '</a>' +
          '<button type="button" class="drawer-bm-del" data-del-bm="' + escapeHtml(b.id) + '" aria-label="Удалить закладку">×</button>' +
          '</li>';
      });
      bHtml += "</ul>";
      body.innerHTML = bHtml;
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function toggleSettings() {
    var pop = document.getElementById("settings-popover");
    var btn = document.getElementById("btn-settings");
    if (!pop || !btn) return;
    var willOpen = pop.hidden;
    closeDrawer();
    closeTooltip();
    pop.hidden = !willOpen;
    btn.setAttribute("aria-expanded", String(willOpen));
  }

  function closeSettings() {
    var pop = document.getElementById("settings-popover");
    var btn = document.getElementById("btn-settings");
    if (pop) pop.hidden = true;
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  var activeTermBtn = null;

  function openTooltip(btn) {
    var tip = document.getElementById("term-tooltip");
    if (!tip) return;
    var key = btn.getAttribute("data-term");
    var entry = GLOSSARY_HINTS[key];
    if (!entry) return;
    if (activeTermBtn === btn && !tip.hidden) {
      closeTooltip();
      return;
    }
    if (activeTermBtn) activeTermBtn.setAttribute("aria-expanded", "false");
    activeTermBtn = btn;
    btn.setAttribute("aria-expanded", "true");
    closeSettings();

    tip.querySelector("[data-tip-title]").textContent = entry.title;
    tip.querySelector("[data-tip-text]").textContent = entry.text;
    tip.querySelector("[data-tip-link]").setAttribute("href", entry.href);
    tip.hidden = false;

    var rect = btn.getBoundingClientRect();
    var tipRect = tip.getBoundingClientRect();
    var margin = 12;
    var left = rect.left + rect.width / 2 - tipRect.width / 2;
    left = Math.max(margin, Math.min(window.innerWidth - tipRect.width - margin, left));
    var top = rect.bottom + 9;
    if (top + tipRect.height > window.innerHeight - margin) {
      top = rect.top - tipRect.height - 9;
    }
    if (top < 64) top = Math.max(margin, rect.bottom + 8);
    tip.style.left = left + "px";
    tip.style.top = top + "px";
  }

  function closeTooltip() {
    var tip = document.getElementById("term-tooltip");
    if (tip) tip.hidden = true;
    if (activeTermBtn) {
      activeTermBtn.setAttribute("aria-expanded", "false");
      activeTermBtn = null;
    }
  }

  /* Фильтрация словаря на странице personazhi.html */
  var activeCategory = "all";

  function applyGlossaryFilter() {
    var search = document.getElementById("glossary-search");
    if (!search) return;
    var q = search.value.trim().toLowerCase();
    var shown = 0;

    document.querySelectorAll(".glossary-group").forEach(function (group) {
      var cat = group.getAttribute("data-category");
      var catMatch = activeCategory === "all" || activeCategory === cat;
      var groupVisible = 0;
      group.querySelectorAll(".glossary-card").forEach(function (card) {
        var text = card.textContent.toLowerCase();
        var visible = catMatch && (!q || text.indexOf(q) !== -1);
        card.hidden = !visible;
        if (visible) {
          groupVisible++;
          shown++;
        }
      });
      group.hidden = groupVisible === 0;
    });

    var empty = document.getElementById("glossary-empty");
    if (empty) empty.hidden = shown > 0;
  }

  function highlightHashTarget() {
    document.querySelectorAll(".glossary-card.is-target").forEach(function (el) {
      el.classList.remove("is-target");
    });
    var hash = window.location.hash;
    if (!hash || hash.length < 2) return;
    var targetId = decodeURIComponent(hash.slice(1));
    var target = document.getElementById(targetId);
    if (target && target.classList.contains("glossary-card")) {
      activeCategory = "all";
      document.querySelectorAll("[data-filter-cat]").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute("data-filter-cat") === "all"));
      });
      var search = document.getElementById("glossary-search");
      if (search) search.value = "";
      applyGlossaryFilter();
      target.classList.add("is-target");
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  var lastScrollY = 0;
  var scrollTicking = false;
  var saveTimer = null;

  function onScrollFrame() {
    scrollTicking = false;
    var kind = document.body.getAttribute("data-page-kind");
    var id = document.body.getAttribute("data-page-id");
    var y = window.scrollY;
    var ratio = getScrollRatio();

    if (kind !== "index") {
      var fill = document.getElementById("progress-fill");
      if (fill) fill.style.width = (ratio * 100).toFixed(2) + "%";
    }

    var toTop = document.getElementById("btn-to-top");
    if (toTop) toTop.classList.toggle("is-visible", y > 480);

    var header = document.getElementById("site-header");
    var popOpen = document.getElementById("settings-popover") && !document.getElementById("settings-popover").hidden;
    var drawerOpen = document.getElementById("toc-drawer") && document.getElementById("toc-drawer").classList.contains("is-open");
    if (header && kind === "chapter" && !popOpen && !drawerOpen) {
      if (y > 140 && y - lastScrollY > 10) {
        header.classList.add("is-hidden");
        closeTooltip();
      } else if (lastScrollY - y > 8 || y <= 80) {
        header.classList.remove("is-hidden");
      }
    } else if (header) {
      header.classList.remove("is-hidden");
    }
    lastScrollY = y;

    if (kind === "chapter" && id) {
      if (ratio >= 0.78 && !isPageRead(id)) {
        setPageRead(id, true);
      }
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(function () {
        var ch = CHAPTERS.find(function (c) { return c.id === id; });
        if (ch) {
          writeJSON(STORE_LAST, {
            id: ch.id,
            href: ch.href,
            short: ch.short,
            title: ch.title,
            ratio: Number(ratio.toFixed(3))
          });
        }
      }, 280);
    }
  }

  function restorePendingScroll() {
    try {
      var raw = window.sessionStorage.getItem(STORE_SCROLL_TARGET);
      if (!raw) return;
      var payload = JSON.parse(raw);
      window.sessionStorage.removeItem(STORE_SCROLL_TARGET);
      var currentHref = document.body.getAttribute("data-page-href");
      if (payload && payload.href === currentHref && payload.ratio > 0.03) {
        window.requestAnimationFrame(function () {
          var max = document.documentElement.scrollHeight - window.innerHeight;
          window.scrollTo({ top: Math.round(max * payload.ratio), behavior: "instant" });
        });
      }
    } catch (_) {
      /* ignore */
    }
  }

  function recordChapterVisit() {
    var kind = document.body.getAttribute("data-page-kind");
    var id = document.body.getAttribute("data-page-id");
    if (kind !== "chapter" || !id) return;
    var ch = CHAPTERS.find(function (c) { return c.id === id; });
    if (!ch) return;
    writeJSON(STORE_LAST, {
      id: ch.id,
      href: ch.href,
      short: ch.short,
      title: ch.title,
      ratio: Number(getScrollRatio().toFixed(3))
    });
  }

  var globalBound = false;

  function bindGlobalEvents() {
    if (globalBound) return;
    globalBound = true;

    document.addEventListener("click", function (e) {
      var target = e.target;
      if (!(target instanceof Element)) return;

      var restoreLink = target.closest("a[data-restore-ratio]");
      if (restoreLink) {
        var r = parseFloat(restoreLink.getAttribute("data-restore-ratio") || "0");
        var href = restoreLink.getAttribute("href");
        if (href && r > 0.03) {
          try {
            window.sessionStorage.setItem(STORE_SCROLL_TARGET, JSON.stringify({ href: href, ratio: r }));
          } catch (_) {
            /* ignore */
          }
        }
      }

      if (target.closest("#btn-settings")) {
        e.stopPropagation();
        toggleSettings();
        return;
      }

      if (target.closest("#btn-drawer")) {
        e.stopPropagation();
        openDrawer("toc");
        return;
      }

      if (target.closest("#resume-bookmarks-btn")) {
        e.stopPropagation();
        openDrawer("bookmarks");
        return;
      }

      if (target.closest("#btn-drawer-close") || target.closest("#drawer-backdrop")) {
        closeDrawer();
        return;
      }

      if (target.closest("#btn-bookmark")) {
        toggleBookmark();
        return;
      }

      if (target.closest("#btn-mark-read")) {
        var pid = document.body.getAttribute("data-page-id");
        if (pid) setPageRead(pid, !isPageRead(pid));
        return;
      }

      if (target.closest("#btn-to-top")) {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      var themeBtn = target.closest("[data-set-theme]");
      if (themeBtn) {
        var p1 = getPrefs();
        p1.theme = themeBtn.getAttribute("data-set-theme");
        writeJSON(STORE_PREFS, p1);
        applyPrefs(p1);
        return;
      }

      var stepBtn = target.closest("[data-size-step]");
      if (stepBtn) {
        var delta = Number(stepBtn.getAttribute("data-size-step"));
        var p2 = getPrefs();
        var curIdx = SIZES.indexOf(p2.size);
        if (curIdx === -1) curIdx = 2;
        var nextIdx = Math.max(0, Math.min(SIZES.length - 1, curIdx + delta));
        p2.size = SIZES[nextIdx];
        writeJSON(STORE_PREFS, p2);
        applyPrefs(p2);
        return;
      }

      var leadBtn = target.closest("[data-set-leading]");
      if (leadBtn) {
        var p3 = getPrefs();
        p3.leading = leadBtn.getAttribute("data-set-leading");
        writeJSON(STORE_PREFS, p3);
        applyPrefs(p3);
        return;
      }

      var measBtn = target.closest("[data-set-measure]");
      if (measBtn) {
        var p4 = getPrefs();
        p4.measure = measBtn.getAttribute("data-set-measure");
        writeJSON(STORE_PREFS, p4);
        applyPrefs(p4);
        return;
      }

      var fontBtn = target.closest("[data-set-font]");
      if (fontBtn) {
        var p5 = getPrefs();
        p5.font = fontBtn.getAttribute("data-set-font");
        writeJSON(STORE_PREFS, p5);
        applyPrefs(p5);
        return;
      }

      if (target.closest("#btn-reset-prefs")) {
        writeJSON(STORE_PREFS, DEFAULTS);
        applyPrefs(DEFAULTS);
        return;
      }

      var dTab = target.closest("[data-drawer-tab]");
      if (dTab) {
        drawerTab = dTab.getAttribute("data-drawer-tab");
        renderDrawerContent();
        return;
      }

      var delBm = target.closest("[data-del-bm]");
      if (delBm) {
        var removeId = delBm.getAttribute("data-del-bm");
        var updated = getBookmarks().filter(function (b) { return b.id !== removeId; });
        writeJSON(STORE_BOOKMARKS, updated);
        syncBookmarkUI();
        renderDrawerContent();
        return;
      }

      var catBtn = target.closest("[data-filter-cat]");
      if (catBtn) {
        activeCategory = catBtn.getAttribute("data-filter-cat");
        document.querySelectorAll("[data-filter-cat]").forEach(function (b) {
          b.setAttribute("aria-pressed", String(b === catBtn));
        });
        applyGlossaryFilter();
        return;
      }

      var termBtn = target.closest(".term-ref");
      if (termBtn) {
        e.stopPropagation();
        openTooltip(termBtn);
        return;
      }

      if (target.closest(".term-tooltip-close")) {
        closeTooltip();
        return;
      }

      if (!target.closest("#settings-popover")) {
        closeSettings();
      }
      if (!target.closest("#term-tooltip")) {
        closeTooltip();
      }
    });

    document.addEventListener("input", function (e) {
      var target = e.target;
      if (!(target instanceof HTMLInputElement)) return;
      if (target.id === "drawer-search") {
        drawerQuery = target.value;
        renderDrawerContent();
      } else if (target.id === "glossary-search") {
        applyGlossaryFilter();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeSettings();
        closeDrawer();
        closeTooltip();
        return;
      }
      var tag = document.activeElement && document.activeElement.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || e.metaKey || e.ctrlKey || e.altKey) return;

      var lower = e.key.toLowerCase();
      if (lower === "b" || lower === "и") {
        toggleBookmark();
      } else if (lower === "m" || lower === "ь") {
        var drawer = document.getElementById("toc-drawer");
        if (drawer && drawer.classList.contains("is-open")) closeDrawer();
        else openDrawer("toc");
      } else if (e.key === "ArrowLeft") {
        var prev = document.getElementById("pager-prev");
        if (prev) prev.click();
      } else if (e.key === "ArrowRight") {
        var next = document.getElementById("pager-next");
        if (next) next.click();
      }
    });

    window.addEventListener("scroll", function () {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(onScrollFrame);
      }
    }, { passive: true });

    window.addEventListener("resize", closeTooltip);
    window.addEventListener("hashchange", highlightHashTarget);
  }

  function init() {
    bindGlobalEvents();
    activeCategory = "all";
    drawerQuery = "";
    lastScrollY = window.scrollY;
    applyPrefs(getPrefs());
    syncBookmarkUI();
    syncReadUI();
    closeSettings();
    closeDrawer();
    closeTooltip();
    restorePendingScroll();
    recordChapterVisit();
    onScrollFrame();
    highlightHashTarget();
  }

  window.BNWReader = { init: init, chapters: CHAPTERS };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
