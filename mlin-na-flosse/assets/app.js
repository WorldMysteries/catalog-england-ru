/* Мельница на Флоссе — читалка (чистый JS, без внешних зависимостей) */
(function () {
  "use strict";

  var LS = {
    get: function (k, d) {
      try {
        var v = localStorage.getItem(k);
        return v === null ? d : v;
      } catch (e) { return d; }
    },
    set: function (k, v) {
      try { localStorage.setItem(k, v); } catch (e) {}
    },
    getJSON: function (k, d) {
      try {
        var v = localStorage.getItem(k);
        return v ? JSON.parse(v) : d;
      } catch (e) { return d; }
    },
    setJSON: function (k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
    }
  };

  /* ── Темы ─────────────────────────────────── */
  var THEMES = ["paper", "sepia", "night"];
  var THEME_NAMES = { paper: "Бумага", sepia: "Сепия", night: "Ночь" };

  function applyTheme(t) {
    if (THEMES.indexOf(t) < 0) t = "paper";
    document.documentElement.setAttribute("data-theme", t);
    var btn = document.getElementById("themeBtn");
    if (btn) btn.textContent = THEME_NAMES[t];
  }

  function initTheme() {
    applyTheme(LS.get("mnf_theme", "paper"));
    var btn = document.getElementById("themeBtn");
    if (btn) {
      btn.addEventListener("click", function () {
        var cur = document.documentElement.getAttribute("data-theme") || "paper";
        var next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
        LS.set("mnf_theme", next);
        applyTheme(next);
      });
    }
  }

  /* ── Размер шрифта ────────────────────────── */
  function applyFont(pct) {
    pct = Math.max(80, Math.min(180, pct || 100));
    document.documentElement.style.setProperty("--fs", pct + "%");
    return pct;
  }

  function initFont() {
    applyFont(parseInt(LS.get("mnf_font", "112"), 10));
    var minus = document.getElementById("fontMinus");
    var plus = document.getElementById("fontPlus");
    function step(d) {
      var cur = parseInt(LS.get("mnf_font", "112"), 10) + d;
      cur = applyFont(cur);
      LS.set("mnf_font", String(cur));
    }
    if (minus) minus.addEventListener("click", function () { step(-8); });
    if (plus) plus.addEventListener("click", function () { step(8); });
  }

  /* ── Прогресс чтения ──────────────────────── */
  function initProgress() {
    var bar = document.querySelector(".progress .bar");
    if (!bar) return;
    function upd() {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      var pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
      bar.style.width = pct.toFixed(1) + "%";
    }
    document.addEventListener("scroll", upd, { passive: true });
    upd();
  }

  /* ── Запомнить позицию чтения ─────────────── */
  function initMemory() {
    if (!document.body.classList.contains("reader")) return;
    var file = document.body.getAttribute("data-file");
    if (!file) return;

    var saved = parseInt(LS.get("mnf_scroll_" + file, "0"), 10);
    if (saved > 40) {
      window.setTimeout(function () {
        document.documentElement.style.scrollBehavior = "auto";
        window.scrollTo(0, saved);
        document.documentElement.style.scrollBehavior = "";
      }, 60);
    }
    var t = null;
    document.addEventListener("scroll", function () {
      if (t) return;
      t = window.setTimeout(function () {
        t = null;
        LS.set("mnf_scroll_" + file, String(window.pageYOffset || 0));
      }, 300);
    }, { passive: true });

    /* последняя прочитанная глава */
    LS.setJSON("mnf_last", {
      file: file,
      title: document.body.getAttribute("data-title") || file
    });

    /* статус закладки */
    initMark(file);
  }

  /* ── Закладки ─────────────────────────────── */
  function marks() { return LS.getJSON("mnf_marks", []); }

  function isMarked(file) {
    return marks().some(function (m) { return m.file === file; });
  }

  function initMark(file) {
    var btn = document.getElementById("markBtn");
    if (!btn) return;
    var title = document.body.getAttribute("data-title") || file;
    function paint() {
      var on = isMarked(file);
      btn.textContent = on ? "✓ Закладка" : "+ Закладка";
      btn.classList.toggle("is-marked", on);
    }
    paint();
    btn.addEventListener("click", function () {
      var list = marks();
      if (isMarked(file)) {
        list = list.filter(function (m) { return m.file !== file; });
      } else {
        list.push({ file: file, title: title });
      }
      LS.setJSON("mnf_marks", list);
      paint();
    });
  }

  /* ── Обложка: «продолжить чтение» и список закладок ── */
  function initHome() {
    var last = LS.getJSON("mnf_last", null);
    var rc = document.getElementById("resumeCard");
    var link = document.getElementById("resumeLink");
    if (rc && link && last && last.file) {
      link.textContent = last.title;
      link.setAttribute("href", last.file);
      rc.classList.remove("hidden");
    }

    var box = document.getElementById("marksBox");
    if (!box) return;
    var list = marks();
    if (!list.length) {
      box.innerHTML = '<p class="cshort">Закладок пока нет. Откройте любую главу и нажмите «+ Закладка» в верхней панели.</p>';
      return;
    }
    var frag = document.createDocumentFragment();
    list.forEach(function (m) {
      var row = document.createElement("div");
      row.className = "mark-item";
      var a = document.createElement("a");
      a.setAttribute("href", m.file);
      a.textContent = m.title;
      var del = document.createElement("button");
      del.className = "del";
      del.setAttribute("title", "Убрать закладку");
      del.textContent = "×";
      del.addEventListener("click", function () {
        LS.setJSON("mnf_marks", marks().filter(function (x) { return x.file !== m.file; }));
        row.parentNode.removeChild(row);
        if (!marks().length) { location.reload(); }
      });
      row.appendChild(a);
      row.appendChild(del);
      frag.appendChild(row);
    });
    box.appendChild(frag);
  }

  /* ── Фильтр оглавления ────────────────────── */
  function initTocFilter() {
    var input = document.getElementById("tocSearch");
    if (!input) return;
    input.addEventListener("input", function () {
      var q = input.value.trim().toLowerCase();
      document.querySelectorAll(".chlist li").forEach(function (li) {
        var hit = li.textContent.toLowerCase().indexOf(q) >= 0;
        li.classList.toggle("is-hidden", q && !hit);
      });
      document.querySelectorAll(".book-section").forEach(function (sec) {
        var any = sec.querySelector(".chlist li:not(.is-hidden)");
        sec.classList.toggle("is-hidden", q && !any);
      });
    });
  }

  /* ── Клавиатура ← → ───────────────────────── */
  function initKeys() {
    document.addEventListener("keydown", function (e) {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === "ArrowRight") {
        var n = document.querySelector(".chapters-nav a.next");
        if (n) n.click();
      } else if (e.key === "ArrowLeft") {
        var p = document.querySelector(".chapters-nav a.prev");
        if (p) p.click();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    initFont();
    initProgress();
    initMemory();
    initHome();
    initTocFilter();
    initKeys();
  });
})();
