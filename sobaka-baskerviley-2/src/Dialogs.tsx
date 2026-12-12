import type { ReactNode } from 'react';
import { Icon } from './Icons';
import { chapters } from './book';

function Panel({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <dialog className={`panel ${id}-panel`} id={id} aria-labelledby={`${id}-title`}>
      <div className="panel-inner">
        <div className="panel-heading">
          <h2 id={`${id}-title`}>{title}</h2>
          <button className="icon-btn close-panel" type="button" aria-label="Закрыть" data-close=""><Icon name="close" /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

function Settings() {
  return (
    <Panel title="Настройки чтения" id="settings">
      <div className="panel-content settings-options">
        <fieldset>
          <legend>Тема</legend>
          <div className="choices themes">
            <button data-option="theme" value="paper"><span>Аа</span>Бумага</button>
            <button data-option="theme" value="sepia"><span>Аа</span>Сепия</button>
            <button data-option="theme" value="night"><span>Аа</span>Ночь</button>
          </div>
        </fieldset>
        <div className="size-setting">
          <span id="size-label">Размер шрифта</span>
          <div className="size-control" role="group" aria-labelledby="size-label">
            <button data-size="-1" aria-label="A&minus;: Уменьшить шрифт">A&minus;</button>
            <output id="font-size" aria-label="Размер шрифта в пикселях" aria-live="polite"></output>
            <button data-size="1" aria-label="A+: Увеличить шрифт">A+</button>
          </div>
        </div>
        <fieldset>
          <legend>Шрифт</legend>
          <div className="choices fonts">
            <button data-option="font" value="serif">С засечками</button>
            <button data-option="font" value="sans">Без засечек</button>
          </div>
        </fieldset>
        <fieldset>
          <legend>Межстрочный интервал</legend>
          <div className="choices spacing">
            <button data-option="leading" value="1.5">1,5</button>
            <button data-option="leading" value="1.75">1,75</button>
            <button data-option="leading" value="2">2</button>
          </div>
        </fieldset>
        <p className="font-example">У меня в кармане рукопись.</p>
        <button className="reset-settings" id="reset-settings">Сбросить настройки</button>
      </div>
    </Panel>
  );
}

export function Dialogs({ chapter }: { chapter?: number }) {
  return (
    <>
      <Panel title="Меню" id="menu">
        <nav className="panel-content menu-links" aria-label="Меню книги">
          <a href="index.html">Собака Баскервилей</a>
          <a href="index.html#contents" data-contents="">Оглавление</a>
          <a href="characters.html">Герои и места</a>
          <a href="about.html">О книге</a>
          <button data-dialog="search"><Icon name="search" size={20} />Поиск по книге</button>
          <button data-dialog="bookmarks"><Icon name="bookmark" size={20} />Закладки</button>
          <button data-night=""><Icon name="moon" size={20} /><Icon name="sun" size={20} /><span className="night-caption">Ночная тема</span></button>
        </nav>
      </Panel>
      <Panel title="Поиск по книге" id="search">
        <label className="search-field">
          <Icon name="search" size={21} />
          <input type="search" aria-label="Поиск по книге" id="query" placeholder="Слово или фраза" autoComplete="off" maxLength={140} />
        </label>
        <div className="search-status" role="status" id="search-status"></div>
        <div className="panel-content results" id="search-results"></div>
      </Panel>
      <Panel title="Закладки" id="bookmarks">
        {chapter && <button className="panel-mark btn" data-position-mark=""><Icon name="bookmark" size={19} /><span>Поставить закладку</span></button>}
        <div className="panel-content" id="saved-list"></div>
        <div className="empty-bookmarks" id="no-bookmarks">
          <Icon name="bookmark" size={35} />
          <h3>Пока нет закладок</h3>
          <p>Нажмите на значок закладки в оглавлении или во время чтения, чтобы вернуться к нужному месту.</p>
        </div>
      </Panel>
      <Settings />
      {chapter && (
        <Panel title="Оглавление" id="chapters">
          <nav className="panel-content jump-list" aria-label="Главы книги">
            {chapters.map(c => (
              <a key={c.number} href={c.href} aria-current={chapter === c.number ? 'page' : undefined}>
                <span>{c.roman}</span>{c.title}
              </a>
            ))}
          </nav>
          <a className="jump-home" href="index.html#contents">К полному оглавлению <Icon name="next" size={18} /></a>
        </Panel>
      )}
      <div className="notice" id="notice" role="status" aria-live="polite"></div>
    </>
  );
}