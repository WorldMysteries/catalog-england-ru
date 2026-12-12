import { author, book, chapters, pageTitle, synopsis, type Page } from './book';
import { Icon, Flourish } from './Icons';
import { Dialogs } from './Dialogs';
import { About, Guide } from './Guide';
import { Reader } from './Reader';

function Header({ page }: { page: Page }) {
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <a className="brand" href="index.html" aria-label="Бейкер-стрит. На главную">
          <img alt="" width="42" height="49" src="images/holmes.png" />
          <span>Бейкер-стрит</span>
        </a>
        <nav aria-label="Основная навигация" className="desktop-nav">
          <a href={page === 'home' ? '#contents' : 'index.html#contents'} data-contents="" aria-current={page === 'home' ? 'page' : undefined}>Оглавление</a>
          <a href="characters.html" aria-current={page === 'guide' ? 'page' : undefined}>Герои и места</a>
          <a href="about.html" aria-current={page === 'about' ? 'page' : undefined}>О книге</a>
        </nav>
        <div className="tools js-only">
          <button type="button" className="icon-btn find-btn" data-dialog="search" aria-label="Поиск по книге" title="Поиск по книге"><Icon name="search" /></button>
          <button type="button" className="bookmarks-btn" data-dialog="bookmarks" aria-label="Закладки" title="Закладки"><Icon name="bookmark" /><span>Закладки</span></button>
          <div className="divider" />
          <button type="button" className="icon-btn font-btn" data-dialog="settings" aria-label="Аа: Настройки чтения" title="Настройки чтения">Аа</button>
          <button type="button" className="icon-btn theme-btn" data-night="" aria-label="Ночная тема" title="Ночная тема"><Icon name="moon" /><Icon name="sun" /></button>
          <button type="button" className="icon-btn menu-btn" data-dialog="menu" aria-label="Меню"><Icon name="menu" /></button>
        </div>
      </div>
    </header>
  );
}

export function StartLink() {
  return (
    <a className="btn start" data-start="" href={chapters[0].href}>
      <Icon name="open" size={22} /><span>Начать чтение</span>
    </a>
  );
}

function Home() {
  const hours = Math.round(chapters.reduce((min, ch) => min + ch.minutes, 0) / 60);
  return (
    <main id="main">
      <section className="cover" aria-labelledby="book-title">
        <img src="images/moor.webp" className="cover-engraving" width="1280" height="720" fetchPriority="high"
          alt="Чёрная собака воет на луну над окутанным туманом Баскервиль-холлом" />
        <div className="wrap cover-inner">
          <div className="cover-copy">
            <p className="author">{author}</p>
            <h1 id="book-title">Собака <br />Баскервилей</h1>
            <p className="synopsis">{synopsis}</p>
            <div className="start-row">
              <StartLink />
              <span className="reading-time"><Icon name="clock" size={18} /><span id="time-label">Около {hours} часов</span></span>
            </div>
          </div>
        </div>
      </section>
      <section className="contents wrap" id="contents" aria-labelledby="contents-title">
        <div className="section-title">
          <Flourish /><h2 id="contents-title">Оглавление</h2><Flourish />
        </div>
        <ol className="chapter-grid">
          {chapters.map(ch => (
            <li className="chapter-entry" key={ch.number}>
              <a className="chapter-link" href={ch.href}>
                <img className="engraving thumb" src={ch.image} alt="" width="96" height="76" loading="lazy" />
                <div className="chapter-info">
                  <div className="entry-top">
                    <span className="kicker">Глава {ch.roman}</span>
                    <span className="entry-time" data-minute={ch.number}>{ch.minutes} мин</span>
                  </div>
                  <h3>{ch.title}</h3>
                </div>
              </a>
              <button type="button" data-mark={ch.number} className="icon-btn chapter-save js-only" aria-label={`В закладки: ${ch.title}`} aria-pressed="false">
                <Icon name="bookmark" size={21} />
              </button>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <a className="colophon" href="index.html">{book}</a>
        <nav aria-label="Ссылки в конце страницы">
          <a href="index.html#contents">Оглавление</a>
          <a href="characters.html">Герои и места</a>
          <a href="about.html">О книге</a>
        </nav>
        <a href="#top" className="to-top">Наверх <Icon name="up" size={18} /></a>
      </div>
    </footer>
  );
}

export default function App({ page = 'home', archived = false }: { page?: Page; archived?: boolean }) {
  const chapter = typeof page === 'object' ? page : undefined;
  const catalog = chapters.map(({ number, roman, title, href }) => ({ number, roman, title, href }));
  return (
    <html lang="ru" data-theme="paper">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
        <title>{pageTitle(page)}</title>
        <meta name="description" content={`${author}. «${book}». ${synopsis} Перевод Е. Н. Ломиковской.`} />
        <link rel="icon" type="image/png" href="images/icon.png" />
        <link rel="stylesheet" href="book.css" />
        <script src="reader.js"></script>
      </head>
      <body className={`page-${chapter ? 'reader' : page}`} data-current={chapter?.number} id="top">
        <a className="skip-link" href="#main">К тексту</a>
        <Header page={page} />
        {page === 'home' ? <Home /> : page === 'guide' ? <Guide /> : page === 'about' ? <About archived={archived} /> : <Reader chapter={page} />}
        <Footer />
        <Dialogs chapter={chapter?.number} />
        <script type="application/json" id="catalog" dangerouslySetInnerHTML={{ __html: JSON.stringify(catalog) }} />
      </body>
    </html>
  );
}