import { createServer } from 'node:http'
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { extname } from 'node:path'
import { createIntake } from './intake.ts'

const mime: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
}
const files = new Map<string, string>()
for (const path of readdirSync('dist', { recursive: true, encoding: 'utf8' })) {
  if (mime[extname(path)]) files.set('/' + path.replace(/\/?index\.html$/, ''), 'dist/' + path)
}
export function server(accept?: () => boolean, now?: () => number) {
  const intake = createIntake(accept, now)
  const app = createServer(
    {
      maxHeaderSize: 8192,
      requestTimeout: 10000,
      headersTimeout: 8000,
      connectionsCheckingInterval: 1000,
    },
    async (req, res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff')
      res.setHeader('X-Frame-Options', 'DENY')
      res.setHeader('Referrer-Policy', 'no-referrer')
      res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()')
      res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
      res.setHeader('Cross-Origin-Opener-Policy', 'same-origin')
      res.setHeader(
        'Content-Security-Policy',
        "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'",
      )
      const prod = process.env.NODE_ENV === 'production'
      if (prod) res.setHeader('Strict-Transport-Security', 'max-age=31536000')
      function fail(status: number) {
        res.writeHead(status, { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain' })
        res.end('Request unavailable')
      }
      try {
        const local = '127.0.0.1:' + req.socket.localPort
        if (req.headers.host !== local) return fail(403)
        if (prod && req.headers['x-forwarded-proto'] !== 'https') return fail(403)
        const path = (req.url || '').split('?')[0]
        if (path.startsWith('/api/')) {
          if (req.url !== '/api/consultation' && req.url !== '/api/challenge') return fail(404)
          return await intake.handle(req, res)
        }
        if (!['GET', 'HEAD'].includes(req.method || '')) return fail(405)
        if (path === '/blank' || path === '/blank/') {
          res.writeHead(308, { Location: '/drawer-door-styles' })
          return res.end()
        }
        const file = files.get(path.length > 1 ? path.replace(/\/$/, '') : path)
        if (!file) return fail(404)
        const br = existsSync(file + '.br') && /\bbr\b/.test(req.headers['accept-encoding'] || '')
        const data = readFileSync(file + (br ? '.br' : ''))
        if (br) res.setHeader('Content-Encoding', 'br')
        res.writeHead(200, {
          'Content-Type': mime[extname(file)],
          'Content-Length': data.length,
          'Cache-Control': /\.(webp|woff2)$/.test(file) ? 'public, max-age=86400' : 'no-cache',
          Vary: 'Accept-Encoding',
        })
        res.end(data)
      } catch {
        if (!res.headersSent) fail(500)
        else res.destroy()
      }
    },
  )
  app.on('close', intake.close)
  app.maxConnections = 128
  return app
}
if (import.meta.main) {
  const port = Number(process.env.PORT || 4173)
  server().listen(port, '127.0.0.1', () => console.log('Listening at http://127.0.0.1:' + port))
}
