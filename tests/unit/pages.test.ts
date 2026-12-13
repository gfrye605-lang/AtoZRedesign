import assert from 'node:assert/strict'
import test from 'node:test'
import { previewBase, previewUrl } from '../../src/preview/config.ts'
test('project paths stay under the selected base with slashes before query strings', () => {
  assert.equal(previewBase(), '/AtoZRedesign/')
  const base = previewBase('/review/design-2/')
  assert.equal(previewUrl(base, '/', true), base)
  assert.equal(
    previewUrl(base, '/gallery?room=Wall%20beds', true),
    base + 'gallery/?room=Wall%20beds',
  )
  assert.equal(previewUrl(base, '/images/1.webp'), base + 'images/1.webp')
  assert.equal(previewUrl(base, '#main', true), '#main')
})
test('reject malformed or external deployment paths', () => {
  for (const value of [
    '',
    '/',
    '/bad',
    '//example.invalid/',
    '/../',
    '/a/?q',
    '/a/%2e/',
    'https://example.invalid/',
  ])
    assert.throws(() => previewBase(value))
  for (const value of [
    '//example.invalid',
    '/../index.html',
    'https://example.invalid/',
    '/x%2fy',
    'mailto:example@example.invalid',
  ])
    assert.throws(() => previewUrl(previewBase(), value))
})
