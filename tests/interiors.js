import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
mkdirSync('test-results', { recursive: true })
const server = process.argv[2] ? null : await preview({ preview: { port: 0, host: '127.0.0.1' } })
const base = process.argv[2] ?? server.resolvedUrls.local[0]
const browser = await chromium.launch({
  channel: 'chromium',
  headless: true,
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
})
const errors = []
const page = await browser.newPage({ viewport: { width: 1280, height: 816 }, deviceScaleFactor: 1 })
page.on('pageerror', (e) => {
  console.error(e.stack?.slice(0, 450))
  errors.push(e.message)
})
page.setDefaultTimeout(15500)
const click = (key, i = '') =>
  page
    .locator('button[data-action="' + key + '"]' + (i === '' ? '' : '[data-index="' + i + '"]'))
    .first()
    .click()
const snap = (id) => page.screenshot({ path: 'test-results/inside-' + id + '.jpg', quality: 94 })
const explore = async (name) => {
  await page.keyboard.press('b')
  await page.locator('button[data-action="goObject"]').filter({ hasText: name }).first().click()
  await page.locator('#dialog h2').first().waitFor()
}
const load = async (city, lot, kind) => {
  await page.goto(
    base + '?playtest=room&city=' + city + '&lot=' + lot + '&seed=443&building=' + kind + '&hide',
  )
  await page.waitForFunction(() => window.playtest && !document.querySelector('.loading'))
  await page.waitForTimeout(350)
}
const state = () =>
  page.evaluate(() => ({
    health: playtest.game.health,
    bag: playtest.game.urban.bag,
    coin: playtest.game.coin,
    inside: playtest.game.urban.inside,
    store: playtest.world.room?.store,
    level: playtest.world.room?.level,
    types: playtest.world.room?.sim.loose.map((o) => o.kind),
  }))
try {
  await load('damascus', 4, 'weaver')
  await page.keyboard.press('b')
  await snap('explore')
  await click('close')
  await explore('Treadle loom')
  await click('operate')
  assert.deepEqual((await state()).bag, ['silk'])
  await snap('working')
  await explore('Stairs')
  await click('floor', 1)
  assert.equal((await state()).level, 1)
  await page.keyboard.press('e')
  await click('floor', 0)
  assert.equal((await state()).level, 0)
  await explore('Shop counter')
  const coin = (await state()).coin
  await click('purchase')
  assert.equal((await state()).coin, coin - 3)
  await page.keyboard.press('i')
  await click('packItem', 0)
  await click('setDown')
  await page.waitForTimeout(850)
  assert.ok((await state()).types.includes('silk'))
  await click('outside')
  await click('shutters')
  await click('breach')
  await page.waitForFunction(() => playtest.world.room?.store.broken)
  await page.waitForTimeout(500)
  await snap('broken')
  assert.ok((await state()).types.includes('silk'))
  assert.equal((await state()).store.broken, true)
  console.log('Loom, stairs, trade, physics, window and return passed')
  await load('venice', 37, 'scents')
  await explore('Rose perfume')
  await click('taste')
  await explore('Rose perfume')
  await click('take')
  assert.deepEqual((await state()).bag, ['perfume'])
  await page.keyboard.press('i')
  await click('packItem', 0)
  await click('toss')
  await page.waitForTimeout(2300)
  assert.equal((await state()).types.filter((k) => k === 'perfume').length, 1)
  await explore('Round loaf')
  await click('taste')
  assert.equal((await state()).types.includes('bread'), false)
  await page.keyboard.press('b')
  await click('meet', 600)
  await page.locator('.kin').waitFor()
  await snap('keeper')
  if (await page.locator('button[data-action=shareLoaf]').count()) await click('shareLoaf')
  else await click('close')
  console.log('Scent, pickup, shattering, eating, resident conversation passed')
  await click('outside')
  await page.evaluate(() => playtest.world.visit(7, 'jump'))
  await click('publicDoor', 7)
  assert.equal(await page.evaluate(() => playtest.world.room.kind), 'church')
  await snap('church')
  await page.evaluate(() => playtest.world.eyes(true))
  await page.waitForTimeout(550)
  await snap('church-eyes')
  await click('outside')
  await load('damascus', 0, 'gallery')
  await explore('Stairs')
  await click('floor', 1)
  assert.ok((await state()).types.includes('flask'))
  await page.keyboard.press('v')
  await page.waitForTimeout(750)
  await snap('gallery-plan')
  const metrics = await page.evaluate(async () => {
    const start = performance.now()
    for (let j = 0; j < 60; j++) await new Promise(requestAnimationFrame)
    const { calls, triangles, software } = playtest.snapshot()
    return { fps: Math.round(60000 / (performance.now() - start)), calls, triangles, software }
  })
  console.log('Public buildings and gallery passed', metrics)
  assert.deepEqual(errors, [])
} catch (e) {
  await snap('failed')
  console.log(await state(), await page.locator('#dialog').innerText())
  throw e
} finally {
  await browser.close()
  await server?.close()
}
