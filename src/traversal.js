import { distance } from './atlas.js'
import { random } from './simulation.js'
import { bridgeHeight } from './walking.js'

// Project a point back into the 6.6 m facade template, including the lean
// used by the renderer. Both ends of a ladder follow that same transform.
const at = (p, u, v, y) => p.at(((u + p.lean[0] * y) * p.w) / 6.6, ((v + p.lean[1] * y) * p.d) / 6.6)
const eaves = (p) => p.floors * 3.25 + 0.15
const pitch = Math.tan(0.424)
const ridge = 0.68 + 0.12 / Math.cos(0.424) + pitch * 1.76
const tile = (v) => ridge - pitch * Math.abs(v)

function sample(p, point, east, halo = false) {
  const x = point[0] - p.x,
    z = point[1] - p.z
  const a = ((x * p.u[0] + z * p.u[1]) * 6.6) / p.w,
    b = ((x * p.v[0] + z * p.v[1]) * 6.6) / p.d
  const h = eaves(p)
  let y = h + 0.045
  if (!east) {
    const v = b - p.lean[1] * (h + ridge)
    y = h + ridge - (pitch * Math.abs(v)) / (1 - pitch * Math.sign(v) * p.lean[1])
  }
  const u = a - p.lean[0] * y,
    v = b - p.lean[1] * y
  if (Math.abs(u) > (east ? 3.38 : 3.63) || Math.abs(v) > (east ? 3.38 : 3.62)) {
    if (!halo || Math.abs(a) > 3.3 + 2.13 / p.w || Math.abs(b) > 3.3 + 2.13 / p.d) return
    // The street collider stands one boot's width out from the masonry.
    // Let a falling player clear that margin before testing the street.
    return { id: p.id, y: (h + (east ? 0.56 : tile(Math.min(3.62, Math.abs(v))))) * p.stretch }
  }
  const style = p.style
  const inside = (cx, cz, w, d) => Math.abs(u - cx) < w / 2 && Math.abs(v - cz) < d / 2
  let blocked = false
  if (east) {
    if (Math.max(Math.abs(u), Math.abs(v)) > 3.045) y = h + 0.56
    if ((style === 0 || style === 2) && inside(-1.84, -1.79, 2.65, 2.66)) y = h + 1.8
    if (style === 1 || style === 2) {
      for (const k of [-1, 1])
        for (const j of [-1, 1]) if (inside(0.44 + 1.8 * k, 1.42 + j * 1.18, 0.49, 0.49)) blocked = true
      if (inside(0.41, 1.45, 3.81, 0.79)) y = h + 0.254
    } else if (inside(1.06, 0.63, 3.08, 2.83)) y = h + 0.18
    if (style === 3 && inside(0, -1.84, 5.62, 0.44)) blocked = true
  } else {
    if (inside([1.86, 0.75, 1.86, 2.17][style], 1.3, 0.94, 0.96)) blocked = true
    if (style <= 1 && inside(-1.8, -1.312, 0.91, 0.92)) blocked = true
    if ((style === 1 || style === 3) && inside(style === 1 ? -1.17 : -1.86, 1.735, 2.06, 1.86)) y = h + 2.15
    if (style === 2 && inside(0, 0, 3.2, 3.21)) {
      y = h + 1.884
      if (Math.abs(v) > 1.29) y = h + 2.68
    }
  }
  return { id: p.id, y: y * p.stretch, blocked, u, v }
}

export function traversal(m) {
  const walk = m.walk,
    east = m.east
  const all = m.lots.concat(m.blocks),
    grid = new Map()
  const bin = (x) => Math.floor(x / 10)
  const key = (x, z) => x + z * 1024
  for (const p of all) {
    const rng = random((p.seed ?? m.seed + 259 * p.id) + 331)
    p.style = Math.floor(rng() * 4)
    p.stretch = 0.871 + 0.254 * rng()
    p.lean = [(rng() - 0.5) * 0.041, (rng() - 0.5) * 0.063]
    p.tintRoll = rng()
    const radius = Math.hypot(p.w, p.d) * 0.68
    for (let i = bin(p.x - radius); i <= bin(p.x + radius); i++)
      for (let j = bin(p.z - radius); j <= bin(p.z + radius); j++) {
        const k = key(i, j)
        if (!grid.has(k)) grid.set(k, [])
        grid.get(k).push(p)
      }
  }
  function surface(q, prefer = -1, halo = false) {
    let best
    for (const p of grid.get(key(bin(q[0]), bin(q[1]))) ?? []) {
      const r = sample(p, q, east, halo)
      if (!r) continue
      if (r.id === prefer) return r
      if (!best || r.y > best.y) best = r
    }
    return best
  }

  const ladders = []
  function addLadder(p) {
    const h = eaves(p)
    // A side wall avoids the shop awning. On the front, use the strip
    // beside the door. Never put a rung across a doorway or a counter.
    for (const [du, dv] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const length = du ? p.w : p.d
      const outward = [du * p.u[0] + dv * p.v[0], du * p.u[1] + dv * p.v[1]]
      for (const offset of dv === 1 ? [-1.32, 1.32, -1.61] : [0, -0.76, 0.85, 1.72, -1.94]) {
        const anchor = (r, y) => at(p, du * r + dv * offset, dv * r - du * offset, y)
        const topY = h + (east ? 0.56 : tile(dv ? 3.53 : offset))
        const top = anchor(east ? 3.43 : 3.73, topY)
        const foot = anchor(3.3 + (6.6 * 1.18) / length, 0)
        const base = anchor(3.3 + (6.6 * 0.77) / length, 0)
        const end = anchor(2.52, h + (east ? 0.045 : tile(dv ? 2.52 : offset)))
        const land = sample(p, end, east)
        if (!land || land.blocked || land.y > topY * p.stretch + 0.6) continue
        if (east && [1, 2].includes(p.style) && land.v > 0 && land.u > -1.7) continue
        if (!walk.line(foot, base) || !walk.line(foot, anchor(3.3 + (6.6 * 1.78) / length, 0))) continue
        if (distance(foot, p.door) < 1.16 || distance(foot, m.start) < 1.25) continue
        if (ladders.some((l) => distance(l.foot, foot) < 16)) return
        ladders.push({
          id: p.id,
          foot,
          base,
          top,
          end,
          outward,
          y: land.y,
          height: topY * p.stretch,
          facing: Math.atan2(-outward[0], -outward[1]),
          steps: Math.round((topY * p.stretch) / 0.36),
        })
        return
      }
    }
  }
  for (const p of [...m.lots].sort((a, b) => distance(a.door, m.start) - distance(b.door, m.start)))
    addLadder(p)
  function ladder(q, roof) {
    let found,
      best = 1.77
    for (const l of ladders) {
      if (roof >= 0 && l.id !== roof) continue
      const d = distance(q, roof >= 0 ? l.end : l.foot)
      if (d < best && (roof >= 0 || (distance(q, all[l.id].door) > 0.96 && walk.line(q, l.foot)))) {
        found = l
        best = d
      }
    }
    return found
  }

  const boats = []
  function hull(x, z, a, scale) {
    const body = { x, z, c: Math.cos(a), s: Math.sin(a), scale }
    boats.push(body)
    return body
  }
  function clearWater(q) {
    if (!walk.openWater(q)) return false
    for (const boat of boats) {
      const x = q[0] - boat.x,
        z = q[1] - boat.z
      if (Math.abs(x) > 6 || Math.abs(z) > 6) continue
      const u = (x * boat.c - z * boat.s) / (3.72 * boat.scale),
        v = (x * boat.s + z * boat.c) / (1.18 * boat.scale)
      if (u * u + v * v < 1) return false
    }
    return true
  }
  function bank(q, angle) {
    for (let i = 0; i < 16; i++) {
      const a = angle + (Math.ceil(i / 2) * (i % 2 ? 1 : -1) * Math.PI) / 8
      for (const d of [1.18, 1.72, 2.14]) {
        const point = [q[0] + d * Math.sin(a), q[1] + d * Math.cos(a)]
        if (!walk.free(point) || bridgeHeight(point)) continue
        let clear = true
        for (let j = 1; j < 8; j++) {
          const u = [q[0] + (d * Math.sin(a) * j) / 8, q[1] + (d * Math.cos(a) * j) / 8]
          if (!clearWater(u) && !walk.free(u)) {
            clear = false
            break
          }
        }
        if (clear) return point
      }
    }
  }
  return {
    ladders,
    ladder,
    surface,
    all,
    hull,
    clearWater,
    bank,
    waterY: east ? 0.05 : -0.56,
    height: east ? () => 0 : bridgeHeight,
  }
}
