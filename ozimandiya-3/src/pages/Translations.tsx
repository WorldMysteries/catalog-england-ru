import { useState } from "react";
import { Check, Copy, FileText, FileStack } from "lucide-react";
import { TRANSLATIONS } from "../data/content";
import { PageShell } from "../components/Chrome";

export default function Translations() {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (author: string, lines: string[]) => {
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(author);
      setTimeout(() => setCopied(null), 1600);
    } catch {
      /* ignore */
    }
  };

  return (
    <PageShell pageId="translations">
      <p className="reader-text mt-8 text-muted">
        Сонет переводили на русский больше века — от Бальмонта до современных авторов.
        Главная трудность — не слова, а форма: схема рифмовки ABABACDCEDEFEF, энджамбмент
        и ирония надписи. Ниже — шесть версий: три полных текста и три фрагмента.
      </p>

      <div className="mt-10 space-y-8">
        {TRANSLATIONS.map((t, i) => (
          <article key={t.author} className="border border-line bg-card">
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-4 sm:px-8">
              <div className="flex items-center gap-3">
                <span className="font-display text-2xl font-black text-accent/40">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h2 className="font-display text-xl font-bold leading-tight">{t.author}</h2>
                  <p className="font-sans text-xs uppercase tracking-widest text-muted">
                    {t.years} · {t.complete ? "полный текст" : "фрагмент"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`flex items-center gap-1.5 rounded-full border px-3 py-1 font-sans text-[11px] uppercase tracking-widest ${
                    t.complete ? "border-accent/50 text-accent" : "border-line text-muted"
                  }`}
                >
                  {t.complete ? <FileStack className="h-3 w-3" /> : <FileText className="h-3 w-3" />}
                  {t.complete ? "14 строк" : "начало"}
                </span>
                <button
                  onClick={() => copy(t.author, t.lines)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-accent hover:text-accent"
                  aria-label={`Копировать перевод: ${t.author}`}
                >
                  {copied === t.author ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
            </header>

            <div className="grid gap-6 px-6 py-6 sm:px-8 lg:grid-cols-[1fr_300px]">
              <div className="space-y-1">
                {t.lines.map((l, j) => (
                  <p key={j} className="reader-text text-[17px] leading-[1.65]">
                    {l}
                  </p>
                ))}
                {!t.complete && (
                  <p className="pt-2 font-serif text-lg text-muted" aria-hidden>
                    …
                  </p>
                )}
              </div>
              <aside className="border-l border-line pl-5 lg:pl-6">
                <p className="font-sans text-xs uppercase tracking-[0.25em] text-muted">
                  О переводе
                </p>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{t.note}</p>
              </aside>
            </div>
          </article>
        ))}
      </div>

      <p className="mt-10 text-center font-serif text-sm italic text-muted">
        Полный текст перевода К. Д. Бальмонта — на странице «Стихотворение». Тексты
        переводов находятся в общественном достоянии.
      </p>
    </PageShell>
  );
}
