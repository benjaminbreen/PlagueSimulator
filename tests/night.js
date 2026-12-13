import { chromium } from 'playwright'
import { preview } from 'vite'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('test-results', { recursive: true })
const server = await preview({ preview: { port: 0, host: '127.0.0.1' } })
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
try {
  const p = await browser.newPage({ viewport: { width: 1240, height: 800 } })
  p.setDefaultTimeout(180000)
  p.on('requestfailed', (r) => console.log(r.url(), r.failure()))
  p.on('console', (m) => {
    if (m.type() === 'warning') console.log(m.text().slice(0, 240))
  })
  const errors = []
  p.on('pageerror', (e) => {
    if (errors.length < 2) console.error(e.stack?.slice(0, 850))
    errors.push(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      if (errors.length < 2) console.error(m.text().slice(0, 1600))
      errors.push(m.text().slice(0, 450))
    }
  })
  const snap = async (name) => {
    await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))))
    await p.screenshot({ path: 'test-results/lantern-' + name + '.jpg', quality: 96 })
    console.log(
      name,
      await p.evaluate(() => [
        window.playtest.snapshot().calls,
        window.playtest.snapshot().triangles,
        document.querySelector('#nightStreet')?.textContent,
      ]),
    )
    assert.deepEqual(errors, [])
  }
  const click = (key) =>
    p
      .locator('[data-action="' + key + '"]')
      .first()
      .click()
  for (const place of ['souk', 'quay']) {
    await p.goto(server.resolvedUrls.local[0] + '?playtest=' + place + '&hour=3&rate=0&hide&clean')
    console.log('loading', place)
    await p.waitForFunction(() => window.playtest !== undefined)
    console.log('started')
    await p.waitForSelector('.loading', { state: 'detached' })
    await snap(place)
    await p.evaluate(() => document.body.classList.remove('cleanView'))
    await p.evaluate(() => window.playtest.camera({ zoom: 14, yaw: 0.28, snap: true }))
    await snap(place + '-street')
    const id = await p.evaluate(() => playtest.game.urban.watch.ids[0])
    await click('switchDoor')
    await click('switchDoor')
    await click('shortcut')
    await p.waitForSelector('.knock')
    await snap(place + '-door')
    await p.keyboard.press('Escape')
    await p.evaluate(() => {
      const a = playtest.clock.names.get(playtest.game.urban.watch.ids[0])
      playtest.camera({ zoom: 10.3, yaw: a.house.a, snap: true })
    })
    await snap(place + '-front')
    await p.keyboard.press('e')
    await p.locator('[data-action="giveAid"][data-index="1"]').click()
    assert.equal(await p.evaluate((id) => playtest.game.model.people[id].support, id), 1)
    await click('endRounds')
    await p.waitForSelector('.night')
    await click('rounds')
    assert.equal(await p.locator('.watchOptions').count(), 0)
    await click('endRounds')
    await p.locator('[data-action=sleep]').last().click()
    await p.waitForSelector('.dawn')
    await click('close')
    await p.waitForSelector('.lifehud .goal')
    await p.evaluate(() => playtest.jump(2))
    await snap(place + '-dawn')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
