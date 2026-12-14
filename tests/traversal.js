import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { mkdirSync } from 'node:fs'

mkdirSync('test-results', { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1120, height: 770 } })
  const errors = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.stack)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text())
      console.error(m.text().slice(0, 340))
    }
  })
  const state = () => page.evaluate(() => playtest.snapshot().motion)
  const snap = (name) => page.screenshot({ path: 'test-results/travel-' + name + '.jpg', quality: 93 })
  const wait = (fn) => page.waitForFunction(fn, null, { timeout: 6600 })
  const key = page.keyboard
  for (const city of ['damascus', 'venice']) {
    console.log(city)
    await page.goto(server.resolvedUrls.local[0] + '?playtest=ladder&seed=443&city=' + city + '&hide&zoom=8')
    await wait(() => window.playtest?.snapshot().calls > 0)
    await page.evaluate(() => {
      const w = playtest.world,
        l = w.map.walk.terrain.ladders[0]
      if (w.nearest() !== -6) throw new Error('No ladder at start')
      playtest.camera({ zoom: 8, yaw: l.facing + Math.PI - 0.66, snap: true })
    })
    await page.waitForTimeout(670)
    await snap(city + '-foot')
    await key.press('e')
    await wait(() => playtest.snapshot().motion.climb > 0.98)
    await page.waitForTimeout(1050)
    await snap(city + '-climb')
    await wait(() => playtest.snapshot().motion.rail < 0)
    assert.ok((await state()).roof >= 0)
    await page.waitForTimeout(350)
    await snap(city + '-roof')
    const saveRoof = await page.evaluate(() => JSON.stringify(playtest.game))
    await key.press('e')
    await wait(() => playtest.snapshot().motion.climb > 0.95)
    await key.down('Shift')
    await wait(() => playtest.snapshot().motion.rail < 0)
    await key.up('Shift')
    assert.equal((await state()).roof, -1)
    console.log('returned to street')
    await page.evaluate(() => {
      const w = playtest.world,
        east = w.map.east
      w.travel(east ? [0, -91.4] : [0, 0], null, 'jump')
      playtest.game.bread = 3
      playtest.game.urban.bag.splice(
        0,
        8,
        'bread',
        'book',
        'silk',
        'flask',
        'perfume',
        'fish',
        'fruit',
        'bowl',
      )
      playtest.camera({ zoom: 7, yaw: east ? 0 : Math.PI - Math.atan2(13, 15), snap: true })
    })
    await page.waitForTimeout(560)
    if (city === 'venice') await key.down('Shift')
    await key.down('w')
    await key.down('Space')
    await wait(() => playtest.snapshot().motion.lift > 1)
    await snap(city + '-leap')
    await wait(() => !!playtest.snapshot().motion.swim)
    await key.up('Space')
    await key.up('Shift')
    await snap(city + '-splash')
    const items = await page.evaluate(() => [playtest.game.bread, playtest.game.urban.bag])
    assert.deepEqual(items, [0, ['flask', 'perfume', 'bowl']])
    const saveWater = await page.evaluate(() => JSON.stringify(playtest.game))
    await page.waitForTimeout(370)
    await snap(city + '-swim')
    await key.up('w')
    await page.waitForTimeout(410)
    await snap(city + '-tread')
    if (city === 'venice') {
      await page.evaluate(() => playtest.camera({ yaw: Math.atan2(-15, -13), snap: true }))
      await key.down('Shift')
      await key.down('w')
    } else await key.down('w')
    await wait(() => playtest.world.nearest() === -9)
    await key.up('w')
    await key.up('Shift')
    await key.press('Space')
    await wait(() => !playtest.snapshot().motion.swim && !playtest.snapshot().motion.haul)
    await page.evaluate(() => playtest.camera({ zoom: 5.7, snap: true }))
    await page.waitForTimeout(540)
    await snap(city + '-drip')
    assert.ok((await state()).wet > 0.8)
    assert.ok(await page.evaluate(() => playtest.world.map.walk.free(playtest.snapshot().pos)))
    console.log('swam to bank, lost perishables and climbed out')
    // This test runs in a disposable Chromium context, with its own saved life.
    for (const [save, location] of [
      [saveWater, city === 'venice' ? 'In the canal' : 'Barada River'],
      [saveRoof, city === 'venice' ? 'Tiled roof' : 'Roof terrace'],
    ]) {
      await page.evaluate((data) => localStorage.setItem('plague-v2-life', data), save)
      await page.goto(server.resolvedUrls.local[0])
      await page.locator('[data-action=continue]').click()
      await page.waitForFunction(
        (text) => document.querySelector('#streetname')?.textContent === text,
        location,
      )
      await page.keyboard.press('Escape')
      await page.locator('[data-action=menu]').click()
      await page.waitForSelector('.titlepage')
      const restored = await page.evaluate(() => JSON.parse(localStorage.getItem('plague-v2-life')))
      assert.deepEqual(restored.urban.traversal, JSON.parse(save).urban.traversal)
      assert.equal(restored.log.length, JSON.parse(save).log.length)
    }
    console.log('restored swimming and rooftop saves')
    assert.deepEqual(errors, [])
  }
} finally {
  await browser.close()
  await server.close()
}
