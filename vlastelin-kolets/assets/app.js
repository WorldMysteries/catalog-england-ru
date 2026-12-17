/* ============================================================
   Средиземье — читательский путеводитель
   Общий сценарий для всех страниц
   ============================================================ */

(function () {
  "use strict";

  var root = document.documentElement;

  var LS = {
    prefs: "sredizeme:prefs",
    progress: "sredizeme:progress",
    marks: "sredizeme:bookmarks"
  };

  var THEMES = ["paper", "sepia", "night"];
  var SIZE_LABELS = ["Очень мелкий", "Обычный", "Чуть крупнее", "Крупный", "Самый крупный"];
  var WIDTHS = ["narrow", "normal", "wide"];

  var BOOKS = [
    { n: 1, roman: "I", slug: "kniga-1.html", title: "Дорога из Шира", count: 12 },
    { n: 2, roman: "II", slug: "kniga-2.html", title: "Совет и путь", count: 10 },
    { n: 3, roman: "III", slug: "kniga-3.html", title: "Измена Изенгарда", count: 11 },
    { n: 4, roman: "IV", slug: "kniga-4.html", title: "К востоку", count: 10 },
    { n: 5, roman: "V", slug: "kniga-5.html", title: "Война Кольца", count: 10 },
    { n: 6, roman: "VI", slug: "kniga-6.html", title: "Конец Третьей эпохи", count: 9 }
  ];

  var TOTAL_CHAPTERS = BOOKS.reduce(function (sum, b) { return sum + b.count; }, 0);

  var MAIN_NAV = [
    { t: "Содержание", h: "soderzhanie.html" },
    { t: "Пролог и приложения", h: "materialy.html" },
    { t: "Герои", h: "geroi.html" },
    { t: "Хроника", h: "hronika.html" },
    { t: "О романе", h: "o-romane.html" }
  ];

  /* ---------- Тексты глав: название и ключевые слова для поиска ---------- */

  var CHAPTER_DATA = {
    1: [
      ["Долгожданный приём", "Бильбо Торбинс день рождения праздник прощание кольцо Гэндальф Шир"],
      ["Тень прошлого", "Гэндальф Фродо история Кольца Всевластия Саурон Голлум Смеагорл Шир"],
      ["Трое — это уже компания", "Фродо Сэм Пиппин Гилдор эльфы чёрный всадник назгул дорога"],
      ["Короткая дорога к грибам", "Фродо Сэм Мерри Пиппин фермер Маггот грибы переправа Брендивин"],
      ["Раскрытый заговор", "Крикхоллоу заговор друзья Фэтти Болджер Мерри Пиппин Сэм кольцо"],
      ["Старый лес", "Ведьмин лес Ива Ивыч Том Бомбадил Златника река"],
      ["В доме Тома Бомбадила", "Том Бомбадил Златника Кольцо не действует совет Могильники"],
      ["Туман на Могильниках", "курганы умертвие Том Бомбадил мечи клинки Фродо Мерри"],
      ["У трактира «Гарцующий пони»", "Бри трактир Баттербур Травник Фродо исчезновение письмо Гэндальфа"],
      ["Бродяжник", "Арагорн Бродяжник Исилдур наследник проводник назгулы Бри"],
      ["Клинок во тьме", "Заверть Амон Сул назгулы ранение моргульский клинок Фродо Арагорн"],
      ["Бегство к броду", "Глорфиндел Бруинен переправа потоп назгулы Ривенделл"]
    ],
    2: [
      ["Многие встречи", "Ривенделл Фродо Элронд Гэндальф Бильбо Арвен исцеление"],
      ["Совет Элронда", "совет Братство Кольцо Саруман предательство Исилдур Ородруин Фродо доброволец"],
      ["Кольцо уходит на юг", "Братство девять спутников путь юг Кардрас буря крибайн Мория"],
      ["Путь во тьме", "Мория гномы Балин могила орки летопись Мазарбул Гэндальф"],
      ["Мост Казад-дума", "Мория Балрог мост Гэндальф падение бегство Лотлориэн"],
      ["Лотлориэн", "Золотой лес Галадриэль Келеборн Халдир эльфы Гимли отдых"],
      ["Зеркало Галадриэли", "Галадриэль зеркало видения Фродо Сэм Кольцо отказ искушение"],
      ["Прощание с Лориэном", "дары Галадриэль фиал лембас плащи лодки прощание"],
      ["Великая река", "Андуин река Аргонат лодки Голлум Раурос выбор"],
      ["Раскол Братства", "Боромир Фродо Сэм Парт Гален орки Мерри Пиппин похищение"]
    ],
    3: [
      ["Отъезд Боромира", "Боромир смерть раскаяние лодка погребение Арагорн Леголас Гимли"],
      ["Всадники Рохана", "Рохан Эомер всадники орки Фангорн следы погоня"],
      ["Урук-хай", "Мерри Пиппин плен орки урук-хай Гришнакх бегство Фангорн"],
      ["Древень", "Фангорн энты Древень Древобород энтмут поход Изенгард"],
      ["Белый всадник", "Гэндальф возвращение Белый Саруман Фангорн Арагорн Леголас Гимли"],
      ["Король Золотого чертога", "Эдорас Медусельд Теоден Грима Эовин Эомер пробуждение"],
      ["Хельмова Падь", "Хорнбург оборона урук-хай Арагорн Леголас Гимли Эомер Гэндальф рассвет"],
      ["Дорога в Изенгард", "Теоден Гэндальф Изенгард разрушение энты Мерри Пиппин"],
      ["Обломки", "рассказ Мерри Пиппин энты затопление Ортханк еда табак"],
      ["Голос Сарумана", "Саруман Ортханк голос переговоры Гэндальф отказ палантир Грима"],
      ["Палантир", "Пиппин камень Саурон видение Гэндальф Сполох Минас Тирит"]
    ],
    4: [
      ["Укрощение Смеагорла", "Фродо Сэм Эмин Муйл Голлум Смеагорл клятва проводник"],
      ["Переход через Мёртвые топи", "Мёртвые топи болота огни мёртвые лица Голлум рыба Мордор"],
      ["Чёрные врата закрыты", "Чёрные врата Мордор Голлум Кирит Унгол другой путь"],
      ["О травах и тушёном кролике", "Итилиэн кролик трава котелок Фарамир следопыты Гондора плен"],
      ["Окно на Запад", "Фарамир Хеннет Аннун Кольцо отказ Итилиэн окно на Запад"],
      ["Запретный пруд", "Голлум запретный пруд Фарамир Фродо плен освобождение"],
      ["Путь к перекрёстку", "Итилиэн перекрёсток Минас Моргул армия Король-чародей статуя"],
      ["Лестница в Кирит Унгол", "лестница Кирит Унгол Сэм Фродо Голлум фиал история"],
      ["Логово Шелоб", "Шелоб паутина туннель фиал Галадриэли жало Фродо"],
      ["Выбор Сэма", "Сэм Кольцо Шелоб выбор орки башня Кирит Унгол Фродо жив"]
    ],
    5: [
      ["Минас Тирит", "Гэндальф Пиппин Минас Тирит Денетор Боромир гарнизон осада"],
      ["Серый Отряд", "Арагорн Серый Отряд следопыты Тропы Мёртвых призраки Пеларгир корсары"],
      ["Сбор Рохана", "Дунхарроу сбор Рохана Теоден Мерри Эомер Эовин Дернхельм"],
      ["Осада Гондора", "Минас Тирит осада Фарамир ранение Денетор Гэндальф Король-чародей"],
      ["Скачка Рохиррим", "рохиррим скачка Теоден Пеленнорские поля рассвет"],
      ["Битва на Пелленорских полях", "битва Теоден гибель Эовин Мерри Король-чародей Арагорн флот"],
      ["Костёр Денетора", "Денетор погребальный костёр Фарамир Пиппин Гэндальф палантир"],
      ["Дома исцеления", "раненые Арагорн целитель Фарамир Эовин Мерри Берегонд"],
      ["Последний спор", "совет Гэндальф Арагорн Эомер Имрахил поход Чёрные врата Фродо"],
      ["Чёрные врата открываются", "Чёрные врата Моранон посланник Саурона Уста Саурона Фродо вещи Арагорн битва"]
    ],
    6: [
      ["Башня Кирит Унгол", "Сэм башня орки Кирит Унгол Фродо освобождение Кольцо"],
      ["Земля тени", "Мордор пустошь Сэм Фродо Голлум жажда Ородруин"],
      ["Роковая гора", "Ородруин Фродо Сэм Голлум Кольцо падение гибель Саурона"],
      ["Поле Кормаллен", "орлы спасение Фродо Сэм Кормаллен чествование менестрель"],
      ["Наместник и король", "Арагорн коронация Элессар Фарамир Эовин Арвен свадьба"],
      ["Многие прощания", "Теоден похороны Эдорас Медусельд Фарамир Эовин помолвка Изенгард Ривенделл Бильбо"],
      ["На пути домой", "Бри трактир Баттербур Гэндальф Том Бомбадил дорога Шир"],
      ["Очищение Шира", "Шир Саруман Шарки Грима восстание бой при Байуотере Мерри Пиппин Фродо"],
      ["Серебристая Гавань", "Сэм Рози Эланор Фродо Бильбо Гэндальф Элронд Галадриэль корабли Валинор"]
    ]
  };

  var CAST_SEARCH = [
    ["Фродо Бэггинс", "frodo", "Хранитель Кольца", "хоббит кольценосец Шир Хоббитон"],
    ["Сэмуайз Гэмджи", "sam", "садовник и самый надёжный спутник", "хоббит Сэм верность друг"],
    ["Мериадок Брендибак", "merry", "хранитель, рыцарь Рохана", "хоббит Мерри Бакленд Теоден"],
    ["Перегрин Тук", "pippin", "хранитель, воин Гондора", "хоббит Пиппин Денетор Минас Тирит"],
    ["Гэндальф", "gandalf", "истари, маг", "Гэндальф Серый Белый Саруман Балрог"],
    ["Арагорн", "aragorn", "вождь следопытов, наследник Исилдура", "Арагорн Бродяжник король Элессар Гондор Арнор"],
    ["Боромир", "boromir", "сын наместника Гондора", "Боромир Гондор Денетор Фарамир"],
    ["Леголас", "legolas", "эльф Лихолесья", "Леголас эльф стрелок Гимли Лихолесье"],
    ["Гимли", "gimli", "гном из Эребора", "Гимли гном Глоин Мория Галадриэль"],
    ["Элронд", "elrond", "владыка Ривенделла", "Элронд полуэльф Ривенделл совет Арвен"],
    ["Галадриэль", "galadriel", "владычица Лотлориэна", "Галадриэль Лотлориэн Нения зеркало"],
    ["Келеборн", "celeborn", "владыка Лотлориэна", "Келеборн Лотлориэн синдар Златолесье"],
    ["Том Бомбадил", "bombadil", "хозяин Старого леса", "Том Бомбадил Златника Ива Ивыч курганы"],
    ["Древень", "treebeard", "энт, пастух Фангорна", "Древень Древобород Фангорн энт энтмут Изенгард"],
    ["Теоден", "theoden", "король Рохана", "Теоден Рохан Эдорас Грима Эомер Эовин"],
    ["Эовин", "eowyn", "племянница Теодена", "Эовин Рохан Дернхельм Король-чародей Фарамир"],
    ["Эомер", "eomer", "маршал, затем король Рохана", "Эомер Рохан Теоден всадники"],
    ["Фарамир", "faramir", "полководец Итилиэна", "Фарамир Итилиэн Хеннет Аннун Кольцо отказ"],
    ["Денетор II", "denethor", "наместник Гондора", "Денетор Минас Тирит палантир костёр Боромир Фарамир"],
    ["Бильбо Бэггинс", "bilbo", "хоббит, нашедший Кольцо", "Бильбо кольцо Хоббит Ривенделл Валинор"],
    ["Саурон", "sauron", "Тёмный Властелин Мордора", "Саурон Мордор Барад-дур Ородруин Кольцо назгулы"],
    ["Король-чародей", "witchking", "предводитель назгулов", "Король-чародей Ангмар предводитель Девяти Эовин Мерри"],
    ["Назгулы", "nazgul", "Девять всадников", "назгулы кольцепризраки Ангмар всадники Саурон"],
    ["Саруман", "saruman", "глава Белого Совета, предатель", "Саруман Изенгард Ортханк истари предатель"],
    ["Грима Змеуст", "grima", "советник Теодена", "Грима Змеуст советник Эдорас Саруман"],
    ["Голлум", "gollum", "бывший хранитель Кольца", "Голлум Смеагорл Деагол Кольцо Шелоб"],
    ["Шелоб", "shelob", "древнее чудовище", "Шелоб паук паучиха Кирит Унгол туннель"]
  ];

  var STATIC_SEARCH = [
    { kind: "Раздел", title: "Главная страница", href: "index.html", meta: "Начало и обзор", keys: "главная обзор начало путеводитель" },
    { kind: "Раздел", title: "Содержание", href: "soderzhanie.html", meta: "Все главы и разделы", keys: "оглавление содержание главы приложения" },
    { kind: "Раздел", title: "Пролог и приложения", href: "materialy.html", meta: "Справочные материалы", keys: "пролог приложения хоббиты летописи календарь языки" },
    { kind: "Раздел", title: "Герои", href: "geroi.html", meta: "Двадцать семь карточек", keys: "герои персонажи хранители союзники противники" },
    { kind: "Раздел", title: "Хроника Третьей эпохи", href: "hronika.html", meta: "Даты и события", keys: "хроника хронология даты события война кольца" },
    { kind: "Раздел", title: "О романе", href: "o-romane.html", meta: "История, структура, темы", keys: "о романе толкин история публикация темы издание" },
    { kind: "Раздел", title: "Закладки и прогресс", href: "zakladki.html", meta: "Ваше чтение", keys: "закладки прогресс сохранённое чтение" }
  ];

  /* ---------- Иконки ---------- */

  var ICON = {
    search: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>',
    close: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    arrow: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
    bookmark: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v16l-6-4-6 4z"/></svg>',
    chevron: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    ring: '<svg class="brand__mark" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="14.5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="20" cy="20" r="6" fill="none" stroke="currentColor" stroke-width="1" opacity=".55"/><circle cx="20" cy="20" r="1.6" fill="currentColor"/></svg>'
  };

  /* ---------- Хранилище ---------- */

  function readStore(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeStore(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* приватный режим или отключённое хранилище — работаем в памяти */
    }
  }

  /* ---------- Настройки чтения ---------- */

  function normalizePrefs(raw) {
    var p = raw && typeof raw === "object" ? raw : {};
    var theme = THEMES.indexOf(p.theme) >= 0 ? p.theme : "paper";
    var size = Number(p.size);
    if (!isFinite(size)) size = 1;
    size = Math.max(0, Math.min(4, Math.round(size)));
    var width = WIDTHS.indexOf(p.width) >= 0 ? p.width : "normal";
    return { theme: theme, size: size, width: width };
  }

  var prefs = normalizePrefs(readStore(LS.prefs, {}));

  function applyPrefsToRoot() {
    root.setAttribute("data-theme", prefs.theme);
    root.setAttribute("data-size", String(prefs.size));
    root.setAttribute("data-width", prefs.width);
  }

  function savePrefs() { writeStore(LS.prefs, prefs); }

  applyPrefsToRoot();

  /* ---------- Прогресс и закладки ---------- */

  var progress = readStore(LS.progress, { last: null, books: {} });
  if (!progress || typeof progress !== "object") progress = { last: null, books: {} };
  if (!progress.books || typeof progress.books !== "object") progress.books = {};
  if (!("last" in progress)) progress.last = null;

  var marks = readStore(LS.marks, []);
  if (!Array.isArray(marks)) marks = [];
  marks = marks.filter(function (m) {
    return m && CHAPTER_DATA[m.b] && typeof m.c === "number" && m.c >= 1 && m.c <= CHAPTER_DATA[m.b].length;
  });

  function saveProgress() { writeStore(LS.progress, progress); }
  function saveMarks() { writeStore(LS.marks, marks); }

  function getChapterTitle(book, chapter) {
    var rows = CHAPTER_DATA[book];
    return rows && rows[chapter - 1] ? rows[chapter - 1][0] : "Глава " + chapter;
  }

  function getBook(n) {
    for (var i = 0; i < BOOKS.length; i++) if (BOOKS[i].n === n) return BOOKS[i];
    return null;
  }

  function validRead(book, list) {
    if (!Array.isArray(list)) return [];
    return list.filter(function (c, i, arr) {
      return typeof c === "number" && c >= 1 && c <= book.count && arr.indexOf(c) === i;
    }).sort(function (a, b) { return a - b; });
  }

  function plural(n, forms) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return forms[0];
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return forms[1];
    return forms[2];
  }

  function getContinueTarget() {
    var last = progress.last;
    if (last && getBook(last.book) && CHAPTER_DATA[last.book] && CHAPTER_DATA[last.book][last.chapter - 1]) {
      return { book: last.book, chapter: last.chapter, fromLast: true };
    }
    for (var i = 0; i < BOOKS.length; i++) {
      var b = BOOKS[i];
      var data = progress.books[b.n];
      var read = validRead(b, data && data.read);
      if (read.length > 0 && read.length < b.count) {
        var next = 1;
        while (read.indexOf(next) >= 0) next++;
        return { book: b.n, chapter: next, fromLast: false };
      }
    }
    return null;
  }

  function updateContinueLinks() {
    var target = getContinueTarget();
    var book = target ? getBook(target.book) : null;
    var href = target ? "kniga-" + target.book + ".html#glava-" + target.chapter : "";

    Array.prototype.forEach.call(document.querySelectorAll("[data-continue]"), function (el) {
      if (!target) { el.hidden = true; return; }
      el.hidden = false;
      el.setAttribute("href", href);
      el.innerHTML = "<span>Продолжить: книга " + book.roman + ", глава " + target.chapter + "</span>" + ICON.arrow;
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-header-read]"), function (el) {
      if (target) {
        el.setAttribute("href", href);
        el.textContent = "Продолжить";
      } else {
        el.setAttribute("href", "kniga-1.html");
        el.textContent = "Читать";
      }
    });
  }

  function updateBookCards() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-book-card]"), function (card) {
      var n = Number(card.getAttribute("data-book-card"));
      var book = getBook(n);
      if (!book) return;
      var data = progress.books[n];
      var read = validRead(book, data && data.read);
      var pct = Math.min(1, read.length / book.count);
      var bar = card.querySelector("[data-book-progress-bar]");
      if (bar) bar.style.transform = "scaleX(" + pct + ")";
      var text = card.querySelector("[data-book-progress-text]");
      if (text) {
        text.textContent = read.length === 0 ? "Не начато" : read.length >= book.count ? "Пройдено полностью" : "Пройдено " + read.length + " из " + book.count;
      }
    });
  }

  /* ---------- Вспомогательные функции ---------- */

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function normalize(value) {
    return String(value == null ? "" : value).toLowerCase().replace(/ё/g, "е").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  }

  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }

  function isEditable(el) {
    if (!el) return false;
    var tag = (el.tagName || "").toLowerCase();
    return tag === "input" || tag === "textarea" || tag === "select" || el.isContentEditable;
  }

  /* ---------- Интерфейсные слои ---------- */

  var ui = { menu: null, search: null, settings: null };
  var activeLayer = null;
  var lastFocus = null;
  var scrollSubscribers = [];
  var scrollTicking = false;
  var searchHits = [];
  var searchActive = -1;

  function openLayer(el, focusSelector) {
    if (!el) return;
    var focusReturn = document.activeElement;
    if (activeLayer && activeLayer !== el) {
      if (activeLayer.contains(focusReturn)) focusReturn = lastFocus || document.querySelector("[data-menu-toggle]");
      closeLayer(activeLayer, true);
    }
    lastFocus = focusReturn && document.contains(focusReturn) ? focusReturn : null;

    clearTimeout(el._hideTimer);
    el.hidden = false;
    el.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    activeLayer = el;

    if (el === ui.menu) {
      var toggle = document.querySelector("[data-menu-toggle]");
      if (toggle) toggle.setAttribute("aria-expanded", "true");
    }

    window.requestAnimationFrame(function () { el.classList.add("is-open"); });

    var target = focusSelector ? el.querySelector(focusSelector) : null;
    window.setTimeout(function () {
      if (activeLayer !== el) return;
      if (!target) {
        target = el.querySelector("a[href], button:not([disabled]), input:not([disabled])");
      }
      if (target && target.getClientRects().length) {
        try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
      }
    }, 80);
  }

  function closeLayer(el, immediate) {
    if (!el) return;
    el.classList.remove("is-open");
    el.setAttribute("aria-hidden", "true");
    clearTimeout(el._hideTimer);
    el._hideTimer = window.setTimeout(function () {
      if (!el.classList.contains("is-open")) el.hidden = true;
    }, immediate ? 0 : 280);

    if (activeLayer === el) {
      activeLayer = null;
      document.body.classList.remove("no-scroll");
      if (el === ui.menu) {
        var toggle = document.querySelector("[data-menu-toggle]");
        if (toggle) toggle.setAttribute("aria-expanded", "false");
      }
      var target = lastFocus;
      lastFocus = null;
      if (target && document.contains(target) && typeof target.focus === "function" && target.getClientRects().length) {
        window.setTimeout(function () {
          try { target.focus({ preventScroll: true }); } catch (e) { /* без фокуса */ }
        }, immediate ? 0 : 40);
      }
    }
  }

  function buildMobileMenu() {
    var el = document.createElement("div");
    el.id = "mobileMenu";
    el.className = "mobile-menu";
    el.hidden = true;
    el.setAttribute("aria-hidden", "true");
    el.innerHTML =
      '<div class="mobile-menu__top">' +
        '<a class="brand" href="index.html" aria-label="Средиземье — на главную">' + ICON.ring +
          '<span class="brand__text"><span class="brand__name">Средиземье</span><span class="brand__tag">путеводитель</span></span>' +
        '</a>' +
        '<button class="icon-btn" type="button" data-close-layer aria-label="Закрыть меню">' + ICON.close + '</button>' +
      '</div>' +
      '<div class="mobile-menu__body">' +
        '<nav class="mobile-menu__nav" aria-label="Основная навигация">' +
          MAIN_NAV.map(function (item) {
            return '<a href="' + item.h + '"><span>' + item.t + '</span>' + ICON.arrow + '</a>';
          }).join("") +
        '</nav>' +
        '<div>' +
          '<p class="mobile-menu__heading">Шесть книг</p>' +
          '<div class="mobile-menu__books">' +
            BOOKS.map(function (b) {
              return '<a href="' + b.slug + '"><b>' + b.roman + '</b><span>' + esc(b.title) + '</span></a>';
            }).join("") +
          '</div>' +
        '</div>' +
        '<div class="mobile-menu__foot">' +
          '<a href="zakladki.html">Закладки и прогресс</a>' +
          '<button type="button" data-open-search>Поиск</button>' +
          '<button type="button" data-open-settings>Настройки чтения</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(el);
    ui.menu = el;
    return el;
  }

  /* ---------- Поиск ---------- */

  var SEARCH_ITEMS = (function () {
    var items = [];
    Object.keys(CHAPTER_DATA).forEach(function (bookKey) {
      var bookN = Number(bookKey);
      var book = getBook(bookN);
      CHAPTER_DATA[bookKey].forEach(function (row, index) {
        items.push({
          kind: "Глава",
          title: row[0],
          href: "kniga-" + bookN + ".html#glava-" + (index + 1),
          meta: "Книга " + (book ? book.roman : bookN) + " · глава " + (index + 1),
          keys: row[1]
        });
      });
    });
    CAST_SEARCH.forEach(function (row) {
      items.push({
        kind: "Герой",
        title: row[0],
        href: "geroi.html#" + row[1],
        meta: row[2],
        keys: row[3]
      });
    });
    STATIC_SEARCH.forEach(function (item) { items.push(item); });
    items.forEach(function (item) {
      item._title = normalize(item.title);
      item._meta = normalize(item.meta);
      item._keys = normalize(item.keys);
    });
    return items;
  })();

  var QUICK_SEARCH = [
    { kind: "Раздел", title: "Начать с первой главы", href: "kniga-1.html#glava-1", meta: "Книга I · Дорога из Шира" },
    { kind: "Раздел", title: "Полное содержание", href: "soderzhanie.html", meta: "62 главы, пролог и приложения" },
    { kind: "Раздел", title: "Герои", href: "geroi.html", meta: "Хранители, союзники и их противники" },
    { kind: "Раздел", title: "Хроника Третьей эпохи", href: "hronika.html", meta: "От Колец Власти до конца Третьей эпохи" }
  ];

  function buildSearchOverlay() {
    var el = document.createElement("div");
    el.id = "searchOverlay";
    el.className = "search-overlay";
    el.hidden = true;
    el.setAttribute("aria-hidden", "true");
    el.innerHTML =
      '<div class="search-scrim" data-close-layer></div>' +
      '<div class="search-panel" role="dialog" aria-modal="true" aria-label="Поиск по путеводителю">' +
        '<div class="search-bar">' + ICON.search +
          '<input type="search" id="searchInput" placeholder="Глава, герой, место…" autocomplete="off" spellcheck="false" aria-label="Поиск по главам и героям">' +
          '<span class="search-kbd" aria-hidden="true">Esc</span>' +
          '<button class="icon-btn search-close" type="button" data-close-layer aria-label="Закрыть поиск">' + ICON.close + '</button>' +
        '</div>' +
        '<div class="search-results" id="searchResults" role="listbox" aria-label="Результаты поиска"></div>' +
        '<div class="search-foot">' +
          '<span>Например: «Совет Элронда», «Фарамир», «Пеленнор»</span>' +
          '<span>Ctrl + K — с любой страницы</span>' +
        '</div>' +
      '</div>';
    document.body.appendChild(el);
    ui.search = el;

    var input = el.querySelector("#searchInput");
    var results = el.querySelector("#searchResults");

    input.addEventListener("input", function () {
      renderSearchResults(input.value, results);
    });

    input.addEventListener("keydown", function (e) {
      if (!searchHits.length) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSearchActive((searchActive + 1 + searchHits.length) % searchHits.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSearchActive((searchActive - 1 + searchHits.length) % searchHits.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        var hit = searchHits[searchActive < 0 ? 0 : searchActive];
        if (hit) hit.click();
      }
    });

    results.addEventListener("click", function (e) {
      var hit = e.target.closest(".search-hit");
      if (hit) closeLayer(el);
    });

    return el;
  }

  function searchHitHTML(item, index) {
    return '<a class="search-hit" href="' + item.href + '" role="option" aria-selected="false" data-hit="' + index + '">' +
      '<span class="search-kind">' + esc(item.kind) + '</span>' +
      '<span class="search-title">' + esc(item.title) + '</span>' +
      '<span class="search-meta">' + esc(item.meta) + '</span>' +
    '</a>';
  }

  function setSearchActive(index) {
    searchActive = index;
    searchHits.forEach(function (hit, i) {
      var on = i === index;
      hit.setAttribute("data-active", on ? "true" : "false");
      hit.setAttribute("aria-selected", on ? "true" : "false");
      if (on && hit.scrollIntoView) {
        try { hit.scrollIntoView({ block: "nearest" }); } catch (e) { /* без прокрутки */ }
      }
    });
  }

  function runSearch(query) {
    var tokens = normalize(query).split(" ").filter(Boolean);
    if (!tokens.length) return [];
    var found = [];
    SEARCH_ITEMS.forEach(function (item) {
      var score = 0;
      var ok = true;
      tokens.forEach(function (token) {
        if (item._title.indexOf(token) >= 0) score += 10;
        else if (item._meta.indexOf(token) >= 0) score += 4;
        else if (item._keys.indexOf(token) >= 0) score += 2;
        else ok = false;
      });
      if (ok) found.push({ item: item, score: score });
    });
    if (!found.length) {
      /* мягкий поиск: достаточно совпадения части слов */
      SEARCH_ITEMS.forEach(function (item) {
        var score = 0;
        tokens.forEach(function (token) {
          if (item._title.indexOf(token) >= 0) score += 6;
          else if (item._meta.indexOf(token) >= 0) score += 2;
          else if (item._keys.indexOf(token) >= 0) score += 1;
        });
        if (score > 0) found.push({ item: item, score: score });
      });
    }
    found.sort(function (a, b) {
      return b.score - a.score || a.item.title.localeCompare(b.item.title, "ru");
    });
    return found.slice(0, 12).map(function (x) { return x.item; });
  }

  function renderSearchResults(value, resultsEl) {
    var results = resultsEl || document.getElementById("searchResults");
    if (!results) return;
    var query = String(value || "").trim();
    var items = query ? runSearch(query) : QUICK_SEARCH;
    var html;

    if (!items.length) {
      html = '<p class="search-empty">Ничего не нашлось. Попробуйте название главы, имя героя или место: например, «Шелоб», «Мория», «Эовин».</p>';
    } else {
      html = '<p class="search-group-title">' + (query ? "Найдено" : "Быстрый переход") + '</p>' +
        items.map(searchHitHTML).join("");
    }
    results.innerHTML = html;
    searchHits = Array.prototype.slice.call(results.querySelectorAll(".search-hit"));
    if (searchHits.length) setSearchActive(0); else searchActive = -1;
  }

  function openSearch() {
    if (!ui.search) return;
    openLayer(ui.search, "#searchInput");
    var input = ui.search.querySelector("#searchInput");
    renderSearchResults(input.value, ui.search.querySelector("#searchResults"));
    window.setTimeout(function () {
      if (activeLayer !== ui.search) return;
      try { input.focus({ preventScroll: true }); input.select(); } catch (e) { input.focus(); }
    }, 90);
  }

  /* ---------- Настройки ---------- */

  function buildSettingsLayer() {
    var el = document.createElement("div");
    el.id = "settingsLayer";
    el.className = "settings-layer";
    el.hidden = true;
    el.setAttribute("aria-hidden", "true");

    var themeButtons = [
      { id: "paper", label: "Пергамент" },
      { id: "sepia", label: "Сепия" },
      { id: "night", label: "Ночь" }
    ].map(function (t) {
      return '<button class="theme-option" type="button" data-theme-choice="' + t.id + '" aria-pressed="false">' +
        '<span class="theme-swatch theme-swatch--' + t.id + '" aria-hidden="true"><i></i></span>' + t.label + '</button>';
    }).join("");

    var widthButtons = [
      { id: "narrow", label: "Узкая" },
      { id: "normal", label: "Средняя" },
      { id: "wide", label: "Широкая" }
    ].map(function (w) {
      return '<button type="button" data-width-choice="' + w.id + '" aria-pressed="false">' + w.label + '</button>';
    }).join("");

    el.innerHTML =
      '<div class="settings-scrim" data-close-layer></div>' +
      '<aside class="settings-panel" role="dialog" aria-modal="true" aria-labelledby="settingsTitle">' +
        '<div class="settings-head">' +
          '<div><p class="eyebrow">Чтение</p><h2 class="settings-title" id="settingsTitle">Как читать</h2></div>' +
          '<button class="icon-btn" type="button" data-close-layer aria-label="Закрыть настройки">' + ICON.close + '</button>' +
        '</div>' +
        '<div class="settings-body">' +
          '<section class="setting">' +
            '<div class="setting__head"><h3>Оформление</h3></div>' +
            '<div class="theme-options" role="group" aria-label="Тема оформления">' + themeButtons + '</div>' +
          '</section>' +
          '<section class="setting">' +
            '<div class="setting__head"><h3>Размер текста</h3><span class="setting__value" data-size-value>Обычный</span></div>' +
            '<div class="size-row">' +
              '<button class="size-btn" type="button" data-size-step="-1" aria-label="Уменьшить текст">A−</button>' +
              '<input class="size-range" id="settingSize" type="range" min="0" max="4" step="1" value="1" aria-label="Размер текста">' +
              '<button class="size-btn" type="button" data-size-step="1" aria-label="Увеличить текст">A+</button>' +
            '</div>' +
            '<div class="size-marks" aria-hidden="true"><span>мельче</span><span>крупнее</span></div>' +
          '</section>' +
          '<section class="setting">' +
            '<div class="setting__head"><h3>Ширина строки</h3></div>' +
            '<div class="segmented" role="group" aria-label="Ширина строки">' + widthButtons + '</div>' +
          '</section>' +
          '<div class="setting-preview" aria-live="off">' +
            '<p>Дорога начинается с тишины: за окном ещё темно, а на столе уже лежит карта.</p>' +
            '<p>Так будет выглядеть текст главы в выбранном оформлении.</p>' +
          '</div>' +
          '<p class="settings-note">Оформление, размер текста и ширина строки сохраняются в вашем браузере и действуют на всех страницах путеводителя.</p>' +
        '</div>' +
      '</aside>';

    document.body.appendChild(el);
    ui.settings = el;

    el.addEventListener("click", function (e) {
      var themeBtn = e.target.closest("[data-theme-choice]");
      if (themeBtn) { setPref("theme", themeBtn.getAttribute("data-theme-choice")); return; }
      var stepBtn = e.target.closest("[data-size-step]");
      if (stepBtn) { setPref("size", clamp(prefs.size + Number(stepBtn.getAttribute("data-size-step")), 0, 4)); return; }
      var widthBtn = e.target.closest("[data-width-choice]");
      if (widthBtn) { setPref("width", widthBtn.getAttribute("data-width-choice")); return; }
    });

    el.addEventListener("input", function (e) {
      if (e.target && e.target.id === "settingSize") setPref("size", clamp(Number(e.target.value) || 0, 0, 4));
    });

    refreshSettingsUI();
  }

  function setPref(key, value) {
    if (key === "theme" && THEMES.indexOf(value) < 0) return;
    if (key === "width" && WIDTHS.indexOf(value) < 0) return;
    if (key === "size") value = clamp(Math.round(Number(value) || 0), 0, 4);
    prefs[key] = value;
    savePrefs();
    applyPrefsToRoot();
    refreshSettingsUI();
  }

  function refreshSettingsUI() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-theme-choice]"), function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-theme-choice") === prefs.theme));
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-width-choice]"), function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-width-choice") === prefs.width));
    });
    var range = document.getElementById("settingSize");
    if (range) range.value = String(prefs.size);
    var label = document.querySelector("[data-size-value]");
    if (label) label.textContent = SIZE_LABELS[prefs.size];
  }

  function openSettings() {
    if (!ui.settings) return;
    refreshSettingsUI();
    openLayer(ui.settings, '.theme-option[aria-pressed="true"]');
  }

  /* ---------- Уведомления ---------- */

  var toastEl = null;
  var toastTimer = 0;

  function toast(message) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toastEl.classList.remove("is-visible"); }, 2700);
  }

  /* ---------- Глобальные события ---------- */

  function bindGlobalEvents() {
    document.addEventListener("click", function (e) {
      var target = e.target;

      if (target.closest("[data-open-search]")) {
        e.preventDefault();
        openSearch();
        return;
      }
      if (target.closest("[data-open-settings]")) {
        e.preventDefault();
        openSettings();
        return;
      }

      var menuToggle = target.closest("[data-menu-toggle]");
      if (menuToggle) {
        e.preventDefault();
        if (ui.menu && activeLayer === ui.menu) closeLayer(ui.menu);
        else openLayer(ui.menu, "[data-close-layer]");
        return;
      }

      var closer = target.closest("[data-close-layer]");
      if (closer) {
        e.preventDefault();
        var layer = closer.closest(".mobile-menu, .search-overlay, .settings-layer");
        if (layer) closeLayer(layer);
        return;
      }

      Array.prototype.forEach.call(document.querySelectorAll(".nav-drop[open]"), function (details) {
        if (!details.contains(target)) details.removeAttribute("open");
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Tab" && activeLayer) {
        var focusables = Array.prototype.slice.call(activeLayer.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(function (el) {
          return el.getClientRects().length > 0;
        });
        if (focusables.length) {
          var first = focusables[0];
          var last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
        return;
      }

      if (e.key === "Escape") {
        if (activeLayer) { e.preventDefault(); closeLayer(activeLayer); return; }
        Array.prototype.forEach.call(document.querySelectorAll(".nav-drop[open]"), function (details) { details.removeAttribute("open"); });
        return;
      }

      if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K" || e.key === "л" || e.key === "Л")) {
        e.preventDefault();
        openSearch();
        return;
      }

      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !activeLayer && !isEditable(document.activeElement)) {
        e.preventDefault();
        openSearch();
      }
    });
  }

  function markActiveNav() {
    var file = (window.location.pathname.split("/").pop() || "index.html");
    Array.prototype.forEach.call(document.querySelectorAll(".main-nav a, .drop-link"), function (a) {
      var href = a.getAttribute("href") || "";
      if (href.split("#")[0].split("?")[0] === file) a.setAttribute("aria-current", "page");
    });
    if (/^kniga-\d+\.html$/.test(file)) {
      var summary = document.querySelector(".nav-drop > summary");
      if (summary) summary.classList.add("is-active");
    }
  }

  /* ---------- Появление блоков ---------- */

  function initReveal() {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var els = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
    els.forEach(function (el) {
      el.classList.add("reveal");
      var parent = el.parentElement;
      if (parent) {
        var siblings = Array.prototype.filter.call(parent.children, function (child) {
          return child.hasAttribute && child.hasAttribute("data-reveal");
        });
        var index = Math.max(0, siblings.indexOf(el));
        el.style.setProperty("--reveal-delay", Math.min(index, 5) * 65 + "ms");
      }
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -4% 0px", threshold: 0.06 });

    els.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- Прокрутка ---------- */

  function initScrollAndHeader() {
    var header = document.querySelector("[data-header]");
    var bar = document.querySelector("[data-scroll-bar]");

    function update() {
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (header) header.classList.toggle("is-scrolled", y > 10);
      if (bar) {
        var doc = document.documentElement;
        var max = doc.scrollHeight - window.innerHeight;
        var p = max > 0 ? clamp(y / max, 0, 1) : 0;
        bar.style.transform = "scaleX(" + p + ")";
      }
      scrollSubscribers.forEach(function (fn) {
        try { fn(y); } catch (e) { /* один сбой не должен ломать остальное */ }
      });
    }

    function requestUpdate() {
      if (scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(function () {
        scrollTicking = false;
        update();
      });
    }

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    update();
  }

  /* ---------- Страница книги ---------- */

  function initBookPage() {
    var bookN = Number(document.body.getAttribute("data-book"));
    var book = getBook(bookN);
    if (!book) return;

    var chapterEls = Array.prototype.slice.call(document.querySelectorAll(".chapter[data-chapter]"));
    if (!chapterEls.length) return;
    var total = chapterEls.length;

    var toc = document.querySelector(".toc");
    var tocToggle = toc ? toc.querySelector("[data-toc-toggle]") : null;
    var tocLinks = {};
    Array.prototype.forEach.call(document.querySelectorAll("[data-toc-link]"), function (a) {
      tocLinks[Number(a.getAttribute("data-toc-link"))] = a;
    });

    var saved = progress.books[bookN] && typeof progress.books[bookN] === "object" ? progress.books[bookN] : {};
    var read = {};
    validRead(book, saved.read).forEach(function (n) { read[n] = true; });
    var current = Number(saved.current) || 1;

    var hashMatch = /^#glava-(\d+)$/.exec(window.location.hash || "");
    if (hashMatch) {
      var fromHash = Number(hashMatch[1]);
      if (fromHash >= 1 && fromHash <= total) current = fromHash;
    }

    var scrollStarted = false;
    var prevCompleted = {};
    var suppressUntil = 0;
    var snapshot = "";

    function stateObject() {
      var arr = Object.keys(read).map(Number).filter(function (n) { return n >= 1 && n <= total; }).sort(function (a, b) { return a - b; });
      return { read: arr, current: current };
    }

    function stateString() {
      var s = stateObject();
      return s.read.join(",") + "|" + s.current;
    }

    function persistState() {
      var s = stateString();
      if (s === snapshot) return false;
      var obj = stateObject();
      progress.books[bookN] = obj;
      snapshot = s;
      saveProgress();
      return true;
    }

    function paint() {
      var state = stateObject();

      Object.keys(tocLinks).forEach(function (key) {
        var n = Number(key);
        var link = tocLinks[key];
        var item = link.closest("[data-toc-item]");
        var isRead = state.read.indexOf(n) >= 0;
        var isCurrent = n === current;
        if (item) {
          item.classList.toggle("is-read", isRead);
          item.classList.toggle("is-current", isCurrent);
        }
        if (isCurrent) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });

      var pct = Math.round(state.read.length / total * 100);
      Array.prototype.forEach.call(document.querySelectorAll("[data-book-ring]"), function (ring) {
        ring.style.setProperty("--p", String(pct));
        ring.setAttribute("aria-label", "Пройдено " + pct + " процентов глав");
      });
      Array.prototype.forEach.call(document.querySelectorAll("[data-book-pct]"), function (el) { el.textContent = pct + "%"; });
      Array.prototype.forEach.call(document.querySelectorAll("[data-book-count]"), function (el) { el.textContent = String(state.read.length); });

      Array.prototype.forEach.call(document.querySelectorAll(".mark-btn[data-chapter]"), function (btn) {
        paintMarkButton(btn);
      });
    }

    function paintMarkButton(btn) {
      var n = Number(btn.getAttribute("data-chapter"));
      var title = getChapterTitle(bookN, n);
      var on = marks.some(function (m) { return m.b === bookN && m.c === n; });
      btn.setAttribute("aria-pressed", String(on));
      btn.setAttribute("aria-label", (on ? "Убрать из закладок главу " : "Добавить в закладки главу ") + "«" + title + "»");
      var label = btn.querySelector(".mark-btn__label");
      if (label) label.textContent = on ? "В закладках" : "В закладки";
    }

    Array.prototype.forEach.call(document.querySelectorAll(".mark-btn[data-chapter]"), function (btn) {
      btn.addEventListener("click", function () {
        var n = Number(btn.getAttribute("data-chapter"));
        var title = getChapterTitle(bookN, n);
        var index = -1;
        marks.forEach(function (m, i) { if (m.b === bookN && m.c === n) index = i; });
        if (index >= 0) {
          marks.splice(index, 1);
          toast("Глава «" + title + "» убрана из закладок");
        } else {
          marks.push({ b: bookN, c: n, ts: Date.now() });
          toast("Глава «" + title + "» добавлена в закладки");
        }
        saveMarks();
        paintMarkButton(btn);
      });
    });

    if (toc && tocToggle) {
      tocToggle.addEventListener("click", function () {
        var open = toc.classList.toggle("is-open");
        tocToggle.setAttribute("aria-expanded", String(open));
      });
      Array.prototype.forEach.call(toc.querySelectorAll('a[href^="#glava-"]'), function (a) {
        a.addEventListener("click", function () {
          suppressUntil = Date.now() + 900;
          if (window.innerWidth <= 980 && toc.classList.contains("is-open")) {
            toc.classList.remove("is-open");
            tocToggle.setAttribute("aria-expanded", "false");
          }
        });
      });
    }

    function onBookScroll() {
      var vh = window.innerHeight || document.documentElement.clientHeight;
      var probe = vh * 0.38;
      var completed = {};
      var foundCurrent = null;

      chapterEls.forEach(function (el) {
        var n = Number(el.getAttribute("data-chapter"));
        var r = el.getBoundingClientRect();
        if (r.bottom <= vh * 0.58) completed[n] = true;
        if (r.top <= probe && r.bottom >= probe && foundCurrent === null) foundCurrent = n;
      });

      if (!scrollStarted) {
        scrollStarted = true;
        prevCompleted = completed;
      } else {
        if (Date.now() >= suppressUntil) {
          Object.keys(completed).forEach(function (key) {
            if (!prevCompleted[key]) read[key] = true;
          });
        }
        prevCompleted = completed;
      }

      if (foundCurrent !== null && foundCurrent !== current) {
        current = foundCurrent;
        progress.last = { book: bookN, chapter: current, title: getChapterTitle(bookN, current), ts: Date.now() };
        saveProgress();
      }

      if (persistState()) {
        paint();
        updateContinueLinks();
      }
    }

    scrollSubscribers.push(onBookScroll);

    /* Точка возврата: последняя открытая глава */
    progress.last = { book: bookN, chapter: current, title: getChapterTitle(bookN, current), ts: Date.now() };
    saveProgress();

    snapshot = stateString();
    paint();
    updateContinueLinks();
  }

  /* ---------- Страница «Герои» ---------- */

  function initCastPage() {
    var filters = document.getElementById("castFilters");
    if (!filters) return;

    var cards = Array.prototype.slice.call(document.querySelectorAll(".cast-card"));
    var search = document.getElementById("castSearch");
    var countEl = document.querySelector("[data-cast-count]");
    var empty = document.getElementById("castEmpty");
    var group = "all";

    function applyFilters() {
      var q = normalize(search ? search.value : "");
      var tokens = q.split(" ").filter(Boolean);
      var shown = 0;

      cards.forEach(function (card) {
        var cardGroup = card.getAttribute("data-group") || "";
        var haystack = normalize(card.getAttribute("data-search") || card.textContent || "");
        var okGroup = group === "all" || group === cardGroup;
        var okQuery = !tokens.length || tokens.every(function (t) { return haystack.indexOf(t) >= 0; });
        var ok = okGroup && okQuery;
        card.classList.toggle("is-hidden", !ok);
        if (ok) shown++;
      });

      if (countEl) {
        countEl.textContent = "Показано " + shown + " " + plural(shown, ["герой", "героя", "героев"]);
      }
      if (empty) empty.hidden = shown !== 0;
    }

    filters.addEventListener("click", function (e) {
      var chip = e.target.closest("[data-filter]");
      if (!chip) return;
      group = chip.getAttribute("data-filter") || "all";
      Array.prototype.forEach.call(filters.querySelectorAll("[data-filter]"), function (c) {
        var on = c === chip;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-pressed", String(on));
      });
      applyFilters();
    });

    if (search) search.addEventListener("input", applyFilters);
    applyFilters();
  }

  /* ---------- Страница «Закладки и прогресс» ---------- */

  function emptyStateHTML() {
    return '<div class="empty-state">' +
      '<svg class="empty-state__ornament" viewBox="0 0 48 48" aria-hidden="true" fill="none">' +
        '<circle cx="24" cy="24" r="19" stroke="currentColor" stroke-width="1.4"/>' +
        '<circle cx="24" cy="24" r="8" stroke="currentColor" stroke-width="1"/>' +
        '<circle cx="24" cy="24" r="1.6" fill="currentColor"/>' +
      '</svg>';
  }

  function renderContinueSlot() {
    var slot = document.getElementById("continueSlot");
    if (!slot) return;
    var target = getContinueTarget();

    if (!target) {
      slot.innerHTML = emptyStateHTML() +
        '<h3>Пока пусто</h3>' +
        '<p>Начните с первой главы — и здесь появится место, на котором вы остановились.</p>' +
        '<a class="quiet-link" href="kniga-1.html#glava-1">К первой главе' + ICON.arrow + '</a></div>';
      return;
    }

    var book = getBook(target.book);
    var title = getChapterTitle(target.book, target.chapter);
    var data = progress.books[target.book];
    var read = validRead(book, data && data.read);
    var label = target.fromLast ? "Последняя открытая глава" : "Следующая глава на вашем пути";

    slot.innerHTML =
      '<p class="continue-card__label">' + label + '</p>' +
      '<h3 class="continue-card__title">' + esc(title) + '</h3>' +
      '<p class="continue-card__text">Книга ' + book.roman + ' «' + esc(book.title) + '», глава ' + target.chapter + '. Пройдено ' + read.length + ' из ' + book.count + ' глав этой книги.</p>' +
      '<div class="continue-card__actions">' +
        '<a class="btn btn--primary btn--small" href="kniga-' + book.n + '.html#glava-' + target.chapter + '">Вернуться к главе' + ICON.arrow + '</a>' +
        '<a class="quiet-link" href="soderzhanie.html">К содержанию</a>' +
      '</div>';
  }

  function renderBookmarks() {
    var list = document.getElementById("bookmarksList");
    if (!list) return;
    var countEl = document.querySelector("[data-bookmarks-count]");
    var sorted = marks.slice().sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });

    if (countEl) {
      countEl.textContent = sorted.length ? sorted.length + " " + plural(sorted.length, ["закладка", "закладки", "закладок"]) : "пока пусто";
    }

    if (!sorted.length) {
      list.innerHTML = emptyStateHTML() +
        '<h3>Закладок ещё нет</h3>' +
        '<p>Отмечайте главы, к которым хотите вернуться. Кнопка с закладкой есть у заголовка каждой главы.</p>' +
        '<a class="quiet-link" href="kniga-1.html#glava-1">Открыть первую главу' + ICON.arrow + '</a></div>';
      return;
    }

    list.innerHTML = sorted.map(function (m) {
      var book = getBook(m.b);
      var title = getChapterTitle(m.b, m.c);
      return '<div class="saved-item">' +
        '<div class="saved-item__main">' +
          '<span class="saved-item__meta">Книга ' + (book ? book.roman : m.b) + ' · глава ' + m.c + '</span>' +
          '<a class="saved-item__title" href="kniga-' + m.b + '.html#glava-' + m.c + '">' + esc(title) + '</a>' +
        '</div>' +
        '<button class="saved-item__remove" type="button" data-remove-mark="' + m.b + ':' + m.c + '" aria-label="Убрать из закладок главу «' + esc(title) + '»">' + ICON.close + '</button>' +
      '</div>';
    }).join("");

    Array.prototype.forEach.call(list.querySelectorAll("[data-remove-mark]"), function (btn) {
      btn.addEventListener("click", function () {
        var parts = btn.getAttribute("data-remove-mark").split(":");
        var b = Number(parts[0]), c = Number(parts[1]);
        marks = marks.filter(function (m) { return !(m.b === b && m.c === c); });
        saveMarks();
        renderBookmarks();
        renderContinueSlot();
        toast("Глава «" + getChapterTitle(b, c) + "» убрана из закладок");
      });
    });
  }

  function renderProgressList() {
    var list = document.getElementById("progressList");
    if (!list) return;
    var totalRead = 0;

    list.innerHTML = BOOKS.map(function (book) {
      var data = progress.books[book.n];
      var read = validRead(book, data && data.read);
      totalRead += read.length;
      var pct = Math.round(read.length / book.count * 100);
      var next = 1;
      while (read.indexOf(next) >= 0) next++;
      var href = next <= book.count ? "kniga-" + book.n + ".html#glava-" + next : "kniga-" + book.n + ".html";
      var linkText = read.length >= book.count ? "Перечитать" : read.length === 0 ? "Начать книгу" : "Продолжить";

      return '<div class="progress-book">' +
        '<span class="progress-book__name"><i>' + book.roman + '</i> ' + esc(book.title) + '</span>' +
        '<span class="progress-book__count">' + read.length + ' из ' + book.count + '</span>' +
        '<span class="bar" aria-hidden="true"><i style="transform:scaleX(' + (read.length / book.count) + ')"></i></span>' +
        '<a class="progress-book__link" href="' + href + '">' + linkText + '</a>' +
      '</div>';
    }).join("");

    var overall = document.querySelector("[data-overall-progress]");
    if (overall) overall.textContent = totalRead + " из " + TOTAL_CHAPTERS;
  }

  function renderSavedPage() {
    renderContinueSlot();
    renderBookmarks();
    renderProgressList();
  }

  function initSavedPage() {
    if (document.body.getAttribute("data-page") !== "saved") return;
    renderSavedPage();

    var reset = document.getElementById("resetProgress");
    if (reset) {
      reset.addEventListener("click", function () {
        var ok = window.confirm("Очистить закладки и прогресс чтения? Настройки оформления останутся.");
        if (!ok) return;
        progress = { last: null, books: {} };
        marks = [];
        saveProgress();
        saveMarks();
        renderSavedPage();
        updateContinueLinks();
        updateBookCards();
        toast("Прогресс и закладки очищены");
      });
    }
  }

  /* ---------- Запуск ---------- */

  function init() {
    buildMobileMenu();
    buildSearchOverlay();
    buildSettingsLayer();
    bindGlobalEvents();
    markActiveNav();
    initReveal();
    updateBookCards();
    initBookPage();
    initCastPage();
    initSavedPage();
    initScrollAndHeader();
    updateContinueLinks();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
