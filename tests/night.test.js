import { test } from 'node:test'
import assert from 'node:assert/strict'
import { rollLife, night } from '../src/lives.js'
import { offers, callAtDoor, helpAtDoor, served } from '../src/rounds.js'
import { atlas, distance } from '../src/atlas.js'
import { parcels } from '../src/parcels.js'
import { prepare, populationClock } from '../src/routines.js'
import { branch } from '../src/simulation.js'

function game(city, seed = 443) {
  const g = rollLife(city, seed),
    m = parcels(atlas(city, seed))
  prepare(g, m)
  g.hour = 3
  g.night = true
  const clock = populationClock(m, g)
  return { g, m, clock }
}

for (const city of ['venice', 'damascus']) {
  test(city + ' rounds lead to two occupied homes and survive reloading', () => {
    const { g, m, clock } = game(city)
    const ids = offers(g, m, clock)
    assert.equal(ids.length, 2)
    assert.notEqual(clock.names.get(ids[0]).house.id, clock.names.get(ids[1]).house.id)
    assert.ok(!ids.includes(g.story.id))
    for (const id of ids) {
      const a = clock.names.get(id)
      assert.equal(g.model.people[id].state, 2)
      assert.ok(a.indoors)
      assert.deepEqual(m.route(g.pos, a.home).at(-1), a.home)
    }
    g.urban.watch.index = 1
    g.pos = clock.names.get(ids[1]).home
    const clone = JSON.parse(JSON.stringify(g))
    const newClock = populationClock(m, clone)
    assert.deepEqual(offers(clone, m, newClock), ids)
    assert.equal(callAtDoor(clone, newClock).a.index, ids[1])
  })
  test(city + ' on a late shift, neighbors are resting or making local calls', () => {
    const { g, m, clock } = game(city)
    for (let k = 0; k < 6; k++) {
      clock.sample(20)
      const out = clock.residents.filter((a) => !a.indoors)
      assert.ok(out.length > 0 && out.length < 55)
      assert.ok(out.every((a) => !a.working && g.model.people[a.index].state !== 2))
      assert.ok(out.every((a) => m.region(a.p) === m.region(a.home)))
    }
  })
  test(city + ' nightly aid checks distance, inventory, and the one household limit', () => {
    const { g, m, clock } = game(city)
    offers(g, m, clock)
    const { a } = callAtDoor(g, clock)
    g.bread = g.favor = g.coin = 0
    assert.ok(distance(g.pos, a.home) > 2.35)
    assert.equal(helpAtDoor(g, clock, 1), undefined)
    g.pos = a.home
    for (const i of [0, 2, 5]) assert.equal(helpAtDoor(g, clock, i), undefined)
    assert.ok(helpAtDoor(g, clock, 1))
    assert.equal(g.risk, 12)
    assert.ok(served(g))
    assert.equal(helpAtDoor(g, clock, 1), undefined)
    assert.equal(g.model.people[a.index].support, 1)
    assert.equal(g.urban.rounds.length, 1)
    g.bread = 4
    night(g, 1)
    assert.ok(!g.urban.watch)
    assert.ok(!served(g))
    g.hour = 3
    g.night = true
    const ids = offers(g, m, clock)
    assert.equal(ids[0], a.index)
    assert.ok(helpAtDoor(g, clock, 0))
    assert.equal(g.bread, 2)
    assert.equal(g.model.people[a.index].support, 2)
  })
}
test('a recovered neighbor sends one note and the model keeps the visit in its history', () => {
  const { g, m, clock } = game('venice')
  offers(g, m, clock)
  const { a } = callAtDoor(g, clock)
  g.pos = a.home
  g.favor = 2
  g.coin = 4
  g.bread = 7
  g.immune = true
  g.model.people[a.index].age = 4
  helpAtDoor(g, clock, 2)
  assert.equal(g.coin, 2)
  assert.equal(g.favor, 1)
  assert.equal(night(g, 1).filter((line) => line.includes('note of thanks')).length, 1)
  assert.equal(g.favor, 2)
  assert.equal(g.model.people[a.index].state, 3)
  g.night = true
  night(g, 1)
  assert.equal(g.favor, 2)
  assert.equal(branch(g.model, 0).people[a.index].support, undefined)
  assert.equal(branch(g.model, 1).people[a.index].support, 2)
})
test('a quiet night remains playable when only the loved one is ill', () => {
  const { g, m, clock } = game('venice')
  g.model.people.forEach((p, i) => {
    if (i !== g.story.id) p.state = 0
  })
  assert.deepEqual(offers(g, m, clock), [])
  assert.equal(callAtDoor(g, clock), undefined)
  assert.equal(helpAtDoor(g, clock, 0), undefined)
  assert.ok(night(g, 1))
})
test('a daytime visit can put another household first in the evening', async () => {
  const { rememberDoor, householdNews, eligible } = await import('../src/rounds.js')
  const { g, m, clock } = game('damascus')
  g.hour = 1
  g.night = false
  const visitor = clock.residents.filter((a) => eligible(g, a.index)).at(-1)
  assert.ok(!rememberDoor(g, clock, visitor.index))
  g.urban.inside = visitor.house.id
  assert.ok(rememberDoor(g, clock, visitor.index))
  g.urban.inside = null
  g.hour = 3
  g.night = true
  assert.equal(offers(g, m, clock)[0], visitor.index)
  g.pos = visitor.home
  helpAtDoor(g, clock, 1)
  assert.match(householdNews(g, visitor), /light/)
  night(g, 1)
  assert.equal(g.urban.request, undefined)
})
