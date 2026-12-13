// Start the browser at two real saves made by the same rules as player turns.
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { rollLife, night, act, work, actions, nextTasks, can } from '../src/lives.js'
import { patient, nurse } from '../src/story.js'
mkdirSync('test-results', { recursive: true })
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
const url = process.argv[2] || pathToFileURL('release/Plague Simulator V2.html').href
const p = await browser.newPage({ viewport: { width: 1280, height: 800 } })
const errors = []
p.on('pageerror', (e) => {
  errors.push(e.message)
  console.error(e.message)
})
const click = async (key) =>
  p
    .locator('button[data-action="' + key + '"]')
    .first()
    .click({ timeout: 33000 })
const snap = async (n) => {
  await p.waitForTimeout(710)
  await p.screenshot({ path: 'test-results/' + n + '.jpg', quality: 93 })
}
async function load(g) {
  await p.evaluate((g) => localStorage.setItem('plague-v2-life', JSON.stringify(g)), g)
  await p.reload()
  await click('continue')
  await p.waitForSelector('.loading', { state: 'detached' })
}
try {
  const g = rollLife('venice', 420)
  const name = g.name
  while (!g.over) {
    if (g.night) {
      if (g.model.day === 6) break
      assert(night(g, 1))
      continue
    }
    const friend = patient(g)
    const task = nextTasks(g).find((t) => can(g, t[2]))
    const choice = friend.available
      ? nurse(g, friend.home)[1]
      : g.health < 4
        ? actions(g, 0).find((a) => a[1] === 'Rest at home')
        : !g.bread || (nextTasks(g)[0]?.[2].bread || 0) + g.bread < 1
          ? work(g, 3)
          : task
            ? actions(g, task[0]).find((a) => a[1] === task[1])
            : g.favor < 2
              ? actions(g, 0).find((a) => a[1].includes('Invite'))
              : work(g, 1)
    assert(act(g, choice))
    if (g.model.day === 1 && g.hour === 1) {
      await p.goto(url)
      await click('history')
      await snap('emptybook')
      await click('close')
      await load(g)
      await click('audio')
      await click('center')
      await snap('rain')
      await click('audio')
      await click('care')
      await click('follow')
      await p.waitForSelector('.families')
      assert((await p.locator('.families').innerText()).includes('◆ ' + friend.name))
      await snap('track')
      await click('leave')
      await p.waitForSelector('.loading', { state: 'detached' })
      await click('pause')
      await click('menu')
    }
  }
  assert.equal(g.model.day, 6)
  assert(g.settled)
  await load(g)
  await p.waitForSelector('.night')
  await p.locator('.night .choice').last().click()
  await p.waitForSelector('.ending')
  await snap('ending')
  await click('menu')
  await click('history')
  await snap('history')
  await click('replay')
  assert.equal(await p.locator('.bio h3').innerText(), name)
  await click('start')
  await p.waitForSelector('.loading', { state: 'detached' })
  assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('plague-v2-life')).model.day), 0)
  assert.deepEqual(errors, [])
  console.log('Morning, rain, audio, ending and replay passed for ' + name)
} finally {
  await browser.close()
}
