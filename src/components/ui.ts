import { esc } from '../utils/html.ts'
const paths = {
  arrow: 'M3 12h18m-7-7 7 7-7 7',
  diagonal: 'M5 19 19 5M5 5h14v14',
  down: 'm6 9 6 6 6-6',
  menu: 'M2 8h20M2 16h20',
  close: 'm5 5 14 14M5 19 19 5',
  phone: 'M6 3H3c0 10 8 18 18 18v-5l-5-2-2 2c-3-1-5-3-6-6l2-2-2-5Z',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  zoom: 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
  share: 'M12 15V2M6 8l6-6 6 6M4 12v9h16v-9',
}
export const icon = (key: keyof typeof paths = 'arrow') =>
  `<svg class="i ${key}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`
export const link = (url: string, label: string, style = 'text-link') =>
  `<a class="${style}" href="${esc(url)}">${esc(label)}${icon(style.includes('btn') ? 'diagonal' : 'arrow')}</a>`
export const book = (label = 'Book a free consultation') => link('/free-consultation', label, 'btn')
export const controls = (item: string) =>
  ['Previous', 'Next']
    .map(
      (s, i) =>
        `<button type="button" aria-label="${s} ${item}" class="circle" data-step="${i ? 1 : -1}">${icon()}</button>`,
    )
    .join('')
export const collections = [
  ['/color', 'Colors & finishes', 'Thermally fused laminates, Viva and StyleLite', 47],
  ['/accessories', 'Accessories', 'Organizers, racks, baskets and more', 103],
  ['/hardware', 'Hardware', 'Handles, knobs and hanging rods', 96],
  [
    '/drawer-door-styles',
    'Drawer & door styles',
    'Melamine, thermofoil, solid wood and drawer boxes',
    71,
  ],
] as const
export const phone =
  '<a class="phone" href="tel:+14806881256">' + icon('phone') + '(480) 688-1256</a>'
export const mail = '<a href="mailto:atozclosets@outlook.com">atozclosets@outlook.com</a>'
