import { chromium } from 'playwright'
const browser = await chromium.launch({
  channel: 'chromium',
  headless: true,
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({ viewport: { width: 1376, height: 860 }, deviceScaleFactor: 1.5 })
  p.on('pageerror', (e) => console.error(e.stack?.slice(0, 650)))
  p.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(0, 500))
  })
  for (let a of process.argv.slice(2).length
    ? process.argv.slice(2)
    : [
        'venice&building=merchant',
        'damascus&building=weaver&clean&view=eyes',
        'damascus&building=weaver&clean&view=top&zoom=1.5',
      ]) {
    let url = 'http://127.0.0.1:5184/?playtest=room&lot=0&seed=443&hide&city=' + a
    await p.goto(url)
    await p.waitForFunction(() => window.playtest && !document.querySelector('.loading'), null, {
      timeout: 25000,
    })
    await p.waitForTimeout(1300)
    console.log(a, await p.evaluate(() => playtest.snapshot()))
    await p.screenshot({
      path:
        'test-results/inside-' +
        a.split('building=')[1].split('&')[0] +
        (a.includes('view=eyes') ? '-eyes' : a.includes('view=top') ? '-plan' : '') +
        '.jpg',
      quality: 92,
      scale: 'css',
    })
  }
} finally {
  await browser.close()
}
