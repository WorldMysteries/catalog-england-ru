import novel from './novel.json'

export const chapters = novel.map(chapter => ({
  ...chapter,
  file: `glava-${String(chapter.number).padStart(2, '0')}.html`,
  minutes: Math.round(chapter.paragraphs.join(' ').match(/[а-яёa-z]+/gi)!.length / 190),
}))

export type Chapter = typeof chapters[number]
export type Page =
  | { kind: 'home' | 'guide' | 'about'; file: string }
  | { kind: 'chapter'; file: string; chapter: Chapter }

export const pages: Page[] = [
  { kind: 'home', file: 'index.html' },
  { kind: 'guide', file: 'geroi-i-mesta.html' },
  { kind: 'about', file: 'o-knige.html' },
  ...chapters.map(chapter => ({ kind: 'chapter' as const, file: chapter.file, chapter })),
]

export const navigation = [
  { page: 'home', label: 'Оглавление', href: 'index.html#contents' },
  { page: 'guide', label: 'Герои и места', href: 'geroi-i-mesta.html' },
  { page: 'about', label: 'О книге', href: 'o-knige.html' },
]

export type Entry = {
  name: string
  description: string
  image?: string
  chapter: number
  paragraph: number
}

export const people: Entry[] = [
  {
    name: 'Оливер Твист', image: 'oliver', chapter: 1, paragraph: 1,
    description: 'Сирота, родившийся в приходском доме призрения. В девять лет он решается попросить ещё одну порцию каши, и с этого начинаются его странствия.',
  },
  {
    name: 'Мистер Бембль', image: 'bumble', chapter: 2, paragraph: 4,
    description: 'Приходский сторож в треуголке. Гордится своей должностью и придумывает фамилии для сирот строго по алфавиту.',
  },
  {
    name: 'Ловкий Доджер', image: 'dodger', chapter: 8, paragraph: 13,
    description: 'Джек Доукинс, юный карманник в слишком большом сюртуке. Угощает голодного Оливера и обещает найти ему ночлег в Лондоне.',
  },
  {
    name: 'Феджин', image: 'fagin', chapter: 8, paragraph: 48,
    description: 'Хозяин тайного притона. Собирает вокруг себя беспризорных мальчишек и под видом забавной игры обучает их воровству.',
  },
  {
    name: 'Нанси', image: 'nancy', chapter: 9, paragraph: 44,
    description: 'Молодая женщина, выросшая среди воспитанников Феджина. В судьбе Оливера она узнаёт собственное детство.',
  },
  {
    name: 'Мистер Броунлоу', image: 'brownlow', chapter: 10, paragraph: 13,
    description: 'Пожилой джентльмен, страстный любитель книг. Знакомство с Оливером начинается у книжной лавки с пропажи носового платка.',
  },
  {
    name: 'Билль Сайкс', image: 'sikes', chapter: 13, paragraph: 16,
    description: 'Грабитель, сообщник Феджина. Его тяжёлого нрава боятся даже старые знакомые. Рядом с ним почти всегда белый пёс.',
  },
  {
    name: 'Монкс', image: 'monks', chapter: 26, paragraph: 80,
    description: 'Загадочный посетитель Феджина. По какой-то причине его особенно интересуют прошлое Оливера и дальнейшая судьба мальчика.',
  },
  {
    name: 'Роза Мэйли', image: 'rose', chapter: 29, paragraph: 3,
    description: 'Юная воспитанница миссис Мэйли. Первая заступается за незнакомого ребёнка, которого приносят в дом после ночного происшествия.',
  },
]

export const places: Entry[] = [
  {
    name: 'Дом призрения', chapter: 1, paragraph: 1,
    description: 'Приходское заведение для бедных в городке, названия которого рассказчик предпочитает не сообщать. Здесь родился Оливер.',
  },
  {
    name: 'Барнет', chapter: 8, paragraph: 9,
    description: 'Городок на северной дороге в Лондон. Сюда после семи дней пути добирается Оливер и здесь же встречает Доджера.',
  },
  {
    name: 'Сафрон-Гиль', chapter: 8, paragraph: 36,
    description: 'Лондонская улица, от которой через лабиринт узких переулков Доджер ведёт Оливера к жилищу Феджина.',
  },
  {
    name: 'Пентонвилль', chapter: 12, paragraph: 1,
    description: 'Тихий район на севере Лондона. В доме мистера Броунлоу на одной из его улиц Оливер впервые узнаёт, что такое домашний уют.',
  },
  {
    name: 'Чертсей', chapter: 19, paragraph: 23,
    description: 'Городок у Темзы в графстве Суррей. Загородный дом неподалёку от него привлекает внимание Сайкса и его приятелей.',
  },
  {
    name: 'Лондонский мост', chapter: 46, paragraph: 1,
    description: 'Оживлённый переход через Темзу между Сити и Саутуарком. На ступенях, спускающихся к воде, назначена тайная встреча.',
  },
  {
    name: 'Остров Иакова', chapter: 50, paragraph: 4,
    description: 'Трущобы на южном берегу Темзы. Здесь среди каналов, покосившихся домов и ветхих мостков действие романа достигает кульминации.',
  },
]