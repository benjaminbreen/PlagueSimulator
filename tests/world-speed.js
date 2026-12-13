// Measure the JavaScript work independently from the GPU and the browser.
import { performance } from 'node:perf_hooks'
import { atlas } from '../src/atlas.js'
import { parcels } from '../src/parcels.js'
import { rollLife } from '../src/lives.js'
import { populationClock, prepare } from '../src/routines.js'

function stats(list) {
  list.sort((a, b) => a - b)
  return {
    median: list[Math.floor(list.length / 2)].toFixed(3),
    p95: list[Math.floor(list.length * 0.95)].toFixed(3),
  }
}
for (const city of ['venice', 'damascus']) {
  const setup = [],
    schedules = [],
    frames = [],
    doors = []
  for (let i = 1; i <= 20; i++) {
    const g = rollLife(city, 443 * i)
    const start = performance.now()
    const m = parcels(atlas(city, g.seed))
    prepare(g, m)
    setup.push(performance.now() - start)
    doors.push(m.lots.length)
    const time = performance.now()
    const clock = populationClock(m, g)
    schedules.push(performance.now() - time)
    for (let shift = 0; shift < 3; shift++) {
      g.hour = shift
      clock.sample(0)
      for (let j = 0; j < 4; j++) {
        const tick = performance.now()
        for (let frame = 0; frame < 120; frame++) clock.sample(1 / 60)
        frames.push((performance.now() - tick) / 120)
      }
    }
  }
  console.log(
    city,
    JSON.stringify({
      homes: [Math.min(...doors), Math.max(...doors)],
      mapMs: stats(setup),
      firstScheduleMs: stats(schedules),
      perTickMs: stats(frames),
    }),
  )
}
