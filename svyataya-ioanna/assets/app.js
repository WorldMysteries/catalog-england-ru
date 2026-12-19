(function () {
  "use strict";

  var KEY = "stjoan:";

  function getStore(k, d) {
    try {
      var v = localStorage.getItem(KEY + k);
      return v === null ? d : v;
    } catch (e) {
      return d;
    }
  }

  function setStore(k, v) {
    try {
      localStorage.setItem(KEY + k, v);
    } catch (e) {}
  }

  function readJSON(k, d) {
    try {
      var raw = getStore(k, "");
      return raw ? JSON.parse(raw) : d;
    } catch (e) {
      return d;
    }
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  var root = document.documentElement;

  function applyTheme(t) {
    root.setAttribute("data-theme", t);
    setStore("theme", t);
    var btns = document.querySelectorAll("[data-set-theme]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute(
        "aria-pressed",
        btns[i].getAttribute("data-set-theme") === t ? "true" : "false"
      );
    }
  }

  function stepFontSize(delta) {
    var cur = parseInt(root.getAttribute("data-fs") || "1", 10);
    if (isNaN(cur)) cur = 1;
    var next = Math.max(0, Math.min(3, cur + delta));
    root.setAttribute("data-fs", String(next));
    setStore("fs", String(next));
  }

  function scrollFraction() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    if (max <= 0) return 0;
    var top = window.pageYOffset || h.scrollTop || 0;
    return Math.min(1, Math.max(0, top / max));
  }

  function visibleSnippet() {
    var ps = document.querySelectorAll(".text p");
    var mid = window.innerHeight * 0.32;
    for (var i = 0; i < ps.length; i++) {
      var r = ps[i].getBoundingClientRect();
      if (r.bottom > 80 && r.top <= mid + 180) {
        var txt = (ps[i].textContent || "").replace(/\s+/g, " ").trim();
        if (txt.length > 105) txt = txt.slice(0, 102) + "…";
        return txt;
      }
    }
    return "";
  }

  var scrollHandler = null;

  function navigateHref(href) {
    if (typeof window.__stjoanNavigate === "function") {
      if (window.__stjoanNavigate(href)) return;
    }
    window.location.href = href;
  }

  function bindGlobalControls() {
    applyTheme(root.getAttribute("data-theme") || getStore("theme", "paper"));
    var savedFs = getStore("fs", "1");
    root.setAttribute("data-fs", savedFs);

    var themeBtns = document.querySelectorAll("[data-set-theme]");
    for (var i = 0; i < themeBtns.length; i++) {
      if (!themeBtns[i].dataset.bound) {
        themeBtns[i].dataset.bound = "1";
        themeBtns[i].addEventListener("click", function (e) {
          applyTheme(e.currentTarget.getAttribute("data-set-theme"));
        });
      }
    }

    var up = document.getElementById("fs-up");
    var dn = document.getElementById("fs-down");
    if (up && !up.dataset.bound) {
      up.dataset.bound = "1";
      up.addEventListener("click", function () {
        stepFontSize(1);
      });
    }
    if (dn && !dn.dataset.bound) {
      dn.dataset.bound = "1";
      dn.addEventListener("click", function () {
        stepFontSize(-1);
      });
    }
  }

  function highlightCurrentNav(currentFile) {
    var activeHref = currentFile;
    if (currentFile === "predislovie-2.html") {
      activeHref = "predislovie-1.html";
    } else if (
      /^scena-[1-6]\.html$/.test(currentFile) ||
      currentFile === "epilog.html" ||
      currentFile === "posleslovie.html"
    ) {
      activeHref = "scena-1.html";
    }
    var navLinks = document.querySelectorAll(".links a");
    for (var i = 0; i < navLinks.length; i++) {
      var href = (navLinks[i].getAttribute("href") || "").split("#")[0];
      if (href === activeHref) {
        navLinks[i].setAttribute("aria-current", "page");
      } else {
        navLinks[i].removeAttribute("aria-current");
      }
    }
  }

  function initPage(forcedFile, forcedHash) {
    bindGlobalControls();

    if (scrollHandler) {
      window.removeEventListener("scroll", scrollHandler);
      scrollHandler = null;
    }

    var bar = document.getElementById("bar");
    if (bar) bar.style.width = "0%";

    var body = document.body;
    var slug = body.getAttribute("data-slug");
    var title = body.getAttribute("data-title");
    var currentFile =
      forcedFile ||
      (slug
        ? slug + ".html"
        : (window.location.pathname.split("/").pop() || "index.html"));
    if (!currentFile || currentFile === "/") currentFile = "index.html";
    highlightCurrentNav(currentFile);

    var hashStr =
      typeof forcedHash === "string" ? forcedHash : window.location.hash || "";

    // Reader chapter logic
    if (slug) {
      var tick = false;
      scrollHandler = function () {
        if (tick) return;
        tick = true;
        window.requestAnimationFrame(function () {
          tick = false;
          var p = scrollFraction();
          if (bar) bar.style.width = (p * 100).toFixed(1) + "%";
          setStore(
            "last",
            JSON.stringify({
              slug: slug,
              title: title,
              pos: +p.toFixed(3)
            })
          );
          var prog = readJSON("progress", {});
          var prev = prog[slug] || 0;
          var effective = Math.max(prev, p > 0.88 ? 1 : +p.toFixed(2));
          if (effective > prev || prev === 0) {
            prog[slug] = Math.max(0.05, effective);
            setStore("progress", JSON.stringify(prog));
          }
        });
      };
      window.addEventListener("scroll", scrollHandler, { passive: true });
      scrollHandler();

      var bm = document.getElementById("bm");
      var paintBm = function () {
        if (!bm) return;
        var all = readJSON("bm", {});
        var on = !!all[slug];
        bm.setAttribute("aria-pressed", on ? "true" : "false");
        bm.textContent = on ? "Закладка стоит (снять)" : "Поставить закладку";
      };
      if (bm) {
        paintBm();
        bm.onclick = function () {
          var all = readJSON("bm", {});
          if (all[slug]) {
            delete all[slug];
          } else {
            all[slug] = {
              title: title,
              pos: +scrollFraction().toFixed(3),
              note: visibleSnippet()
            };
          }
          setStore("bm", JSON.stringify(all));
          paintBm();
        };
      }

      var jump = document.getElementById("chapter-jump");
      if (jump) {
        jump.value = slug + ".html";
        jump.onchange = function () {
          if (jump.value) navigateHref(jump.value);
        };
      }
    }

    // Home page logic
    var home = document.querySelector(".page-home");
    if (home) {
      var last = readJSON("last", null);
      var rs = document.getElementById("resume");
      if (last && last.slug && rs) {
        rs.hidden = false;
        rs.innerHTML =
          'Вы остановились на главе: <a href="' +
          esc(last.slug) +
          ".html#pos=" +
          last.pos +
          '">' +
          esc(last.title) +
          "</a> (" +
          Math.round((last.pos || 0) * 100) +
          "%)";
      } else if (rs) {
        rs.hidden = true;
      }

      var renderBookmarks = function () {
        var all = readJSON("bm", {});
        var ks = Object.keys(all);
        var box = document.getElementById("mine");
        var ul = document.getElementById("bm-list");
        if (!box || !ul) return;
        box.hidden = ks.length === 0;
        ul.innerHTML = "";
        ks.forEach(function (k) {
          var item = all[k];
          var li = document.createElement("li");
          var noteHtml = item.note
            ? '<span class="bm-note">«' + esc(item.note) + "»</span>"
            : "";
          li.innerHTML =
            '<div class="bm-meta"><a href="' +
            esc(k) +
            ".html#pos=" +
            (item.pos || 0) +
            '">' +
            esc(item.title) +
            " (" +
            Math.round((item.pos || 0) * 100) +
            "%)</a>" +
            noteHtml +
            '</div><button type="button" data-del="' +
            esc(k) +
            '">Удалить</button>';
          ul.appendChild(li);
        });
      };

      var bmList = document.getElementById("bm-list");
      if (bmList) {
        bmList.onclick = function (e) {
          var t = e.target;
          var k = t && t.getAttribute && t.getAttribute("data-del");
          if (!k) return;
          var all = readJSON("bm", {});
          delete all[k];
          setStore("bm", JSON.stringify(all));
          renderBookmarks();
        };
      }
      renderBookmarks();

      // Decorate TOC items with reading progress badges
      var progMap = readJSON("progress", {});
      var tocLinks = home.querySelectorAll(".toc-group li a");
      for (var i = 0; i < tocLinks.length; i++) {
        var href = (tocLinks[i].getAttribute("href") || "").replace(/\.html$/, "");
        var oldBadge = tocLinks[i].querySelector(".read-badge");
        if (oldBadge) oldBadge.remove();
        if (progMap[href]) {
          var metaRow = tocLinks[i].querySelector(".meta-row");
          if (metaRow) {
            var span = document.createElement("span");
            var val = progMap[href];
            if (val >= 0.9) {
              span.className = "read-badge done";
              span.textContent = "прочитано";
            } else {
              span.className = "read-badge";
              span.textContent = "в чтении · " + Math.round(val * 100) + "%";
            }
            metaRow.appendChild(span);
          }
        }
      }

      var chips = home.querySelectorAll(".chip[data-filter]");
      var groups = home.querySelectorAll(".toc-group");
      for (var j = 0; j < chips.length; j++) {
        chips[j].onclick = function (e) {
          var f = e.currentTarget.getAttribute("data-filter");
          for (var a = 0; a < chips.length; a++) {
            chips[a].setAttribute(
              "aria-pressed",
              chips[a] === e.currentTarget ? "true" : "false"
            );
          }
          for (var b = 0; b < groups.length; b++) {
            groups[b].hidden = !(
              f === "all" || groups[b].getAttribute("data-group") === f
            );
          }
        };
      }
    }

    // Characters & Places filter/search logic
    var personsPage = document.querySelector(".page-persons");
    if (personsPage) {
      var searchInput = document.getElementById("person-search");
      var pChips = personsPage.querySelectorAll(".chip[data-pfilter]");
      var pGroups = personsPage.querySelectorAll(".ref-group");
      var emptyMsg = document.getElementById("person-empty");
      var activeGroup = "all";

      var filterPersons = function () {
        var q = searchInput ? searchInput.value.trim().toLowerCase() : "";
        var totalVisible = 0;
        for (var g = 0; g < pGroups.length; g++) {
          var grp = pGroups[g];
          var grpName = grp.getAttribute("data-pgroup");
          var groupAllowed = activeGroup === "all" || grpName === activeGroup;
          var cards = grp.querySelectorAll(".p-card");
          var visibleInGroup = 0;
          for (var c = 0; c < cards.length; c++) {
            var text = (cards[c].textContent || "").toLowerCase();
            var show = groupAllowed && (!q || text.indexOf(q) !== -1);
            cards[c].hidden = !show;
            if (show) visibleInGroup++;
          }
          grp.hidden = visibleInGroup === 0;
          totalVisible += visibleInGroup;
        }
        if (emptyMsg) emptyMsg.hidden = totalVisible > 0;
      };

      if (searchInput) {
        searchInput.oninput = filterPersons;
      }
      for (var p = 0; p < pChips.length; p++) {
        pChips[p].onclick = function (e) {
          activeGroup = e.currentTarget.getAttribute("data-pfilter");
          for (var k = 0; k < pChips.length; k++) {
            pChips[k].setAttribute(
              "aria-pressed",
              pChips[k] === e.currentTarget ? "true" : "false"
            );
          }
          filterPersons();
        };
      }
    }

    // Quotes & Dialogues filter/copy logic
    var quotesPage = document.querySelector(".page-quotes");
    if (quotesPage) {
      var qChips = quotesPage.querySelectorAll(".chip[data-qfilter]");
      var qCards = quotesPage.querySelectorAll(".quote-card");
      for (var q = 0; q < qChips.length; q++) {
        qChips[q].onclick = function (e) {
          var qf = e.currentTarget.getAttribute("data-qfilter");
          for (var a = 0; a < qChips.length; a++) {
            qChips[a].setAttribute(
              "aria-pressed",
              qChips[a] === e.currentTarget ? "true" : "false"
            );
          }
          for (var b = 0; b < qCards.length; b++) {
            qCards[b].hidden = !(
              qf === "all" || qCards[b].getAttribute("data-qgroup") === qf
            );
          }
        };
      }

      var copyBtns = quotesPage.querySelectorAll(".copy-btn");
      for (var cb = 0; cb < copyBtns.length; cb++) {
        copyBtns[cb].onclick = function (e) {
          var btn = e.currentTarget;
          var card = btn.closest(".quote-card");
          var bq = card ? card.querySelector("blockquote") : null;
          if (!bq || !navigator.clipboard) return;
          var text = (bq.textContent || "").trim() + " — Бернард Шоу, «Святая Иоанна»";
          navigator.clipboard.writeText(text).then(function () {
            var orig = btn.textContent;
            btn.textContent = "Скопировано";
            setTimeout(function () {
              btn.textContent = orig;
            }, 1600);
          });
        };
      }
    }

    // Scroll restoration (#pos=... or #anchor)
    var posMatch = hashStr.match(/^#pos=([0-9.]+)/);
    if (posMatch) {
      var frac = parseFloat(posMatch[1]);
      var applyPos = function () {
        var h = document.documentElement;
        window.scrollTo(0, (h.scrollHeight - h.clientHeight) * frac);
      };
      if (document.readyState === "complete") {
        setTimeout(applyPos, 20);
      } else {
        window.addEventListener("load", applyPos, { once: true });
      }
    } else if (hashStr && hashStr.length > 1) {
      var targetId = decodeURIComponent(hashStr.slice(1));
      var el = document.getElementById(targetId);
      if (el) {
        setTimeout(function () {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 20);
      }
    }
  }

  // Global keyboard arrow navigation for reading chapters
  document.addEventListener("keydown", function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (!document.body.getAttribute("data-slug")) return;
    var rel =
      e.key === "ArrowRight" ? "next" : e.key === "ArrowLeft" ? "prev" : null;
    if (!rel) return;
    var a = document.querySelector('a[rel="' + rel + '"]');
    if (a) {
      e.preventDefault();
      navigateHref(a.getAttribute("href"));
    }
  });

  window.initSaintJoanPage = initPage;
  initPage();
})();
