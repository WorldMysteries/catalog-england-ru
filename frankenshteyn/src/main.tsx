import './book.css';
import './book-runtime.js';
import pagesBundleRaw from './pages-bundle.json';

import coverImg from './images/cover-frontispiece.jpg';
import lettersImg from './images/part-letters.jpg';
import creationImg from './images/ch-creation.jpg';
import glacierImg from './images/ch-glacier.jpg';
import arcticImg from './images/ch-arctic.jpg';

interface PageEntry {
  slug: string;
  title: string;
  kind: string;
  headerLabel: string;
  main: string;
}

const PAGES = pagesBundleRaw as Record<string, PageEntry>;

const INLINE_IMAGES: Record<string, string> = {
  'images/cover-frontispiece.jpg': coverImg,
  'images/part-letters.jpg': lettersImg,
  'images/ch-creation.jpg': creationImg,
  'images/ch-glacier.jpg': glacierImg,
  'images/ch-arctic.jpg': arcticImg
};

const proto = window.location.protocol;
const isIsolated =
  proto === 'about:' ||
  proto === 'blob:' ||
  proto === 'data:' ||
  window.location.href === 'about:srcdoc';

const isFile = proto === 'file:';

let fallbackMode = isIsolated;
let probeDone = isIsolated || isFile;
let probePromise: Promise<boolean> | null = null;
let currentFallbackSlug = 'index.html';

function patchInlineImages(): void {
  const imgs = document.querySelectorAll<HTMLImageElement>('img[src]');
  imgs.forEach((img) => {
    const raw = img.getAttribute('src') || '';
    if (INLINE_IMAGES[raw]) {
      img.setAttribute('src', INLINE_IMAGES[raw]);
    }
  });
}

function resolveSlugAndAnchor(href: string): { slug: string; anchor: string } | null {
  if (!href || /^(https?:|mailto:|tel:|javascript:)/i.test(href)) return null;
  if (href.startsWith('#')) {
    return { slug: currentFallbackSlug, anchor: href.slice(1) };
  }
  const clean = href.replace(/^\.\//, '');
  const hashIdx = clean.indexOf('#');
  const slug = hashIdx === -1 ? clean : clean.slice(0, hashIdx);
  const anchor = hashIdx === -1 ? '' : clean.slice(hashIdx + 1);
  if (!slug.endsWith('.html') || !PAGES[slug]) return null;
  return { slug, anchor };
}

function renderFallbackPage(slug: string, anchor: string, pushHash: boolean): void {
  const entry = PAGES[slug];
  const mainEl = document.getElementById('main-content');
  if (!entry || !mainEl) return;

  window.FrankensteinBook?.closeOverlays?.();

  if (currentFallbackSlug !== slug) {
    mainEl.innerHTML = entry.main;
    document.title = entry.title;
    document.body.setAttribute('data-page', entry.slug);
    document.body.setAttribute('data-kind', entry.kind);
    document.body.setAttribute('data-header-label', entry.headerLabel || '');
    currentFallbackSlug = slug;
    patchInlineImages();
  }

  if (pushHash) {
    const nextHash = slug === 'index.html'
      ? (anchor ? `#${anchor}` : '#')
      : `#${slug}${anchor ? `#${anchor}` : ''}`;
    try {
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }
    } catch {
      try {
        window.location.hash = nextHash;
      } catch {
        /* Игнорируем ограничения истории */
      }
    }
  }

  window.FrankensteinBook?.init();

  if (anchor) {
    const target = document.getElementById(decodeURIComponent(anchor));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (target.classList.contains('glossary-card')) {
        document.querySelectorAll('.glossary-card.is-targeted').forEach((el) => el.classList.remove('is-targeted'));
        target.classList.add('is-targeted');
      }
      return;
    }
  }
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function probeSiblingPages(): Promise<boolean> {
  if (probeDone) return Promise.resolve(fallbackMode);
  if (probePromise) return probePromise;
  probePromise = fetch('./predislovie.html', { cache: 'no-store' })
    .then((res) => (res.ok ? res.text() : ''))
    .then((text) => {
      const pageMatch = text.match(/<body\s+data-page="([^"]+)"/i);
      fallbackMode = !pageMatch || pageMatch[1] !== 'predislovie.html';
      probeDone = true;
      if (fallbackMode) patchInlineImages();
      return fallbackMode;
    })
    .catch(() => {
      fallbackMode = true;
      probeDone = true;
      patchInlineImages();
      return true;
    });
  return probePromise;
}

// Страховка на случай, если отдельная картинка недоступна в изолированной среде
document.addEventListener(
  'error',
  (e) => {
    const el = e.target;
    if (el instanceof HTMLImageElement) {
      const raw = el.getAttribute('src') || '';
      if (INLINE_IMAGES[raw] && el.src !== INLINE_IMAGES[raw]) {
        el.src = INLINE_IMAGES[raw];
      }
    }
  },
  true
);

function syncFromHash(): void {
  if (!fallbackMode) return;
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw) {
    if (currentFallbackSlug !== 'index.html') {
      renderFallbackPage('index.html', '', false);
    }
    return;
  }
  const parts = raw.split('#');
  if (parts[0].endsWith('.html') && PAGES[parts[0]]) {
    renderFallbackPage(parts[0], parts[1] || '', false);
  } else if (document.getElementById(decodeURIComponent(raw))) {
    renderFallbackPage(currentFallbackSlug, raw, false);
  }
}

document.querySelectorAll<HTMLImageElement>('img[src]').forEach((img) => {
  const raw = img.getAttribute('src') || '';
  if (img.complete && img.naturalWidth === 0 && INLINE_IMAGES[raw]) {
    img.setAttribute('src', INLINE_IMAGES[raw]);
  }
});

if (isIsolated) {
  patchInlineImages();
  syncFromHash();
} else if (!isFile) {
  void probeSiblingPages().then((useFallback) => {
    if (useFallback) syncFromHash();
  });
}

document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
    return;
  }
  const target = e.target as HTMLElement | null;
  const link = target?.closest('a[href]') as HTMLAnchorElement | null;
  if (!link || link.target === '_blank' || link.hasAttribute('download')) return;

  const href = link.getAttribute('href') || '';
  if (!href || href === '#main-content') return;

  // Если рядом лежат настоящие страницы, браузер переходит по ним напрямую
  if (isFile || (probeDone && !fallbackMode)) return;

  const parsed = resolveSlugAndAnchor(href);
  if (!parsed) return;

  e.preventDefault();

  if (!probeDone) {
    void probeSiblingPages().then((useFallback) => {
      if (useFallback) {
        renderFallbackPage(parsed.slug, parsed.anchor, true);
      } else {
        window.location.href = href;
      }
    });
    return;
  }

  renderFallbackPage(parsed.slug, parsed.anchor, true);
});

window.addEventListener('hashchange', syncFromHash);
window.addEventListener('popstate', syncFromHash);

// Инициализируем чтение, если скрипт загрузился после DOMContentLoaded
if (document.readyState !== 'loading') {
  window.FrankensteinBook?.init();
}
