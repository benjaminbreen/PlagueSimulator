import test from 'node:test'
import assert from 'node:assert/strict'
import { population, step, csv, defaults, LIMIT, random } from '../src/simulation.js'
import { actions, act, rollLife, night, quest, nextTasks, neighbor } from '../src/lives.js'
import { route, dist, sites } from '../src/world.js'

for (const city of ['damascus', 'venice']) {
  test(city + ' conserves residents at every step and stops after a year', () => {
    for (let size of [120, 360, 720])
      for (let household of [2, 5, 8]) {
        const m = population(city, 900, { ...defaults, size, household })
        for (let i = 0; i <= LIMIT; i++) {
          const before = m.history.at(-1)
          step(m)
          const { counts, zones } = m.history.at(-1)
          assert.equal(
            counts.reduce((a, b) => a + b),
            size,
          )
          for (let k = 0; k < 5; k++)
            assert.equal(
              counts[k],
              zones.reduce((n, arr) => n + arr[k], 0),
            )
          assert(counts[3] >= before.counts[3] && counts[4] >= before.counts[4])
        }
        assert.equal(m.day, LIMIT)
        assert.equal(csv(m).split('\n').length, LIMIT + 2)
        assert(m.history.at(-1).counts[4] > 0)
      }
  })
  test(city + ' replay, save and fork', () => {
    const a = rollLife(city, 271),
      b = rollLife(city, 271)
    assert.deepEqual(a, b)
    for (let i = 0; i < 10; i++) {
      step(a.model)
      step(b.model)
    }
    assert.deepEqual(a, b)
    const copy = JSON.parse(JSON.stringify(a))
    step(copy.model)
    assert.equal(a.model.day, 10)
    step(a.model)
    assert.deepEqual(a, copy)
  })
  test(city + ' has four playable jobs with two distinct outcomes', () => {
    const jobs = new Set()
    for (let seed = 1; seed <= 80; seed++) {
      let g = rollLife(city, seed)
      jobs.add(g.job)
      assert(g.neighbors.every((n) => n.name))
      const endings = new Set()
      for (let path = 0; path < 2; path++) {
        const run = structuredClone(g)
        run.coin = run.favor = run.bread = 25
        while (!run.settled) {
          if (run.night) night(run, 1)
          const task = nextTasks(run)[path] || nextTasks(run)[0]
          const option = actions(run, task[0]).find((o) => o[1] === task[1])
          assert(act(run, option))
          assert(run.stage <= 5)
        }
        assert.equal(run.settled, quest(run).endings[path][4])
        endings.add(run.settled)
      }
      assert.equal(endings.size, 2)
    }
    assert.equal(jobs.size, 4)
  })
}
test('no overdrafts, duplicate trade or fourth action', () => {
  const g = rollLife('damascus', 840)
  g.bread = g.coin = 0
  assert(!act(g, actions(g, 3)[1]))
  assert.equal(g.hour, 0)
  assert(act(g, actions(g, 3)[0]))
  assert(act(g, neighbor(g, 0).list[0]))
  assert.equal(neighbor(g, 0).list.length, 0)
  assert(act(g, actions(g, 1)[0]))
  assert(g.night)
  assert(!act(g, actions(g, 3)[0]))
  assert(night(g, 1))
  assert(!night(g, 1))
})
test('hunger can end a life and bread suffices to survive the week', () => {
  for (const fed of [false, true]) {
    const g = rollLife('venice', 418)
    g.bread = 0
    for (let i = 0; i < 7 && !g.over; i++) {
      for (let j = 0; j < 3; j++) assert(act(g, actions(g, fed ? 3 : 2)[0]))
      night(g, 1)
    }
    assert(g.over)
    assert.equal(g.health > 0, fed)
    assert.equal(g.model.day === 7, fed)
  }
})
test('all routes to sites avoid the fountain', () => {
  const r = random(370)
  for (let i = 0; i < 300; i++) {
    let from = [30 * r() - 15, 9 * r() - 4]
    if (dist(from, [0, -0.842]) < 1.76) continue
    for (const to of sites) {
      const path = route(from, to)
      let a = from
      for (let b of path) {
        for (let j = 0; j <= 40; j++)
          assert(dist([a[0] + ((b[0] - a[0]) * j) / 40, a[1] + ((b[1] - a[1]) * j) / 40], [0, -0.842]) > 1.7)
        a = b
      }
      assert.deepEqual(path.at(-1), to)
    }
  }
})
test('finishing a promise opens a daily request tied to a real ill resident', async () => {
  const { letter } = await import('../src/lives.js')
  const g = rollLife('damascus', 74)
  assert(!letter(g))
  g.settled = 'Finished'
  g.coin = g.favor = g.bread = 100
  for (let day = 0; day < 7; day++) {
    const req = letter(g)
    assert(req)
    assert.equal(req.day, day)
    assert.equal(g.model.people[req.id].state, 2)
    assert.equal(g.model.people[req.id].home, req.place)
    if (day % 2) {
      assert(
        act(
          g,
          actions(g, req.place).find((t) => t[4] === 'household'),
        ),
      )
      assert(!letter(g))
      assert(g.relief.includes(req.place))
    }
    while (!g.night)
      assert(
        act(
          g,
          actions(g, g.health < 5 ? 0 : 3).find((o) => o[4] !== 'household'),
        ),
      )
    night(g, 1)
    assert.equal(g.calls.length, day + 1)
    assert.equal(Boolean(g.calls.at(-1).missed), !(day % 2))
    assert.equal(g.calls.at(-1).id, req.id)
  }
})
test('street activity changes an otherwise matching run', () => {
  const quiet = population('venice', 1934, { ...defaults, bustle: 0.5 })
  const busy = population('venice', 1934, { ...defaults, bustle: 1.5 })
  assert.deepEqual(quiet.people, busy.people)
  for (let d = 0; d < 12; d++) {
    step(quiet)
    step(busy)
  }
  assert(quiet.history[12].counts[0] > busy.history[12].counts[0])
})
test('ordinary play can finish all eight jobs without bonus supplies', () => {
  const wins = new Set()
  for (const city of ['venice', 'damascus'])
    for (let seed = 1; seed <= 50; seed++) {
      const g = rollLife(city, seed)
      while (!g.over) {
        if (g.night) {
          assert(night(g, 1))
          continue
        }
        const t = nextTasks(g)[0]
        let choice
        if (g.health < 4) choice = actions(g, 0).find((a) => a[1] === 'Rest at home')
        else if (!g.bread) choice = actions(g, 3).find((a) => a[2].bread > 0 && !a[2].coin)
        else if (t) {
          const delta = t[2]
          if ((delta.bread || 0) + g.bread < 1)
            choice = actions(g, 3).find((a) => a[2].bread > 0 && !a[2].coin)
          else if ((delta.favor || 0) + g.favor < 0)
            choice = actions(g, 0).find((a) => a[1] === 'Invite a neighbor to supper')
          else if ((delta.coin || 0) + g.coin < 0) choice = actions(g, 1).find((a) => a[2].coin > 0)
          else choice = actions(g, t[0]).find((a) => a[1] === t[1])
        } else choice = actions(g, 3).find((a) => a[2].bread > 0 && !a[2].coin)
        assert(act(g, choice))
      }
      if (g.health && g.settled) wins.add(g.job)
    }
  assert.equal(wins.size, 8)
})
