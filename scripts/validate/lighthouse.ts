import { mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { once } from 'node:events'
import { server } from '../../src/api/server.ts'
const app = server()
app.listen(0, '127.0.0.1')
await once(app, 'listening')
const addr = app.address()
if (!addr || typeof addr !== 'object') throw Error('No local address')
const origin = 'http://127.0.0.1:' + addr.port
const dir = mkdtempSync(join(tmpdir(), 'atoz-audit-'))
const results = []
try {
  const { promisify } = await import('node:util')
  const { execFile } = await import('node:child_process')
  const run = promisify(execFile)
  for (const route of ['/', '/gallery', '/free-consultation']) {
    const file = join(dir, 'report.json')
    await run(
      'node_modules/.bin/lighthouse',
      [
        origin + route,
        '--chrome-flags=--headless --no-sandbox --disable-dev-shm-usage',
        '--quiet',
        '--output=json',
        '--output-path=' + file,
        '--only-categories=performance,accessibility,best-practices,seo',
      ],
      { timeout: 120000 },
    )
    const { categories, audits, lighthouseVersion } = JSON.parse(readFileSync(file, 'utf8'))
    const scores = ['performance', 'accessibility', 'best-practices', 'seo'].map((c) =>
      Math.round(100 * categories[c].score),
    )
    const data = {
      route,
      lighthouseVersion,
      scores,
      lcpMs: Math.round(audits['largest-contentful-paint'].numericValue),
      cls: audits['cumulative-layout-shift'].numericValue,
      tbtMs: audits['total-blocking-time'].numericValue,
    }
    console.log(JSON.stringify(data))
    results.push(data)
    if (scores.slice(1).some((n) => n < 95)) process.exitCode = 1
    if (scores[0] < 95 || data.lcpMs > 2500 || data.cls > 0.1)
      console.warn('::warning::Review lab performance for ' + route)
  }
  writeFileSync('reports/lighthouse.json', JSON.stringify(results, null, 2) + '\n')
} finally {
  app.close()
  rmSync(dir, { recursive: true, force: true })
}
