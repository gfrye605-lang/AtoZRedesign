import { parseHTML } from 'linkedom'
import { copyFileSync, mkdirSync, readFileSync, writeFileSync, lstatSync } from 'node:fs'
import { dirname } from 'node:path'
import { layout, type Page } from '../layouts/base.ts'
import { link } from '../components/ui.ts'
import { picture } from '../utils/html.ts'
import { previewBase, previewUrl, previewPolicy } from './config.ts'

// Static replacements have no form fields, endpoints or consultation script.
const replacements: Record<string, Page> = {
  '/free-consultation': {
    title: 'Consultation preview',
    description: 'Consultation requests are disabled in this unofficial design preview.',
    body: `<section class="wrap block pair"><div><div class="label">Design preview</div>
  <h1>Free consultation</h1><p>Consultation requests are disabled here. The form is available only as a local simulation with sample data. This preview cannot book appointments or send messages.</p>
  <div class="row">${link('/process', 'How it works')}${link('/gallery', 'View gallery')}</div></div>
  ${picture(5, 'Gray fitted closet with drawers and hanging rails', '(max-width:900px) 88vw, 44vw', true)}</section>`,
  },
  '/privacy': {
    title: 'Preview privacy',
    description: 'How browsing works on the unofficial static design preview.',
    body: `<section class="wrap block copy"><h1>Preview privacy</h1>
  <h2>Browsing the design</h2><p>This unofficial preview uses local images and fonts. There are no analytics scripts or tracking cookies. Gallery searches stay in your browser. The selected category appears in the page address and may be saved in browser history.</p>
  <h2>Hosting and requests</h2><p>GitHub Pages may log visitor IP addresses for security. Consultation submissions are disabled. The form is available only as a local simulation.</p></section>`,
  },
}
function render(path: string, page: Page, base: string, assets: Set<string>) {
  const { document } = parseHTML(layout(path, replacements[path] ?? page))
  const { head, body } = document
  for (const element of document.querySelectorAll(
    'link[rel="canonical"], meta[property^="og:"],script[type="application/ld+json"],a[href^="tel:"],a[href^="mailto:"],footer .columns>div:last-child',
  ))
    element.remove()
  document.title = 'Unofficial design preview · ' + document.title
  head
    .querySelector('meta[charset]')!
    .insertAdjacentHTML(
      'afterend',
      `<meta name="robots" content="noindex, nofollow, noarchive"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="${previewPolicy}">`,
    )
  body
    .querySelector('header')!
    .insertAdjacentHTML(
      'beforebegin',
      '<aside class="preview-notice">Unofficial design preview <span>·</span> Consultation requests disabled</aside>',
    )
  for (const cta of document.querySelectorAll('a[href="/free-consultation"]')) {
    if (cta.firstChild?.nodeType === 3) cta.firstChild.textContent = 'Consultation info'
  }
  if (path === '/process')
    document.querySelector('.step p')!.textContent =
      'A consultation begins with a conversation about which spaces you want to change, from a small reach-in closet to an entire garage.'
  for (const element of document.querySelectorAll('[href],[src],[data-image],[srcset]')) {
    for (const attr of ['href', 'src', 'data-image', 'srcset']) {
      const value = element.getAttribute(attr)
      if (!value) continue
      const route = element.localName === 'a'
      const candidates = attr === 'srcset' ? value.split(',') : [value]
      element.setAttribute(
        attr,
        candidates
          .map((candidate) => {
            const [ref, ...descriptor] = candidate.trim().split(/\s+/)
            const target = previewUrl(base, ref, route)
            if (!route) assets.add(ref.slice(1))
            return [target, ...descriptor].join(' ')
          })
          .join(', '),
      )
    }
  }
  return document.toString()
}
export function buildPreview(pages: Record<string, Page>) {
  const base = previewBase(process.env.PAGES_BASE_PATH)
  const assets = new Set<string>()
  for (const [path, page] of Object.entries(pages)) {
    mkdirSync('dist' + path, { recursive: true })
    writeFileSync('dist' + path + '/index.html', render(path, page, base, assets))
  }
  const css = readFileSync('src/styles/site.css', 'utf8').replace(
    /url\((['"]?)(\/[^)'"]+)\1\)/g,
    (_, quote, ref) => {
      assets.add(ref.slice(1))
      return `url("${previewUrl(base, ref)}")`
    },
  )
  writeFileSync('dist/site.css', css + '\n' + readFileSync('src/preview/notice.css', 'utf8'))
  writeFileSync('dist/robots.txt', 'User-agent: *\nDisallow: /\n')
  for (const font of ['newsreader', 'dm-sans']) assets.add('fonts/' + font + '-LICENSE.txt')
  for (const asset of assets) {
    if (asset === 'site.css') continue
    if (
      !/^(?:mark\.svg|(?:menu|home|library)\.js|fonts\/(?:(?:newsreader|italic|dm-sans)\.woff2|(?:newsreader|dm-sans)-LICENSE\.txt)|images\/\d+(?:-sm|-medium|-portrait)?\.webp)$/.test(
        asset,
      )
    )
      throw new Error('Unexpected preview asset: ' + asset)
    const source = (asset.endsWith('.js') ? 'src/components/' : 'public/') + asset
    if (!lstatSync(source).isFile()) throw new Error('Preview assets must be regular files')
    mkdirSync(dirname('dist/' + asset), { recursive: true })
    copyFileSync(source, 'dist/' + asset)
  }
  console.log('Built', Object.keys(pages).length, 'static pages under', base)
}
