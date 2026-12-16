/**
 * Трагическая история доктора Фауста — Читательский движок
 * Автономный чистый JavaScript без сторонних зависимостей
 */

(function () {
  'use strict';

  // Структура книги для навигации и оглавления
  const BOOK_STRUCTURE = [
    {
      id: 'prologue',
      url: 'prologue.html',
      num: 'Пролог',
      title: 'Хор: Рождение и дерзость ума',
      preview: 'Виттенбергский схоласт, крылья Икара и отвержение смирения пред тайнами мироздания.',
      time: '4 мин'
    },
    {
      id: 'act1',
      url: 'act1.html',
      num: 'Действие I',
      title: 'Отречение от наук и зов бездны',
      preview: 'Кабинет доктора Фауста. Бессилие философии, медицины, законов и богословия. Первый призыв Мефистофеля.',
      time: '14 мин'
    },
    {
      id: 'act2',
      url: 'act2.html',
      num: 'Действие II',
      title: 'Кровавый договор и Семь грехов',
      preview: 'Застывшая кровь, надпись «Homo, fuge!», тайны небесных сфер и празднество Семи смертных грехов.',
      time: '16 мин'
    },
    {
      id: 'act3',
      url: 'act3.html',
      num: 'Действие III',
      title: 'Рим, папа Адриан и тайны космоса',
      preview: 'Полет на драконах над Альпами. Невидимые гости на ватиканском пиру и посрамление монахов.',
      time: '12 мин'
    },
    {
      id: 'act4',
      url: 'act4.html',
      num: 'Действие IV',
      title: 'Двор императора и чародейство',
      preview: 'Призрак Александра Македонского в Инсбруке, оленьи рога дерзкого рыцаря и зимний виноград.',
      time: '14 мин'
    },
    {
      id: 'act5',
      url: 'act5.html',
      num: 'Действие V',
      title: 'Прекрасная Елена и последний час',
      preview: 'Явление Елены Троянской, бессилие покаяния, бой часов и великий монолог перед бездной.',
      time: '18 мин'
    },
    {
      id: 'epilogue',
      url: 'epilogue.html',
      num: 'Эпилог',
      title: 'Плач Хора и лавровая ветвь',
      preview: 'Сломилась ветвь Аполлона: предостережение мудрецам, дерзнувшим переступить меру земную.',
      time: '3 мин'
    },
    {
      id: 'characters',
      url: 'characters.html',
      num: 'Справочник',
      title: 'Действующие лица и мифология',
      preview: 'Фауст, Люцифер, Мефистофель, Ангелы, смертные грехи и исторические прототипы трагедии.',
      time: '7 мин'
    },
    {
      id: 'about',
      url: 'about.html',
      num: 'Статья',
      title: 'О трагедии Марло и судьбе мифа',
      preview: 'Елизаветинский Ренессанс, текст 1604 и 1616 годов, судьба перевода Н. Н. Амосовой.',
      time: '9 мин'
    }
  ];

  // Словарь примечаний и латинских изречений
  const GLOSSARY_TERMS = {
    'Bene disserere est finis logices': {
      title: 'Bene disserere est finis logices',
      trans: 'Искусство верно рассуждать — вот цель логики (лат.)',
      desc: 'Классическое определение схоластической логики со времен Аристотеля и Петра Рамуса. Фауст считает, что овладел этим искусством в совершенстве и более не видит в нем вызова.'
    },
    'Summum bonum medicinae sanitas': {
      title: 'Summum bonum medicinae sanitas',
      trans: 'Высшее благо медицины — здоровье (лат.)',
      desc: 'Афоризм, восходящий к Аристотелю («Никомахова этика») и Галену. Фауст спас тысячи горожан от чумы, но сетует, что медицина не может вернуть мертвых или даровать человеку бессмертие.'
    },
    'Stipendium peccati mors est': {
      title: 'Stipendium peccati mors est',
      trans: 'Возмездие за грех — смерть (лат.)',
      desc: 'Послание святого апостола Павла к Римлянам (6:23). Фауст цитирует только первую часть стиха, намеренно отбрасывая вторую: «...а дар Божий — жизнь вечная во Христе Иисусе». На этом усечении строится его богословский тупик.'
    },
    'Si pecasse negamus, fallimur': {
      title: 'Si pecasse negamus, fallimur, et nulla est in nobis veritas',
      trans: 'Если говорим, что не имеем греха, — обманываем самих себя, и истины нет в нас (лат.)',
      desc: 'Первое соборное послание святого апостола Иоанна Богослова (1:8). Фауст выводит из этого ложный силлогизм: «все грешат, плата за грех — смерть, стало быть, спасение невозможно». Фатализм заставляет его предпочесть некромантию.'
    },
    'Che sera, sera': {
      title: 'Che sera, sera',
      trans: 'Чему быть, того не миновать / Что будет, то будет (староитал.)',
      desc: 'Популярное ренессансное изречение фаталистов, отвергающее христианскую надежду на покаяние.'
    },
    'Sint mihi dei Acherontis propitii': {
      title: 'Sint mihi dei Acherontis propitii...',
      trans: 'Да будут ко мне милостивы боги Ахерона!.. (лат.)',
      desc: 'Оккультное латинское заклинание из гримуара, в котором Фауст отрекается от Троицы и взывает к адским владыкам стихий: Ахерону, Плутону и духам четырёх стран света.'
    },
    'Consummatum est': {
      title: 'Consummatum est',
      trans: 'Свершилось (лат.)',
      desc: 'Последние слова Христа на кресте (Ин. 19:30). Марло с леденящей дерзостью вкладывает эту же формулу в уста Фауста в миг, когда тот ставит подпись собственной кровью на договоре с дьяволом.'
    },
    'Homo, fuge': {
      title: 'Homo, fuge!',
      trans: 'Человек, беги! (лат.)',
      desc: 'Сверхъестественная огненная надпись, проступившая на коже руки Фауста тотчас после того, как он надрезал жилу для подписания пакта. Последнее предостережение свыше.'
    },
    'O lente, lente currite noctis equi': {
      title: 'O lente, lente currite noctis equi!',
      trans: 'О медленней, медленней мчитесь, кони ночи! (лат.)',
      desc: 'Строка из элегии римского поэта Овидия («Amores», I, 13, 40), где влюбленный умоляет богиню зари отсрочить утро. В предсмертном крике Фауста этот античный любовный мотив превращается в трагическую мольбу приговоренной души об остановке времени.'
    }
  };

  // Инициализация при загрузке DOM
  document.addEventListener('DOMContentLoaded', () => {
    initReadingPreferences();
    initProgressBar();
    renderTopToolbar();
    renderTableOfContentsDrawer();
    renderBookmarksDrawer();
    renderGlossaryModal();
    bindInteractiveGlossary();
    trackReadingHistory();
    initKeyboardShortcuts();
  });

  // Загрузка и применение настроек
  function initReadingPreferences() {
    const savedTheme = localStorage.getItem('faustus_theme') || 'light';
    const savedFontSize = parseInt(localStorage.getItem('faustus_fontSize')) || 100;
    const savedFontSans = localStorage.getItem('faustus_fontSans') === 'true';
    const savedWidth = localStorage.getItem('faustus_width') || '740px';

    setTheme(savedTheme, false);
    setFontSize(savedFontSize, false);
    setFontFamily(savedFontSans, false);
    setContentWidth(savedWidth, false);
  }

  // Переключение темы
  window.setTheme = function (theme, save = true) {
    document.documentElement.removeAttribute('data-theme');
    if (theme !== 'light') {
      document.documentElement.setAttribute('data-theme', theme);
    }
    if (save) localStorage.setItem('faustus_theme', theme);

    // Обновляем визуальный активный статус в меню
    document.querySelectorAll('[data-theme-btn]').forEach(btn => {
      const active = btn.getAttribute('data-theme-btn') === theme;
      btn.classList.toggle('ring-2', active);
      btn.classList.toggle('ring-amber-600', active);
      btn.classList.toggle('opacity-100', active);
      btn.classList.toggle('opacity-70', !active);
    });
  };

  // Размер шрифта текста
  window.setFontSize = function (sizePercent, save = true) {
    const readingArea = document.querySelector('.reading-content');
    if (!readingArea) return;

    sizePercent = Math.max(80, Math.min(140, sizePercent));
    readingArea.style.fontSize = `${(1.2 * sizePercent) / 100}rem`;

    const indicator = document.getElementById('font-size-indicator');
    if (indicator) indicator.textContent = `${sizePercent}%`;

    if (save) localStorage.setItem('faustus_fontSize', sizePercent);
  };

  window.adjustFontSize = function (delta) {
    const current = parseInt(localStorage.getItem('faustus_fontSize')) || 100;
    setFontSize(current + delta);
  };

  // Сериф / Санс
  window.setFontFamily = function (isSans, save = true) {
    document.body.classList.toggle('font-sans-mode', isSans);
    const btn = document.getElementById('toggle-font-btn');
    if (btn) {
      btn.textContent = isSans ? 'Шрифт: Без засечек' : 'Шрифт: Книжный сериф';
    }
    if (save) localStorage.setItem('faustus_fontSans', isSans);
  };

  window.toggleFontFamily = function () {
    const current = localStorage.getItem('faustus_fontSans') === 'true';
    setFontFamily(!current);
  };

  // Ширина читательской полосы
  window.setContentWidth = function (width, save = true) {
    document.documentElement.style.setProperty('--reader-width', width);
    if (save) localStorage.setItem('faustus_width', width);

    document.querySelectorAll('[data-width-btn]').forEach(btn => {
      const active = btn.getAttribute('data-width-btn') === width;
      btn.classList.toggle('bg-amber-800', active);
      btn.classList.toggle('text-white', active);
    });
  };

  // Верхний индикатор прогресса
  function initProgressBar() {
    let progressBar = document.getElementById('reading-progress-bar');
    if (!progressBar) {
      progressBar = document.createElement('div');
      progressBar.id = 'reading-progress-bar';
      document.body.appendChild(progressBar);
    }

    const updateScrollProgress = () => {
      const winHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight - winHeight;
      if (docHeight <= 0) {
        progressBar.style.width = '0%';
        return;
      }
      const scrollPos = window.scrollY || window.pageYOffset;
      const percent = Math.min(100, Math.max(0, Math.round((scrollPos / docHeight) * 100)));
      progressBar.style.width = percent + '%';

      const progressLabel = document.getElementById('scroll-percent-badge');
      if (progressLabel) {
        progressLabel.textContent = `${percent}%`;
      }
    };

    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    updateScrollProgress();
  }

  // Определение текущего файла
  function getCurrentPageFilename() {
    const path = window.location.pathname;
    const filename = path.split('/').pop() || 'index.html';
    return filename;
  }

  // Сохранение истории чтения
  function trackReadingHistory() {
    const currentFile = getCurrentPageFilename();
    const currentItem = BOOK_STRUCTURE.find(item => item.url === currentFile);
    if (currentItem) {
      localStorage.setItem('faustus_last_read', JSON.stringify({
        url: currentItem.url,
        title: currentItem.title,
        num: currentItem.num,
        time: new Date().toISOString()
      }));
    }
  }

  // Топ-бар управления чтением (внедряется или синхронизируется)
  function renderTopToolbar() {
    const currentFile = getCurrentPageFilename();
    const isIndex = currentFile === 'index.html' || currentFile === '';
    const currentChapter = BOOK_STRUCTURE.find(item => item.url === currentFile);

    const toolbarContainer = document.getElementById('reader-navbar');
    if (!toolbarContainer) return;

    toolbarContainer.innerHTML = `
      <div class="reader-container flex items-center justify-between py-3 border-b border-[var(--border-color)]">
        <!-- Левая часть: навигация к оглавлению и заголовок -->
        <div class="flex items-center gap-3">
          ${!isIndex ? `
            <a href="index.html" class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider rounded-md border border-[var(--border-color)] hover:bg-[var(--bg-panel)] text-[var(--text-main)] transition-colors" title="Перейти к общему оглавлению">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
              <span>Оглавление</span>
            </a>
          ` : `
            <span class="text-xs uppercase tracking-widest text-[var(--accent-gold)] font-bold">Трагедия К. Марло</span>
          `}
          <button onclick="toggleTocDrawer()" class="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md border border-[var(--border-color)] hover:bg-[var(--bg-panel)] text-[var(--text-main)] transition-colors" title="Список действий (T)">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h7"/></svg>
            <span class="hidden sm:inline">Действия</span>
          </button>
        </div>

        <!-- Центральная часть: текущая глава -->
        <div class="hidden md:flex flex-col items-center max-w-[280px] text-center truncate">
          <span class="text-xs uppercase tracking-wider text-[var(--text-faint)]">${currentChapter ? currentChapter.num : 'Доктор Фауст'}</span>
          <span class="text-sm font-semibold truncate text-[var(--text-main)]">${currentChapter ? currentChapter.title : 'Кристофер Марло'}</span>
        </div>

        <!-- Правая часть: закладки, оформление, размер шрифта -->
        <div class="flex items-center gap-2">
          ${!isIndex ? `
            <span id="scroll-percent-badge" class="hidden sm:inline-block text-xs font-mono px-2 py-0.5 rounded bg-[var(--bg-panel)] text-[var(--text-muted)] border border-[var(--border-color)]">0%</span>
            <button onclick="toggleCurrentBookmark()" id="bookmark-toggle-btn" class="p-1.5 rounded-md border border-[var(--border-color)] hover:bg-[var(--bg-panel)] text-[var(--text-main)] transition-colors" title="Добавить в закладки (B)">
              <svg id="bookmark-icon" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/></svg>
            </button>
          ` : ''}

          <button onclick="toggleBookmarksDrawer()" class="p-1.5 rounded-md border border-[var(--border-color)] hover:bg-[var(--bg-panel)] text-[var(--text-main)] transition-colors" title="Мои закладки">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>
          </button>

          <button onclick="toggleSettingsModal()" class="flex items-center gap-1 p-1.5 rounded-md border border-[var(--border-color)] hover:bg-[var(--bg-panel)] text-[var(--text-main)] transition-colors" title="Настройки чтения (шрифт, тема, поля)">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
            <span class="text-xs font-serif hidden lg:inline">Вид</span>
          </button>
        </div>
      </div>
    `;

    updateBookmarkIconState();
  }

  // Отрисовка боковой панели оглавления
  function renderTableOfContentsDrawer() {
    let drawer = document.getElementById('toc-drawer');
    if (!drawer) {
      drawer = document.createElement('div');
      drawer.id = 'toc-drawer';
      drawer.className = 'fixed inset-0 z-50 overflow-hidden hidden';
      document.body.appendChild(drawer);
    }

    const currentFile = getCurrentPageFilename();

    drawer.innerHTML = `
      <div class="fixed inset-0 glass-overlay transition-opacity" onclick="toggleTocDrawer()"></div>
      <div class="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div class="w-screen max-w-md bg-[var(--bg-surface)] border-l border-[var(--border-color)] shadow-2xl flex flex-col">
          <!-- Заголовок панели -->
          <div class="p-6 border-b border-[var(--border-color)] flex items-center justify-between">
            <div>
              <span class="text-xs font-bold uppercase tracking-widest text-[var(--accent-gold)]">Оглавление трагедии</span>
              <h2 class="font-title text-xl font-bold text-[var(--text-main)]">Доктор Фауст</h2>
            </div>
            <button onclick="toggleTocDrawer()" class="p-2 rounded-full hover:bg-[var(--bg-panel)] text-[var(--text-muted)]">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>

          <!-- Список глав -->
          <div class="flex-1 overflow-y-auto p-4 space-y-2">
            <a href="index.html" class="block p-3 rounded-lg border ${currentFile === 'index.html' ? 'border-[var(--accent-gold)] bg-[var(--accent-gold-soft)]' : 'border-transparent hover:bg-[var(--bg-panel)]'} transition-colors">
              <div class="text-xs font-bold uppercase tracking-wider text-[var(--accent-gold)]">Начало</div>
              <div class="font-bold text-[var(--text-main)]">Титульная страница и обзор</div>
            </a>
            <div class="h-px bg-[var(--border-color)] my-2"></div>
            ${BOOK_STRUCTURE.map(item => `
              <a href="${item.url}" class="block p-3 rounded-lg border ${currentFile === item.url ? 'border-[var(--accent-gold)] bg-[var(--accent-gold-soft)]' : 'border-[var(--border-color)] hover:bg-[var(--bg-panel)]'} transition-colors">
                <div class="flex items-center justify-between text-xs mb-1">
                  <span class="font-bold uppercase tracking-wider text-[var(--accent-primary)]">${item.num}</span>
                  <span class="text-[var(--text-faint)]">${item.time}</span>
                </div>
                <div class="font-semibold text-sm text-[var(--text-main)] leading-snug">${item.title}</div>
                <p class="text-xs text-[var(--text-muted)] mt-1 line-clamp-2">${item.preview}</p>
              </a>
            `).join('')}
          </div>

          <!-- Подвал панели -->
          <div class="p-4 border-t border-[var(--border-color)] bg-[var(--bg-panel)] text-xs text-[var(--text-muted)] flex items-center justify-between">
            <span>Перевод Н. Н. Амосовой</span>
            <span>К. Марло (1592)</span>
          </div>
        </div>
      </div>
    `;
  }

  window.toggleTocDrawer = function () {
    const drawer = document.getElementById('toc-drawer');
    if (!drawer) return;
    drawer.classList.toggle('hidden');
  };

  // Отрисовка боковой панели закладок
  function renderBookmarksDrawer() {
    let drawer = document.getElementById('bookmarks-drawer');
    if (!drawer) {
      drawer = document.createElement('div');
      drawer.id = 'bookmarks-drawer';
      drawer.className = 'fixed inset-0 z-50 overflow-hidden hidden';
      document.body.appendChild(drawer);
    }

    const bookmarks = getBookmarks();

    drawer.innerHTML = `
      <div class="fixed inset-0 glass-overlay transition-opacity" onclick="toggleBookmarksDrawer()"></div>
      <div class="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div class="w-screen max-w-md bg-[var(--bg-surface)] border-l border-[var(--border-color)] shadow-2xl flex flex-col">
          <div class="p-6 border-b border-[var(--border-color)] flex items-center justify-between">
            <div>
              <span class="text-xs font-bold uppercase tracking-widest text-[var(--accent-gold)]">Личные отметки</span>
              <h2 class="font-title text-xl font-bold text-[var(--text-main)]">Мои закладки</h2>
            </div>
            <button onclick="toggleBookmarksDrawer()" class="p-2 rounded-full hover:bg-[var(--bg-panel)] text-[var(--text-muted)]">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>

          <div class="flex-1 overflow-y-auto p-4 space-y-3" id="bookmarks-list-container">
            ${bookmarks.length === 0 ? `
              <div class="py-12 text-center text-[var(--text-muted)]">
                <svg class="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/></svg>
                <p class="text-sm">У вас пока нет сохраненных закладок.</p>
                <p class="text-xs text-[var(--text-faint)] mt-1">Нажмите значок закладки во время чтения любой главы или клавишу [B].</p>
              </div>
            ` : bookmarks.map((bm, index) => `
              <div class="p-3.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-panel)] flex items-start justify-between gap-3">
                <a href="${bm.url}" class="flex-1 group">
                  <div class="text-xs font-bold uppercase text-[var(--accent-primary)]">${bm.num}</div>
                  <div class="text-sm font-semibold text-[var(--text-main)] group-hover:text-[var(--accent-gold)] transition-colors">${bm.title}</div>
                  <div class="text-[11px] text-[var(--text-faint)] mt-1">${new Date(bm.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</div>
                </a>
                <button onclick="removeBookmark(${index})" class="text-[var(--text-faint)] hover:text-red-500 p-1" title="Удалить закладку">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                </button>
              </div>
            `).join('')}
          </div>

          <div class="p-4 border-t border-[var(--border-color)] bg-[var(--bg-panel)] flex items-center justify-between">
            <span class="text-xs text-[var(--text-faint)]">Сохраняется локально в браузере</span>
            ${bookmarks.length > 0 ? `
              <button onclick="clearAllBookmarks()" class="text-xs text-red-600 hover:underline">Очистить все</button>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }

  window.toggleBookmarksDrawer = function () {
    const drawer = document.getElementById('bookmarks-drawer');
    if (!drawer) return;
    renderBookmarksDrawer();
    drawer.classList.toggle('hidden');
  };

  function getBookmarks() {
    try {
      return JSON.parse(localStorage.getItem('faustus_bookmarks') || '[]');
    } catch (e) {
      return [];
    }
  }

  window.toggleCurrentBookmark = function () {
    const currentFile = getCurrentPageFilename();
    const chapter = BOOK_STRUCTURE.find(item => item.url === currentFile);
    if (!chapter) return;

    let bookmarks = getBookmarks();
    const existingIndex = bookmarks.findIndex(bm => bm.url === currentFile);

    if (existingIndex >= 0) {
      bookmarks.splice(existingIndex, 1);
      showToast('Закладка удалена');
    } else {
      bookmarks.push({
        url: currentFile,
        num: chapter.num,
        title: chapter.title,
        date: new Date().toISOString()
      });
      showToast('Страница добавлена в закладки');
    }

    localStorage.setItem('faustus_bookmarks', JSON.stringify(bookmarks));
    updateBookmarkIconState();
    renderBookmarksDrawer();
  };

  window.removeBookmark = function (index) {
    let bookmarks = getBookmarks();
    bookmarks.splice(index, 1);
    localStorage.setItem('faustus_bookmarks', JSON.stringify(bookmarks));
    renderBookmarksDrawer();
    updateBookmarkIconState();
    showToast('Закладка удалена');
  };

  window.clearAllBookmarks = function () {
    if (confirm('Очистить все сохраненные закладки?')) {
      localStorage.removeItem('faustus_bookmarks');
      renderBookmarksDrawer();
      updateBookmarkIconState();
      showToast('Все закладки очищены');
    }
  };

  function updateBookmarkIconState() {
    const icon = document.getElementById('bookmark-icon');
    const btn = document.getElementById('bookmark-toggle-btn');
    if (!icon || !btn) return;

    const currentFile = getCurrentPageFilename();
    const bookmarks = getBookmarks();
    const isBookmarked = bookmarks.some(bm => bm.url === currentFile);

    if (isBookmarked) {
      icon.setAttribute('fill', 'currentColor');
      btn.classList.add('text-amber-600', 'border-amber-600');
    } else {
      icon.setAttribute('fill', 'none');
      btn.classList.remove('text-amber-600', 'border-amber-600');
    }
  }

  // Модальное окно настроек оформления
  function renderSettingsModal() {
    let modal = document.getElementById('settings-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'settings-modal';
      modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 hidden';
      document.body.appendChild(modal);
    }

    const currentTheme = localStorage.getItem('faustus_theme') || 'light';
    const currentFontSize = parseInt(localStorage.getItem('faustus_fontSize')) || 100;
    const isSans = localStorage.getItem('faustus_fontSans') === 'true';
    const currentWidth = localStorage.getItem('faustus_width') || '740px';

    modal.innerHTML = `
      <div class="fixed inset-0 glass-overlay" onclick="toggleSettingsModal()"></div>
      <div class="relative bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-xl shadow-2xl w-full max-w-md p-6 overflow-hidden z-10">
        <div class="flex items-center justify-between pb-4 border-b border-[var(--border-color)]">
          <h3 class="font-title text-lg font-bold text-[var(--text-main)]">Оформление книги</h3>
          <button onclick="toggleSettingsModal()" class="text-[var(--text-muted)] hover:text-[var(--text-main)]">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <div class="py-4 space-y-6">
          <!-- Цветовая палитра -->
          <div>
            <label class="block text-xs uppercase tracking-wider font-bold text-[var(--text-muted)] mb-2.5">Цветовая тема</label>
            <div class="grid grid-cols-2 gap-2">
              <button onclick="setTheme('light')" data-theme-btn="light" class="p-2.5 rounded-lg border border-[#e5dec9] bg-[#fbf9f4] text-[#232220] text-xs font-semibold flex items-center justify-center gap-2">
                <span class="w-3 h-3 rounded-full bg-[#8f1d1d]"></span> Бумага
              </button>
              <button onclick="setTheme('sepia')" data-theme-btn="sepia" class="p-2.5 rounded-lg border border-[#d9c7a7] bg-[#f4ecda] text-[#2f251d] text-xs font-semibold flex items-center justify-center gap-2">
                <span class="w-3 h-3 rounded-full bg-[#943216]"></span> Сепия
              </button>
              <button onclick="setTheme('dark')" data-theme-btn="dark" class="p-2.5 rounded-lg border border-[#2e323b] bg-[#151619] text-[#e2e4e8] text-xs font-semibold flex items-center justify-center gap-2">
                <span class="w-3 h-3 rounded-full bg-[#e04545]"></span> Кабинет
              </button>
              <button onclick="setTheme('grimoire')" data-theme-btn="grimoire" class="p-2.5 rounded-lg border border-[#2a2024] bg-[#0d0c0f] text-[#ded6c9] text-xs font-semibold flex items-center justify-center gap-2">
                <span class="w-3 h-3 rounded-full bg-[#c92a2a]"></span> Гримуар
              </button>
            </div>
          </div>

          <!-- Размер шрифта -->
          <div>
            <div class="flex items-center justify-between mb-2">
              <label class="text-xs uppercase tracking-wider font-bold text-[var(--text-muted)]">Кегль шрифта</label>
              <span id="font-size-indicator" class="text-xs font-mono text-[var(--accent-gold)] font-bold">${currentFontSize}%</span>
            </div>
            <div class="flex items-center gap-3">
              <button onclick="adjustFontSize(-10)" class="flex-1 py-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-panel)] font-bold text-sm hover:bg-[var(--bg-hover)]">A -</button>
              <button onclick="setFontSize(100)" class="px-4 py-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-panel)] text-xs text-[var(--text-muted)] hover:bg-[var(--bg-hover)]">Сброс</button>
              <button onclick="adjustFontSize(10)" class="flex-1 py-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-panel)] font-bold text-base hover:bg-[var(--bg-hover)]">A +</button>
            </div>
          </div>

          <!-- Семейство шрифта -->
          <div>
            <label class="block text-xs uppercase tracking-wider font-bold text-[var(--text-muted)] mb-2">Начертание</label>
            <div class="grid grid-cols-2 gap-2">
              <button onclick="setFontFamily(false)" class="p-2.5 rounded-lg border border-[var(--border-color)] ${!isSans ? 'bg-[var(--accent-gold-soft)] border-[var(--accent-gold)]' : 'bg-[var(--bg-panel)]'} font-serif text-sm">
                Книжный Garamond
              </button>
              <button onclick="setFontFamily(true)" class="p-2.5 rounded-lg border border-[var(--border-color)] ${isSans ? 'bg-[var(--accent-gold-soft)] border-[var(--accent-gold)]' : 'bg-[var(--bg-panel)]'} font-sans text-xs font-medium">
                Современный Sans
              </button>
            </div>
          </div>

          <!-- Ширина полосы -->
          <div>
            <label class="block text-xs uppercase tracking-wider font-bold text-[var(--text-muted)] mb-2">Ширина полосы текста</label>
            <div class="grid grid-cols-3 gap-2">
              <button onclick="setContentWidth('620px')" data-width-btn="620px" class="py-2 text-xs rounded border border-[var(--border-color)] ${currentWidth === '620px' ? 'bg-amber-800 text-white' : 'bg-[var(--bg-panel)]'}">Компактная</button>
              <button onclick="setContentWidth('740px')" data-width-btn="740px" class="py-2 text-xs rounded border border-[var(--border-color)] ${currentWidth === '740px' ? 'bg-amber-800 text-white' : 'bg-[var(--bg-panel)]'}">Комфортная</button>
              <button onclick="setContentWidth('880px')" data-width-btn="880px" class="py-2 text-xs rounded border border-[var(--border-color)] ${currentWidth === '880px' ? 'bg-amber-800 text-white' : 'bg-[var(--bg-panel)]'}">Широкая</button>
            </div>
          </div>
        </div>

        <div class="pt-3 border-t border-[var(--border-color)] flex justify-end">
          <button onclick="toggleSettingsModal()" class="px-5 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-colors">
            Готово
          </button>
        </div>
      </div>
    `;
  }

  window.toggleSettingsModal = function () {
    renderSettingsModal();
    const modal = document.getElementById('settings-modal');
    if (!modal) return;
    modal.classList.toggle('hidden');
  };

  // Модальное окно толкования терминов и латыни
  function renderGlossaryModal() {
    let modal = document.getElementById('glossary-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'glossary-modal';
      modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 hidden';
      document.body.appendChild(modal);
    }
  }

  window.showGlossaryTerm = function (termKey) {
    const term = GLOSSARY_TERMS[termKey] || {
      title: termKey,
      trans: 'Примечание к тексту',
      desc: 'Пояснение историко-литературного контекста эпохи.'
    };

    const modal = document.getElementById('glossary-modal');
    if (!modal) return;

    modal.innerHTML = `
      <div class="fixed inset-0 glass-overlay" onclick="closeGlossaryModal()"></div>
      <div class="relative bg-[var(--bg-surface)] border-2 border-[var(--accent-gold)] rounded-xl shadow-2xl w-full max-w-lg p-6 z-10 animate-fade-in">
        <div class="flex items-start justify-between pb-3 border-b border-[var(--border-color)]">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-[var(--accent-gold)]">Ученый комментарий</span>
            <h4 class="font-title text-lg font-bold text-[var(--accent-primary)] mt-0.5">${term.title}</h4>
          </div>
          <button onclick="closeGlossaryModal()" class="text-[var(--text-muted)] hover:text-[var(--text-main)] p-1">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
        <div class="py-4">
          <div class="text-sm font-semibold italic text-[var(--text-main)] mb-2 p-2.5 rounded bg-[var(--accent-gold-soft)] border-l-2 border-[var(--accent-gold)]">
            «${term.trans}»
          </div>
          <p class="text-sm text-[var(--text-muted)] leading-relaxed">${term.desc}</p>
        </div>
        <div class="pt-2 flex justify-end">
          <button onclick="closeGlossaryModal()" class="px-4 py-1.5 bg-[var(--bg-panel)] hover:bg-[var(--bg-hover)] text-xs font-bold rounded border border-[var(--border-color)]">
            Закрыть
          </button>
        </div>
      </div>
    `;
    modal.classList.remove('hidden');
  };

  window.closeGlossaryModal = function () {
    const modal = document.getElementById('glossary-modal');
    if (modal) modal.classList.add('hidden');
  };

  // Автоматическая привязка клика к терминам в тексте
  function bindInteractiveGlossary() {
    document.querySelectorAll('.footnote-term').forEach(el => {
      const term = el.getAttribute('data-term') || el.textContent.trim();
      el.addEventListener('click', (e) => {
        e.preventDefault();
        showGlossaryTerm(term);
      });
    });
  }

  // Горячие клавиши клавиатуры
  function initKeyboardShortcuts() {
    window.addEventListener('keydown', (e) => {
      // Игнорируем ввод в формах
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

      if (e.key === 'Escape') {
        const tocDrawer = document.getElementById('toc-drawer');
        const bookmarksDrawer = document.getElementById('bookmarks-drawer');
        const settingsModal = document.getElementById('settings-modal');
        const glossaryModal = document.getElementById('glossary-modal');

        if (tocDrawer && !tocDrawer.classList.contains('hidden')) tocDrawer.classList.add('hidden');
        if (bookmarksDrawer && !bookmarksDrawer.classList.contains('hidden')) bookmarksDrawer.classList.add('hidden');
        if (settingsModal && !settingsModal.classList.contains('hidden')) settingsModal.classList.add('hidden');
        if (glossaryModal && !glossaryModal.classList.contains('hidden')) glossaryModal.classList.add('hidden');
      } else if (e.key === 't' || e.key === 'T' || e.key === 'е' || e.key === 'Е') {
        toggleTocDrawer();
      } else if (e.key === 'b' || e.key === 'B' || e.key === 'и' || e.key === 'И') {
        toggleCurrentBookmark();
      } else if (e.key === 'ArrowLeft') {
        const prevLink = document.querySelector('[data-nav-prev]');
        if (prevLink) window.location.href = prevLink.getAttribute('href');
      } else if (e.key === 'ArrowRight') {
        const nextLink = document.querySelector('[data-nav-next]');
        if (nextLink) window.location.href = nextLink.getAttribute('href');
      }
    });
  }

  // Всплывающее уведомление (Toast)
  function showToast(message) {
    let toast = document.getElementById('faustus-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'faustus-toast';
      toast.className = 'fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-lg shadow-xl text-xs font-semibold tracking-wide bg-[var(--text-main)] text-[var(--bg-page)] border border-[var(--border-accent)] transition-all transform duration-300 opacity-0 translate-y-3 pointer-events-none';
      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.remove('opacity-0', 'translate-y-3');
    toast.classList.add('opacity-100', 'translate-y-0');

    setTimeout(() => {
      toast.classList.remove('opacity-100', 'translate-y-0');
      toast.classList.add('opacity-0', 'translate-y-3');
    }, 2400);
  }

})();
