/* Метаданные издания: используется и при сборке страниц, и в браузере. */

export const SITE = {
  title: "Озимандия",
  author: "Перси Биши Шелли",
  authorLatin: "Percy Bysshe Shelley",
  latin: "Ozymandias",
  year: "1818",
  total: 9,
  storageKey: "ozymandias:reading:v1",
  description:
    "«Озимандия» Перси Биши Шелли: оригинал сонета 1818 года с подстрочником, переводы Константина Бальмонта и Валерия Брюсова, сонет-соперник Горация Смита, история замысла, разбор, наследие и словарь. Многостраничное издание для внимательного чтения.",
  shortDescription:
    "Сонет о том, что остаётся от империй: оригинал, два классических русских перевода, сонет-соперник и путеводитель по тексту.",
};

export const GROUPS = [
  { id: "texts", title: "Тексты", note: "Оригинал и переводы" },
  { id: "context", title: "Контекст", note: "История, разбор, наследие" },
  { id: "ref", title: "Справочное", note: "Словарь" },
];

const CHAPTERS_RAW = [
  {
    id: "original",
    roman: "I",
    n: 1,
    group: "texts",
    title: "Оригинал",
    nav: "Оригинал",
    work: "Ozymandias",
    deck: "Четырнадцать строк по-английски — с подстрочником, примечаниями к строкам и историей первых публикаций.",
    meta: ["Английский", "14 строк", "1818"],
    toc: "Канонический текст сонета с построчным подстрочником, примечаниями к строкам и рассказом о первых публикациях.",
  },
  {
    id: "balmont",
    roman: "II",
    n: 2,
    group: "texts",
    title: "Бальмонт",
    nav: "Бальмонт",
    work: "Озимандия",
    deck: "Константин Бальмонт, 1893: перевод, который на два десятилетия стал главным русским «Озимандией», — три катрена и двустишие, шестистопный ямб.",
    meta: ["Перевод", "1893", "14 строк"],
    toc: "Перевод, открывший сонет России: точный текст, особенности поэтики и сравнение с оригиналом.",
  },
  {
    id: "bryusov",
    roman: "III",
    n: 3,
    group: "texts",
    title: "Брюсов",
    nav: "Брюсов",
    work: "Озимандия",
    deck: "Валерий Брюсов, 1916: перевод, который чаще всего перепечатывают, — и его вторая, малоизвестная редакция.",
    meta: ["Перевод", "1916", "14 строк"],
    toc: "Классический перевод XX века, его источники, особенности и вторая редакция 1918 года.",
  },
  {
    id: "smith",
    roman: "IV",
    n: 4,
    group: "texts",
    title: "Смит",
    nav: "Смит",
    work: "Ozymandias",
    deck: "Сонет-соперник. Гораций Смит написал своего «Озимандию» в те же дни, а опубликовал 1 февраля 1818 года.",
    meta: ["Английский", "1818", "14 строк"],
    toc: "Сонет-соперник: английский текст, подстрочник и сравнение с версией Шелли.",
  },
  {
    id: "istoria",
    roman: "V",
    n: 5,
    group: "context",
    title: "История создания",
    nav: "История создания",
    deck: "Рождество 1817–1818 годов в Марлоу, дружеский спор о сонетах и «Озимандия» Диодора Сицилийского.",
    meta: ["Контекст", "1817–1818"],
    toc: "Марлоу, Гораций Смит, «The Examiner», Диодор Сицилийский и «Молодой Мемнон»: как возник замысел.",
  },
  {
    id: "mif",
    roman: "VI",
    n: 6,
    group: "context",
    title: "Озимандия и Рамсес II",
    nav: "Озимандия и Рамсес II",
    shortTitle: "Рамсес II",
    deck: "Что стоит за именем «Озимандия» и как вымышленный колосс Шелли соотносится с реальной статуей Рамсеса II.",
    meta: ["Контекст", "Древний Египет"],
    toc: "Имя, Рамессеум, «Молодой Мемнон» и то, что в сонете не сходится с археологией.",
  },
  {
    id: "razbor",
    roman: "VII",
    n: 7,
    group: "context",
    title: "Разбор",
    nav: "Разбор",
    deck: "Композиция, рифмовка, четыре голоса и главная ирония сонета — внимательное чтение по строкам.",
    meta: ["Анализ", "14 строк"],
    toc: "Как устроен сонет: рамка пересказа, голоса, рифмы, синтаксис и ирония надписи.",
  },
  {
    id: "nasledie",
    roman: "VIII",
    n: 8,
    group: "context",
    title: "Наследие",
    nav: "Наследие",
    deck: "Как «Озимандия» из журнальной публикации превратилась в общее место мировой культуры.",
    meta: ["Контекст", "XX–XXI века"],
    toc: "Антологии, школа, «Во все тяжкие» и «Чужой: Завет»: короткая история посмертной славы сонета.",
  },
  {
    id: "slovary",
    roman: "IX",
    n: 9,
    group: "ref",
    title: "Словарь имён и слов",
    nav: "Словарь",
    work: "Glossary",
    deck: "Имена, названия и слова, без которых сонет читается наполовину.",
    meta: ["Справочник", "37 статей"],
    toc: "Озимандия, Рамсес II, Рамессеум, «Молодой Мемнон» и слова оригинала.",
  },
];

export const CHAPTERS = CHAPTERS_RAW.map((chapter) => ({
  ...chapter,
  kind: "chapter",
  file: chapter.id + ".html",
}));

const EXTRAS_RAW = [
  {
    id: "about",
    label: "Вступление",
    kind: "preface",
    title: "О сонете",
    nav: "О сонете",
    deck: "Четырнадцать строк, написанных в конце 1817 года, — самый короткий и самый знаменитый сонет Шелли. Эта страница — краткое введение к изданию.",
    meta: ["Вступление"],
    toc: "",
  },
  {
    id: "sources",
    label: "Приложение",
    kind: "appendix",
    title: "Источники и примечания",
    nav: "Источники",
    deck: "На чём основано издание, какие тексты взяты за основу и где данные источников расходятся.",
    meta: ["Приложение"],
    toc: "",
  },
];

export const EXTRAS = EXTRAS_RAW.map((extra) => ({
  ...extra,
  file: extra.id + ".html",
}));

export const PAGE_MAP = Object.fromEntries(
  [...EXTRAS, ...CHAPTERS].map((page) => [page.id, page]),
);

export const ALL_PAGES = [...EXTRAS, ...CHAPTERS].sort((a, b) => {
  const order = ["preface", "chapter", "appendix"];
  return order.indexOf(a.kind) - order.indexOf(b.kind) || (a.n || 0) - (b.n || 0);
});

/* Порядок листания: вступление, девять разделов, приложение. */
export const ORDER = [
  "about",
  ...CHAPTERS.map((chapter) => chapter.id),
  "sources",
];

export const GROUP_OF = Object.fromEntries(
  CHAPTERS.map((chapter) => [chapter.id, chapter.group]),
);

export const HOME = {
  id: "home",
  file: "index.html",
  kind: "home",
};

export function pageTitle(page) {
  if (page.kind === "home") return SITE.title + " — сонет " + SITE.author;
  return page.title + " — " + SITE.title + " — " + SITE.author;
}

export function pageDescription(page) {
  if (page.kind === "home") return SITE.description;
  return page.deck || SITE.description;
}
