import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  Copy,
  Minus,
  Plus,
} from "lucide-react";
import { PAGES } from "../data/content";
import { useReader } from "../context/ReaderContext";

/* ------------------------- Лента прогресса ------------------------- */

export function ProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      setProgress(max > 0 ? Math.min(1, el.scrollTop / max) : 0);
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="fixed inset-x-0 top-0 z-[60] h-[3px] bg-transparent no-print">
      <div
        className="h-full bg-accent transition-[width] duration-150 ease-out"
        style={{ width: `${progress * 100}%` }}
      />
    </div>
  );
}

/* --------------------------- Орнамент ------------------------------ */

export function Ornament({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden>
      <span className="h-px w-16 bg-line sm:w-24" />
      <span className="block h-2 w-2 rotate-45 bg-accent" />
      <span className="h-px w-16 bg-line sm:w-24" />
    </div>
  );
}

/* ------------------------ Шапка издания ---------------------------- */

export function Header() {
  const { page, navigate, theme, setTheme, bookmarks } = useReader();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [page]);

  const themes: { id: "light" | "dark" | "sepia"; label: string }[] = [
    { id: "light", label: "Пергамент" },
    { id: "dark", label: "Ночь" },
    { id: "sepia", label: "Сепия" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/85 backdrop-blur-md no-print">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Бренд */}
        <button
          onClick={() => navigate("index")}
          className="group flex items-center gap-3 text-left"
          aria-label="Озимандия — на главную"
        >
          <span className="flex h-10 w-10 items-center justify-center border border-accent/60 font-display text-lg font-bold text-accent transition-colors group-hover:bg-accent group-hover:text-paper">
            О
          </span>
          <span className="leading-tight">
            <span className="block font-display text-lg font-bold tracking-wide sm:text-xl">
              Озимандия
            </span>
            <span className="block font-sans text-[11px] uppercase tracking-[0.18em] text-muted">
              Перси Биши Шелли
            </span>
          </span>
        </button>

        {/* Навигация — десктоп */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Разделы издания">
          {PAGES.slice(1, 6).map((p) => (
            <button
              key={p.id}
              onClick={() => navigate(p.id)}
              className={`px-3 py-2 font-sans text-sm transition-colors ${
                page === p.id
                  ? "text-accent underline decoration-accent/50 underline-offset-8"
                  : "text-muted hover:text-ink"
              }`}
            >
              {p.title}
            </button>
          ))}
          <button
            onClick={() => navigate("facts")}
            className={`px-3 py-2 font-sans text-sm transition-colors ${
              page === "facts" ? "text-accent underline decoration-accent/50 underline-offset-8" : "text-muted hover:text-ink"
            }`}
          >
            Наследие
          </button>
        </nav>

        {/* Правая часть */}
        <div className="flex items-center gap-2">
          {/* Темы */}
          <div className="hidden items-center gap-1 rounded-full border border-line p-1 sm:flex" role="group" aria-label="Тема оформления">
            {themes.map((t) => (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                title={t.label}
                aria-label={`Тема: ${t.label}`}
                className={`h-6 w-6 rounded-full border transition-all ${
                  theme === t.id
                    ? "border-accent bg-accent"
                    : "border-line bg-transparent hover:border-accent/60"
                }`}
              />
            ))}
          </div>

          {/* Закладки */}
          <button
            onClick={() => navigate("about")}
            title={bookmarks.length ? `Закладок: ${bookmarks.length}` : "Закладки"}
            aria-label="Закладки"
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-accent hover:text-accent"
          >
            <Bookmark className="h-4 w-4" />
            {bookmarks.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-accent font-sans text-[10px] font-bold text-paper">
                {bookmarks.length}
              </span>
            )}
          </button>

          {/* Меню — мобильное */}
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-accent hover:text-accent lg:hidden"
            aria-label="Меню"
            aria-expanded={menuOpen}
          >
            <BookOpen className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Мобильное меню */}
      {menuOpen && (
        <nav className="fade-in border-t border-line bg-paper px-4 py-3 lg:hidden" aria-label="Мобильная навигация">
          <div className="mx-auto grid max-w-6xl gap-1">
            {PAGES.map((p) => (
              <button
                key={p.id}
                onClick={() => navigate(p.id)}
                className={`flex items-center gap-3 rounded px-3 py-2.5 text-left font-sans text-sm transition-colors ${
                  page === p.id ? "bg-accent-soft text-accent" : "text-muted hover:text-ink"
                }`}
              >
                <span className="font-display text-xs font-bold text-accent/70">{p.num}</span>
                {p.title}
              </button>
            ))}
            <div className="mt-2 flex items-center gap-2 border-t border-line pt-3">
              <span className="font-sans text-xs uppercase tracking-widest text-muted">Тема:</span>
              {themes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id)}
                  className={`rounded-full border px-3 py-1.5 font-sans text-xs transition-colors ${
                    theme === t.id ? "border-accent bg-accent text-paper" : "border-line text-muted"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}

/* --------------------------- Подвал ------------------------------- */

export function Footer() {
  const { navigate } = useReader();
  return (
    <footer className="mt-20 border-t border-line bg-card/60 no-print">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Ornament className="mb-8" />
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <p className="font-display text-xl font-bold">Озимандия</p>
            <p className="mt-2 font-sans text-sm leading-relaxed text-muted">
              Многостраничное издание сонета Перси Биши Шелли (1792–1822). Текст стихотворения,
              биография, разбор, переводы, контекст и наследие.
            </p>
          </div>
          <nav aria-label="Содержание">
            <p className="font-sans text-xs uppercase tracking-[0.2em] text-muted">Содержание</p>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
              {PAGES.map((p) => (
                <li key={p.id}>
                  <button
                    onClick={() => navigate(p.id)}
                    className="font-sans text-sm text-muted transition-colors hover:text-accent"
                  >
                    {p.num}. {p.title}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="font-sans text-xs uppercase tracking-[0.2em] text-muted">Колophon</p>
            <p className="mt-3 font-sans text-sm leading-relaxed text-muted">
              Оригинал сонета и перевод К. Д. Бальмонта находятся в общественном достоянии.
              Тексты издания сверены с Викитекой, LitCharts и SparkNotes. Темы оформления,
              размер шрифта и закладки сохраняются в вашем браузере.
            </p>
          </div>
        </div>
        <p className="mt-10 text-center font-sans text-xs text-muted">
          «Взгляните на мои дела — и отчайтесь» · Издание для чтения · 1817–2026
        </p>
      </div>
    </footer>
  );
}

/* --------------------- Оболочка страницы --------------------------- */

export function PageShell({
  pageId,
  children,
}: {
  pageId: string;
  children: ReactNode;
}) {
  const { navigate, prevPage, nextPage, toggleBookmark, isBookmarked } = useReader();
  const info = PAGES.find((p) => p.id === pageId)!;
  const prev = prevPage ? PAGES.find((p) => p.id === prevPage) : null;
  const next = nextPage ? PAGES.find((p) => p.id === nextPage) : null;
  const marked = isBookmarked(pageId);

  return (
    <div className="page-enter">
      {/* Заголовок страницы */}
      <div className="mx-auto max-w-3xl px-4 pt-12 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <p className="font-sans text-xs uppercase tracking-[0.25em] text-muted">
            Страница {info.num} из {PAGES.length}
          </p>
          <button
            onClick={() => toggleBookmark(pageId)}
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 font-sans text-xs transition-colors no-print ${
              marked
                ? "border-accent bg-accent text-paper"
                : "border-line text-muted hover:border-accent hover:text-accent"
            }`}
            aria-pressed={marked}
          >
            {marked ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
            {marked ? "В закладках" : "Закладка"}
          </button>
        </div>
        <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">{info.title}</h1>
        <p className="mt-2 font-serif text-lg italic text-muted">{info.subtitle}</p>
        <Ornament className="mt-8 justify-start" />
      </div>

      <div className="mx-auto max-w-3xl px-4 sm:px-6">{children}</div>

      {/* Навигация по страницам */}
      <div className="mx-auto mt-16 max-w-3xl px-4 sm:px-6 no-print">
        <div className="grid grid-cols-2 gap-4 border-t border-line pt-8">
          {prev ? (
            <button
              onClick={() => navigate(prev.id)}
              className="group text-left"
            >
              <span className="flex items-center gap-2 font-sans text-xs uppercase tracking-widest text-muted">
                <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
                Назад
              </span>
              <span className="mt-1 block font-display text-lg font-bold text-ink transition-colors group-hover:text-accent">
                {prev.title}
              </span>
            </button>
          ) : (
            <span />
          )}
          {next && (
            <button
              onClick={() => navigate(next.id)}
              className="group text-right"
            >
              <span className="flex items-center justify-end gap-2 font-sans text-xs uppercase tracking-widest text-muted">
                Далее
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
              <span className="mt-1 block font-display text-lg font-bold text-ink transition-colors group-hover:text-accent">
                {next.title}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------ Панель читателя -------------------------- */

export function ReaderControls({ copyText }: { copyText?: string }) {
  const { fontSize, setFontSize, theme, setTheme } = useReader();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (!copyText) return;
    try {
      await navigator.clipboard.writeText(copyText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 no-print" role="group" aria-label="Настройки чтения">
      <div className="flex items-center rounded-full border border-line">
        <button
          onClick={() => setFontSize(Math.max(15, fontSize - 1))}
          className="flex h-9 w-9 items-center justify-center text-muted transition-colors hover:text-accent"
          aria-label="Уменьшить шрифт"
        >
          <Minus className="h-4 w-4" />
        </button>
        <span className="w-10 text-center font-sans text-sm text-muted" aria-live="polite">
          {fontSize}
        </span>
        <button
          onClick={() => setFontSize(Math.min(26, fontSize + 1))}
          className="flex h-9 w-9 items-center justify-center text-muted transition-colors hover:text-accent"
          aria-label="Увеличить шрифт"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-center gap-1 rounded-full border border-line p-1" role="group" aria-label="Тема оформления">
        {(
          [
            { id: "light", label: "Пергамент" },
            { id: "dark", label: "Ночь" },
            { id: "sepia", label: "Сепия" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setTheme(t.id)}
            className={`rounded-full px-3 py-1.5 font-sans text-xs transition-colors ${
              theme === t.id ? "bg-accent text-paper" : "text-muted hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {copyText && (
        <button
          onClick={copy}
          className="flex items-center gap-2 rounded-full border border-line px-4 py-2 font-sans text-xs text-muted transition-colors hover:border-accent hover:text-accent"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Скопировано" : "Копировать текст"}
        </button>
      )}
    </div>
  );
}
