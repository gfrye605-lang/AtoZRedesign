// A local static mount for the generated Pages artifact. Never attach the Node intake handler.
import { createServer } from 'node:http'
import { once } from 'node:events'
import { extname } from 'node:path'
import { lstatSync, readFileSync, readdirSync } from 'node:fs'
import { previewBase } from '../../src/preview/config.ts'
import assert from 'node:assert/strict'

const mime: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.txt': 'text/plain',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
}
export const base = previewBase(process.env.PAGES_BASE_PATH)
export const paths = [
  '',
  'about-us',
  'accessories',
  'catalog',
  'color',
  'drawer-door-styles',
  'free-consultation',
  'gallery',
  'hardware',
  'privacy',
  'process',
]
export const documents = paths.map((p) => (p ? p + '/index.html' : 'index.html'))
export const files = new Set<string>()
for (const path of readdirSync('dist', { recursive: true, encoding: 'utf8' })) {
  const stat = lstatSync('dist/' + path)
  if (stat.isDirectory()) continue
  assert.ok(
    stat.isFile() && stat.nlink === 1 && stat.size > 0,
    'Unexpected file type or empty file: ' + path,
  )
  assert.ok(
    documents.includes(path) ||
      /^(?:site\.css|mark\.svg|robots\.txt|(?:home|menu|library)\.js|images\/\d+(?:-medium|-sm|-portrait)?\.webp|fonts\/(?:(?:dm-sans|newsreader)-LICENSE\.txt|(?:dm-sans|newsreader|italic)\.woff2))$/.test(
        path,
      ),
    'Unexpected file: ' + path,
  )
  files.add(path)
}
for (const doc of documents) assert.ok(files.has(doc), 'Missing ' + doc)
assert.match(readFileSync('dist/index.html', 'utf8'), /Unofficial design preview/)
export async function serve(port = 0) {
  const server = createServer((req, res) => {
    const path = (req.url ?? '').split('?')[0]
    const file = path.slice(base.length) + (path.endsWith('/') ? 'index.html' : '')
    if (
      req.headers.host !== '127.0.0.1:' + req.socket.localPort ||
      !path.startsWith(base) ||
      !files.has(file)
    ) {
      res.writeHead(404).end()
      return
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405).end()
      return
    }
    const bytes = readFileSync('dist/' + file)
    res.writeHead(200, {
      'Content-Type': mime[extname(file)],
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
    })
    res.end(bytes)
  })
  server.listen(port, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  assert.ok(address && typeof address === 'object')
  return { server, origin: 'http://127.0.0.1:' + address.port }
}
if (import.meta.main) {
  const { origin } = await serve(4195)
  console.log('Static preview: ' + origin + base)
}
