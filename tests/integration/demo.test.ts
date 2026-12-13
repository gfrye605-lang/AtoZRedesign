import { fixture } from './harness.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
test('atomic acceptance, replay, concurrent duplicates and expiry', async (t) => {
  const { post, example, advance } = await fixture(t)
  const a = await example(),
    b = await example()
  const responses = await Promise.all([post(a, 'consultation'), post(b, 'consultation')])
  assert.deepEqual(responses.map((r) => r.status).sort(), [202, 409])
  assert.deepEqual(await responses.find((r) => r.status === 202)!.json(), {
    mode: 'demo',
    accepted: true,
  })
  assert.equal((await post(a, 'consultation')).status, 403)
  const old = await example()
  advance(120001)
  assert.equal((await post(old, 'consultation')).status, 403)
  assert.equal((await post(await example(), 'consultation')).status, 202)
})
test('upstream rejection and exception cannot report success or leak details', async (t) => {
  for (const status of [503, 500]) {
    const { post, example } = await fixture(t, () => {
      if (status === 500) throw Error('synthetic-internal-detail')
      return false
    })
    const r = await post(await example(), 'consultation')
    assert.equal(r.status, status)
    assert.doesNotMatch(await r.text(), /accepted":true|synthetic-internal|Error:|stack/)
  }
})
test('production blocks plaintext and all demo requests even behind HTTPS', async (t) => {
  const { origin, post } = await fixture(t)
  const prev = process.env.NODE_ENV
  try {
    process.env.NODE_ENV = 'production'
    assert.equal((await fetch(origin)).status, 403)
    const headers = { 'x-forwarded-proto': 'https' }
    const page = await fetch(origin, { headers })
    assert.equal(page.status, 200)
    assert.match(page.headers.get('strict-transport-security') || '', /max-age/)
    assert.equal((await post({}, 'challenge', headers)).status, 403)
  } finally {
    if (prev) process.env.NODE_ENV = prev
    else delete process.env.NODE_ENV
  }
})
