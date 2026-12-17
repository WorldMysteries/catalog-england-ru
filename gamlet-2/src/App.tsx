import { useEffect, useState, useCallback } from 'react';

type Theme = 'light' | 'sepia' | 'dark';
type FontFam = 'serif' | 'sans';
type Spacing = 'compact' | 'normal' | 'airy';
type DrawerTab = 'toc' | 'bookmarks' | 'settings';

interface Bookmark {
  id: string;
  href: string;
  hash: string;
  title: string;
  snippet: string;
  ts: number;
}

interface LastPage {
  href: string;
  label: string;
  ts: number;
}

interface TocItem {
  href: string;
  title: string;
  desc: string;
  meta: string;
}

interface TocGroup {
  group: string;
  sub: string;
  items: TocItem[];
}

const TOC_GROUPS: TocGroup[] = [
  {
    group: 'Акт I · Призрак на стенах',
    sub: '4 страницы',
    items: [
      {
        href: 'act1-scene1.html',
        title: 'Сцена 1. Терраса перед замком Эльсинор',
        desc: 'Полночный караул, скептик Горацио и безмолвное явление тени умершего короля.',
        meta: '~ 5 мин'
      },
      {
        href: 'act1-scene2.html',
        title: 'Сцена 2. Зал совета в замке',
        desc: 'Тронная речь Клавдия, чёрный плащ принца и первый крик души: «О, если б этот плотный ком…»',
        meta: '~ 6 мин'
      },
      {
        href: 'act1-scene3.html',
        title: 'Сцена 3. Дом Полония',
        desc: 'Прощание Лаэрта, отцовские наставления и первый запрет, наложенный на любовь Офелии.',
        meta: '~ 4 мин'
      },
      {
        href: 'act1-scene4.html',
        title: 'Сцены 4–5. Ночные стены и клятва на мече',
        desc: 'Рассказ об отравлении в саду, проклятый долг мести и первая тень «шутовского безумия».',
        meta: '~ 6 мин'
      }
    ]
  },
  {
    group: 'Акт II · Паутина Эльсинора',
    sub: '2 страницы',
    items: [
      {
        href: 'act2-scene1.html',
        title: 'Сцена 1. Рассказ Офелии и соглядатайство',
        desc: 'Полоний проверяет сына через слугу, а испуганная Офелия описывает немое прощание принца.',
        meta: '~ 4 мин'
      },
      {
        href: 'act2-scene2.html',
        title: 'Сцена 2. Актёры и «Что ему Гекуба?»',
        desc: '«Слова, слова, слова», прибытие труппы и замысел спектакля, который поймает совесть короля.',
        meta: '~ 7 мин'
      }
    ]
  },
  {
    group: 'Акт III · Ловушка для совести',
    sub: '4 страницы',
    items: [
      {
        href: 'act3-scene1.html',
        title: 'Сцена 1. Галерея замка: «Быть или не быть»',
        desc: 'Главный вопрос человеческой совести, ловушка с молитвенником и жестокий разрыв с Офелией.',
        meta: '~ 6 мин'
      },
      {
        href: 'act3-scene2.html',
        title: 'Сцена 2. Театральный зал: «Мышеловка»',
        desc: 'Наставления актёрам, хвала верности Горацио и сцена, обращающая двор в бегство.',
        meta: '~ 6 мин'
      },
      {
        href: 'act3-scene3.html',
        title: 'Сцена 3. Молельня Клавдия',
        desc: 'Убийца, тщетно пытающийся раскаяться, и шпага Гамлета, занесённая над молящейся спиной.',
        meta: '~ 4 мин'
      },
      {
        href: 'act3-scene4.html',
        title: 'Сцена 4. Покои королевы: зеркало души',
        desc: 'Роковой удар сквозь гобелен, два портрета на стене и последнее явление Призрака.',
        meta: '~ 6 мин'
      }
    ]
  },
  {
    group: 'Акт IV · Изгнание и безумие',
    sub: '2 страницы',
    items: [
      {
        href: 'act4-scene1.html',
        title: 'Сцены 1–4. Путь в Англию и войско Фортинбраса',
        desc: 'Тайный приказ о казни, загадка о червях и барабаны норвежской армии у моря.',
        meta: '~ 5 мин'
      },
      {
        href: 'act4-scene5.html',
        title: 'Сцены 5–7. Цветы Офелии и ядовитый заговор',
        desc: 'Безумные песни девушки, возвращение Лаэрта и рассказ Гертруды о плакучей иве.',
        meta: '~ 6 мин'
      }
    ]
  },
  {
    group: 'Акт V · Дальше — тишина',
    sub: '2 страницы',
    items: [
      {
        href: 'act5-scene1.html',
        title: 'Сцена 1. Кладбище: «Бедный Йорик!»',
        desc: 'Беседа с могильщиками, череп шута и схватка над свежей могилой Офелии.',
        meta: '~ 6 мин'
      },
      {
        href: 'act5-scene2.html',
        title: 'Сцена 2. Зал поединка: «Дальше — тишина»',
        desc: 'Отравленная рапира, перепутанный кубок, двойной удар и возвращение Фортинбраса.',
        meta: '~ 7 мин'
      }
    ]
  },
  {
    group: 'Послесловие и справочники',
    sub: '4 страницы',
    items: [
      {
        href: 'epilogo.html',
        title: 'Послесловие. Три текста и вечные вопросы',
        desc: 'История Q1, Q2 и F1, судьба русских переводов от Полевого до Пастернака.',
        meta: 'послесловие'
      },
      {
        href: 'personazhi.html',
        title: 'Действующие лица и места Эльсинора',
        desc: 'Полный указатель героев пьесы со ссылками на ключевые сцены.',
        meta: 'указатель'
      },
      {
        href: 'monologi.html',
        title: 'Знаменитые монологи и реплики',
        desc: 'Навигатор по главным речам и крылатым строкам трагедии.',
        meta: 'путеводитель'
      },
      {
        href: 'o-knige.html',
        title: 'О трагедии и устройстве книги',
        desc: 'Темы оформления, закладки, клавиатурные сокращения и заметка о текстах.',
        meta: 'справка'
      }
    ]
  }
];

function readLS(key: string, fallback: string): string {
  try {
    const val = localStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch {
    return fallback;
  }
}

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(() => {
    const t = readLS('hamlet_theme', 'light');
    return t === 'sepia' || t === 'dark' ? t : 'light';
  });
  const [fontSize, setFontSize] = useState<number>(() => {
    const n = Number(readLS('hamlet_font_size', '19'));
    return Number.isFinite(n) && n >= 15 && n <= 25 ? n : 19;
  });
  const [fontFam, setFontFam] = useState<FontFam>(() =>
    readLS('hamlet_font_family', 'serif') === 'sans' ? 'sans' : 'serif'
  );
  const [spacing, setSpacing] = useState<Spacing>(() => {
    const sp = readLS('hamlet_line_spacing', 'normal');
    return sp === 'compact' || sp === 'airy' ? sp : 'normal';
  });
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(() =>
    readJSON<Bookmark[]>('hamlet_bookmarks', [])
  );
  const [visited, setVisited] = useState<Record<string, number>>(() =>
    readJSON<Record<string, number>>('hamlet_visited', {})
  );
  const [lastPage, setLastPage] = useState<LastPage | null>(() =>
    readJSON<LastPage | null>('hamlet_last_page', null)
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('toc');
  const [scrollPct, setScrollPct] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2000);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('hamlet_theme', theme);
    } catch {}
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.setProperty('--read-size', `${fontSize}px`);
    try {
      localStorage.setItem('hamlet_font_size', String(fontSize));
    } catch {}
  }, [fontSize]);

  useEffect(() => {
    document.documentElement.setAttribute('data-font', fontFam);
    try {
      localStorage.setItem('hamlet_font_family', fontFam);
    } catch {}
  }, [fontFam]);

  useEffect(() => {
    document.documentElement.setAttribute('data-spacing', spacing);
    try {
      localStorage.setItem('hamlet_line_spacing', spacing);
    } catch {}
  }, [spacing]);

  useEffect(() => {
    const syncStorage = () => {
      setBookmarks(readJSON<Bookmark[]>('hamlet_bookmarks', []));
      setVisited(readJSON<Record<string, number>>('hamlet_visited', {}));
      setLastPage(readJSON<LastPage | null>('hamlet_last_page', null));
    };
    window.addEventListener('pageshow', syncStorage);
    window.addEventListener('focus', syncStorage);
    window.addEventListener('storage', syncStorage);
    return () => {
      window.removeEventListener('pageshow', syncStorage);
      window.removeEventListener('focus', syncStorage);
      window.removeEventListener('storage', syncStorage);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const top = window.scrollY || document.documentElement.scrollTop;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(height > 0 ? Math.min(100, Math.max(0, (top / height) * 100)) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 't' || e.key === 'T' || e.key === 'е' || e.key === 'Е') {
        setTheme((prev) => {
          const next: Theme = prev === 'light' ? 'sepia' : prev === 'sepia' ? 'dark' : 'light';
          showToast(
            next === 'light' ? 'Тема: Бумага' : next === 'sepia' ? 'Тема: Свиток' : 'Тема: Эльсинор'
          );
          return next;
        });
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [showToast]);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  const removeBookmark = (id: string) => {
    const next = bookmarks.filter((b) => b.id !== id);
    setBookmarks(next);
    try {
      localStorage.setItem('hamlet_bookmarks', JSON.stringify(next));
    } catch {}
  };

  const openDrawer = (tab: DrawerTab) => {
    setDrawerTab(tab);
    setDrawerOpen(true);
  };

  return (
    <>
      <div className="reading-progress">
        <div className="reading-progress__bar" style={{ width: `${scrollPct.toFixed(1)}%` }} />
      </div>

      <header className="topbar">
        <div className="topbar__left">
          <a className="topbar__brand" href="index.html">
            <span>Гамлет · Шекспир</span>
          </a>
        </div>
        <div className="topbar__controls">
          <div className="theme-dots" aria-label="Тема оформления">
            <button
              type="button"
              className={`theme-dot${theme === 'light' ? ' is-active' : ''}`}
              data-set-theme="light"
              title="Бумага"
              onClick={() => setTheme('light')}
            />
            <button
              type="button"
              className={`theme-dot${theme === 'sepia' ? ' is-active' : ''}`}
              data-set-theme="sepia"
              title="Свиток"
              onClick={() => setTheme('sepia')}
            />
            <button
              type="button"
              className={`theme-dot${theme === 'dark' ? ' is-active' : ''}`}
              data-set-theme="dark"
              title="Эльсинор"
              onClick={() => setTheme('dark')}
            />
          </div>
          <div className="font-controls" aria-label="Размер шрифта">
            <button
              type="button"
              title="Уменьшить шрифт"
              onClick={() => setFontSize((s) => Math.max(15, s - 1))}
            >
              А−
            </button>
            <button
              type="button"
              title="Увеличить шрифт"
              onClick={() => setFontSize((s) => Math.min(25, s + 1))}
            >
              А+
            </button>
          </div>
          <button
            type="button"
            className="icon-btn"
            title="Мои закладки"
            onClick={() => openDrawer('bookmarks')}
          >
            ☆ <span className="btn-label-desktop">Закладки</span>
            {bookmarks.length > 0 && <span className="bookmark-count">{bookmarks.length}</span>}
          </button>
          <button
            type="button"
            className="icon-btn"
            title="Открыть оглавление"
            onClick={() => openDrawer('toc')}
          >
            ☰ <span className="btn-label-desktop">Меню</span>
          </button>
        </div>
      </header>

      <main className="home-shell">
        <section className="hero">
          <div>
            <p className="hero__author">Уильям Шекспир · ок. 1600–1601</p>
            <h1 className="hero__title">
              Гамлет,
              <br />
              принц датский
            </h1>
            <p className="hero__desc">
              Многостраничное издание для спокойного чтения: четырнадцать глав от ночных стен
              Эльсинора до тишины финала, послесловие о трёх ранних текстах, указатель героев и
              путеводитель по знаменитым монологам. Закладки, размер шрифта и три темы оформления
              сохраняются прямо в браузере.
            </p>
            <blockquote className="hero__epigraph">
              «Быть или не быть — вот в чём вопрос…»
              <cite>Акт III, сцена 1 · пер. А. Кронеберга, 1844</cite>
            </blockquote>
            <div className="hero__actions">
              <a className="btn-primary" href="act1-scene1.html">
                Начать чтение →
              </a>
              <a className="btn-secondary" href="personazhi.html">
                Действующие лица
              </a>
            </div>
          </div>

          <figure className="hero__art">
            <svg
              viewBox="0 0 420 290"
              role="img"
              aria-label="Замок Эльсинор ночью над проливом Эресунн: луна, башни, светящееся окно и волны"
            >
              <rect width="420" height="290" fill="var(--art-sky)" />
              <circle cx="94" cy="70" r="30" fill="var(--art-moon)" />
              <circle cx="106" cy="64" r="24" fill="var(--art-sky)" opacity="0.22" />
              <path
                d="M22 92 Q78 80 144 90 Q180 96 226 88 L226 102 L22 102 Z"
                fill="var(--art-cloud)"
                opacity="0.8"
              />
              <path
                d="M250 62 Q302 52 360 64 Q392 70 412 66 L412 78 L250 78 Z"
                fill="var(--art-cloud)"
                opacity="0.7"
              />
              <path
                d="M168 62 q10 -8 20 0 q-10 -3 -20 0 Z"
                fill="var(--art-castle)"
                opacity="0.55"
              />
              <path
                d="M194 50 q8 -7 16 0 q-8 -2.5 -16 0 Z"
                fill="var(--art-castle)"
                opacity="0.45"
              />
              <path
                d="M0 198 C90 176 190 170 280 178 C340 184 388 190 420 186 V218 H0 Z"
                fill="var(--art-castle-shade)"
                opacity="0.4"
              />
              <g fill="var(--art-castle)">
                <rect x="148" y="112" width="44" height="90" />
                <polygon points="142,112 170,66 198,112" />
                <rect x="169" y="50" width="2" height="18" />
                <path d="M171 50 l14 4 l-14 4 Z" fill="var(--accent)" />
                <rect x="192" y="144" width="108" height="58" />
                <rect x="192" y="136" width="14" height="8" />
                <rect x="216" y="136" width="14" height="8" />
                <rect x="240" y="136" width="14" height="8" />
                <rect x="264" y="136" width="14" height="8" />
                <rect x="288" y="136" width="12" height="8" />
                <rect x="300" y="96" width="56" height="106" />
                <polygon points="294,96 328,58 362,96" />
                <rect x="327" y="42" width="2" height="18" />
                <rect x="108" y="162" width="42" height="40" />
                <rect x="108" y="156" width="10" height="6" />
                <rect x="126" y="156" width="10" height="6" />
                <rect x="356" y="154" width="42" height="48" />
              </g>
              <rect x="166" y="132" width="7" height="14" rx="3.5" fill="var(--art-glow)" />
              <rect x="319" y="118" width="8" height="16" rx="4" fill="var(--art-glow)" />
              <rect
                x="333"
                y="118"
                width="6"
                height="12"
                rx="3"
                fill="var(--art-glow)"
                opacity="0.72"
              />
              <rect
                x="240"
                y="160"
                width="7"
                height="13"
                rx="3.5"
                fill="var(--art-glow)"
                opacity="0.8"
              />
              <path
                d="M224 202 v-18 a12 14 0 0 1 24 0 v18 Z"
                fill="var(--art-castle-shade)"
              />
              <path
                d="M76 202 C140 194 310 192 420 200 V218 H62 Z"
                fill="var(--art-castle-shade)"
              />
              <rect x="0" y="216" width="420" height="74" fill="var(--art-sea)" />
              <g fill="var(--art-moon)" opacity="0.45">
                <rect x="66" y="226" width="56" height="2.5" rx="1" />
                <rect x="74" y="236" width="40" height="2" rx="1" />
                <rect x="62" y="248" width="64" height="2.5" rx="1" />
                <rect x="78" y="261" width="32" height="2" rx="1" />
              </g>
              <g stroke="var(--art-sea-line)" strokeWidth="1.2" opacity="0.55" fill="none">
                <path d="M16 232 Q42 229 68 232" />
                <path d="M180 240 Q235 236 286 240" />
                <path d="M240 256 Q315 252 385 256" />
                <path d="M130 270 Q190 266 250 270" />
              </g>
              <rect x="319" y="222" width="18" height="2" rx="1" fill="var(--art-glow)" opacity="0.5" />
              <rect x="316" y="230" width="24" height="1.8" rx="1" fill="var(--art-glow)" opacity="0.35" />
              <path d="M0 206 C110 196 290 196 420 208 V224 H0 Z" fill="var(--art-mist)" />
            </svg>
            <figcaption className="hero__art-caption">
              Эльсинор над проливом Эресунн · ночь смены караула
            </figcaption>
          </figure>
        </section>

        {lastPage && (
          <div className="resume-bar">
            <div className="resume-bar__meta">
              <span>Продолжить чтение</span>
              Вы остановились: <strong>{lastPage.label}</strong>
            </div>
            <a className="resume-bar__link" href={lastPage.href}>
              Открыть сцену →
            </a>
          </div>
        )}

        <nav className="quick-links" aria-label="Дополнительные разделы">
          <a href="monologi.html">Знаменитые монологи и реплики</a>
          <a href="personazhi.html">Действующие лица и места</a>
          <a href="epilogo.html">Послесловие: три текста трагедии</a>
          <a href="o-knige.html">О книге и клавишах чтения</a>
        </nav>

        <section className="toc-section" id="toc" aria-label="Оглавление">
          {TOC_GROUPS.map((group) => (
            <div className="toc-group" key={group.group}>
              <div className="toc-group__head">
                <h2 className="toc-group__title">{group.group}</h2>
                <span className="toc-group__sub">{group.sub}</span>
              </div>
              <ol className="toc-list">
                {group.items.map((item) => {
                  const isSaved = bookmarks.some((b) => b.href === item.href);
                  const isRead = Boolean(visited[item.href]);
                  return (
                    <li className="toc-item" key={item.href}>
                      <a href={item.href}>
                        <span className="toc-item__title">{item.title}</span>
                        <span className="toc-item__desc">{item.desc}</span>
                        <span className="toc-item__meta">
                          <span>{item.meta}</span>
                          {isSaved ? (
                            <span className="toc-item__badge toc-item__badge--saved">
                              ★ в закладках
                            </span>
                          ) : isRead ? (
                            <span className="toc-item__badge toc-item__badge--read">
                              ✓ прочитано
                            </span>
                          ) : null}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}

          <p className="toc-note">
            Каждая глава сочетает связное литературное повествование по сценам, ключевые
            поэтические и прозаические отрывки (с опорой на перевод А. Кронеберга, 1844,
            общественное достояние) и короткие заметки на полях. На всех страницах работают клавиши{' '}
            <kbd>←</kbd> и <kbd>→</kbd>, закладки на абзацах и мгновенное переключение тем.
          </p>
        </section>
      </main>

      <footer className="site-footer">
        <p>
          «Гамлет, принц датский» (Hamlet, Prince of Denmark) — Уильям Шекспир, ок. 1600–1601.
          Свободное многостраничное издание для спокойного чтения.
        </p>
        <div className="site-footer__links">
          <a href="act1-scene1.html">Начать чтение</a>
          <a href="personazhi.html">Действующие лица</a>
          <a href="monologi.html">Монологи и реплики</a>
          <a href="epilogo.html">Послесловие</a>
          <a href="o-knige.html">О книге</a>
        </div>
      </footer>

      {/* Выдвижная панель */}
      <div
        className={`drawer-backdrop${drawerOpen ? ' is-open' : ''}`}
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        className={`drawer${drawerOpen ? ' is-open' : ''}`}
        aria-label="Оглавление, закладки и настройки чтения"
      >
        <div className="drawer__head">
          <h2 className="drawer__title">Гамлет</h2>
          <button
            type="button"
            className="icon-btn icon-btn--square"
            aria-label="Закрыть панель"
            onClick={() => setDrawerOpen(false)}
          >
            ✕
          </button>
        </div>
        <div className="drawer__tabs" role="tablist">
          <button
            type="button"
            role="tab"
            className={`drawer__tab${drawerTab === 'toc' ? ' is-active' : ''}`}
            onClick={() => setDrawerTab('toc')}
          >
            Оглавление
          </button>
          <button
            type="button"
            role="tab"
            className={`drawer__tab${drawerTab === 'bookmarks' ? ' is-active' : ''}`}
            onClick={() => setDrawerTab('bookmarks')}
          >
            Закладки
          </button>
          <button
            type="button"
            role="tab"
            className={`drawer__tab${drawerTab === 'settings' ? ' is-active' : ''}`}
            onClick={() => setDrawerTab('settings')}
          >
            Вид
          </button>
        </div>
        <div className="drawer__body">
          {drawerTab === 'toc' && (
            <div>
              <a className="drawer-toc__link is-current" href="index.html">
                <span>Главная страница и обзор</span>
              </a>
              {TOC_GROUPS.map((g) => (
                <div key={g.group}>
                  <div className="drawer-toc__group">{g.group}</div>
                  {g.items.map((item) => {
                    const hasBm = bookmarks.some((b) => b.href === item.href);
                    const isRead = Boolean(visited[item.href]);
                    return (
                      <a className="drawer-toc__link" href={item.href} key={item.href}>
                        <span>{item.title}</span>
                        <span className="drawer-toc__marks">
                          {hasBm ? '★' : isRead ? '✓' : ''}
                        </span>
                      </a>
                    );
                  })}
                </div>
              ))}
            </div>
          )}

          {drawerTab === 'bookmarks' &&
            (bookmarks.length === 0 ? (
              <div className="drawer-empty">
                Пока нет ни одной закладки.
                <br />
                <br />
                Откройте любую главу и нажмите «☆» в верхней панели или наведите на абзац текста.
              </div>
            ) : (
              <div>
                {bookmarks.map((b) => (
                  <div className="bm-item" key={b.id}>
                    <a
                      className="bm-item__link"
                      href={b.hash ? `${b.href}#${b.hash}` : b.href}
                    >
                      <span className="bm-item__title">{b.title}</span>
                      <span className="bm-item__snippet">{b.snippet}</span>
                    </a>
                    <button
                      type="button"
                      className="bm-item__del"
                      aria-label="Удалить закладку"
                      onClick={() => removeBookmark(b.id)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            ))}

          {drawerTab === 'settings' && (
            <div>
              <div className="setting-row">
                <span className="setting-row__label">Тема оформления</span>
                <div className="segmented">
                  <button
                    type="button"
                    className={theme === 'light' ? 'is-active' : ''}
                    onClick={() => setTheme('light')}
                  >
                    Бумага
                  </button>
                  <button
                    type="button"
                    className={theme === 'sepia' ? 'is-active' : ''}
                    onClick={() => setTheme('sepia')}
                  >
                    Свиток
                  </button>
                  <button
                    type="button"
                    className={theme === 'dark' ? 'is-active' : ''}
                    onClick={() => setTheme('dark')}
                  >
                    Эльсинор
                  </button>
                </div>
              </div>
              <div className="setting-row">
                <span className="setting-row__label">Размер текста: {fontSize} пкс</span>
                <div className="segmented">
                  <button type="button" onClick={() => setFontSize((s) => Math.max(15, s - 1))}>
                    А−
                  </button>
                  <button type="button" onClick={() => setFontSize(19)}>
                    Сброс
                  </button>
                  <button type="button" onClick={() => setFontSize((s) => Math.min(25, s + 1))}>
                    А+
                  </button>
                </div>
              </div>
              <div className="setting-row">
                <span className="setting-row__label">Гарнитура текста</span>
                <div className="segmented segmented--2">
                  <button
                    type="button"
                    className={fontFam === 'serif' ? 'is-active' : ''}
                    onClick={() => setFontFam('serif')}
                  >
                    С засечками
                  </button>
                  <button
                    type="button"
                    className={fontFam === 'sans' ? 'is-active' : ''}
                    onClick={() => setFontFam('sans')}
                  >
                    Без засечек
                  </button>
                </div>
              </div>
              <div className="setting-row">
                <span className="setting-row__label">Межстрочный интервал</span>
                <div className="segmented">
                  <button
                    type="button"
                    className={spacing === 'compact' ? 'is-active' : ''}
                    onClick={() => setSpacing('compact')}
                  >
                    Плотно
                  </button>
                  <button
                    type="button"
                    className={spacing === 'normal' ? 'is-active' : ''}
                    onClick={() => setSpacing('normal')}
                  >
                    Норма
                  </button>
                  <button
                    type="button"
                    className={spacing === 'airy' ? 'is-active' : ''}
                    onClick={() => setSpacing('airy')}
                  >
                    Просторно
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>

      <div className={`toast${toast ? ' is-visible' : ''}`}>{toast}</div>
    </>
  );
}
