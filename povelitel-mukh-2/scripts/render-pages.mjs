import { build } from 'esbuild';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve, dirname } from 'node:path';
import { mkdir, writeFile, copyFile, rm } from 'node:fs/promises';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const entry = resolve(root, '.edition-build.mjs');
await build({ entryPoints: [resolve(root, 'src/App.tsx')], outfile: entry, bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic' });
const { default: App, chapters } = await import(pathToFileURL(entry).href);
const pages = [
  { kind: 'home', file: 'index.html', title: 'Повелитель мух. Уильям Голдинг' },
  { kind: 'about', file: 'about.html', title: 'О книге. Повелитель мух' },
  { kind: 'characters', file: 'characters.html', title: 'Герои и места. Повелитель мух' },
  { kind: 'bookmarks', file: 'bookmarks.html', title: 'Мои закладки' },
  ...chapters.map((chapter, i) => ({ kind: 'chapter', number: i + 1, file: `chapter-${String(i + 1).padStart(2, '0')}.html`, title: `Глава ${i + 1}. ${chapter.title}. Повелитель мух` })),
];

await mkdir(resolve(root, 'public'), { recursive: true });
await copyFile(resolve(root, 'src/index.css'), resolve(root, 'public/styles.css'));
for (const page of pages) {
  const markup = renderToStaticMarkup(createElement(App, page));
  const staticAsset = page.kind === 'home' ? ' vite-ignore' : '';
  const doc = `<!doctype html>
<html lang="ru" data-theme="paper">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f8f6ef">
  <meta name="description" content="Иллюстрированный путеводитель по роману Уильяма Голдинга «Повелитель мух». Пересказы 12 глав, герои и места, закладки и удобный режим чтения.">
  <title>${page.title} | Литера</title>
  <link rel="icon" href="./favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="./fonts.css"${staticAsset}>
  <link rel="stylesheet" href="./styles.css"${staticAsset}>
  <script>try{var t=localStorage.getItem('litera-theme');if(['paper','light','dark'].includes(t))document.documentElement.dataset.theme=t}catch(e){}</script>
  <script src="./reader.js" defer${staticAsset}></script>
</head>
<body data-page="${page.kind}"${page.number ? ` data-chapter="${page.number}"` : ''}>
${markup}
</body>
</html>\n`;
  await writeFile(resolve(root, page.kind === 'home' ? page.file : `public/${page.file}`), doc);
}
await rm(entry);
console.log(`Rendered ${pages.length} independent pages. No framework is shipped to the browser.`);