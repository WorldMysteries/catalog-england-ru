import { Bookmark, Keyboard, Trash2 } from "lucide-react";
import { PAGES } from "../data/content";
import { PageShell, ReaderControls } from "../components/Chrome";
import { useReader } from "../context/ReaderContext";

export default function About() {
  const { bookmarks, navigate, toggleBookmark } = useReader();

  return (
    <PageShell pageId="about">
      <div className="mt-10 space-y-12">
        {/* О проекте */}
        <section>
          <h2 className="font-display text-2xl font-bold sm:text-3xl">О проекте</h2>
          <div className="reader-text mt-4 space-y-4 text-ink/90">
            <p className="dropcap">
              Это многостраничное издание сонета «Озимандия» Перси Биши Шелли — книга для
              чтения, собранная из восьми страниц: от оглавления и текста стихотворения до
              биографии, разбора, переводов, исторического контекста и наследия.
            </p>
            <p>
              Издание задумано как тихая комната для медленного чтения: удобная
              типографика, три темы оформления, построчные примечания к сонету и шесть
              русских переводов для сравнения. Всё работает в браузере, без регистрации и
              сети: темы, размер шрифта и закладки сохраняются локально.
            </p>
          </div>
        </section>

        {/* Источники */}
        <section>
          <h2 className="font-display text-2xl font-bold sm:text-3xl">Источники</h2>
          <ul className="mt-4 space-y-3 text-[15px] leading-relaxed text-muted">
            <li className="border-l-2 border-accent pl-4">
              <span className="font-bold text-ink">Оригинал сонета</span> — Percy Bysshe
              Shelley, «Ozymandias», The Examiner, 11 января 1818 (псевдоним Glirastes).
            </li>
            <li className="border-l-2 border-accent pl-4">
              <span className="font-bold text-ink">Перевод Бальмонта</span> — К. Д.
              Бальмонт, «Из Перси Биши Шелли», 1893; сверен с Викитекой (издания 1903 и
              1921 годов).
            </li>
            <li className="border-l-2 border-accent pl-4">
              <span className="font-bold text-ink">Переводы Брюсова, Зорина, Левика,
              Топорова и Минского</span> — по антологиям и публикациям в открытых
              источниках; фрагменты отмечены многоточием.
            </li>
            <li className="border-l-2 border-accent pl-4">
              <span className="font-bold text-ink">Разбор и контекст</span> — LitCharts,
              SparkNotes, Poetry Database, Wikipedia (статьи «Ozymandias» и «Percy
              Bysshe Shelley»), Британский музей (о «Младшем Мемноне»).
            </li>
          </ul>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">
            Оригинал сонета и переводы, опубликованные до 1930-х годов, находятся в
            общественном достоянии. Изображения в издании — художественные иллюстрации,
            созданные специально для него.
          </p>
        </section>

        {/* Закладки */}
        <section>
          <h2 className="flex items-center gap-3 font-display text-2xl font-bold sm:text-3xl">
            <Bookmark className="h-6 w-6 text-accent" />
            Мои закладки
          </h2>
          {bookmarks.length === 0 ? (
            <p className="mt-4 text-[15px] leading-relaxed text-muted">
              Пока пусто. Нажмите кнопку «Закладка» на любой странице — и она появится
              здесь. Закладки хранятся в вашем браузере.
            </p>
          ) : (
            <ul className="mt-4 space-y-2">
              {bookmarks.map((b) => {
                const info = PAGES.find((p) => p.id === b.page);
                return (
                  <li
                    key={b.page}
                    className="flex items-center justify-between gap-3 border border-line bg-card px-4 py-3"
                  >
                    <button
                      onClick={() => navigate(b.page)}
                      className="flex items-center gap-3 text-left"
                    >
                      <span className="font-display text-sm font-bold text-accent">
                        {info?.num ?? "—"}
                      </span>
                      <span className="font-sans text-sm font-bold">{b.title}</span>
                    </button>
                    <button
                      onClick={() => toggleBookmark(b.page)}
                      className="flex items-center gap-1.5 font-sans text-xs text-muted transition-colors hover:text-accent"
                      aria-label={`Убрать закладку: ${b.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Убрать
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Настройки и клавиши */}
        <section>
          <h2 className="flex items-center gap-3 font-display text-2xl font-bold sm:text-3xl">
            <Keyboard className="h-6 w-6 text-accent" />
            Чтение и клавиши
          </h2>
          <div className="mt-4">
            <ReaderControls copyText={undefined} />
          </div>
          <ul className="mt-5 space-y-2 font-sans text-sm text-muted">
            <li className="flex items-center gap-3">
              <kbd className="rounded border border-line bg-card px-2 py-0.5 font-sans text-xs">←</kbd>
              <kbd className="rounded border border-line bg-card px-2 py-0.5 font-sans text-xs">→</kbd>
              <span>— предыдущая и следующая страницы</span>
            </li>
            <li className="flex items-center gap-3">
              <kbd className="rounded border border-line bg-card px-2 py-0.5 font-sans text-xs">1–8</kbd>
              <span>— переход к странице по номеру</span>
            </li>
            <li className="flex items-center gap-3">
              <kbd className="rounded border border-line bg-card px-2 py-0.5 font-sans text-xs">T</kbd>
              <span>— смена темы оформления</span>
            </li>
          </ul>
        </section>
      </div>
    </PageShell>
  );
}
