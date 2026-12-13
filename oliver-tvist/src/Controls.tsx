import { chapters, navigation, type Chapter, type Page } from './edition'
import { Icon } from './Icons'

export function Brand() {
  return (
    <a className="brand" href="index.html" aria-label="Переплёт: на главную">
      <span className="quill" aria-hidden="true" />
      <span className="wordmark">Переплёт</span>
    </a>
  )
}

export function PageLinks({ page }: { page: Page }) {
  return <>{navigation.map(item => (
    <a key={item.page} href={item.page === 'home' && page.kind === 'home' ? '#contents' : item.href}
      aria-current={item.page === page.kind ? 'page' : undefined}>{item.label}</a>
  ))}</>
}

function ChapterNav({ chapter }: { chapter: Chapter }) {
  const prev = chapters[chapter.number - 2]
  const next = chapters[chapter.number]
  return (
    <nav className="reader-nav" aria-label="Навигация по главам">
      <a className="icon-button" href={prev?.file ?? 'index.html#contents'} rel="prev"
        aria-label={prev ? 'Предыдущая глава' : 'К оглавлению'} title={prev ? `Глава ${prev.roman}` : 'К оглавлению'}>
        <Icon name="left" size={18} />
      </a>
      <a className="chapter-switch" href="index.html#contents" data-panel="chapters" aria-haspopup="dialog"
        aria-label={`Оглавление и закладки. Глава ${chapter.number} из ${chapters.length}`} title="Оглавление и закладки">
        <Icon name="list" size={20} />
        <span>Глава {chapter.roman}<span className="total"> из {chapters.length}</span></span>
      </a>
      {next ? (
        <a className="icon-button" href={next.file} rel="next" aria-label="Следующая глава" title={`Глава ${next.roman}`}>
          <Icon name="right" size={18} />
        </a>
      ) : <span className="icon-button disabled"><Icon name="right" size={18} /></span>}
    </nav>
  )
}

function BookmarkButton({ chapter, inReader }: { chapter: Chapter; inReader?: boolean }) {
  return (
    <button className={inReader ? 'bookmark-tool interactive' : 'icon-button row-bookmark interactive'}
      data-mark={chapter.number} aria-pressed="false" type="button" title="Добавить закладку"
      aria-label={`Добавить закладку: глава ${chapter.roman}`}>
      <Icon name="bookmark" size={inReader ? 21 : 20} />
      {inReader && <span>В закладки</span>}
    </button>
  )
}

export function Header({ page }: { page: Page }) {
  const reading = page.kind === 'chapter'
  return (
    <header className="site-header">
      <div className="site-bar">
        <Brand />
        {reading ? <ChapterNav chapter={page.chapter} /> : (
          <nav className="page-links" aria-label="Разделы"><PageLinks page={page} /></nav>
        )}
        <div className="tools interactive">
          {reading ? <BookmarkButton chapter={page.chapter} inReader /> : (
            <button className="bookmark-tool" type="button" data-panel="bookmarks" aria-label="Закладки"
              aria-haspopup="dialog" title="Закладки">
              <Icon name="bookmark" size={21} /><span>Закладки</span>
            </button>
          )}
          <span className="tool-rule" />
          <button className="icon-button settings-button" type="button" data-open="settings" aria-label="Настройки чтения"
            title="Настройки чтения" aria-haspopup="dialog">Аа</button>
          <button className="icon-button" type="button" id="mode" aria-label="Включить ночную тему" title="Ночная тема">
            <Icon name="moon" size={21} /><Icon name="sun" size={22} />
          </button>
          {!reading && <button className="icon-button mobile-button" type="button" data-open="menu" aria-label="Меню"
            aria-haspopup="dialog"><Icon name="menu" /></button>}
        </div>
      </div>
      {reading && <progress id="progress" max="100" value="0" aria-label="Прочитано в главе" />}
    </header>
  )
}

function SearchBox() {
  return (
    <div className="search-box interactive">
      <Icon name="search" size={20} />
      <input type="search" placeholder="Поиск по главам" autoComplete="off" spellCheck="false"
        aria-label="Поиск главы по номеру или названию" />
      <button type="button" className="clear-search" aria-label="Очистить поиск" hidden><Icon name="close" size={17} /></button>
    </div>
  )
}

export function Contents({ current }: { current?: Chapter }) {
  return (
    <section className={current ? 'small-contents' : 'contents page-width'} id="contents" aria-label="Оглавление">
      <div className="contents-top">
        {!current && <div className="section-heading">
          <h2>Оглавление</h2><span id="count" aria-live="polite">{chapters.length} главы</span>
        </div>}
        <SearchBox />
      </div>
      <ol className="chapters">
        {chapters.map(chapter => (
          <li key={chapter.number} className="toc-entry" data-number={chapter.number} data-roman={chapter.roman}>
            <a className="chapter-link" href={chapter.file} aria-current={chapter === current ? 'page' : undefined}>
              <span className="chapter-number">Глава {chapter.roman}</span>
              <span className="chapter-caption">{chapter.title}</span>
              {!current && <span className="time"><Icon name="clock" size={16} />{chapter.minutes} мин</span>}
            </a>
            {!current && <BookmarkButton chapter={chapter} />}
          </li>
        ))}
      </ol>
      <div className="empty-search" hidden>
        <p role="status">Главы не найдены</p>
        <button className="link-button clear-search" type="button">Показать все главы</button>
      </div>
    </section>
  )
}

function Close() {
  return <button className="icon-button" type="button" aria-label="Закрыть" data-close=""><Icon name="close" /></button>
}

function Settings() {
  return (
    <dialog className="settings" id="settings" aria-labelledby="settings-title">
      <div className="panel-heading">
        <h2 id="settings-title">Настройки чтения</h2>
        <Close />
      </div>
      <fieldset>
        <legend>Тема</legend>
        <div className="options themes">
          {[['paper', 'Светлая'], ['sepia', 'Сепия'], ['night', 'Ночная']].map(([value, label]) => (
            <button type="button" key={value} data-pref="theme" value={value}>
              <span aria-hidden="true">Аа</span>{label}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Шрифт</legend>
        <div className="options typefaces">
          <button type="button" data-pref="font" value="serif">С засечками</button>
          <button type="button" data-pref="font" value="sans">Без засечек</button>
        </div>
      </fieldset>
      <div className="font-adjust">
        <span>Размер текста</span>
        <div className="adjust-controls">
          <button type="button" data-size="-1" aria-label="Уменьшить шрифт"><Icon name="minus" size={18} /></button>
          <output id="size-display" aria-live="polite">20</output>
          <button type="button" data-size="1" aria-label="Увеличить шрифт"><Icon name="plus" size={18} /></button>
        </div>
      </div>
      <fieldset>
        <legend>Межстрочный интервал</legend>
        <div className="options line-spacing">
          {[['close', 'Плотный'], ['regular', 'Обычный'], ['open', 'Широкий']].map(([value, label]) => (
            <button type="button" key={value} data-pref="spacing" value={value}>{label}</button>
          ))}
        </div>
      </fieldset>
      <button className="reset-settings link-button" type="button" id="reset-settings">
        <Icon name="reset" size={17} />Сбросить настройки
      </button>
    </dialog>
  )
}

function Library({ chapter }: { chapter?: Chapter }) {
  return (
    <dialog className="sheet" id="library" aria-label="Навигация по книге">
      <div className="panel-heading">
        {chapter ? (
          <div className="panel-tabs" role="group" aria-label="Раздел">
            <button type="button" data-panel="chapters">Оглавление</button>
            <button type="button" data-panel="bookmarks">Закладки</button>
          </div>
        ) : <h2>Закладки</h2>}
        <Close />
      </div>
      {chapter && <Contents current={chapter} />}
      <section id="marks" aria-label="Мои закладки">
        <div id="no-marks">
          <Icon name="bookmark" size={37} />
          <p>Закладок пока нет</p>
          <span>Нажмите на значок закладки в оглавлении или во время чтения, чтобы вернуться к нужному месту.</span>
        </div>
        <ul id="marks-list" />
        <template id="mark-template">
          <li className="saved-entry">
            <a><strong /><span /><small /></a>
            <button type="button" className="icon-button" title="Убрать закладку" aria-label="Убрать закладку">
              <Icon name="trash" size={19} />
            </button>
          </li>
        </template>
      </section>
    </dialog>
  )
}

export function Panels({ page }: { page: Page }) {
  return (
    <>
      <Settings />
      <Library chapter={page.kind === 'chapter' ? page.chapter : undefined} />
      {page.kind !== 'chapter' && (
        <dialog className="menu sheet" id="menu" aria-labelledby="menu-title">
          <div className="panel-heading"><h2 id="menu-title">Меню</h2><Close /></div>
          <nav className="mobile-links"><PageLinks page={page} /></nav>
        </dialog>
      )}
      <div id="toast" className="toast" role="status" hidden>
        <Icon name="check" size={17} /><span /><button type="button" data-panel="bookmarks">Все закладки</button>
      </div>
      <button type="button" id="to-top" aria-label="Наверх" title="Наверх" hidden>
        <Icon name="up" size={20} />
      </button>
    </>
  )
}