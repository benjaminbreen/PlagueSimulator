// Record actual game frames. Requires Chromium with WebM capture and ffmpeg.
import { chromium } from 'playwright'
import { preview } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'

const folder = 'test-results/motion'
mkdirSync(folder, { recursive: true })
mkdirSync('release', { recursive: true })
const previewer = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--ignore-gpu-blocklist', '--enable-gpu', '--enable-unsafe-swiftshader'],
})
const clips = []
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1.5 })
  const failures = []
  page.on('pageerror', (err) => failures.push(err.message))
  for (const [name, scene, ms] of [
    ['market', 'souk&zoom=3.1&yaw=.24', 3900],
    ['friends', 'souk&hour=1&t=14&x=-4.6&z=-37.24&view=eyes&yaw=1.57&look=.087', 5700],
    ['jayrun', 'souk&x=35&z=-55.7&view=eyes&yaw=-1.04&look=-.13', 3150],
    ['bridge', '14&city=venice&seed=1189&zoom=2.13&yaw=.435', 4100],
    ['rialto', '15&city=venice&seed=27&zoom=7.4&yaw=.82', 4000],
  ]) {
    await page.goto(previewer.resolvedUrls.local[0] + '?playtest=' + scene + '&hide&clean&rate=0')
    await page.waitForFunction(() => window.playtest && !document.querySelector('.loading'))
    const data = await page.evaluate(
      async ({ ms, name }) => {
        const frame = () => new Promise((resolve) => requestAnimationFrame(resolve))
        for (let i = 0; i < 55; i++) await frame()
        const canvas = document.querySelector('canvas')
        const stream = canvas.captureStream(30)
        const recorder = new MediaRecorder(stream, {
          mimeType: 'video/webm;codecs=vp8',
          videoBitsPerSecond: 14500000,
        })
        const buffer = []
        recorder.ondataavailable = (event) => buffer.push(event.data)
        const stop = new Promise((resolve) => (recorder.onstop = resolve))
        playtest.speed(1)
        await frame()
        const start = performance.now(),
          snap = playtest.snapshot()
        recorder.start()
        let t = 0
        while (t < 1) {
          t = Math.min(1, ((await frame()) - start) / ms)
          const slide = t * t * (3 - 2 * t)
          if (name === 'market') playtest.camera({ zoom: 3.1 - slide * 1.37, yaw: 0.24 - slide * 0.35 })
          if (name === 'bridge') playtest.camera({ zoom: 2.13 + slide * 1.64, yaw: 0.435 - slide * 0.68 })
          if (name === 'jayrun') playtest.camera({ yaw: -1.04 - slide * 0.64 })
          if (name === 'rialto') playtest.camera({ yaw: 0.82 - slide * 0.57, zoom: 7.4 + slide * 2.1 })
        }
        recorder.stop()
        await stop
        stream.getTracks().forEach((track) => track.stop())
        if (playtest.snapshot().pulse <= snap.pulse) throw new Error('Clock stopped')
        const reader = new FileReader()
        const ready = new Promise((resolve) => (reader.onload = () => resolve(reader.result.split(',')[1])))
        reader.readAsDataURL(new Blob(buffer))
        return ready
      },
      { ms, name },
    )
    assert.deepEqual(failures, [])
    const path = folder + '/' + name + '.webm'
    writeFileSync(path, Buffer.from(data, 'base64'))
    clips.push(path)
    console.log(name, ms)
  }
} finally {
  await browser.close()
  await previewer.close()
}
execFileSync('ffmpeg', [
  '-v',
  'error',
  '-y',
  ...clips.flatMap((file) => ['-i', file]),
  '-filter_complex',
  clips.map((_, i) => '[' + i + ':v]setpts=PTS-STARTPTS,scale=1280:800,fps=30[v' + i + ']').join(';') +
    ';' +
    clips.map((_, i) => '[v' + i + ']').join('') +
    'concat=n=' +
    clips.length +
    ':v=1:a=0[out]',
  '-map',
  '[out]',
  '-c:v',
  'libx264',
  '-crf',
  '17',
  '-pix_fmt',
  'yuv420p',
  '-movflags',
  '+faststart',
  'release/Street life.mp4',
])
