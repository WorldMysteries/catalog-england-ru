// Run `node src/render.mjs --archive` to regenerate the site and offline edition.
// Rendering happens here, not in the reader's browser.
import { execFileSync } from 'node:child_process'
import { cp, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const server = await createServer({
  configFile: false,
  appType: 'custom',
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  esbuild: { jsx: 'automatic' },
})

try {
  const { default: App, pages } = await server.ssrLoadModule('/src/App.tsx')
  function print(page, standalone = false) {
    const markup = renderToStaticMarkup(createElement(App, { page, standalone }))
    const html = markup.replace(/(?=<(?:head|body|link|meta|script|title|section|header|footer|nav|main|article|h[1-3]|p|li|dialog|ol|dl|ul)\b)/g, '\n')
    return `<!doctype html>\n${html}\n`
  }

  for (const page of pages) {
    const path = page.kind === 'home' ? 'index.html' : `public/${page.file}`
    await writeFile(path, print(page))
  }
  console.log(`Typeset ${pages.length} pages`)

  if (process.argv.includes('--archive')) {
    const folder = await mkdtemp(join(tmpdir(), 'oliver-'))
    try {
      await cp('public', folder, { recursive: true, filter: path => !path.endsWith('.zip') })
      for (const page of pages.filter(p => p.kind === 'home' || p.kind === 'about')) {
        await writeFile(join(folder, page.file), print(page, true))
      }
      execFileSync('zip', ['-Xqr', resolve('public/oliver-twist.zip'), '.'], { cwd: folder })
    } finally {
      await rm(folder, { recursive: true, force: true })
    }
  }
} finally {
  await server.close()
}