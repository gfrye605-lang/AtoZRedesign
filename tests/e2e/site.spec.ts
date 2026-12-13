import { test, expect } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
import { loopback } from '../../playwright.config.ts'
const allowed = (url: string) => new URL(url).origin === loopback
let failures: string[]
test.beforeEach(async ({ context, page, baseURL }) => {
  expect(baseURL).toBe('http://127.0.0.1:4189')
  failures = []
  await context.route('**/*', (route) => {
    const req = route.request()
    if (!allowed(req.url()) || req.redirectedFrom()) {
      failures.push('outbound or redirected request blocked')
      return route.abort('blockedbyclient')
    }
    return route.continue()
  })
  await context.routeWebSocket('**/*', (ws) => ws.close())
  page.on('pageerror', () => failures.push('page error'))
  page.on('console', (m) => {
    if (m.type() === 'error') failures.push('console error')
  })
  page.on('response', (r) => {
    if (!r.ok()) failures.push(String(r.status()))
  })
  page.on('requestfailed', (r) => {
    if (r.failure()?.errorText !== 'net::ERR_ABORTED') failures.push('failed asset')
  })
})
test.afterEach(() => expect(failures).toEqual([]))
test('external hosts, lookalikes, alternate ports and protocols never pass local policy', () => {
  for (const u of [
    'https://www.atozclosets.com/free-consultation',
    'https://ww.atozclosets.com/',
    'http://127.0.0.1:4190',
    'https://127.0.0.1:4189',
    'http://127.0.0.1:4189@example.invalid',
  ])
    expect(allowed(u)).toBeFalsy()
})
const routes = [
  '',
  'gallery',
  'catalog',
  'about-us',
  'process',
  'free-consultation',
  'privacy',
  'accessories',
  'color',
  'drawer-door-styles',
  'hardware',
]
for (const path of routes)
  test('layout, images and axe /' + path, async ({ page }) => {
    await page.goto('/' + path)
    await page.evaluate(() => document.fonts.ready)
    for (const width of [375, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      )
    }
    await page.setViewportSize({ width: 1440, height: 960 })
    // A viewport change can cancel an in-flight srcset decode. Let the final
    // candidate settle, then verify completion, intrinsic size AND decoding.
    await page.evaluate(async () => {
      for (const image of document.images)
        if (!image.closest('[hidden],dialog')) image.loading = 'eager'
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      )
    })
    await expect
      .poll(
        () =>
          page.evaluate(() =>
            [...document.images]
              .filter((i) => !i.closest('[hidden],dialog') && (!i.complete || !i.naturalWidth))
              .map((i) => i.currentSrc),
          ),
        { timeout: 30000 },
      )
      .toEqual([])
    await page.evaluate(async () => {
      await Promise.all(
        [...document.images].filter((i) => !i.closest('[hidden],dialog')).map((i) => i.decode()),
      )
    })
    const scan = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(scan.violations.map((v) => [v.id, v.nodes[0].target])).toEqual([])
  })
for (const width of [375, 768, 1024, 1440, 1920])
  test('browse and keyboard navigation ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 920 })
    await page.goto('/')
    await page.keyboard.press('Tab')
    await expect(page.getByText('Skip to content')).toBeFocused()
    await page.getByLabel('Next project').click()
    await expect(page.locator('#caption')).toHaveText('Home library')
    await page.getByLabel('Previous project').click()
    if (width < 901) await page.getByLabel('Menu', { exact: true }).click()
    const menu = page.getByLabel('Catalog categories')
    await menu.press('Enter')
    await expect(page.locator('#categories')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(menu).toBeFocused()
    await menu.click()
    await page.locator('#categories a').first().click()
    await page.getByRole('searchbox').fill('chino')
    await expect(page.locator('.item:visible')).toHaveCount(1)
    await page.locator('.item:visible').press('Enter')
    await expect(page.locator('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await page.locator('#clear').click()
    await expect(page.locator('.item:visible')).toHaveCount(40)
  })
test('gallery filters, search, empty state and arrow navigation', async ({ page }) => {
  await page.goto('/')
  await page.locator('.spaces-grid a').nth(1).click()
  await expect(page.locator('.item:visible')).toHaveCount(6)
  await page.locator('.item:visible').first().click()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('#title')).toContainText('2 / 6')
  await page.keyboard.press('Escape')
  await page.getByRole('searchbox').fill('zz-zz')
  await expect(page.getByRole('status')).toContainText('No matches')
  await page.locator('#clear').click()
  await expect(page.locator('.item:visible')).toHaveCount(100)
})
for (const width of [375, 1440])
  test('synthetic form on loopback ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 880 })
    const sent: string[] = []
    page.on('request', (req) => {
      if (req.method() === 'POST') sent.push(req.postData() || '')
    })
    await page.goto('/free-consultation')
    const send = page.locator('form button')
    await send.click()
    expect(sent).toHaveLength(0)
    await page.locator('select').selectOption(width === 375 ? 'Garage' : 'Office')
    await send.click()
    await expect(page.getByRole('status')).toContainText('Sample accepted', { timeout: 15000 })
    expect(sent).toHaveLength(2)
    expect(Object.keys(JSON.parse(sent[1])).sort()).toEqual(['counter', 'space', 'token'])
    expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0)
  })
test('unconfirmed mock response never claims success', async ({ page }) => {
  await page.route(loopback + '/api/consultation', (route) =>
    route.fulfill({ json: { accepted: false } }),
  )
  await page.goto('/free-consultation')
  await page.locator('select').selectOption('Pantry')
  await page.locator('form button').click()
  await expect(page.getByRole('status')).toContainText('could not confirm', { timeout: 15000 })
})
