import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { buildings } from '../src/buildings.js'
import { mkdirSync } from 'node:fs'
mkdirSync('test-results', { recursive: true })
const server = await preview({ preview: { port: 0, host: '127.0.0.1' } })
const browser = await chromium.launch({
  channel: 'chromium',
  headless: true,
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
})
const p = await browser.newPage({ viewport: { width: 1260, height: 800 } })
p.setDefaultTimeout(18000)
const errors = []
p.on('pageerror', (e) => {
  if (!errors.length) console.error(e.stack)
  errors.push(e.message)
})
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 250))
})
const snap = (name) => p.screenshot({ path: 'test-results/inside-' + name + '.jpg', quality: 94 })
const click = (k) =>
  p
    .locator('button[data-action="' + k + '"]')
    .filter({ visible: true })
    .first()
    .click()
try {
  const load = async (city, k) => {
    await p.goto(
      server.resolvedUrls.local[0] + '?playtest=room&lot=0&building=' + k + '&city=' + city + '&hide',
    )
    await p.waitForFunction(() => window.playtest && !document.querySelector('.loading'))
  }
  await load('venice', 'scents')
  await click('places')
  await click('directory')
  await p.waitForTimeout(520)
  await snap('doors')
  await p.keyboard.press('Escape')
  await p.keyboard.press('c')
  await p.keyboard.press('b')
  await p
    .locator('[data-action=goObject]')
    .filter({ hasText: 'Rose perfume' })
    .filter({ visible: true })
    .first()
    .click()
  await click('taste')
  await p.waitForTimeout(764)
  await snap('scent')
  await p.waitForTimeout(2000)
  await p.evaluate(() => playtest.shift(3))
  await p.waitForTimeout(340)
  await snap('night')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.waitForTimeout(460)
  await snap('phone')
  await click('floorGuide')
  await p.waitForTimeout(450)
  await snap('phone-guide')
  await p.keyboard.press('Escape')
  await click('outside')
  await p.waitForSelector('#nightMap')
  await p.setViewportSize({ width: 1260, height: 800 })
  const list = Object.keys(buildings)
  const west = [
    'merchant',
    'palace',
    'church',
    'glass',
    'candles',
    'press',
    'fish',
    'exchange',
    'warehouse',
    'fondaco',
    'lodging',
  ]
  let n = 0,
    worst = 0,
    max = 0
  for (const city of ['damascus', 'venice']) {
    await load(city, city === 'venice' ? 'merchant' : 'weaver')
    for (const k of list.filter((k) => west.includes(k) === (city === 'venice'))) {
      const metrics = await p.evaluate(async (k) => {
        const w = playtest.world
        const one = () => new Promise(requestAnimationFrame)
        let max = 0,
          calls = 0,
          limit = 1
        for (let i = 0; i < limit; i++) {
          w.enter(0, { kind: k, level: i })
          limit = w.room.count
          await one()
          await one()
          const { triangles, rigs } = playtest.snapshot()
          if (!triangles || !w.room.free(w.diagnostics().pos)) throw Error('Invalid ' + k)
          max = Math.max(triangles, max)
          calls = Math.max(w.diagnostics().calls, calls)
        }
        return { max, calls, limit }
      }, k)
      n += metrics.limit
      max = Math.max(max, metrics.max)
      worst = Math.max(worst, metrics.calls)
      assert.deepEqual(errors, [])
    }
  }
  console.log(list.length, 'types', n, 'floors', max, 'peak visible triangles', worst, 'peak calls')
} finally {
  await browser.close()
  await server.close()
}
