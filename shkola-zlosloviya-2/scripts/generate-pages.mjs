import fs from 'node:fs';
import path from 'node:path';
import { createJiti } from 'jiti';

const jiti = createJiti(import.meta.url);
const { PAGE_META_LIST } = await jiti.import('../src/data/meta.ts');
const { buildStandaloneHtmlDocument } = await jiti.import('../src/data/renderHtmlPage.ts');

const outDir = path.resolve(process.cwd(), 'public');
fs.mkdirSync(outDir, { recursive: true });

const slugs = ['oglavlenie', ...PAGE_META_LIST.map((p) => p.slug)];

for (const slug of slugs) {
  const html = buildStandaloneHtmlDocument(slug);
  const fileName = slug === 'oglavlenie' ? 'oglavlenie.html' : `${slug}.html`;
  const target = path.join(outDir, fileName);
  fs.writeFileSync(target, html, 'utf8');
  console.log(`Generated public/${fileName}`);
}
