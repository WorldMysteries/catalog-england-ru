import { useEffect } from "react";
import { ReaderProvider, useReader } from "./context/ReaderContext";
import { Footer, Header, ProgressBar } from "./components/Chrome";
import { PAGES } from "./data/content";
import Home from "./pages/Home";
import Poem from "./pages/Poem";
import Biography from "./pages/Biography";
import Analysis from "./pages/Analysis";
import Translations from "./pages/Translations";
import Context from "./pages/Context";
import Facts from "./pages/Facts";
import About from "./pages/About";

const PAGE_COMPONENTS: Record<string, React.ComponentType> = {
  index: Home,
  poem: Poem,
  biography: Biography,
  analysis: Analysis,
  translations: Translations,
  context: Context,
  facts: Facts,
  about: About,
};

function Shell() {
  const { page, navigate, setTheme, theme } = useReader();
  const Page = PAGE_COMPONENTS[page] ?? Home;

  /* Клавиатурная навигация: стрелки, цифры, T — тема */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;
      const idx = PAGES.findIndex((p) => p.id === page);
      if (e.key === "ArrowRight" && idx < PAGES.length - 1) navigate(PAGES[idx + 1].id);
      else if (e.key === "ArrowLeft" && idx > 0) navigate(PAGES[idx - 1].id);
      else if (e.key >= "1" && e.key <= "8") {
        const n = Number(e.key) - 1;
        if (PAGES[n]) navigate(PAGES[n].id);
      } else if (e.key.toLowerCase() === "t" || e.key.toLowerCase() === "е") {
        setTheme(theme === "light" ? "dark" : theme === "dark" ? "sepia" : "light");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [page, navigate, setTheme, theme]);

  /* Заголовок вкладки по странице */
  useEffect(() => {
    const info = PAGES.find((p) => p.id === page);
    document.title = info
      ? `${info.title} — Озимандия · Перси Биши Шелли`
      : "Озимандия — Перси Биши Шелли";
  }, [page]);

  return (
    <div className="flex min-h-screen flex-col">
      <ProgressBar />
      <Header />
      <main className="flex-1 pb-4">
        <Page />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ReaderProvider>
      <Shell />
    </ReaderProvider>
  );
}
