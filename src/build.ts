import {
  cpSync,
  mkdirSync,
  writeFileSync,
  rmSync,
  readdirSync,
  statSync,
  readFileSync,
} from 'node:fs'
import { brotliCompressSync } from 'node:zlib'
import { pages } from './pages/index.ts'
import { layout, origin } from './layouts/base.ts'

const target = process.env.SITE_TARGET ?? 'local'
if (
  !['local', 'pages'].includes(target) ||
  (target === 'local' && process.env.PAGES_BASE_PATH !== undefined)
)
  throw new Error('Invalid build target or unexpected Pages base path')
rmSync('dist', { recursive: true, force: true })
if (target === 'pages') {
  const { buildPreview } = await import('./preview/build.ts')
  buildPreview(pages)
} else buildLocal()

function buildLocal() {
  cpSync('public', 'dist', { recursive: true })
  cpSync('src/styles/site.css', 'dist/site.css')
  for (const file of readdirSync('src/components').filter((f) => f.endsWith('.js')))
    cpSync('src/components/' + file, 'dist/' + file)
  for (const [path, page] of Object.entries(pages)) {
    mkdirSync('dist' + path, { recursive: true })
    writeFileSync('dist' + path + '/index.html', layout(path, page))
  }
  writeFileSync(
    'dist/sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.keys(pages)
  .map((path) => `<url><loc>${origin + path}</loc></url>`)
  .join('\n')}
</urlset>`,
  )
  writeFileSync(
    'dist/robots.txt',
    `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${origin}/sitemap.xml\n`,
  )
  for (const name of readdirSync('dist', { recursive: true, encoding: 'utf8' })) {
    const file = 'dist/' + name
    if (/\.(html|css|js|svg|xml)$/.test(name) && statSync(file).size > 1024)
      writeFileSync(file + '.br', brotliCompressSync(readFileSync(file)))
  }
  console.log('Built', Object.keys(pages).length, 'pages')
}
