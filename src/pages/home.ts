import { book, link, controls, icon } from '../components/ui.ts'
import { picture } from '../utils/html.ts'
const slides = [
  [1, 'Walk-in closet', 'Walnut-toned cabinetry and a center island beneath a chandelier'],
  [13, 'Home library', 'Pale wood bookshelves and a rolling ladder above navy cabinets'],
  [137, 'Laundry room', 'White cabinets over front-loading washers'],
  [5, 'Dressing room', 'Gray storage wall with drawers and double hanging rails'],
] as const
const spaces = [
  [5, 'Closets', 'Closets'],
  [6, 'Pantries', 'Pantries'],
  [13, 'Home offices', 'Offices'],
  [145, 'Garages', 'Garages'],
  [137, 'Laundry rooms', 'Laundry'],
  [179, 'Mudrooms', 'Mudrooms'],
  [187, 'Wall beds', 'Wall beds'],
  [178, 'Other spaces', 'Other'],
] as const
export const home = {
  title: 'Custom Closets & Home Storage in Phoenix, AZ',
  description:
    'Plan a custom closet, pantry, garage or home office with A to Z Closets, a family-owned design and installation team based in Queen Creek, Arizona.',
  script: 'home',
  body: `<section class="hero" aria-label="Featured installations">
 ${slides.map(([id, title, alt], i) => `<div class="scene" data-title="${title}" ${i ? 'hidden' : ''}><picture><source media="(max-width: 620px)" srcset="/images/${id}-portrait.webp">${picture(id, alt, '100vw', !i)}</picture></div>`).join('')}
 <div class="wrap stage">
 <div class="pitch"><div class="label">Queen Creek, Arizona</div>
 <h1>Custom closets,<br><em>made for you.</em></h1>
 <p>Family-owned design and installation of custom closets and storage throughout the Phoenix metro area.</p>
 <div class="row">${book('Book a Free Consultation')}${link('/gallery', 'View Gallery')}</div></div>
 <div class="rail"><div class="count"><span id="position">01</span><span id="track" data-index="0"></span>04</div>
 <div class="row"><span id="caption" aria-live="polite">Walk-in closet</span>${controls('project')}</div></div></div></section>
 <section class="wrap block spaces"><div class="heading"><h2>Spaces we design</h2>${link('/gallery', 'Explore all projects')}</div>
 <div class="spaces-grid">${spaces.map(([id, title, filter]) => `<a href="/gallery?room=${encodeURIComponent(filter)}">${picture(id, title)}<span>${title}${icon('diagonal')}</span></a>`).join('')}</div>
 <p>We also design linen closets, entryways, media centers and storage for small or unusually shaped spaces.</p></section>
 <section class="pair wrap block">${picture(161, 'Wood-grain drawers and upper cupboards in a custom closet', '(max-width:720px) 88vw, 44vw')}
 <div><div class="label">Why custom closets?</div><h2>Room for what you use every day.</h2><p>Turn an empty corner into shoe shelves, give longer garments their own rail or put everyday items in an easy-to-reach drawer. We measure your space and design around what you store.</p><p>Choose the finish, handles and accessories that make the room feel like yours.</p><div class="row">${link('/process', 'Our process')}${link('/catalog', 'Browse catalog')}</div></div></section>`,
}
