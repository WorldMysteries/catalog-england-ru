// Pure-JS multi-page compatibility helper.
// Remains completely inactive when the site is served with its sibling .html files
// (or opened locally via file://). Activates only when dist/index.html is rendered
// in an isolated single-file preview where sibling .html pages are unavailable.

import { PAGES_MAP, SEARCH_DATA } from "./pages-bundle.js";

var mode = null; // null = probing, false = real multi-page, true = single-file preview
var probePromise = null;
var homeSnapshot = null;

function captureHomeSnapshot() {
  if (homeSnapshot) return;
  var main = document.querySelector("main");
  homeSnapshot = {
    title: document.title,
    bodyClass: document.body.className,
    page: document.body.getAttribute("data-page") || "index.html",
    slug: "",
    track: "",
    dataTitle: "",
    mainClass: main ? main.className : "home",
    mainId: main ? main.id : "content",
    mainHtml: main ? main.innerHTML : ""
  };
}

function detectMode() {
  if (mode !== null) return Promise.resolve(mode);
  if (probePromise) return probePromise;

  var proto = "";
  try { proto = location.protocol || ""; } catch (e) { proto = "about:"; }

  if (proto === "file:") {
    mode = false;
    return Promise.resolve(false);
  }
  if (proto === "about:" || proto === "blob:" || proto === "data:") {
    mode = true;
    return Promise.resolve(true);
  }

  probePromise = fetch("./prolog.html", { cache: "no-store" })
    .then(function (res) {
      if (!res.ok) return true;
      return res.text().then(function (txt) {
        return txt.indexOf('data-slug="prolog"') === -1;
      });
    })
    .catch(function () {
      return true;
    })
    .then(function (isSingle) {
      mode = isSingle;
      return isSingle;
    });

  return probePromise;
}

function updateTopNavCurrent(file) {
  var navLinks = document.querySelectorAll(".top .links a");
  for (var i = 0; i < navLinks.length; i++) {
    var href = (navLinks[i].getAttribute("href") || "").split("#")[0];
    if (href === file) {
      navLinks[i].setAttribute("aria-current", "page");
    } else {
      navLinks[i].removeAttribute("aria-current");
    }
  }
}

function renderFile(file, frag, pushHash) {
  captureHomeSnapshot();

  var rec = null;
  if (file === "index.html" || file === "") {
    file = "index.html";
    rec = homeSnapshot;
  } else {
    var entry = PAGES_MAP[file];
    if (!entry) return false;
    rec = {
      title: entry.t || document.title,
      bodyClass: entry.bc || "",
      page: entry.p || file,
      slug: entry.s || "",
      track: entry.tr ? "1" : "",
      dataTitle: entry.dt || "",
      mainClass: entry.mc || "reader",
      mainId: "content",
      mainHtml: entry.mh || ""
    };
  }

  if (file === "poisk.html" && !window.SHERIDAN_SEARCH) {
    window.SHERIDAN_SEARCH = SEARCH_DATA;
  }

  document.title = rec.title;
  document.body.className = rec.bodyClass;
  document.body.setAttribute("data-page", rec.page);
  if (rec.slug) document.body.setAttribute("data-slug", rec.slug);
  else document.body.removeAttribute("data-slug");
  if (rec.track) document.body.setAttribute("data-track", rec.track);
  else document.body.removeAttribute("data-track");
  if (rec.dataTitle) document.body.setAttribute("data-title", rec.dataTitle);
  else document.body.removeAttribute("data-title");

  var main = document.querySelector("main");
  if (main) {
    main.className = rec.mainClass;
    main.id = rec.mainId || "content";
    main.innerHTML = rec.mainHtml;
  }

  updateTopNavCurrent(file);

  if (pushHash) {
    var slugKey = file.replace(/\.html$/, "");
    var cleanFrag = frag ? frag.replace(/^#/, "") : "";
    var nextHash = "#!" + slugKey + (cleanFrag ? "~" + cleanFrag : "");
    try {
      if (location.hash !== nextHash) {
        location.hash = nextHash;
      }
    } catch (e) {}
  }

  if (!frag) {
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  if (window.SheridanReader) {
    window.SheridanReader.init(frag || "");
  }
  return true;
}

function parseInternalHref(href) {
  if (!href) return null;
  if (/^(https?:|mailto:|tel:|javascript:)/i.test(href)) return null;
  if (href.charAt(0) === "#") return null;
  var clean = href.replace(/^\.\//, "");
  var hashIdx = clean.indexOf("#");
  var file = hashIdx === -1 ? clean : clean.slice(0, hashIdx);
  var frag = hashIdx === -1 ? "" : clean.slice(hashIdx);
  if (file === "" || file === "index.html" || Object.prototype.hasOwnProperty.call(PAGES_MAP, file)) {
    return { file: file || "index.html", frag: frag };
  }
  return null;
}

function go(href) {
  var parsed = parseInternalHref(href);
  if (!parsed) {
    location.href = href;
    return;
  }
  renderFile(parsed.file, parsed.frag, true);
}

function applyRouteHash() {
  var h = "";
  try { h = location.hash || ""; } catch (e) { return; }
  if (h === "" || h === "#toc" || h === "#top") {
    if (document.body.getAttribute("data-page") !== "index.html") {
      renderFile("index.html", h === "#toc" ? "#toc" : "", false);
    }
    return;
  }
  if (h.indexOf("#!") !== 0) return;
  var rest = h.slice(2);
  var parts = rest.split("~");
  var slug = parts[0] || "index";
  var frag = parts[1] ? "#" + parts[1] : "";
  var file = slug === "index" ? "index.html" : slug + ".html";
  if (document.body.getAttribute("data-page") !== file) {
    renderFile(file, frag, false);
  } else if (frag && window.SheridanReader) {
    var el = document.getElementById(frag.slice(1));
    if (el) el.scrollIntoView({ block: "center", behavior: "smooth" });
  }
}

document.addEventListener("click", function (e) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
  if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
  var href = a.getAttribute("href");
  var parsed = parseInternalHref(href);
  if (!parsed) return;

  if (mode === false) return; // Native multi-page navigation!
  if (mode === true) {
    e.preventDefault();
    renderFile(parsed.file, parsed.frag, true);
    return;
  }

  // Probe still pending: wait briefly before deciding
  e.preventDefault();
  detectMode().then(function (isSingle) {
    if (isSingle) {
      renderFile(parsed.file, parsed.frag, true);
    } else {
      location.href = href;
    }
  });
});

window.addEventListener("hashchange", function () {
  if (mode === true) applyRouteHash();
});

window.SheridanNav = {
  isActive: function () { return mode === true; },
  go: go
};

captureHomeSnapshot();
detectMode().then(function (isSingle) {
  if (isSingle) applyRouteHash();
});
