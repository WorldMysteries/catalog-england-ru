import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { PAGES } from "../data/content";

export type Theme = "light" | "dark" | "sepia";

export interface Bookmark {
  page: string;
  title: string;
  ts: number;
}

interface ReaderState {
  page: string;
  navigate: (page: string) => void;
  theme: Theme;
  setTheme: (t: Theme) => void;
  fontSize: number;
  setFontSize: (n: number) => void;
  bookmarks: Bookmark[];
  toggleBookmark: (page: string) => void;
  isBookmarked: (page: string) => boolean;
  pageIndex: number;
  prevPage: string | null;
  nextPage: string | null;
}

const ReaderContext = createContext<ReaderState | null>(null);

function parseHash(): string {
  const h = window.location.hash.replace(/^#\/?/, "");
  return PAGES.some((p) => p.id === h) ? h : "index";
}

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

export function ReaderProvider({ children }: { children: ReactNode }) {
  const [page, setPage] = useState<string>(() => parseHash());
  const [theme, setTheme] = useState<Theme>(() => load("ozymandias-theme", "light"));
  const [fontSize, setFontSize] = useState<number>(() => load("ozymandias-fontsize", 19));
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(() =>
    load("ozymandias-bookmarks", [])
  );

  useEffect(() => {
    const onHash = () => {
      setPage(parseHash());
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    save("ozymandias-theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.setProperty("--reader-size", `${fontSize}px`);
    save("ozymandias-fontsize", fontSize);
  }, [fontSize]);

  const navigate = useCallback((next: string) => {
    if (next === parseHash()) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    window.location.hash = `#/${next}`;
  }, []);

  const toggleBookmark = useCallback(
    (p: string) => {
      setBookmarks((prev) => {
        const exists = prev.some((b) => b.page === p);
        const next = exists
          ? prev.filter((b) => b.page !== p)
          : [...prev, { page: p, title: PAGES.find((x) => x.id === p)?.title ?? p, ts: Date.now() }];
        save("ozymandias-bookmarks", next);
        return next;
      });
    },
    []
  );

  const isBookmarked = useCallback(
    (p: string) => bookmarks.some((b) => b.page === p),
    [bookmarks]
  );

  const pageIndex = Math.max(
    0,
    PAGES.findIndex((p) => p.id === page)
  );

  const value = useMemo<ReaderState>(
    () => ({
      page,
      navigate,
      theme,
      setTheme,
      fontSize,
      setFontSize,
      bookmarks,
      toggleBookmark,
      isBookmarked,
      pageIndex,
      prevPage: pageIndex > 0 ? PAGES[pageIndex - 1].id : null,
      nextPage: pageIndex < PAGES.length - 1 ? PAGES[pageIndex + 1].id : null,
    }),
    [page, navigate, theme, fontSize, bookmarks, toggleBookmark, isBookmarked, pageIndex]
  );

  return <ReaderContext.Provider value={value}>{children}</ReaderContext.Provider>;
}

export function useReader(): ReaderState {
  const ctx = useContext(ReaderContext);
  if (!ctx) throw new Error("useReader must be used within ReaderProvider");
  return ctx;
}
