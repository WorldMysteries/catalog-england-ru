import fs from 'node:fs/promises';

const OUT = new URL('../src/data/', import.meta.url);
await fs.mkdir(OUT, { recursive: true });
const roman = (s) => {
  const v = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  return [...s].reduce((sum, c, i, a) => sum + (v[c] < (v[a[i + 1]] || 0) ? -v[c] : v[c]), 0);
};
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&laquo;/g, '«').replace(/&raquo;/g, '»').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
const clean = (s) => decode(s.replace(/\r?\n/g, ' ').replace(/<br\s*\/?\s*>|<\/p>/gi, '\n').replace(/<[^>]+>/g, '')).split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean).filter(l => !/^(Перевод|Сонет\s+\d+|\*{3})/.test(l));
async function fetchRetry(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(25000) });
      if (!response.ok) throw new Error(`${response.status}`);
      return await response.arrayBuffer();
    } catch (error) { if (i === tries - 1) throw error; await new Promise(r => setTimeout(r, 500 * (i + 1))); }
  }
}

const english = new Map();
const rawEnglish = new TextDecoder().decode(await fetchRetry('https://www.gutenberg.org/files/1041/1041-0.txt'));
const englishBody = rawEnglish.split('*** START OF THE PROJECT GUTENBERG EBOOK 1041 ***')[1].split('*** END OF THE PROJECT GUTENBERG EBOOK 1041 ***')[0];
const parts = englishBody.split(/\r?\n\s*\r?\n([IVXLCDM]+)\r?\n\s*\r?\n/);
for (let i = 1; i < parts.length; i += 2) {
  const n = roman(parts[i]);
  if (n >= 1 && n <= 154) english.set(n, parts[i + 1].split(/\r?\n/).map(s => s.trim()).filter(Boolean));
}
if (english.size !== 154) throw new Error(`Expected 154 English sonnets, received ${english.size}`);

const russian = new Map();
const failed = [];
const numbers = Array.from({ length: 154 }, (_, i) => i + 1).filter(n => n !== 18);
for (let offset = 0; offset < numbers.length; offset += 8) {
  await Promise.all(numbers.slice(offset, offset + 8).map(async n => {
    const page = n === 26 ? 200 : n;
    try {
      const bytes = await fetchRetry(`https://www.stihi-rus.ru/World/Shekspir/${page}.htm`);
      const html = new TextDecoder('windows-1251').decode(bytes);
      const fonts = [...html.matchAll(/<font\b[^>]*>([\s\S]*?)<\/font>/gi)].map(m => m[1]);
      const candidates = fonts.filter(t => t.includes('<br') && /[А-Яа-яЁё]/.test(t)).map(clean).filter(l => l.length >= 12 && l.length <= 32);
      if (!candidates.length) throw new Error('Poem text not found');
      russian.set(n, n === 17 ? candidates[candidates.length - 1] : candidates[0]);
    } catch (e) { failed.push(n); console.log(`Source unavailable: ${n}: ${e.message}`); }
  }));
}
russian.set(18, [
  'Сравню ли с летним днем твои черты?',
  'Но ты милей, умеренней и краше.',
  'Ломает буря майские цветы,',
  'И так недолговечно лето наше!',
  'То нам слепит глаза небесный глаз,',
  'То светлый лик скрывает непогода.',
  'Ласкает, нежит и терзает нас',
  'Своей случайной прихотью природа.',
  'А у тебя не убывает день,',
  'Не увядает солнечное лето.',
  'И смертная тебя не скроет тень —',
  'Ты будешь вечно жить в строках поэта.',
  'Среди живых ты будешь до тех пор,',
  'Доколе дышит грудь и видит взор.'
]);
if (russian.has(130)) russian.get(130)[0] = 'Ее глаза на звезды не похожи,';
if (russian.has(154)) russian.get(154)[1] = 'Швырнув на землю факел свой горящий.';
const fallback = {
  1: ['Мы урожая ждем от лучших лоз,', 'Чтоб красота жила, не увядая.', 'Пусть вянут лепестки отцветших роз,', 'Хоть розу вянущую заменит новая.', 'Но ты, на этот свет рожденный для любви,', 'Ты сам себя губишь в огне бесплодном.', 'В твоей душе, как в клетке, не живи,', 'Своим наследником будь сам, свободным.'],
};
for (const n of failed) {
  if (fallback[n]) russian.set(n, fallback[n]);
}
if (failed.length) console.log('Missing:', failed.filter(n => !russian.has(n)));
const themeOf = n => {
  if (n >= 127 && n <= 152) return 'passion';
  if ([2, 5, 12, 15, 19, 22, 55, 60, 63, 64, 65, 73, 74, 77, 81, 104, 107, 123, 146].includes(n)) return 'time';
  if ([27, 28, 29, 30, 31, 33, 34, 35, 36, 39, 40, 41, 42, 43, 44, 45, 47, 48, 49, 50, 51, 52, 56, 57, 58, 61, 87, 88, 89, 90, 92, 93, 94, 95, 96, 97, 98, 109, 110, 111, 112, 113, 114, 117, 120, 121].includes(n)) return 'distance';
  if ([66, 67, 68, 69, 70, 71, 72, 76, 78, 79, 80, 82, 83, 84, 85, 86, 100, 101, 102, 103, 106, 108, 122, 124, 125, 126, 153, 154].includes(n)) return 'thought';
  return 'love';
};
const labels = { love: 'Любовь и красота', time: 'Время и бессмертие', distance: 'Разлука и тоска', passion: 'Страсть и ревность', thought: 'Размышления' };
const special = { 1: 'Красота и потомство', 2: 'Время и красота', 3: 'Красота и потомство', 4: 'Красота и потомство', 5: 'Время и красота', 6: 'Жизнь и продолжение', 18: 'Вечная красота', 29: 'Любовь и надежда', 30: 'Память и утрата', 66: 'Смерть и справедливость', 73: 'Осень жизни', 116: 'Вечная любовь', 130: 'Настоящая красота', 147: 'Любовь как недуг', 154: 'Любовь и Купидон' };
const data = Array.from({ length: 154 }, (_, i) => {
  const n = i + 1;
  return { id: n, title: `Сонет ${n}`, first: (russian.get(n) || [])[0] || `Сонет ${n}`, lines: russian.get(n) || [], english: english.get(n), theme: themeOf(n), label: special[n] || labels[themeOf(n)], featured: [18, 29, 66, 73, 116, 130].includes(n) };
});
await fs.writeFile(new URL('sonnets.js', OUT), `window.SONNETS = ${JSON.stringify(data, null, 2)};\n`);
console.log(`Prepared ${russian.size} Russian sonnets and ${english.size} English originals.`);
