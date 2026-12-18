import { CONTEXT } from "../data/content";
import { Ornament, PageShell } from "../components/Chrome";
import memnonImg from "../assets/memnon.jpg";
import desertImg from "../assets/desert.jpg";

export default function Context() {
  return (
    <PageShell pageId="context">
      {/* Вводная цитата Диодора */}
      <figure className="mt-10 border border-line bg-card px-6 py-8 text-center sm:px-10">
        <blockquote className="mx-auto max-w-xl font-display text-xl font-medium italic leading-relaxed sm:text-2xl">
          «Царь царей я, Озимандия. Если кто хочет знать, как я велик и где лежу, пусть
          превзойдёт меня в делах моих»
        </blockquote>
        <figcaption className="mt-4 font-sans text-xs uppercase tracking-[0.25em] text-muted">
          Надпись на статуе в Фивах · Диодор Сицилийский, «Историческая библиотека», I в. до н. э.
        </figcaption>
      </figure>

      <div className="mt-12 space-y-14">
        {CONTEXT.map((s, i) => (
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

            {i === 1 && (
              <figure className="mt-8">
                <div className="frame-double overflow-hidden">
                  <img
                    src={memnonImg}
                    alt="Гранитный бюст Рамсеса II — «Младший Мемнон»"
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
                <figcaption className="mt-3 text-center font-sans text-xs uppercase tracking-[0.2em] text-muted">
                  «Младший Мемнон» · гранитный бюст Рамсеса II · Британский музей
                </figcaption>
              </figure>
            )}

            {i === CONTEXT.length - 1 && (
              <figure className="mt-8">
                <div className="frame-double overflow-hidden">
                  <img
                    src={desertImg}
                    alt="Бесконечные пески пустыни"
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
                <figcaption className="mt-3 text-center font-sans text-xs uppercase tracking-[0.2em] text-muted">
                  «Одинокие ровные пески тянутся вдаль»
                </figcaption>
              </figure>
            )}

            {i < CONTEXT.length - 1 && <Ornament className="mt-10 opacity-60" />}
          </section>
        ))}
      </div>
    </PageShell>
  );
}
