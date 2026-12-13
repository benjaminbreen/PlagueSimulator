import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pedestrians } from '../src/pedestrians.js'
import { point, distance, atlas } from '../src/atlas.js'
import { parcels } from '../src/parcels.js'
import { rollLife } from '../src/lives.js'
import { prepare, populationClock } from '../src/routines.js'

for (const city of ['damascus', 'venice']) {
  test(city + ' pedestrians pass, disperse, and stay on the street', () => {
    const m = parcels(atlas(city, 443)),
      g = rollLife(city, 443)
    prepare(g, m)
    const clock = populationClock(m, g),
      solve = pedestrians(m),
      hero = point(m.stops[2])
    let peak = 0,
      close = 0,
      checks = 0,
      maxStep = 0
    for (let h = 0; h < 3; h++) {
      g.hour = h
      let previous = new Map()
      for (let frame = 0; frame < 220; frame++) {
        clock.sample(frame ? 0.1 : 0)
        const all = clock.residents.filter((a) => a.alive && !a.indoors)
        solve(all, hero, 0.1, h)
        const local = all.filter((a) => distance(a.draw, hero) < 12)
        peak = Math.max(peak, local.filter((a) => distance(a.draw, hero) < 5).length)
        for (const [i, a] of local.entries()) {
          assert.ok(distance(a.draw, hero) > 0.87)
          if (a.threshold === 1) assert.ok(m.locate(a.draw).gap < 0.00001)
          if (previous.has(a.index)) maxStep = Math.max(maxStep, distance(a.draw, previous.get(a.index)))
          for (let j = 0; j < i; j++) {
            if (distance(a.draw, local[j].draw) < 0.73) close++
            checks++
          }
        }
        previous = new Map(local.map((a) => [a.index, a.draw]))
      }
    }
    assert.ok(peak <= 16, String(peak))
    assert.ok(checks > 100)
    assert.ok(close / checks < 0.0005, String(close) + ' / ' + checks)
    assert.ok(maxStep < 0.57, String(maxStep))
  })
}
