import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
import { preview } from 'vite'

const server = process.argv[2] ? null : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
})
const url = process.argv[2] ?? server.resolvedUrls.local[0]
try {
  mkdirSync('test-results', { recursive: true })
  const page = await browser.newPage({ viewport: { width: 960, height: 640 } })
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 950))
  })
  page.on('pageerror', (e) => errors.push(e.message))
  const snap = async (name) => {
    await page.evaluate(
      () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
    )
    await page.screenshot({ path: 'test-results/navigation-' + name + '.jpg', quality: 92 })
  }
  const camera = (opts) => page.evaluate((opts) => playtest.camera({ ...opts, snap: true }), opts)
  for (const city of ['damascus', 'venice']) {
    const east = city === 'damascus'
    await page.goto(url + '?playtest=2&seed=443&rate=0&hide&clean&zoom=12&yaw=0&city=' + city)
    await page.waitForFunction(() => window.playtest?.snapshot().calls > 0)
    await page.waitForTimeout(450)
    await snap(city + '-market')
    const key = east ? 'a' : 'w'
    await page.keyboard.down(key)
    await page.waitForTimeout(1300)
    await page.keyboard.up(key)
    const state = await page.evaluate(() => {
      const s = playtest.snapshot()
      return { pos: s.pos, gap: playtest.world.map.locate(s.pos).gap, calls: s.calls, triangles: s.triangles }
    })
    console.log(city, state, errors.slice(0, 2))
    assert(state.gap > 0.22)
    await snap(city + '-walk')
    await page.evaluate(() => {
      const w = playtest.world,
        p = w.map.lots[0]
      w.travel(p.door, null, 'jump')
      playtest.camera({ yaw: p.a + Math.PI, zoom: 11, snap: true })
    })
    await page.waitForTimeout(480)
    await snap(city + '-door')
    await page.mouse.move(360, 290)
    await page.mouse.move(565, 343, { steps: 5 })
    const result = await page.evaluate(async () => {
      const { world: w, camera } = playtest,
        p = w.map.lots[0]
      const cut = []
      for (let j = 0; j <= 24; j++) {
        camera({ yaw: p.a + Math.PI + (j * Math.PI) / 12, snap: true })
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))
        cut.push([p.onScreen, p.cut])
      }
      return cut
    })
    assert.ok(
      result.every(([visible]) => visible),
      'Doorway disappeared while orbiting',
    )
    assert.ok(result[0][1] > 0.95 && result[12][1] === 0, 'Cutaway follows camera')
    assert.ok(
      result.some(([, v]) => v > 0 && v < 1),
      'Camera transition is continuous',
    )
    await page.evaluate(() => playtest.camera({ first: true, yaw: playtest.world.map.lots[0].a, snap: true }))
    await snap(city + '-eyes')
    assert.equal(await page.evaluate(() => playtest.world.map.lots[0].cut), 0)
    await page.keyboard.down('w')
    await page.waitForTimeout(380)
    await page.keyboard.up('w')
    assert.ok(
      await page.evaluate(() => {
        const w = playtest.world,
          p = w.map.lots[0],
          [x, z] = playtest.snapshot().pos
        return (
          w.map.walk.free([x, z]) && Math.abs((x - p.x) * p.v[0] + (z - p.z) * p.v[1] - p.d / 2 - 0.3) < 0.03
        )
      }),
      'Walking into the visible doorway stops at the facade',
    )
    await camera({ first: false, yaw: 0 })
    await page.evaluate(() => playtest.house(0))
    await page.waitForTimeout(470)
    await snap(city + '-room')
    await camera({ top: true })
    await snap(city + '-plan')
    await page.evaluate(() => {
      playtest.street()
      playtest.jump(6)
    })
    await camera({ top: false, zoom: 16, yaw: 0 })
    await page.waitForTimeout(420)
    await snap(city + '-crossing')
    await camera({ top: true, zoom: 14, yaw: 0 })
    await page.waitForTimeout(420)
    const before = await page.evaluate(() => playtest.snapshot().pos)
    await page.mouse.click(593, 320)
    await page.waitForFunction(
      ([x, z]) => {
        const [u, v] = playtest.snapshot().pos
        return Math.hypot(x - u, z - v) > 0.75
      },
      before,
      { timeout: 5000 },
    )
    assert.ok(await page.evaluate(() => playtest.world.map.walk.free(playtest.snapshot().pos)))
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server?.close()
}
