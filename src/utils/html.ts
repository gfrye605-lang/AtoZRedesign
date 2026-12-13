import dimensions from '../../content/dimensions.json' with { type: 'json' }
export function esc(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}
const sizes: Record<string, number[]> = dimensions
export function picture(
  id: number,
  alt: string,
  size = '(max-width:640px) 50vw, 25vw',
  priority = false,
) {
  const base = '/images/' + id
  const [w, h] = sizes[id]
  const small = sizes[id + '-sm']
  const mid = [1, 5, 13, 137, 161].includes(id) ? `${base}-medium.webp 1024w, ` : ''
  return `<img width="${w}" height="${h}" src="${base}.webp" ${small ? `srcset="${base}-sm.webp ${small[0]}w, ${mid}${base}.webp ${w}w" sizes="${size}"` : ''} alt="${esc(alt)}" ${priority ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`
}
