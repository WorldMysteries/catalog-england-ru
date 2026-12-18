import fs from 'node:fs/promises';

const publicDir = new URL('../public/', import.meta.url);
await fs.mkdir(new URL('assets/', publicDir), { recursive: true });
await fs.mkdir(new URL('sonnets/', publicDir), { recursive: true });
for (const file of ['icons.js', 'views.js', 'library.js', 'library.css']) {
  await fs.copyFile(new URL(`../src/${file}`, import.meta.url), new URL(`assets/${file}`, publicDir));
}
await fs.copyFile(new URL('../src/data/sonnets.js', import.meta.url), new URL('assets/sonnets.js', publicDir));

globalThis.window = { location: { pathname: '/' }, STANDALONE: true };
await import('../src/data/sonnets.js');
await import('../src/icons.js');
await import('../src/views.js');
const v = window.SHAKESPEARE_VIEWS;
const state = { bookmarks: [], read: [], last: null, theme: 'paper', font: 22, line: 1.8, language: 'ru', view: 'grid', filter: 'all', sort: 'asc', search: '', page: 1 };
const shell = (title, content, page, id = '', prefix = './') => `<!doctype html>
<html lang="ru" data-theme="paper">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="theme-color" content="#15392c">
<meta name="description" content="${title}. Уильям Шекспир — 154 сонета в переводе Самуила Маршака. Удобное чтение и английский оригинал.">
<title>${title} — Уильям Шекспир</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Crect width='48' height='48' rx='8' fill='%2315392c'/%3E%3Ctext x='24' y='34' font-family='Georgia' font-size='33' text-anchor='middle' fill='%23d6b575'%3EШ%3C/text%3E%3C/svg%3E">
<link rel="preload" as="image" href="https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5e/William_Shakespeare_by_John_Taylor.jpg/500px-William_Shakespeare_by_John_Taylor.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Lora:ital,wght@0,400;0,500;1,400&family=Manrope:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="${prefix}assets/library.css">
<script>window.STANDALONE = true;</script>
<script defer src="${prefix}assets/sonnets.js"></script>
<script defer src="${prefix}assets/icons.js"></script>
<script defer src="${prefix}assets/views.js"></script>
<script defer src="${prefix}assets/library.js"></script>
</head>
<body>
<div id="static-root" class="site-shell" data-page="${page}" data-sonnet="${id}">${content}</div>
</body>
</html>`;

for (const sonnet of window.SONNETS) {
  window.location.pathname = `/sonnets/sonnet-${sonnet.id}.html`;
  const content = v.reader(sonnet.id, state);
  await fs.writeFile(new URL(`sonnets/sonnet-${sonnet.id}.html`, publicDir), shell(`Сонет ${sonnet.id}`, content, 'reader', sonnet.id, '../'));
}
window.location.pathname = '/oglavlenie.html';
let home = v.home(state);
home = home.replace(/(<div id="catalog-results"[^>]*>)(<\/div>)/, `$1${window.SONNETS.slice(0, 12).map(s => v.card(s, state)).join('')}$2`);
home = home.replace(/(<div id="catalog-pagination"[^>]*>)(<\/div>)/, `$1${v.pagination(154, state)}$2`);
await fs.writeFile(new URL('oglavlenie.html', publicDir), shell('Сонеты', home, 'home'));
for (const [file, page, title] of [['ob-avtore.html', 'author', 'Об авторе'], ['o-knige.html', 'book', 'О сборнике'], ['zakladki.html', 'bookmarks', 'Мои закладки']]) {
  window.location.pathname = `/${file}`;
  await fs.writeFile(new URL(file, publicDir), shell(title, v[page](state), page));
}
console.log('Generated 154 sonnet pages, 4 section pages, and standalone assets.');
