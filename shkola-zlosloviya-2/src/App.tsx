import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FULL_PAGES,
  HERO_SVG_HTML,
  PAGE_META_MAP,
  TOC_GROUPS,
  TOTAL_READING_CHAPTERS,
  getPrevNext
} from './data';

type ThemeMode = 'light' | 'sepia' | 'dark';

interface SavedBookmark {
  file: string;
  title: string;
  ratio: number;
  savedAt: number;
}

const STORAGE_THEME = 'sheridan_theme';
const STORAGE_FONT = 'sheridan_font_size';
const STORAGE_BOOKMARK = 'sheridan_bookmark';
const STORAGE_READ = 'sheridan_read_pages';

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, val: string): void {
  try {
    window.localStorage.setItem(key, val);
  } catch {
    /* ignore */
  }
}

function safeRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = safeGet(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function slugFromHref(href: string): { slug: string; hash: string; resume: boolean } | null {
  if (!href || href.startsWith('http') || href.startsWith('mailto:')) return null;
  const clean = href.replace(/^\.\//, '');
  const [pathAndQuery, hash = ''] = clean.split('#');
  const [filePath, query = ''] = pathAndQuery.split('?');
  if (!filePath.endsWith('.html')) return null;
  const slug = filePath.replace(/\.html$/, '');
  if (slug === 'index' || slug === 'oglavlenie') {
    return { slug: 'oglavlenie', hash, resume: query.includes('resume=1') };
  }
  if (FULL_PAGES[slug]) {
    return { slug, hash, resume: query.includes('resume=1') };
  }
  return null;
}

function initialSlugFromLocation(): string {
  if (typeof window === 'undefined') return 'oglavlenie';
  const rawHash = window.location.hash.replace(/^#/, '');
  if (rawHash) {
    const slug = rawHash.replace(/\.html.*$/, '').split('?')[0];
    if (slug === 'oglavlenie' || FULL_PAGES[slug]) return slug;
  }
  return 'oglavlenie';
}

export function App() {
  const [activeSlug, setActiveSlug] = useState<string>(initialSlugFromLocation);
  const [multiPageSupported, setMultiPageSupported] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const proto = window.location.protocol;
    if (proto === 'about:' || proto === 'blob:' || proto === 'data:') return false;
    return true;
  });

  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = safeGet(STORAGE_THEME);
    return saved === 'sepia' || saved === 'dark' || saved === 'light' ? saved : 'light';
  });

  const [fontSize, setFontSize] = useState<number>(() => {
    const parsed = parseInt(safeGet(STORAGE_FONT) || '18', 10);
    return !Number.isNaN(parsed) && parsed >= 15 && parsed <= 23 ? parsed : 18;
  });

  const [bookmark, setBookmark] = useState<SavedBookmark | null>(() =>
    readJson<SavedBookmark | null>(STORAGE_BOOKMARK, null)
  );
  const [readSlugs, setReadSlugs] = useState<string[]>(() => readJson<string[]>(STORAGE_READ, []));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [toastMsg, setToastMsg] = useState('');
  const [charFilter, setCharFilter] = useState<'all' | 'scandal' | 'surface' | 'teazle' | 'london'>('all');
  const [popover, setPopover] = useState<{ num: string; html: string; left: number; top: number } | null>(null);

  const toastTimer = useRef<number | null>(null);
  const articleBodyRef = useRef<HTMLDivElement | null>(null);

  const currentPage = activeSlug === 'oglavlenie' ? null : FULL_PAGES[activeSlug] || null;
  const { prev, next } = useMemo(
    () => (currentPage ? getPrevNext(currentPage.slug) : { prev: null, next: null }),
    [currentPage]
  );

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(''), 2200);
  }, []);

  // Probe whether sibling .html pages are served statically
  useEffect(() => {
    const proto = window.location.protocol;
    if (proto === 'file:') {
      setMultiPageSupported(true);
      return;
    }
    if (proto === 'about:' || proto === 'blob:' || proto === 'data:') {
      setMultiPageSupported(false);
      return;
    }

    let cancelled = false;
    fetch('prolog.html', { cache: 'no-store' })
      .then((res) => (res.ok ? res.text() : ''))
      .then((html) => {
        if (!cancelled) {
          setMultiPageSupported(html.includes('data-sheridan-page="prolog"'));
        }
      })
      .catch(() => {
        if (!cancelled) setMultiPageSupported(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Apply theme & font size to root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    safeSet(STORAGE_THEME, theme);
  }, [theme]);

  useEffect(() => {
    const clamped = Math.max(15, Math.min(23, fontSize));
    document.documentElement.style.setProperty('--reader-size', `${clamped}px`);
    safeSet(STORAGE_FONT, String(clamped));
  }, [fontSize]);

  // Mark chapter as read & track scroll progress
  const markRead = useCallback((slug: string) => {
    if (!slug || slug === 'oglavlenie') return;
    setReadSlugs((prevList) => {
      if (prevList.includes(slug)) return prevList;
      const updated = [...prevList, slug];
      safeSet(STORAGE_READ, JSON.stringify(updated));
      return updated;
    });
  }, []);

  useEffect(() => {
    let marked = false;
    const updateScroll = () => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? Math.max(0, Math.min(100, (window.scrollY / docH) * 100)) : 100;
      setScrollPct(pct);
      if (currentPage?.isReadingPage && !marked && (pct >= 45 || docH <= 120)) {
        marked = true;
        markRead(currentPage.slug);
      }
    };

    let timer: number | null = null;
    if (currentPage?.isReadingPage) {
      timer = window.setTimeout(() => {
        if (!marked) {
          marked = true;
          markRead(currentPage.slug);
        }
      }, 3500);
    }

    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();
    return () => {
      window.removeEventListener('scroll', updateScroll);
      if (timer) window.clearTimeout(timer);
    };
  }, [currentPage, markRead]);

  // Handle document title
  useEffect(() => {
    if (currentPage) {
      document.title = `${currentPage.shortTitle} — Школа злословия — Ричард Бринсли Шеридан`;
    } else {
      document.title = 'Школа злословия — Ричард Бринсли Шеридан';
    }
  }, [currentPage]);

  // Sync hash changes in fallback SPA mode
  useEffect(() => {
    const onHash = () => {
      setActiveSlug(initialSlugFromLocation());
      setPopover(null);
      setDrawerOpen(false);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigateTo = useCallback(
    (href: string, event?: React.MouseEvent<HTMLElement>) => {
      if (multiPageSupported) return;
      const parsed = slugFromHref(href);
      if (!parsed) return;
      if (event) event.preventDefault();
      setDrawerOpen(false);
      setPopover(null);
      setActiveSlug(parsed.slug);
      window.location.hash = parsed.slug === 'oglavlenie' ? '' : `${parsed.slug}.html`;

      window.requestAnimationFrame(() => {
        if (parsed.resume && bookmark && bookmark.file === `${parsed.slug}.html` && bookmark.ratio > 0.04) {
          const docH = document.documentElement.scrollHeight - window.innerHeight;
          if (docH > 0) {
            window.scrollTo({ top: Math.round(docH * bookmark.ratio), behavior: 'smooth' });
            return;
          }
        }
        if (parsed.hash) {
          const targetEl = document.getElementById(parsed.hash);
          if (targetEl) {
            targetEl.scrollIntoView({ behavior: 'smooth' });
            return;
          }
        }
        window.scrollTo({ top: 0, behavior: 'auto' });
      });
    },
    [bookmark, multiPageSupported]
  );

  // Intercept inline HTML links inside dangerouslySetInnerHTML bodies (character chips, etc.)
  const handleBodyClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Footnote button
      const fnBtn = target.closest('[data-fn]') as HTMLElement | null;
      if (fnBtn && currentPage?.footnotes) {
        e.stopPropagation();
        const num = fnBtn.getAttribute('data-fn') || '1';
        const idx = parseInt(num, 10) - 1;
        const noteHtml = currentPage.footnotes[idx];
        if (!noteHtml) return;
        if (popover?.num === num) {
          setPopover(null);
          return;
        }
        const rect = fnBtn.getBoundingClientRect();
        const popW = Math.min(360, window.innerWidth - 32);
        const left = Math.max(16, Math.min(window.innerWidth - popW - 16, rect.left - popW / 2 + rect.width / 2));
        let top = rect.bottom + 10;
        if (top + 140 > window.innerHeight - 16) {
          top = Math.max(16, rect.top - 140);
        }
        setPopover({ num, html: noteHtml, left, top });
        return;
      }

      // Directory filter pill on personazhi
      const filterBtn = target.closest('[data-char-filter]') as HTMLElement | null;
      if (filterBtn) {
        const val = filterBtn.getAttribute('data-char-filter') as typeof charFilter;
        if (val) setCharFilter(val);
        return;
      }

      // Anchor link inside content
      const anchor = target.closest('a') as HTMLAnchorElement | null;
      if (anchor && !multiPageSupported) {
        const href = anchor.getAttribute('href') || '';
        if (slugFromHref(href)) {
          navigateTo(href, e);
        }
      }
    },
    [currentPage, multiPageSupported, navigateTo, popover]
  );

  // Reflect character filter state into DOM when viewing personazhi in fallback mode
  useEffect(() => {
    if (activeSlug !== 'personazhi' || !articleBodyRef.current) return;
    const container = articleBodyRef.current;
    container.querySelectorAll('[data-char-filter]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-char-filter') === charFilter);
    });
    container.querySelectorAll('[data-char-group]').forEach((grp) => {
      const key = grp.getAttribute('data-char-group');
      (grp as HTMLElement).style.display = charFilter === 'all' || key === charFilter ? '' : 'none';
    });
  }, [activeSlug, charFilter]);

  // Close popover on outside click
  useEffect(() => {
    if (!popover) return;
    const onDocClick = (e: MouseEvent) => {
      const popEl = document.getElementById('fn-popover');
      if (popEl && !popEl.contains(e.target as Node)) {
        setPopover(null);
      }
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, [popover]);

  // Lock body scroll when drawer open
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setPopover(null);
        return;
      }

      if (e.key === 'ArrowLeft' && prev) {
        if (multiPageSupported) {
          window.location.href = prev.file;
        } else {
          navigateTo(prev.file);
        }
      } else if (e.key === 'ArrowRight' && next) {
        if (multiPageSupported) {
          window.location.href = next.file;
        } else {
          navigateTo(next.file);
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [multiPageSupported, navigateTo, next, prev]);

  const toggleBookmark = () => {
    if (!currentPage) return;
    if (bookmark && bookmark.file === currentPage.file) {
      safeRemove(STORAGE_BOOKMARK);
      setBookmark(null);
      showToast('Закладка снята');
      return;
    }
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docH > 0 ? Math.max(0, Math.min(1, window.scrollY / docH)) : 0;
    const nextBm: SavedBookmark = {
      file: currentPage.file,
      title: currentPage.shortTitle,
      ratio: Number(ratio.toFixed(3)),
      savedAt: Date.now()
    };
    safeSet(STORAGE_BOOKMARK, JSON.stringify(nextBm));
    setBookmark(nextBm);
    showToast('Закладка сохранена');
  };

  const readChapterCount = useMemo(
    () => readSlugs.filter((s) => s !== 'personazhi' && s !== 'o-piese' && s !== 'oglavlenie').length,
    [readSlugs]
  );

  const isBookmarkedHere = Boolean(currentPage && bookmark && bookmark.file === currentPage.file);

  return (
    <div className="app-shell">
      <div className="reading-progress-track" aria-hidden="true">
        <div className="reading-progress-fill" style={{ width: `${scrollPct.toFixed(1)}%` }} />
      </div>

      <header className="site-header">
        <div className="header-inner">
          <div className="brand-group">
            <a
              className="brand-link"
              href="oglavlenie.html"
              onClick={(e) => navigateTo('oglavlenie.html', e)}
            >
              <svg className="brand-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
              <span>Школа злословия</span>
            </a>
            <nav className="header-nav" aria-label="Разделы издания">
              <a
                href="oglavlenie.html"
                aria-current={activeSlug === 'oglavlenie' ? 'page' : undefined}
                onClick={(e) => navigateTo('oglavlenie.html', e)}
              >
                Оглавление
              </a>
              <a
                href="personazhi.html"
                aria-current={activeSlug === 'personazhi' ? 'page' : undefined}
                onClick={(e) => navigateTo('personazhi.html', e)}
              >
                Герои и места
              </a>
              <a
                href="o-piese.html"
                aria-current={activeSlug === 'o-piese' ? 'page' : undefined}
                onClick={(e) => navigateTo('o-piese.html', e)}
              >
                О пьесе
              </a>
            </nav>
          </div>

          <div className="header-controls">
            {currentPage?.order && (
              <span className="page-counter" aria-label="Положение в книге">
                {currentPage.order} / {currentPage.totalChapters}
              </span>
            )}
            <button
              type="button"
              className="ctrl-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Открыть содержание"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="14" y2="17" />
              </svg>
              <span className="ctrl-label">Содержание</span>
            </button>

            {currentPage?.isReadingPage && (
              <button
                type="button"
                className={`ctrl-btn ${isBookmarkedHere ? 'is-active' : ''}`}
                onClick={toggleBookmark}
                aria-pressed={isBookmarkedHere}
                title="Сохранить закладку"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                </svg>
                <span className="ctrl-label">{isBookmarkedHere ? 'В закладках' : 'Закладка'}</span>
              </button>
            )}

            <div className="font-group" role="group" aria-label="Размер шрифта">
              <button
                type="button"
                className="font-btn"
                onClick={() => setFontSize((s) => Math.max(15, s - 1))}
                title="Уменьшить шрифт"
                aria-label="Уменьшить шрифт"
              >
                A−
              </button>
              <button
                type="button"
                className="font-btn"
                onClick={() => setFontSize((s) => Math.min(23, s + 1))}
                title="Увеличить шрифт"
                aria-label="Увеличить шрифт"
              >
                A+
              </button>
            </div>

            <div className="theme-pills" role="group" aria-label="Тема чтения">
              {(['light', 'sepia', 'dark'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={`theme-dot ${theme === mode ? 'is-active' : ''}`}
                  data-set-theme={mode}
                  onClick={() => setTheme(mode)}
                  aria-pressed={theme === mode}
                  title={mode === 'light' ? 'Светлая бумага' : mode === 'sepia' ? 'Тёплая сепия' : 'Ночной режим'}
                >
                  А
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <div
        className={`drawer-backdrop ${drawerOpen ? 'is-open' : ''}`}
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        className={`toc-drawer ${drawerOpen ? 'is-open' : ''}`}
        aria-hidden={!drawerOpen}
        aria-label="Содержание издания"
      >
        <div className="drawer-head">
          <h2 className="drawer-title">Содержание</h2>
          <button
            type="button"
            className="drawer-close"
            onClick={() => setDrawerOpen(false)}
            aria-label="Закрыть содержание"
          >
            &times;
          </button>
        </div>
        <div className="drawer-body">
          <p className="drawer-group-label">Издание</p>
          <ul className="drawer-links">
            <li>
              <a
                className={`drawer-link ${activeSlug === 'oglavlenie' ? 'is-current' : ''}`}
                href="oglavlenie.html"
                onClick={(e) => navigateTo('oglavlenie.html', e)}
              >
                <span>Обложка и оглавление</span>
                <span className="drawer-status">главная</span>
              </a>
            </li>
          </ul>
          {TOC_GROUPS.map((group) => (
            <div key={group.id}>
              <p className="drawer-group-label">{group.title}</p>
              <ul className="drawer-links">
                {group.slugs.map((slug) => {
                  const item = PAGE_META_MAP[slug];
                  if (!item) return null;
                  const isRead = readSlugs.includes(item.slug);
                  return (
                    <li key={item.slug}>
                      <a
                        className={`drawer-link ${activeSlug === item.slug ? 'is-current' : ''} ${isRead ? 'is-read' : ''}`}
                        href={item.file}
                        onClick={(e) => navigateTo(item.file, e)}
                      >
                        <span>{item.shortTitle}</span>
                        <span className="drawer-status">{isRead ? '✓ ' : ''}{item.readingTime}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </aside>

      {!currentPage ? (
        <main className="page-main">
          <section className="cover-hero">
            <div>
              <p className="cover-author">Ричард Бринсли Шеридан · 1777</p>
              <h1 className="cover-title">Школа злословия</h1>
              <p className="cover-lead">
                Комедия нравов в пяти действиях: от утренней фабрики слухов в уборной леди Снируэлл до аукциона фамильных портретов и знаменитой сцены у ширмы — семнадцать разделов чтения, словарь говорящих имён, интерактивные примечания, закладки и три спокойные темы для глаз.
              </p>
              <blockquote className="cover-quote">
                <p>«Кому нужна школа злословия? О, право же, не нашему свету: в этом искусстве каждый в Лондоне — уже магистр без наставника!»</p>
              </blockquote>
              <div className="cover-actions">
                <a
                  className="btn-primary"
                  href="prolog.html"
                  onClick={(e) => navigateTo('prolog.html', e)}
                >
                  Начать чтение →
                </a>
                <a
                  className="btn-secondary"
                  href="personazhi.html"
                  onClick={(e) => navigateTo('personazhi.html', e)}
                >
                  Герои и места
                </a>
                <a
                  className="btn-secondary"
                  href="o-piese.html"
                  onClick={(e) => navigateTo('o-piese.html', e)}
                >
                  О пьесе
                </a>
              </div>
              {bookmark && (
                <a
                  className="bookmark-resume"
                  href={`${bookmark.file}?resume=1`}
                  onClick={(e) => navigateTo(`${bookmark.file}?resume=1`, e)}
                >
                  <span>Продолжить с закладки:</span>
                  <strong>
                    {bookmark.title}
                    {bookmark.ratio > 0.03 ? ` (${Math.round(bookmark.ratio * 100)}%)` : ''}
                  </strong>
                  <span>→</span>
                </a>
              )}
              <div className="cover-stats">
                <span>
                  Прочитано разделов: {Math.min(readChapterCount, TOTAL_READING_CHAPTERS)} из{' '}
                  {TOTAL_READING_CHAPTERS}
                </span>
                <span>·</span>
                <span>Перелистывание клавишами ← и →</span>
              </div>
            </div>

            <figure className="cover-illustration">
              <div dangerouslySetInnerHTML={{ __html: HERO_SVG_HTML }} />
              <figcaption className="cover-caption">
                Театр Друри-Лейн, ширма в библиотеке Джозефа и перо сатирика (1777)
              </figcaption>
            </figure>
          </section>

          <section className="toc-section" id="toc" aria-label="Оглавление комедии">
            {TOC_GROUPS.map((group) => (
              <section key={group.id} className="toc-group" data-group={group.id}>
                <h2 className="toc-group-title">
                  <span>{group.title}</span>
                  <span className="toc-group-sub">{group.subtitle}</span>
                </h2>
                <ol className="toc-list">
                  {group.slugs.map((slug) => {
                    const meta = PAGE_META_MAP[slug];
                    if (!meta) return null;
                    const isRead = readSlugs.includes(meta.slug);
                    return (
                      <li key={meta.slug}>
                        <a
                          className={`toc-card ${isRead ? 'is-read' : ''}`}
                          href={meta.file}
                          onClick={(e) => navigateTo(meta.file, e)}
                        >
                          <div>
                            <div className="toc-card-head">
                              <span className="toc-tag">{meta.tag}</span>
                              <span className="toc-read-badge">✓ прочитано</span>
                            </div>
                            <span className="toc-card-title">{meta.title}</span>
                            <span className="toc-card-desc">{meta.summary}</span>
                          </div>
                          <div className="toc-card-meta">
                            <span>{meta.order ? `Часть ${meta.order}` : 'справочник'}</span>
                            <span>{meta.readingTime}</span>
                          </div>
                        </a>
                      </li>
                    );
                  })}
                </ol>
              </section>
            ))}

            <p className="toc-footnote">
              Разделение на сцены следует авторскому построению пятиактной комедии и дополнено прологом Дэвида Гаррика, эпилогом Джорджа Колмана, примечаниями к реалиям георгианского Лондона и разбором каждой сцены на полях.
            </p>
          </section>
        </main>
      ) : (
        <main className="page-main">
          <article className="reader-article">
            <header className="article-header">
              <nav className="article-breadcrumb" aria-label="Путь чтения">
                <a href="oglavlenie.html" onClick={(e) => navigateTo('oglavlenie.html', e)}>
                  Оглавление
                </a>
                <span aria-hidden="true">/</span>
                <span>{currentPage.eyebrow}</span>
              </nav>
              <p className="article-eyebrow">{currentPage.eyebrow}</p>
              <h1 className="article-title">{currentPage.title}</h1>
              {(currentPage.setting || (currentPage.characters && currentPage.characters.length > 0)) && (
                <div className="scene-meta-box">
                  {currentPage.setting && (
                    <div className="scene-meta-row">
                      <span className="scene-meta-label">Место действия:</span>
                      <span className="scene-meta-value">{currentPage.setting}</span>
                    </div>
                  )}
                  {currentPage.characters && currentPage.characters.length > 0 && (
                    <div className="scene-meta-row">
                      <span className="scene-meta-label">В сцене действуют:</span>
                      <div className="character-chips">
                        {currentPage.characters.map((ch) => (
                          <a
                            key={ch.id}
                            className="char-chip"
                            href={`personazhi.html#${ch.id}`}
                            onClick={(e) => navigateTo(`personazhi.html#${ch.id}`, e)}
                          >
                            {ch.name}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="scene-meta-row">
                    <span className="scene-meta-label">Время чтения:</span>
                    <span className="scene-meta-value">~{currentPage.readingTime}</span>
                  </div>
                </div>
              )}
            </header>

            <div
              ref={articleBodyRef}
              className="article-body"
              onClick={handleBodyClick}
              dangerouslySetInnerHTML={{ __html: currentPage.bodyHtml }}
            />

            {currentPage.footnotes && currentPage.footnotes.length > 0 && (
              <section className="footnotes-section" aria-label="Примечания к сцене">
                <h2 className="footnotes-title">Примечания к сцене</h2>
                <ol className="footnotes-list">
                  {currentPage.footnotes.map((note, idx) => (
                    <li
                      key={idx}
                      id={`fn-note-${idx + 1}`}
                      dangerouslySetInnerHTML={{ __html: note }}
                    />
                  ))}
                </ol>
              </section>
            )}

            <nav className="chapter-nav" aria-label="Переход между сценами">
              {prev ? (
                <a
                  className="chapter-nav-card is-prev"
                  href={prev.file}
                  onClick={(e) => navigateTo(prev.file, e)}
                >
                  <span className="chapter-nav-dir">← Назад</span>
                  <span className="chapter-nav-title">{prev.shortTitle}</span>
                  <span className="chapter-nav-sub">{prev.eyebrow}</span>
                </a>
              ) : (
                <span className="chapter-nav-card is-prev is-empty" aria-hidden="true" />
              )}

              {next ? (
                <a
                  className="chapter-nav-card is-next"
                  href={next.file}
                  onClick={(e) => navigateTo(next.file, e)}
                >
                  <span className="chapter-nav-dir">Далее →</span>
                  <span className="chapter-nav-title">{next.shortTitle}</span>
                  <span className="chapter-nav-sub">{next.eyebrow}</span>
                </a>
              ) : (
                <a
                  className="chapter-nav-card is-next"
                  href="oglavlenie.html"
                  onClick={(e) => navigateTo('oglavlenie.html', e)}
                >
                  <span className="chapter-nav-dir">К началу →</span>
                  <span className="chapter-nav-title">Оглавление</span>
                  <span className="chapter-nav-sub">Вернуться на главную страницу</span>
                </a>
              )}
            </nav>
          </article>
        </main>
      )}

      <footer className="site-footer">
        <div className="footer-inner">
          <p>
            <strong>«Школа злословия»</strong> (<em>The School for Scandal</em>) — Ричард Бринсли Шеридан, 1777. Полное читальное издание комедии в пяти действиях с прологом, эпилогом, заметками на полях и справочником действующих лиц.
          </p>
          <p>
            Оригинальный английский текст находится в общественном достоянии; представленное издание включает живое русское литературное переложение сцен, исторический комментарий и аппарат примечаний. Выбранная тема оформления, размер шрифта и закладка сохраняются локально в вашем браузере.
          </p>
          <nav className="footer-nav" aria-label="Навигация в подвале">
            <a href="oglavlenie.html" onClick={(e) => navigateTo('oglavlenie.html', e)}>
              Оглавление
            </a>
            <a href="prolog.html" onClick={(e) => navigateTo('prolog.html', e)}>
              Начало чтения
            </a>
            <a href="dejstvie-4-3.html" onClick={(e) => navigateTo('dejstvie-4-3.html', e)}>
              Сцена с ширмой
            </a>
            <a href="personazhi.html" onClick={(e) => navigateTo('personazhi.html', e)}>
              Герои и места
            </a>
            <a href="o-piese.html" onClick={(e) => navigateTo('o-piese.html', e)}>
              О пьесе
            </a>
          </nav>
        </div>
      </footer>

      {popover && (
        <div
          id="fn-popover"
          className="fn-popover is-visible"
          style={{ left: `${popover.left}px`, top: `${popover.top}px` }}
          role="dialog"
          aria-live="polite"
        >
          <div className="fn-popover-head">
            <span className="fn-popover-title">Примечание {popover.num}</span>
            <button
              type="button"
              className="fn-popover-close"
              onClick={() => setPopover(null)}
              aria-label="Закрыть примечание"
            >
              &times;
            </button>
          </div>
          <div className="fn-popover-body" dangerouslySetInnerHTML={{ __html: popover.html }} />
        </div>
      )}

      <div className={`reader-toast ${toastMsg ? 'is-visible' : ''}`} role="status" aria-live="polite">
        {toastMsg}
      </div>
    </div>
  );
}

export default App;
