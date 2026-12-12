import { author, book, chapters, characters, places } from './book';
import { Icon, Flourish } from './Icons';

function Section({ type, title, entries }: { type: string; title: string; entries: typeof characters }) {
  return (
    <section id={type} className="guide-section">
      <div className="section-title"><Flourish /><h2>{title}</h2><Flourish /></div>
      <div className="guide-list">
        {entries.map(([name, description, ch, p], i) => (
          <article key={name}>
            <img className="engraving" src={`images/${type}-${i + 1}.webp`} width="145" height="146" loading="lazy" alt="" />
            <div>
              <h3>{name}</h3>
              <p>{description}</p>
              <a href={`${chapters[ch - 1].href}#p${p}`} aria-label={`Глава ${chapters[ch - 1].roman}: ${name}`}>
                Глава {chapters[ch - 1].roman} <Icon name="next" size={17} />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Guide() {
  return (
    <main className="wrap guide" id="main">
      <div className="page-title">
        <p className="kicker">{book}</p>
        <h1>Герои и места</h1>
        <nav aria-label="Разделы справочника"><a href="#character">Действующие лица</a><span className="diamond" /><a href="#place">Места действия</a></nav>
      </div>
      <Section title="Действующие лица" type="character" entries={characters} />
      <Section title="Места действия" type="place" entries={places} />
    </main>
  );
}

export function About({ archived }: { archived: boolean }) {
  return (
    <main className="about" id="main">
      <article>
        <div className="page-title">
          <p className="kicker">{author}</p>
          <h1>О книге</h1>
          <img className="engraving" src="images/place-2.webp" alt="Баскервиль-холл" width="210" height="192" />
        </div>
        <div className="prose">
          <p>У калитки, ведущей из тисовой аллеи на болото, находят мёртвым сэра Чарльза Баскервиля. На теле нет следов насилия, но доктор Мортимер замечает неподалёку отпечатки лап огромной собаки. Неужели правду говорит старое предание о проклятии рода Баскервилей?</p>
          <p>Из Канады едет наследник поместья, и Мортимер спешит за советом к Шерлоку Холмсу. Так начинается одно из самых известных расследований сыщика с Бейкер-стрит.</p>
          <h2>От журнала к книге</h2>
          <p>«Собака Баскервилей» <span lang="en">(The Hound of the Baskervilles)</span> стала третьей из четырёх повестей Артура Конан Дойла о Шерлоке Холмсе. Первые читатели знакомились с ней по частям: с августа 1901 года по апрель 1902 года повесть печаталась в лондонском журнале <span lang="en">The Strand Magazine</span> с иллюстрациями Сидни Пэджета.</p>
          <p>К этому времени автор уже успел проститься с героем в рассказе «Последнее дело Холмса». Для новой истории он выбрал более ранний период жизни сыщика, до событий у Рейхенбахского водопада. Отдельной книгой повесть вышла в 1902 году.</p>
          <h2>Русское издание</h2>
          <p>В том же году в Санкт-Петербурге напечатали перевод Елены Николаевны Ломиковской. Именно этот перевод лежит в основе настоящего издания. Все пятнадцать глав даны в современной орфографии, с исправлением опечаток и уточнением написания имён. Особенности речи героев сохранены.</p>
          <p className="source">Источник: <a href="https://ru.wikisource.org/w/index.php?oldid=5837429" target="_blank" rel="noopener noreferrer">Викитека, издание 1902 года</a>. Текст повести и перевод находятся в общественном достоянии.</p>
        </div>
      </article>
      <div className="about-links">
        <a className="btn" href={chapters[0].href} data-start=""><Icon name="open" /><span>Начать чтение</span></a>
        {!archived && <a className="archive-link" href="baskervilles.zip" download="baskervilles.zip"><Icon name="save" size={19} />Скачать книгу в ZIP</a>}
      </div>
    </main>
  );
}