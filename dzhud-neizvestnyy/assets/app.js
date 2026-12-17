(function () {
  "use strict";

  var KEY = "jude-obscure:";
  var root = document.documentElement;
  var body = document.body;

  function get(k, def) {
    try {
      var v = localStorage.getItem(KEY + k);
      return v === null ? def : v;
    } catch (e) {
      return def;
    }
  }

  function set(k, v) {
    try {
      localStorage.setItem(KEY + k, v);
    } catch (e) {
      /* Хранилище недоступно — продолжаем без сохранения */
    }
  }

  function del(k) {
    try {
      localStorage.removeItem(KEY + k);
    } catch (e) {
      /* ignore */
    }
  }

  function readJSON(k, def) {
    try {
      var raw = get(k, "");
      return raw ? JSON.parse(raw) : def;
    } catch (e) {
      return def;
    }
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function scrollRatio() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    if (max <= 0) return 0;
    return Math.min(1, Math.max(0, (window.pageYOffset || h.scrollTop) / max));
  }

  /* ------------------------------------------------------------------------
     1. Темы и настройки типографики
     ------------------------------------------------------------------------ */
  function syncPressed(selector, attr, activeValue) {
    var nodes = document.querySelectorAll(selector);
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].setAttribute(
        "aria-pressed",
        nodes[i].getAttribute(attr) === activeValue ? "true" : "false"
      );
    }
  }

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    set("theme", theme);
    syncPressed("[data-set-theme]", "data-set-theme", theme);
  }

  var initialTheme = root.getAttribute("data-theme") || "paper";
  setTheme(initialTheme);

  var themeBtns = document.querySelectorAll("[data-set-theme]");
  for (var t = 0; t < themeBtns.length; t++) {
    themeBtns[t].addEventListener("click", function (e) {
      setTheme(e.currentTarget.getAttribute("data-set-theme"));
    });
  }

  function stepFont(delta) {
    var cur = parseInt(root.getAttribute("data-fs") || "2", 10);
    if (isNaN(cur)) cur = 2;
    cur = Math.max(0, Math.min(4, cur + delta));
    root.setAttribute("data-fs", String(cur));
    set("fs", String(cur));
  }

  var fsUp = document.getElementById("fs-up");
  var fsDown = document.getElementById("fs-down");
  if (fsUp) fsUp.addEventListener("click", function () { stepFont(1); });
  if (fsDown) fsDown.addEventListener("click", function () { stepFont(-1); });

  var typoAttrs = [
    { key: "lh", attr: "data-lh", def: "normal" },
    { key: "w", attr: "data-w", def: "normal" },
    { key: "align", attr: "data-align", def: "justify" },
    { key: "font", attr: "data-font", def: "serif" }
  ];

  function applyTypo(key, attr, val) {
    root.setAttribute(attr, val);
    set(key, val);
    syncPressed("[data-set-" + key + "]", "data-set-" + key, val);
  }

  typoAttrs.forEach(function (cfg) {
    var cur = root.getAttribute(cfg.attr) || get(cfg.key, cfg.def);
    applyTypo(cfg.key, cfg.attr, cur);
    var btns = document.querySelectorAll("[data-set-" + cfg.key + "]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", function (e) {
        applyTypo(cfg.key, cfg.attr, e.currentTarget.getAttribute("data-set-" + cfg.key));
      });
    }
  });

  var typoReset = document.getElementById("typo-reset");
  if (typoReset) {
    typoReset.addEventListener("click", function () {
      root.setAttribute("data-fs", "2");
      del("fs");
      typoAttrs.forEach(function (cfg) {
        root.setAttribute(cfg.attr, cfg.def);
        del(cfg.key);
        syncPressed("[data-set-" + cfg.key + "]", "data-set-" + cfg.key, cfg.def);
      });
    });
  }

  /* Всплывающая панель «Вид текста» */
  var typoToggle = document.getElementById("typo-toggle");
  var typoPop = document.getElementById("typo-pop");
  function closeTypo() {
    if (!typoPop || !typoToggle) return;
    typoPop.hidden = true;
    typoToggle.setAttribute("aria-expanded", "false");
  }
  if (typoToggle && typoPop) {
    typoToggle.addEventListener("click", function (e) {
      e.stopPropagation();
      var willOpen = typoPop.hidden;
      typoPop.hidden = !willOpen;
      typoToggle.setAttribute("aria-expanded", willOpen ? "true" : "false");
    });
    typoPop.addEventListener("click", function (e) {
      e.stopPropagation();
    });
    document.addEventListener("click", closeTypo);
  }

  /* Мобильное меню */
  var menuBtn = document.getElementById("menu-toggle");
  var siteNav = document.getElementById("site-nav");
  if (menuBtn && siteNav) {
    menuBtn.addEventListener("click", function () {
      var open = siteNav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* ------------------------------------------------------------------------
     2. Выдвижное оглавление
     ------------------------------------------------------------------------ */
  var drawer = document.getElementById("drawer");
  var backdrop = document.getElementById("drawer-backdrop");
  var drawerOpenBtn = document.getElementById("drawer-open");
  var drawerCloseBtn = document.getElementById("drawer-close");

  function refreshDrawerMarks() {
    if (!drawer) return;
    var readMap = readJSON("read", {});
    var links = drawer.querySelectorAll("a[data-dslug]");
    for (var i = 0; i < links.length; i++) {
      var s = links[i].getAttribute("data-dslug");
      var mark = links[i].querySelector(".d-mark");
      if (mark) mark.textContent = readMap[s] ? "✓" : "";
    }
    var bmSec = document.getElementById("drawer-bm-sec");
    var bmUl = document.getElementById("drawer-bm-list");
    if (bmSec && bmUl) {
      var bm = readJSON("bm", {});
      var keys = Object.keys(bm);
      bmSec.hidden = keys.length === 0;
      bmUl.innerHTML = "";
      keys.forEach(function (k) {
        var li = document.createElement("li");
        var pct = Math.round((bm[k].pos || 0) * 100);
        li.innerHTML =
          '<a href="' +
          esc(k) +
          ".html#pos=" +
          (bm[k].pos || 0) +
          '"><span>' +
          esc(bm[k].title || k) +
          '</span><span class="d-mark">' +
          pct +
          "%</span></a>";
        bmUl.appendChild(li);
      });
    }
  }

  function openDrawer() {
    if (!drawer || !backdrop) return;
    closeTypo();
    refreshDrawerMarks();
    drawer.hidden = false;
    backdrop.hidden = false;
    requestAnimationFrame(function () {
      drawer.classList.add("open");
      backdrop.classList.add("open");
    });
    if (drawerOpenBtn) drawerOpenBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    if (drawerCloseBtn) drawerCloseBtn.focus();
  }

  function closeDrawer() {
    if (!drawer || !backdrop || drawer.hidden) return;
    drawer.classList.remove("open");
    backdrop.classList.remove("open");
    if (drawerOpenBtn) drawerOpenBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    setTimeout(function () {
      if (!drawer.classList.contains("open")) {
        drawer.hidden = true;
        backdrop.hidden = true;
      }
    }, 240);
  }

  if (drawerOpenBtn) drawerOpenBtn.addEventListener("click", openDrawer);
  if (drawerCloseBtn) drawerCloseBtn.addEventListener("click", closeDrawer);
  if (backdrop) backdrop.addEventListener("click", closeDrawer);

  /* ------------------------------------------------------------------------
     3. Кнопка «Наверх» и полоса прогресса
     ------------------------------------------------------------------------ */
  var toTop = document.getElementById("to-top");
  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  var slug = body.getAttribute("data-slug");
  var pageTitle = body.getAttribute("data-title");
  var pagePart = body.getAttribute("data-part") || "";
  var isChapter = body.getAttribute("data-chapter") === "1";
  var bar = document.getElementById("bar");
  var tick = false;

  function markRead(s, state) {
    var map = readJSON("read", {});
    if (state) map[s] = Date.now();
    else delete map[s];
    set("read", JSON.stringify(map));
    paintReadBtn();
  }

  var readBtn = document.getElementById("mark-read");
  function paintReadBtn() {
    if (!readBtn || !slug) return;
    var map = readJSON("read", {});
    var done = !!map[slug];
    readBtn.setAttribute("aria-pressed", done ? "true" : "false");
    readBtn.textContent = done ? "✓ Отмечено как прочитанное" : "Отметить как прочитанное";
  }

  if (readBtn && slug) {
    paintReadBtn();
    readBtn.addEventListener("click", function () {
      var map = readJSON("read", {});
      markRead(slug, !map[slug]);
    });
  }

  /* Восстановление позиции по #pos=0.xxx */
  if (slug) {
    var m = location.hash.match(/^#pos=([0-9.]+)/);
    if (m) {
      var frac = Math.min(1, Math.max(0, parseFloat(m[1])));
      window.addEventListener("load", function () {
        var h = document.documentElement;
        var y = (h.scrollHeight - h.clientHeight) * frac;
        window.scrollTo(0, y);
      });
    }
  }

  var autoMarked = false;
  function onScroll() {
    if (tick) return;
    tick = true;
    requestAnimationFrame(function () {
      tick = false;
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (toTop) {
        if (y > 420) toTop.classList.add("show");
        else toTop.classList.remove("show");
      }
      if (slug) {
        var p = scrollRatio();
        if (bar) bar.style.width = (p * 100).toFixed(1) + "%";
        set(
          "last",
          JSON.stringify({
            slug: slug,
            title: pageTitle || slug,
            part: pagePart,
            pos: +p.toFixed(3)
          })
        );
        if (isChapter && !autoMarked && p >= 0.8) {
          autoMarked = true;
          var map = readJSON("read", {});
          if (!map[slug]) {
            markRead(slug, true);
          }
        }
      }
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------------
     4. Закладки и сноски на страницах чтения
     ------------------------------------------------------------------------ */
  var bmBtn = document.getElementById("bm");
  function paintBm() {
    if (!bmBtn || !slug) return;
    var all = readJSON("bm", {});
    var on = !!all[slug];
    bmBtn.setAttribute("aria-pressed", on ? "true" : "false");
    bmBtn.textContent = on ? "Закладка стоит (снять)" : "Поставить закладку";
  }

  function toggleBm() {
    if (!slug) return;
    var all = readJSON("bm", {});
    if (all[slug]) {
      delete all[slug];
    } else {
      all[slug] = {
        title: pageTitle || slug,
        part: pagePart,
        pos: +scrollRatio().toFixed(3)
      };
    }
    set("bm", JSON.stringify(all));
    paintBm();
  }

  if (bmBtn && slug) {
    paintBm();
    bmBtn.addEventListener("click", toggleBm);
  }

  /* Встроенные сноски */
  var fnToast = document.getElementById("fn-toast");
  var fnBody = document.getElementById("fn-toast-body");
  var fnClose = document.getElementById("fn-toast-close");
  function hideFn() {
    if (fnToast) fnToast.hidden = true;
  }
  if (fnClose) fnClose.addEventListener("click", hideFn);

  var fnRefs = document.querySelectorAll("[data-fn]");
  for (var f = 0; f < fnRefs.length; f++) {
    fnRefs[f].addEventListener("click", function (e) {
      e.preventDefault();
      var id = e.currentTarget.getAttribute("data-fn");
      var src = document.getElementById(id);
      if (src && fnToast && fnBody) {
        fnBody.innerHTML = src.innerHTML;
        fnToast.hidden = false;
      } else if (src) {
        src.scrollIntoView({ behavior: "smooth" });
      }
    });
  }

  /* Горячие клавиши */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeDrawer();
      closeTypo();
      hideFn();
      return;
    }
    if (!slug) return;
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      var rel = e.key === "ArrowRight" ? "next" : "prev";
      var a = document.querySelector('a[rel="' + rel + '"]');
      if (a) location.href = a.getAttribute("href");
    } else if (e.key === "b" || e.key === "B" || e.key === "и" || e.key === "И") {
      toggleBm();
    }
  });

  /* ------------------------------------------------------------------------
     5. Главная страница: продолжить чтение, закладки, прогресс, фильтр
     ------------------------------------------------------------------------ */
  if (body.classList.contains("page-home")) {
    var resumeEl = document.getElementById("resume");
    var bmBox = document.getElementById("mine");
    var bmList = document.getElementById("bm-list");
    var chLinks = document.querySelectorAll('#toc a[data-slug][data-ch="1"]');
    var fill = document.getElementById("book-meter-fill");
    var mText = document.getElementById("book-meter-text");
    var readMap = {};

    function renderBookmarks() {
      if (!bmBox || !bmList) return;
      var all = readJSON("bm", {});
      var keys = Object.keys(all);
      bmBox.hidden = keys.length === 0;
      bmList.innerHTML = "";
      keys.forEach(function (k) {
        var item = all[k];
        var li = document.createElement("li");
        var p = Math.round((item.pos || 0) * 100);
        li.innerHTML =
          '<span><a href="' +
          esc(k) +
          ".html#pos=" +
          (item.pos || 0) +
          '">' +
          esc(item.title) +
          "</a>" +
          (item.part ? "<small>· " + esc(item.part) + "</small>" : "") +
          "<small>(" +
          p +
          '%)</small></span><button type="button" data-del="' +
          esc(k) +
          '">Удалить</button>';
        bmList.appendChild(li);
      });
    }

    function syncHomeState() {
      var last = readJSON("last", null);
      if (resumeEl) {
        if (last && last.slug) {
          var pct = Math.round((last.pos || 0) * 100);
          resumeEl.hidden = false;
          resumeEl.innerHTML =
            'Продолжить чтение: <a href="' +
            esc(last.slug) +
            ".html#pos=" +
            (last.pos || 0) +
            '">' +
            esc(last.title) +
            "</a> (" +
            pct +
            "%)";
        } else {
          resumeEl.hidden = true;
        }
      }
      renderBookmarks();
      readMap = readJSON("read", {});
      var totalCh = chLinks.length;
      var doneCh = 0;
      for (var i = 0; i < chLinks.length; i++) {
        var cs = chLinks[i].getAttribute("data-slug");
        if (readMap[cs]) {
          chLinks[i].classList.add("is-read");
          doneCh++;
        } else {
          chLinks[i].classList.remove("is-read");
        }
      }
      if (fill && totalCh > 0) {
        fill.style.width = Math.round((doneCh / totalCh) * 100) + "%";
      }
      if (mText) {
        mText.textContent = "Прочитано " + doneCh + " из " + totalCh;
      }
    }

    if (bmList) {
      bmList.addEventListener("click", function (e) {
        var k = e.target && e.target.getAttribute && e.target.getAttribute("data-del");
        if (!k) return;
        var all = readJSON("bm", {});
        delete all[k];
        set("bm", JSON.stringify(all));
        renderBookmarks();
      });
    }
    syncHomeState();
    window.addEventListener("pageshow", function (e) {
      if (e.persisted) {
        syncHomeState();
        filterToc();
      }
    });

    /* Фильтрация оглавления и поиск */
    var activeFilter = "all";
    var searchQuery = "";
    var chips = document.querySelectorAll("#toc .chip");
    var groups = document.querySelectorAll("#toc .toc-group");
    var emptyEl = document.getElementById("toc-empty");

    function filterToc() {
      var q = searchQuery.trim().toLowerCase();
      var anyVisible = false;
      for (var g = 0; g < groups.length; g++) {
        var grp = groups[g];
        var gKey = grp.getAttribute("data-group");
        var items = grp.querySelectorAll("ol > li");
        var grpVisible = 0;
        for (var j = 0; j < items.length; j++) {
          var li = items[j];
          var a = li.querySelector("a");
          var s = a ? a.getAttribute("data-slug") : "";
          var matchChip =
            activeFilter === "all" ||
            (activeFilter === "unread" ? !readMap[s] : gKey === activeFilter);
          var matchQ = !q || li.textContent.toLowerCase().indexOf(q) !== -1;
          var show = matchChip && matchQ;
          li.hidden = !show;
          if (show) grpVisible++;
        }
        grp.hidden = grpVisible === 0;
        if (grpVisible > 0) anyVisible = true;
      }
      if (emptyEl) emptyEl.hidden = anyVisible;
    }

    for (var c = 0; c < chips.length; c++) {
      chips[c].addEventListener("click", function (e) {
        activeFilter = e.currentTarget.getAttribute("data-filter");
        syncPressed("#toc .chip", "data-filter", activeFilter);
        filterToc();
      });
    }

    var searchInput = document.getElementById("toc-search");
    if (searchInput) {
      if (searchInput.value) {
        searchQuery = searchInput.value;
        filterToc();
      }
      searchInput.addEventListener("input", function (e) {
        searchQuery = e.target.value || "";
        filterToc();
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. Справочные страницы: Герои, Цитаты, Карта Уэссекса
     ------------------------------------------------------------------------ */
  var refSearch = document.getElementById("ref-search");
  var refChips = document.querySelectorAll("[data-ref-filter]");
  if (refSearch || refChips.length) {
    var rFilter = "all";
    var rQuery = "";
    var rItems = document.querySelectorAll("[data-ref-item]");
    var rSections = document.querySelectorAll(".ref-section");
    var rEmpty = document.getElementById("ref-empty");

    function filterRef() {
      var q = rQuery.trim().toLowerCase();
      var total = 0;
      for (var i = 0; i < rItems.length; i++) {
        var el = rItems[i];
        var cat = el.getAttribute("data-cat") || "";
        var okCat = rFilter === "all" || cat === rFilter;
        var okQ = !q || el.textContent.toLowerCase().indexOf(q) !== -1;
        var show = okCat && okQ;
        el.hidden = !show;
        if (show) total++;
      }
      for (var s = 0; s < rSections.length; s++) {
        var sec = rSections[s];
        var inside = sec.querySelectorAll("[data-ref-item]:not([hidden])");
        sec.hidden = inside.length === 0;
      }
      if (rEmpty) rEmpty.hidden = total > 0;
    }

    for (var rc = 0; rc < refChips.length; rc++) {
      refChips[rc].addEventListener("click", function (e) {
        rFilter = e.currentTarget.getAttribute("data-ref-filter");
        syncPressed("[data-ref-filter]", "data-ref-filter", rFilter);
        filterRef();
      });
    }
    if (refSearch) {
      refSearch.addEventListener("input", function (e) {
        rQuery = e.target.value || "";
        filterRef();
      });
    }
  }

  /* Переключатель английского подлинника на странице цитат */
  var toggleEn = document.getElementById("toggle-en");
  var quoteList = document.getElementById("quote-list");
  if (toggleEn && quoteList) {
    toggleEn.addEventListener("click", function () {
      var hidden = quoteList.classList.toggle("hide-en");
      toggleEn.setAttribute("aria-pressed", hidden ? "false" : "true");
      toggleEn.textContent = hidden ? "Показать оригинал" : "Скрыть оригинал";
    });
  }

  /* Интерактивная карта Уэссекса */
  var mapNodes = document.querySelectorAll(".map-node");
  var mapTitle = document.getElementById("map-title");
  var mapDesc = document.getElementById("map-desc");
  var mapLink = document.getElementById("map-link");
  if (mapNodes.length && mapTitle && mapDesc && mapLink) {
    function selectNode(node) {
      for (var i = 0; i < mapNodes.length; i++) {
        mapNodes[i].classList.remove("active");
        mapNodes[i].setAttribute("aria-pressed", "false");
      }
      node.classList.add("active");
      node.setAttribute("aria-pressed", "true");
      mapTitle.textContent = node.getAttribute("data-name") || "";
      mapDesc.textContent = node.getAttribute("data-desc") || "";
      var href = node.getAttribute("data-href") || "index.html";
      var label = node.getAttribute("data-label") || "Перейти к главе";
      mapLink.setAttribute("href", href);
      mapLink.textContent = label;
    }

    for (var n = 0; n < mapNodes.length; n++) {
      mapNodes[n].addEventListener("click", function (e) {
        selectNode(e.currentTarget);
      });
      mapNodes[n].addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectNode(e.currentTarget);
        }
      });
    }

    if (location.hash) {
      var targetId = location.hash.slice(1);
      for (var k = 0; k < mapNodes.length; k++) {
        if (mapNodes[k].getAttribute("data-id") === targetId) {
          selectNode(mapNodes[k]);
          break;
        }
      }
    }
  }
})();
