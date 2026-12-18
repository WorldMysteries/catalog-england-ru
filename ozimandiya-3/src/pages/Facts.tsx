import { FACTS } from "../data/content";
import { PageShell } from "../components/Chrome";

export default function Facts() {
  return (
    <PageShell pageId="facts">
      <p className="reader-text mt-8 text-muted">
        Сонет, написанный за несколько минут в декабре 1817 года, пережил империю, которую
        описывает, — и вошёл в культуру как её приговор. Вот несколько фактов о его
        судьбе.
      </p>

      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        {FACTS.map((f, i) => (
          <article
            key={f.title}
            className="group border border-line bg-card px-6 py-6 transition-all hover:-translate-y-1 hover:border-accent/60 hover:shadow-[0_12px_32px_-16px_var(--accent)]"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center border border-accent/50 font-display text-sm font-bold text-accent">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h2 className="font-display text-xl font-bold leading-tight">{f.title}</h2>
            </div>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">{f.text}</p>
          </article>
        ))}
      </div>

      <section className="mt-12 border border-accent/40 bg-accent-soft/50 px-6 py-8 text-center sm:px-10">
        <p className="font-display text-2xl font-bold italic leading-snug sm:text-3xl">
          «Взгляните на мои дела — и отчайтесь»
        </p>
        <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
          Двести лет спустя надпись по-прежнему читается наоборот: не как угроза
          соперникам, а как предупреждение всем могучим. В этом — победа стихотворения
          над империей.
        </p>
      </section>
    </PageShell>
  );
}
