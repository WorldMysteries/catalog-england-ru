import { chapters, type Chapter } from './book';
import { Icon, Flourish } from './Icons';

function Paragraph({ text: raw, id }: { text: string; id: string }) {
  // Keep initials, short prepositions and dialogue punctuation with their words.
  const text = raw
    .replace(/([A-ZА-Я]\.) (?=[A-ZА-Я]\.)/g, '$1\u00a0')
    .replace(/(^|\s)([ВвИиКкОоСсУу]) (?=\S)/g, '$1$2\u00a0')
    .replace(/^\u2013 /, '\u2013\u00a0')
    .replace(/ \u2013 /g, '\u00a0\u2013 ');
  if (text.startsWith('# ')) return <p id={id} className="letter-date">{text.substring(2)}</p>;
  const date = text.match(/^Октября \d+-го\./)?.[0];
  if (date) return <p id={id} className="diary"><em>{date}</em>{text.slice(date.length)}</p>;
  const dropCap = id === 'p1' && /^[А-ЯЁ]/.test(text);
  return <p id={id} className={dropCap ? 'drop-cap' : undefined}>{text}</p>;
}

export function Reader({ chapter }: { chapter: Chapter }) {
  const { number, roman, title, minutes, image, paragraphs } = chapter;
  const previous = chapters[number - 2];
  const next = chapters[number];
  const contents = 'index.html#contents';
  return (
    <>
      <main className="reading" id="main">
        <article aria-labelledby="chapter-heading">
          <header className="chapter-intro">
            <img src={image} className="engraving chapter-art" width="125" height="98" alt="" />
            <div className="kicker embellished"><Flourish />Глава {roman}<Flourish /></div>
            <h1 id="chapter-heading">{title}</h1>
            <div className="reading-time"><Icon name="clock" size={16} />{minutes} мин чтения</div>
          </header>
          <div className="book-text prose" id="text">
            {paragraphs.map((p, i) => <Paragraph key={i} id={`p${i + 1}`} text={p} />)}
          </div>
          <div className="end-mark" id="end">
            <Flourish />{next ? <span className="diamond" /> : 'Конец'}<Flourish />
          </div>
        </article>
        <nav className="turn-page" aria-label="Переход между главами">
          <a href={previous?.href ?? contents} rel={previous && 'prev'}>
            <span><Icon name="prev" size={18} />{previous ? `Глава ${previous.roman}` : 'Оглавление'}</span>
            {previous?.title ?? 'Все главы'}
          </a>
          <a href={next?.href ?? 'index.html'} rel={next && 'next'}>
            <span>{next ? `Глава ${next.roman}` : 'На главную'}<Icon name="next" size={18} /></span>
            {next?.title ?? 'Собака Баскервилей'}
          </a>
        </nav>
      </main>
      <nav className="reading-bar js-only" aria-label="Управление чтением">
        <div className="progress" aria-hidden="true"><div id="progress-fill"></div></div>
        <div className="bar-inner">
          <a className="icon-btn" id="previous" href={previous?.href ?? contents}
            aria-label={previous ? 'Предыдущая глава' : 'К оглавлению'} title={previous ? 'Предыдущая глава' : 'К оглавлению'}>
            <Icon name="prev" size={21} />
          </a>
          <button className="pick-chapter" data-dialog="chapters" aria-label={`Оглавление. Глава ${number} из 15`}>
            <Icon name="list" size={20} />Глава {number} из 15<Icon name="down" size={16} />
          </button>
          <span id="progress-label" title="Прочитано в этой главе">0%</span>
          <button data-position-mark="" aria-label="Поставить закладку"><Icon name="bookmark" size={19} /><span>Поставить закладку</span></button>
          <a className="icon-btn" id="next" href={next?.href ?? 'index.html'}
            aria-label={next ? 'Следующая глава' : 'На главную'} title={next ? 'Следующая глава' : 'На главную'}>
            <Icon name="next" size={21} />
          </a>
        </div>
      </nav>
    </>
  );
}