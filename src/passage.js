import { citizen } from './actors.js'
import { boat } from './masonry.js'
import { Batch, group } from './geometry.js'
import { quay } from './trails.js'
import { distance } from './atlas.js'

// A shuttle along the inside of the bend. The arc clears the moored craft.
const first = [-35, -68.38],
  last = [-62.3, -73.22]
export function crossing(t) {
  const a = 1 - t
  const curve = (start, b, c, end) =>
    a * a * a * start + 3 * a * a * t * b + 3 * a * t * t * c + t * t * t * end
  const p = [curve(first[0], -42, -55, last[0]), curve(first[1], -71, -83, last[1])]
  return p
}
export function passage(parent, mats, terrain) {
  const craft = boat(parent, mats, ...first, -0.22)
  craft.scale.setScalar(0.72)
  const rower = citizen(craft, mats, 9, false, 6, 'Boatman')
  rower.g.scale.multiplyScalar(1.24)
  rower.g.position.x = 1.74
  rower.g.rotation.y = -Math.PI / 2
  const oar = group(craft, 1.38, 1.17, -0.69),
    b = new Batch()
  b.rod([0, 0.345, 1.14], [0, -1.54, -1.86], 0.046, 0xb37647)
  b.rod([0, -0.78, 0], [0, 0.015, 0], 0.083, 0x703b20)
  b.oval(0, -1.58, -2, 0.29, 0.09, 0.91, 0xc28450, [-0.56, 0, 0])
  b.finish(oar, mats)
  const marker = new Batch()
  for (const [x, z] of quay) {
    marker.cyl(x + 1.06, 0.56, z, 0.055, 0.084, 1.79, 0x75452c)
    for (let j = 0; j < 4; j++) marker.cyl(x + 1.06, 0.68 + 0.14 * j, z, 0.069, 0.07, 0.084, 0xfff4cf)
    marker.box(x + 1.42, 1.29, z, 0.7, 0.32, 0.033, 0xb42b21)
    marker.box(x + 1.39, 1.29, z, 0.19, 0.19, 0.042, 0xffdc91, [0, 0, 0.785])
  }
  marker.finish(parent, mats)
  const hull = terrain.hull(...first, craft.rotation.y, 0.72)
  let ride = null,
    docked = null,
    clock = 0
  function set(t) {
    const [x, z] = crossing(t),
      [u, v] = crossing(t + 0.001)
    const a = Math.atan2(v - z, x - u)
    craft.position.set(x, -0.467 + 0.026 * Math.sin(clock * 3.12), z)
    craft.rotation.set(0.036 * Math.sin(clock * 2.48), a, 0.021 * Math.cos(clock * 1.71), 'YXZ')
    Object.assign(hull, { x, z, c: Math.cos(a), s: Math.sin(a) })
    rower.animate(clock, 0.016, false, false, ride ? 3 : 0, 0)
    rower.g.position.y += 0.24
    oar.rotation.y = ride ? 0.56 * Math.sin(clock * 4) : 0.45
    oar.rotation.x = ride ? 0.16 * Math.cos(clock * 4) : -0.48
  }
  return {
    get active() {
      return !!ride
    },
    stop() {
      ride = null
      docked = null
    },
    dock(p) {
      return quay.findIndex((q) => distance(p, q) < 1.65)
    },
    idle(p, time) {
      if (ride) return
      clock = time
      const which = distance(p, quay[0]) <= distance(p, quay[1]) ? 0 : 1
      if (docked == null || distance(p, quay[which]) < 6) docked = which
      craft.visible = distance(p, quay[docked]) < 42
      if (craft.visible) set(docked)
    },
    start(p, i) {
      if (ride || !quay[i] || distance(p, quay[i]) >= 1.65) return false
      craft.visible = true
      ride = { from: i, elapsed: 0 }
      return true
    },
    advance(dt, pose) {
      ride.elapsed += dt
      const u = Math.min(1, ride.elapsed / 9)
      const f = u * u * (3 - 2 * u)
      clock += dt
      set(ride.from ? 1 - f : f)
      pose.base = craft.position.y + 0.38
      pose.clock += dt
      if (u >= 1) {
        docked = 1 - ride.from
        const dest = quay[docked].slice()
        ride = null
        return { p: dest, arrived: true, facing: 0 }
      }
      return {
        p: [craft.position.x, craft.position.z],
        moving: false,
        facing: ((ride.from ? 1 : -1) * Math.PI) / 2 + craft.rotation.y,
      }
    },
  }
}
