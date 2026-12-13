import test from 'node:test'
import assert from 'node:assert/strict'
import { requestSchema } from '../../src/api/intake.ts'
import { esc } from '../../src/utils/html.ts'
import fixture from '../../content/demo.json' with { type: 'json' }
test('encode untrusted text for HTML and quoted attributes', () =>
  assert.equal(esc(`<&"'>`), '&lt;&amp;&quot;&#39;&gt;'))
test('only canonical fixtures with bounded counters pass', () => {
  const base = { space: 'Garage', token: '0'.repeat(64), counter: 0 }
  for (const space of fixture.spaces) assert.ok(requestSchema.safeParse({ ...base, space }).success)
  for (const field of [
    { space: ' Garage' },
    { space: 'Garage\n' },
    { counter: '1' },
    { counter: -1 },
    { counter: 65536 },
    { counter: 1.1 },
    { token: 'x' },
    { token: 'f'.repeat(65) },
    { address: 'example' },
  ])
    assert.ok(!requestSchema.safeParse({ ...base, ...field }).success)
})
