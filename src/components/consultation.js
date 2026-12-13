const localDemo = location.protocol === 'http:' && location.hostname === '127.0.0.1'
const form = document.querySelector('#consult')
const submit = form.querySelector('button')
const message = form.querySelector('[role=status]')
const select = form.querySelector('select')
// Keep raw controls out of the request. The server accepts only preset examples.
const presets = [...select.options].map((o) => o.value)
async function proof(token) {
  const enc = new TextEncoder()
  for (let i = 0; i < 65536; i++) {
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(token + ':' + i)))
    if (hash[0] === 0 && hash[1] < 64) return i
  }
  throw new Error()
}
async function post(route, data) {
  if (!localDemo || !['challenge', 'consultation'].includes(route)) throw new Error()
  const response = await fetch('/api/' + route, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'omit',
    redirect: 'error',
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error(String(response.status))
  return response.json()
}
submit.disabled = !localDemo
if (!localDemo) message.textContent = 'Sample requests are available only in local review.'
form.onsubmit = async (event) => {
  event.preventDefault()
  if (submit.disabled || !form.reportValidity()) return
  const space = presets[select.selectedIndex]
  submit.disabled = true
  select.disabled = true
  message.textContent = 'Checking sample request…'
  try {
    const { token } = await post('challenge', {})
    const result = await post('consultation', { token, counter: await proof(token), space })
    if (result.accepted !== true || result.mode !== 'demo') throw new Error()
    message.textContent = 'Sample accepted by the demo. No appointment or email was created.'
  } catch (error) {
    message.textContent =
      error.message === '409'
        ? 'That example was already received. Choose another space or wait two minutes.'
        : error.message === '429'
          ? 'Too many attempts. Wait one minute and try again.'
          : 'The demo could not confirm your request. Try again later.'
  } finally {
    submit.disabled = false
    select.disabled = false
  }
}
