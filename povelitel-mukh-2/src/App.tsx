import type { ReactNode } from 'react';
import { author, bookTitle, chapterFile, chapters, people, places } from './edition';

export { chapters };

type PageKind = 'home' | 'chapter' | 'characters' | 'bookmarks' | 'about';
type Page = { kind?: PageKind; number?: number };
const pad = (n: number) => String(n).padStart(2, '0');

const paths: Record<string, ReactNode> = {
  book: <><path d="M3 4.5c3.5-.8 6.2.1 9 2.2v14c-2.8-2.1-5.5-3-9-2.2zM21 4.5c-3.5-.8-6.2.1-9 2.2v14c2.8-2.1 5.5-3 9-2.2z" /></>,
  bookmark: <path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.5 1.5m11.2 11.2 1.5 1.5m0-14.2-1.5 1.5M6.4 17.6l-1.5 1.5" /></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  back: <path d="M20 12H5m6-6-6 6 6 6" />,
  up: <path d="M12 20V4m-6 6 6-6 6 6" />,
  close: <path d="m6 6 12 12M6 18 18 6" />,
  check: <path d="m4 12 5 5L20 6" />,
  circleCheck: <><circle cx="12" cy="12" r="9" /><path d="m7.5 12 3 3 6-6" /></>,
  menu: <path d="M3 6h18M3 12h18M3 18h18" />,
  list: <><path d="M8 6h13M8 12h13M8 18h13" /><path d="M3 6h.1M3 12h.1M3 18h.1" strokeWidth="2.7" /></>,
  down: <path d="m6 9 6 6 6-6" />,
  forward: <path d="m9 5 7 7-7 7" />,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></>,
  minus: <path d="M5 12h14" />,
  plus: <path d="M5 12h14M12 5v14" />,
  leaf: <><path d="M20 3C9 2 2 8 5 16c9 5 16-2 15-13Z" /><path d="M3 21 15 9" /></>,
};

function Icon({ name, size = 20, className = '' }: { name: string; size?: number; className?: string }) {
  return <svg className={`icon ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function Brand() {
  return <a className="brand" href="./index.html" aria-label="Литера. К обзору книги">
    <svg className="brand-mark" viewBox="0 0 44 38" fill="none" aria-hidden="true"><g stroke="currentColor" strokeWidth="2.05" strokeLinejoin="round" strokeLinecap="round"><path d="M3 9c7-.5 12 1.6 18.5 5.5V34C15.7 30.4 9.8 28.6 3 29zM40 9c-7-.5-12 1.6-18.5 5.5V34C27.3 30.4 33.2 28.6 40 29z"/><path d="M7 4.5c5.8.4 10.6 2.8 14.5 6.2C25.7 7.2 30.5 5 36 4.5M7 13c4.5.4 8 1.8 11 3.7M7 17.2c4.5.4 8 1.8 11 3.7M25 16.7c3.4-2.1 6.9-3.3 11-3.7"/></g></svg>
    <span>Литера</span>
  </a>;
}

function Header({ kind }: { kind: PageKind }) {
  return <header className="site-header" id="top"><div className="wrap header-inner">
    <Brand />
    <nav className="main-nav" aria-label="Основная навигация">
      <a className={`nav-link ${kind === 'home' || kind === 'about' ? 'current' : ''}`} href="./index.html" aria-current={kind === 'home' ? 'page' : undefined}>Обзор книги</a>
      <a className={`nav-link ${kind === 'chapter' ? 'current' : ''}`} href="./index.html#contents">Оглавление</a>
      <a className={`nav-link ${kind === 'characters' ? 'current' : ''}`} href="./characters.html" aria-current={kind === 'characters' ? 'page' : undefined}>Герои и места</a>
    </nav>
    <div className="header-tools">
      <a className={`saved-link ${kind === 'bookmarks' ? 'selected' : ''}`} href="./bookmarks.html" aria-label="Мои закладки"><Icon name="bookmark" size={18}/><span>Закладки</span><i className="saved-dot" hidden /></a>
      <span className="header-divider"/>
      <button className="icon-button theme-trigger" data-open="appearance" title="Настройки оформления" aria-label="Настройки оформления" aria-haspopup="dialog"><Icon name="sun" size={21}/></button>
      <button className="icon-button mobile-trigger" data-open="mobile-menu" aria-label="Открыть меню" aria-haspopup="dialog"><Icon name="menu"/></button>
    </div>
  </div></header>;
}

function Footer() {
  return <footer className="site-footer"><div className="wrap footer-inner"><div className="footer-brand"><Brand/><span>Библиотека классики</span></div><nav aria-label="Внизу страницы"><a href="./about.html">Об издании</a><a href="#top">Наверх <Icon name="up" size={15}/></a></nav></div></footer>;
}

function Kicker({ children }: { children: ReactNode }) {
  return <div className="kicker"><span aria-hidden="true"/>{children}</div>;
}

function BookButton() {
  return <button className="save-book" data-save-book="" aria-pressed="false" aria-label="Добавить книгу в закладки" title="Добавить книгу в закладки"><Icon name="bookmark" size={19}/><span data-save-label>В закладки</span></button>;
}

function ChapterList({ compact = false, current }: { compact?: boolean; current?: number }) {
  return <ol className={compact ? 'compact-chapters' : 'chapter-list'}>{chapters.map((c, index) => <li key={c.title} data-chapter-item={index + 1}>
    <a href={chapterFile(index + 1)} aria-current={current === index + 1 ? 'page' : undefined}>
      <span className="chapter-number">{pad(index + 1)}</span>
      <span className="chapter-name"><span>{c.title}</span>{!compact && <small>{c.summary}</small>}</span>
      <span className="chapter-status" title="Прочитано" hidden><Icon name="check" size={16}/></span>
      <Icon name={compact ? 'forward' : 'arrow'} size={compact ? 15 : 20} className="chapter-arrow"/>
    </a>
  </li>)}</ol>;
}

function Home() {
  return <main id="main-content">
    <section className="hero" aria-labelledby="book-title">
      <div className="hero-art"><img src="./images/island.webp" width="1800" height="1191" alt="Гравюра: дикий кабан в зарослях тропического острова на фоне закатного солнца" fetchPriority="high"/></div>
      <div className="wrap hero-inner"><div className="hero-copy">
        <Kicker>Зарубежная классика</Kicker>
        <h1 id="book-title">Повелитель<br/>мух</h1>
        <div className="book-author">Уильям Голдинг</div>
        <p className="hero-description">Необитаемый остров. Мир без взрослых.<br className="desktop-break"/> Роман-притча о хрупкости цивилизации<br className="desktop-break"/> и природе человека.</p>
        <div className="hero-actions"><a className="primary-button" id="start-reading" href={chapterFile(1)}><Icon name="book" size={19}/><span>Начать чтение</span><Icon name="arrow" size={17}/></a><BookButton/></div>
      </div></div>
    </section>
    <div className="wrap book-details">
      <section className="contents" id="contents" aria-labelledby="contents-heading">
        <div className="section-heading"><h2 id="contents-heading">Оглавление</h2><span className="chapter-count">12 глав</span></div>
        <div className="home-progress" id="home-progress" hidden><span id="home-progress-label"/><div><i/></div></div>
        <ChapterList/>
      </section>
      <aside className="edition-aside" aria-labelledby="edition-heading">
        <div className="aside-eyebrow"><span/>О произведении</div>
        <h2 id="edition-heading">О книге</h2>
        <p>Дебютный роман Уильяма Голдинга, ставший одной из главных притч XX века.</p>
        <dl className="book-facts"><div><dt>Первая публикация</dt><dd>1954 год</dd></div><div><dt>Жанр</dt><dd>Роман-притча</dd></div><div><dt>Оригинал</dt><dd lang="en" className="original-title">Lord of the Flies</dd></div></dl>
        <a className="text-link" href="./about.html">Подробнее о книге <Icon name="arrow" size={16}/></a>
        <div className="edition-note"><img src="./images/conch.webp" alt="" width="112" height="74" loading="lazy"/><h3>Читательский путеводитель</h3><p>Пересказ каждой главы, заметки на полях и справочник героев. Для внимательного чтения в своём темпе.</p></div>
      </aside>
    </div>
  </main>;
}

function BackLink() {
  return <a className="back-link" href="./index.html"><Icon name="back" size={16}/>К обзору книги</a>;
}

function Reader({ number }: { number: number }) {
  const chapter = chapters[number - 1];
  return <main id="main-content" className="reader-page">
    <div className="reading-toolbar"><div className="wrap toolbar-inner"><BackLink/><span className="toolbar-book">Повелитель мух</span><div className="reading-tools">
      <button data-open="chapter-menu" className="toolbar-link" aria-label="Открыть оглавление" aria-haspopup="dialog"><Icon name="list" size={18}/><span>Оглавление</span></button>
      <span className="header-divider"/><button className="icon-button" data-save-place="" aria-label="Сохранить место в закладках" aria-pressed="false" title="Сохранить место в закладках"><Icon name="bookmark" size={18}/></button>
      <button data-open="appearance" className="font-trigger" aria-label="Настройки чтения" aria-haspopup="dialog">Аа</button>
    </div></div><div className="reading-track" role="progressbar" aria-label="Прогресс главы" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}><span/></div></div>
    <article className="reading-column" id="reading-article">
      <header className="chapter-heading"><Kicker>Глава {pad(number)} из 12</Kicker><h1>{chapter.title}</h1><p>Редакционный пересказ</p></header>
      <div className="chapter-prose">{chapter.paragraphs.map((p, i) => <p key={i} id={`paragraph-${i + 1}`}>{p}</p>)}</div>
      <aside className="margin-note"><span className="aside-eyebrow"><Icon name="leaf" size={16}/>На полях</span><p>{chapter.margin}</p></aside>
      <div className="chapter-end"><span className="end-ornament" aria-hidden="true"><i/><i/><i/></span><button className="completion-button" data-complete="" aria-pressed="false"><Icon name="circleCheck" size={17}/><span>Отметить прочитанной</span></button></div>
      <nav className="chapter-turns" aria-label="Переход между главами">
        <a className="turn-prev" href={number > 1 ? chapterFile(number - 1) : './index.html#contents'} data-prev=""><Icon name="back"/><span><small>{number > 1 ? 'Предыдущая глава' : 'К книге'}</small><b>{number > 1 ? chapters[number - 2].title : 'Оглавление'}</b></span></a>
        <a className="turn-next" href={number < 12 ? chapterFile(number + 1) : './index.html#contents'} data-next=""><span><small>{number < 12 ? 'Следующая глава' : 'Конец книги'}</small><b>{number < 12 ? chapters[number].title : 'К оглавлению'}</b></span><Icon name="arrow"/></a>
      </nav>
    </article>
  </main>;
}

function About() {
  return <main id="main-content" className="wrap inner-page about-page"><BackLink/>
    <header className="secondary-header"><Kicker>Контекст и история</Kicker><h1>О произведении</h1><p>Уильям Голдинг · «Повелитель мух»</p></header>
    <div className="about-layout"><article className="about-text"><section><h2>Остров как вопрос</h2><p>Что останется от привычного порядка, если исчезнут люди, которые за ним следили? В первом романе Уильяма Голдинга этот вопрос получает зримую форму: тропический остров, английские школьники и пустой горизонт.</p><p>На первый взгляд перед нами знакомое приключение о детях, оказавшихся вдали от взрослых. Но вместо истории о покорении природы Голдинг рассказывает о трудной работе совместной жизни. Каждый шалаш надо построить, каждое решение обсудить, у каждого костра кому-то придётся дежурить.</p></section>
    <section><h2>Книга и её время</h2><p>Роман <i lang="en">Lord of the Flies</i> вышел в Великобритании в 1954 году в издательстве Faber and Faber. Это была первая опубликованная книга Голдинга. Опыт Второй мировой войны заставил писателя усомниться в простом представлении о неизбежном нравственном прогрессе.</p><p>Одним из литературных собеседников книги стал приключенческий «Коралловый остров» Роберта Баллантайна. Знакомый сюжет о юных островитянах у Голдинга приводит к совсем иному итогу. В 1983 году писатель получил Нобелевскую премию по литературе.</p></section>
    <section><h2>Три образа для чтения</h2><dl className="symbol-list"><div><dt>Раковина</dt><dd>Право говорить и готовность слушать. Обратите внимание, в какой момент её звук перестаёт собирать всех вместе.</dd></div><div><dt>Огонь</dt><dd>Надежда на спасение и угроза всему острову. Значение огня меняется вместе с целью человека, который его зажигает.</dd></div><div><dt>Зверь</dt><dd>Не только предмет страха, но и способ объяснять непонятное. Разные герои, говоря о звере, говорят о разном.</dd></div></dl></section>
    <section id="edition"><h2>Об этом издании</h2><p>«Литера» предлагает читательский путеводитель, а не полный текст романа или его перевод. Каждая из двенадцати страниц содержит самостоятельный редакционный пересказ главы и короткий комментарий «На полях».</p><p>Читать можно последовательно или по оглавлению. Размер шрифта, оформление, закладки и последнее место чтения сохраняются в этом браузере. Регистрация не нужна.</p><a className="primary-button" href={chapterFile(1)}><Icon name="book" size={18}/>К первой главе<Icon name="arrow" size={16}/></a></section></article>
    <aside className="about-colophon"><img src="./images/conch.webp" width="220" height="146" alt="Гравюра с изображением морской раковины"/><div className="aside-eyebrow">Библиографическая справка</div><dl className="colophon-data"><dt>Автор</dt><dd>{author}</dd><dt>Оригинальное название</dt><dd lang="en"><i>Lord of the Flies</i></dd><dt>Первая публикация</dt><dd>1954, Великобритания</dd><dt>Язык оригинала</dt><dd>Английский</dd><dt>В этом издании</dt><dd>12 глав в пересказе</dd></dl></aside></div>
  </main>;
}

function Characters() {
  return <main id="main-content" className="wrap inner-page guide-page"><BackLink/>
    <header className="secondary-header"><Kicker>Читательский справочник</Kicker><h1>Герои и места</h1><p>Люди и пространство романа. Подробности открываются по нажатию.</p></header>
    <div className="guide-controls"><div className="guide-tabs" role="tablist" aria-label="Раздел справочника"><button id="people-tab" role="tab" data-guide-tab="people" aria-selected="true" aria-controls="people-panel">Персонажи <span>6</span></button><button id="places-tab" role="tab" data-guide-tab="places" aria-selected="false" aria-controls="places-panel" tabIndex={-1}>Места <span>4</span></button></div><label className="guide-search"><Icon name="search" size={17}/><input type="search" id="guide-search" placeholder="Найти в справочнике" aria-label="Найти в справочнике"/></label></div>
    {[{ id: 'people', items: people }, { id: 'places', items: places }].map(({ id, items }) => <section key={id} id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab`} hidden={id === 'places'}>
      {items.map((item, index) => <details className="guide-entry" key={item.name} data-search-text={`${item.name} ${item.role}`.toLowerCase()}><summary><span className="guide-number">{pad(index + 1)}</span><span className="guide-entry-name"><strong>{item.name}</strong><small>{item.role}</small></span><Icon name="plus" size={19}/></summary><div className="guide-entry-body"><p>{item.text}</p><p>{item.detail}</p><a className="text-link" href={chapterFile(item.chapter)}>Глава {item.chapter}. {chapters[item.chapter - 1].title}<Icon name="arrow" size={15}/></a></div></details>)}
      </section>)}
    <div className="search-empty" id="search-empty" hidden><h2>Ничего не найдено</h2><p>Попробуйте другое имя или название.</p><button className="text-link" id="clear-search">Сбросить поиск <Icon name="arrow" size={16}/></button></div>
  </main>;
}

function Bookmarks() {
  return <main id="main-content" className="wrap inner-page bookmarks-page"><BackLink/>
    <header className="secondary-header"><Kicker>Личное пространство</Kicker><h1>Мои закладки</h1><p>Книга и места, к которым хочется вернуться.</p></header>
    <div className="bookmark-empty" id="bookmark-empty"><Icon name="bookmark" size={37}/><h2>Здесь будут ваши закладки</h2><p>Сохраните книгу с главной страницы или отметьте<br className="desktop-break"/> нужное место во время чтения.</p><a className="primary-button" href="./index.html">К обзору книги <Icon name="arrow" size={17}/></a></div>
    <div id="saved-items" hidden><div className="saved-section-head"><h2>Сохранённое</h2><span id="saved-count"/></div>
      <div className="saved-row saved-book-row" data-saved-row="book" hidden><a href="./index.html"><Icon name="book" size={25}/><span><small>Книга целиком</small><strong>{bookTitle}</strong><em>{author}</em></span></a><button className="icon-button" data-remove="book" aria-label="Удалить книгу из закладок" title="Удалить закладку"><Icon name="close" size={17}/></button></div>
      {chapters.map((c, i) => <div className="saved-row" key={c.title} data-saved-row={i + 1} hidden><a href={`${chapterFile(i + 1)}?bookmark=1`}><span className="chapter-number">{pad(i + 1)}</span><span><small>Повелитель мух · Глава {i + 1}</small><strong>{c.title}</strong><em className="saved-position"/></span></a><button className="icon-button" data-remove={i + 1} aria-label={`Удалить закладку главы ${i + 1}`} title="Удалить закладку"><Icon name="close" size={17}/></button></div>)}
    </div>
    <section className="resume-section" id="resume-section" hidden><div className="aside-eyebrow">Последнее место чтения</div><a id="resume-link" href={chapterFile(1)}><span id="resume-title"/><Icon name="arrow"/></a></section>
    <p className="privacy-note">Закладки хранятся только в вашем браузере.</p>
  </main>;
}

function Dialog({ id, title, children, className = '' }: { id: string; title: string; children: ReactNode; className?: string }) {
  return <dialog id={id} className={`paper-dialog ${className}`} aria-labelledby={`${id}-title`}><div className="dialog-content"><div className="dialog-heading"><h2 id={`${id}-title`}>{title}</h2><button data-close="" className="icon-button" aria-label="Закрыть"><Icon name="close" size={19}/></button></div>{children}</div></dialog>;
}

function Dialogs({ kind, number }: { kind: PageKind; number: number }) {
  return <><Dialog id="appearance" title={kind === 'chapter' ? 'Настройки чтения' : 'Оформление'}>
    <fieldset className="setting-group"><legend>Цвет страницы</legend><div className="theme-options">{[{ id: 'light', name: 'Светлая' }, { id: 'paper', name: 'Бумажная' }, { id: 'dark', name: 'Тёмная' }].map(t => <button key={t.id} className={`theme-option preview-${t.id}`} data-theme-choice={t.id} aria-pressed={t.id === 'paper'}><b>Аа</b><span>{t.name}</span><i><Icon name="check" size={12}/></i></button>)}</div></fieldset>
    {kind === 'chapter' && <><div className="size-setting"><span>Размер шрифта</span><div className="stepper"><button data-font-change="-1" aria-label="Уменьшить шрифт"><Icon name="minus" size={14}/></button><output id="font-size-value">20</output><button data-font-change="1" aria-label="Увеличить шрифт"><Icon name="plus" size={14}/></button></div></div>
    <fieldset className="setting-group"><legend>Шрифт текста</legend><div className="segmented"><button data-font-family="serif" aria-pressed="true" className="serif-choice">С засечками</button><button data-font-family="sans" aria-pressed="false">Без засечек</button></div></fieldset>
    <fieldset className="setting-group"><legend>Межстрочный интервал</legend><div className="segmented"><button data-spacing="normal" aria-pressed="true">Обычный</button><button data-spacing="wide" aria-pressed="false">Свободный</button></div></fieldset></>}
    <p className="settings-note">Выбранные настройки сохранятся в этом браузере.</p><button className="primary-button dialog-done" data-close="">Готово<Icon name="check" size={16}/></button>
  </Dialog>
  {kind === 'chapter' && <Dialog id="chapter-menu" title="Оглавление" className="contents-dialog"><p className="dialog-subtitle">Повелитель мух · 12 глав</p><ChapterList compact current={number}/></Dialog>}
  <Dialog id="mobile-menu" title="Навигация" className="mobile-dialog"><nav aria-label="Мобильная навигация"><a href="./index.html">Обзор книги<Icon name="arrow" size={17}/></a><a href="./index.html#contents">Оглавление<Icon name="arrow" size={17}/></a><a href="./characters.html">Герои и места<Icon name="arrow" size={17}/></a><a href="./bookmarks.html">Мои закладки<Icon name="bookmark" size={17}/></a><a href="./about.html">Об издании<Icon name="arrow" size={17}/></a></nav></Dialog></>;
}

// The edition is pre-rendered; the browser only receives the text and native controls.
export default function App({ kind = 'home', number = 1 }: Page) {
  return <><a className="skip-link" href="#main-content">Перейти к содержанию</a><Header kind={kind}/>
    {kind === 'home' ? <Home/> : kind === 'chapter' ? <Reader number={number}/> : kind === 'characters' ? <Characters/> : kind === 'about' ? <About/> : <Bookmarks/>}
    <Footer/><Dialogs kind={kind} number={number}/><div className="toast" role="status" aria-live="polite" aria-atomic="true" id="toast"/>
    <noscript><p className="noscript-note">Текст и переходы между главами доступны. Для закладок и настроек чтения включите JavaScript.</p></noscript>
  </>;
}