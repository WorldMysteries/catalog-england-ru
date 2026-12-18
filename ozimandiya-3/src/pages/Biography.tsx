import { BIOGRAPHY } from "../data/content";
import { PageShell } from "../components/Chrome";
import portraitImg from "../assets/shelley-portrait.jpg";

export default function Biography() {
  return (
    <PageShell pageId="biography">
      <div className="mt-10 grid gap-10 lg:grid-cols-[280px_1fr]">
        {/* Портрет и справка */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <figure className="frame-double bg-card p-3">
            <img
              src={portraitImg}
              alt="Перси Биши Шелли — портрет в романтическом стиле"
              className="aspect-[3/4] w-full object-cover"
            />
            <figcaption className="px-2 pb-2 pt-4 text-center">
              <p className="font-display text-lg font-bold">Перси Биши Шелли</p>
              <p className="mt-1 font-sans text-xs uppercase tracking-[0.2em] text-muted">
                4 августа 1792 — 8 июля 1822
              </p>
            </figcaption>
          </figure>

          <dl className="mt-5 space-y-3 border border-line bg-card px-5 py-5 font-sans text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Место рождения</dt>
              <dd className="text-right font-bold">Филд-Плейс, Сассекс</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Направление</dt>
              <dd className="text-right font-bold">Романтизм</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Жена</dt>
              <dd className="text-right font-bold">Мэри Годвин</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Главные книги</dt>
              <dd className="text-right font-bold">«Прометей освобождённый», «Ода западному ветру»</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Прожил</dt>
              <dd className="text-right font-bold">29 лет</dd>
            </div>
          </dl>
        </aside>

        {/* Хронология */}
        <div>
          <p className="reader-text text-muted">
            <span className="dropcap">
              Перси Биши Шелли прожил всего двадцать девять лет, но успел стать самым
              радикальным поэтом английского романтизма: атеистом, изгнанным из Оксфорда,
              республиканцем, писавшим манифесты в стихах. «Озимандию» он написал в
              двадцать пять — за четыре с половиной года до гибели.
            </span>
          </p>

          <ol className="relative mt-10 space-y-0 border-l border-line pl-8">
            {BIOGRAPHY.map((e, i) => (
              <li key={e.year} className="relative pb-10 last:pb-0">
                <span
                  className="absolute -left-[41px] top-1 flex h-5 w-5 items-center justify-center border border-accent bg-paper"
                  aria-hidden
                >
                  <span className="block h-1.5 w-1.5 rotate-45 bg-accent" />
                </span>
                <p className="font-display text-sm font-bold tracking-[0.2em] text-accent">
                  {e.year}
                </p>
                <h3 className="mt-1 font-display text-xl font-bold">{e.title}</h3>
                <p className="reader-text mt-2 text-[16px] text-ink/90">{e.text}</p>
                {i === 6 && (
                  <div className="mt-4 border-l-2 border-accent bg-accent-soft/50 px-4 py-3">
                    <p className="font-serif text-[15px] italic leading-relaxed">
                      «Я встретил путника из страны далёкой…» — сонет, написанный в декабре
                      1817 года, стал самым известным стихотворением Шелли и одним из самых
                      узнаваемых сонетов английской литературы.
                    </p>
                  </div>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </PageShell>
  );
}
