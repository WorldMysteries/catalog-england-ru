// Run `npx tsx src/main.tsx` to print the edition. No hydration or client imports.
import { execFileSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import App from './App';
import { chapters, type Page } from './book';

function print(file: string, page: Page, archived = false) {
  const document = '<!doctype html>\n' + renderToStaticMarkup(<App page={page} archived={archived} />)
    .replace(/<(head>|body |header |main |section |article |nav |footer |dialog |p id=|li class=|script |\/head>|\/body>|\/html>)/g, '\n<$1') + '\n';
  writeFileSync(`public/${file}`, document);
  if (page === 'home') {
    // Vite recognizes public assets by absolute URL and makes them relative in dist.
    writeFileSync(file, document.replace(/(src|href)="(images\/|reader\.js|book\.css)/g, '$1="/$2'));
  }
}

print('index.html', 'home');
print('characters.html', 'guide');
print('about.html', 'about', true);
chapters.forEach(chapter => print(chapter.href, chapter));

// Loaded only on demand. Classic scripts can also be opened directly from disk.
const searchIndex = chapters.map(c => c.paragraphs.map(p => p.replace(/^# /, '')));
writeFileSync('public/search-text.js', `window.bookText = ${JSON.stringify(searchIndex)};\n`);

// The downloadable edition contains the same pages, without a link back to its own ZIP.
rmSync('public/baskervilles.zip', { force: true });
execFileSync('zip', ['-q', '-r', '-X', 'baskervilles.zip', '.', '-x', 'baskervilles.zip'], { cwd: 'public' });
print('about.html', 'about');