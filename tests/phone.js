import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { rollLife } from '../src/lives.js'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'

mkdirSync('test-results', { recursive: true })
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  const longest = Array.from({ length: 120 }, (_, seed) => rollLife('venice', seed + 1)).sort(
    (a, b) => b.name.length - a.name.length,
  )[0]
  await page.goto(pathToFileURL('release/Plague Simulator V2.html').href)
  await page.evaluate((g) => localStorage.setItem('plague-v2-life', JSON.stringify(g)), longest)
  await page.reload()
  await page.locator('[data-action=continue]').click()
  await page.waitForSelector('.loading', { state: 'detached' })
  await page.evaluate(() => document.fonts.ready)
  for (const width of [390, 320, 430]) {
    await page.setViewportSize({ width, height: 844 })
    const rect = (selector) => page.locator(selector).boundingBox()
    const player = await rect('.player')
    const day = await rect('.day')
    const care = await rect('.care')
    assert(player.y + player.height <= day.y)
    assert(player.x + player.width <= care.x)
    if (width === 390) await page.screenshot({ path: 'test-results/phone-game.jpg', quality: 94 })
  }
  console.log('No overlap at 320, 390 and 430 pixels for', longest.name)
} finally {
  await browser.close()
}
