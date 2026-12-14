import test from 'node:test'
import assert from 'node:assert/strict'
import { atlas, distance } from '../src/atlas.js'
import { parcels } from '../src/parcels.js'
import { prepare, populationClock } from '../src/routines.js'
import { rollLife, night, nightEvent, can } from '../src/lives.js'
import { buildingPlan, storehouse } from '../src/buildings.js'
import { household } from '../src/household.js'
import { shopClosed } from '../src/walking.js'
import { remember, memory, rumor, shelter, greeting, invited, witness } from '../src/quarter.js'
import { neighbors } from '../src/neighbors.js'
import { trails, claim, quay } from '../src/trails.js'
import { crossing } from '../src/passage.js'

function setup(city, seed = 443, save) {
  const g = save ?? rollLife(city, seed),
    m = parcels(atlas(city, seed))
  prepare(g, m)
  const c = populationClock(m, g)
  const notes = trails(m, g, c)
  return { m, g, c, notes }
}
function tomorrow(g, c) {
  g.model.day++
  g.model.history.push({ states: g.model.people.map((p) => p.state) })
  c.sample(0)
}
const clone = (g) => JSON.parse(JSON.stringify(g))

for (const city of ['venice', 'damascus']) {
  test(city + ' visitors, closed counters, empty rooms and a return after mourning', () => {
    const { g, m, c } = setup(city)
    const lot = m.lots.find(
      (l) =>
        l.status?.first != null &&
        !l.status.closed &&
        !m.lots[l.status.friend].status.closed &&
        buildingPlan(l, m.east).goods,
    )
    const family = c.quarter.homes.get(lot)
    const patient = family[0],
      guest = family[1],
      host = m.lots[lot.status.friend]
    const p = buildingPlan(lot, m.east),
      s = storehouse(g, 'lot' + lot.id)
    const inside = () => household(p, lot, g, c, s)
    assert.equal(shopClosed(lot, 0), false)
    g.model.people[patient.index].state = 2
    tomorrow(g, c)
    assert.equal(shopClosed(lot, 0), true)
    assert.equal(
      inside()
        .members(p.spawn, 0)
        .some((a) => a.task.serves != null),
      false,
    )
    assert.equal(
      c.quarter.homes.get(host).some((a) => a.stops.some((o) => o.verb.includes(patient.name))),
      true,
    )
    g.model.people[patient.index].state = 4
    tomorrow(g, c)
    assert.equal(lot.status.empty, true)
    assert.equal(patient.alive, false)
    assert.equal(guest.lodging, host)
    assert.deepEqual(guest.p, host.door)
    assert.equal(inside().occupants.length, 0)
    assert.equal(inside().disturb(p.spawn, 15), '')
    const h = household(buildingPlan(host, m.east), host, g, c, storehouse(g, 'lot' + host.id))
    assert.ok(h.occupants.includes(guest))
    assert.ok(!h.occupants.includes(patient))
    const restored = setup(city, 443, clone(g))
    assert.equal(restored.c.names.get(guest.index).lodging.id, host.id)
    tomorrow(g, c)
    assert.equal(lot.status.left, 2)
    tomorrow(g, c)
    assert.equal(lot.status.returned, true)
    assert.equal(guest.lodging, null)
    assert.ok(inside().occupants.includes(guest))
    assert.ok(!inside().occupants.includes(patient))
    assert.equal(shopClosed(lot, 0), false)
  })
  test(city + ' gossip waits one shift, stays local, survives a reload and stops after restitution', () => {
    let { g, m, c } = setup(city)
    const a = c.residents.find((a) => !a.house.status.closed)
    const lot = a.house,
      other = m.lots[lot.status.friend]
    const first = greeting(g, lot, a)
    assert.equal(first, '')
    assert.ok(greeting(g, lot, a).includes(g.name))
    remember(g, lot, a, 'brought bread')
    witness(g, lot, a, 'take the bread')
    assert.ok(greeting(g, lot, a).includes('I saw you take the bread'))
    assert.ok(!rumor(g, memory(g, other)))
    g.hour++
    const reload = setup(city, 443, clone(g))
    const b = reload.c.names.get(a.index)
    assert.equal(rumor(reload.g, memory(reload.g, other)).name, a.name)
    assert.ok(!rumor(reload.g, memory(reload.g, m.homes[0])))
    const noop = () => {}
    const social = neighbors(
      reload.g,
      { map: reload.m, clock: reload.c },
      { notify: noop, save: noop, close: noop, hud: noop },
    )
    reload.g.coin = 3
    social.action('makeGood', lot.id)
    assert.equal(reload.g.coin, 1)
    assert.ok(!rumor(reload.g, memory(reload.g, other)))
    assert.ok(greeting(reload.g, b.house, b).includes('brought bread'))
    assert.ok(!invited(reload.g, memory(reload.g, b.house)))
  })
  test(city + ' a favor earns one supper, including when the player has no bread', () => {
    const { g, m, c } = setup(city)
    const a = c.residents.find((a) => !a.house.status.closed)
    remember(g, a.house, a, 'shared your bread')
    assert.ok(!shelter(g, a.house))
    tomorrow(g, c)
    assert.ok(shelter(g, a.house))
    assert.ok(!shelter(g, a.house))
    g.bread = 0
    g.night = true
    g.hour = 3
    g.immune = true
    // Use an ordinary nightly choice from a real saved life.
    g.model.history[1] = clone(g.model.history[0])
    const i = nightEvent(g)
      .slice(2)
      .findIndex(([, cost]) => can(g, cost))
    const report = night(g, i)
    assert.ok(report.some((line) => line.includes('kept your bread')))
    assert.ok(!report.some((line) => line.includes('No supper')))
    assert.ok(!shelter(g, a.house))
  })
  test(city + ' every neighborhood has two unique letters and a reachable roof or ground-floor cache', () => {
    for (const seed of [443, 9, 118]) {
      const { m, g, c, notes } = setup(city, seed)
      for (const a of c.residents)
        if (a.friend != null) assert.equal(a.outside, c.names.get(a.friend).outside)
      assert.equal(new Set(notes.map((t) => t.key)).size, notes.length)
      assert.equal(new Set(notes.map((t) => t.letter)).size, notes.length)
      for (const h of m.lots) assert.ok(notes.filter((t) => t.district === h.district).length >= 2)
      for (const t of notes) {
        assert.ok(t.letter && t.item.source && t.owner.name)
        if (t.type !== 'roof') continue
        const l = t.ladder
        assert.ok(m.walk.free(l.foot))
        assert.ok(distance(l.end, t.pos) > 1.8)
        const r = m.walk.terrain.surface(t.pos, l.id)
        assert.ok(!r.blocked && r.id === l.id)
      }
      const t = notes[0],
        before = g.favor
      assert.ok(claim(g, t, 'return'))
      assert.equal(g.favor, before + 2)
      assert.ok(memory(g, t.owner.house).help.deed.includes(t.item.title.toLowerCase()))
      assert.ok(!claim(g, t, 'sell'))
      const again = setup(city, seed, clone(g))
      assert.ok(!claim(again.g, again.notes[0], 'return'))
      assert.equal(again.g.favor, before + 2)
    }
  })
}
test('Both quay landings are walkable and the shuttle avoids moored boats', () => {
  const { m } = setup('venice')
  for (const q of quay) assert.ok(m.walk.free(q))
  const t = m.walk.terrain
  for (const [x, z, a] of [
    [-47, -72, -0.39],
    [-31, -66, -0.42],
    [-50, -88, -0.53],
  ])
    t.hull(x, z, a, 1)
  for (let i = 0; i <= 100; i++) assert.ok(t.clearWater(crossing(i / 100)))
})
