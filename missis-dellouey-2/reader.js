(function () {
  'use strict';

  var STORAGE_PREFS = 'dalloway_prefs_v1';
  var STORAGE_STATE = 'dalloway_state_v1';

  var SIZES = [16, 17.5, 19, 21, 23];
  var DEFAULT_PREFS = {
    theme: 'paper',
    sizeIndex: 2,
    lh: '1.76',
    measure: '42rem',
    font: 'serif',
    align: 'left'
  };

  var DEFAULT_STATE = {
    read: [],
    bookmarks: [],
    positions: {},
    lastPage: null
  };

  var PAGES = [
    { file: '01-bond-street.html', short: 'Эпизод 1', hour: '10:00', title: '«Цветы она купит сама»: Бонд-стрит', kind: 'ep', keywords: 'Кларисса Дэллоуэй, Бонд-стрит, Динс-Ярд, Бертон, Питер Уолш, Хью Уитбред, Эвелин, мисс Пим, дельфиниумы, душистый горошек, Биг-Бен, Сент-Джеймсский парк, утро, цветы' },
    { file: '02-avtomobil-i-samolet.html', short: 'Эпизод 2', hour: '10:30', title: 'Выстрел, автомобиль и буквы в небе', kind: 'ep', keywords: 'выстрел, шина, серый автомобиль, премьер-министр, королева, Пиккадилли, Септимус Уоррен Смит, Лукреция, Реция, самолёт, буквы в небе, дым, Букингемский дворец, Мэйси Джонсон' },
    { file: '03-vizit-pitera.html', short: 'Эпизод 3', hour: '11:00', title: 'Зелёное платье и возвращение Питера Уолша', kind: 'ep', keywords: 'зелёное шёлковое платье, чердак, узкая кровать, приглашение, леди Брутон, Ричард, Люси, Питер Уолш, перочинный нож, Индия, Дейзи, слёзы, ревность, Элизабет, одиннадцать тридцать' },
    { file: '04-ridzhents-park.html', short: 'Эпизод 4', hour: '11:45', title: 'Риджентс-парк: сон путешественника и Септимус', kind: 'ep', keywords: 'Риджентс-парк, Уайтхолл, солдаты, Трафальгарская площадь, незнакомка, одинокий путник, старуха нищая, песня у метро, Эванс, война, контузия, Милан, Реция' },
    { file: '05-doktor-bredshou.html', short: 'Эпизод 5', hour: '12:00', title: 'Полдень на Харли-стрит: сэр Уильям Брэдшоу', kind: 'ep', keywords: 'полдень, Харли-стрит, доктор Холмс, сэр Уильям Брэдшоу, чувство меры, обращение, конверсия, пропорция, клиника, лечебница, приговор, безумие, принуждение, психиатрия' },
    { file: '06-ledi-bryuton.html', short: 'Эпизод 6', hour: '13:30', title: 'Завтрак у леди Брутон и букет алых роз', kind: 'ep', keywords: 'Брук-стрит, леди Миллисент Брутон, завтрак, Хью Уитбред, Ричард Дэллоуэй, письмо в Таймс, эмиграция в Канаду, алые и белые розы, признание в любви, три часа, Сент-Маргарет' },
    { file: '07-elizabet-i-kilman.html', short: 'Эпизод 7', hour: '15:30', title: 'Мисс Килман, универмаг и автобус по Флит-стрит', kind: 'ep', keywords: 'Дорис Килман, зелёный макинтош, ненависть, религия, Арми энд Нейви Сторз, эклеры, чай, Элизабет Дэллоуэй, омнибус, автобус, Стрэнд, Флит-стрит, Собор Святого Павла, будущее' },
    { file: '08-gibel-septimusa.html', short: 'Эпизод 8', hour: '18:00', title: 'Шляпка в Блумсбери и прыжок из окна', kind: 'ep', keywords: 'Блумсбери, Тоттенхэм-Корт-роуд, шляпка, миссис Питерс, перемирие, диван, солнечный свет, обои, доктор Холмс, окно, решётка, миссис Филмер, самоубийство, гибель, Септимус, Реция' },
    { file: '09-skorya-i-oteli.html', short: 'Эпизод 9', hour: '18:30', title: 'Сирена «скорой» и сумерки Питера Уолша', kind: 'ep', keywords: 'скорая помощь, колокольчик, цивилизация, ирония, отель в Блумсбери, записка Клариссы, сумерки, юность, вечерний Лондон, приглашение на приём' },
    { file: '10-nachalo-priema.html', short: 'Эпизод 10', hour: '20:30', title: 'Огни Вестминстера: начало приёма', kind: 'ep', keywords: 'приём, бал, вечер, Люси, миссис Уокер, Уилкинс, гости, Элли Хендерсон, тётушка Елена Пэрри, леди Брутон, премьер-министр, свет, лестница, шторы' },
    { file: '11-starye-druzya.html', short: 'Эпизод 11', hour: '22:00', title: 'Салли Сетон и голоса Бертона', kind: 'ep', keywords: 'Салли Сетон, леди Россетер, Манчестер, пять сыновей, диван, воспоминания, Бертон, поцелуй на террасе, цветы, Питер Уолш, молодость, Хью Уитбред' },
    { file: '12-final-big-ben.html', short: 'Эпизод 12', hour: '03:00', title: '«Смерть на моём приёме» и финал', kind: 'ep', keywords: 'сэр Уильям Брэдшоу, леди Брэдшоу, весть о смерти, маленькая комната, окно напротив, старуха, Биг-Бен, Цимбелин, не страшись больше зноя, родство душ, Вот она, финал' },
    { file: 'posleslovie.html', short: 'Послесловие', hour: '1925', title: 'Судьба романа: от «Часов» до XXI века', kind: 'essay', keywords: 'Хогарт-пресс, Ванесса Белл, Леонард Вулф, Часы, рассказ, Бонд-стрит, метод туннелирования, Фостер, Беннет, Майкл Каннингем, экранизация, наследие' },
    { file: 'personazhi.html', short: 'Справочник', hour: '—', title: 'Герои и места', kind: 'ref', keywords: 'Кларисса, Ричард, Элизабет, Питер Уолш, Салли Сетон, Септимус, Лукреция, Эванс, Брэдшоу, Холмс, Дорис Килман, Хью Уитбред, леди Брутон, Бертон, Вестминстер, Блумсбери, Харли-стрит' },
    { file: 'karta-dnya.html', short: 'Справочник', hour: '10–03', title: 'Хроника одного дня', kind: 'ref', keywords: 'время, расписание, бой Биг-Бена, Сент-Маргарет, линии, параллели, Кларисса, Септимус, карта дня, июнь 1923' },
    { file: 'o-knige.html', short: 'О книге', hour: '—', title: 'О романе и издании', kind: 'ref', keywords: 'Вирджиния Вулф, биография, поток сознания, несобственно-прямая речь, лейтмотивы, Цимбелин, исторический контекст, 1923, колофон' }
  ];

  var GLOSSARY = {
    'burton': {
      title: 'Бертон (Bourton)',
      body: 'Вымышленное загородное поместье семьи Пэрри, где юная Кларисса провела лето своего восемнадцатилетия. Пространство утраченной свободы, первых споров с Питером Уолшем и единственного поцелуя с Салли Сетон.'
    },
    'bigben': {
      title: 'Биг-Бен и свинцовые круги',
      body: 'Колокол Вестминстерского дворца. В романе его бой обозначает неумолимое внешнее, государственное время, чьи «свинцовые круги растворяются в воздухе», связывая незнакомых друг с другом жителей Лондона.'
    },
    'cymbeline': {
      title: 'Строки из «Цимбелина»',
      body: 'Погребальная песня из пьесы Шекспира «Цимбелин» (акт IV, сцена 2): «Не страшись больше зноя дневного, ни неистовой ярости зимней…». Кларисса видит эти слова в витрине книжного магазина Хэтчардс, и они становятся главным лейтмотивом приятия жизни и смерти.'
    },
    'deansyard': {
      title: 'Вестминстер и Динс-Ярд',
      body: 'Аристократический квартал рядом с Вестминстерским аббатством и зданием Парламента, где служит Ричард Дэллоуэй. Дом Клариссы расположен в самом центре британской политической власти.'
    },
    'shellshock': {
      title: '«Снарядный шок» (контузия)',
      body: 'Так после Первой мировой войны называли посттравматическое стрессовое расстройство у фронтовиков. Британская медицина 1920-х часто трактовала его как слабоволие, предписывая принудительный покой и изоляцию.'
    },
    'harley': {
      title: 'Харли-стрит (Harley Street)',
      body: 'Знаменитая лондонская улица в округе Мэрилебон, со второй половины XIX века ставшая центром самых дорогих и влиятельных частных врачебных кабинетов Британии.'
    },
    'proportion': {
      title: 'Чувство меры и Обращение',
      body: 'Сатирическая пара «богинь» сэра Уильяма Брэдшоу (Proportion и Conversion). За благообразной проповедью умеренности Вулф разоблачает волю к власти — насилие медицины, империи и морализаторства над чужой душой.'
    },
    'stmargaret': {
      title: 'Колокол Сент-Маргарет',
      body: 'Приходская церковь Парламента рядом с Вестминстерским аббатством. Её колокол бьёт на две минуты позже Биг-Бена; Вулф уподобляет этот мягкий, запаздывающий звон голосу хозяйки дома — самой Клариссы.'
    },
    'armynavy': {
      title: 'Универмаг «Арми энд Нейви Сторз»',
      body: 'Огромный кооперативный магазин на Виктория-стрит в Вестминстере, основанный для офицерских семей. В романе — тесный, душный лабиринт вещей, контрастирующий со свободным простором Флит-стрит.'
    },
    'fleetstreet': {
      title: 'Флит-стрит и Стрэнд',
      body: 'Деловые и газетные артерии, ведущие от правительственного Вестминстера к Сити и собору Святого Павла. В 1923 году это было почти исключительно мужское пространство профессий, куда смело заглядывает семнадцатилетняя Элизабет.'
    },
    'bloomsbury': {
      title: 'Блумсбери',
      body: 'Скромный университетский и литературный район в центре Лондона. В мире романа там снимают меблированные комнаты Септимус и Реция; в биографии Вулф это дом её знаменитого кружка модернистов.'
    },
    'tunnelling': {
      title: '«Метод туннелирования»',
      body: 'Термин из дневника Вирджинии Вулф (30 августа 1923 года): вместо последовательной биографии писательница «прорывает позади героев глубокие пещеры» памяти, которые незаметно соединяются в настоящем дне.'
    },
    'hogarth': {
      title: 'Издательство «Хогарт-пресс»',
      body: 'Независимое издательство, основанное Вирджинией и Леонардом Вулфами в 1917 году с ручным печатным станком. Выпускало книги самой Вулф, Т. С. Элиота, Кэтрин Мэнсфилд и первые английские переводы Фрейда.'
    }
  };

  function getCurrentFile() {
    var meta = document.querySelector('meta[name="dalloway-page"]');
    if (meta && meta.content) return meta.content;
    var path = (window.location.pathname || '').split('/').pop();
    return path || 'index.html';
  }

  function loadPrefs() {
    try {
      var raw = localStorage.getItem(STORAGE_PREFS);
      if (!raw) return Object.assign({}, DEFAULT_PREFS);
      return Object.assign({}, DEFAULT_PREFS, JSON.parse(raw));
    } catch (e) {
      return Object.assign({}, DEFAULT_PREFS);
    }
  }

  function savePrefs(prefs) {
    try {
      localStorage.setItem(STORAGE_PREFS, JSON.stringify(prefs));
    } catch (e) {}
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_STATE);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
      var parsed = JSON.parse(raw);
      return {
        read: Array.isArray(parsed.read) ? parsed.read : [],
        bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
        positions: parsed.positions && typeof parsed.positions === 'object' ? parsed.positions : {},
        lastPage: parsed.lastPage || null
      };
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_STATE, JSON.stringify(state));
    } catch (e) {}
  }

  function applyPrefs(prefs) {
    var root = document.documentElement;
    root.setAttribute('data-theme', prefs.theme);
    root.setAttribute('data-font', prefs.font);
    root.setAttribute('data-align', prefs.align);
    var size = SIZES[prefs.sizeIndex] || 19;
    root.style.setProperty('--reader-size', size + 'px');
    root.style.setProperty('--reader-lh', prefs.lh);
    root.style.setProperty('--reader-measure', prefs.measure);

    var readout = document.getElementById('size-readout');
    if (readout) readout.textContent = Math.round(size) + ' пт';
    var btnDec = document.getElementById('font-dec');
    var btnInc = document.getElementById('font-inc');
    if (btnDec) btnDec.disabled = prefs.sizeIndex <= 0;
    if (btnInc) btnInc.disabled = prefs.sizeIndex >= SIZES.length - 1;

    document.querySelectorAll('[data-set-theme]').forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-set-theme') === prefs.theme);
    });
    document.querySelectorAll('[data-set-lh]').forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-set-lh') === prefs.lh);
    });
    document.querySelectorAll('[data-set-measure]').forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-set-measure') === prefs.measure);
    });
    document.querySelectorAll('[data-set-font]').forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-set-font') === prefs.font);
    });
    document.querySelectorAll('[data-set-align]').forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-set-align') === prefs.align);
    });
  }

  function renderClockSVG(el) {
    var val = el.getAttribute('data-clock') || '10:00';
    var parts = val.split(':');
    var h = parseInt(parts[0], 10) || 12;
    var m = parseInt(parts[1], 10) || 0;
    var hAngle = ((h % 12) + m / 60) * 30 - 90;
    var mAngle = m * 6 - 90;
    var hx = 28 + 11.5 * Math.cos(hAngle * Math.PI / 180);
    var hy = 28 + 11.5 * Math.sin(hAngle * Math.PI / 180);
    var mx = 28 + 17.5 * Math.cos(mAngle * Math.PI / 180);
    var my = 28 + 17.5 * Math.sin(mAngle * Math.PI / 180);
    var ticks = '';
    for (var i = 0; i < 12; i++) {
      var a = (i * 30 - 90) * Math.PI / 180;
      var r1 = i % 3 === 0 ? 20 : 21.8;
      var r2 = 24;
      ticks += '<line x1="' + (28 + r1 * Math.cos(a)).toFixed(1) + '" y1="' + (28 + r1 * Math.sin(a)).toFixed(1) + '" x2="' + (28 + r2 * Math.cos(a)).toFixed(1) + '" y2="' + (28 + r2 * Math.sin(a)).toFixed(1) + '" stroke="currentColor" stroke-width="' + (i % 3 === 0 ? '1.5' : '0.9') + '" opacity="' + (i % 3 === 0 ? '0.8' : '0.42') + '"/>';
    }
    el.innerHTML =
      '<svg viewBox="0 0 56 56" role="img" aria-label="Часы показывают ' + val + '">' +
      '<circle cx="28" cy="28" r="25.5" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.55"/>' +
      '<circle cx="28" cy="28" r="23.2" fill="none" stroke="currentColor" stroke-width="0.4" opacity="0.25"/>' +
      ticks +
      '<line x1="28" y1="28" x2="' + hx.toFixed(1) + '" y2="' + hy.toFixed(1) + '" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
      '<line x1="28" y1="28" x2="' + mx.toFixed(1) + '" y2="' + my.toFixed(1) + '" stroke="var(--warm)" stroke-width="1.4" stroke-linecap="round"/>' +
      '<circle cx="28" cy="28" r="2.1" fill="var(--warm)"/>' +
      '</svg>';
  }

  var toastTimer = null;
  function showToast(msg) {
    var el = document.getElementById('reader-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('is-visible');
    }, 2200);
  }

  function findPageMeta(file) {
    for (var i = 0; i < PAGES.length; i++) {
      if (PAGES[i].file === file) return PAGES[i];
    }
    return null;
  }

  function initChrome() {
    if (document.getElementById('site-header')) return;
    var current = getCurrentFile();
    var meta = findPageMeta(current);
    var contextText = meta ? (meta.kind === 'ep' ? meta.hour + ' · ' + meta.short : meta.short) : 'Лондон, июнь 1923';

    var chrome = document.createElement('div');
    chrome.innerHTML =
      '<a class="skip-link" href="#main-content">Перейти к чтению</a>' +
      '<div class="reading-progress" aria-hidden="true"><div class="reading-progress-bar" id="progress-bar"></div></div>' +
      '<header class="site-header" id="site-header">' +
        '<div class="header-inner">' +
          '<div class="brand-group">' +
            '<a class="brand-link" href="index.html">Миссис Дэллоуэй</a>' +
            '<span class="brand-context" id="brand-context">' + contextText + '</span>' +
          '</div>' +
          '<nav class="header-nav" aria-label="Разделы издания">' +
            '<a href="index.html"' + (current === 'index.html' ? ' aria-current="page"' : '') + '>Оглавление</a>' +
            '<a href="karta-dnya.html"' + (current === 'karta-dnya.html' ? ' aria-current="page"' : '') + '>Хроника</a>' +
            '<a href="personazhi.html"' + (current === 'personazhi.html' ? ' aria-current="page"' : '') + '>Герои</a>' +
            '<a href="o-knige.html"' + (current === 'o-knige.html' ? ' aria-current="page"' : '') + '>О романе</a>' +
          '</nav>' +
          '<div class="header-tools">' +
            '<button type="button" class="icon-btn" id="btn-search" aria-label="Поиск по изданию" title="Поиск (/)">' +
              '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>' +
            '</button>' +
            '<button type="button" class="icon-btn" id="btn-bookmarks" aria-label="Закладки" aria-expanded="false" title="Закладки">' +
              '<svg viewBox="0 0 24 24"><path d="M6 4h12v17l-6-4-6 4z"/></svg>' +
              '<span class="badge-dot" id="bm-dot"></span>' +
            '</button>' +
            '<button type="button" class="icon-btn btn-aa" id="btn-settings" aria-label="Настройки чтения" aria-expanded="false" title="Шрифт и тема">Aa</button>' +
            '<button type="button" class="icon-btn menu-toggle" id="btn-menu" aria-label="Меню" aria-expanded="false">' +
              '<svg viewBox="0 0 24 24"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</header>' +
      '<nav class="mobile-nav" id="mobile-nav" aria-label="Мобильное меню">' +
        '<a href="index.html">Оглавление</a>' +
        '<a href="01-bond-street.html">Начать чтение — Эпизод 1</a>' +
        '<a href="karta-dnya.html">Хроника одного дня</a>' +
        '<a href="personazhi.html">Герои и места</a>' +
        '<a href="posleslovie.html">Послесловие</a>' +
        '<a href="o-knige.html">О романе и издании</a>' +
      '</nav>' +
      '<aside class="popover-panel" id="settings-panel" aria-label="Настройки внешнего вида">' +
        '<div class="popover-head">' +
          '<span class="popover-title">Вид страницы</span>' +
          '<button type="button" class="popover-close" data-close-panels aria-label="Закрыть">✕</button>' +
        '</div>' +
        '<div class="setting-row">' +
          '<div class="setting-label"><span>Тема</span></div>' +
          '<div class="theme-swatch-row">' +
            '<button type="button" class="theme-chip" data-set-theme="paper">День</button>' +
            '<button type="button" class="theme-chip" data-set-theme="sepia">Сепия</button>' +
            '<button type="button" class="theme-chip" data-set-theme="night">Вечер</button>' +
          '</div>' +
        '</div>' +
        '<div class="setting-row">' +
          '<div class="setting-label"><span>Размер текста</span></div>' +
          '<div class="size-stepper">' +
            '<button type="button" class="seg-btn" id="font-dec" aria-label="Уменьшить шрифт">А−</button>' +
            '<span class="size-readout" id="size-readout">19 пт</span>' +
            '<button type="button" class="seg-btn" id="font-inc" aria-label="Увеличить шрифт">А+</button>' +
          '</div>' +
        '</div>' +
        '<div class="setting-row">' +
          '<div class="setting-label"><span>Межстрочный интервал</span></div>' +
          '<div class="seg-group">' +
            '<button type="button" class="seg-btn" data-set-lh="1.58">Плотный</button>' +
            '<button type="button" class="seg-btn" data-set-lh="1.76">Обычный</button>' +
            '<button type="button" class="seg-btn" data-set-lh="1.94">Свободный</button>' +
          '</div>' +
        '</div>' +
        '<div class="setting-row">' +
          '<div class="setting-label"><span>Ширина колонки</span></div>' +
          '<div class="seg-group">' +
            '<button type="button" class="seg-btn" data-set-measure="36rem">Узкая</button>' +
            '<button type="button" class="seg-btn" data-set-measure="42rem">Книжная</button>' +
            '<button type="button" class="seg-btn" data-set-measure="50rem">Широкая</button>' +
          '</div>' +
        '</div>' +
        '<div class="setting-row">' +
          '<div class="setting-label"><span>Гарнитура</span></div>' +
          '<div class="seg-group">' +
            '<button type="button" class="seg-btn" data-set-font="serif">Антиква</button>' +
            '<button type="button" class="seg-btn" data-set-font="sans">Без засечек</button>' +
          '</div>' +
        '</div>' +
        '<div class="setting-row">' +
          '<div class="setting-label"><span>Выравнивание</span></div>' +
          '<div class="seg-group">' +
            '<button type="button" class="seg-btn" data-set-align="left">По левому</button>' +
            '<button type="button" class="seg-btn" data-set-align="justify">По ширине</button>' +
          '</div>' +
        '</div>' +
        '<div class="setting-footer">' +
          '<span>Сохраняется локально</span>' +
          '<button type="button" class="link-subtle" id="prefs-reset">Сбросить</button>' +
        '</div>' +
      '</aside>' +
      '<aside class="popover-panel" id="bookmarks-panel" aria-label="Закладки">' +
        '<div class="popover-head">' +
          '<span class="popover-title">Закладки</span>' +
          '<button type="button" class="popover-close" data-close-panels aria-label="Закрыть">✕</button>' +
        '</div>' +
        '<div id="bookmarks-current-wrap" style="margin-bottom:10px;"></div>' +
        '<ul class="bookmarks-list" id="bookmarks-list"></ul>' +
        '<p class="empty-note" id="bookmarks-empty">Закладок пока нет. Нажмите на ленту в шапке или клавишу B во время чтения эпизода, чтобы сохранить страницу.</p>' +
      '</aside>' +
      '<div class="modal-backdrop" id="search-modal" role="dialog" aria-modal="true" aria-labelledby="search-label">' +
        '<div class="search-dialog">' +
          '<div class="search-input-wrap">' +
            '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>' +
            '<label id="search-label" class="sr-only" for="search-field">Поиск по эпизодам, героям и местам</label>' +
            '<input id="search-field" class="search-input" type="search" placeholder="Найти эпизод, героя, улицу или мотив…" autocomplete="off">' +
            '<span class="kbd-hint">Esc</span>' +
          '</div>' +
          '<div class="search-results" id="search-results"></div>' +
        '</div>' +
      '</div>' +
      '<div class="gloss-popover" id="gloss-popover" role="tooltip">' +
        '<div class="gloss-popover-head">' +
          '<span class="gloss-popover-title" id="gloss-title"></span>' +
          '<button type="button" class="popover-close" id="gloss-close" aria-label="Закрыть примечание">✕</button>' +
        '</div>' +
        '<p class="gloss-popover-body" id="gloss-body"></p>' +
      '</div>' +
      '<button type="button" class="to-top" id="btn-top" aria-label="Наверх" title="Наверх">' +
        '<svg viewBox="0 0 24 24"><polyline points="18 15 12 9 6 15"/></svg>' +
      '</button>' +
      '<div class="toast" id="reader-toast" role="status" aria-live="polite"></div>';

    var body = document.body;
    while (chrome.lastChild) {
      body.insertBefore(chrome.lastChild, body.firstChild);
    }
  }

  function closeAllPanels() {
    ['settings-panel', 'bookmarks-panel', 'mobile-nav'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.classList.remove('is-open');
    });
    ['btn-settings', 'btn-bookmarks', 'btn-menu'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.setAttribute('aria-expanded', 'false');
    });
  }

  function closeGloss() {
    var pop = document.getElementById('gloss-popover');
    if (pop) pop.classList.remove('is-open');
    document.querySelectorAll('.gloss.is-active').forEach(function (g) {
      g.classList.remove('is-active');
    });
  }

  function syncStateUI(state, currentFile) {
    var dot = document.getElementById('bm-dot');
    if (dot) dot.classList.toggle('is-visible', state.bookmarks.length > 0);

    var headerBm = document.getElementById('btn-bookmarks');
    var isCurrentBm = state.bookmarks.some(function (b) { return b.file === currentFile; });
    if (headerBm) headerBm.classList.toggle('is-bookmarked', isCurrentBm);

    var bmToggle = document.getElementById('toggle-bookmark');
    if (bmToggle) {
      bmToggle.classList.toggle('is-bm-active', isCurrentBm);
      bmToggle.textContent = isCurrentBm ? '★ В закладках' : '☆ В закладки';
    }

    var isRead = state.read.indexOf(currentFile) !== -1;
    var readToggle = document.getElementById('toggle-read');
    if (readToggle) {
      readToggle.classList.toggle('is-active', isRead);
      readToggle.textContent = isRead ? '✓ Прочитано' : 'Отметить прочитанным';
    }

    var curWrap = document.getElementById('bookmarks-current-wrap');
    var meta = findPageMeta(currentFile);
    if (curWrap) {
      if (meta) {
        curWrap.innerHTML =
          '<button type="button" class="meta-action ' + (isCurrentBm ? 'is-bm-active' : '') + '" id="panel-toggle-bm" style="width:100%;justify-content:center;padding:8px 10px;">' +
          (isCurrentBm ? 'Убрать текущую страницу из закладок' : 'Добавить в закладки: ' + meta.short) +
          '</button>';
        var pb = document.getElementById('panel-toggle-bm');
        if (pb) pb.addEventListener('click', function () { toggleBookmark(currentFile); });
      } else {
        curWrap.innerHTML = '';
      }
    }

    var list = document.getElementById('bookmarks-list');
    var empty = document.getElementById('bookmarks-empty');
    if (list && empty) {
      list.innerHTML = '';
      empty.style.display = state.bookmarks.length ? 'none' : 'block';
      state.bookmarks.forEach(function (bm) {
        var info = findPageMeta(bm.file) || { short: '', hour: '', title: bm.title || bm.file };
        var li = document.createElement('li');
        var pct = bm.ratio ? ' · ' + Math.round(bm.ratio * 100) + '%' : '';
        li.innerHTML =
          '<a href="' + bm.file + '">' +
            '<span class="bm-title">' + info.title + '</span>' +
            '<span class="bm-meta">' + info.short + (info.hour && info.hour !== '—' ? ' (' + info.hour + ')' : '') + pct + '</span>' +
          '</a>' +
          '<button type="button" class="bm-remove" aria-label="Удалить закладку" data-rm-bm="' + bm.file + '">✕</button>';
        list.appendChild(li);
      });
      list.querySelectorAll('[data-rm-bm]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var f = btn.getAttribute('data-rm-bm');
          var st = loadState();
          st.bookmarks = st.bookmarks.filter(function (b) { return b.file !== f; });
          saveState(st);
          syncStateUI(st, getCurrentFile());
          showToast('Закладка удалена');
        });
      });
    }

    // Update TOC statuses if on index
    var epFiles = PAGES.filter(function (p) { return p.kind === 'ep' || p.kind === 'essay'; }).map(function (p) { return p.file; });
    var readCount = epFiles.filter(function (f) { return state.read.indexOf(f) !== -1; }).length;
    var meterText = document.getElementById('meter-text');
    var meterFill = document.getElementById('meter-fill');
    if (meterText) meterText.textContent = 'Прочитано ' + readCount + ' из ' + epFiles.length;
    if (meterFill) meterFill.style.width = Math.round((readCount / epFiles.length) * 100) + '%';

    document.querySelectorAll('.toc-link[data-page]').forEach(function (link) {
      var f = link.getAttribute('data-page');
      var hasRead = state.read.indexOf(f) !== -1;
      var hasBm = state.bookmarks.some(function (b) { return b.file === f; });
      link.classList.toggle('is-read', hasRead);
      var slot = link.querySelector('.toc-status');
      if (slot) {
        var html = '';
        if (hasBm) html += '<span class="status-pill is-bm">закладка</span>';
        if (hasRead) html += '<span class="status-pill">прочитано</span>';
        slot.innerHTML = html;
      }
    });

    var resume = document.getElementById('resume-banner');
    if (resume) {
      var lp = state.lastPage && findPageMeta(state.lastPage.file);
      if (lp && (lp.kind === 'ep' || lp.kind === 'essay')) {
        var pctText = state.lastPage.ratio > 0.04 ? ' · ' + Math.round(state.lastPage.ratio * 100) + '% страницы' : '';
        document.getElementById('resume-title').textContent = lp.short + '. ' + lp.title;
        document.getElementById('resume-meta').textContent = (lp.hour !== '—' ? lp.hour : '') + pctText;
        document.getElementById('resume-link').setAttribute('href', lp.file);
        resume.classList.add('is-visible');
      } else {
        resume.classList.remove('is-visible');
      }
    }
  }

  function getScrollRatio() {
    var doc = document.documentElement;
    var max = Math.max(1, doc.scrollHeight - window.innerHeight);
    return Math.min(1, Math.max(0, window.scrollY / max));
  }

  function toggleBookmark(file) {
    var meta = findPageMeta(file);
    if (!meta) return;
    var state = loadState();
    var idx = -1;
    for (var i = 0; i < state.bookmarks.length; i++) {
      if (state.bookmarks[i].file === file) { idx = i; break; }
    }
    if (idx !== -1) {
      state.bookmarks.splice(idx, 1);
      showToast('Закладка снята');
    } else {
      state.bookmarks.unshift({
        file: file,
        title: meta.title,
        ratio: file === getCurrentFile() ? getScrollRatio() : 0,
        savedAt: Date.now()
      });
      showToast('Страница добавлена в закладки');
    }
    saveState(state);
    syncStateUI(state, getCurrentFile());
  }

  function toggleRead(file) {
    var state = loadState();
    var idx = state.read.indexOf(file);
    if (idx !== -1) {
      state.read.splice(idx, 1);
      showToast('Отметка о прочтении снята');
    } else {
      state.read.push(file);
      showToast('Отмечено как прочитанное');
    }
    saveState(state);
    syncStateUI(state, getCurrentFile());
  }

  function escapeHTML(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function highlightMatch(text, query) {
    if (!query) return escapeHTML(text);
    var safe = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return escapeHTML(text).replace(new RegExp('(' + safe + ')', 'gi'), '<mark>$1</mark>');
  }

  function renderSearchResults(query) {
    var box = document.getElementById('search-results');
    if (!box) return;
    var q = (query || '').trim().toLowerCase();
    var matches = [];

    if (!q) {
      PAGES.slice(0, 8).forEach(function (p) {
        matches.push({ page: p, snippet: p.keywords.split(',').slice(0, 6).join(', ') });
      });
    } else {
      var bundle = window.__DALLOWAY_PAGES__ || null;
      PAGES.forEach(function (p) {
        var hay = (p.title + ' ' + p.hour + ' ' + p.short + ' ' + p.keywords).toLowerCase();
        var bodyText = '';
        if (bundle && bundle[p.file] && bundle[p.file].plain) {
          bodyText = bundle[p.file].plain;
        }
        var inBody = bodyText ? bodyText.toLowerCase().indexOf(q) : -1;
        if (hay.indexOf(q) !== -1 || inBody !== -1) {
          var snippet = '';
          if (inBody !== -1) {
            var start = Math.max(0, inBody - 55);
            var end = Math.min(bodyText.length, inBody + q.length + 95);
            snippet = (start > 0 ? '…' : '') + bodyText.slice(start, end).trim() + (end < bodyText.length ? '…' : '');
          } else {
            snippet = p.keywords;
          }
          matches.push({ page: p, snippet: snippet });
        }
      });
    }

    if (!matches.length) {
      box.innerHTML = '<div class="search-empty">По запросу «' + escapeHTML(query) + '» ничего не найдено. Попробуйте имя героя (например, Септимус, Салли) или место (Бертон, Флит-стрит).</div>';
      return;
    }

    box.innerHTML = matches.map(function (m) {
      var tag = m.page.kind === 'ep' ? m.page.hour + ' · ' + m.page.short : m.page.short;
      var href = m.page.file + (q ? '?q=' + encodeURIComponent(query.trim()) : '');
      return '<a class="search-item" href="' + href + '">' +
        '<div class="search-item-head">' +
          '<span class="search-item-title">' + highlightMatch(m.page.title, q) + '</span>' +
          '<span class="search-item-tag">' + escapeHTML(tag) + '</span>' +
        '</div>' +
        '<p class="search-item-snippet">' + highlightMatch(m.snippet, q) + '</p>' +
      '</a>';
    }).join('');
  }

  function openSearch() {
    closeAllPanels();
    closeGloss();
    var modal = document.getElementById('search-modal');
    var input = document.getElementById('search-field');
    if (!modal || !input) return;
    modal.classList.add('is-open');
    renderSearchResults(input.value);
    setTimeout(function () { input.focus(); input.select(); }, 20);
  }

  function closeSearch() {
    var modal = document.getElementById('search-modal');
    if (modal) modal.classList.remove('is-open');
  }

  function openGloss(btn) {
    var key = btn.getAttribute('data-term');
    var entry = GLOSSARY[key];
    var pop = document.getElementById('gloss-popover');
    if (!entry || !pop) return;

    closeGloss();
    btn.classList.add('is-active');
    document.getElementById('gloss-title').textContent = entry.title;
    document.getElementById('gloss-body').textContent = entry.body;
    pop.classList.add('is-open');

    var rect = btn.getBoundingClientRect();
    var popRect = pop.getBoundingClientRect();
    var left = Math.min(window.innerWidth - popRect.width - 12, Math.max(12, rect.left + rect.width / 2 - popRect.width / 2));
    var top = rect.bottom + 10;
    if (top + popRect.height > window.innerHeight - 12) {
      top = Math.max(66, rect.top - popRect.height - 10);
    }
    pop.style.left = left + 'px';
    pop.style.top = top + 'px';
  }

  function bindGlossary(scope) {
    (scope || document).querySelectorAll('.gloss[data-term]').forEach(function (btn) {
      if (btn.dataset.glossBound) return;
      btn.dataset.glossBound = '1';
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (btn.classList.contains('is-active')) {
          closeGloss();
        } else {
          openGloss(btn);
        }
      });
    });
  }

  function highlightQueryInPage(query) {
    if (!query || query.length < 2) return;
    var root = document.querySelector('.prose') || document.getElementById('main-content');
    if (!root) return;
    var qLower = query.toLowerCase();
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var firstMark = null;
    var nodes = [];
    var node;
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || node.nodeValue.toLowerCase().indexOf(qLower) === -1) continue;
      if (node.parentElement && /^(SCRIPT|STYLE|MARK|INPUT|TEXTAREA)$/.test(node.parentElement.tagName)) continue;
      nodes.push(node);
    }
    var safe = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    var re = new RegExp('(' + safe + ')', 'gi');
    nodes.slice(0, 12).forEach(function (textNode) {
      var span = document.createElement('span');
      span.innerHTML = escapeHTML(textNode.nodeValue).replace(re, '<mark class="search-hit">$1</mark>');
      var mark = span.querySelector('mark');
      if (mark && !firstMark) firstMark = mark;
      textNode.parentNode.replaceChild(span, textNode);
    });
    if (firstMark) {
      setTimeout(function () {
        firstMark.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 120);
    }
  }

  function bindFilters(scope) {
    var root = scope || document;
    var dirPills = root.querySelectorAll('[data-dir-filter]');
    var dirSearch = root.querySelector('#dir-search');
    if (dirPills.length) {
      var activeCat = 'all';
      var applyDir = function () {
        var q = dirSearch ? dirSearch.value.trim().toLowerCase() : '';
        root.querySelectorAll('.dir-section').forEach(function (sec) {
          var cat = sec.getAttribute('data-cat');
          var catOk = activeCat === 'all' || cat === activeCat;
          var visibleCards = 0;
          sec.querySelectorAll('.dir-card').forEach(function (card) {
            var match = catOk && (!q || card.textContent.toLowerCase().indexOf(q) !== -1);
            card.classList.toggle('is-hidden', !match);
            if (match) visibleCards++;
          });
          sec.classList.toggle('is-hidden', visibleCards === 0);
        });
      };
      dirPills.forEach(function (pill) {
        pill.addEventListener('click', function () {
          activeCat = pill.getAttribute('data-dir-filter');
          dirPills.forEach(function (p) { p.classList.toggle('is-active', p === pill); });
          applyDir();
        });
      });
      if (dirSearch) dirSearch.addEventListener('input', applyDir);
    }

    var tlPills = root.querySelectorAll('[data-tl-filter]');
    if (tlPills.length) {
      tlPills.forEach(function (pill) {
        pill.addEventListener('click', function () {
          var mode = pill.getAttribute('data-tl-filter');
          tlPills.forEach(function (p) { p.classList.toggle('is-active', p === pill); });
          root.querySelectorAll('.tl-item').forEach(function (item) {
            var s = item.getAttribute('data-strand') || '';
            item.classList.toggle('is-hidden', mode !== 'all' && s.indexOf(mode) === -1);
          });
        });
      });
    }
  }

  function bindPageInteractive(scope, file) {
    var root = scope || document;
    root.querySelectorAll('[data-clock]').forEach(renderClockSVG);
    bindGlossary(root);
    bindFilters(root);

    var bmToggle = root.querySelector('#toggle-bookmark');
    if (bmToggle && !bmToggle.dataset.bound) {
      bmToggle.dataset.bound = '1';
      bmToggle.addEventListener('click', function () { toggleBookmark(getCurrentFile()); });
    }
    var readToggle = root.querySelector('#toggle-read');
    if (readToggle && !readToggle.dataset.bound) {
      readToggle.dataset.bound = '1';
      readToggle.addEventListener('click', function () { toggleRead(getCurrentFile()); });
    }
    syncStateUI(loadState(), file || getCurrentFile());
  }

  function init() {
    initChrome();
    var prefs = loadPrefs();
    applyPrefs(prefs);

    var current = getCurrentFile();
    bindPageInteractive(document, current);

    // Toggle panels
    function bindToggle(btnId, panelId) {
      var btn = document.getElementById(btnId);
      var panel = document.getElementById(panelId);
      if (!btn || !panel) return;
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var willOpen = !panel.classList.contains('is-open');
        closeAllPanels();
        closeGloss();
        if (willOpen) {
          panel.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    }
    bindToggle('btn-settings', 'settings-panel');
    bindToggle('btn-bookmarks', 'bookmarks-panel');
    bindToggle('btn-menu', 'mobile-nav');

    document.querySelectorAll('[data-close-panels]').forEach(function (b) {
      b.addEventListener('click', closeAllPanels);
    });
    var glossClose = document.getElementById('gloss-close');
    if (glossClose) glossClose.addEventListener('click', closeGloss);

    var btnSearch = document.getElementById('btn-search');
    if (btnSearch) btnSearch.addEventListener('click', openSearch);
    var searchModal = document.getElementById('search-modal');
    if (searchModal) {
      searchModal.addEventListener('click', function (e) {
        if (e.target === searchModal) closeSearch();
      });
    }
    var searchField = document.getElementById('search-field');
    if (searchField) {
      searchField.addEventListener('input', function () {
        renderSearchResults(searchField.value);
      });
    }

    // Settings listeners
    document.querySelectorAll('[data-set-theme]').forEach(function (el) {
      el.addEventListener('click', function () {
        prefs.theme = el.getAttribute('data-set-theme');
        applyPrefs(prefs);
        savePrefs(prefs);
      });
    });
    document.querySelectorAll('[data-set-lh]').forEach(function (el) {
      el.addEventListener('click', function () {
        prefs.lh = el.getAttribute('data-set-lh');
        applyPrefs(prefs);
        savePrefs(prefs);
      });
    });
    document.querySelectorAll('[data-set-measure]').forEach(function (el) {
      el.addEventListener('click', function () {
        prefs.measure = el.getAttribute('data-set-measure');
        applyPrefs(prefs);
        savePrefs(prefs);
      });
    });
    document.querySelectorAll('[data-set-font]').forEach(function (el) {
      el.addEventListener('click', function () {
        prefs.font = el.getAttribute('data-set-font');
        applyPrefs(prefs);
        savePrefs(prefs);
      });
    });
    document.querySelectorAll('[data-set-align]').forEach(function (el) {
      el.addEventListener('click', function () {
        prefs.align = el.getAttribute('data-set-align');
        applyPrefs(prefs);
        savePrefs(prefs);
      });
    });
    var fontDec = document.getElementById('font-dec');
    var fontInc = document.getElementById('font-inc');
    if (fontDec) fontDec.addEventListener('click', function () {
      if (prefs.sizeIndex > 0) { prefs.sizeIndex--; applyPrefs(prefs); savePrefs(prefs); }
    });
    if (fontInc) fontInc.addEventListener('click', function () {
      if (prefs.sizeIndex < SIZES.length - 1) { prefs.sizeIndex++; applyPrefs(prefs); savePrefs(prefs); }
    });
    var resetBtn = document.getElementById('prefs-reset');
    if (resetBtn) resetBtn.addEventListener('click', function () {
      prefs = Object.assign({}, DEFAULT_PREFS);
      applyPrefs(prefs);
      savePrefs(prefs);
      showToast('Настройки сброшены');
    });

    // Outside click dismiss
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.popover-panel') && !e.target.closest('.mobile-nav') && !e.target.closest('.header-tools')) {
        closeAllPanels();
      }
      if (!e.target.closest('.gloss-popover') && !e.target.closest('.gloss')) {
        closeGloss();
      }
    });

    // Scroll progress & save reading place
    var progressBar = document.getElementById('progress-bar');
    var btnTop = document.getElementById('btn-top');
    var saveTimer = null;
    function onScroll() {
      var ratio = getScrollRatio();
      if (progressBar) progressBar.style.width = (ratio * 100).toFixed(1) + '%';
      if (btnTop) btnTop.classList.toggle('is-visible', window.scrollY > 420);

      clearTimeout(saveTimer);
      saveTimer = setTimeout(function () {
        var file = getCurrentFile();
        var meta = findPageMeta(file);
        if (!meta || (meta.kind !== 'ep' && meta.kind !== 'essay')) return;
        var st = loadState();
        st.positions[file] = ratio;
        st.lastPage = { file: file, ratio: ratio, at: Date.now() };
        if (ratio >= 0.78 && st.read.indexOf(file) === -1) {
          st.read.push(file);
          syncStateUI(st, file);
        }
        saveState(st);
      }, 260);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (btnTop) {
      btnTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // Restore reading position for chapters when opened without hash/query
    var params = new URLSearchParams(window.location.search || '');
    var qParam = params.get('q');
    var initMeta = findPageMeta(current);
    if (qParam) {
      highlightQueryInPage(qParam);
    } else if (!window.location.hash && initMeta && (initMeta.kind === 'ep' || initMeta.kind === 'essay')) {
      var st0 = loadState();
      var savedRatio = st0.positions[current];
      if (savedRatio && savedRatio > 0.08 && savedRatio < 0.92) {
        setTimeout(function () {
          var max = document.documentElement.scrollHeight - window.innerHeight;
          window.scrollTo({ top: Math.round(max * savedRatio), behavior: 'auto' });
        }, 60);
      }
      st0.lastPage = { file: current, ratio: savedRatio || 0, at: Date.now() };
      saveState(st0);
    }

    // Keyboard shortcuts
    document.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName) || '';
      var inField = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if (e.key === 'Escape') {
        closeAllPanels();
        closeGloss();
        closeSearch();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearch();
        return;
      }
      if (inField || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === '/') {
        e.preventDefault();
        openSearch();
      } else if (e.key === 'ArrowLeft') {
        var prev = document.querySelector('a.pager-link--prev');
        if (prev) prev.click();
      } else if (e.key === 'ArrowRight') {
        var next = document.querySelector('a.pager-link--next');
        if (next) next.click();
      } else if (e.key.toLowerCase() === 'b' || e.key.toLowerCase() === 'и') {
        var f = getCurrentFile();
        if (findPageMeta(f)) toggleBookmark(f);
      } else if (e.key.toLowerCase() === 't' || e.key.toLowerCase() === 'е') {
        var order = ['paper', 'sepia', 'night'];
        var names = { paper: 'Тема: День', sepia: 'Тема: Сепия', night: 'Тема: Вечер' };
        prefs.theme = order[(order.indexOf(prefs.theme) + 1) % order.length];
        applyPrefs(prefs);
        savePrefs(prefs);
        showToast(names[prefs.theme]);
      }
    });

    // Expose helpers for embedded single-page preview fallback inside index.html
    window.__DALLOWAY_UI__ = {
      PAGES: PAGES,
      bindPageInteractive: bindPageInteractive,
      closeAllPanels: closeAllPanels,
      closeGloss: closeGloss,
      closeSearch: closeSearch,
      highlightQueryInPage: highlightQueryInPage,
      syncHeaderContext: function (file) {
        var m = findPageMeta(file);
        var ctx = document.getElementById('brand-context');
        if (ctx) ctx.textContent = m ? (m.kind === 'ep' ? m.hour + ' · ' + m.short : m.short) : 'Лондон, июнь 1923';
        document.querySelectorAll('.header-nav a, .mobile-nav a').forEach(function (a) {
          var href = a.getAttribute('href');
          if (href === file) a.setAttribute('aria-current', 'page');
          else a.removeAttribute('aria-current');
        });
      },
      recordVisit: function (file) {
        var m = findPageMeta(file);
        if (!m || (m.kind !== 'ep' && m.kind !== 'essay')) return;
        var st = loadState();
        st.lastPage = { file: file, ratio: st.positions[file] || 0, at: Date.now() };
        saveState(st);
      }
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
