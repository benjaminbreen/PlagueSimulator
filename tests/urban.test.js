import { test } from 'node:test'
import assert from 'node:assert/strict'
import { rollLife, letter } from '../src/lives.js'
import { atlas, plans, point, inside, distance, closest } from '../src/atlas.js'
import { parcels, paint } from '../src/parcels.js'
import { populationClock, prepare } from '../src/routines.js'
import { findOfDay } from '../src/story.js'
import { shipment, delivery } from '../src/exploration.js'
import { bridgeHeight } from '../src/masonry.js'

function setup(city, seed = 443) {
  const g = rollLife(city, seed),
    m = parcels(atlas(city, seed))
  prepare(g, m)
  return { g, m }
}
function inStreet(m, p) {
  const edge = m.locate(p)
  assert.ok(edge.gap < 0.00001, edge.edge.name + ' at ' + p + ' misses the walk by ' + edge.gap)
}
function walk(m, p, q) {
  const steps = m.route(p, q)
  assert.deepEqual(steps.at(-1), q)
  for (const end of steps) {
    for (let i = 0; i < 4; i++)
      inStreet(
        m,
        p.map((c, j) => c + ((end[j] - c) * i) / 4),
      )
    p = end
  }
}
for (const city of Object.keys(plans)) {
  const { g: life, m: plan } = setup(city)
  test(city + ' preserves its historic anchors and varies the houses and gardens', () => {
    const { m } = setup(city, 29)
    const repeat = setup(city).m
    const plots = (m) => m.lots.map((p) => [p.x, p.z, p.a, p.color, p.seed, p.kit])
    assert.deepEqual(plots(repeat), plots(plan))
    assert.deepEqual(m.landmarks, plan.landmarks)
    assert.deepEqual(m.stops.slice(0, m.ruralStart), plans[city].stops)
    assert.notDeepEqual(plots(m), plots(plan))
    assert.notDeepEqual(m.fields, plan.fields)
    assert.equal(new Set(m.lots.map((p) => p.kit)).size, 6)
    assert.ok(new Set(m.lots.map((p) => p.color)).size >= 8)
    assert.ok(m.lots.every((p) => paint(city, p.dye) === p.color))
  })
  test(city + ' has a walk to every public place and front door on each shore', () => {
    const m = plan
    for (const target of [...m.stops.map(point), ...m.lots.map((h) => h.door)]) {
      const from = m.region(target) ? m.fields.start : m.start
      inStreet(m, target)
      walk(m, from, target)
    }
    assert.ok(m.lots.length >= 100)
    assert.ok(m.lots.some((h) => h.field))
    for (let d = 0; d < 7; d++) {
      const g = structuredClone(life)
      g.model.day = d
      const item = findOfDay(g)
      assert.deepEqual(item.point, point(m.stops[m.clues[d][0]]))
      inStreet(m, item.point)
    }
  })
  test(city + ' keeps field paths clear and planting beds on dry ground across seeds', () => {
    for (let n = 1; n <= 8; n++) {
      const m = parcels(atlas(city, 17081 * n))
      assert.equal(m.soil.length, 6)
      if (!m.east)
        for (const p of [...m.lots, ...m.stalls, ...m.blocks]) {
          assert.ok(p.corners.every((q) => m.land.some((poly) => inside(q, poly))))
        }
      for (const [x, z, w, d] of m.soil)
        for (let i = 0; i <= 4; i++)
          for (let j = 0; j <= 4; j++) {
            const p = [x + w * (i / 4 - 0.5), z + d * (j / 4 - 0.5)]
            assert.ok(m.locate(p).gap > 0)
            if (!m.east) assert.ok(inside(p, m.land[2]))
          }
    }
  })
  test(city + ' families share a front door, follow the streets and retain their positions on reload', () => {
    const m = plan,
      g = structuredClone(life),
      clock = populationClock(m, g)
    assert.equal(clock.residents.length, g.model.people.length)
    const homes = new Map()
    for (let a of clock.residents) {
      const family = g.model.people[a.index].family
      if (!homes.has(family)) homes.set(family, a.house)
      assert.equal(homes.get(family), a.house)
      if (g.model.people[a.index].state === 2) assert.ok(a.indoors)
      for (const l of a.legs) {
        inStreet(m, l.v)
        inStreet(m, l.w)
        if (l.move) inStreet(m, [(l.v[0] + l.w[0]) / 2, (l.v[1] + l.w[1]) / 2])
      }
    }
    assert.equal(new Set(homes.values()).size, homes.size)
    g.settled = true
    const call = letter(g)
    assert.equal(call.name, clock.names.get(call.id).name)
    assert.equal(call.face, clock.names.get(call.id).face)
    clock.sample(25.52)
    const positions = clock.residents.map((a) => a.p)
    const save = JSON.parse(JSON.stringify(g))
    prepare(save, m)
    assert.deepEqual(
      populationClock(m, save).residents.map((a) => a.p),
      positions,
    )
    clock.sample(0.1)
    for (let a of clock.residents) assert.ok(distance(a.p, positions[a.index]) < 0.25)
  })
  test(
    city +
      ' lunch partners meet, ill people stay in, the dead leave the streets and dusk sends everyone home',
    () => {
      const g = structuredClone(life),
        m = plan
      g.model.people[1].state = 4
      g.model.people[3].state = 2
      const clock = populationClock(m, g)
      assert.equal(clock.names.get(1).alive, false)
      assert.ok(clock.names.get(3).indoors)
      assert.ok(clock.names.get(2).stops.some((s) => s.verb.includes('parcel')))
      g.hour = 1
      clock.sample(0)
      clock.sample(25)
      const pairs = clock.residents.filter((a) => a.partner != null)
      assert.ok(pairs.length > 10)
      for (let a of pairs) {
        const friend = clock.names.get(a.partner)
        assert.equal(friend.partner, a.index)
        assert.ok(Math.abs(distance(friend.p, a.p) - 1.28) < 0.01)
        assert.equal(a.place, friend.place)
      }
      g.hour = 2
      clock.sample(0)
      clock.sample(1200)
      for (let a of clock.residents) {
        assert.equal(a.indoors, true)
        assert.deepEqual(a.p, a.house.door)
      }
    },
  )
  test(city + ' only rewards one delivery per day and checks both ends', () => {
    const g = structuredClone(life),
      m = plan
    const before = g.coin,
      offer = shipment(g, m)
    assert.equal(delivery(g, m, 'pick'), undefined)
    g.pos = point(m.stops[offer.from])
    assert.ok(delivery(g, m, 'pick'))
    assert.equal(delivery(g, m, 'drop'), undefined)
    g.pos = point(m.stops[offer.to])
    assert.ok(delivery(g, m, 'drop'))
    assert.equal(g.coin, before + 4)
    assert.equal(g.hour, 0)
    assert.equal(delivery(g, m, 'drop'), undefined)
    g.pos = point(m.stops[offer.from])
    assert.equal(delivery(g, m, 'pick'), undefined)
    g.model.day++
    g.pos = point(m.stops[shipment(g, m).from])
    assert.ok(delivery(g, m, 'pick'))
  })
}
test('the only land crossing between the Rialto banks is the timber bridge', () => {
  const m = atlas('venice', 443)
  const path = m.route(point(m.stops[9]), point(m.stops[12]))
  assert.ok(path.some((p) => p[0] === 0 && p[1] === 0))
  assert.ok(bridgeHeight([0, 0]) > 1)
  assert.equal(bridgeHeight([15, 13]), 0)
  assert.deepEqual(m.route(m.start, m.fields.start), [])
})
test('the gate axis and courtyard in Damascus are continuous east–west walks', () => {
  const m = atlas('damascus', 443)
  const path = m.route([-69, 7], [155, -15])
  assert.ok(path.some((p) => p[0] === 0 && p[1] === 0))
  const court = m.route([-18, -55], [19, -55])
  assert.ok(court.some((p) => p[0] === -4 && p[1] === -55))
  assert.ok(m.route(m.start, m.fields.farm).some((p) => p[0] === 155 && p[1] === -15))
})

test('Venice walkers only leave dry land on the three marked bridges', () => {
  const m = atlas('venice', 721)
  for (const e of m.edges.filter((e) => !e.bridge)) {
    for (let i = 0; i <= 16; i++) {
      const p = e.a.map((a, k) => a + ((e.b[k] - a) * i) / 16)
      for (let j = 0; j < 16; j++) {
        const t = (j * Math.PI) / 8
        const q = [p[0] + Math.cos(t) * e.r, p[1] + Math.sin(t) * e.r]
        assert.ok(
          m.land.some((poly) => inside(q, poly)),
          e.name + ' at ' + q,
        )
      }
    }
  }
  assert.equal(m.edges.filter((e) => e.name.endsWith('footbridge')).length, 2)
})

test('the Barada stays clear of the Ghouta paths, plots and orchard edges', () => {
  for (let seed of [0, 1, 443, 1028, 85511, 31900]) {
    const m = parcels(atlas('damascus', seed))
    const clearance = (p) =>
      Math.min(...m.river.slice(1).map((q, i) => distance(closest(p, m.river[i], q), p))) - 2.7
    for (const e of m.edges) {
      for (let i = 0; i <= 12; i++) {
        const p = e.a.map((u, k) => u + ((e.b[k] - u) * i) / 12)
        assert.ok(clearance(p) > e.r, e.name + ' approaches the water at ' + p)
      }
    }
    for (const [x, z, w, d] of m.soil) {
      for (const a of [-1, 1])
        for (const b of [-1, 1]) assert.ok(clearance([x + (a * w) / 2, z + (b * d) / 2]) > 0)
    }
  }
})
