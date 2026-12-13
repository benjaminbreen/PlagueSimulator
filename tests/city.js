import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { mkdirSync } from 'node:fs'
import { plans } from '../src/atlas.js'
import { rollLife } from '../src/lives.js'
import assert from 'node:assert/strict'
mkdirSync('test-results', { recursive: true })
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
try {
  const p = await browser.newPage({ viewport: { width: 1260, height: 820 } })
  const errors = []
  p.on('pageerror', (e) => {
    if (errors.length < 3) console.error(e.stack?.slice(0, 540))
    errors.push(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      if (errors.length < 3) console.error(m.text().slice(0, 510))
      errors.push(m.text().slice(0, 180))
    }
  })
  const click = async (key, id = '', scope = '') =>
    p
      .locator(scope + ' button[data-action="' + key + '"]' + (id === '' ? '' : '[data-index="' + id + '"]'))
      .first()
      .click({ timeout: 35000 })
  const save = () => p.evaluate(() => JSON.parse(localStorage.getItem('plague-v2-life')))
  const snap = async (n) => {
    await p.waitForTimeout(610)
    await p.screenshot({ path: 'test-results/' + n + '.jpg', quality: 94 })
    assert.deepEqual(errors.slice(0, 3), [])
  }
  const url = process.argv[2] || pathToFileURL('release/Plague Simulator V2.html').href
  for (const city of ['venice', 'damascus']) {
    const rural = plans[city].stops.length
    await p.goto(url)
    await p.evaluate((g) => localStorage.setItem('plague-v2-life', JSON.stringify(g)), rollLife(city, 443))
    await p.reload()
    await click('continue')
    await p.waitForSelector('.loading', { state: 'detached' })
    await snap(city + '-town')
    await click('atlas')
    await snap(city + '-atlas')
    await click('chart', 6, '.maplist')
    if (city === 'venice') await click('walk')
    else await click('jump')
    await click('close', '', '.site')
    await snap(city + '-main')
    if (city === 'venice') {
      await click('atlas')
      await click('chart', 17, '.maplist')
      await click('jump')
      await click('close', '', '.site')
      await snap('beccarie')
    }
    await click('atlas')
    await click('chart', rural + 1, '.maphead')
    await snap(city + '-farms')
    await click('chart', rural + 3, '.maplist')
    await click('jump')
    await click('close', '', '.site')
    await snap(city + '-farm')
    await click('places')
    await p.locator('#dialog .courier').first().click()
    await click('jump')
    await click('pickup')
    const run = await save()
    assert(run.urban.accepted)
    await click('chart', '', '.lifehud')
    await click('jump')
    await click('drop')
    assert.equal((await save()).coin, run.coin + 4)
    await click('places')
    await click('visit', 0, '#dialog')
    await click('doorstep', '', '#dialog')
    await p.waitForSelector('#local [data-action=desk]')
    await snap(city + '-room')
    const address = (await save()).urban.inside
    assert.ok(Number.isInteger(address))
    if (city === 'damascus') {
      await p.reload()
      await click('continue')
      await p.waitForSelector('#local [data-action=desk]')
      assert.equal((await save()).urban.inside, address)
    }
    await click('desk')
    await click('errand')
    await click('outside')
    assert.equal((await save()).urban.inside, null)
    await click('people')
    await click('talk', 1, '#dialog')
    await snap(city + '-neighbors')
    if (await p.locator('button[data-action=company]').count()) {
      await click('company')
      await p.waitForSelector('#company:visible')
      await click('separate')
      await p.waitForSelector('#company:visible', { state: 'detached' })
    }
    console.log(city, 'passed')
  }
} finally {
  await browser.close()
}
