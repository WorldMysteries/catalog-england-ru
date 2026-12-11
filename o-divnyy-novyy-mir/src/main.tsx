import "./index.css";
import "./reader-core.js";
import { PAGES, type PagePayload } from "./generated-pages";

declare global {
  interface Window {
    BNWReader?: {
      init: () => void;
    };
  }
}

let multiPageCheck: Promise<boolean> | null = null;

function canUseNativeMultiPage(sampleFile: string, expectedId: string): Promise<boolean> {
  const proto = window.location.protocol;
  if (proto === "file:") return Promise.resolve(true);
  if (proto !== "http:" && proto !== "https:") return Promise.resolve(false);

  if (!multiPageCheck) {
    multiPageCheck = fetch(sampleFile, { method: "GET", cache: "no-cache" })
      .then((res) => (res.ok ? res.text() : ""))
      .then((html) => html.includes(`data-page-id="${expectedId}"`))
      .catch(() => false);
  }
  return multiPageCheck;
}

function escapeText(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderFallbackPage(page: PagePayload, hash: string, pushHistory: boolean): void {
  const main = document.getElementById("main-content");
  if (!main) return;

  document.title = page.title;
  document.body.setAttribute("data-page-id", page.pageId);
  document.body.setAttribute("data-page-kind", page.pageKind);
  document.body.setAttribute("data-page-href", page.pageHref);

  const brandGroup = document.getElementById("header-brand-group");
  if (brandGroup) {
    brandGroup.innerHTML =
      `<a class="brand-link" href="index.html">О дивный новый мир</a>` +
      (page.crumb
        ? `<span class="brand-sep" aria-hidden="true">/</span><span class="header-crumb">${escapeText(page.crumb)}</span>`
        : "");
  }

  const nav = document.getElementById("header-nav");
  if (nav) {
    nav.querySelectorAll("a").forEach((link) => {
      const href = link.getAttribute("href") || "";
      const key = href.replace(/\.html$/, "");
      if (page.navActive && key === page.navActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  const actions = document.getElementById("header-actions");
  if (actions) {
    const existingBm = document.getElementById("btn-bookmark");
    if (page.showBookmark && !existingBm) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "icon-btn";
      btn.id = "btn-bookmark";
      btn.setAttribute("aria-label", "Поставить закладку");
      btn.setAttribute("aria-pressed", "false");
      btn.setAttribute("title", "Поставить закладку (B)");
      btn.innerHTML =
        `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">` +
        `<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>`;
      actions.insertBefore(btn, actions.firstChild);
    } else if (!page.showBookmark && existingBm) {
      existingBm.remove();
    }
  }

  main.innerHTML = page.mainHtml;

  if (pushHistory) {
    const state = { pageHref: page.pageHref, hash };
    try {
      const targetHash = `#${page.pageHref}${hash ? `::${hash.slice(1)}` : ""}`;
      window.history.pushState(state, page.title, targetHash);
    } catch {
      /* изолированная история предпросмотра */
    }
  }

  if (hash && hash.length > 1) {
    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (target) {
      window.BNWReader?.init();
      target.classList.add("is-target");
      target.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
  }

  window.scrollTo({ top: 0, behavior: "instant" });
  window.BNWReader?.init();
}

function setupProgressiveNavigation(): void {
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    const target = e.target;
    if (!(target instanceof Element)) return;
    const anchor = target.closest("a[href]");
    if (!anchor) return;
    const rawHref = anchor.getAttribute("href") || "";
    if (!rawHref || rawHref.startsWith("#") || /^[a-z]+:/i.test(rawHref)) return;

    const hashIdx = rawHref.indexOf("#");
    const file = (hashIdx === -1 ? rawHref : rawHref.slice(0, hashIdx)).replace(/^\.\//, "");
    const hash = hashIdx === -1 ? "" : rawHref.slice(hashIdx);
    const page = PAGES[file];
    if (!page) return;

    if (window.location.protocol === "file:") return;

    e.preventDefault();
    void canUseNativeMultiPage(file, page.pageId).then((nativeOk) => {
      if (nativeOk) {
        window.location.assign(rawHref);
      } else {
        renderFallbackPage(page, hash, true);
      }
    });
  });

  window.addEventListener("popstate", (e) => {
    const st = e.state as { pageHref?: string; hash?: string } | null;
    if (st && st.pageHref && PAGES[st.pageHref]) {
      renderFallbackPage(PAGES[st.pageHref], st.hash || "", false);
      return;
    }
    const h = window.location.hash.replace(/^#/, "");
    const [filePart, anchorPart] = h.split("::");
    if (filePart && PAGES[filePart]) {
      renderFallbackPage(PAGES[filePart], anchorPart ? `#${anchorPart}` : "", false);
    } else if (!h && document.body.getAttribute("data-page-href") !== "index.html") {
      renderFallbackPage(PAGES["index.html"], "", false);
    }
  });
}

function boot(): void {
  window.BNWReader?.init();
  setupProgressiveNavigation();

  const initialHash = window.location.hash.replace(/^#/, "");
  const [filePart, anchorPart] = initialHash.split("::");
  if (filePart && filePart !== "index.html" && PAGES[filePart]) {
    renderFallbackPage(PAGES[filePart], anchorPart ? `#${anchorPart}` : "", false);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
