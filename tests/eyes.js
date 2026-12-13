import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
mkdirSync('test-results', { recursive: true })
const server = await preview({ preview: { port: 0, host: '127.0.0.1' } })
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1150, height: 710 } })
  const errors = []
  page.on('pageerror', (err) => {
    console.log(err.message)
    errors.push(err.message)
  })
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(msg.text())
      console.error(msg.text().slice(0, 600))
    }
  })
  page.setDefaultTimeout(150000)
  async function snap(name) {
    await page.evaluate(
      () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
    )
    await page.screenshot({ path: 'test-results/pov-' + name + '.jpg', quality: 96 })
    console.log('checked', name)
    assert.deepEqual(errors, [])
  }
  for (const city of ['quay', 'souk']) {
    await page.goto(
      server.resolvedUrls.local[0] +
        '?playtest=' +
        city +
        '&view=eyes&hour=3&rate=0&hide&clean&yaw=' +
        (city === 'quay' ? '.64' : '0'),
    )
    await page.waitForSelector('.loading', { state: 'detached' })
    await page.waitForFunction(() => !!window.playtest)
    await snap(city + '-night')
    assert.equal(await page.evaluate(() => playtest.snapshot().first), true)
    await page.evaluate(() => playtest.shift(0))
    await snap(city + '-day')
    await page.keyboard.press('v')
    assert.equal(await page.evaluate(() => playtest.snapshot().first), false)
    await page.keyboard.press('c')
    assert.equal(await page.evaluate(() => playtest.snapshot().overhead), false)
    await page.evaluate(() => {
      playtest.shift(3)
      document.body.classList.remove('cleanView')
    })
    await page.setViewportSize({ width: 390, height: 844 })
    await snap(city + '-phone')
    await page.locator('[data-action=eyes]').click()
    assert.equal(await page.evaluate(() => playtest.snapshot().first), false)
    await page.setViewportSize({ width: 1150, height: 710 })
  }
} finally {
  await browser.close()
  await server.close()
}
