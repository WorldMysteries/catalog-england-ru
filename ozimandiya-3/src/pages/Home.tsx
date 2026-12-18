import { ArrowRight, BookOpen, Feather, Languages, Landmark, ScrollText } from "lucide-react";
import { HOME_QUOTE, PAGES } from "../data/content";
import { Ornament, ReaderControls } from "../components/Chrome";
import { useReader } from "../context/ReaderContext";
import heroImg from "../assets/hero-statue.jpg";

export default function Home() {
  const { navigate } = useReader();

  const stats = [
    { icon: ScrollText, value: "14", label: "строк сонета" },
    { icon: Feather, value: "1817", label: "год написания" },
    { icon: Languages, value: "6", label: "русских переводов" },
    { icon: Landmark, value: "8", label: "страниц издания" },
  ];

  return (
    <div className="page-enter">
      {/* ---------- Герой ---------- */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroImg}
            alt="Обломок колоссальной статуи в пустыне"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/35 to-paper" />
        </div>
        <div className="relative mx-auto flex max-w-3xl flex-col items-center px-4 pb-16 pt-24 text-center text-[#f6f0e1] sm:px-6 sm:pt-32">
          <p className="fade-in font-sans text-xs uppercase tracking-[0.35em] text-[#f6f0e1]/80">
            Перси Биши Шелли · 1792–1822
          </p>
          <h1 className="fade-in mt-5 font-display text-6xl font-black leading-none tracking-tight sm:text-8xl">
            Озимандия
          </h1>
          <p className="fade-in mt-3 font-display text-xl italic text-[#f6f0e1]/90 sm:text-2xl">
            Ozymandias · сонет, 1817
          </p>
          <div className="fade-in mt-8 flex items-center gap-3" aria-hidden>
            <span className="h-px w-14 bg-[#f6f0e1]/50" />
            <span className="block h-2 w-2 rotate-45 bg-[#d9ab4a]" />
            <span className="h-px w-14 bg-[#f6f0e1]/50" />
          </div>
          <p className="fade-in mt-8 max-w-xl text-lg leading-relaxed text-[#f6f0e1]/95">
            Четырнадцать строк о руине колосса в пустыне — и о том, как гордыня царя царей
            обернулась прахом. Многостраничное издание: текст сонета, биография поэта,
            разбор, переводы, исторический контекст и наследие.
          </p>
          <div className="fade-in mt-10 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => navigate("poem")}
              className="group flex items-center gap-2 rounded-full bg-[#d9ab4a] px-6 py-3 font-sans text-sm font-bold text-[#1a1409] transition-transform hover:scale-[1.03]"
            >
              <BookOpen className="h-4 w-4" />
              Начать чтение
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            <button
              onClick={() => navigate("biography")}
              className="rounded-full border border-[#f6f0e1]/50 px-6 py-3 font-sans text-sm text-[#f6f0e1] transition-colors hover:border-[#f6f0e1] hover:bg-[#f6f0e1]/10"
            >
              О поэте
            </button>
          </div>
        </div>
      </section>

      {/* ---------- Цитата ---------- */}
      <section className="mx-auto max-w-3xl px-4 pt-14 sm:px-6">
        <figure className="frame-double bg-card px-6 py-10 text-center sm:px-12">
          <blockquote className="font-display text-2xl font-medium italic leading-snug sm:text-3xl">
            «{HOME_QUOTE.ru}»
          </blockquote>
          <figcaption className="mt-5 font-sans text-xs uppercase tracking-[0.25em] text-muted">
            {HOME_QUOTE.source}
          </figcaption>
          <p className="mt-4 font-serif text-base italic text-muted">
            “{HOME_QUOTE.en}”
          </p>
        </figure>
      </section>

      {/* ---------- Статистика ---------- */}
      <section className="mx-auto max-w-3xl px-4 pt-12 sm:px-6">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="border border-line bg-card px-4 py-6 text-center transition-colors hover:border-accent/50"
            >
              <s.icon className="mx-auto h-5 w-5 text-accent" />
              <p className="mt-3 font-display text-3xl font-bold">{s.value}</p>
              <p className="mt-1 font-sans text-xs uppercase tracking-widest text-muted">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Оглавление ---------- */}
      <section className="mx-auto max-w-3xl px-4 pt-16 sm:px-6">
        <div className="text-center">
          <p className="font-sans text-xs uppercase tracking-[0.3em] text-muted">Оглавление</p>
          <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Издание в восьми страницах</h2>
          <Ornament className="mt-6" />
        </div>

        <ol className="mt-10 space-y-3">
          {PAGES.map((p) => (
            <li key={p.id}>
              <button
                onClick={() => navigate(p.id)}
                className="toc-link group flex w-full items-start gap-4 border border-line bg-card px-5 py-5 text-left hover:border-accent/60 sm:gap-6 sm:px-7"
              >
                <span className="toc-num flex h-11 w-11 shrink-0 items-center justify-center border border-line font-display text-base font-bold text-muted">
                  {p.num}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-x-3">
                    <span className="font-display text-xl font-bold transition-colors group-hover:text-accent sm:text-2xl">
                      {p.title}
                    </span>
                    <span className="font-serif text-sm italic text-muted">{p.subtitle}</span>
                  </span>
                  <span className="mt-1.5 block text-[15px] leading-relaxed text-muted">
                    {p.description}
                  </span>
                </span>
                <ArrowRight className="mt-2 h-5 w-5 shrink-0 text-muted transition-all group-hover:translate-x-1 group-hover:text-accent" />
              </button>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- Как читать ---------- */}
      <section className="mx-auto max-w-3xl px-4 pt-16 sm:px-6">
        <div className="border border-line bg-card px-6 py-8 sm:px-10">
          <h2 className="font-display text-2xl font-bold">Как читать это издание</h2>
          <div className="reader-text mt-4 text-muted">
            <p>
              Каждая страница — отдельная «глава» книги: листайте стрелками внизу страницы
              или клавишами ← →. Размер шрифта и тема оформления (пергамент, ночь, сепия)
              настраиваются на странице стихотворения и сохраняются в браузере.
            </p>
            <p>
              На странице стихотворения нажмите на строку, чтобы увидеть примечание к ней.
              Кнопка закладки на каждой странице добавляет её в ваш список — он тоже
              сохраняется и доступен со страницы «Об издании».
            </p>
          </div>
          <div className="mt-6">
            <ReaderControls copyText={undefined} />
          </div>
        </div>
      </section>
    </div>
  );
}
