import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parseHTML } from 'linkedom'
import { chromium } from '@playwright/test'
import { base, documents, files, serve } from './pages-server.ts'

const read = (path: string) => readFileSync('dist/' + path, 'utf8')
const referenced = new Set([
  'robots.txt',
  'fonts/newsreader-LICENSE.txt',
  'fonts/dm-sans-LICENSE.txt',
])
const links = new Set<string>()
const asset = (ref: string) => {
  assert.ok(ref.startsWith(base), 'Outside mount: ' + ref)
  const file = ref.slice(base.length)
  assert.ok(files.has(file), 'Missing asset: ' + ref)
  referenced.add(file)
}
for (const doc of documents) {
  const raw = read(doc)
  assert.doesNotMatch(raw, /atozclosets\.com|\/api\/|mailto:|tel:|consultation\.js/i)
  const { document: d } = parseHTML(raw)
  assert.ok(d.querySelector('.preview-notice')?.textContent.includes('Unofficial design preview'))
  assert.match(d.querySelector('meta[name=robots]')?.getAttribute('content') ?? '', /\bnoindex\b/)
  const policy =
    d.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content') ?? ''
  assert.match(policy, /form-action 'none'/)
  assert.match(policy, /connect-src 'none'/)
  assert.equal(
    d.querySelectorAll('form,[formaction],iframe,script:not([src]),base,object').length,
    0,
  )
  assert.equal(d.querySelectorAll('h1').length, 1)
  if (doc.startsWith('free-consultation/')) {
    assert.equal(d.querySelectorAll('input,select,textarea,main button').length, 0)
    assert.match(raw, /only as a local simulation/)
  }
  for (const element of d.querySelectorAll('[href],[src],[srcset],[data-image]')) {
    for (const attr of ['href', 'src', 'srcset', 'data-image']) {
      const value = element.getAttribute(attr)
      if (!value) continue
      if (element.localName === 'a' && attr === 'href') {
        if (value.startsWith('#')) {
          assert.ok(d.getElementById(value.slice(1)))
          continue
        }
        assert.ok(value.startsWith(base), 'Unscoped link: ' + value)
        const relative = value.slice(base.length).split(/[?#]/)[0]
        assert.ok(documents.includes(relative + 'index.html'), 'Missing route: ' + value)
        links.add(value)
      } else if (attr === 'srcset') {
        for (const candidate of value.split(',')) asset(candidate.trim().split(/\s+/)[0])
      } else asset(value)
    }
  }
}
assert.equal(read('robots.txt'), 'User-agent: *\nDisallow: /\n')
for (const ref of read('site.css').matchAll(/url\(\s*['"]?([^)'"]+)['"]?\s*\)/g)) asset(ref[1])
for (const path of files) {
  if (path.endsWith('.js'))
    assert.doesNotMatch(
      read(path),
      /fetch\s*\(|\/api\/|https?:\/\/|sendBeacon|XMLHttpRequest|WebSocket/,
    )
  if (!documents.includes(path)) assert.ok(referenced.has(path), 'Unreferenced asset: ' + path)
}
const { server, origin } = await serve()
const mount = origin + base
const errors: string[] = []
try {
  // Exercise every artifact file and every distinct route, including category queries.
  for (const path of [...Array.from(files, (file) => base + file), ...links]) {
    const url = new URL(path, origin)
    assert.equal(url.origin, origin)
    assert.ok(url.pathname.startsWith(base))
    const res = await fetch(url, { redirect: 'error' })
    assert.equal(res.status, 200, path)
    assert.ok((await res.arrayBuffer()).byteLength > 0)
  }
  assert.equal((await fetch(origin + '/')).status, 404)
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  try {
    const context = await browser.newContext({ serviceWorkers: 'block' })
    await context.route('**/*', (route) => {
      if (route.request().method() === 'GET' && route.request().url().startsWith(mount))
        return route.continue()
      errors.push('Blocked a non-local or non-GET request')
      return route.abort()
    })
    await context.routeWebSocket('**/*', (ws) => {
      errors.push('Unexpected websocket')
      return ws.close()
    })
    const page = await context.newPage()
    page.setDefaultTimeout(10000)
    page.on('pageerror', () => errors.push('Browser script error'))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push('Browser console error')
    })
    page.on('response', (r) => {
      if (!r.ok()) errors.push('Unexpected status ' + r.status())
    })
    for (const doc of documents) {
      const url = mount + doc.slice(0, -'index.html'.length)
      const response = await page.goto(url)
      assert.equal(response?.status(), 200)
      await page.evaluate(() => document.fonts.ready)
      assert.ok(await page.locator('.preview-notice').isVisible())
      assert.ok(
        await page.evaluate(() => [...document.fonts].some((font) => font.status === 'loaded')),
      )
      assert.equal(await page.locator('form').count(), 0)
    }
    await page.setViewportSize({ width: 375, height: 844 })
    await page.goto(mount)
    await page.getByLabel('Next project').click()
    await page.locator('.scene:not([hidden]) img').evaluate(async (img: HTMLImageElement) => {
      await img.decode()
    })
    await page.getByRole('button', { name: 'Menu', exact: true }).click()
    await page.getByLabel('Catalog categories').click()
    await page.locator('#categories a').first().click()
    assert.equal(page.url(), mount + 'color/')
    await page.getByRole('searchbox').fill('Chino')
    await page.locator('.item:visible').click()
    await page.locator('#full').evaluate(async (img: HTMLImageElement) => {
      await img.decode()
    })
    await page.keyboard.press('Escape')
    await page.locator('header .brand').click()
    await page.locator('.spaces-grid a').nth(1).click()
    assert.equal(page.url(), mount + 'gallery/?room=Pantries')
    await page.locator('.filters button').getByText('Closets', { exact: true }).click()
    assert.equal(page.url(), mount + 'gallery/?room=Closets')
    await page.reload()
    assert.equal(await page.locator('.filters [aria-pressed=true]').textContent(), 'Closets')
    await page.locator('.actions a').click()
    assert.equal(page.url(), mount + 'free-consultation/')
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
} finally {
  server.close()
}
console.log(
  'Static mount verified:',
  base,
  documents.length,
  'pages,',
  files.size,
  'files,',
  links.size,
  'distinct internal links',
)
