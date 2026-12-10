// Сборка страниц издания из исходного текста.
// Запуск: node tools/build-book.mjs
// Пишет index.html в корень проекта и остальные страницы в public/.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public');
const raw = fs.readFileSync(path.join(ROOT, 'content/gulliver.wiki'), 'utf8')
  .replace(/\r/g, '')
  .replace(/\u00A0/g, ' ')                 // неразрывные пробелы расставляем заново, единообразно
  .replace(/Лорбрульзруд/g, 'Лорбрульгруд'); // опечатка источника

/* ------------------------------------------------------------------ */
/* Данные издания                                                      */
/* ------------------------------------------------------------------ */

const PARTS = [
  {
    n: 1, roman: 'I', ord: 'первая', slug: 'liliputiya', short: 'Лилипутия',
    title: 'Путешествие в Лилипутию',
    dates: '4 мая 1699 — 13 апреля 1702',
    img: 'part1',
    alt: 'Гравюра: великан лежит на берегу, привязанный к земле сотнями нитей; по нему и вокруг него ходят крошечные человечки с лестницами и луками',
    caption: 'Гулливер в плену у лилипутов. Глава I',
    intro: 'Корабельный хирург Лемюэль Гулливер после кораблекрушения просыпается на берегу связанным: его взяли в плен люди ростом в шесть дюймов. Придворные интриги, канатные плясуны в министерских креслах и великая война из-за того, с какого конца разбивать яйцо, — в стране, где всё меньше привычного в двенадцать раз.',
    facts: [
      ['Отплытие', '4 мая 1699 года, Бристоль'],
      ['Корабль', '«Антилопа» капитана Вильяма Причарда'],
      ['Место', 'к северо-западу от Вандименовой Земли, 30°2′ южной широты'],
      ['Возвращение', '13 апреля 1702 года, Даунс'],
      ['Масштаб', '1 : 12'],
    ],
    titles: [
      'Кораблекрушение и плен',
      'Человек Гора и опись его карманов',
      'Канатные плясуны и условия свободы',
      'Столица Мильдендо и две великие распри',
      'Уведённый флот и пожар во дворце',
      'Законы и обычаи лилипутов',
      'Обвинительный акт и бегство в Блефуску',
      'Счастливая находка и возвращение домой',
    ],
  },
  {
    n: 2, roman: 'II', ord: 'вторая', slug: 'brobdingneg', short: 'Бробдингнег',
    title: 'Путешествие в Бробдингнег',
    dates: '20 июня 1702 — 3 июня 1706',
    img: 'part2',
    alt: 'Гравюра: крошечный человек в кафтане стоит на обеденном столе между огромной тарелкой и чашкой; над ним склонились лица великанов — фермера, его жены и дочери',
    caption: 'Гулливер на столе у фермера-великана. Глава I',
    intro: 'Теперь мал он сам. В Бробдингнеге Гулливера показывают на ярмарках как диковинного зверька, а при дворе о нём заботится девятилетняя нянюшка Глюмдальклич. Рассказы об Англии, которыми он рассчитывал поразить короля великанов, производят совсем не то впечатление.',
    facts: [
      ['Отплытие', '20 июня 1702 года, Даунс'],
      ['Корабль', '«Адвенчер» капитана Джона Николеса'],
      ['Земля', 'показалась 16 июня 1703 года'],
      ['Возвращение', '3 июня 1706 года, Даунс'],
      ['Масштаб', '12 : 1'],
    ],
    titles: [
      'Буря и страна великанов',
      'Диковинка на ярмарках',
      'При дворе: учёные и карлик королевы',
      'Описание страны и её столицы',
      'Опасные приключения',
      'Король расспрашивает об Англии',
      'Отвергнутый порох и науки великанов',
      'Орёл, дорожный ящик и возвращение',
    ],
  },
  {
    n: 3, roman: 'III', ord: 'третья', slug: 'laputa', short: 'Лапута и другие острова',
    title: 'Путешествие в Лапуту, Бальнибарби, Лаггнегг, Глаббдобдриб и Японию',
    dates: '5 августа 1706 — 16 апреля 1710',
    img: 'part3',
    alt: 'Гравюра: огромный круглый остров с башнями и террасами парит в небе над морем; с его края свисают лески, а человек на прибрежной скале смотрит на него в подзорную трубу',
    caption: 'Летучий остров Лапута. Глава I',
    intro: 'Летучий остров, где мудрецы так погружены в математику и музыку, что слуги хлопают их по ушам, напоминая о собеседнике; академия, в которой добывают солнечный свет из огурцов; остров чародеев и бессмертные, которым никто не завидует. Самое пёстрое из четырёх путешествий — о рассудке, оторвавшемся от земли.',
    facts: [
      ['Отплытие', '5 августа 1706 года'],
      ['Корабль', '«Добрая Надежда» капитана Вильяма Робинсона'],
      ['Маршрут', 'Лапута — Бальнибарби — Глаббдобдриб — Лаггнегг — Япония'],
      ['Возвращение', '16 апреля 1710 года, Даунс'],
    ],
    titles: [
      'Пираты и летучий остров',
      'Лапутяне и их хлопальщики',
      'Магнит, астрономы и усмирение мятежей',
      'Бальнибарби: Лагадо и поместье Мьюноди',
      'Великая академия в Лагадо',
      'Политические прожектёры',
      'Глаббдобдриб, остров чародеев',
      'Тени великих и поправки к истории',
      'Лаггнегг: приём у короля',
      'Струльдбруги, или бессмертные',
      'Через Японию домой',
    ],
  },
  {
    n: 4, roman: 'IV', ord: 'четвёртая', slug: 'guigngnmy', short: 'Страна гуигнгнмов',
    title: 'Путешествие в страну гуигнгнмов',
    dates: '7 сентября 1710 — 5 декабря 1715',
    img: 'part4',
    alt: 'Гравюра: два статных коня, серый в яблоках и тёмный, стоят друг против друга на лугу; перед ними почтительно склонился человек в поношенном кафтане со шляпой в руке',
    caption: 'Гулливер перед двумя гуигнгнмами. Глава I',
    intro: 'Взбунтовавшаяся команда высаживает капитана Гулливера на неведомом берегу. Здесь правят разумные и добродетельные лошади — гуигнгнмы, а человекоподобные еху служат им рабочим скотом. Гулливеру всё труднее объяснять хозяевам, чем он отличается от последних.',
    facts: [
      ['Отплытие', '7 сентября 1710 года, Портсмут'],
      ['Корабль', '«Адвенчюрер»; Гулливер — капитан'],
      ['Высажен', 'бунтовщиками 9 мая 1711 года'],
      ['Возвращение', '5 декабря 1715 года, Даунс'],
    ],
    titles: [
      'Бунт на корабле, еху и два гуигнгнма',
      'В доме гуигнгнма',
      'Уроки языка и тайна одежды',
      'Правда, ложь и лошади в Англии',
      'О войнах Европы и о судейских',
      'Золото, врачи и первый министр',
      'Природа еху и природа человека',
      'Нравы еху и добродетели гуигнгнмов',
      'Большой совет гуигнгнмов',
      'Счастливая жизнь и приговор совета',
      'Пирога, португальский капитан и возвращение',
      'Правдивость автора и прощание с читателем',
    ],
  },
];

const FRONT = [
  {
    id: 'izdatel-k-chitatelyu',
    title: 'Издатель к читателю',
    note: 'Ричард Симпсон рекомендует публике автора и объясняет, почему выбросил из рукописи половину морских подробностей.',
  },
  {
    id: 'pismo-gullivera',
    title: 'Письмо капитана Гулливера к своему родственнику Ричарду Симпсону',
    short: 'Письмо капитана Гулливера',
    note: 'Автор недоволен тем, как обошлись с его книгой, и ещё больше — тем, что она так и не исправила человечество.',
  },
];

const GLOSSARY = [
  {
    title: 'Рассказчик и издатель', kicker: 'Перед текстом', part: 0,
    items: [
      { term: 'Лемюэль Гулливер', page: 'liliputiya-1', text: 'Рассказчик. Уроженец Ноттингемшира, третий из пяти сыновей небогатого помещика; учился в Кембридже и Лейдене, служил корабельным хирургом, а в последнее плавание ушёл капитаном. Наблюдателен, обстоятелен, простодушен — и к концу книги неузнаваемо меняется.' },
      { term: 'Ричард Симпсон', find: 'Симпсон', text: 'Вымышленный издатель «Путешествий», родственник и старинный друг Гулливера. Ему автор оставил рукопись и ему же адресовал сердитое письмо о том, как с ней обошлись.' },
      { term: 'Редриф', find: 'Редриф', text: 'Лондонское предместье на Темзе, где Гулливер живёт с семьёй между плаваниями.' },
    ],
  },
  {
    title: 'Лилипутия', kicker: 'Часть первая', part: 1,
    items: [
      { term: 'Лилипутия', find: 'илипут', text: 'Империя, жители которой ростом около шести дюймов, а всё прочее — деревья, скот, корабли — им соразмерно, то есть меньше привычного в двенадцать раз. Придворные нравы её удивительно напоминают европейские.' },
      { term: 'Куинбус Флестрин', find: 'Куинбус Флестрин', text: '«Человек Гора» — так лилипуты именуют Гулливера в официальных бумагах, от описи его карманов до обвинительного акта.' },
      { term: 'Флимнап', find: 'Флимнап', text: 'Канцлер казначейства и лучший канатный плясун империи. Недоброжелатель Гулливера, подсчитывающий, во что казне обходится его содержание.' },
      { term: 'Скайреш Болголам', find: 'Болголам', text: 'Адмирал, без всякого повода ставший смертельным врагом Гулливера.' },
      { term: 'Рельдресель', find: 'Рельдресель', text: 'Главный секретарь по тайным делам и друг Гулливера при дворе. От него герой узнаёт о партиях и войнах империи.' },
      { term: 'Мильдендо', find: 'Мильдендо', text: 'Столица Лилипутии. Гулливер осматривает её, перешагнув через городскую стену и боком пробираясь по главным улицам.' },
      { term: 'Тремексены и Слемексены', find: 'Тремексен', text: 'Две враждующие партии Лилипутии — сторонники высоких и низких каблуков.' },
      { term: 'Тупоконечники', find: 'Тупоконечник', text: 'Те, кто вопреки императорскому указу разбивает яйца с тупого конца. Спор о яйцах стоил стране нескольких мятежей и привёл к затяжной войне с Блефуску.' },
      { term: 'Блефуску', find: 'Блефуску', text: 'Островная империя по соседству с Лилипутией, её давний соперник и прибежище изгнанных Тупоконечников. Гулливер уводит её флот, а позднее сам ищет у её императора защиты.' },
      { term: 'Нардак', find: 'нардак', text: 'Самый высокий почётный титул Лилипутии. Гулливер получает его за захват неприятельского флота.' },
    ],
  },
  {
    title: 'Бробдингнег', kicker: 'Часть вторая', part: 2,
    items: [
      { term: 'Бробдингнег', page: 'brobdingneg-1', text: 'Страна великанов, где всё, наоборот, крупнее привычного в двенадцать раз. Гулливер здесь — диковинное существо, которое легко умещается на ладони.' },
      { term: 'Глюмдальклич', find: 'Глюмдальклич', text: 'Девятилетняя дочь фермера, нашедшего Гулливера. Его учительница, защитница и нянюшка; вместе с ним попадает ко двору.' },
      { term: 'Грильдриг', find: 'Грильдриг', text: 'Имя, которое Глюмдальклич дала Гулливеру и под которым его знает весь Бробдингнег.' },
      { term: 'Лорбрульгруд', find: 'Лорбрульгруд', text: 'Столица королевства великанов; название её означает «Гордость Вселенной». Сюда фермер везёт Гулливера показывать за деньги.' },
      { term: 'Король Бробдингнега', page: 'brobdingneg-6', text: 'Государь великанов, человек здравого ума и строгих правил. Выслушав рассказ об Англии, он составляет о европейцах самое нелестное мнение, а от секрета пороха отказывается с ужасом.' },
      { term: 'Карлик королевы', page: 'brobdingneg-3', text: 'Придворный карлик, до появления Гулливера самый маленький человек в стране. Ревнив и изобретателен в мелких пакостях.' },
    ],
  },
  {
    title: 'Лапута и другие острова', kicker: 'Часть третья', part: 3,
    items: [
      { term: 'Лапута', find: 'Лапут', text: 'Летучий остров, которым управляют с помощью огромного магнита. Его обитатели заняты только математикой и музыкой и к земным делам неспособны.' },
      { term: 'Хлопальщики', find: 'хлопальщик', text: 'Слуги лапутян. Их дело — вовремя хлопнуть задумавшегося господина по губам или по уху, чтобы тот вспомнил, что с ним разговаривают.' },
      { term: 'Бальнибарби', find: 'Бальнибарби', text: 'Материковые владения короля Лапуты. Страна разорена преобразованиями прожектёров.' },
      { term: 'Лагадо', find: 'Лагадо', text: 'Столица Бальнибарби. Здесь находится Великая академия, где добывают солнечный свет из огурцов и строят дома начиная с крыши.' },
      { term: 'Мьюноди', find: 'Мьюноди', text: 'Вельможа из Лагадо, принимающий Гулливера. Хозяйствует по старинке, поэтому его поместье процветает, а сам он в немилости.' },
      { term: 'Глаббдобдриб', find: 'Глаббдобдриб', text: 'Остров чародеев. Его правитель вызывает для Гулливера тени умерших — от Александра Македонского до недавних европейских знаменитостей.' },
      { term: 'Лаггнегг', find: 'Лаггнегг', text: 'Островное королевство, откуда Гулливер рассчитывает добраться до Японии. При тамошнем дворе к трону подползают на животе.' },
      { term: 'Струльдбруги', find: 'струльдбруг', text: 'Бессмертные, которые изредка рождаются в Лаггнегге. Вечная жизнь оказывается вечной старостью — без памяти, без прав и без радости.' },
    ],
  },
  {
    title: 'Страна гуигнгнмов', kicker: 'Часть четвёртая', part: 4,
    items: [
      { term: 'Гуигнгнмы', find: 'гуигнгнм', text: 'Разумные лошади, хозяева страны. Живут по законам рассудка и дружбы и не имеют слова для обозначения лжи.' },
      { term: 'Еху', find: 'еху', text: 'Грязные, жадные и злобные существа, которых гуигнгнмы держат как рабочий скот. К своему ужасу, Гулливер узнаёт в них людей.' },
      { term: 'Хозяин', page: 'guigngnmy-2', text: 'Серый в яблоках конь, в доме которого живёт Гулливер. Терпеливый собеседник: его расспросы об Англии занимают добрую половину части.' },
      { term: 'Гнедой лошак', find: 'гнедого лошака', text: 'Слуга хозяина, привязавшийся к Гулливеру. Помогает ему строить пирогу и последним прощается с ним.' },
      { term: 'Педро де Мендес', find: 'Педро де Мендес', text: 'Португальский капитан, подобравший Гулливера. Человек редкого великодушия — что не мешает спасённому сторониться его как еху.' },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Вспомогательное                                                     */
/* ------------------------------------------------------------------ */

const NBSP = '\u00A0';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = (s) => esc(s).replace(/"/g, '&quot;');

function roman(n) {
  const map = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let out = '';
  for (const [v, r] of map) while (n >= v) { out += r; n -= v; }
  return out;
}

// Русская типографика: неразрывные пробелы после коротких слов и перед тире,
// исправление мелких огрехов набора в источнике.
function typo(s) {
  return s
    .replace(/\s+/g, ' ')
    .replace(/(\d)R(?=[\s,.;])/g, '$1°')
    .replace(/°(\d+)'(?!')/g, '°$1′')
    .replace(/ ([,;])/g, '$1')
    .replace(/(?<=^|[\s(«„])([вксиаоуяВКСИАОУЯ]|на|не|по|из|от|до|за|во|со|ко|об|но|ни|На|Не|По|Из|От|До|За|Во|Со|Ко|Об|Но|Ни) (?=\S)/g, '$1' + NBSP)
    .replace(/ ([—–])/g, NBSP + '$1')
    .trim();
}
const inline = (s) => esc(typo(s)).replace(/''(.+?)''/g, '<em>$1</em>').replace(/''/g, '');
const plain = (s) => typo(s).replace(/''/g, '');
const clip = (s, n) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s);

/* ------------------------------------------------------------------ */
/* Разбор исходного текста                                             */
/* ------------------------------------------------------------------ */

const startAt = raw.indexOf('== Издатель к читателю ==');
const endAt = raw.indexOf('== Примечания ==');
if (startAt < 0 || endAt < 0) throw new Error('Не найдены границы текста');

const sections = [];
let sec = null;
let chap = null;
for (const rawLine of raw.slice(startAt, endAt).split('\n')) {
  const line = rawLine.trim();
  if (!line) continue;
  let m;
  if ((m = line.match(/^===\s*(.*?)\s*===$/))) {
    chap = { argument: '', blocks: [] };
    sec.chapters.push(chap);
    continue;
  }
  if ((m = line.match(/^==\s*(.*?)\s*==$/))) {
    sec = { title: m[1], blocks: [], chapters: [] };
    sections.push(sec);
    chap = null;
    continue;
  }
  const target = chap || sec;
  // Первая курсивная строка главы — краткое содержание (в источнике с обёрткой и без неё)
  if (chap && !chap.blocks.length && !chap.argument) {
    const inner = line.replace(/^<div[^>]*>/, '').replace(/<\/div>$/, '').trim();
    if (/^''.*''$/.test(inner)) {
      chap.argument = inner.replace(/''/g, '');
      continue;
    }
  }
  if ((m = line.match(/^<div[^>]*>(.*)<\/div>$/))) {
    target.blocks.push({ type: 'center', text: m[1].trim() });
    continue;
  }
  if ((m = line.match(/^\{\{right\|(.*)\}\}$/))) {
    target.blocks.push({ type: 'sign', text: m[1] });
    continue;
  }
  target.blocks.push({ type: 'p', text: line.replace(/^\{\{indent\|\d+\}\}/, '') });
}

if (sections.length !== 6) throw new Error('Ожидалось 6 разделов, найдено ' + sections.length);

const wordsOf = (blocks, extra = '') => (blocks.map((b) => b.text).join(' ') + ' ' + extra).split(/\s+/).filter(Boolean).length;
const minutesOf = (words) => Math.max(1, Math.round(words / 170));

/* ------------------------------------------------------------------ */
/* Последовательность страниц                                          */
/* ------------------------------------------------------------------ */

const pages = [];
FRONT.forEach((f, i) => {
  // Подзаголовок письма («к своему родственнику…») уже входит в заголовок страницы
  const blocks = sections[i].blocks.filter((b, bi) => !(bi === 0 && b.type === 'center'));
  pages.push({ ...f, kind: 'front', blocks, words: wordsOf(blocks), label: 'Вступление' });
});
PARTS.forEach((part, pi) => {
  const s = sections[2 + pi];
  if (s.chapters.length !== part.titles.length) {
    throw new Error(`Часть ${part.roman}: глав ${s.chapters.length}, названий ${part.titles.length}`);
  }
  pages.push({ id: part.slug, kind: 'part', part });
  part.chapters = s.chapters.map((c, ci) => {
    if (!c.argument) throw new Error(`Нет краткого содержания: ${part.slug}-${ci + 1}`);
    const p = {
      id: `${part.slug}-${ci + 1}`, kind: 'chapter', part, n: ci + 1, roman: roman(ci + 1),
      title: part.titles[ci], argument: c.argument, blocks: c.blocks,
      words: wordsOf(c.blocks, c.argument),
      label: `Часть ${part.roman}, глава ${roman(ci + 1)}`,
    };
    pages.push(p);
    return p;
  });
});
pages.forEach((p) => { if (p.words) p.minutes = minutesOf(p.words); });

const TOTAL_CHAPTERS = pages.filter((p) => p.kind === 'chapter').length;
const byId = Object.fromEntries(pages.map((p) => [p.id, p]));

const navOf = (p) => {
  if (!p) return null;
  if (p.kind === 'index') return { href: 'index.html', kicker: 'Начало', name: 'Титульный лист' };
  if (p.kind === 'front') return { href: `${p.id}.html`, kicker: 'Вступление', name: p.short || p.title };
  if (p.kind === 'part') return { href: `${p.id}.html`, kicker: `Часть ${p.part.ord}`, name: p.part.title };
  return { href: `${p.id}.html`, kicker: `Глава ${p.roman}`, name: p.title };
};

/* ------------------------------------------------------------------ */
/* Общие блоки                                                         */
/* ------------------------------------------------------------------ */

const ICON = {
  list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h1.5M9 6.5h11M4 12h1.5M9 12h11M4 17.5h1.5M9 17.5h11" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
  mark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3.5h11v17L12 16.3l-5.5 4.2z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
};

const EARLY = "(function(){try{var s=JSON.parse(localStorage.getItem('gulliver:settings')||'{}'),d=document.documentElement;d.setAttribute('data-theme',s.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'night':'paper'));if(s.size)d.style.setProperty('--fs',s.size+'px');if(s.width)d.setAttribute('data-width',s.width);if(s.align)d.setAttribute('data-align',s.align)}catch(e){}})();";

const drawer = `<aside class="drawer" id="drawer" aria-label="Содержание и закладки" inert>
<div class="drawer__head">
<div class="tabs" role="tablist">
<button class="tab" type="button" role="tab" data-tab="toc" aria-selected="true">Оглавление</button>
<button class="tab" type="button" role="tab" data-tab="marks" aria-selected="false">Закладки<b data-marks-count></b></button>
</div>
<button class="tool drawer__close" type="button" data-close aria-label="Закрыть">${ICON.close}</button>
</div>
<div class="drawer__body" data-panel="toc">
<nav class="mini" aria-label="Оглавление">
<a href="index.html" data-page="index"><span class="t">Титульный лист</span></a>
<p class="mini__h">Вступление</p>
${FRONT.map((f) => `<a href="${f.id}.html" data-page="${f.id}"><span class="t">${esc(f.short || f.title)}</span></a>`).join('\n')}
${PARTS.map((part) => `<p class="mini__part" data-part="${part.n}"><a href="${part.slug}.html" data-page="${part.slug}">Часть ${part.roman}. ${esc(part.short)}</a></p>
<ol data-part="${part.n}">
${part.chapters.map((c) => `<li><a href="${c.id}.html" data-page="${c.id}"><span class="n">${c.roman}</span><span class="t">${esc(c.title)}</span></a></li>`).join('\n')}
</ol>`).join('\n')}
<p class="mini__h">Приложения</p>
<a href="geroi-i-mesta.html" data-page="geroi-i-mesta"><span class="t">Герои и места</span></a>
<a href="o-knige.html" data-page="o-knige"><span class="t">О книге</span></a>
</nav>
</div>
<div class="drawer__body" data-panel="marks" hidden>
<ul class="marks" data-marks></ul>
<p class="marks__empty" data-marks-empty>Закладок пока нет. Откройте любую главу и нажмите на ленточку в верхней панели — она отметит абзац, который вы читаете.</p>
</div>
</aside>`;

const seg = (key, options) => options.map(([value, text]) => `<button type="button" role="radio" aria-checked="false" data-set="${key}" data-value="${value}">${text}</button>`).join('');

const prefs = `<div class="prefs" id="prefs" role="dialog" aria-label="Настройки чтения" inert>
<fieldset><legend>Тема</legend>
<div class="seg" role="radiogroup" aria-label="Тема">${seg('theme', [['paper', 'Бумага'], ['vellum', 'Пергамент'], ['night', 'Ночь']])}</div>
</fieldset>
<fieldset><legend>Размер шрифта</legend>
<div class="stepper"><button type="button" data-step="-1" aria-label="Мельче">А</button><output id="fs-out">100 %</output><button type="button" data-step="1" aria-label="Крупнее">А</button></div>
</fieldset>
<fieldset><legend>Ширина строки</legend>
<div class="seg" role="radiogroup" aria-label="Ширина строки">${seg('width', [['narrow', 'Узкая'], ['medium', 'Средняя'], ['wide', 'Широкая']])}</div>
</fieldset>
<fieldset><legend>Выравнивание</legend>
<div class="seg" role="radiogroup" aria-label="Выравнивание">${seg('align', [['justify', 'По ширине'], ['left', 'По левому краю']])}</div>
</fieldset>
<button class="prefs__reset" type="button" data-reset-prefs>Вернуть исходные настройки</button>
</div>`;

const colophon = `<footer class="colophon">
<nav aria-label="Разделы издания"><a href="index.html#toc">Оглавление</a><a href="geroi-i-mesta.html">Герои и места</a><a href="o-knige.html">О книге</a></nav>
<p>Джонатан Свифт. «Путешествия Гулливера». Перевод с английского под редакцией А. А. Франковского. Перевод находится в общественном достоянии.</p>
</footer>`;

function bar(o) {
  const center = o.reading
    ? `<a class="bar__title" href="index.html" title="К титульному листу"><span class="bar__where">${esc(o.where)}</span><span class="bar__name">${esc(o.barName)}</span></a>`
    : '<a class="bar__title" href="index.html"><span class="bar__brand">Путешествия Гулливера</span></a>';
  const readingTools = o.reading
    ? `<output class="bar__pct" id="pct" aria-label="Прочитано">0 %</output><button class="tool" id="mark-toggle" type="button" aria-pressed="false" aria-label="Поставить закладку на этом месте" title="Закладка">${ICON.mark}</button>`
    : '';
  return `<header class="bar">
<div class="bar__left"><button class="tool" type="button" data-open="drawer" aria-expanded="false" aria-controls="drawer" aria-label="Содержание">${ICON.list}<span class="tool__label" aria-hidden="true">Содержание</span></button></div>
${center}
<div class="bar__tools">${readingTools}<button class="tool" type="button" data-open="prefs" aria-expanded="false" aria-controls="prefs" aria-label="Настройки чтения" title="Настройки чтения"><span class="tool__aa" aria-hidden="true">Аа</span></button></div>
</header>`;
}

function shell(o) {
  const vi = o.isIndex ? ' vite-ignore' : '';
  const data = [`data-page="${o.id}"`, `data-kind="${o.kind}"`];
  if (o.partN) data.push(`data-part="${o.partN}"`);
  if (o.label) data.push(`data-label="${attr(o.label)}"`);
  if (o.title) data.push(`data-title="${attr(o.title)}"`);
  if (o.total) data.push(`data-total="${o.total}"`);
  return `<!doctype html>
<html lang="ru" data-theme="paper">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(o.headTitle)}</title>
<meta name="description" content="${attr(o.description)}">
<meta name="theme-color" content="#eef0ea">
<link rel="icon" type="image/svg+xml" href="img/favicon.svg"${vi}>
<link rel="preload" as="font" type="font/woff2" href="fonts/literata-cyrillic-opsz-normal.woff2" crossorigin${vi}>
<link rel="stylesheet" href="css/book.css"${vi}>
<script>${EARLY}</script>
</head>
<body class="${o.reading ? 'reading' : 'plain'}" ${data.join(' ')}>
<a class="skip" href="#text">Перейти к тексту</a>
<div class="scale" aria-hidden="true"><i></i></div>
${bar(o)}
${drawer}
${prefs}
<div class="veil" id="veil"></div>
<main id="text">
${o.main}
</main>
${colophon}
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script src="js/book.js" defer${vi}></script>
</body>
</html>
`;
}

function pager(prev, next) {
  const link = (n, dir) => (n
    ? `<a class="pager__${dir}" href="${n.href}" rel="${dir}"><span class="pager__dir">${dir === 'prev' ? 'Назад' : 'Дальше'} · ${esc(n.kicker)}</span><span class="pager__name">${esc(n.name)}</span></a>`
    : '');
  return `<nav class="pager column" aria-label="Соседние страницы">${link(prev, 'prev')}${link(next, 'next')}</nav>
<p class="pager__hint">Листать можно клавишами ← и →</p>`;
}

const chapterRow = (c, vi = '') => `<li><a href="${c.id}.html" data-page="${c.id}"><span class="chapters__n">${c.roman}</span><span class="chapters__t">${esc(c.title)}</span><span class="chapters__time">≈${NBSP}${c.minutes}${NBSP}мин</span><span class="chapters__a">${inline(c.argument)}</span></a></li>`;

/* ------------------------------------------------------------------ */
/* Страницы чтения                                                     */
/* ------------------------------------------------------------------ */

function readPage(p, prev, next) {
  const isChapter = p.kind === 'chapter';
  let n = 0;
  let leadDone = false;
  const paragraphs = p.blocks.map((b) => {
    n += 1;
    if (b.type === 'center') return `<p id="p${n}" class="center">${inline(b.text)}</p>`;
    if (b.type === 'sign') return `<p id="p${n}" class="sign">${inline(b.text)}</p>`;
    const cls = leadDone ? '' : ' class="lead"';
    leadDone = true;
    return `<p id="p${n}"${cls}>${inline(b.text)}</p>`;
  }).join('\n');

  const head = isChapter
    ? `<p class="chapter__part"><a href="${p.part.slug}.html">Часть ${p.part.ord}</a></p>
<h1 class="chapter__h"><span class="chapter__num">Глава ${p.roman}</span> <span class="chapter__title">${esc(p.title)}</span></h1>
<p class="chapter__argument">${inline(p.argument)}</p>`
    : `<p class="chapter__part">Вступление</p>
<h1 class="chapter__h"><span class="chapter__num chapter__num--long">${esc(p.title)}</span></h1>`;

  const finis = next ? '' : `<div class="finis">
<p class="finis__word">Конец</p>
<p class="finis__note">Четыре путешествия позади. Можно вернуться к любой главе или заглянуть в указатель героев и мест.</p>
<p class="finis__links"><a class="btn btn--solid" href="index.html#toc">К оглавлению</a><a class="btn" href="geroi-i-mesta.html">Герои и места</a><a class="btn" href="o-knige.html">О книге</a></p>
</div>`;

  const main = `<div class="read">
<article class="chapter">
<header class="chapter__head column">
${head}
<p class="chapter__meta">≈${NBSP}${p.minutes}${NBSP}мин чтения</p>
<div class="orn" aria-hidden="true"><i></i></div>
</header>
<div class="prose column">
${paragraphs}
</div>
<div class="chapter__end orn" aria-hidden="true"><i></i></div>
</article>
${finis}
${pager(prev, next)}
</div>`;

  const shortTitle = p.short || p.title;
  return shell({
    id: p.id, kind: p.kind, reading: true, partN: isChapter ? p.part.n : null,
    label: p.label, title: shortTitle,
    where: isChapter ? `Часть ${p.part.roman} · Глава ${p.roman}` : 'Вступление',
    barName: shortTitle,
    headTitle: isChapter
      ? `Глава ${p.roman}. ${p.title} — ${p.part.title} — Путешествия Гулливера`
      : `${p.title} — Путешествия Гулливера`,
    description: isChapter ? clip(plain(p.argument), 220) : clip(plain(p.blocks[0].text), 200),
    main,
  });
}

function partPage(p, prev, next) {
  const part = p.part;
  const main = `<div class="wrap part">
<header class="part__head">
<p class="part__ord">Часть ${part.ord}</p>
<span class="part__numeral" aria-hidden="true">${part.roman}</span>
<h1 class="part__title">${esc(typo(part.title))}</h1>
<div class="orn" aria-hidden="true"><i></i></div>
</header>
<figure class="plate part__plate">
<span class="plate__frame"><img src="img/${part.img}.jpg" width="1400" height="933" alt="${attr(part.alt)}"></span>
<figcaption>${esc(part.caption)}</figcaption>
</figure>
<div class="part__body">
<div>
<p class="part__intro">${esc(typo(part.intro))}</p>
<dl class="log">
${part.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(typo(v))}</dd></div>`).join('\n')}
</dl>
<p class="part__start"><a class="btn btn--solid" href="${part.slug}-1.html">Читать с первой главы</a></p>
</div>
<div>
<p class="caps part__list-h">Главы части</p>
<ol class="chapters">
${part.chapters.map((c) => chapterRow(c)).join('\n')}
</ol>
</div>
</div>
${pager(prev, next)}
</div>`;
  return shell({
    id: p.id, kind: 'part', partN: part.n,
    headTitle: `Часть ${part.ord}. ${part.title} — Путешествия Гулливера`,
    description: part.intro,
    main,
  });
}

/* ------------------------------------------------------------------ */
/* Титульная страница с оглавлением                                    */
/* ------------------------------------------------------------------ */

function indexPage() {
  const VI = ' vite-ignore';
  const simpleRow = (href, id, n, title, text, time) => `<li><a href="${href}" data-page="${id}"><span class="chapters__n">${n}</span><span class="chapters__t">${esc(title)}</span><span class="chapters__time">${time}</span><span class="chapters__a">${esc(typo(text))}</span></a></li>`;

  const frontBlock = `<section class="block">
<header class="block__head">
<p class="caps block__ord">Перед текстом</p>
<h3 class="block__title">Вступление</h3>
<p class="block__note">Два письма, которыми открывается книга: от вымышленного издателя и от самого капитана Гулливера.</p>
</header>
<ol class="chapters">
${FRONT.map((f, i) => simpleRow(`${f.id}.html`, f.id, ['i', 'ii'][i], f.short || f.title, f.note, `≈${NBSP}${byId[f.id].minutes}${NBSP}мин`)).join('\n')}
</ol>
</section>`;

  const partBlocks = PARTS.map((part) => `<section class="block" data-part="${part.n}">
<header class="block__head">
<p class="caps block__ord">Часть ${part.ord}</p>
<h3 class="block__title"><a href="${part.slug}.html">${esc(typo(part.title))}</a></h3>
<p class="block__dates">${esc(typo(part.dates))}</p>
<a class="plate block__img" href="${part.slug}.html" tabindex="-1" aria-hidden="true"><span class="plate__frame"><img src="img/${part.img}-s.jpg" width="640" height="427" alt="" loading="lazy"${VI}></span></a>
</header>
<ol class="chapters">
${part.chapters.map((c) => chapterRow(c)).join('\n')}
</ol>
</section>`).join('\n');

  const backBlock = `<section class="block">
<header class="block__head">
<p class="caps block__ord">После текста</p>
<h3 class="block__title">Приложения</h3>
<p class="block__note">Справочные страницы этого издания.</p>
</header>
<ol class="chapters">
${simpleRow('geroi-i-mesta.html', 'geroi-i-mesta', 'А', 'Герои и места', 'Короткий указатель: кто есть кто в четырёх странах и где каждый появляется впервые.', '')}
${simpleRow('o-knige.html', 'o-knige', 'Б', 'О книге', 'История издания, автор, перевод — и как пользоваться закладками и настройками чтения.', '')}
</ol>
</section>`;

  const main = `<div class="wrap">
<section class="spread" aria-label="Титульный лист">
<figure class="plate spread__plate">
<span class="plate__frame"><img src="img/frontispiece.jpg" width="900" height="1350" alt="Гравюра: Гулливер по пояс в море тянет за канаты целый флот маленьких парусных кораблей"${VI}></span>
<figcaption>Гулливер уводит флот Блефуску. <a href="liliputiya-5.html">Часть I, глава V</a></figcaption>
</figure>
<div class="tp">
<p class="tp__author">Джонатан Свифт</p>
<div class="tp__rule" aria-hidden="true"></div>
<h1 class="tp__h"><span>Путешествия</span> <span>Гулливера</span></h1>
<p class="tp__full">${typo('в некоторые отдалённые страны света Лемюэля Гулливера, сначала хирурга, а потом капитана нескольких кораблей')}</p>
<div class="tp__rule" aria-hidden="true"></div>
<nav class="tp__parts" aria-label="Четыре части">
${PARTS.map((part, i) => `<a href="${part.slug}.html" data-part="${part.n}"><b>${part.roman}</b>${['Лилипутия', 'Бробдингнег', 'Лапута', 'Гуигнгнмы'][i]}</a>`).join('\n')}
</nav>
<p class="tp__tr">Перевод под редакцией А.${NBSP}А.${NBSP}Франковского</p>
<div class="tp__cta"><a class="btn btn--solid" id="start" href="${FRONT[0].id}.html">Начать чтение</a><a class="btn" href="#toc">Оглавление</a></div>
<p class="tp__imprint">Лондон · MDCCXXVI</p>
</div>
</section>

<section class="resume" id="resume" aria-label="Продолжить чтение" hidden>
<div><p class="caps resume__where" id="resume-where"></p><p class="resume__title" id="resume-title"></p></div>
<a class="btn btn--solid" id="resume-link" href="${FRONT[0].id}.html">Продолжить</a>
<div class="resume__meter"><div class="scalebar" id="resume-scale" aria-hidden="true"><i></i></div><p class="caps" id="resume-pct"></p></div>
</section>

<section class="contents" id="toc">
<h2 class="contents__h">Оглавление</h2>
<p class="contents__lede">${typo('Полный текст: два вступления и тридцать девять глав в четырёх частях. Под названием каждой главы — краткое содержание, которым её открывает сам Свифт.')}</p>
${frontBlock}
${partBlocks}
${backBlock}
</section>

<section class="home-marks" id="home-marks" aria-label="Закладки" hidden>
<p class="caps block__ord">Ваши отметки</p>
<h2 class="block__title">Закладки</h2>
<ul class="marks" data-marks></ul>
</section>
</div>`;

  return shell({
    id: 'index', kind: 'index', isIndex: true, total: TOTAL_CHAPTERS,
    headTitle: 'Путешествия Гулливера — Джонатан Свифт. Полный текст',
    description: '«Путешествия Гулливера» Джонатана Свифта: полный текст в переводе под редакцией А. А. Франковского. Четыре части, 39 глав, закладки, три темы оформления и запоминание места чтения.',
    main,
  });
}

/* ------------------------------------------------------------------ */
/* Справочные страницы                                                 */
/* ------------------------------------------------------------------ */

const readable = pages.filter((p) => p.kind === 'chapter' || p.kind === 'front');
const textOf = (p) => p.blocks.map((b) => b.text).join('\n') + '\n' + (p.argument || '');

function firstAppearance(item, partN) {
  if (item.page) return byId[item.page];
  const from = partN ? readable.findIndex((p) => p.kind === 'chapter' && p.part.n === partN) : 0;
  const found = readable.slice(from).find((p) => textOf(p).includes(item.find));
  if (!found) throw new Error('В тексте не найдено: ' + item.term);
  return found;
}

function glossaryPage() {
  const groups = GLOSSARY.map((g) => `<section${g.part ? ` data-part="${g.part}"` : ''}>
<h2><small>${esc(g.kicker)}</small>${g.part ? `<a href="${PARTS[g.part - 1].slug}.html">${esc(g.title)}</a>` : esc(g.title)}</h2>
<dl class="gloss">
${g.items.map((it) => {
    const p = firstAppearance(it, g.part);
    const where = p.kind === 'chapter' ? `часть ${p.part.roman}, глава ${p.roman}` : (p.short || p.title);
    const lead = it.page ? 'См.' : 'Впервые:';
    return `<div><dt>${esc(it.term)}</dt><dd>${esc(typo(it.text))}<span class="gloss__first">${lead} <a href="${p.id}.html">${esc(where)}</a></span></dd></div>`;
  }).join('\n')}
</dl>
</section>`).join('\n');

  const main = `<article class="doc">
<p class="caps doc__kicker">Приложение А</p>
<h1 class="doc__h">Герои и места</h1>
<p class="doc__lede">${typo('Кто есть кто в четырёх странах и где каждый появляется впервые. Имена и названия даны так, как они переведены в этом издании.')}</p>
${groups}
</article>`;
  return shell({
    id: 'geroi-i-mesta', kind: 'doc',
    headTitle: 'Герои и места — Путешествия Гулливера',
    description: 'Указатель героев и мест «Путешествий Гулливера»: Лилипутия и Блефуску, Бробдингнег, Лапута, Лаггнегг, гуигнгнмы и еху — с переходом к главе, где они появляются.',
    main,
  });
}

function aboutPage() {
  const P = (s) => `<p>${typo(s)}</p>`;
  const main = `<article class="doc">
<p class="caps doc__kicker">Приложение Б</p>
<h1 class="doc__h">О книге</h1>
<p class="doc__lede">${typo('Полное русское издание для чтения с экрана: все четыре путешествия, оба вступления и указатель героев и мест.')}</p>

<section class="doc__text">
<h2>Книга</h2>
${P('«Путешествия в некоторые отдалённые страны света Лемюэля Гулливера, сначала хирурга, а потом капитана нескольких кораблей» вышли в Лондоне 28 октября 1726 года у издателя Бенджамина Мотта. Имени Свифта на титульном листе не было: книга притворялась подлинными записками путешественника — с портретом автора, картами и предисловием его родственника.')}
${P('Успех был немедленным: первый тираж разошёлся за неделю. Но Мотт, опасаясь преследований, смягчил и переписал самые резкие места. Исправленный текст появился только в 1735 году, в дублинском собрании сочинений Свифта, которое печатал Джордж Фолкнер; тогда же к книге было добавлено письмо Гулливера к Ричарду Симпсону.')}
</section>

<section class="doc__text">
<h2>Автор</h2>
${P('Джонатан Свифт (1667–1745) родился и умер в Дублине. Священник англиканской церкви, с 1713 года — декан дублинского собора Святого Патрика; памфлетист, которого побаивались министры по обе стороны Ирландского моря. Кроме «Гулливера», он написал «Сказку бочки», «Письма суконщика» и «Скромное предложение».')}
</section>

<section class="doc__text">
<h2>Четыре путешествия</h2>
${P('Книга устроена как четыре самостоятельных плавания, и в каждом мир сдвинут по одной оси. В Лилипутии всё в двенадцать раз меньше, в Бробдингнеге — в двенадцать раз больше; в третьей части от земли оторвался рассудок, в четвёртой разумом наделены лошади, а не люди. Гулливер всякий раз возвращается домой — и всякий раз чуть менее прежним.')}
${P('Первые две части давно стали детским чтением, обычно в пересказе. Здесь текст полный: с придворной политикой, академией прожектёров и горькой четвёртой частью.')}
</section>

<section class="doc__text">
<h2>Перевод и текст</h2>
${P('Текст печатается в переводе под редакцией Адриана Антоновича Франковского (1888–1942) — это классический русский перевод полной книги. Перевод находится в общественном достоянии и приводится по публикации в Викитеке.')}
${P('Краткое содержание в начале каждой главы принадлежит Свифту. Короткие названия глав в оглавлении — редакционные: в оригинале главы различаются только номерами, а искать нужное место по номеру неудобно. Указатель «Герои и места» и вступительные заметки к частям тоже написаны для этого издания.')}
${P('Гравюры созданы для этого издания с помощью нейросети в манере книжной иллюстрации XVIII века.')}
</section>

<section class="doc__text">
<h2>Как устроено чтение</h2>
<ul>
<li>${typo('Кнопка «Содержание» в левом верхнем углу открывает оглавление и список закладок с любой страницы.')}</li>
<li>${typo('Кнопка «Аа» — тема (бумага, пергамент, ночь), размер шрифта, ширина строки и выравнивание.')}</li>
<li>${typo('Ленточка в верхней панели ставит закладку на абзац, который вы сейчас читаете. Снять её можно там же или щелчком по ленточке на полях.')}</li>
<li>${typo('Полосатая линейка над текстом показывает, сколько главы уже позади. В ней двенадцать делений — по числу, которым в книге измерена разница между лилипутом, человеком и великаном.')}</li>
<li>${typo('Место, на котором вы остановились, запоминается: титульная страница предложит продолжить, а глава откроется на нужном абзаце.')}</li>
<li>Клавиши <kbd>←</kbd> и <kbd>→</kbd> листают главы.</li>
</ul>
${P('Настройки, отметки о прочитанном и закладки хранятся только в вашем браузере и никуда не передаются.')}
<p class="doc__actions"><a class="btn btn--solid" href="index.html#toc">К оглавлению</a><button class="btn" type="button" data-reset-all>Удалить отметки и закладки</button></p>
</section>
</article>`;
  return shell({
    id: 'o-knige', kind: 'doc',
    headTitle: 'О книге — Путешествия Гулливера',
    description: 'История издания «Путешествий Гулливера», сведения об авторе и переводе, а также о том, как пользоваться закладками и настройками чтения.',
    main,
  });
}

/* ------------------------------------------------------------------ */
/* Запись файлов                                                       */
/* ------------------------------------------------------------------ */

fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (f.endsWith('.html')) fs.unlinkSync(path.join(OUT, f));

const indexNav = navOf({ kind: 'index' });
let written = 0;
pages.forEach((p, i) => {
  const prev = i === 0 ? indexNav : navOf(pages[i - 1]);
  const next = navOf(pages[i + 1]);
  const html = p.kind === 'part' ? partPage(p, prev, next) : readPage(p, prev, next);
  fs.writeFileSync(path.join(OUT, `${p.id}.html`), html);
  written += 1;
});
fs.writeFileSync(path.join(OUT, 'geroi-i-mesta.html'), glossaryPage());
fs.writeFileSync(path.join(OUT, 'o-knige.html'), aboutPage());
fs.writeFileSync(path.join(ROOT, 'index.html'), indexPage());
written += 3;

const words = pages.reduce((s, p) => s + (p.words || 0), 0);
console.log(`Страниц: ${written}; глав: ${TOTAL_CHAPTERS}; слов: ${words}`);
console.log(PARTS.map((p) => `${p.roman}: ${p.chapters.length} гл., ${p.chapters.reduce((s, c) => s + c.minutes, 0)} мин`).join(' | '));
