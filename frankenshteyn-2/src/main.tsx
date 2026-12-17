import "./book.css";
import "./reader-runtime.js";
import { FALLBACK_PAGES } from "./generated-pages";

declare global {
  interface Window {
    FrankensteinReader?: {
      init: () => void;
    };
  }
}

function parseRouteTarget(href: string): { file: string; anchor: string } | null {
  if (!href || /^(https?:|mailto:|tel:|javascript:)/i.test(href)) return null;
  if (href.startsWith("#")) return null;
  const clean = href.split("?")[0];
  const hashIdx = clean.indexOf("#");
  const file = (hashIdx >= 0 ? clean.slice(0, hashIdx) : clean) || "index.html";
  const anchor = hashIdx >= 0 ? clean.slice(hashIdx + 1) : "";
  if (!FALLBACK_PAGES[file]) return null;
  return { file, anchor };
}

function parseLocationHashRoute(): { file: string; anchor: string } | null {
  const raw = window.location.hash.replace(/^#/, "");
  if (!raw) return null;
  const firstHash = raw.indexOf("#");
  const file = firstHash >= 0 ? raw.slice(0, firstHash) : raw;
  const anchor = firstHash >= 0 ? raw.slice(firstHash + 1) : "";
  if (!FALLBACK_PAGES[file]) return null;
  return { file, anchor };
}

function renderFallbackPage(file: string, anchor: string, pushHash: boolean): void {
  const entry = FALLBACK_PAGES[file];
  if (!entry) return;

  const currentMain = document.querySelector("main.page-main");
  if (!currentMain) return;

  const temp = document.createElement("div");
  temp.innerHTML = entry.mainHtml;
  const nextMain = temp.firstElementChild;
  if (!nextMain) return;

  currentMain.replaceWith(nextMain);
  document.title = entry.title;

  const pageId = nextMain.getAttribute("data-page") || "index";
  const isChapter = pageId !== "index" && pageId !== "characters" && pageId !== "about";
  const headerBm = document.querySelector("[data-header-bookmark]");
  if (headerBm) {
    if (isChapter) {
      headerBm.removeAttribute("hidden");
    } else {
      headerBm.setAttribute("hidden", "");
    }
  }

  document.querySelectorAll(".header-nav .nav-link").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === file) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  // Закрываем открытые панели и поповеры при переходе
  document.getElementById("toc-drawer")?.classList.remove("is-open");
  document.getElementById("drawer-backdrop")?.classList.remove("is-open");
  document.querySelectorAll(".reader-popover.is-open").forEach((p) => p.classList.remove("is-open"));

  if (pushHash) {
    const targetHash = file === "index.html" && !anchor ? "" : `#${file}${anchor ? `#${anchor}` : ""}`;
    if (window.location.hash !== targetHash) {
      if (targetHash) {
        window.location.hash = targetHash;
      } else {
        try {
          history.pushState(null, "", window.location.pathname + window.location.search);
        } catch {
          window.location.hash = "index.html";
        }
      }
    }
  }

  window.FrankensteinReader?.init();

  if (anchor) {
    window.requestAnimationFrame(() => {
      document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  } else {
    window.scrollTo(0, 0);
  }
}

async function detectMultiPageSupport(): Promise<boolean> {
  const proto = window.location.protocol;
  if (proto === "file:") return true;
  if (proto === "about:" || proto === "blob:" || proto === "data:") return false;

  try {
    const res = await fetch("letter-1.html", { cache: "no-store" });
    if (!res.ok) return false;
    const html = await res.text();
    return html.includes('data-page="letter-1"');
  } catch {
    return false;
  }
}

function initShell(): void {
  window.FrankensteinReader?.init();

  let multiPageReady: boolean | null = null;
  const probePromise = detectMultiPageSupport().then((supported) => {
    multiPageReady = supported;
    if (!supported) {
      const initialRoute = parseLocationHashRoute();
      if (initialRoute) {
        renderFallbackPage(initialRoute.file, initialRoute.anchor, false);
      }
    }
    return supported;
  });

  document.addEventListener("click", async (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const target = e.target as HTMLElement | null;
    const link = target?.closest("a[href]") as HTMLAnchorElement | null;
    if (!link) return;

    const rawHref = link.getAttribute("href") || "";
    const parsed = parseRouteTarget(rawHref);
    if (!parsed) return;

    if (multiPageReady === true) {
      return; // Реальный многостраничный переход между .html файлами
    }

    e.preventDefault();
    const supported = multiPageReady === null ? await probePromise : multiPageReady;
    if (supported) {
      window.location.href = rawHref;
    } else {
      renderFallbackPage(parsed.file, parsed.anchor, true);
    }
  });

  window.addEventListener("hashchange", () => {
    if (multiPageReady !== false) return;
    const route = parseLocationHashRoute();
    if (route) {
      renderFallbackPage(route.file, route.anchor, false);
    } else {
      renderFallbackPage("index.html", "", false);
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initShell);
} else {
  initShell();
}
