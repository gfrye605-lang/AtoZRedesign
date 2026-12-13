import source from '../../content/original.json' with { type: 'json' }
import projects from '../../content/projects.json' with { type: 'json' }
import { picture, esc } from '../utils/html.ts'
import { icon, controls, collections } from '../components/ui.ts'
import type { Page } from '../layouts/base.ts'
type Item = { id: number; name: string; group: string }
const series = (start: number, group: string, names: string) =>
  names.split('|').map((name, i) => ({ id: start + i, group, name }))
const colors = [
  ...series(
    24,
    'Thermally fused',
    'White|Morning Dew|Blackwood|Autumn Leaves|Rain Cloud|Moonlight|Ivory|Canvas|Cocoa Bean|Breakwater|Summer Breeze|Frequency|Haze|River Rock|Shiraz Cherry|White Chocolate|Libretti|Cocoa|Chino|Vintage|Winter Cherry',
  ).map((item) => ({
    ...item,
    name:
      item.name +
      ' · Group ' +
      ([24, 28, 30, 34, 38, 41].includes(item.id)
        ? 1
        : [25, 29, 31, 35, 39, 42].includes(item.id)
          ? 2
          : [26, 32, 36, 40, 43].includes(item.id)
            ? 3
            : 4),
  })),
  ...series(
    45,
    'Viva',
    'After Hours|Tea for Two|Apres Ski|Tete-a-Tete|Casting at 1st Light|Weekend Getaway|Stargazer|Winter Fun!|Sunday Brunch|Sunset Cruise',
  ),
  ...series(
    55,
    'StyleLite high gloss',
    'Alabaster|Lavato Oak|Arctic|Sienna Teak|Carbon|Tierra Elm|Champagne|Metallic Graphite|Metallic Silver',
  ),
]
const doors = [
  ...series(64, 'Melamine', 'Standard · Edge banded on all four sides'),
  ...series(65, 'Thermofoil', 'Italia|Elegante|Aspen|Harmony'),
  ...series(64, 'Thermofoil', 'Contempo'),
  ...series(
    69,
    'Thermofoil',
    'Regal|Portabella · Ivory|Shaker|Shaker Elite|Villa · White, Vintage, Ginger Root, Rustic Cherry & Cocoa Bean|Tuscany · White, Cocoa & Sienna Apple|Portabella · Sienna Apple',
  ),
  ...series(76, 'Solid wood', 'Unity|Lowland|Crownpoint'),
  ...series(79, 'Drawers', 'Russian Baltic birch · Dovetail, undermount soft close'),
]
function products(page: 'accessories' | 'hardware', groups: string[]) {
  return source.pages[page].items
    .map(({ asset: id, title, group }) => {
      const name = title
        .replace(/_(?:web|\d+x\d+)$/i, '')
        .replace(/[-_]/g, ' ')
        .replace(/^(handle|knob|pull)(\d)/, '$1 $2')
        .replace(/(\d)inch/, '$1 inch')
      return { id, name: name[0].toUpperCase() + name.slice(1), group: groups[group] }
    })
    .sort((a, b) => groups.indexOf(a.group) - groups.indexOf(b.group))
}
const items = [
  colors,
  products('accessories', ['Closet', 'Pantry, mudroom & laundry', 'Garage']),
  products('hardware', ['Handles', 'Knobs', 'Rods']),
  doors,
]
function library(title: string, description: string, entries: Item[], gallery = false): Page {
  const groups = ['All', ...new Set(entries.map((i) => i.group))]
  return {
    title,
    description,
    script: 'library',
    body: `<section class="wrap library block">
 ${gallery ? '<div class="label">Our work</div>' : '<a class="back" href="/catalog">← Catalog</a>'}
 <div class="heading"><h1>${title}</h1><label class="search">${icon('search')}<input type="search" aria-label="Search ${title}" placeholder="Search ${gallery ? 'projects' : 'this collection'}" maxlength="80"></label></div>
 <p>${description}</p>
 <div class="filters" role="group" aria-label="Filter by category">${groups.map((g, i) => `<button aria-pressed="${!i}">${esc(g)}</button>`).join('')}</div>
 <div class="results"><span role="status">${entries.length} results</span> <button hidden id="clear">Clear filters</button></div>
 <div class="grid ${gallery ? 'photos' : ''}">${entries.map(({ id, name, group }, i) => `<button class="item" data-group="${esc(group)}" data-image="/images/${id}.webp"><span class="photo">${picture(id, name, gallery ? '(max-width:620px) 88vw, (max-width:900px) 45vw, 30vw' : undefined, i < 3)}${icon('zoom')}</span><span class="detail">${esc(group)}</span><span>${esc(name)}</span></button>`).join('')}</div>
 <dialog aria-label="Image viewer"><div class="viewer"><button class="circle" id="dismiss" aria-label="Close viewer">${icon('close')}</button>
 <img id="full" alt=""><div class="row">${controls('image')}<span id="title" aria-live="polite"></span></div></div></dialog></section>`,
  }
}
export const catalog: Page = {
  title: 'Design catalog',
  description:
    'Explore cabinet finishes, hardware, accessories and styles for custom storage in the Phoenix area.',
  body: `<section class="block wrap"><div class="label">Materials &amp; details</div><h1>Design catalog</h1><div class="categories">${collections.map(([path, title, desc, id]) => `<a class="category" href="${path}">${picture(id, title, '(max-width:620px) 88vw,44vw')}<h2>${title}${icon('arrow')}</h2><p>${desc}</p></a>`).join('')}</div></section>`,
}
const priority = [1, 13, 6, 5, 137, 145, 179, 187, 161]
export const gallery = library(
  'Project gallery',
  'Explore custom storage by room or search for details like shoe shelves and rolling ladders.',
  projects.sort(
    (a, b) => (priority.indexOf(a.id) + 1 || 999) - (priority.indexOf(b.id) + 1 || 999),
  ),
  true,
)
export const collectionsPages = Object.fromEntries(
  collections.map(([path, title], i) => [
    path,
    library(
      title,
      [
        'Compare thermally fused laminates, premium Viva wood textures and two-sided StyleLite high gloss. Confirm colors with a physical sample.',
        'Find closet organizers, pull-out storage for the pantry and laundry room, and wall-mounted garage accessories.',
        'Browse handles, knobs, pulls and hanging rods. Use a product number to find a specific design.',
        'Compare door profiles, solid wood options and drawer construction for your custom storage.',
      ][i],
      items[i],
    ),
  ]),
)
