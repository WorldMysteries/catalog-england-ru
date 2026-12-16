import { useEffect, useMemo, useState, useCallback } from "react";
import { scenes, actsMeta, characters, malapropisms } from "./data/book";
import {
  BookOpen, Bookmark, BookmarkCheck, ChevronLeft, ChevronRight, Clock, Home,
  Menu, Moon, Printer, Search, Share2, Sun, Coffee, Users, Info, Check, X,
  ArrowRight, Sparkles, MapPin, Feather, Award, List, Eye
} from "lucide-react";

type Theme = "paper" | "sepia" | "night";
type Route = { view: "home" | "read" | "characters" | "about"; slug?: string };

function parseHash(): Route {
  const h = window.location.hash.replace(/^#\/?/, "");
  if (!h || h === "") return { view: "home" };
  if (h === "characters") return { view: "characters" };
  if (h === "about") return { view: "about" };
  if (h.startsWith("read/")) return { view: "read", slug: h.replace("read/", "") };
  // direct slug like a1s1
  if (scenes.some(s => s.slug === h)) return { view: "read", slug: h };
  return { view: "home" };
}

function load<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
function save(key: string, val: unknown) { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }

export default function App() {
  const [route, setRoute] = useState<Route>(() => parseHash());
  const [theme, setTheme] = useState<Theme>(() => load("rivals:theme", "paper"));
  const [fontSize, setFontSize] = useState<number>(() => load("rivals:font", 19));
  const [read, setRead] = useState<string[]>(() => load("rivals:read", []));
  const [bookmarks, setBookmarks] = useState<string[]>(() => load("rivals:bookmarks", []));
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [scrollPct, setScrollPct] = useState(0);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const onHash = () => { setRoute(parseHash()); window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }); setSidebarOpen(false); };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => { document.documentElement.setAttribute("data-theme", theme); save("rivals:theme", theme); }, [theme]);
  useEffect(() => { save("rivals:font", fontSize); }, [fontSize]);
  useEffect(() => { save("rivals:read", read); }, [read]);
  useEffect(() => { save("rivals:bookmarks", bookmarks); }, [bookmarks]);

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement;
      const total = el.scrollHeight - el.clientHeight;
      setScrollPct(total > 0 ? Math.round((el.scrollTop / total) * 100) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [route]);

  const currentScene = route.view === "read" ? scenes.find(s => s.slug === route.slug) : undefined;
  const currentIdx = currentScene ? scenes.findIndex(s => s.slug === currentScene.slug) : -1;
  const prevScene = currentIdx > 0 ? scenes[currentIdx - 1] : undefined;
  const nextScene = currentIdx >= 0 && currentIdx < scenes.length - 1 ? scenes[currentIdx + 1] : undefined;

  useEffect(() => {
    if (currentScene && !read.includes(currentScene.slug)) {
      const t = setTimeout(() => setRead(r => [...r, currentScene.slug]), 1200);
      return () => clearTimeout(t);
    }
  }, [currentScene?.slug]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (route.view !== "read") return;
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.key === "ArrowRight" && nextScene) window.location.hash = `#/read/${nextScene.slug}`;
      if (e.key === "ArrowLeft" && prevScene) window.location.hash = `#/read/${prevScene.slug}`;
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [route, prevScene, nextScene]);

  const showToast = useCallback((msg: string) => { setToast(msg); setTimeout(() => setToast(""), 2200); }, []);

  const toggleBookmark = (slug: string) => {
    setBookmarks(b => b.includes(slug) ? b.filter(x => x !== slug) : [...b, slug]);
    showToast(bookmarks.includes(slug) ? "Закладка убрана" : "Добавлено в закладки");
  };

  const progress = Math.round((read.length / scenes.length) * 100);
  const lastRead = (read.length ? scenes.find(s => s.slug === read[read.length - 1]) : scenes[0]) || scenes[0];

  const filteredScenes = useMemo(() => {
    if (!search.trim()) return scenes;
    const q = search.toLowerCase();
    return scenes.filter(s => s.title.toLowerCase().includes(q) || s.place.toLowerCase().includes(q) || s.characters.join(" ").toLowerCase().includes(q));
  }, [search]);

  const go = (hash: string) => { window.location.hash = hash; };

  return (
    <div className="min-h-screen paper-bg" style={{ ["--read-size" as any]: `${fontSize}px` }}>
      {/* Progress bar */}
      <div className="fixed top-0 left-0 right-0 z-[60] h-1 bg-black/10">
        <div className="h-full bg-accent transition-all duration-300" style={{ width: `${scrollPct}%` }} />
      </div>

      {/* Header */}
      <header className="sticky top-1 z-50 border-b line-color backdrop-blur-md" style={{ background: "color-mix(in srgb, var(--paper) 88%, transparent)" }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between gap-3">
            <button onClick={() => go("#/")} className="flex items-center gap-3 text-left">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-white shadow-lg shadow-black/10">
                <BookOpen className="h-5 w-5" />
              </span>
              <span className="leading-tight">
                <span className="font-display block text-lg font-black tracking-tight">Соперники</span>
                <span className="font-ui block text-[11px] font-medium uppercase tracking-[0.18em] text-muted">Шеридан · 1775 · Бат</span>
              </span>
            </button>

            <nav className="font-ui hidden items-center gap-1 text-sm font-medium md:flex">
              <button onClick={() => go("#/")} className={`rounded-full px-4 py-2 transition ${route.view === "home" ? "bg-accent text-white" : "hover:bg-black/5"}`}><Home className="mr-1.5 inline h-4 w-4" />Главная</button>
              <button onClick={() => go(`#/read/${lastRead.slug}`)} className={`rounded-full px-4 py-2 transition ${route.view === "read" ? "bg-accent text-white" : "hover:bg-black/5"}`}><BookOpen className="mr-1.5 inline h-4 w-4" />Читать</button>
              <button onClick={() => go("#/characters")} className={`rounded-full px-4 py-2 transition ${route.view === "characters" ? "bg-accent text-white" : "hover:bg-black/5"}`}><Users className="mr-1.5 inline h-4 w-4" />Герои</button>
              <button onClick={() => go("#/about")} className={`rounded-full px-4 py-2 transition ${route.view === "about" ? "bg-accent text-white" : "hover:bg-black/5"}`}><Info className="mr-1.5 inline h-4 w-4" />О пьесе</button>
            </nav>

            <div className="flex items-center gap-2">
              <div className="font-ui hidden items-center gap-1 rounded-full border line-color p-1 sm:flex">
                <button onClick={() => setTheme("paper")} title="Светлая тема" className={`rounded-full p-2 ${theme === "paper" ? "bg-accent text-white" : ""}`}><Sun className="h-4 w-4" /></button>
                <button onClick={() => setTheme("sepia")} title="Сепия" className={`rounded-full p-2 ${theme === "sepia" ? "bg-accent text-white" : ""}`}><Coffee className="h-4 w-4" /></button>
                <button onClick={() => setTheme("night")} title="Ночная тема" className={`rounded-full p-2 ${theme === "night" ? "bg-accent text-white" : ""}`}><Moon className="h-4 w-4" /></button>
              </div>
              <button onClick={() => setSidebarOpen(true)} className="font-ui flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-black/10 lg:hidden">
                <Menu className="h-4 w-4" /> Оглавление
              </button>
              <button onClick={() => setSidebarOpen(true)} className="font-ui hidden items-center gap-2 rounded-full border line-color px-4 py-2 text-sm font-semibold lg:flex">
                <List className="h-4 w-4" /> Оглавление
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex gap-8">
          {/* Sidebar TOC */}
          <aside className={`fixed inset-y-0 left-0 z-[70] w-[320px] shrink-0 overflow-y-auto border-r line-color p-5 transition-transform lg:sticky lg:top-[65px] lg:h-[calc(100vh-65px)] lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`} style={{ background: "var(--paper)" }}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-black">Оглавление</h2>
              <button onClick={() => setSidebarOpen(false)} className="rounded-full border line-color p-2 lg:hidden"><X className="h-4 w-4" /></button>
            </div>
            <div className="font-ui mb-4">
              <div className="mb-1.5 flex justify-between text-xs font-semibold uppercase tracking-wider text-muted"><span>Прочитано</span><span>{read.length} из {scenes.length} · {progress}%</span></div>
              <div className="h-2 overflow-hidden rounded-full bg-black/10"><div className="h-full bg-accent transition-all" style={{ width: `${progress}%` }} /></div>
            </div>
            <div className="font-ui relative mb-4">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Найти сцену или героя…" className="w-full rounded-full border line-color bg-transparent py-2.5 pl-9 pr-4 text-sm outline-none focus:border-accent" />
            </div>

            <button onClick={() => go("#/read/prolog")} className={`mb-2 w-full rounded-2xl border p-3 text-left transition ${currentScene?.slug === "prolog" ? "border-accent bg-accent text-white" : "line-color card-bg hover:border-accent"}`}>
              <span className="font-ui text-[11px] font-bold uppercase tracking-widest opacity-70">Вступление</span>
              <span className="font-display block text-base font-bold leading-snug">Пролог и предисловие</span>
              <span className="font-ui mt-1 block text-xs opacity-70">Лондон — Бат, 1775</span>
            </button>

            {actsMeta.map(act => (
              <div key={act.n} className="mb-4">
                <div className="font-ui mb-2 flex items-baseline gap-2 px-1">
                  <span className="font-display text-2xl font-black text-accent">{act.n}</span>
                  <span className="text-sm font-bold">Акт {act.n} · {act.title}</span>
                </div>
                <div className="space-y-1.5">
                  {filteredScenes.filter(s => s.act === act.n).map(s => {
                    const isRead = read.includes(s.slug);
                    const isCurrent = currentScene?.slug === s.slug;
                    const isBookmarked = bookmarks.includes(s.slug);
                    return (
                      <button key={s.slug} onClick={() => go(`#/read/${s.slug}`)} className={`group w-full rounded-2xl border p-3 text-left transition ${isCurrent ? "border-accent bg-accent text-white shadow-lg" : "line-color card-bg hover:border-accent"}`}>
                        <span className="font-ui flex items-center justify-between text-[11px] font-bold uppercase tracking-wider opacity-70">
                          <span>Сцена {s.sceneNo} · {s.place}</span>
                          <span className="flex items-center gap-1">
                            {isBookmarked && <BookmarkCheck className="h-3.5 w-3.5" />}
                            {isRead && <Check className="h-3.5 w-3.5" />}
                          </span>
                        </span>
                        <span className="font-display mt-0.5 block text-[15px] font-bold leading-snug">{s.title}</span>
                        <span className="font-ui mt-1 block text-xs opacity-70">{s.characters.slice(0, 2).join(", ")}{s.characters.length > 2 ? "…" : ""}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="mt-6 space-y-2">
              <button onClick={() => go("#/characters")} className="font-ui flex w-full items-center gap-3 rounded-2xl border line-color card-bg p-3 text-left hover:border-accent"><Users className="h-5 w-5 text-accent" /><span><span className="block text-sm font-bold">Герои и словарь</span><span className="block text-xs text-muted">12 персонажей · малапропизмы</span></span></button>
              <button onClick={() => go("#/about")} className="font-ui flex w-full items-center gap-3 rounded-2xl border line-color card-bg p-3 text-left hover:border-accent"><Info className="h-5 w-5 text-accent" /><span><span className="block text-sm font-bold">О пьесе и Шеридане</span><span className="block text-xs text-muted">Бат, 1775, премьера</span></span></button>
              {bookmarks.length > 0 && (
                <div className="rounded-2xl border border-accent/30 bg-accent/5 p-3">
                  <p className="font-ui mb-2 text-xs font-bold uppercase tracking-widest text-accent">Закладки ({bookmarks.length})</p>
                  {bookmarks.map(slug => {
                    const s = scenes.find(x => x.slug === slug);
                    if (!s) return null;
                    return <button key={slug} onClick={() => go(`#/read/${slug}`)} className="font-ui block w-full py-1 text-left text-sm hover:text-accent">• {s.title}</button>;
                  })}
                </div>
              )}
            </div>
          </aside>
          {sidebarOpen && <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-[65] bg-black/40 lg:hidden" />}

          {/* Main */}
          <main className="min-w-0 flex-1 py-6 lg:py-8">
            {route.view === "home" && (
              <HomeView progress={progress} readCount={read.length} lastRead={lastRead} go={go} />
            )}
            {route.view === "read" && currentScene && (
              <ReadView
                scene={currentScene}
                prev={prevScene}
                next={nextScene}
                fontSize={fontSize}
                setFontSize={setFontSize}
                bookmarked={bookmarks.includes(currentScene.slug)}
                onBookmark={() => toggleBookmark(currentScene.slug)}
                go={go}
                showToast={showToast}
                idx={currentIdx}
              />
            )}
            {route.view === "characters" && <CharactersView go={go} />}
            {route.view === "about" && <AboutView go={go} />}
          </main>
        </div>
      </div>

      <footer className="mt-16 border-t line-color">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <p className="font-display text-2xl font-black">Соперники</p>
              <p className="font-ui mt-1 text-sm text-muted">Ричард Бринсли Шеридан · Комедия в пяти действиях · Бат, 1775</p>
            </div>
            <div className="font-ui flex flex-wrap gap-2 text-sm">
              <button onClick={() => go("#/")} className="rounded-full border line-color px-4 py-2 hover:border-accent">Главная</button>
              <button onClick={() => go("#/read/prolog")} className="rounded-full border line-color px-4 py-2 hover:border-accent">Начать чтение</button>
              <button onClick={() => go("#/characters")} className="rounded-full border line-color px-4 py-2 hover:border-accent">Герои</button>
              <button onClick={() => go("#/about")} className="rounded-full border line-color px-4 py-2 hover:border-accent">О пьесе</button>
            </div>
          </div>
          <p className="font-ui mt-8 text-xs leading-relaxed text-muted">Издание для удобного чтения: текст разбит на сцены, добавлены пересказ, ключевые реплики и пояснения. Темы оформления, размер шрифта и закладки сохраняются в вашем браузере.</p>
        </div>
      </footer>

      {toast && <div className="font-ui fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white shadow-2xl">{toast}</div>}
    </div>
  );
}

function HomeView({ progress, readCount, lastRead, go }: { progress: number; readCount: number; lastRead: any; go: (h: string) => void }) {
  return (
    <div>
      {/* Hero */}
      <section className="overflow-hidden rounded-[2rem] border line-color card-bg">
        <div className="grid lg:grid-cols-2">
          <div className="p-6 sm:p-10 lg:p-12">
            <p className="font-ui text-xs font-bold uppercase tracking-[0.25em] text-accent">Комедия в пяти действиях · 1775</p>
            <h1 className="font-display mt-4 text-5xl font-black leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">Соперники</h1>
            <p className="font-display mt-2 text-xl italic text-soft">The Rivals · Richard Brinsley Sheridan</p>
            <p className="mt-5 text-lg leading-relaxed text-soft">
              Один капитан, два имени. Богатая наследница, влюблённая в бедного офицера, который на самом деле — сын баронета. Тётка, которая путает слова, но влюблена в ирландца. И Бат, где все встречаются на параде — и никто никого не узнаёт.
            </p>
            <blockquote className="mt-6 border-l-4 border-accent pl-4">
              <p className="font-display text-lg italic leading-snug">«Главный соперник человека — он сам».</p>
              <cite className="font-ui mt-1 block text-xs uppercase tracking-widest text-muted not-italic">— Джулия, эпилог</cite>
            </blockquote>
            <div className="font-ui mt-8 flex flex-wrap gap-3">
              <button onClick={() => go(`#/read/${lastRead.slug}`)} className="flex items-center gap-2 rounded-full bg-accent px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-black/10 transition hover:scale-[1.02]">
                <BookOpen className="h-4 w-4" /> {readCount ? "Продолжить чтение" : "Начать чтение"}
              </button>
              <button onClick={() => go("#/characters")} className="flex items-center gap-2 rounded-full border line-color px-6 py-3.5 text-sm font-bold transition hover:border-accent">
                <Users className="h-4 w-4" /> Кто есть кто
              </button>
              <a href="/soperniki/index.html" target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full border line-color px-6 py-3.5 text-sm font-bold transition hover:border-accent">
                <BookOpen className="h-4 w-4" /> 18 страниц
              </a>
            </div>
            <div className="font-ui mt-8 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl border line-color p-3"><p className="font-display text-2xl font-black">5</p><p className="text-[11px] uppercase tracking-wider text-muted">актов</p></div>
              <div className="rounded-2xl border line-color p-3"><p className="font-display text-2xl font-black">14</p><p className="text-[11px] uppercase tracking-wider text-muted">сцен</p></div>
              <div className="rounded-2xl border line-color p-3"><p className="font-display text-2xl font-black">12</p><p className="text-[11px] uppercase tracking-wider text-muted">героев</p></div>
            </div>
            {readCount > 0 && (
              <div className="font-ui mt-6 rounded-2xl bg-accent/5 p-4">
                <div className="flex justify-between text-xs font-bold uppercase tracking-wider"><span>Ваш прогресс</span><span>{progress}%</span></div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/10"><div className="h-full bg-accent" style={{ width: `${progress}%` }} /></div>
                <p className="mt-2 text-sm text-soft">Последняя страница: <button onClick={() => go(`#/read/${lastRead.slug}`)} className="font-bold text-accent underline">{lastRead.title}</button></p>
              </div>
            )}
          </div>
          <div className="relative min-h-[320px]">
            <img src="/images/bath-cover.jpg" alt="Бат XVIII века" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-white/90 p-4 text-black backdrop-blur">
              <p className="font-ui flex items-center gap-2 text-xs font-bold uppercase tracking-widest"><MapPin className="h-4 w-4" /> Бат · курорт с водами</p>
              <p className="mt-1 text-sm leading-snug">Модные парады, сезон невест и пять часов, за которые всё запутается и распутается.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How to read */}
      <section className="font-ui mt-8 grid gap-3 sm:grid-cols-3">
        {[
          { icon: BookOpen, title: "Читайте по сценам", text: "Каждая сцена — отдельная страница с пересказом, ключевой репликой и итогом." },
          { icon: Eye, title: "Настройте под себя", text: "Три темы, размер шрифта, закладки и прогресс — всё сохраняется в браузере." },
          { icon: Users, title: "Следите за героями", text: "Словарь персонажей и малапропизмов миссис Малапроп — на отдельной странице." },
        ].map(x => (
          <div key={x.title} className="rounded-3xl border line-color card-bg p-5">
            <x.icon className="h-6 w-6 text-accent" />
            <h3 className="mt-3 font-bold">{x.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-soft">{x.text}</p>
          </div>
        ))}
      </section>

      {/* Acts */}
      <section className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="font-ui text-xs font-bold uppercase tracking-[0.25em] text-accent">Оглавление</p>
            <h2 className="font-display mt-1 text-3xl font-black sm:text-4xl">Пять актов — четырнадцать сцен</h2>
          </div>
          <button onClick={() => go("#/read/prolog")} className="font-ui hidden items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-bold text-white sm:flex">С начала <ArrowRight className="h-4 w-4" /></button>
        </div>
        <div className="mt-6 space-y-4">
          {actsMeta.map(act => (
            <article key={act.n} className="overflow-hidden rounded-[1.75rem] border line-color card-bg">
              <div className="flex flex-col gap-2 border-b line-color p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <span className="font-display flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-2xl font-black text-white">{act.n}</span>
                  <div>
                    <h3 className="font-display text-xl font-black">Акт {act.n} · {act.title}</h3>
                    <p className="font-ui text-sm text-muted">{act.desc}</p>
                  </div>
                </div>
                <span className="font-ui text-xs font-bold uppercase tracking-widest text-muted">{scenes.filter(s => s.act === act.n).length} сцены</span>
              </div>
              <div className="grid gap-2 p-4 sm:grid-cols-2">
                {scenes.filter(s => s.act === act.n).map(s => (
                  <button key={s.slug} onClick={() => go(`#/read/${s.slug}`)} className="group rounded-2xl border line-color p-4 text-left transition hover:border-accent hover:shadow-lg">
                    <span className="font-ui flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-muted">
                      <span>Сцена {s.sceneNo} · {s.place}</span><Clock className="h-3.5 w-3.5" />
                    </span>
                    <span className="font-display mt-1 block text-lg font-bold leading-snug group-hover:text-accent">{s.title}</span>
                    <span className="font-ui mt-1 block text-sm text-soft">{s.characters.join(" · ")}</span>
                    <span className="font-ui mt-3 flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-accent">Читать <ArrowRight className="h-3.5 w-3.5" /></span>
                  </button>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Characters preview */}
      <section className="mt-10 rounded-[2rem] border line-color card-bg p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-ui text-xs font-bold uppercase tracking-[0.25em] text-accent">Действующие лица</p>
            <h2 className="font-display mt-1 text-3xl font-black">Кто есть кто</h2>
          </div>
          <button onClick={() => go("#/characters")} className="font-ui rounded-full border line-color px-5 py-2.5 text-sm font-bold hover:border-accent">Все герои</button>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {characters.slice(0, 6).map(c => (
            <button key={c.name} onClick={() => go("#/characters")} className="rounded-2xl border line-color p-4 text-left transition hover:border-accent">
              <span className="flex h-11 w-11 items-center justify-center rounded-full text-white" style={{ background: c.color }}><span className="font-display text-lg font-black">{c.name[0]}</span></span>
              <span className="font-display mt-3 block text-lg font-bold leading-tight">{c.name}</span>
              <span className="font-ui block text-xs font-bold uppercase tracking-wider text-accent">{c.role}</span>
              <span className="mt-1 block text-sm leading-relaxed text-soft">{c.desc}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function ReadView({ scene, prev, next, fontSize, setFontSize, bookmarked, onBookmark, go, showToast, idx }: any) {
  const share = async () => {
    try { await navigator.clipboard.writeText(window.location.href); showToast("Ссылка скопирована"); }
    catch { showToast("Ссылка: " + window.location.href); }
  };
  return (
    <article>
      {/* Breadcrumb */}
      <nav className="font-ui flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
        <button onClick={() => go("#/")} className="hover:text-accent">Главная</button><span>/</span>
        <span>{scene.act === 0 ? "Вступление" : `Акт ${scene.act}`}</span><span>/</span>
        <span className="text-accent">{scene.title}</span>
      </nav>

      {/* Title block */}
      <header className="mt-4 rounded-[2rem] border line-color card-bg p-6 sm:p-10">
        <p className="font-ui text-xs font-bold uppercase tracking-[0.25em] text-accent">
          {scene.act === 0 ? "Вступление" : `Акт ${scene.act} · ${scene.actTitle} · Сцена ${scene.sceneNo}`}
        </p>
        <h1 className="font-display mt-3 text-4xl font-black leading-[1.02] tracking-tight sm:text-5xl">{scene.title}</h1>
        <div className="font-ui mt-5 flex flex-wrap gap-2 text-sm">
          <span className="flex items-center gap-1.5 rounded-full border line-color px-3 py-1.5"><MapPin className="h-4 w-4 text-accent" /> {scene.place}</span>
          <span className="flex items-center gap-1.5 rounded-full border line-color px-3 py-1.5"><Clock className="h-4 w-4 text-accent" /> {scene.time}</span>
          <span className="flex items-center gap-1.5 rounded-full border line-color px-3 py-1.5"><Users className="h-4 w-4 text-accent" /> {scene.characters.length} героя</span>
          <span className="rounded-full border line-color px-3 py-1.5">Страница {idx + 1} из {scenes.length}</span>
        </div>
        <div className="font-ui mt-5 flex flex-wrap gap-2">
          {scene.characters.map((c: string) => (
            <button key={c} onClick={() => go("#/characters")} className="rounded-full bg-black/5 px-3 py-1.5 text-xs font-semibold hover:bg-accent hover:text-white">{c}</button>
          ))}
        </div>
      </header>

      {/* Toolbar */}
      <div className="font-ui sticky top-[65px] z-40 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-full border line-color px-3 py-2 shadow-lg" style={{ background: "color-mix(in srgb, var(--card) 92%, transparent)", backdropFilter: "blur(12px)" }}>
        <div className="flex items-center gap-1">
          <button onClick={() => setFontSize(Math.max(16, fontSize - 1))} className="rounded-full border line-color px-3 py-1.5 text-sm font-bold hover:border-accent">A−</button>
          <span className="px-2 text-xs font-bold text-muted">{fontSize}px</span>
          <button onClick={() => setFontSize(Math.min(24, fontSize + 1))} className="rounded-full border line-color px-3 py-1.5 text-sm font-bold hover:border-accent">A+</button>
        </div>
        <div className="flex items-center gap-1.5">
          <button onClick={onBookmark} className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${bookmarked ? "bg-accent text-white" : "border line-color hover:border-accent"}`}>
            {bookmarked ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />} {bookmarked ? "В закладках" : "Закладка"}
          </button>
          <button onClick={share} className="flex items-center gap-1.5 rounded-full border line-color px-3 py-1.5 text-xs font-bold hover:border-accent"><Share2 className="h-4 w-4" /> Поделиться</button>
          <a href={`/soperniki/${scene.slug}.html`} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-full border line-color px-3 py-1.5 text-xs font-bold hover:border-accent"><BookOpen className="h-4 w-4" /> Отдельная страница</a>
          <button onClick={() => window.print()} className="flex items-center gap-1.5 rounded-full border line-color px-3 py-1.5 text-xs font-bold hover:border-accent"><Printer className="h-4 w-4" /> Печать</button>
        </div>
      </div>

      {/* Text */}
      <div className="mt-6 rounded-[2rem] border line-color card-bg p-6 sm:p-10">
        <div className="reading-text mx-auto max-w-[68ch]">
          {scene.summary.map((p: string, i: number) => <p key={i}>{p}</p>)}
        </div>

        <figure className="mx-auto mt-8 max-w-[68ch] rounded-3xl bg-accent p-6 text-white sm:p-8">
          <Feather className="h-6 w-6 opacity-70" />
          <blockquote className="font-display mt-3 text-xl font-bold leading-snug sm:text-2xl">{scene.quote.text}</blockquote>
          <figcaption className="font-ui mt-3 text-sm opacity-80"><strong>{scene.quote.speaker}</strong> — {scene.quote.note}</figcaption>
        </figure>

        {scene.malaprop && (
          <div className="mx-auto mt-6 max-w-[68ch] rounded-3xl border-2 border-dashed border-accent/40 p-6">
            <p className="font-ui text-xs font-black uppercase tracking-[0.2em] text-accent">Малапропизм миссис Малапроп</p>
            <p className="font-display mt-3 text-lg font-bold leading-snug">«{scene.malaprop.wrong}»</p>
            <p className="font-ui mt-2 text-sm"><strong>Правильно:</strong> {scene.malaprop.right}</p>
            <p className="mt-1 text-soft">{scene.malaprop.explain}</p>
          </div>
        )}

        <div className="mx-auto mt-6 max-w-[68ch] rounded-3xl border line-color p-6">
          <p className="font-ui flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-accent"><Sparkles className="h-4 w-4" /> Что важно запомнить</p>
          <ul className="mt-3 space-y-2">
            {scene.takeaway.map((t: string, i: number) => (
              <li key={i} className="flex gap-3"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">{i + 1}</span><span className="leading-relaxed">{t}</span></li>
            ))}
          </ul>
        </div>
      </div>

      {/* Prev / Next */}
      <nav className="font-ui mt-6 grid gap-3 sm:grid-cols-2">
        {prev ? (
          <button onClick={() => go(`#/read/${prev.slug}`)} className="group rounded-3xl border line-color card-bg p-5 text-left transition hover:border-accent">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted"><ChevronLeft className="h-4 w-4" /> Предыдущая сцена</span>
            <span className="font-display mt-2 block text-xl font-black leading-tight group-hover:text-accent">{prev.title}</span>
            <span className="mt-1 block text-sm text-muted">{prev.act === 0 ? "Вступление" : `Акт ${prev.act} · Сцена ${prev.sceneNo}`} · {prev.place}</span>
          </button>
        ) : <div className="hidden sm:block" />}
        {next ? (
          <button onClick={() => go(`#/read/${next.slug}`)} className="group rounded-3xl border line-color card-bg p-5 text-right transition hover:border-accent">
            <span className="flex items-center justify-end gap-2 text-xs font-bold uppercase tracking-widest text-muted">Следующая сцена <ChevronRight className="h-4 w-4" /></span>
            <span className="font-display mt-2 block text-xl font-black leading-tight group-hover:text-accent">{next.title}</span>
            <span className="mt-1 block text-sm text-muted">{next.act === 0 ? "Вступление" : `Акт ${next.act} · Сцена ${next.sceneNo}`} · {next.place}</span>
          </button>
        ) : (
          <button onClick={() => go("#/characters")} className="group rounded-3xl bg-accent p-5 text-right text-white">
            <span className="flex items-center justify-end gap-2 text-xs font-bold uppercase tracking-widest opacity-80">Финал <Award className="h-4 w-4" /></span>
            <span className="font-display mt-2 block text-xl font-black leading-tight">Герои и словарь</span>
            <span className="mt-1 block text-sm opacity-80">Кто есть кто и малапропизмы</span>
          </button>
        )}
      </nav>
      <p className="font-ui mt-3 text-center text-xs text-muted">Совет: листайте стрелками ← → на клавиатуре</p>
    </article>
  );
}

function CharactersView({ go }: { go: (h: string) => void }) {
  const [sel, setSel] = useState(characters[0]);
  return (
    <div>
      <nav className="font-ui text-xs font-bold uppercase tracking-wider text-muted"><button onClick={() => go("#/")} className="hover:text-accent">Главная</button> <span>/</span> <span className="text-accent">Герои</span></nav>
      <header className="mt-4 rounded-[2rem] border line-color card-bg p-6 sm:p-10">
        <p className="font-ui text-xs font-bold uppercase tracking-[0.25em] text-accent">Действующие лица</p>
        <h1 className="font-display mt-2 text-4xl font-black sm:text-5xl">Герои и словарь</h1>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-soft">Двенадцать персонажей, два имени у главного героя и тётка, которая путает слова. Выберите героя, чтобы узнать его историю и главную реплику.</p>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="grid gap-3 sm:grid-cols-2">
          {characters.map(c => (
            <button key={c.name} onClick={() => setSel(c)} className={`rounded-3xl border p-5 text-left transition ${sel.name === c.name ? "border-accent shadow-xl" : "line-color card-bg hover:border-accent"}`} style={sel.name === c.name ? { background: "var(--card)" } : {}}>
              <span className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white" style={{ background: c.color }}><span className="font-display text-xl font-black">{c.name[0]}</span></span>
                <span>
                  <span className="font-display block text-lg font-black leading-tight">{c.name}</span>
                  <span className="font-ui block text-[11px] font-bold uppercase tracking-wider text-accent">{c.role}</span>
                </span>
              </span>
              <span className="mt-3 block text-sm leading-relaxed text-soft">{c.desc}</span>
              <span className="font-ui mt-3 inline-block rounded-full bg-black/5 px-3 py-1 text-xs font-bold">{c.trait}</span>
            </button>
          ))}
        </div>
        <aside className="lg:sticky lg:top-[80px] lg:self-start">
          <div className="rounded-[2rem] bg-accent p-6 text-white sm:p-8">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/15"><span className="font-display text-3xl font-black">{sel.name[0]}</span></span>
            <h2 className="font-display mt-4 text-3xl font-black leading-tight">{sel.name}</h2>
            <p className="font-ui mt-1 text-xs font-bold uppercase tracking-widest opacity-80">{sel.role} · {sel.trait}</p>
            <p className="mt-4 leading-relaxed opacity-95">{sel.desc}</p>
            <blockquote className="mt-5 border-l-4 border-white/40 pl-4">
              <p className="font-display text-lg italic leading-snug">{sel.quote}</p>
            </blockquote>
            <button onClick={() => go("#/read/a1s1")} className="font-ui mt-6 w-full rounded-full bg-white px-5 py-3 text-sm font-bold text-accent">Читать с начала</button>
          </div>
        </aside>
      </div>

      <section className="mt-10 rounded-[2rem] border line-color card-bg p-6 sm:p-8">
        <p className="font-ui text-xs font-bold uppercase tracking-[0.25em] text-accent">Словарь</p>
        <h2 className="font-display mt-1 text-3xl font-black">Малапропизмы миссис Малапроп</h2>
        <p className="mt-2 max-w-2xl text-soft">Миссис Малапроп путает слова, которые звучат похоже, но значат разное. Именно от её имени появилось слово «малапропизм» — ошибка в выборе слова.</p>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {malapropisms.map((m, i) => (
            <div key={i} className="rounded-2xl border line-color p-5">
              <p className="font-display text-lg font-bold leading-snug">«{m.wrong}»</p>
              <p className="font-ui mt-2 text-sm"><strong className="text-accent">Правильно:</strong> {m.right}</p>
              <p className="mt-1 text-sm text-soft">{m.explain}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function AboutView({ go }: { go: (h: string) => void }) {
  return (
    <div>
      <nav className="font-ui text-xs font-bold uppercase tracking-wider text-muted"><button onClick={() => go("#/")} className="hover:text-accent">Главная</button> <span>/</span> <span className="text-accent">О пьесе</span></nav>
      <header className="mt-4 rounded-[2rem] border line-color card-bg p-6 sm:p-10">
        <p className="font-ui text-xs font-bold uppercase tracking-[0.25em] text-accent">Ричард Бринсли Шеридан · 1751–1816</p>
        <h1 className="font-display mt-2 text-4xl font-black sm:text-5xl">О пьесе «Соперники»</h1>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-soft">Комедия нравов, которая сделала двадцатитрёхлетнего Шеридана знаменитым, а слово «малапропизм» — общеупотребительным.</p>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-[2rem] border line-color card-bg p-6 sm:p-8">
          <h2 className="font-display text-2xl font-black">Шеридан и Бат</h2>
          <div className="reading-text mt-4">
            <p>Ричард Бринсли Шеридан родился в Дублине в семье театрального менеджера. В юности он жил в Бате — модном курорте с водами, где собиралось всё светское общество Англии. Именно Бат стал для него школой жизни: здесь он влюбился в певицу Элизабет Линли, сбежал с ней и женился.</p>
            <p>«Соперники» — его первая пьеса. Премьера состоялась 17 января 1775 года в театре Ковент-Гарден. Публика сначала приняла комедию прохладно, но после доработок она стала классикой. Шеридан позже написал «Школу злословия» и «Критика» — и стал одним из главных драматургов Англии.</p>
            <p>В «Соперниках» Шеридан высмеивает сентиментальные романы, которыми зачитывалась молодёжь, отцовскую власть, ревность и дуэли. Но он делает это нежно: его герои — не злодеи, а живые люди, которые сами себе мешают.</p>
          </div>
        </section>
        <section className="space-y-4">
          <div className="rounded-[2rem] border line-color card-bg p-6">
            <h3 className="font-display text-xl font-black">Факты</h3>
            <ul className="font-ui mt-3 space-y-2 text-sm leading-relaxed">
              <li><strong>Премьера:</strong> 17 января 1775, Ковент-Гарден, Лондон</li>
              <li><strong>Место действия:</strong> Бат, курорт с водами</li>
              <li><strong>Время действия:</strong> пять часов, один день</li>
              <li><strong>Жанр:</strong> комедия нравов в пяти действиях</li>
              <li><strong>Малапропизм:</strong> слово появилось в XIX веке от имени миссис Малапроп</li>
              <li><strong>Перевод:</strong> в России пьеса известна в переводе Т. Щепкиной-Куперник (1956)</li>
            </ul>
          </div>
          <div className="rounded-[2rem] bg-accent p-6 text-white">
            <h3 className="font-display text-xl font-black">Как читать</h3>
            <p className="mt-2 leading-relaxed opacity-95">Начните с пролога, затем идите по актам. Каждая сцена — отдельная страница: пересказ, ключевая реплика и итог. Если запутались в героях — загляните в словарь. Если хотите перечитать — используйте закладки.</p>
            <button onClick={() => go("#/read/prolog")} className="font-ui mt-4 w-full rounded-full bg-white px-5 py-3 text-sm font-bold text-accent">Начать с пролога</button>
          </div>
          <div className="rounded-[2rem] border line-color card-bg p-6">
            <h3 className="font-display text-xl font-black">Две пары — две истории</h3>
            <p className="mt-2 leading-relaxed text-soft"><strong>Джек и Лидия</strong> — любовь против фантазии: он притворяется бедным, она хочет бедного. <strong>Фокленд и Джулия</strong> — любовь против ревности: он не верит, она не может доказать. Обе истории заканчиваются миром, когда герои перестают прятаться.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
