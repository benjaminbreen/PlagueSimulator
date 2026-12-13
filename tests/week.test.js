import { test } from 'node:test'
import assert from 'node:assert/strict'
import { rollLife, act, night, actions, neighbor, work, quest } from '../src/lives.js'
import {
  findOfDay,
  claim,
  patient,
  openOrders,
  press,
  orderInfo,
  settle,
  returnGift,
  collectGift,
} from '../src/story.js'
import { population, branch, extend, comparedCsv, random } from '../src/simulation.js'
import { route, clearPath, positions, constrain } from '../src/paths.js'

function nextDay(g) {
  while (!g.night) assert(act(g, work(g, 3)))
  night(g, 1)
}
for (const city of ['venice', 'damascus']) {
  test(city + ' can reach every destination and find across the week', () => {
    const g = rollLife(city, 16),
      rand = random(59),
      targets = positions(city)
    for (let d = 0; d < 7; d++) {
      g.model.day = d
      const item = findOfDay(g)
      targets.push(item.point)
      assert(claim(g, d % 2))
      assert.equal(claim(g, true), false)
    }
    assert.equal(g.hour, 0)
    const starts = targets.concat(
      Array.from({ length: 90 }, () => constrain([rand() * 34 - 17, rand() * 20 - 10], city)),
    )
    for (const start of starts)
      for (const end of targets) {
        const path = route(start, end, city)
        assert.deepEqual(path.at(-1), end)
        let from = start
        for (const to of path) {
          assert(clearPath(from, to, city))
          from = to
        }
      }
  })
  test(city + ' two separate visits save the named person in the population', () => {
    for (let i = 0; i < 50; i++) {
      const g = rollLife(city, i)
      g.immune = true
      const p = patient(g)
      assert.equal(p.state, 2)
      for (let day = 0; day < 2; day++) {
        const choice = actions(g, p.home).find((a) => a[4] === 'care' && a[2].favor)
        assert(act(g, choice))
        assert(!act(g, choice))
        assert(!patient(g).available)
        nextDay(g)
      }
      while (patient(g).state === 2) nextDay(g)
      assert.equal(patient(g).state, 3)
      assert.equal(g.model.history.at(-1).states[p.id], 3)
      assert.equal(g.helped, 2)
    }
  })
  test(city + ' gifts arrive the following day and can only be taken once', () => {
    const g = rollLife(city, 24)
    g.bread = 4
    assert(act(g, neighbor(g, 0).list[0]))
    assert(!returnGift(g, 0))
    nextDay(g)
    const before = g.coin
    assert(collectGift(g, 0))
    assert(!collectGift(g, 0))
    assert.equal(g.coin, before + 3)
  })
  test(city + ' extra orders survive reload and never risk the regular wage', () => {
    const outcomes = new Set()
    for (let i = 1; i < 100; i++) {
      let g = rollLife(city, i)
      assert(act(g, work(g, quest(g).work)))
      const base = g.coin
      assert(openOrders(g))
      while (!orderInfo(g).done) {
        const copy = JSON.parse(JSON.stringify(g))
        press(g)
        press(copy)
        assert.deepEqual(orderInfo(g), orderInfo(copy))
        g = copy
      }
      const o = orderInfo(g)
      outcomes.add(o.failed)
      assert(!press(g))
      settle(g)
      assert.equal(g.coin, base + (o.failed ? 0 : 5))
      assert(!settle(g))
      assert(!openOrders(g))
      assert.equal(g.hour, 1)
    }
    assert.equal(outcomes.size, 2)
  })
  test(city + ' replay from a past day and compare outcomes while preserving the baseline', () => {
    const m = population(city, 750)
    extend(m, 70)
    const record = JSON.stringify(m)
    for (const day of [0, 1, 7, 19, 60]) {
      const unaltered = branch(m, day)
      extend(unaltered, 70)
      assert.deepEqual(unaltered.history, m.history)
    }
    for (const plan of ['quiet', 'busy', 'care']) {
      const copy = branch(m, 6, plan)
      extend(copy, 70)
      assert.deepEqual(copy.history[6], m.history[6])
      assert.notDeepEqual(copy.history[35], m.history[35])
      const lines = comparedCsv(m, copy).split('\n')
      assert.equal(lines.length, 72)
      assert(lines.every((line) => line.split(',').length === 18))
      assert.equal(record, JSON.stringify(m))
    }
  })
}

test('the first evening changes the fourth and the sixth leaves a record', async () => {
  const { nightEvent } = await import('../src/lives.js')
  for (const city of ['damascus', 'venice']) {
    const other = []
    for (const choice of [0, 1]) {
      const g = rollLife(city, 133)
      g.immune = true
      const texts = []
      for (let day = 0; day < 6; day++) {
        while (!g.night) act(g, work(g, 3))
        texts.push(nightEvent(g)[1])
        assert(night(g, day === 0 || day === 3 ? choice : 1))
      }
      assert(g.story.postscript)
      other.push(texts)
    }
    assert.equal(other[0][0], other[1][0])
    for (const day of [3, 5]) assert.notEqual(other[0][day], other[1][day])
  }
})

test('an older save can adopt a story and keep its position and resources', async () => {
  const { introduce } = await import('../src/story.js')
  const g = rollLife('damascus', 54)
  const original = g.story
  act(g, work(g, 3))
  const bread = g.bread
  delete g.story
  introduce(g)
  introduce(g)
  assert.deepEqual(g.story, original)
  assert.equal(g.bread, bread)
  assert.equal(g.hour, 1)
})

test('each life has two distinct portraits for the player and their sick friend', () => {
  for (const city of ['damascus', 'venice'])
    for (let seed = 1; seed <= 150; seed++) {
      const g = rollLife(city, seed)
      const p = patient(g)
      assert.notEqual(p.face, g.face)
      assert.equal(p.state, 2)
    }
})
