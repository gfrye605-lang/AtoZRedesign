const chips = [...document.querySelectorAll('.filters button')]
const results = document.querySelector('.results span')
const clear = document.querySelector('#clear')
const input = document.querySelector('input[type=search]')
const tiles = [...document.querySelectorAll('.item')]
const room = new URLSearchParams(location.search).get('room')
let selected = chips.find((c) => c.textContent === room) || chips[0]
let visible = tiles
const normalize = (value) => value.toLowerCase().replace(/[^a-z0-9]/g, '')
function filter() {
  for (const chip of chips) chip.setAttribute('aria-pressed', String(chip === selected))
  const words = input.value.split(/\s+/).map(normalize)
  visible = tiles.filter((tile) => {
    const text = normalize(tile.textContent)
    tile.hidden =
      (selected !== chips[0] && tile.dataset.group !== selected.textContent) ||
      !words.every((word) => text.includes(word))
    return !tile.hidden
  })
  results.textContent = visible.length
    ? visible.length + (visible.length === 1 ? ' result' : ' results')
    : 'No matches. Try a different search.'
  clear.hidden = selected === chips[0] && !input.value
}
function choose(chip) {
  selected = chip
  const path =
    location.pathname + (chip === chips[0] ? '' : '?room=' + encodeURIComponent(chip.textContent))
  history.replaceState(null, '', path)
  filter()
}
clear.onclick = () => {
  input.value = ''
  choose(chips[0])
  input.focus()
}
chips.forEach((c) => (c.onclick = () => choose(c)))
input.oninput = filter
filter()
const viewer = document.querySelector('dialog')
let index = 0
function show(i) {
  index = (i + visible.length) % visible.length
  const tile = visible[index]
  const full = document.querySelector('#full')
  full.alt = tile.querySelector('img').alt
  full.src = tile.dataset.image
  document.querySelector('#title').textContent =
    index + 1 + ' / ' + visible.length + ' · ' + full.alt
  if (!viewer.open) viewer.showModal()
}
tiles.forEach((t) => (t.onclick = () => show(visible.indexOf(t))))
viewer
  .querySelectorAll('[data-step]')
  .forEach((b) => (b.onclick = () => show(index + Number(b.dataset.step))))
document.querySelector('#dismiss').onclick = () => viewer.close()
viewer.onclick = (e) => {
  if (e.target === viewer) viewer.close()
}
viewer.onkeydown = (e) => {
  if (e.key === 'ArrowLeft') show(index - 1)
  if (e.key === 'ArrowRight') show(index + 1)
}
