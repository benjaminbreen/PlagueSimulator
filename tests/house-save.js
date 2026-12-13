import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { rollLife } from '../src/lives.js'
import { atlas } from '../src/atlas.js'
import { parcels } from '../src/parcels.js'
import { prepare } from '../src/routines.js'
const browser = await chromium.launch({
  channel: 'chromium',
  headless: true,
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({ viewport: { width: 1230, height: 800 } })
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.stack)
  })
  p.on('request', (r) => {
    if (r.url().startsWith('http')) errors.push(r.url())
  })
  p.setDefaultTimeout(15500)
  const click = (key) =>
    p
      .locator('button[data-action="' + key + '"]')
      .filter({ visible: true })
      .first()
      .click()
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('plague-v2-life')))
  const resume = async () => {
    await p.reload()
    await click('continue')
    await p.waitForSelector('.loading', { state: 'detached' })
    await p.waitForSelector('#local [data-action=outside]')
  }
  const approach = async (label) => {
    await p.keyboard.press('b')
    await p.locator('button[data-action=goObject]').filter({ hasText: label }).first().click()
    await p.waitForSelector('#dialog h2')
  }
  const g = rollLife('damascus', 443)
  const m = parcels(atlas(g.city, g.seed))
  prepare(g, m)
  g.urban.inside = 4
  g.bread = 3
  await p.goto(pathToFileURL('release/Plague Simulator V2.html').href)
  await p.evaluate((g) => localStorage.setItem('plague-v2-life', JSON.stringify(g)), g)
  await resume()
  await click('audio')
  await approach('Treadle loom')
  await click('operate')
  await approach('Shop counter')
  await click('credit')
  let saved = await state()
  assert.equal(saved.urban.buildings.lot4.debt, 3)
  assert.equal(saved.coin, g.coin)
  assert.equal(saved.urban.bag.length, 2)
  await p.keyboard.press('i')
  await click('packItem')
  await click('setDown')
  await p.waitForTimeout(1300)
  await approach('Stairs')
  await click('floor')
  saved = await state()
  assert.equal(saved.urban.indoor.level, 1)
  await resume()
  let after = await state()
  assert.equal(after.urban.indoor.level, 1)
  assert.deepEqual(after.urban.bag, ['silk'])
  assert.equal(after.urban.buildings.lot4.debt, 3)
  assert.equal(Object.values(after.urban.buildings.lot4.stock)[0].n, 2)
  await p.keyboard.press('e')
  await click('floor')
  await p.keyboard.press('b')
  assert.ok(await p.locator('[data-action=goObject]').filter({ hasText: 'Folded silk' }).count())
  await click('meet')
  await click('repay')
  assert.equal((await state()).coin, g.coin - 3)
  await click('outside')
  await click('shutters')
  await click('breach')
  await p.waitForFunction(
    () => JSON.parse(localStorage.getItem('plague-v2-life')).urban.buildings.lot4.broken,
  )
  await p.waitForTimeout(350)
  await resume()
  await approach('Wooden shutters')
  assert.ok((await p.locator('#dialog').innerText()).includes('Splintered'))
  assert.deepEqual(errors, [])
  console.log('Offline floor, credit, inventory, stock, payment, shutter and loose item reload passed')
} finally {
  await browser.close()
}
