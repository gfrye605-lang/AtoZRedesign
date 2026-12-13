import { book, collections, icon, phone, mail } from '../components/ui.ts'
import { esc } from '../utils/html.ts'
export type Page = { title: string; description: string; body: string; script?: string }
export const origin = 'https://www.atozclosets.com'
const brand = `<a href="/" class="brand" aria-label="A to Z Closets home"><img width="46" height="46" src="/mark.svg" alt=""><span>A <em>to</em> Z<small>Closets</small></span></a>`
const nav = [
  ['/', 'Home'],
  ['/process', 'Our Process'],
  ['/gallery', 'Gallery'],
  ['/catalog', 'Catalog'],
  ['/about-us', 'About Us'],
]
const links = (items: string[][]) =>
  items.map(([url, label]) => `<a href="${url}">${label}</a>`).join('')
const sublinks = collections.map(([url, label]) => [url, label])
const footer = `<footer><div class="wrap"><div class="columns"><div>${brand}<p>Based in Queen Creek, Arizona<br>Serving the Phoenix metro area</p><small>Licensed, bonded &amp; insured · ROC 332743</small></div><div><strong>Explore</strong>${links(nav.slice(1))}<a href="/free-consultation">Free consultation</a></div><div><strong>Catalog</strong>${links(sublinks)}</div><div><strong>Juan &amp; Ranay Toledo</strong>${phone}${mail}<div class="row"><a href="https://www.facebook.com/atozclosets/">Facebook</a><a href="https://pinterest.com/atozclosets/">Pinterest</a></div></div></div>
<div class="legal"><span>© ${new Date().getUTCFullYear()} A to Z Closets</span><a href="/privacy">Privacy</a><a href="#top">Back to top ↑</a></div></div></footer>`

export function layout(path: string, page: Page) {
  const title = esc(page.title + ' | A to Z Closets'),
    description = esc(page.description),
    url = origin + path
  const active = (u: string) => (path === u ? 'aria-current="page"' : '')
  const menu = nav
    .map(([u, label]) =>
      u === '/catalog'
        ? `<div class="catalog-nav"><a href="/catalog" ${active(u)}>${label}</a><button aria-label="Catalog categories" aria-controls="categories" aria-expanded="false">${icon('down')}</button><div id="categories" hidden>${links(sublinks)}</div></div>`
        : `<a href="${u}" ${active(u)}>${label}</a>`,
    )
    .join('')
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    name: 'A to Z Closets',
    url: origin,
    telephone: '+14806881256',
    areaServed: 'Phoenix metropolitan area',
    image: origin + '/images/1.webp',
  }
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${description}"><link rel="canonical" href="${url}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:image" content="${origin}/images/1.webp">
<link rel="icon" href="/mark.svg"><link rel="preload" href="/fonts/newsreader.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/site.css">
<script type="application/ld+json">${JSON.stringify(schema)}</script><script defer src="/menu.js"></script>${page.script ? `<script defer src="/${page.script}.js"></script>` : ''}</head>
<body id="top"><a class="skip" href="#main">Skip to content</a><header><div class="wrap bar">${brand}
<button class="mobile" aria-label="Menu" aria-controls="primary" aria-expanded="false">${icon('menu')}${icon('close')}</button>
<nav id="primary" aria-label="Main">${menu}<div class="mobile-contact">${phone}${book()}</div></nav>
<div class="actions">${phone}${book('Free Consultation')}</div></div></header>
<main id="main">${page.body}
${path === '/free-consultation' ? '' : `<section class="cta"><div class="wrap"><div><div class="label">Free design consultation</div><h2>Let’s plan your space.</h2></div>${book()}</div></section>`}</main>${footer}</body></html>`
}
