import { chromium } from 'playwright'
import { preview } from 'vite'
import { readFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'

mkdirSync('test-results', { recursive: true })
const server = await preview({ preview: { port: 0, host: '127.0.0.1' } })
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
try {
  const p = await browser.newPage({ viewport: { width: 1160, height: 785 } })
  p.setDefaultTimeout(60000)
  const errors = []
  p.on('pageerror', (e) => {
    if (errors.length < 3) console.error(e.stack?.slice(0, 680))
    errors.push(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      if (errors.length < 3) console.error(m.text().slice(0, 820))
      errors.push(m.text().slice(0, 420))
    }
  })
  const music = readFileSync('src/score.js', 'utf8')
  const audio = await p.evaluate(async (src) => {
    const { score } = await import('data:text/javascript;charset=utf-8,' + encodeURIComponent(src))
    const results = []
    for (const east of [true, false]) {
      const sampleRate = 24000
      const ctx = new OfflineAudioContext(2, sampleRate * 29, sampleRate)
      score(ctx, ctx.destination).render(east, 10)
      const data = await ctx.startRendering()
      const ch = data.getChannelData(0),
        r = data.getChannelData(1)
      let peak = 0,
        sum = 0,
        diff = 0
      for (let i = 0; i < ch.length; i++) {
        peak = Math.max(peak, Math.abs(ch[i]), Math.abs(r[i]))
        sum += ch[i] ** 2
        diff += Math.abs(ch[i] - r[i])
      }
      results.push({ peak, rms: Math.sqrt(sum / ch.length), diff: diff / ch.length })
    }
    return results
  }, music)
  console.log('Audio measurements', audio)
  for (const s of audio) assert(s.peak < 0.97 && s.rms > 0.01 && s.diff > 0.001)
  const frames = () =>
    p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))))
  const snap = async (name) => {
    await frames()
    const s = await p.evaluate(() => window.playtest.snapshot())
    console.log(name, s.layout ?? '', s.calls, 'calls', s.triangles, 'triangles')
    await p.screenshot({
      path: 'test-results/' + (process.argv[2] || 'view') + '-' + name + '.jpg',
      quality: 96,
    })
    assert.deepEqual(errors, [])
  }
  for (const place of ['quay', 'souk']) {
    await p.goto(server.resolvedUrls.local[0] + '?playtest=' + place + '&rate=0&hide&clean')
    await p.waitForFunction(() => window.playtest !== undefined)
    await p.waitForSelector('.loading', { state: 'detached' })
    await snap(place)
    await p.evaluate(() => window.playtest.camera({ top: true, zoom: 110, snap: true }))
    await snap(place + '-plan')
    await p.evaluate(() => {
      const t = window.playtest
      const lot = t.world.map.nearHouse(t.game.pos)
      const q = lot.door.map((v, i) => v + lot.v[i] * 2)
      t.world.travel(q, null, 'jump')
      t.camera({ top: false, zoom: 15, yaw: lot.a, snap: true })
    })
    await snap(place + '-house')
    for (const n of [2, 5]) {
      await p.evaluate((n) => {
        window.playtest.house(n)
        window.playtest.camera({ top: n === 5, snap: true })
      }, n)
      await snap(place + '-room' + n)
    }
  }
} finally {
  await browser.close()
  await server.close()
}
