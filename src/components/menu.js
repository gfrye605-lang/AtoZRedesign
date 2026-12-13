const toggle = document.querySelector('.mobile')
const categories = document.querySelector('#categories')
const more = categories.previousElementSibling
const primary = document.querySelector('#primary')
function expand(button, opened) {
  button.setAttribute('aria-expanded', String(opened))
  if (button === more) categories.hidden = !opened
  else {
    primary.classList.toggle('open', opened)
    expand(more, false)
  }
}
for (const control of [toggle, more])
  control.onclick = () => expand(control, control.getAttribute('aria-expanded') !== 'true')
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return
  if (!categories.hidden) {
    expand(more, false)
    more.focus()
  } else if (primary.classList.contains('open')) {
    expand(toggle, false)
    toggle.focus()
  }
})
for (const event of ['click', 'focusin'])
  document.addEventListener(event, (e) => {
    if (!categories.parentElement.contains(e.target)) expand(more, false)
    if (!primary.contains(e.target) && !toggle.contains(e.target)) expand(toggle, false)
  })
window.matchMedia('(max-width: 900px)').addEventListener('change', () => expand(toggle, false))
