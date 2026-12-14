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
  const page = await browser.newPage({ viewport: { width: 1050, height: 730 } })
  const errors = []
  page.on('pageerror', (e) => {
    console.error(e)
    errors.push(e.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') {
      console.log(m.text().slice(0, 350))
      errors.push(m.text())
    }
  })
  const snap = (name) => page.screenshot({ path: 'test-results/motion-' + name + '.jpg', quality: 93 })
  const state = () => page.evaluate(() => playtest.snapshot())
  const wait = (fn) => page.waitForFunction(fn, null, { timeout: 5500 })
  for (const city of ['damascus', 'venice']) {
    await page.goto(
      server.resolvedUrls.local[0] + '?playtest=2&seed=443&city=' + city + '&yaw=0&zoom=7&hide&clean&rate=1',
    )
    await page.waitForFunction(() => window.playtest?.snapshot().calls > 0)
    await page.evaluate(() => {
      const w = playtest.world
      w.travel(w.map.start, null, 'jump')
      playtest.camera({ yaw: 0, zoom: 6.5, snap: true })
    })
    await wait(() => playtest.snapshot().cat)
    const cat = (await state()).cat
    console.log(city, cat)
    await snap(city + '-cat')
    await page.waitForTimeout(1750)
    await snap(city + '-sit')
    await page.keyboard.press('f')
    assert.equal((await state()).cat, null)
    await page.keyboard.press('f')
    assert.equal((await state()).cat, cat)
    if (city === 'venice') {
      await page.evaluate(() => playtest.camera({ yaw: Math.atan2(15, 13), snap: true }))
      await page.waitForTimeout(460)
    }
    await page.keyboard.down('w')
    await wait(() => playtest.snapshot().motion.speed > 3.5)
    await page.keyboard.down('Shift')
    await wait(() => playtest.snapshot().motion.speed > 6.7)
    await snap(city + '-run')
    await page.keyboard.down('Space')
    await wait(() => playtest.snapshot().motion.lift > 0.78)
    await snap(city + '-jump')
    await page.keyboard.up('w')
    await page.keyboard.up('Shift')
    await wait(() => playtest.snapshot().motion.lift === 0)
    assert.equal((await state()).motion.jumps, 1)
    await page.keyboard.up('Space')
    await page.waitForTimeout(1250)
    await snap(city + '-follow')
    const res = await state()
    const a = res.animals.find((a) => a.name === cat)
    console.log('Follower', cat, 'at', a.p, 'player', res.pos, 'bumps', res.motion.bumps)
    assert.equal(res.cat, cat)
    assert.ok(a && Math.hypot(a.p[0] - res.pos[0], a.p[1] - res.pos[1]) < 3.5)
    await page.evaluate(() => {
      playtest.house(0)
      playtest.camera({ first: true, snap: true })
    })
    await page.keyboard.press('Space')
    await wait(() => playtest.snapshot().motion.lift > 0.43)
    await wait(() => playtest.snapshot().motion.lift === 0)
    await page.evaluate(() => {
      playtest.street()
      playtest.camera({ first: false, top: true, zoom: 17, snap: true })
    })
    await page.keyboard.press('Space')
    await wait(() => playtest.snapshot().motion.lift > 0.65)
    await page.evaluate(() => playtest.jump(2))
    assert.equal((await state()).motion.lift, 0)
    await page.evaluate(() => {
      playtest.shift(3)
      playtest.camera({ first: true, snap: true })
    })
    await page.keyboard.press('Space')
    await wait(() => playtest.snapshot().motion.lift > 0.74)
    await wait(() => playtest.snapshot().motion.lift === 0)
    console.log('Indoor, overhead and night jumps passed')
    await page.evaluate(() => {
      playtest.shift(0)
      const w = playtest.world,
        [x, z, , d] = w.map.soil[2]
      w.travel([x, z + d / 2 + 2.65], null, 'jump')
      playtest.camera({ first: false, yaw: 0, zoom: 10, snap: true })
    })
    await page.waitForTimeout(420)
    await page.keyboard.down('Shift')
    await page.keyboard.down('w')
    await page.keyboard.press('Space')
    await wait(() => playtest.snapshot().motion.lift > 0.93)
    await snap(city + '-fence')
    await wait(() => playtest.snapshot().motion.lift === 0)
    await page.keyboard.up('w')
    await page.keyboard.up('Shift')
    assert.ok(
      await page.evaluate(() => {
        const [x, z, , d] = playtest.world.map.soil[2]
        return playtest.snapshot().pos[1] < z + d / 2 - 0.35
      }),
    )
    await page.evaluate(() => {
      playtest.jump(2)
      playtest.camera({ zoom: 12, yaw: 0.14, snap: true })
    })
    const performanceSample = await page.evaluate(async () => {
      const frame = () => new Promise((r) => requestAnimationFrame(r))
      for (let i = 0; i < 25; i++) await frame()
      const start = await frame()
      for (let i = 0; i < 60; i++) await frame()
      const ms = performance.now() - start
      const { software, calls, triangles } = playtest.snapshot()
      return { fps: Math.round(60e3 / ms), software, calls, triangles }
    })
    console.log('Market', performanceSample)
    assert.deepEqual(errors, [])
  }
} finally {
  await browser.close()
  await server.close()
}
