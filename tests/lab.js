import { chromium } from 'playwright'
import { rollLife } from '../src/lives.js'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
try {
  const p = await browser.newPage({ viewport: { width: 960, height: 708 } })
  p.setDefaultTimeout(65000)
  const errors = []
  p.on('pageerror', (e) => {
    if (!errors.length) console.error(e.stack?.slice(0, 480))
    errors.push(e.message)
  })
  const root = process.argv[2] ?? pathToFileURL('release/Plague Simulator V2.html').href
  const click = (key) =>
    p
      .locator('[data-action="' + key + '"]')
      .first()
      .click()
  await p.goto(root)
  await p.evaluate((g) => localStorage.setItem('plague-v2-life', JSON.stringify(g)), rollLife('venice', 443))
  await p.reload()
  await click('continue')
  await p.waitForSelector('.loading', { state: 'detached' })
  await click('top')
  assert.equal(await p.locator('[data-action="top"]').getAttribute('aria-pressed'), 'true')
  await click('pause')
  await click('lab')
  await p.waitForFunction(() => !!window.playtest)
  await p.waitForSelector('.loading', { state: 'detached' })
  const save = () => p.evaluate(() => localStorage.getItem('plague-v2-life'))
  const original = await save()
  const state = () => p.evaluate(() => window.playtest.snapshot())
  let s = await state()
  assert.equal(s.rate, 0)
  assert.ok(s.overhead)
  assert.ok(Math.hypot(...s.pos.map((v, i) => v - JSON.parse(original).pos[i])) < 0.01)
  const visible = () =>
    p.evaluate(() =>
      window.playtest.clock.residents
        .filter((a) => a.draw && a.alive && !a.indoors)
        .map((a) => [a.index, ...a.draw]),
    )
  const a = await visible()
  await p.locator('#wide').click()
  await p.waitForFunction(() => window.playtest.snapshot().range > 90)
  assert.deepEqual(await visible(), a)
  await p.locator('#home').click()
  await p.waitForFunction(() => window.playtest.snapshot().inside !== null)
  const first = (await state()).inside
  await p.locator('#next').click()
  await p.waitForFunction((id) => window.playtest.snapshot().inside !== id, first)
  await p.locator('#hour').selectOption({ index: 1 })
  await p.locator('#skip').click()
  await p.waitForFunction(() => window.playtest.snapshot().pulse === 10)
  s = await state()
  const link = await p.evaluate(() => window.playtest.url())
  await p.goto(link)
  await p.waitForFunction(() => !!window.playtest)
  await p.waitForSelector('.loading', { state: 'detached' })
  const copied = await state()
  for (let key of ['rate', 'inside', 'overhead', 'pulse', 'layout']) assert.equal(copied[key], s[key], key)
  assert.equal(await save(), original)
  await click('pause')
  await click('exitLab')
  await p.waitForSelector('[data-action="continue"]')
  assert.equal(await save(), original)
  assert.deepEqual(errors, [])
  console.log('Camera continuity, campaign copy, rooms, replay URL and original save passed')
} finally {
  await browser.close()
}
