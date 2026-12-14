import assert from 'node:assert/strict'
import { test } from 'node:test'
import { atlas, distance } from '../src/atlas.js'
import { parcels } from '../src/parcels.js'
import { motion, brush, angleDelta } from '../src/motion.js'
import { streetLife } from '../src/streetLife.js'
import { navigation } from '../src/floorplan.js'
import { pedestrians } from '../src/pedestrians.js'

const maps = ['damascus', 'venice'].map((city) => parcels(atlas(city, 443)))
const flat = { free: () => true, move: (p, q) => q, support: () => 0 }

test('Walk, sprint and brake consistently at different frame rates', () => {
  for (const hz of [10, 30, 60, 120]) {
    const motor = motion()
    let p = [0, 0]
    for (let i = 0; i < hz; i++) p = motor.advance(1 / hz, p, 0, 0, 1, false, flat).p
    assert.ok(p[1] > 4.2 && p[1] < 4.5)
    const end = p[1]
    for (let i = 0; i < hz; i++) p = motor.advance(1 / hz, p, 0, 0, 1, true, flat).p
    assert.ok(p[1] - end > 8.15 && p[1] - end < 8.5)
    const stop = p
    for (let i = 0; i < hz; i++) p = motor.advance(1 / hz, p, 0, 0, 0, false, flat).p
    assert.ok(distance(stop, p) < 0.27)
    assert.ok(!motor.active())
    assert.ok(motor.state.steps > 7)
  }
})
test('Turning follows the short arc across north and eases out of a reversal', () => {
  const drive = motion()
  assert.ok(Math.abs(angleDelta(2 * Math.PI - 0.1) + 0.1) < 0.001)
  const step = drive.advance(1 / 60, [0, 0], 0, 0, -1, true, flat)
  assert.ok(step.facing > 0 && step.facing < 0.4)
  assert.ok(drive.state.turn > 0.1)
  let { p, facing } = step
  for (let i = 0; i < 24; i++) ({ p, facing } = drive.advance(1 / 60, p, facing, 0, -1, true, flat))
  assert.ok(Math.abs(facing - Math.PI) < 0.01)
})
test('Jumps have one apex, absorb the landing and accept a late buffered tap', () => {
  const motor = motion(),
    s = motor.state
  motor.jump()
  let max = 0,
    sign = 0
  for (let i = 0; i < 42; i++) {
    if (i === 13) motor.jump()
    const before = s.vy
    motor.advance(1 / 60, [0, 0], 0, 0, 0, false, flat)
    if (s.vy < 0 && before >= 0) sign++
    max = Math.max(max, s.lift)
    assert.ok(s.lift >= 0 && !s.step)
  }
  assert.ok(Math.abs(max - 1.129) < 0.002)
  assert.equal(sign, 1)
  assert.ok(s.land > 0.5 && s.lift === 0)
  assert.equal(s.jumps, 1)
  motor.jump()
  let tapped = false
  for (let i = 0; i < 52; i++) {
    motor.advance(1 / 60, [0, 0], 0, 0, 0, false, flat)
    if (!tapped && s.lift < 0.32 && s.vy < 0) {
      motor.jump()
      tapped = true
    }
  }
  assert.equal(s.jumps, 3)
  motor.reset()
  assert.equal(s.lift, 0)
  assert.equal(s.vy, 0)
})
test('A shoulder check makes a pedestrian sidestep once and leaves their schedule intact', () => {
  const motor = motion()
  const a = {
    index: 5,
    draw: [0.1, 1.1],
    p: [0.1, 1.1],
    facing: Math.PI,
    heading: Math.PI,
    threshold: 1,
    walking: false,
  }
  const solve = pedestrians({ constrain: (p) => p })
  solve([a], [0, 0], 0.016, 1)
  motor.state.run = 1
  brush(motor, [a], [0, 0], [0, 0.22], 0)
  brush(motor, [a], [0, 0], [0, 0.4], 0)
  assert.equal(motor.state.bumps, 1)
  assert.ok(motor.state.vx < 0 && a.recoil > 0.65)
  solve([a], [0, 0.22], 0.016, 1)
  assert.ok(a.draw[0] > 0.1)
  assert.deepEqual(a.p, [0.1, 1.1])
  motor.reset()
  motor.state.air = 1
  a.recoil = 0
  brush(motor, [a], [0, 0], [0, 0.35], 0)
  assert.equal(motor.state.bumps, 1)
})
test('Running jumps indoors stay within walls and furniture', () => {
  const room = navigation(8, 8, [{ x: 0, z: 0, u: 3, d: 0.25 }])
  const drive = motion()
  drive.jump()
  let p = [0, 2.2]
  for (let i = 0; i < 8; i++) {
    p = drive.advance(0.14, p, Math.PI, 0, -1, true, null, room).p
    assert.ok(room.free(p) && p[1] > 0.46)
    assert.ok(drive.state.lift < 0.77)
  }
})
for (const m of maps) {
  test(m.city + ' allows jumping over a field fence and never through a wall', () => {
    const w = m.walk,
      [x, z, , d] = m.soil[2],
      edge = z + d / 2
    for (const jump of [false, true]) {
      const driver = motion()
      let p = [x, edge + 2.65]
      if (jump) driver.jump()
      for (let i = 0; i < 55; i++) {
        const next = driver.advance(1 / 60, p, Math.PI, 0, -1, true, w).p
        assert.ok(distance(p, next) < 0.15)
        p = next
      }
      assert.ok(w.free(p))
      assert.ok(jump ? p[1] < edge - 2 : p[1] > edge)
    }
    for (const lot of m.lots) {
      const q = w.move(lot.door, [lot.x, lot.z], 1.25)
      assert.ok(distance(q, lot.door) < 0.49)
    }
  })
  test(m.city + ' keeps a following cat on the ground through turns and along city routes', () => {
    const street = streetLife(m)
    let p = m.start
    for (let i = 0; i < 95; i++) street.update(1 / 60, p, 0)
    const cat = street.follower
    assert.equal(cat.name, m.east ? 'Fig' : 'Pepper')
    assert.ok(street.animals.filter((a) => a.kind === 'cat').length >= 10)
    for (const to of m.walk.route(p, m.east ? [-4, -55] : [32, 10])) {
      const start = p,
        n = Math.ceil(distance(p, to) / 0.14)
      for (let i = 1; i <= n; i++) {
        p = start.map((x, k) => x + ((to[k] - x) * i) / n)
        street.update(1 / 60, p, 8.4)
        assert.ok(m.walk.free(cat.p))
        assert.ok(distance(p, cat.p) < 5)
      }
    }
    for (let i = 0; i < 180; i++) street.update(1 / 60, p, 0)
    assert.equal(street.follower, cat)
    assert.ok(cat.sitting > 0.94 && distance(p, cat.p) < 1.7)
    assert.equal(street.call(p).following, false)
    street.update(0.1, p, 0)
    assert.equal(street.follower, null)
    assert.equal(street.call(p).cat, cat)
    street.update(0.1, m.fields.farm, 0)
    assert.equal(street.follower, null)
  })
  test(m.city + ' dogs and hens scatter when a runner approaches', () => {
    const life = streetLife(m)
    for (const kind of ['dog', 'hen']) {
      const a = life.animals.find((b) => b.kind === kind)
      const player = a.p.slice()
      life.update(0.1, player, 8)
      assert.equal(a.mode, 'flee')
      for (let k = 0; k < 13; k++) life.update(0.032, player, 8)
      assert.ok(distance(a.p, player) > 1)
      assert.ok(m.walk.free(a.p))
    }
  })
}
