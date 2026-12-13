import { parseHTML } from 'linkedom'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'
const files = readdirSync('dist', { recursive: true, encoding: 'utf8' })
const pages = files.filter((p) => p.endsWith('.html'))
const sitemap = readFileSync('dist/sitemap.xml', 'utf8')
const titles = new Set(),
  descriptions = new Set()
let count = 0
for (const page of pages) {
  const { document: d } = parseHTML(readFileSync('dist/' + page, 'utf8'))
  const path = '/' + page.replace(/\/?index\.html$/, '')
  assert.ok(sitemap.includes('<loc>https://www.atozclosets.com' + path + '</loc>'))
  titles.add(d.title)
  descriptions.add(d.querySelector('meta[name=description]')?.getAttribute('content'))
  assert.equal(d.querySelectorAll('h1').length, 1)
  for (const el of d.querySelectorAll('[href],[src],[srcset],[action],[data-image]')) {
    for (const href of ['href', 'src', 'action', 'data-image', 'srcset'].flatMap(
      (a) =>
        el
          .getAttribute(a)
          ?.split(',')
          .map((v) => v.trim().split(' ')[0]) || [],
    )) {
      if (href.startsWith('#')) {
        assert.ok(d.getElementById(href.slice(1)))
        continue
      }
      if (/^(mailto:|tel:|https:)/.test(href)) {
        if (el.matches('link[rel=canonical]')) {
          assert.equal(href, 'https://www.atozclosets.com' + path)
          continue
        }
        assert.equal(el.localName, 'a')
        continue
      }
      assert.match(href, /^\/(?!\/)/)
      if (href === '/api/consultation') continue
      const file = 'dist' + href.split('?')[0]
      assert.ok(
        existsSync(file) && (!el.matches('a') || existsSync(file + '/index.html')),
        page + ' links to ' + file,
      )
      count++
    }
  }
}
assert.equal(titles.size, 11)
assert.equal(descriptions.size, 11)
console.log(pages.length, 'unique pages and', count, 'internal references checked')
