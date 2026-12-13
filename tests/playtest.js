import { chromium } from 'playwright'
import { preview } from 'vite'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('test-results', { recursive: true })
const server = process.argv[2] ? null : await preview({ preview: { port: 0, host: '127.0.0.1' } })
const root = process.argv[2] ?? server.resolvedUrls.local[0]
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
try {
  const errors = []
  const p = await browser.newPage({ viewport: { width: 1120, height: 744 } })
  p.setDefaultTimeout(30000)
  p.on('pageerror', (e) => {
    if (errors.length < 2) console.error(e.stack?.slice(0, 400))
    errors.push(e.message)
  })
  p.on('console', (msg) => {
    if (msg.type() === 'error') {
      console.log(msg.text().slice(0, 210))
      errors.push(msg.text().slice(0, 190))
    }
  })
  const frames = (n = 2) =>
    p.evaluate(
      (n) =>
        new Promise((r) => {
          function next() {
            if (--n <= 0) r()
            else requestAnimationFrame(next)
          }
          requestAnimationFrame(next)
        }),
      n,
    )
  const state = async () => p.evaluate(() => window.playtest.snapshot())
  const snap = async (name) => {
    await frames()
    await p.screenshot({ path: 'test-results/' + name + '.jpg', quality: 94 })
    const s = await state()
    console.log(name, JSON.stringify(s))
    assert.equal(s.count, s.rendered + s.culled)
    assert.ok(s.count === 0 || s.rigs + s.instances > 0 || s.culled === s.count)
    assert.deepEqual(errors, [])
    return s
  }
  for (const place of ['souk', 'bridge']) {
    await p.goto(root + '?playtest=' + place + '&rate=0&seed=443')
    await p.waitForFunction(() => !!window.playtest)
    await p.waitForSelector('.loading', { state: 'detached' })
    let s = await snap('test-' + place)
    assert.equal(s.rate, 0)
    await p.locator('#tick').click()
    await frames()
    assert.equal((await state()).pulse, 0.1)
    await p.keyboard.press('v')
    await frames(4)
    assert.equal((await state()).overhead, true)
    await p.locator('#wide').click()
    await frames(6)
    s = await snap('wide-' + place)
    assert.ok(s.range > 96)
    assert.equal(s.rigs, 0)
    await p.keyboard.press('F8')
    await p.evaluate(() => {
      window.playtest.camera({ zoom: 22, top: true, snap: true })
    })
    await frames()
    const old = (await state()).pos
    await p.keyboard.down('ArrowUp')
    await frames(3)
    await p.keyboard.up('ArrowUp')
    assert.notDeepEqual((await state()).pos, old)
    await snap('top-' + place)
    await p.locator('[data-action="audio"]').first().click()
    await p.evaluate(() => window.playtest.camera({ top: false, zoom: 7, snap: true }))
    await snap('street-' + place)
    await p.evaluate(() => {
      window.playtest.house(2)
      window.playtest.camera({ top: false, snap: true })
    })
    await snap('room-' + place)
    await p.evaluate(() => {
      window.playtest.house(5)
      window.playtest.camera({ top: true, snap: true })
    })
    await snap('room2-' + place)
    await p.evaluate(() => {
      window.playtest.street()
      window.playtest.shift(1)
      window.playtest.speed(3)
    })
    await frames(3)
    assert.ok((await state()).pulse > 0)
    assert.equal(await p.evaluate(() => localStorage.getItem('plague-v2-life')), null)
    assert.deepEqual(errors, [])
  }
} finally {
  await browser.close()
  await server?.close()
}
