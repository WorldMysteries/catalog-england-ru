import type { BookPageMeta, TocGroup } from './types';

export const TOTAL_READING_CHAPTERS = 17;

export const TOC_GROUPS: TocGroup[] = [
  {
    id: 'intro',
    title: 'Посвящение и Пролог',
    subtitle: 'Вступление к комедии',
    slugs: ['prolog']
  },
  {
    id: 'act-1',
    title: 'Действие I · Салон клеветы и старый муж',
    subtitle: 'Две сцены',
    slugs: ['dejstvie-1-1', 'dejstvie-1-2']
  },
  {
    id: 'act-2',
    title: 'Действие II · Супруги Тизл и урок злословия',
    subtitle: 'Три сцены',
    slugs: ['dejstvie-2-1', 'dejstvie-2-2', 'dejstvie-2-3']
  },
  {
    id: 'act-3',
    title: 'Действие III · Возвращение дяди и мир повес',
    subtitle: 'Три сцены',
    slugs: ['dejstvie-3-1', 'dejstvie-3-2', 'dejstvie-3-3']
  },
  {
    id: 'act-4',
    title: 'Действие IV · Аукцион предков и сцена у ширмы',
    subtitle: 'Три сцены',
    slugs: ['dejstvie-4-1', 'dejstvie-4-2', 'dejstvie-4-3']
  },
  {
    id: 'act-5',
    title: 'Действие V · Маски сброшены',
    subtitle: 'Три сцены и эпилог',
    slugs: ['dejstvie-5-1', 'dejstvie-5-2', 'dejstvie-5-3', 'epilog']
  },
  {
    id: 'reference',
    title: 'Справочник издания',
    subtitle: 'Герои и история пьесы',
    slugs: ['personazhi', 'o-piese']
  }
];

export const PAGE_META_LIST: BookPageMeta[] = [
  {
    slug: 'prolog',
    file: 'prolog.html',
    order: 1,
    totalChapters: TOTAL_READING_CHAPTERS,
    tag: 'пролог',
    eyebrow: 'Посвящение и Пролог',
    title: 'Портрет миссис Крю и Пролог Дэвида Гаррика',
    shortTitle: 'Пролог',
    summary: 'Стихотворное посвящение Шеридана красавице Амариллис и остроумный пролог великого трагика о школе, где злословию учат без педагогов.',
    setting: 'Авансцена Королевского театра в Друри-Лейн, 8 мая 1777 года',
    characters: [
      { id: 'sir-peter', name: 'Сэр Питер Тизл (в прологе)' }
    ],
    readingTime: '4 мин',
    isReadingPage: true
  },
  {
    slug: 'dejstvie-1-1',
    file: 'dejstvie-1-1.html',
    order: 2,
    totalChapters: TOTAL_READING_CHAPTERS,
    tag: 'действие I',
    eyebrow: 'Действие первое · Сцена 1',
    title: 'Уборная леди Снируэлл: фабрика слухов',
    shortTitle: 'I.1 · Уборная леди Снируэлл',
    summary: 'Светская вдова и её агент Снейк запускают газетные утки; появляются Джозеф Сэрфес, Мария, миссис Кэндер и остроумец сэр Бенджамен Бэкбайт.',
    setting: 'Уборная в лондонском доме леди Снируэлл',
    characters: [
      { id: 'sneerwell', name: 'Леди Снируэлл' },
      { id: 'snake', name: 'Снейк' },
      { id: 'joseph', name: 'Джозеф Сэрфес' },
      { id: 'maria', name: 'Мария' },
      { id: 'candour', name: 'Миссис Кэндер' },
      { id: 'crabtree', name: 'Крэбтри' },
      { id: 'backbite', name: 'Сэр Бенджамен Бэкбайт' }
    ],
    readingTime: '6 мин',
    isReadingPage: true
  },
  {
    slug: 'dejstvie-1-2',
    file: 'dejstvie-1-2.html',
    order: 3,
    totalChapters: TOTAL_READING_CHAPTERS,
    tag: 'действие I',
    eyebrow: 'Действие первое · Сцена 2',
    title: 'Дом сэра Питера Тизла: горести старого холостяка',
    shortTitle: 'I.2 · Горести сэра Питера',
    summary: 'Семь месяцев брака с молодой провинциалкой довели сэра Питера до отчаяния; старый управляющий Раули приносит весть о приезде сэра Оливера из Индии.',
    setting: 'Кабинет в доме сэра Питера Тизла',
    characters: [
      { id: 'sir-peter', name: 'Сэр Питер Тизл' },
      { id: 'rowley', name: 'Раули' }
    ],
    readingTime: '4 мин',
    isReadingPage: true
  },
  {
    slug: 'dejstvie-2-1',
    file: 'dejstvie-2-1.html',
    order: 4,
    totalChapters: TOTAL_READING_CHAPTERS,
    tag: 'действие II',
    eyebrow: 'Действие второе · Сцена 1',
    title: 'Супруги Тизл: спор о деревне и модных булавках',
    shortTitle: 'II.1 · Ссора супругов Тизл',
    summary: 'Первая словесная дуэль сэра Питера и молодой леди Тизл о каретах, фаро, летних цветах и городских сплетнях — где жена побеждает в каждом доводе.',
    setting: 'Комната в доме сэра Питера Тизла',
    characters: [
      { id: 'sir-peter', name: 'Сэр Питер Тизл' },
      { id: 'lady-teazle', name: 'Леди Тизл' }
    ],
    readingTime: '5 мин',
    isReadingPage: true
  },
  {
    slug: 'dejstvie-2-2',
    file: 'dejstvie-2-2.html',
    order: 5,
    totalChapters: TOTAL_READING_CHAPTERS,
    tag: 'действие II',
    eyebrow: 'Действие второе · Сцена 2',
    title: 'Гостиная леди Снируэлл: урок светского злословия',
    shortTitle: 'II.2 · Урок злословия',
    summary: 'Салон в полном сборе шлифует искусство клеветы под видом жалости; леди Тизл блистает язвительностью, а сэр Питер бежит спасать свою честь.',
    setting: 'Парадная гостиная леди Снируэлл',
    characters: [
      { id: 'sneerwell', name: 'Леди Снируэлл' },
      { id: 'lady-teazle', name: 'Леди Тизл' },
      { id: 'candour', name: 'Миссис Кэндер' },
      { id: 'crabtree', name: 'Крэбтри' },
      { id: 'backbite', name: 'Сэр Бенджамен' },
      { id: 'joseph', name: 'Джозеф Сэрфес' },
      { id: 'sir-peter', name: 'Сэр Питер Тизл' },
      { id: 'maria', name: 'Мария' }
    ],
    readingTime: '6 мин',
    isReadingPage: true
  },
  {
    slug: 'dejstvie-2-3',
    file: 'dejstvie-2-3.html',
    order: 6,
    totalChapters: TOTAL_READING_CHAPTERS,
    tag: 'действие II',
    eyebrow: 'Действие второе · Сцена 3',
    title: 'Возвращение сэра Оливера: суд без предвзятости',
    shortTitle: 'II.3 · Возвращение сэра Оливера',
    summary: 'После шестнадцати лет в Ост-Индии сэр Оливер Сэрфес встречается со старым другом Питером, не верит ни в ангельскую святость Джозефа, ни в гибель Чарльза.',
    setting: 'Гостиная сэра Питера Тизла',
    characters: [
      { id: 'sir-oliver', name: 'Сэр Оливер Сэрфес' },
      { id: 'sir-peter', name: 'Сэр Питер Тизл' },
      { id: 'rowley', name: 'Раули' }
    ],
    readingTime: '4 мин',
    isReadingPage: true
  },
  {
    slug: 'dejstvie-3-1',
    file: 'dejstvie-3-1.html',
    order: 7,
    totalChapters: TOTAL_READING_CHAPTERS,
    tag: 'действие III',
    eyebrow: 'Действие третье · Сцена 1',
    title: 'Замысел с масками и перемирие на минуту',
    shortTitle: 'III.1 · Замысел с масками',
    summary: 'Сэр Оливер при содействии маклера Мозеса готовится явиться к Чарльзу под видом ростовщика Премиума, а к Джозефу — в образе нищего родственника Стэнли.',
    setting: 'Дом сэра Питера Тизла',
    characters: [
      { id: 'sir-oliver', name: 'Сэр Оливер Сэрфес' },
      { id: 'sir-peter', name: 'Сэр Питер Тизл' },
      { id: 'rowley', name: 'Раули' },
      { id: 'moses', name: 'Мозес' },
      { id: 'lady-teazle', name: 'Леди Тизл' },
      { id: 'maria', name: 'Мария' }
    ],
    readingTime: '6 мин',
    isReadingPage: true
  },
  {
    slug: 'dejstvie-3-2',
    file: 'dejstvie-3-2.html',
    order: 8,
    totalChapters: TOTAL_READING_CHAPTERS,
    tag: 'действие III',
    eyebrow: 'Действие третье · Сцена 2',
    title: 'Прихожая Чарльза: слуга Трип в кружевах',
    shortTitle: 'III.2 · Слуга Трип и ростовщик',
    summary: 'Изящный лакей Трип закладывает собственные кружева, пока его хозяин веселится; сэр Оливер входит в дом младшего племянника под именем мистера Премиума.',
    setting: 'Прихожая в доме Чарльза Сэрфеса',
    characters: [
      { id: 'trip', name: 'Трип' },
      { id: 'moses', name: 'Мозес' },
      { id: 'sir-oliver', name: 'Сэр Оливер (мистер Премиум)' }
    ],
    readingTime: '4 мин',
    isReadingPage: true
  },
  {
    slug: 'dejstvie-3-3',
    file: 'dejstvie-3-3.html',
    order: 9,
    totalChapters: TOTAL_READING_CHAPTERS,
    tag: 'действие III',
    eyebrow: 'Действие третье · Сцена 3',
    title: 'Застолье повес и сделка с предками',
    shortTitle: 'III.3 · Застолье у Чарльза',
    summary: 'За здравицей сэра Гарри Бэмпера и звоном бокалов Чарльз отмахивается от кредиторов («справедливость — хромая старуха») и предлагает ростовщику купить портреты предков.',
    setting: 'Пиршественная комната в доме Чарльза Сэрфеса',
    characters: [
      { id: 'charles', name: 'Чарльз Сэрфес' },
      { id: 'careless', name: 'Кэйрлесс' },
      { id: 'bumper', name: 'Сэр Гарри Бэмпер' },
      { id: 'sir-oliver', name: 'Сэр Оливер (мистер Премиум)' },
      { id: 'moses', name: 'Мозес' }
    ],
    readingTime: '6 мин',
    isReadingPage: true
  },
  {
    slug: 'dejstvie-4-1',
    file: 'dejstvie-4-1.html',
    order: 10,
    totalChapters: TOTAL_READING_CHAPTERS,
    tag: 'действие IV',
    eyebrow: 'Действие четвёртое · Сцена 1',
    title: 'Картинная галерея: аукцион фамильных портретов',
    shortTitle: 'IV.1 · Аукцион предков',
    summary: 'Кэйрлесс со свёрнутой родословной вместо молотка распродаёт судью, тётушку Дебору и генералов, но Чарльз наотрез отказывается продать портрет дяди Оливера.',
    setting: 'Картинная галерея в доме Чарльза Сэрфеса',
    characters: [
      { id: 'charles', name: 'Чарльз Сэрфес' },
      { id: 'careless', name: 'Кэйрлесс' },
      { id: 'sir-oliver', name: 'Сэр Оливер (мистер Премиум)' },
      { id: 'moses', name: 'Мозес' }
    ],
    readingTime: '6 мин',
    isReadingPage: true
  },
  {
    slug: 'dejstvie-4-2',
    file: 'dejstvie-4-2.html',
    order: 11,
    totalChapters: TOTAL_READING_CHAPTERS,
    tag: 'действие IV',
    eyebrow: 'Действие четвёртое · Сцена 2',
    title: 'Прихожая Чарльза: сто фунтов для бедного Стэнли',
    shortTitle: 'IV.2 · Дар бедному Стэнли',
    summary: 'Умилённый до слёз сэр Оливер едва не выдаёт себя, когда Чарльз прямо из только что вырученных денег отсылает сто фунтов бедному родственнику раньше всех долгов.',
    setting: 'Гостиная в доме Чарльза Сэрфеса',
    characters: [
      { id: 'charles', name: 'Чарльз Сэрфес' },
      { id: 'sir-oliver', name: 'Сэр Оливер Сэрфес' },
      { id: 'moses', name: 'Мозес' },
      { id: 'rowley', name: 'Раули' }
    ],
    readingTime: '4 мин',
    isReadingPage: true
  },
  {
    slug: 'dejstvie-4-3',
    file: 'dejstvie-4-3.html',
    order: 12,
    totalChapters: TOTAL_READING_CHAPTERS,
    tag: 'сцена у ширмы',
    eyebrow: 'Действие четвёртое · Сцена 3',
    title: 'Библиотека Джозефа: знаменитая сцена с ширмой',
    shortTitle: 'IV.3 · Сцена с ширмой',
    summary: 'Вершина комедии: леди Тизл прячется за ширмой от мужа, сэр Питер залезает в чулан от Чарльза — и один поворот ширмы разрушает всю постройку лицемерия.',
    setting: 'Библиотека в доме Джозефа Сэрфеса',
    characters: [
      { id: 'joseph', name: 'Джозеф Сэрфес' },
      { id: 'lady-teazle', name: 'Леди Тизл' },
      { id: 'sir-peter', name: 'Сэр Питер Тизл' },
      { id: 'charles', name: 'Чарльз Сэрфес' }
    ],
    readingTime: '9 мин',
    isReadingPage: true
  },
  {
    slug: 'dejstvie-5-1',
    file: 'dejstvie-5-1.html',
    order: 13,
    totalChapters: TOTAL_READING_CHAPTERS,
    tag: 'действие V',
    eyebrow: 'Действие пятое · Сцена 1',
    title: 'Библиотека Джозефа: испытание «мистером Стэнли»',
    shortTitle: 'V.1 · Испытание Джозефа',
    summary: 'Восхваляя милосердие в громких афоризмах, Джозеф отказывает нищему родственнику в малой ссуде и обвиняет скупость дяди Оливера — прямо в глаза самому Оливеру.',
    setting: 'Библиотека в доме Джозефа Сэрфеса',
    characters: [
      { id: 'joseph', name: 'Джозеф Сэрфес' },
      { id: 'sir-oliver', name: 'Сэр Оливер (мистер Стэнли)' },
      { id: 'rowley', name: 'Раули' }
    ],
    readingTime: '5 мин',
    isReadingPage: true
  },
  {
    slug: 'dejstvie-5-2',
    file: 'dejstvie-5-2.html',
    order: 14,
    totalChapters: TOTAL_READING_CHAPTERS,
    tag: 'действие V',
    eyebrow: 'Действие пятое · Сцена 2',
    title: 'Дом сэра Питера: выдуманная дуэль клеветников',
    shortTitle: 'V.2 · Выдуманная дуэль',
    summary: 'Кружок леди Снируэлл наперебой выдумывает кровавые подробности несуществующей дуэли в доме Тизлов; сэр Оливер и сэр Питер выдворяют сплетников за дверь.',
    setting: 'Гостиная в доме сэра Питера Тизла',
    characters: [
      { id: 'candour', name: 'Миссис Кэндер' },
      { id: 'crabtree', name: 'Крэбтри' },
      { id: 'backbite', name: 'Сэр Бенджамен Бэкбайт' },
      { id: 'sir-oliver', name: 'Сэр Оливер Сэрфес' },
      { id: 'sir-peter', name: 'Сэр Питер Тизл' },
      { id: 'rowley', name: 'Раули' }
    ],
    readingTime: '6 мин',
    isReadingPage: true
  },
  {
    slug: 'dejstvie-5-3',
    file: 'dejstvie-5-3.html',
    order: 15,
    totalChapters: TOTAL_READING_CHAPTERS,
    tag: 'развязка',
    eyebrow: 'Действие пятое · Сцена 3',
    title: 'Развязка в библиотеке: признание Снейка и свадьба',
    shortTitle: 'V.3 · Развязка интриги',
    summary: 'Дядя открывает истинное лицо, Чарльз признан наследником, а подкупленный Снейк разрушает последнюю клевету леди Снируэлл — оставляя её просить не выдавать честного слова.',
    setting: 'Библиотека в доме Джозефа Сэрфеса',
    characters: [
      { id: 'sir-oliver', name: 'Сэр Оливер Сэрфес' },
      { id: 'charles', name: 'Чарльз Сэрфес' },
      { id: 'joseph', name: 'Джозеф Сэрфес' },
      { id: 'sir-peter', name: 'Сэр Питер Тизл' },
      { id: 'lady-teazle', name: 'Леди Тизл' },
      { id: 'maria', name: 'Мария' },
      { id: 'sneerwell', name: 'Леди Снируэлл' },
      { id: 'snake', name: 'Снейк' },
      { id: 'rowley', name: 'Раули' }
    ],
    readingTime: '6 мин',
    isReadingPage: true
  },
  {
    slug: 'epilog',
    file: 'epilog.html',
    order: 16,
    totalChapters: TOTAL_READING_CHAPTERS,
    tag: 'эпилог',
    eyebrow: 'Эпилог и Послесловие',
    title: 'Прощальное слово леди Тизл и судьба комедии',
    shortTitle: 'Эпилог и послесловие',
    summary: 'Остроумный стихотворный эпилог Джорджа Колмана о прощании с городскими салонами — и рассказ о долгой сценической жизни шедевра Шеридана.',
    setting: 'Авансцена Друри-Лейн; в роли леди Тизл — миссис Фрэнсис Абингтон',
    characters: [
      { id: 'lady-teazle', name: 'Леди Тизл (в эпилоге)' }
    ],
    readingTime: '4 мин',
    isReadingPage: true
  },
  {
    slug: 'personazhi',
    file: 'personazhi.html',
    order: 17,
    totalChapters: TOTAL_READING_CHAPTERS,
    tag: 'справочник',
    eyebrow: 'Справочник к комедии',
    title: 'Действующие лица, говорящие имена и Лондон 1770-х',
    shortTitle: 'Герои и места',
    summary: 'Подробный путеводитель по характерам комедии, расшифровка английских «говорящих» фамилий, светские кварталы Лондона и нравы георгианской эпохи.',
    readingTime: '6 мин',
    isReadingPage: true
  },
  {
    slug: 'o-piese',
    file: 'o-piese.html',
    tag: 'о пьесе',
    eyebrow: 'Об авторе и издании',
    title: 'О комедии «Школа злословия»',
    shortTitle: 'О пьесе',
    summary: 'История Ричарда Бринсли Шеридана, рождение пьесы из двух замыслов, премьера в Друри-Лейн 8 мая 1777 года, первые актёры и отклики критики.',
    readingTime: '5 мин',
    isReadingPage: false
  }
];

export const PAGE_META_MAP: Record<string, BookPageMeta> = Object.fromEntries(
  PAGE_META_LIST.map((item) => [item.slug, item])
);

export const READING_SEQUENCE = PAGE_META_LIST.filter((p) => p.isReadingPage || p.slug === 'o-piese');

export function getPrevNext(slug: string): { prev: BookPageMeta | null; next: BookPageMeta | null } {
  const idx = READING_SEQUENCE.findIndex((p) => p.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? READING_SEQUENCE[idx - 1] : null,
    next: idx < READING_SEQUENCE.length - 1 ? READING_SEQUENCE[idx + 1] : null
  };
}
