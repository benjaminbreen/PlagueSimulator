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
  const p = await browser.newPage({ viewport: { width: 1080, height: 740 } })
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.stack)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text())
      console.error(m.text().slice(0, 400))
    }
  })
  p.setDefaultTimeout(12000)
  const press = (key) => p.keyboard.press(key)
  const click = (key) =>
    p
      .locator('#dialog button[data-action="' + key + '"]')
      .first()
      .click()
  const snap = (name) => p.screenshot({ path: 'test-results/q-' + name + '.jpg', quality: 90 })
  const choose = async (name) => {
    await press('b')
    await p.locator('#dialog button[data-action="goObject"]').filter({ hasText: name }).first().click()
  }
  for (const city of ['venice', 'damascus']) {
    await p.goto(server.resolvedUrls.local[0] + '?playtest=2&seed=443&hide&day=5&city=' + city)
    await p.waitForFunction(() => window.playtest?.snapshot().calls > 0)
    console.log('loaded', city)
    await press('p')
    await click('quarter')
    await snap(city + '-news')
    await click('trails')
    await snap(city + '-trails')
    await p.locator('button[data-action="seek"]').filter({ hasText: 'Visit the house' }).first().click()
    await choose('Vine door')
    await p.waitForFunction(() => playtest.world.room?.kind === 'garden')
    await p.waitForTimeout(500)
    await snap(city + '-garden')
    await choose('Back to the house')
    await p.waitForFunction(() => playtest.world.room && playtest.world.room.kind !== 'garden')
    await choose('Vine door')
    await p.waitForFunction(() => playtest.world.room?.kind === 'garden')
    await choose('Folded letter')
    await p.waitForSelector('button[data-action=keepLetter]')
    await snap(city + '-note')
    await click('returnLetter')
    assert.equal(await p.evaluate(() => Object.values(playtest.game.urban.trail)[0]?.decision), 'return')
    console.log('returned a letter')
    await p.evaluate(() => {
      const w = playtest.world
      const t = w.map.trails.find((t) => t.type === 'roof')
      w.travel(t.ladder.foot, null, 'jump')
      playtest.camera({ yaw: t.ladder.facing + Math.PI, zoom: 7, snap: true })
    })
    await press('e')
    await p.waitForFunction(() => playtest.snapshot().motion.roof >= 0 && playtest.snapshot().motion.rail < 0)
    await p.evaluate(() => {
      const t = playtest.world.map.trails.find((t) => t.type === 'roof')
      playtest.camera({ yaw: Math.atan2(t.ladder.end[0] - t.pos[0], t.ladder.end[1] - t.pos[1]), snap: true })
    })
    await p.waitForTimeout(450)
    await snap(city + '-roof')
    await p.keyboard.down('w')
    await p.waitForFunction(() => playtest.world.nearest() >= 4000)
    await p.keyboard.up('w')
    await press('e')
    await click('keepLetter')
    console.log('roof garden ok')
    if (city === 'venice') {
      await press('j')
      await click('trails')
      await click('goQuay')
      await click('castOff')
      await p.waitForFunction(() => playtest.world.nearest() === 5002)
      await p.waitForTimeout(2700)
      await snap('canal')
      await press('e')
      await click('sellLetter')
      await p.waitForFunction(() => !playtest.world.offStreet)
      await snap('ashore')
      const i = await p.evaluate(() => playtest.world.nearest())
      assert.ok(i === 5000 || i === 5001)
      await press('e')
      await click('castOff')
      await p.waitForFunction(() => !playtest.world.offStreet)
      assert.notEqual(i, await p.evaluate(() => playtest.world.nearest()))
      console.log('round trip ok')
    }
    const empty = await p.evaluate(() => {
      const w = playtest.world
      const lot = w.map.lots.find((h) => h.status?.empty)
      if (!lot) return null
      w.enter(lot.id)
      const r = w.room
      return [r.society.occupants.length, r.sim.loose.filter((o) => o.key.startsWith('s-left')).length]
    })
    console.log('vacant house', empty)
    if (empty) {
      assert.equal(empty[0], 0)
      assert.ok(empty[1] >= 3)
    }
  }
  // Play through two real evenings with a fixed household, without
  // editing the browser's save or bypassing choices.
  await p.goto(server.resolvedUrls.local[0] + '?playtest=room&seed=443&lot=4&city=damascus&hour=2&hide')
  await p.waitForFunction(() => window.playtest?.world.room?.society.present.length)
  await press('b')
  await click('meet')
  await click('shareLoaf')
  const sleep = async () => {
    await press('m')
    await p.locator('#dialog [data-action=visit][data-index="3"]').click()
    await p.locator('.place .choice:not(.quest)').first().click()
    await p.waitForSelector('.night')
    const before = await p.evaluate(() => playtest.game.bread)
    await p.locator('[data-action=sleep]').last().click()
    await p.waitForSelector('.dawn')
    await click('close')
    return before - (await p.evaluate(() => playtest.game.bread))
  }
  assert.equal(await sleep(), 1)
  await press('p')
  await click('quarter')
  await p.locator('#dialog button[data-action=doorstep][data-index="4"]').click()
  await p.locator('#local button[data-action=hospitality]').click()
  await p.evaluate(() => playtest.shift(2))
  assert.equal(await sleep(), 0)
  assert.equal(await p.evaluate(() => playtest.game.urban.inside), 4)
  console.log('accepted supper and woke at the right address')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  server.httpServer.close()
}
