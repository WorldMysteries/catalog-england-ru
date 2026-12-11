import assert from 'node:assert/strict';
import { readdir, readFile, access } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../dist');
const files = (await readdir(root)).filter(file => file.endsWith('.html'));
assert.equal(files.length, 16, 'The edition must contain sixteen independent pages.');
const docs = new Map(await Promise.all(files.map(async file => [file, await readFile(resolve(root, file), 'utf8')])));
let links = 0;
for (const [file, html] of docs) {
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${file}: one page heading`);
  assert.ok(html.includes('<html lang="ru"'), `${file}: Russian language declaration`);
  assert.ok(!html.includes('type="module"'), `${file}: no module server needed`);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length, `${file}: unique element IDs`);
  for (const [, target] of html.matchAll(/(?:aria-labelledby|aria-controls|data-open)="([^"]+)"/g)) {
    assert.ok(ids.includes(target), `${file}: missing control target ${target}`);
  }
  for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    assert.ok(!/^(https?:)?\/\//.test(url), `${file}: unexpected external dependency ${url}`);
    const [pathAndQuery, fragment] = url.split('#');
    const path = (pathAndQuery.split('?')[0] || file).replace(/^\.\//, '');
    await access(resolve(root, path));
    if (fragment && docs.has(path)) assert.ok(docs.get(path).includes(`id="${fragment}"`), `${file}: missing ${url}`);
    links++;
  }
}
console.log(`Verified ${files.length} standalone pages and ${links} local references.`);