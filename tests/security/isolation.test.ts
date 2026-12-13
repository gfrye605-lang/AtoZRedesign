import test from 'node:test'
import assert from 'node:assert/strict'
import { simulationAllowed } from '../../src/api/policy.ts'
import { fixture } from '../integration/harness.ts'
import { readFileSync } from 'node:fs'

test('only loopback simulation is permitted even with apparent production settings', () => {
  assert.equal(simulationAllowed({}, '127.0.0.1'), true)
  for (const ip of [undefined, '::1', '10.0.0.1', '127.0.0.1.example.invalid'])
    assert.equal(simulationAllowed({}, ip), false)
  for (const env of [
    { NODE_ENV: 'production' },
    { NODE_ENV: 'staging' },
    { CONSULTATION_MODE: 'live' },
    { CONSULTATION_MODE: '' },
    { CONSULTATION_ENDPOINT: 'https://example.invalid' },
    { CONSULTATION_MODE: 'production', CONSULTATION_ENDPOINT: 'https://example.invalid' },
  ])
    assert.equal(simulationAllowed(env, '127.0.0.1'), false)
})
test('mode changes after a challenge fail closed with no outgoing fetch', async (t) => {
  const { post, example, origin } = await fixture(t)
  const prior = process.env.CONSULTATION_MODE
  const payload = await example()
  const real = globalThis.fetch
  const requests: string[] = []
  t.mock.method(globalThis, 'fetch', (url: string, opts: RequestInit) => {
    requests.push(url)
    if (new URL(url).origin !== origin) throw Error('Blocked external origin')
    return real(url, { ...opts, redirect: 'error' })
  })
  try {
    for (const mode of ['production', 'disabled', 'invalid', '']) {
      process.env.CONSULTATION_MODE = mode
      assert.equal((await post()).status, 403)
      assert.equal((await post(payload, 'consultation')).status, 403)
    }
    assert.equal(requests.length, 8)
  } finally {
    if (prior === undefined) delete process.env.CONSULTATION_MODE
    else process.env.CONSULTATION_MODE = prior
  }
})
test('only relative demo endpoints in the built form and no external client transport', () => {
  const html = readFileSync('dist/free-consultation/index.html', 'utf8')
  assert.match(html, /method="post" action="\/api\/consultation"/)
  assert.doesNotMatch(html, /formaction=|<base /i)
  const js = readFileSync('dist/consultation.js', 'utf8')
  assert.doesNotMatch(
    js,
    /https?:\/\/|sendBeacon|XMLHttpRequest|WebSocket|localStorage|sessionStorage/,
  )
  assert.match(js, /redirect: 'error'/)
})
