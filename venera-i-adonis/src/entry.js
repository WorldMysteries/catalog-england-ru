import "./book.css";
import "./search-index.js";
import "./fallback-pages.js";
import "./book.js";

/* ==========================================================================
   Поддержка многостраничного перехода:
   — при локальном открытии (file://) и на обычном сервере используются
     настоящие отдельные .html-страницы без перехвата;
   — если запущена изолированная одиночная копия без соседних файлов,
     включается плавная подстановка содержимого соответствующих страниц.
   ========================================================================== */
(function () {
  "use strict";

  var proto = window.location.protocol;
  if (proto === "file:") return;

  var pages = window.__VA_PAGES__;
  if (!pages) return;

  var homeSnapshot = null;
  var mode = proto === "http:" || proto === "https:" ? "pending" : "fallback";
  var probePromise = null;

  function captureHome() {
    if (homeSnapshot) return;
    var main = document.querySelector("main");
    homeSnapshot = {
      title: document.title,
      bodyClass: document.body.className,
      slug: document.body.getAttribute("data-slug") || "",
      pageTitle: document.body.getAttribute("data-title") || "",
      track: document.body.getAttribute("data-track") || "",
      nav: "index",
      mainClass: main ? main.className : "home",
      mainHtml: main ? main.innerHTML : ""
    };
  }

  function updateNav(navKey) {
    var links = document.querySelectorAll(".top .links a[data-nav]");
    for (var i = 0; i < links.length; i++) {
      var k = links[i].getAttribute("data-nav");
      if (k === navKey) links[i].setAttribute("aria-current", "page");
      else links[i].removeAttribute("aria-current");
    }
  }

  function renderPage(file, anchor, pushHash) {
    captureHome();
    var slug = file.replace(/\.html$/i, "");
    if (!slug) slug = "index";
    var data = slug === "index" ? homeSnapshot : pages[slug];
    if (!data) return false;

    document.title = data.title;
    document.body.className = data.bodyClass;
    if (data.slug) document.body.setAttribute("data-slug", data.slug);
    else document.body.removeAttribute("data-slug");
    if (data.pageTitle) document.body.setAttribute("data-title", data.pageTitle);
    else document.body.removeAttribute("data-title");
    if (data.track) document.body.setAttribute("data-track", data.track);
    else document.body.removeAttribute("data-track");

    var main = document.querySelector("main");
    if (main) {
      main.className = data.mainClass;
      main.innerHTML = data.mainHtml;
    }
    updateNav(data.nav || "");

    if (pushHash) {
      var nextHash = slug === "index"
        ? (anchor ? "#" + anchor : "#/")
        : "#/" + slug + (anchor ? "/" + anchor : "");
      try {
        window.location.hash = nextHash;
      } catch (e) {}
    }

    if (typeof window.__VA_INIT__ === "function") {
      window.__VA_INIT__();
    }

    if (anchor && anchor.indexOf("pos=") !== 0 && anchor.indexOf("stanza-") !== 0) {
      var el = document.getElementById(anchor);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      else window.scrollTo(0, 0);
    } else if (!anchor) {
      window.scrollTo(0, 0);
    }
    return true;
  }

  function parseInternal(href) {
    if (!href) return null;
    if (/^(mailto:|tel:|javascript:|https?:|\/\/)/i.test(href)) return null;
    if (href.charAt(0) === "#") return null;
    var parts = href.split("#");
    var file = parts[0].replace(/^\.\//, "");
    var anchor = parts[1] || "";
    if (!/^[a-z0-9-]+\.html$/i.test(file)) return null;
    return { file: file, anchor: anchor };
  }

  function handleHashChange() {
    if (mode !== "fallback") return;
    var h = (window.location.hash || "").replace(/^#/, "");
    if (!h || h === "/") {
      renderPage("index.html", "", false);
      return;
    }
    var m = h.match(/^\/([a-z0-9-]+)(?:\/(.*))?$/i);
    if (m) {
      renderPage(m[1] + ".html", m[2] || "", false);
      return;
    }
    if (!document.body.classList.contains("page-home")) {
      renderPage("index.html", h, false);
    }
  }

  function enableFallback() {
    mode = "fallback";
    window.__VA_NAV__ = function (href) {
      var parsed = parseInternal(href);
      if (parsed) renderPage(parsed.file, parsed.anchor, true);
    };
    window.addEventListener("hashchange", handleHashChange);
    if ((window.location.hash || "").indexOf("#/") === 0) {
      handleHashChange();
    }
  }

  function probe() {
    if (probePromise) return probePromise;
    if (mode === "fallback") {
      enableFallback();
      return Promise.resolve(false);
    }
    probePromise = fetch("utro.html", { method: "GET", cache: "no-store" })
      .then(function (res) {
        if (!res.ok) return false;
        return res.text().then(function (txt) {
          return txt.indexOf('data-slug="utro"') !== -1;
        });
      })
      .catch(function () {
        return false;
      })
      .then(function (isNative) {
        if (isNative) {
          mode = "native";
        } else {
          enableFallback();
        }
        return isNative;
      });
    return probePromise;
  }

  document.addEventListener("click", function (e) {
    if (mode === "native") return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
    var href = a.getAttribute("href");
    var parsed = parseInternal(href);
    if (!parsed) return;

    if (mode === "fallback") {
      e.preventDefault();
      renderPage(parsed.file, parsed.anchor, true);
      return;
    }

    e.preventDefault();
    probe().then(function (isNative) {
      if (isNative) {
        window.location.href = href;
      } else {
        renderPage(parsed.file, parsed.anchor, true);
      }
    });
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", probe);
  } else {
    probe();
  }
})();
