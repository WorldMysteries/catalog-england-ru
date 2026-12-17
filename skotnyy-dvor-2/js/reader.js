/* Общий скрипт для всех страниц: тема, размер шрифта, шрифт, прогресс чтения */
(function () {
  var root = document.documentElement;
  var KEY = "animalFarmReader";
  var prefs = { theme: "light", size: 19, font: "serif" };

  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    Object.assign(prefs, saved);
  } catch (e) { /* ignore */ }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) { /* ignore */ }
  }

  function apply() {
    root.setAttribute("data-theme", prefs.theme);
    root.setAttribute("data-font", prefs.font);
    root.style.setProperty("--fs", prefs.size + "px");
    var t = document.getElementById("theme-toggle");
    if (t) {
      t.textContent = prefs.theme === "dark" ? "☀" : "☾";
      t.setAttribute("aria-label", prefs.theme === "dark" ? "Светлая тема" : "Тёмная тема");
    }
    var f = document.getElementById("font-toggle");
    if (f) f.setAttribute("aria-pressed", prefs.font === "sans" ? "true" : "false");
  }

  function bind() {
    var inc = document.getElementById("font-up");
    var dec = document.getElementById("font-down");
    var theme = document.getElementById("theme-toggle");
    var font = document.getElementById("font-toggle");

    if (inc) inc.addEventListener("click", function () {
      prefs.size = Math.min(28, prefs.size + 1); apply(); save();
    });
    if (dec) dec.addEventListener("click", function () {
      prefs.size = Math.max(15, prefs.size - 1); apply(); save();
    });
    if (theme) theme.addEventListener("click", function () {
      prefs.theme = prefs.theme === "dark" ? "light" : "dark"; apply(); save();
    });
    if (font) font.addEventListener("click", function () {
      prefs.font = prefs.font === "sans" ? "serif" : "sans"; apply(); save();
    });

    var bar = document.getElementById("progress");
    if (bar) {
      var ticking = false;
      var update = function () {
        var h = document.documentElement;
        var max = h.scrollHeight - h.clientHeight;
        var p = max > 0 ? (h.scrollTop / max) * 100 : 0;
        bar.style.width = Math.min(100, Math.max(0, p)) + "%";
        ticking = false;
      };
      window.addEventListener("scroll", function () {
        if (!ticking) { ticking = true; requestAnimationFrame(update); }
      }, { passive: true });
      update();
    }

    // Клавиши ← → для перехода между главами
    document.addEventListener("keydown", function (e) {
      if (e.target && /input|textarea/i.test(e.target.tagName)) return;
      if (e.key === "ArrowRight") {
        var n = document.querySelector("a.chapter-link.next");
        if (n) window.location.href = n.getAttribute("href");
      } else if (e.key === "ArrowLeft") {
        var p = document.querySelector("a.chapter-link.prev");
        if (p) window.location.href = p.getAttribute("href");
      }
    });
  }

  // Применяем настройки сразу, чтобы не было «мигания» темы
  apply();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { apply(); bind(); });
  } else {
    bind();
  }
})();
