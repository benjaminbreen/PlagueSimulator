import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { mkdirSync, readFileSync } from 'node:fs'
import { rollLife } from '../src/lives.js'
import assert from 'node:assert/strict'

mkdirSync('test-results', { recursive: true })
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
try {
  const p = await browser.newPage({ viewport: { width: 960, height: 700 } })
  const errors = []
  p.setDefaultTimeout(180000)
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text().slice(0, 500))
      console.log(errors.at(-1))
    }
  })
  p.on('request', (r) => {
    if (r.url().startsWith('http')) errors.push(r.url())
  })
  const click = (action) =>
    p
      .locator('[data-action="' + action + '"]')
      .first()
      .click()
  const save = () => p.evaluate(() => JSON.parse(localStorage.getItem('plague-v2-life')))
  const resume = async () => {
    await p.reload()
    await click('continue')
    await p.waitForSelector('.loading', { state: 'detached' })
  }
  await p.goto(pathToFileURL('release/Plague Simulator V2.html').href)
  const levels = await p.evaluate(
    async (src) => {
      const { score } = await import('data:text/javascript;charset=utf-8,' + encodeURIComponent(src))
      const result = []
      for (const east of [true, false]) {
        const ctx = new OfflineAudioContext(2, 24000 * 16, 24000)
        const music = score(ctx, ctx.destination)
        music.scene(false, true, true)
        music.render(east, 5)
        const audio = await ctx.startRendering()
        const ch = audio.getChannelData(0)
        let peak = 0,
          sum = 0
        for (const value of ch) {
          peak = Math.max(peak, Math.abs(value))
          sum += value * value
        }
        result.push([peak, Math.sqrt(sum / ch.length)])
      }
      return result
    },
    readFileSync('src/score.js', 'utf8'),
  )
  console.log('Night scores (peak, RMS)', levels)
  assert.ok(levels.every(([peak, rms]) => peak < 1 && rms > 0.006))
  const g = rollLife('venice', 443)
  g.hour = 2
  g.bread = 4
  await p.evaluate((g) => localStorage.setItem('plague-v2-life', JSON.stringify(g)), g)
  await resume()
  await click('places')
  await p.locator('#dialog [data-action=visit][data-index="3"]').click()
  await p.locator('.place .choice:not(.quest)').first().click()
  await p.waitForSelector('.night')
  await click('rounds')
  await click('switchDoor')
  const before = await save()
  assert.ok(before.night && before.urban.outAtNight)
  assert.equal(before.urban.watch.index, 1)
  const id = before.urban.watch.ids[1]
  console.log('Saving during rounds')
  await resume()
  await p.waitForSelector('.watchBar')
  assert.deepEqual((await save()).urban.watch, before.urban.watch)
  await click('shortcut')
  await p.waitForSelector('.knock')
  await p.locator('[data-action=giveAid][data-index="0"]').click()
  assert.equal((await save()).model.people[id].support, 1)
  await click('endRounds')
  await p.locator('[data-action=sleep]').last().click()
  await p.waitForSelector('.dawn')
  await click('close')
  await click('journal')
  await p.waitForSelector('.journal .watchEntry')
  const after = await save()
  assert.equal(after.model.day, 1)
  assert.equal(after.bread, before.bread - 2)
  assert.equal(after.model.history.at(-1).support[id], 1)
  assert.deepEqual(errors, [])
  console.log(
    'Offline last action, night save, reload, support, supper, journal and population history passed',
  )
} finally {
  await browser.close()
}
