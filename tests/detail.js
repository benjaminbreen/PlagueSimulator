import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'

// The same life, stop, time and lens each run. Use DETAIL_DIST for a previous build.
const label = process.env.DETAIL_LABEL || 'detail'
const server = await preview({
  build: { outDir: process.env.DETAIL_DIST || 'dist' },
  preview: { host: '127.0.0.1', port: 0 },
})
const browser = await chromium.launch({
  channel: 'chromium',
  headless: true,
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
})
const results = []
try {
  mkdirSync('test-results', { recursive: true })
  const page = await browser.newPage({
    viewport: { width: 1376, height: 860 },
    deviceScaleFactor: Number(process.env.DETAIL_DPR || 1),
  })
  page.setDefaultTimeout(150000)
  await page.route('**/favicon.ico', (route) => route.fulfill({ status: 204 }))
  const errors = []
  page.on('pageerror', (e) => {
    console.log(e.message)
    errors.push(e.message)
  })
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      console.error(msg.text().slice(0, 900))
      errors.push(msg.text())
    }
  })
  for (const [name, params, measure] of [
    ['hasan', 'souk&zoom=1.63&yaw=.27'],
    ['filippo', '14&city=venice&seed=1189&zoom=1.83&yaw=.49'],
    ['layla', 'souk&seed=6&zoom=1.74&yaw=-.15'],
    ['bianca', '14&city=venice&seed=2&zoom=1.91&yaw=.17'],
    ['pair', 'souk&hour=1&t=18&x=-4.6&z=-37.24&view=eyes&yaw=1.57&look=.087'],
    ['jayrun', 'souk&x=35&z=-55.7&view=eyes&yaw=-.88&look=-.2'],
    ['copper', 'souk&x=-4&z=-42&view=eyes&yaw=-.67&look=-.013'],
    ['shade', 'souk&x=-4&z=-21.5&zoom=14&yaw=.14&view=top'],
    ['oresi', '14&city=venice&seed=1189&zoom=6.1&yaw=.17', true],
    ['ruga', '14&city=venice&seed=1189&x=-27.5&z=-24.7&zoom=7.3&yaw=1.91', true],
    ['street', '14&city=venice&seed=1189&x=-27.5&z=-24.7&zoom=9.5&yaw=1.91'],
    ['door', '14&city=venice&seed=1189&x=-27.5&z=-24.7&view=eyes&yaw=2.4&look=-.17'],
    ['alley', '15&city=venice&seed=27&zoom=8.1&yaw=.82'],
    ['souk', 'souk&zoom=6.1&yaw=.24', true],
    ['orbit', 'souk&zoom=9.5&yaw=.24', true],
    ['lantern', '14&city=venice&seed=1189&hour=3&view=eyes&yaw=.62'],
    ['district', 'quay&view=top&zoom=90', true],
    ['lane', '3&seed=77&zoom=7.1&yaw=.29'],
    ['quay', 'quay&zoom=6.1&yaw=.7&hour=1'],
  ]) {
    if (process.env.DETAIL_SCENES && !process.env.DETAIL_SCENES.split(',').includes(name)) continue
    await page.goto(
      server.resolvedUrls.local[0] +
        '?playtest=' +
        params +
        '&rate=0&hide' +
        (name === 'street' ? '' : '&clean'),
    )
    await page.waitForFunction(() => window.playtest && !document.querySelector('.loading'))
    const snap = await page.evaluate(async () => {
      const gl = document.querySelector('canvas').getContext('webgl2')
      const gpu = gl?.getExtension('WEBGL_debug_renderer_info')
      const wait = () => new Promise((r) => requestAnimationFrame(r))
      for (let i = 0; i < (playtest.snapshot().software ? 3 : 44); i++) await wait()
      return {
        renderer: gpu ? gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL) : null,
        buffer: [gl?.drawingBufferWidth, gl?.drawingBufferHeight],
        ...playtest.snapshot(),
        face: playtest.game.face,
        name: playtest.game.name,
      }
    })
    console.log(name, snap.renderer, snap.buffer, snap.calls, snap.triangles, snap.name, snap.face)
    await page.screenshot({ path: `test-results/${label}-${name}.jpg`, quality: 97, scale: 'css' })
    assert.deepEqual(errors, [])
    let timing
    if (measure && !process.env.SKIP_TIMING) {
      if (name === 'orbit') await page.keyboard.down('r')
      timing = await page.evaluate(async () => {
        const wait = () => new Promise((r) => requestAnimationFrame(r))
        const { software } = playtest.snapshot()
        const n = software ? 10 : 100
        playtest.speed(1)
        for (let i = 0; i < n * 0.25; i++) await wait()
        const ms = []
        let start = await wait()
        for (let i = 0; i < n; i++) {
          const end = await wait()
          ms.push(end - start)
          start = end
        }
        const mean = ms.reduce((a, b) => a + b) / n
        ms.sort((a, b) => a - b)
        const { pulse, yaw, calls, triangles } = playtest.snapshot()
        const gl = document.querySelector('canvas').getContext('webgl2')
        return {
          pulse,
          yaw,
          calls,
          triangles,
          buffer: [gl.drawingBufferWidth, gl.drawingBufferHeight],
          n,
          mean,
          median: ms[Math.floor(n / 2)],
          p95: ms[Math.floor(n * 0.95)],
          fps: 1000 / mean,
        }
      })
      if (name === 'orbit') {
        await page.keyboard.up('r')
        assert.notEqual(snap.yaw, timing.yaw)
      }
      assert.ok(timing.pulse > snap.pulse)
      assert.deepEqual(errors, [])
      console.log(name, timing)
    }
    results.push({ name, snap, timing })
    writeFileSync(`test-results/${label}.json`, JSON.stringify(results, null, 2))
  }
} finally {
  await browser.close()
  await server.close()
}
