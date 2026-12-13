import { Brand, Contents, Header, PageLinks, Panels } from './Controls'
import { Icon, Flourish } from './Icons'
import { chapters, pages, people, places, type Chapter, type Entry, type Page } from './edition'

export { pages }

const bookTitle = 'Оливер Твист'
const author = 'Чарльз Диккенс'
const summary = 'История мальчика-сироты, сохранившего доброе сердце в трущобах викторианского Лондона.'

function StartReading() {
  return (
    <div className="reading-start">
      <a className="primary" href={chapters[0].file} id="start"><Icon name="book" size={22} /><span>Начать чтение</span></a>
      <span className="resume-hint" hidden />
    </div>
  )
}

function Home() {
  return (
    <>
      <section className="cover" aria-labelledby="book-title">
        <div className="cover-art" role="img" aria-label="Мальчик с узелком смотрит на окутанный туманом Лондон" />
        <div className="page-width">
          <div className="cover-copy">
            <p className="eyebrow">{author}</p>
            <h1 id="book-title">{bookTitle}</h1>
            <Flourish />
            <p className="summary">{summary}</p>
            <StartReading />
          </div>
        </div>
      </section>
      <Contents />
    </>
  )
}

function ChapterText({ chapter }: { chapter: Chapter }) {
  const notes: string[] = []
  return (
    <>
      <div className="prose" id="text">
        {chapter.paragraphs.map((paragraph, index) => {
          const id = `p${index + 1}`
          if (paragraph === '***') return <hr className="scene-break" key={id} id={id} />
          const type = paragraph.startsWith('\u2013') ? 'speech' : paragraph.startsWith('«ПЯТЬ ГИНЕЙ') ? 'notice' : undefined
          return (
            <p key={id} id={id} className={type}>
              {paragraph.split(/ ?\{([^}]+)\}/g).map((part, i) => {
                if (i % 2 === 0) return part
                const n = notes.push(part)
                return <sup key={n}><a id={`ref${n}`} href={`#note${n}`} role="doc-noteref" aria-label={`Примечание ${n}`}>{n}</a></sup>
              })}
            </p>
          )
        })}
      </div>
      {notes.length > 0 && (
        <section className="notes" role="doc-endnotes" aria-label="Примечания">
          <h2>Примечания</h2>
          <ol>{notes.map((note, index) => (
            <li id={`note${index + 1}`} key={note}>{note}{' '}
              <a href={`#ref${index + 1}`} role="doc-backlink">К тексту</a>
            </li>
          ))}</ol>
        </section>
      )}
    </>
  )
}

function ReadingPage({ chapter }: { chapter: Chapter }) {
  const prev = chapters[chapter.number - 2]
  const next = chapters[chapter.number]
  return (
    <article className="reading-page">
      <header className="chapter-heading">
        <p className="eyebrow">{bookTitle}</p>
        <h1>Глава {chapter.roman}</h1>
        <p className="chapter-title">{chapter.title}</p>
        <Flourish />
      </header>
      <ChapterText chapter={chapter} />
      {!next && <p className="end">Конец</p>}
      <nav className="pager" aria-label="Листать главы">
        <a href={prev?.file ?? 'index.html'} rel="prev">
          <Icon name="arrowLeft" size={20} />{prev ? `Глава ${prev.roman}` : 'К книге'}
        </a>
        <a className="pager-index" href="index.html#contents" data-panel="chapters" aria-label="Оглавление">
          <Icon name="list" size={21} /><span>Оглавление</span>
        </a>
        <a href={next?.file ?? 'o-knige.html'} rel="next">
          {next ? `Глава ${next.roman}` : 'О книге'}<Icon name="arrowRight" size={20} />
        </a>
      </nav>
    </article>
  )
}

function Entries({ entries }: { entries: Entry[] }) {
  return (
    <ul className="entries">
      {entries.map(entry => {
        const chapter = chapters[entry.chapter - 1]
        return (
          <li key={entry.name}>
            {entry.image && <img loading="lazy" src={`images/${entry.image}.webp`} width="118" height="118" alt="" />}
            <div>
              <h3>{entry.name}</h3>
              <p>{entry.description}</p>
              <a className="jump-link" href={`${chapter.file}#p${entry.paragraph}`}>
                Глава {chapter.roman}<Icon name="arrowRight" size={16} />
              </a>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

function Guide() {
  return (
    <article className="companion guide">
      <header className="companion-heading">
        <p className="eyebrow">{bookTitle}</p>
        <h1>Герои и места</h1>
        <Flourish />
      </header>
      <nav className="guide-links" aria-label="Перейти к разделу">
        <a href="#people">Герои <Icon name="down" size={15} /></a>
        <a href="#places">Места <Icon name="down" size={15} /></a>
      </nav>
      <section id="people" aria-label="Герои">
        <h2 className="visually-hidden">Герои</h2>
        <Entries entries={people} />
      </section>
      <section id="places">
        <h2>Места</h2>
        <Entries entries={places} />
      </section>
      <StartReading />
    </article>
  )
}

function About({ standalone }: { standalone: boolean }) {
  return (
    <article className="companion about">
      <header className="companion-heading">
        <p className="eyebrow">{bookTitle}</p>
        <h1>О книге</h1>
        <Flourish />
      </header>
      <div className="about-text">
        <img src="images/dickens.webp" width="212" height="212" alt="Чарльз Диккенс" />
        <p>У мальчика, родившегося в доме призрения, нет ни семьи, ни имени. Фамилию ему дают по алфавиту: предыдущему сироте досталась буква «С», а Оливеру выпала «Т». Так начинается история Оливера Твиста.</p>
        <p>За пределами родного городка Оливера ждёт Лондон. У Диккенса этот город можно узнать по запаху книжных лавок, скрипу колёс на мостовой и огонькам газовых фонарей над тёмной водой Темзы.</p>
        <h2>Как выходил роман</h2>
        <p>Чарльз Диккенс (1812&ndash;1870) начал «Оливера Твиста», когда ещё работал над «Посмертными записками Пиквикского клуба». Главы его второго романа печатались с февраля 1837 года по апрель 1839 года в лондонском журнале <i lang="en">Bentley’s Miscellany</i>.</p>
        <p>Осенью 1838 года, ещё до окончания журнальной публикации, роман вышел отдельным изданием в трёх томах. Иллюстрации для первых читателей создал английский художник Джордж Крукшенк.</p>
        <h2>Об этом издании</h2>
        <p>Все 53 главы даны в переводе М. П. Волошиновой и И. И. Ясинского под редакцией М. А. Орлова. Перевод напечатан в первом томе полного собрания сочинений Чарльза Диккенса, в приложении к журналу «Природа и люди» за 1909 год.</p>
        <p>Дореформенное написание приведено к современной орфографии, исправлены отдельные опечатки. Имена героев и названия мест сохранены в передаче переводчиков. Иллюстрации созданы для этого издания.</p>
        <p className="credit">Источник текста: <a href="http://az.lib.ru/d/dikkens_c/text_1838_oliver_twist-oldorfo.shtml" target="_blank" rel="noreferrer">Библиотека Максима Мошкова</a>. Распознавание текста: М. Н. Бычков.</p>
      </div>
      <StartReading />
      {!standalone && (
        <a className="download" href="oliver-twist.zip" download="oliver-twist.zip">
          <Icon name="download" size={19} />Скачать книгу для чтения без интернета
        </a>
      )}
    </article>
  )
}

function titleFor(page: Page) {
  const suffix = `${bookTitle} | ${author}`
  switch (page.kind) {
    case 'chapter': return `Глава ${page.chapter.roman} | ${suffix}`
    case 'guide': return `Герои и места | ${suffix}`
    case 'about': return `О книге | ${suffix}`
    default: return suffix
  }
}

export default function App({ page = pages[0], standalone = false }: { page?: Page; standalone?: boolean }) {
  const chapter = page.kind === 'chapter' ? page.chapter : undefined
  const shared = page.kind === 'home' && !standalone ? { 'vite-ignore': '' } : {}
  return (
    <html lang="ru" data-theme="paper">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{titleFor(page)}</title>
        <meta name="description" content={chapter ? `Глава ${chapter.roman}. ${chapter.title}.` : summary} />
        <link rel="icon" type="image/svg+xml" href="images/feather.svg" {...shared} />
        <script src="reader.js" {...shared}></script>
        <link rel="stylesheet" href="style.css" {...shared} />
        <noscript><style>{'.interactive { display: none !important }'}</style></noscript>
      </head>
      <body className={page.kind} data-chapter={chapter?.number} data-roman={chapter?.roman}>
        <a className="skip-link" href="#main">К основному тексту</a>
        <Header page={page} />
        <main id="main">
          {page.kind === 'home' && <Home />}
          {page.kind === 'guide' && <Guide />}
          {page.kind === 'about' && <About standalone={standalone} />}
          {chapter && <ReadingPage chapter={chapter} />}
        </main>
        <footer className="site-footer">
          <div className="page-width">
            <Brand />
            <nav aria-label="В конце страницы"><PageLinks page={page} /></nav>
            <button type="button" className="bookmark-tool interactive" data-panel="bookmarks">
              <Icon name="bookmark" size={19} />Закладки
            </button>
          </div>
        </footer>
        <Panels page={page} />
      </body>
    </html>
  )
}