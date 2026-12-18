import { useMemo, useState } from "react";
import { MousePointerClick } from "lucide-react";
import { ANNOTATIONS, POEM_EN, POEM_RU } from "../data/content";
import { PageShell, ReaderControls } from "../components/Chrome";

type Lang = "ru" | "en" | "both";

export default function Poem() {
  const [lang, setLang] = useState<Lang>("ru");
  const [active, setActive] = useState<number>(1);

  const annotation = useMemo(
    () => ANNOTATIONS.find((a) => a.line === active) ?? ANNOTATIONS[0],
    [active]
  );

  const copyText = useMemo(() => {
    if (lang === "en") return POEM_EN.join("\n");
    if (lang === "ru") return POEM_RU.join("\n");
    return POEM_RU.map((l, i) => `${l}\n${POEM_EN[i]}`).join("\n");
  }, [lang]);

  const lineBtn = (i: number, text: string, langKey: string) => (
    <button
      key={`${langKey}-${i}`}
      onClick={() => setActive(i + 1)}
      className={`poem-line flex w-full items-baseline gap-3 px-3 py-1 text-left sm:gap-4 sm:px-4 ${
        active === i + 1 ? "active" : ""
      }`}
      aria-current={active === i + 1 ? "true" : undefined}
    >
      <span className="w-6 shrink-0 select-none text-right font-sans text-xs text-muted/70">
        {i + 1}
      </span>
      <span
        className={`reader-text ${langKey === "en" ? "font-serif italic" : "font-serif"}`}
      >
        {text}
      </span>
    </button>
  );

  return (
    <PageShell pageId="poem">
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <ReaderControls copyText={copyText} />
        <div
          className="flex items-center gap-1 rounded-full border border-line p-1 no-print"
          role="group"
          aria-label="Язык текста"
        >
          {(
            [
              { id: "ru", label: "Русский" },
              { id: "en", label: "English" },
              { id: "both", label: "Оба" },
            ] as const
          ).map((l) => (
            <button
              key={l.id}
              onClick={() => setLang(l.id)}
              className={`rounded-full px-3 py-1.5 font-sans text-xs transition-colors ${
                lang === l.id ? "bg-accent text-paper" : "text-muted hover:text-ink"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 flex items-center gap-2 font-sans text-sm text-muted no-print">
        <MousePointerClick className="h-4 w-4 text-accent" />
        Нажмите на строку, чтобы увидеть примечание к ней.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        {/* Текст */}
        <div className="frame-double bg-card px-2 py-6 sm:px-4">
          <p className="px-4 pb-4 text-center font-sans text-xs uppercase tracking-[0.3em] text-muted">
            {lang === "en" ? "Ozymandias · 1817" : "Озимандия · сонет · 1817"}
          </p>

          {lang !== "en" && (
            <div className="space-y-0.5">
              {POEM_RU.map((l, i) => lineBtn(i, l, "ru"))}
            </div>
          )}

          {lang === "both" && (
            <div className="my-6 flex items-center gap-3 px-4" aria-hidden>
              <span className="h-px flex-1 bg-line" />
              <span className="font-sans text-[11px] uppercase tracking-[0.25em] text-muted">
                Оригинал
              </span>
              <span className="h-px flex-1 bg-line" />
            </div>
          )}

          {lang !== "ru" && (
            <div className="space-y-0.5">
              {POEM_EN.map((l, i) => lineBtn(i, l, "en"))}
            </div>
          )}

          <p className="px-4 pt-6 text-center font-serif text-sm italic text-muted">
            {lang === "en"
              ? "Percy Bysshe Shelley · first published in The Examiner, 11 January 1818, as “Glirastes”"
              : "Перси Биши Шелли · перевод К. Д. Бальмонта (1893) · впервые опубликовано в The Examiner 11 января 1818 под псевдонимом Glirastes"}
          </p>
        </div>

        {/* Примечание */}
        <aside className="lg:sticky lg:top-24 lg:self-start no-print">
          <div className="border border-accent/40 bg-accent-soft/60 px-5 py-6">
            <p className="font-sans text-xs uppercase tracking-[0.25em] text-accent">
              Примечание к строке {annotation.line}
            </p>
            <p className="mt-4 font-serif text-base italic leading-relaxed">
              {lang === "en" ? annotation.en : annotation.ru}
            </p>
            <div className="my-4 h-px bg-accent/30" aria-hidden />
            <p className="reader-text text-[15px] leading-relaxed text-ink/90">
              {annotation.note}
            </p>
            <div className="mt-5 flex items-center gap-2" aria-hidden>
              {ANNOTATIONS.map((a) => (
                <button
                  key={a.line}
                  onClick={() => setActive(a.line)}
                  aria-label={`Строка ${a.line}`}
                  className={`h-1.5 flex-1 transition-colors ${
                    a.line === active ? "bg-accent" : "bg-line hover:bg-accent/50"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="mt-4 border border-line bg-card px-5 py-5">
            <p className="font-sans text-xs uppercase tracking-[0.25em] text-muted">О тексте</p>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              Сонет написан в декабре 1817 года в Марлоу, в споре с поэтом Хорасом Смитом:
              кто напишет лучший сонет о руине колосса. Шелли справился за несколько минут.
              Русский перевод Константина Бальмонта (1893) стал каноническим.
            </p>
          </div>
        </aside>
      </div>
    </PageShell>
  );
}
