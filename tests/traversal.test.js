import assert from 'node:assert/strict'
import { test } from 'node:test'
import { atlas, distance } from '../src/atlas.js'
import { parcels } from '../src/parcels.js'
import { motion } from '../src/motion.js'
import { soak } from '../src/soaking.js'

const maps = ['damascus', 'venice'].map((city) => parcels(atlas(city, 443)))
function player(m, p) {
  const motor = motion()
  let facing = 0
  return {
    motor,
    s: motor.state,
    get pos() {
      return p
    },
    advance(n, dx = 0, dz = 0, fast = false, hz = 60) {
      for (let j = 0; j < n; j++) {
        const result = motor.advance(1 / hz, p, facing, dx, dz, fast, m.walk)
        assert.ok(result.p.every(Number.isFinite))
        p = result.p
        facing = result.facing
      }
    },
  }
}

test('Water ruins loose food, books, silk and perishable cargo, leaving vessels and currency intact', () => {
  const bag = ['fish', 'candle', 'bread', 'fruit', 'perfume', 'flask', 'book', 'silk']
  const game = {
    bread: 3,
    coin: 4,
    urban: { bag, accepted: { item: 'a sack of flour' } },
    log: [],
    model: { day: 4 },
  }
  const summary = soak(game)
  assert.match(summary, /3 bread/)
  assert.match(summary, /delivery/)
  assert.equal(game.urban.bag, bag)
  assert.deepEqual(bag, ['candle', 'perfume', 'flask'])
  assert.equal(game.coin, 4)
  assert.equal(game.bread, 0)
  assert.equal(game.urban.accepted, false)
  game.urban.accepted = { item: 'a flask of wine' }
  soak(game)
  assert.equal(game.log.length, 1)
  assert.equal(game.urban.accepted.item, 'a flask of wine')
})
test('Holding a jump gives extra height, including from a sprint', () => {
  for (const hz of [20, 60, 90]) {
    const peaks = []
    for (const [held, run] of [
      [false, false],
      [true, false],
      [true, true],
    ]) {
      const hero = player(maps[0], [0, 0])
      hero.motor.jump(held)
      let peak = 0
      for (let i = 0; i < hz; i++) {
        hero.advance(1, 0, 0, run, hz)
        peak = Math.max(peak, hero.s.lift)
      }
      assert.equal(hero.s.lift, 0)
      peaks.push(peak)
    }
    assert.ok(peaks[1] > peaks[0] + 0.23 && peaks[2] > peaks[1] + 0.18)
  }
})
for (const m of maps) {
  const w = m.walk,
    t = w.terrain,
    l = t.ladders[0]
  test(m.city + ' places ladders on clear ground with a reachable landing and a reversible climb', () => {
    assert.ok(t.ladders.length > 16)
    for (const step of t.ladders) {
      const hero = player(m, step.foot)
      assert.ok(w.free(step.foot) && w.free(step.base))
      assert.equal(t.ladder(step.foot, -1), step)
      assert.ok(hero.motor.mount(step, hero.pos))
      hero.advance(25)
      assert.ok(hero.s.base > 0 && hero.s.climb > 0)
      hero.motor.mount(null, hero.pos)
      hero.advance(40)
      assert.equal(hero.s.rail, -1)
      assert.equal(hero.s.base, 0)
      assert.ok(distance(hero.pos, step.foot) < 0.01)
      hero.motor.mount(step, hero.pos)
      hero.advance(120, 0, 0, true, 20)
      assert.equal(hero.s.rail, -1)
      assert.equal(hero.s.roof, step.id)
      assert.equal(t.ladder(hero.pos, hero.s.roof), step)
      assert.equal(t.surface(hero.pos).y, hero.s.base)
      hero.motor.mount(step, hero.pos)
      hero.advance(120, 0, 0, true, 20)
      assert.equal(hero.s.roof, -1)
      assert.ok(w.free(hero.pos))
    }
  })
  test(m.city + ' stops a run at the eaves but allows a full running jump to a second house', () => {
    const a = (Math.PI * (m.east ? 6 : 21)) / 12,
      dx = Math.sin(a),
      dz = Math.cos(a)
    for (const jump of [false, true]) {
      const hero = player(m, l.foot)
      hero.motor.mount(l, l.foot)
      hero.advance(355)
      hero.advance(16, dx, dz, true)
      if (jump) hero.motor.jump(true)
      hero.advance(45, dx, dz, true)
      hero.advance(90)
      assert.ok(hero.s.roof >= 0)
      assert.equal(hero.s.vy, 0)
      assert.equal(hero.s.roof !== l.id, jump)
      assert.equal(hero.s.base, t.surface(hero.pos, hero.s.roof, true).y)
    }
  })
  test(m.city + ' can jump back to the street without snapping to the house', () => {
    const hero = player(m, l.foot)
    hero.motor.mount(l, l.foot)
    hero.advance(355)
    hero.motor.jump(true)
    hero.advance(54, ...l.outward, true)
    hero.advance(115)
    assert.equal(hero.s.roof, -1)
    assert.equal(hero.s.vy, 0)
    assert.ok(w.free(hero.pos))
  })
  test(
    m.city + ' requires an intentional jump into water and lets a swimmer pull out on clear ground',
    () => {
      const start = m.east ? [0, -91.4] : [0, 0],
        theta = m.east ? Math.PI : -Math.atan2(13, 15)
      for (const hz of [20, 60, 90]) {
        const hero = player(m, start)
        const dir = [Math.sin(theta), Math.cos(theta)]
        hero.advance(hz, ...dir, true, hz)
        assert.ok(w.free(hero.pos))
        assert.equal(hero.s.swim, 0)
        hero.motor.jump(true)
        let splashes = 0
        for (let j = 0; j < hz * 1.7; j++) {
          hero.advance(1, ...dir, !m.east, hz)
          splashes += Number(hero.s.splash)
        }
        assert.equal(splashes, 1)
        assert.equal(hero.s.swim, 1)
        assert.ok(t.clearWater(hero.pos))
        hero.motor.jump()
        hero.advance(12)
        assert.equal(hero.s.jumps, 1)
        let bank
        for (let j = 0; j < hz * 9; j++) {
          bank = t.bank(hero.pos, theta)
          if (bank) break
          hero.advance(1, ...(m.east ? dir : [15 / Math.sqrt(394), 13 / Math.sqrt(394)]), true, hz)
        }
        assert.ok(bank)
        assert.ok(hero.motor.exit(hero.pos, bank))
        hero.advance(hz, 0, 0, false, hz)
        assert.equal(hero.s.swim, 0)
        assert.ok(hero.s.wet > 0.9)
        assert.ok(w.free(hero.pos))
        hero.advance(360, 0, 0, false, 10)
        assert.equal(hero.s.wet, 0)
      }
    },
  )
}
