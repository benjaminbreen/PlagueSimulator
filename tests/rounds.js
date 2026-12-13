import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { rollLife } from '../src/lives.js'
import { plans } from '../src/atlas.js'
import { prepare } from '../src/routines.js'
import { atlas } from '../src/atlas.js'
import { parcels } from '../src/parcels.js'

mkdirSync('test-results', { recursive: true })
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
const url = process.argv[2] || pathToFileURL('release/Plague Simulator V2.html').href
const errors = []
try {
  for (const city of ['venice', 'damascus']) {
    const p = await browser.newPage({
      viewport: city === 'venice' ? { width: 390, height: 844 } : { width: 1030, height: 690 },
    })
    p.on('pageerror', (e) => errors.push(e.message))
    const press = (a, source = '#dialog') =>
      p
        .locator(source + ' [data-action="' + a + '"]')
        .first()
        .click()
    const save = () => p.evaluate(() => JSON.parse(localStorage.getItem('plague-v2-life')))
    const life = rollLife(city, 443)
    const m = parcels(atlas(city, 443))
    prepare(life, m)
    life.urban.inside = m.homes[0].id
    life.pos = m.homes[0].door
    await p.goto(url)
    await p.evaluate((g) => localStorage.setItem('plague-v2-life', JSON.stringify(g)), life)
    await p.reload()
    await press('continue', 'body')
    await p.waitForSelector('.loading', { state: 'detached' })
    await press('desk', '#local')
    assert.match(await p.locator('.hearth').innerText(), /rest or work at home/i)
    await press('outside')
    await p.keyboard.press('g')
    await p.waitForSelector('.atlas')
    await p.screenshot({ path: 'test-results/' + city + '-compact-map.jpg', quality: 90 })
    await press('sources')
    await press('chart')
    await p.locator('.maphead [data-action=chart]').last().click()
    const i = plans[city].stops.length + 4
    await p.locator('.maplist [data-index="' + i + '"]').click()
    await press('jump')
    assert.ok((await save()).urban.seen.includes(i))
    await press('harvest')
    const g = await save()
    assert.equal(g.hour, 1)
    assert.equal(g.coin, life.coin + 3)
    await p.waitForTimeout(900)
    await p.screenshot({ path: 'test-results/' + city + '-grove.jpg', quality: 94 })
    await p.keyboard.press('j')
    await press('search')
    await p.waitForSelector('.found')
    await press('claim')
    assert.equal((await save()).story.finds.length, 1)
    assert.deepEqual(errors, [])
    console.log(city, 'home, map, farm work and return from the countryside passed')
    await p.close()
  }
} finally {
  await browser.close()
}
