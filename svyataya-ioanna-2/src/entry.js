import "../public/assets/app.js";

import predislovie1Raw from "../public/predislovie-1.html?raw";
import predislovie2Raw from "../public/predislovie-2.html?raw";
import scena1Raw from "../public/scena-1.html?raw";
import scena2Raw from "../public/scena-2.html?raw";
import scena3Raw from "../public/scena-3.html?raw";
import scena4Raw from "../public/scena-4.html?raw";
import scena5Raw from "../public/scena-5.html?raw";
import scena6Raw from "../public/scena-6.html?raw";
import epilogRaw from "../public/epilog.html?raw";
import posleslovieRaw from "../public/posleslovie.html?raw";
import personazhiRaw from "../public/personazhi.html?raw";
import tsitatyRaw from "../public/tsitaty.html?raw";
import oPieseRaw from "../public/o-piese.html?raw";

(function () {
  "use strict";

  var initialMainEl = document.querySelector("main");
  var initialHomeSnapshot = {
    title: document.title,
    bodyClass: "page-home",
    slug: null,
    dataTitle: null,
    mainHtml: initialMainEl ? initialMainEl.outerHTML : ""
  };

  var RAW_PAGES = {
    "predislovie-1.html": predislovie1Raw,
    "predislovie-2.html": predislovie2Raw,
    "scena-1.html": scena1Raw,
    "scena-2.html": scena2Raw,
    "scena-3.html": scena3Raw,
    "scena-4.html": scena4Raw,
    "scena-5.html": scena5Raw,
    "scena-6.html": scena6Raw,
    "epilog.html": epilogRaw,
    "posleslovie.html": posleslovieRaw,
    "personazhi.html": personazhiRaw,
    "tsitaty.html": tsitatyRaw,
    "o-piese.html": oPieseRaw
  };

  var proto = window.location.protocol;
  var useFallbackRouter =
    proto === "about:" ||
    proto === "blob:" ||
    proto === "data:" ||
    window.location.href.indexOf("srcdoc") !== -1;

  if (!useFallbackRouter && (proto === "http:" || proto === "https:")) {
    fetch("scena-1.html", { method: "GET" })
      .then(function (r) {
        if (!r.ok) {
          useFallbackRouter = true;
          return null;
        }
        return r.text();
      })
      .then(function (txt) {
        if (txt !== null && txt.indexOf('data-slug="scena-1"') === -1) {
          useFallbackRouter = true;
        }
      })
      .catch(function () {
        useFallbackRouter = true;
      });
  }

  var virtualCurrentFile = "index.html";

  function parsePage(file) {
    if (file === "index.html") {
      return initialHomeSnapshot;
    }
    var raw = RAW_PAGES[file];
    if (!raw) return null;
    var parser = new DOMParser();
    var doc = parser.parseFromString(raw, "text/html");
    var main = doc.querySelector("main");
    var body = doc.body;
    return {
      title: doc.title || "Святая Иоанна — Бернард Шоу",
      bodyClass: body ? body.className : "",
      slug: body ? body.getAttribute("data-slug") : null,
      dataTitle: body ? body.getAttribute("data-title") : null,
      mainHtml: main ? main.outerHTML : ""
    };
  }

  function renderVirtualPage(href, pushHistory) {
    if (!href) return false;
    if (/^(https?:|mailto:|tel:)/i.test(href)) return false;

    var parts = href.split("#");
    var filePart = (parts[0] || "").replace(/^\.\//, "").replace(/^\//, "");
    var hashPart = parts.length > 1 ? "#" + parts.slice(1).join("#") : "";

    if (!filePart) {
      filePart = virtualCurrentFile;
    }

    var page = parsePage(filePart);
    if (!page) return false;

    virtualCurrentFile = filePart;
    document.title = page.title;
    document.body.className = page.bodyClass;
    if (page.slug) {
      document.body.setAttribute("data-slug", page.slug);
    } else {
      document.body.removeAttribute("data-slug");
    }
    if (page.dataTitle) {
      document.body.setAttribute("data-title", page.dataTitle);
    } else {
      document.body.removeAttribute("data-title");
    }

    var curMain = document.querySelector("main");
    if (curMain && page.mainHtml) {
      curMain.outerHTML = page.mainHtml;
    }

    if (!hashPart) {
      window.scrollTo(0, 0);
    }

    if (pushHistory !== false) {
      try {
        window.history.pushState(
          { file: filePart, hash: hashPart },
          page.title,
          hashPart || undefined
        );
      } catch (e) {}
    }

    if (typeof window.initSaintJoanPage === "function") {
      window.initSaintJoanPage(filePart, hashPart);
    }

    return true;
  }

  window.__stjoanNavigate = function (href) {
    if (!useFallbackRouter) return false;
    return renderVirtualPage(href, true);
  };

  document.addEventListener("click", function (e) {
    if (!useFallbackRouter) return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var href = a.getAttribute("href");
    if (!href) return;
    if (href.charAt(0) === "#") {
      var targetEl = document.getElementById(href.slice(1));
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }
    if (/\.html(#.*)?$/i.test(href)) {
      if (renderVirtualPage(href, true)) {
        e.preventDefault();
      }
    }
  });

  window.addEventListener("popstate", function (e) {
    if (!useFallbackRouter) return;
    if (e.state && e.state.file) {
      renderVirtualPage(e.state.file + (e.state.hash || ""), false);
    } else {
      renderVirtualPage("index.html", false);
    }
  });
})();
