import { test } from 'node:test'
import assert from 'node:assert/strict'
import { atlas, point, distance } from '../src/atlas.js'
import { parcels } from '../src/parcels.js'
import { hasShop } from '../src/trades.js'
import { houseCut } from '../src/cutaway.js'

const east = parcels(atlas('damascus', 443)),
  west = parcels(atlas('venice', 443))
for (const m of [east, west]) {
  const w = m.walk
  test(m.city + ' lets the player leave the original street corridor', () => {
    const start = point(m.stops[2]),
      end = m.east ? [-7.64, -18] : [-54, -67.5]
    assert.ok(m.locate(end).gap > 0.5)
    assert.ok(distance(w.move(start, end), end) < 1e-6)
    assert.deepEqual(w.constrain(end), end)
    assert.deepEqual(w.route(start, end), [end])
  })

  test(m.city + ' routes to the exact doors and stops without crossing any solid object', () => {
    for (const q of [...m.stops.map(point), ...m.lots.map((p) => p.door)]) {
      const p = point(m.stops[m.region(q) ? m.ruralStart : 2])
      const path = w.route(p, q)
      assert.deepEqual(path.at(-1), q)
      for (const [i, dest] of path.entries()) assert.ok(w.line(i ? path[i - 1] : p, dest))
    }
    for (const p of m.lots) {
      const center = [p.x, p.z]
      assert.equal(w.free(center), false)
      const end = w.move(p.door, center)
      assert.ok(distance(p.door, end) > 0.44 && distance(p.door, end) < 0.5)
      assert.ok(w.free(end))
    }
  })
  test(m.city + ' closes shops and removes their street displays at night', () => {
    const shop = m.lots.find(hasShop)
    const q = shop.at(0.329 * shop.w, shop.d / 2 + 0.55)
    assert.equal(w.free(q), false)
    w.setHour(3)
    assert.equal(w.free(q), true)
    w.setHour(0)
    assert.equal(w.free(q), false)
  })
  test(m.city + ' keeps a rotated house intact until it comes between camera and player', () => {
    const p = { ...m.lots[0], halfHeight: 4, radius: 9 }
    const orbit = (d) => {
      const [x, z] = p.at(0, d)
      return houseCut(p, p.door, { x, z, y: 5 }, 1.1)
    }
    assert.equal(orbit(p.d / 2 + 9), 0)
    assert.equal(orbit(-6), 1)
    assert.equal(orbit(p.d / 2 + 0.78), 0)
  })
}
test('The mosque court, both portals and city gates allow passage while stonework stops a walk', () => {
  const w = east.walk
  assert.ok(w.line([-15, -55], [15, -55]))
  assert.ok(!w.line([-5, -58.08], [5, -58.08]))
  assert.ok(!w.free([13, -60]))
  for (const [x, z, a] of east.gates) {
    assert.ok(w.free([x, z]))
    assert.ok(!w.free([x + 5 * Math.cos(a), z - 5 * Math.sin(a)]))
  }
  assert.ok(!w.free([0, -95]))
})
test('The bridge, two footbridges and landing are walkable, open water is not', () => {
  const w = west.walk
  for (const e of west.edges.filter((e) => e.bridge)) assert.ok(w.line(e.a, e.b))
  assert.ok(!w.free([-5, 5]))
  assert.ok(w.line([-35, -57], [-35, -67]))
  assert.deepEqual(w.route([0, 0], west.fields.start), [])
  const rail = w.move([0, 0], [-13, 15])
  assert.ok(distance([0, 0], rail) > 2.2 && distance([0, 0], rail) < 2.4)
})
