import { ANALYSIS } from "../data/content";
import { Ornament, PageShell } from "../components/Chrome";

const RHYME = [
  { letter: "A", line: 1 },
  { letter: "B", line: 2 },
  { letter: "A", line: 3 },
  { letter: "B", line: 4 },
  { letter: "A", line: 5 },
  { letter: "C", line: 6 },
  { letter: "D", line: 7 },
  { letter: "C", line: 8 },
  { letter: "E", line: 9 },
  { letter: "D", line: 10 },
  { letter: "E", line: 11 },
  { letter: "F", line: 12 },
  { letter: "E", line: 13 },
  { letter: "F", line: 14 },
];

const RHYME_COLORS: Record<string, string> = {
  A: "border-accent text-accent",
  B: "border-muted text-muted",
  C: "border-accent/70 text-accent/80",
  D: "border-muted/70 text-muted/80",
  E: "border-accent/50 text-accent/60",
  F: "border-muted/50 text-muted/60",
};

export default function Analysis() {
  return (
    <PageShell pageId="analysis">
      {/* Схема рифмовки */}
      <section className="mt-10 border border-line bg-card px-6 py-8 sm:px-10">
        <p className="text-center font-sans text-xs uppercase tracking-[0.3em] text-muted">
          Схема рифмовки сонета
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {RHYME.map((r, i) => (
            <span key={i} className="flex items-center gap-2">
              <span
                className={`flex h-10 w-10 items-center justify-center border font-display text-base font-bold ${RHYME_COLORS[r.letter]}`}
                title={`Строка ${r.line}`}
              >
                {r.letter}
              </span>
              {i === 7 && <span className="mx-1 h-6 w-px bg-line" aria-hidden />}
            </span>
          ))}
        </div>
        <p className="mx-auto mt-6 max-w-xl text-center text-[15px] leading-relaxed text-muted">
          ABABACDCEDEFEF — не итальянская и не английская форма. Рифмы перетекают из строфы
          в строфу, как пески: сонет «распадается» по форме, как статуя — по смыслу.
        </p>
      </section>

      {/* Разделы разбора */}
      <div className="mt-14 space-y-14">
        {ANALYSIS.map((s, i) => (
          <section key={s.title}>
            <div className="flex items-baseline gap-4">
              <span className="font-display text-4xl font-black text-accent/30">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">{s.title}</h2>
            </div>
            <div className="reader-text mt-5 space-y-4 text-ink/90">
              {s.paragraphs.map((p, j) => (
                <p key={j} className={j === 0 ? "dropcap" : undefined}>
                  {p}
                </p>
              ))}
            </div>
            {i < ANALYSIS.length - 1 && <Ornament className="mt-10 opacity-60" />}
          </section>
        ))}
      </div>

      {/* Итог */}
      <section className="mt-14 border border-accent/40 bg-accent-soft/50 px-6 py-8 sm:px-10">
        <h2 className="font-display text-2xl font-bold">Итог: приговор тирании</h2>
        <div className="reader-text mt-4 text-ink/90">
          <p>
            «Озимандия» — не сатира на конкретного царя и не антикварная диковинка. Это
            четырнадцать строк, в которых Шелли выстроил идеальную машину иронии: надпись,
            задуманная как угроза, читается как приговор; художник, высекавший тирана,
            становится его судьёй; пустыня, которой не нужен никто, поглощает всё.
          </p>
          <p>
            Поэтому сонет и пережил империю, которую описывает: он говорит не о Рамсесе II,
            а о любом, кто верит, что его дела вечны.
          </p>
        </div>
      </section>
    </PageShell>
  );
}
