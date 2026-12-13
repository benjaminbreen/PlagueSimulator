import test from 'node:test'
import assert from 'node:assert/strict'
import { buildingPlan, buildings, storehouse } from '../src/buildings.js'
import { dynamics } from '../src/possessions.js'
import { household } from '../src/household.js'
import { atlas, distance } from '../src/atlas.js'
import { parcels } from '../src/parcels.js'
import { prepare, populationClock } from '../src/routines.js'
import { rollLife } from '../src/lives.js'
for (const city of ['venice', 'damascus']) {
  test(
    city + ' rooms have continuous routes to every station, working returns and clear stair landings',
    () => {
      const map = parcels(atlas(city, 443))
      const verify = (lot, kind) => {
        const ground = buildingPlan(lot, map.east, kind)
        for (let i = 0; i < ground.count; i++) {
          const p = i ? buildingPlan(lot, map.east, kind, i) : ground
          const entry = i ? p.stairs.at : p.spawn
          assert.ok(p.free(entry) && p.free(p.fromWindow))
          for (const a of p.stations) {
            const path = p.route(entry, a.at)
            assert.ok(path.length && distance(path.at(-1), a.at) < 0.01, p.kind + ' ' + i + ' ' + a.type)
            assert.ok(p.route(a.at, entry).length)
            for (let j = 0; j < path.length; j++) assert.ok(p.line(j ? path[j - 1] : entry, path[j]))
            if (a.type === 'stairs') assert.ok(p.free(a.at))
          }
          assert.ok(p.free(p.constrain([100, 100])))
        }
      }
      for (const lot of map.lots) verify(lot)
      for (const k of Object.keys(buildings)) verify(map.lots[0], k)
    },
  )
  test(city + ' indoor movement respects obstacles and max speed', () => {
    const m = parcels(atlas(city, 443)),
      g = rollLife(city, 443)
    prepare(g, m)
    const clock = populationClock(m, g)
    const lot = m.lots[0],
      p = buildingPlan(lot, m.east, 'weaver')
    const society = household(p, lot, g, clock, storehouse(g, 'lot0'))
    const old = new Map()
    for (let i = 0; i < 1050; i++) {
      clock.sample(0.1)
      if (i === 345) society.disturb(p.spawn, 30)
      for (const a of society.members(p.spawn, 0.1)) {
        const { p: q } = a.task
        if (old.has(a)) assert.ok(distance(old.get(a), q) < 0.201)
        assert.ok(p.free(q))
        old.set(a, q)
        a.draw = q
      }
    }
    assert.ok(old.size >= 2)
  })
}
test('fragile goods break on impact, durable goods settle, object changes round trip as JSON', () => {
  const plan = buildingPlan({ seed: 17, w: 7, floors: 3 }, true, 'scents')
  const g = { urban: {} },
    store = storehouse(g, 'lot0')
  const sim = dynamics(plan, store)
  const item = sim.loose.find((x) => x.kind === 'perfume')
  assert.ok(item)
  sim.remove(item)
  sim.drop('perfume', plan.spawn, Math.PI, true)
  const book = sim.drop('book', [1, 3], Math.PI, true)
  const bottle = sim.drop('flask', [-1, 4], Math.PI, false)
  let shards = false
  for (let j = 0; j < 600; j++) {
    sim.tick(1 / 60)
    shards ||= !!sim.pieces.length
  }
  assert.ok(shards)
  assert.equal(sim.active, false)
  assert.equal(book.body.sleepState, 2)
  assert.ok(sim.loose.includes(bottle))
  const restored = dynamics(plan, JSON.parse(JSON.stringify(store)))
  assert.deepEqual(
    restored.loose.map((o) => o.kind),
    sim.loose.map((o) => o.kind),
  )
  assert.ok(!restored.loose.find((o) => o.key === item.key))
  assert.deepEqual(
    restored.loose.find((o) => o.key === book.key).body.position.toArray(),
    book.body.position.toArray(),
  )
})

test('Jayrun traders attend separate counters on both floors', () => {
  const m = parcels(atlas('damascus', 443)),
    g = rollLife('damascus', 443)
  prepare(g, m)
  const clock = populationClock(m, g),
    store = storehouse(g, 'site17')
  const visitors = new Set()
  for (let floor of [0, 1]) {
    const p = buildingPlan(m.homes[17], true, 'gallery', floor)
    const society = household(p, m.homes[17], g, clock, store, 17)
    const actors = society.members(p.spawn, 0.1)
    for (const c of p.stations.filter((o) => o.type === 'counter')) {
      const seller = actors.find((a) => a.task.serves === c.id)
      assert.ok(seller)
      assert.ok(!visitors.has(seller.index))
      assert.ok(distance([c.x, c.z], seller.task.p) < 1.6)
      visitors.add(seller.index)
    }
  }
  assert.equal(visitors.size, 4)
})
test('a noise downstairs draws someone down from a quiet upper floor', () => {
  const m = parcels(atlas('damascus', 443)),
    g = rollLife('damascus', 443)
  prepare(g, m)
  g.hour = 3
  g.night = true
  const clock = populationClock(m, g),
    lot = m.lots[4],
    store = storehouse(g, 'lot4')
  const p = buildingPlan(lot, true, 'weaver')
  const society = household(p, lot, g, clock, store)
  assert.equal(society.members(p.fromWindow, 0.1).length, 0)
  society.disturb(p.fromWindow, 14)
  assert.ok(society.alarm)
  clock.sample(0.1)
  const guest = society.members(p.fromWindow, 0.1)[0]
  assert.ok(distance(guest.task.p, p.stairs.at) < 0.21)
  assert.equal(store.witness, undefined)
})
