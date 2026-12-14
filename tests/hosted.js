import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { mkdirSync } from 'node:fs'

// Run against the built site by default, or supply its public URL after deployment.
// Each run has isolated browser storage so the player's saves remain intact.
const server = process.argv[2] ? null : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = new URL(process.argv[2] ?? server.resolvedUrls.local[0])
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
})
try {
  mkdirSync('test-results', { recursive: true })
  const page = await browser.newPage({ viewport: { width: 1280, height: 820 } })
  const errors = []
  const assets = new Set()
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('response', (response) => {
    const file = new URL(response.url())
    if (file.origin !== url.origin) return
    if (response.status() >= 400) errors.push(response.status() + ' ' + file.pathname)
    assets.add(file.pathname)
  })
  const click = (name) =>
    page
      .locator('button[data-action="' + name + '"]:visible')
      .first()
      .click()
  const ready = () =>
    page.waitForFunction(
      () =>
        !!document.querySelector('#world') &&
        !document.querySelector('.loading') &&
        !!document.querySelector('.lifehud, .cluster'),
    )
  const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('plague-v2-life')))
  const engine = () => [...assets].some((src) => /\/(rendering|physics|world)-.*\.js$/.test(src))
  await page.goto(url.href)
  await page.waitForSelector('.titlepage')
  assert.equal(await page.locator('html').getAttribute('data-skin'), 'manuscript')
  assert.equal(engine(), false, 'The menu should load independently of the world')
  for (const city of ['venice', 'damascus']) {
    await click(city)
    await click('start')
    await ready()
    assert.equal(engine(), true)
    assert.equal((await save()).city, city)
    await click('places')
    await click('directory')
    await click('doorstep')
    await page.waitForSelector('#local button[data-action="floorGuide"]')
    const address = (await save()).urban.inside
    assert.ok(Number.isInteger(address))
    await page.reload()
    await click('continue')
    await ready()
    await page.waitForSelector('#local button[data-action="floorGuide"]')
    assert.equal((await save()).urban.inside, address)
    await page.keyboard.press('b')
    await page.waitForSelector('.roomslist')
    await page.keyboard.press('Escape')
    await click('outside')
    await click('pause')
    await click('menu')
    console.log(city, 'entered a house, restored the saved floor and returned to the menu')
  }
  await click('observe')
  await ready()
  await page.waitForSelector('.dots i')
  assert.equal(await page.locator('.dots i').count(), 360)
  assert.deepEqual(errors, [])
  console.log(url.origin, 'passed with', assets.size, 'distinct same-origin requests')
} finally {
  await browser.close()
  await server?.close()
}
