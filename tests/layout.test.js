import { buildingPlan } from '../src/buildings.js'
import { atlas } from '../src/atlas.js'
import { parcels } from '../src/parcels.js'
import assert from 'node:assert/strict'
import { test } from 'node:test'
for (const city of ['damascus', 'venice']) {
  test(city + ' households have varied layouts, reachable work stations and unobstructed entry', () => {
    const layouts = new Set()
    for (const seed of [443, 935, 19251]) {
      const m = parcels(atlas(city, seed))
      for (const lot of m.lots) {
        const plan = buildingPlan(lot, m.east)
        layouts.add(plan.layout)
        const name = city + ' ' + lot.id + ' ' + plan.layout
        assert.ok(plan.zones.length >= 4, name)
        assert.ok(plan.free(plan.spawn), name)
        for (const q of [plan.entry, plan.fromWindow, ...plan.stations.map((a) => a.at)]) {
          assert.ok(plan.free(q), name + ' ' + q)
          const path = plan.route(plan.spawn, q)
          assert.deepEqual(path.at(-1), q, name)
          for (const [i, b] of path.entries()) assert.ok(plan.line(path[i - 1] ?? plan.spawn, b), name)
        }
      }
    }
    assert.ok(layouts.size >= 10)
  })
}
