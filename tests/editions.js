import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { pathToFileURL } from 'node:url'
import { rollLife } from '../src/lives.js'
import { claim, record } from '../src/story.js'
import { styles } from '../src/editions.js'

const server = process.argv.includes('--portable')
  ? null
  : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = server?.resolvedUrls.local[0] ?? pathToFileURL('release/Plague Simulator V2.html').href
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
})
try {
  mkdirSync('test-results', { recursive: true })
  const errors = []
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  page.on('pageerror', (err) => {
    errors.push(err.message)
    console.error(err)
  })
  const images = new Set()
  page.on('request', (r) => {
    if (r.resourceType() === 'image') images.add(r.url())
    if (!server && r.url().startsWith('http')) errors.push('Unexpected network request ' + r.url())
  })
  const snap = async (name) => {
    await page.evaluate(async () => {
      await Promise.all(
        [...document.querySelectorAll('.painting')].map((el) => {
          const image = new Image()
          image.src = getComputedStyle(el).backgroundImage.slice(5, -2)
          return image.decode()
        }),
      )
    })
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({
      path: 'test-results/edition-' + name + '.jpg',
      quality: 92,
      scale: 'css',
      animations: 'disabled',
    })
  }
  const click = (name, i = '', parent = '') =>
    page
      .locator(parent + ' button[data-action="' + name + '"]' + (i !== '' ? '[data-index="' + i + '"]' : ''))
      .first()
      .click()
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('plague-v2-life')))
  const ready = () => page.waitForSelector('.lifehud .player')
  for (const skin of process.argv.includes('--game') ? [] : styles) {
    images.clear()
    await page.goto(skin === 'manuscript' ? url : url + '?skin=' + skin)
    await page.waitForSelector('[data-skin="' + skin + '"] .titlepage .diptych')
    const order = await page.locator('.city').evaluateAll((els) => els.map((e) => e.dataset.action))
    assert.deepEqual(order, ['damascus', 'venice'])
    const files = order.map((city) => (skin === 'painted' ? '' : skin + '-') + city + '.webp')
    if (server)
      assert.deepEqual(
        [...images]
          .filter((x) => x.endsWith('.webp'))
          .map((x) => x.split('/').pop())
          .sort(),
        files.sort(),
      )
    for (const [width, height, id] of [
      [1280, 800, ''],
      [390, 844, '-phone'],
      [320, 568, '-small'],
      [844, 390, '-wide'],
      [768, 1024, '-tablet'],
      [1440, 900, '-large'],
      [1280, 720, '-laptop'],
    ]) {
      await page.setViewportSize({ width, height })
      await snap(skin + id)
      const dims = await page
        .locator('.titlepage')
        .evaluate((e) => [e.scrollWidth - e.clientWidth, e.scrollHeight - e.clientHeight])
      if (dims.some(Boolean)) errors.push(skin + id + ' dimensions ' + dims)
      const issues = await page.evaluate(() => {
        const controls = [
          ...document.querySelectorAll('.cityname,.bottom button:not(#styles button),.title'),
        ].filter((e) => e.getBoundingClientRect().height)
        const issues = []
        for (const [i, a] of controls.entries()) {
          const r = a.getBoundingClientRect()
          const name = (e) => e.dataset.action ?? e.className
          if (r.bottom > innerHeight + 1 || r.top < 0 || r.left < -1 || r.right > innerWidth + 1)
            issues.push(name(a) + ' out of view')
          for (const b of controls.slice(i + 1)) {
            const t = b.getBoundingClientRect()
            if (r.left < t.right - 1 && r.right > t.left + 1 && r.bottom > t.top + 1 && r.top < t.bottom - 1)
              issues.push([name(a), name(b)].join(' overlaps '))
          }
        }
        return issues
      })
      if (issues.length) errors.push(skin + id + ' ' + issues.join(','))
    }
    console.log(skin, errors)
  }
  await page.setViewportSize({ width: 1280, height: 800 })
  if (!process.argv.includes('--covers')) {
    if (process.argv.includes('--game')) await page.goto(url)
    await click('help')
    await click('skin', 1, '#dialog')
    await page.keyboard.press('Escape')
    await page.waitForSelector('[data-skin=gallery] .titlepage')
    await page.locator('.styleToggle').click()
    await click('skin', 3)
    await page.locator('.styleToggle').click()
    await snap('style-picker')
    await click('aboutArt')
    await page.waitForSelector('.artNotes figure')
    await snap('credits')
    await click('skin', 2, '#dialog')
    await page.keyboard.press('Escape')
    await page.goto(url)
    await page.waitForSelector('[data-skin=manuscript] .titlepage')
    for (const [j, city] of ['venice', 'damascus'].entries()) {
      await click(city)
      await snap(city + '-roll')
      await click('start')
      await ready()
      await page.waitForSelector('.loading', { state: 'detached' })
      await snap(city + '-city')
      await click('journal')
      await click('search', '', '.journal')
      await page.waitForSelector('.found')
      await snap(city + '-find')
      await click('trace')
      await page.waitForSelector('.folio')
      await snap(city + '-meet')
      await page.setViewportSize({ width: 375, height: 740 })
      await snap(city + '-meeting-phone')
      assert.ok(await page.locator('.folio').evaluate((el) => el.scrollWidth <= el.clientWidth))
      await page.setViewportSize({ width: 1280, height: 800 })
      await page.reload()
      await click('continue')
      await ready()
      await click('journal')
      await click('folio')
      if (await page.locator('[data-action=pursue]').count()) await click('pursue')
      await click('answerFind', j)
      await page.waitForSelector('.folio [data-action=close].wide')
      await snap(city + '-done')
      const before = await saved()
      assert.equal(before.story.finds[0].choice, j)
      await page.keyboard.press('Escape')
      await click('pause')
      await click('skin', j === 0 ? 1 : 3, '#dialog')
      await snap(city + '-newskin')
      await page.keyboard.press('Escape')
      assert.equal(before.seed, (await saved()).seed)
      await click('journal')
      await click('folio')
      await snap(city + '-record')
      await page.keyboard.press('Escape')
      await click('pause')
      await click('menu')
    }
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [768, 1024],
      [844, 390],
      [980, 720],
      [1280, 800],
    ]) {
      await page.setViewportSize({ width, height })
      await snap('resume-' + width)
      for (const sel of [
        '.styleToggle',
        '[data-action=help]',
        '[data-action=history]',
        '[data-action=continue]',
        '[data-action=observe]',
        '[data-action=audio]',
      ]) {
        assert.ok(
          await page
            .locator(sel)
            .first()
            .evaluate((el) => {
              const r = el.getBoundingClientRect()
              return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
            }),
          sel + ' should be clickable at ' + width,
        )
      }
    }
    await click('history')
    assert.equal(await page.locator('.exhibit').count(), 1)
    await page.locator('.exhibit summary').click()
    await page.locator('.exhibit[open] p').last().scrollIntoViewIfNeeded()
    await snap('saved-find')
    await page.keyboard.press('Escape')
    await click('observe')
    await page.waitForSelector('.dots i')
    await snap('atlas-population')
  }
  // Use an isolated browser profile to check a full collection without
  // modifying any saved game on the developer's own machine.
  if (!process.argv.includes('--covers')) {
    const books = ['venice', 'damascus'].map((city) => {
      const g = rollLife(city, 223)
      for (let d = 0; d < 7; d++) {
        g.model.day = d
        claim(g, false)
      }
      return record(g, 'Trader')
    })
    await page.evaluate((books) => {
      localStorage.setItem('plague-v2-book', JSON.stringify(books))
      localStorage.removeItem('plague-v2-life')
    }, books)
    await page.goto(url + '?skin=gallery')
    await click('history')
    assert.equal(await page.locator('.exhibit').count(), 14)
    await snap('archive')
    await page.setViewportSize({ width: 375, height: 740 })
    for (const index of [0, 6, 9, 13]) {
      await page.locator('.exhibit summary').nth(index).click()
      const open = page.locator('.exhibit[open] h3')
      await open.scrollIntoViewIfNeeded()
      const box = await open.boundingBox()
      assert.ok(box.x > 15 && box.x + box.width < 361, 'Expanded entry should fit the page')
    }
    await snap('archive-phone')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server?.close()
}
