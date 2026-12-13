import { atlas, distance, point } from '../src/atlas.js'
import { parcels } from '../src/parcels.js'
import { prepare, populationClock } from '../src/routines.js'
import { rollLife } from '../src/lives.js'
import { performance } from 'node:perf_hooks'

export function benchmark(city, seed, seconds = 60) {
  const m = parcels(atlas(city, seed)),
    g = rollLife(city, seed)
  prepare(g, m)
  const clock = populationClock(m, g)
  const spots = city === 'damascus' ? [2, 1, 6, 17] : [6, 2, 14, 4]
  const metrics = spots.map((index) => ({ place: m.stops[index][0], peak: 0, crowding: 0, checks: 0 }))
  let maxOut = 0,
    total = 0,
    start = performance.now()
  for (let shift = 0; shift < 3; shift++) {
    g.hour = shift
    clock.sample(0)
    for (let step = 0; step < seconds * 5; step++) {
      clock.sample(0.2)
      const out = clock.residents.filter((a) => a.alive && !a.indoors)
      maxOut = Math.max(maxOut, out.length)
      for (const [n, metric] of metrics.entries()) {
        const place = point(m.stops[spots[n]])
        const nearby = out.filter((a) => distance(place, a.p) < 5)
        metric.peak = Math.max(metric.peak, nearby.length)
        metric.checks++
        metric.crowding += nearby.length
      }
      total++
    }
  }
  console.log(
    city,
    seed,
    'peak outdoors',
    maxOut,
    'samples',
    total,
    'ms/sample',
    ((performance.now() - start) / total).toFixed(3),
  )
  for (let q of metrics)
    console.log(q.place, 'within 5m avg', +(q.crowding / q.checks).toFixed(1), 'peak', q.peak)
}
for (const city of ['damascus', 'venice']) for (const seed of [443, 19251, 935]) benchmark(city, seed)
