import { fixture } from '../integration/harness.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
test('origin, fetch metadata, challenge, method and content type enforcement', async (t) => {
  const { post, origin, example } = await fixture(t)
  for (const origin of ['', 'null', 'https://cross.invalid'])
    assert.equal((await post({}, 'challenge', { origin })).status, 403)
  assert.equal((await post({}, 'challenge', { 'sec-fetch-site': 'cross-site' })).status, 403)
  assert.equal((await post({}, 'challenge', { 'content-type': 'text/plain' })).status, 415)
  const r = await fetch(origin + '/api/consultation')
  assert.equal(r.status, 405)
  assert.ok(!r.headers.has('access-control-allow-origin'))
  const body = await example()
  assert.equal((await post({ ...body, token: '0'.repeat(64) }, 'consultation')).status, 403)
  if (body.counter > 0)
    assert.equal((await post({ ...body, counter: 0 }, 'consultation')).status, 403)
})
test('reject injections and personal fields without reflecting them', async (t) => {
  const { post, example } = await fixture(t)
  const ok = await example()
  for (const attack of [
    { space: "' OR 1=1 --" },
    { space: '<svg onload=alert(1)>' },
    { space: 'Garage\r\nBcc: visitor@example.invalid' },
    { space: [] },
    { email: 'visitor@example.invalid' },
    { phone: '5550100' },
    { name: 'Sample Visitor' },
  ]) {
    const r = await post({ ...ok, ...attack }, 'consultation')
    assert.equal(r.status, 400)
    assert.deepEqual(await r.json(), { error: 'Request not accepted' })
  }
  for (const bad of ['{"__proto__":{}}', 'null', '{']) assert.equal((await post(bad)).status, 400)
  assert.equal((await post('x'.repeat(1025))).status, 413)
})
test('socket limit ignores spoofed forwarding headers and resets', async (t) => {
  const { post, advance } = await fixture(t)
  for (let i = 0; i < 21; i++)
    assert.equal(
      (await post({}, 'challenge', { 'x-forwarded-for': String(i) })).status,
      i === 20 ? 429 : 200,
    )
  advance(60001)
  assert.equal((await post()).status, 200)
})
test('public allowlist, hardening and redirects', async (t) => {
  const { origin } = await fixture(t)
  for (const path of [
    '/.env',
    '/.git/config',
    '/src/api/server.ts',
    '/content/original.json',
    '/api/admin',
    '/api/consultation?x=1',
    '/..%2fpackage.json',
    '/reports',
  ])
    assert.equal((await fetch(origin + path)).status, 404)
  const r = await fetch(origin + '/blank', { redirect: 'manual' })
  assert.equal(r.status, 308)
  assert.equal(r.headers.get('location'), '/drawer-door-styles')
  assert.match(r.headers.get('content-security-policy') || '', /frame-ancestors 'none'/)
  assert.equal(r.headers.get('referrer-policy'), 'no-referrer')
})
