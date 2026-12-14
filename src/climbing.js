import { distance } from './atlas.js'
const mix = (a, b, t) => a + (b - a) * t
const line = (p, q, t) => [mix(p[0], q[0], t), mix(p[1], q[1], t)]
const smooth = (x) => x * x * (3 - 2 * x)
const along = (p, v, d) => [p[0] + v[0] * d, p[1] + v[1] * d]

// Climb one rung per half cycle, then carry the hips over the coping.
// The same curve plays backwards when descending or reversing en route.
export function ascent(l, down, p, y) {
  const base = down ? l.foot : p,
    end = down ? p : l.end
  const duration = l.steps * 0.122 + 0.77
  return { l, base, end, down, duration, t: down ? duration : 0, y: down ? y : l.y }
}
export function climb(s, move, dt, fast, facing) {
  const { l, down, duration, base, end } = move
  const before = move.t
  const t = (move.t = Math.max(0, Math.min(duration, before + (down ? -1 : 1) * dt * (fast ? 1.39 : 1))))
  const alongRail = Math.max(0, Math.min(1, (t - 0.23) / (duration - 0.77)))
  const approach = smooth(Math.min(1, t / 0.23))
  const over = Math.max(0, (t - duration + 0.54) / 0.54)
  const handhold = line(l.base, l.top, alongRail)
  const ledge = along(handhold, l.outward, 0.41)
  const p = line(line(base, ledge, approach), end, smooth(over))
  s.climb = approach * (1 - smooth(over))
  s.rung = l.steps * alongRail * Math.PI
  s.mantle = Math.sin(Math.PI * over)
  s.base = mix(alongRail * l.height, move.y, smooth(over)) + s.mantle * 0.34
  s.rail = l.id
  s.step = Math.floor(s.rung / Math.PI) !== Math.floor(s.lastRung / Math.PI)
  s.lastRung = s.rung
  const angle = l.facing - facing
  const done = t === duration || t === 0
  if (done) {
    s.rail = -1
    s.roof = t === 0 ? -1 : l.id
    s.mantle = s.climb = s.rung = 0
    s.base = t === 0 ? 0 : move.y
  }
  return {
    p,
    facing: facing + Math.atan2(Math.sin(angle), Math.cos(angle)) * (1 - Math.exp(-dt * 18)),
    done,
    moving: false,
  }
}

// Retain tangential movement at eaves, chimneys, the shore and boats.
function slide(p, next, accept) {
  if (accept(next)) return next
  const a = [p[0], next[1]],
    b = [next[0], p[1]]
  if (accept(a)) return a
  if (accept(b)) return b
  return p
}

export function traverse(s, walk, p, next) {
  const t = walk.terrain
  if (s.swim) return slide(p, next, t.clearWater)
  const airborne = s.vy !== 0 || s.ground < s.lift || s.fall
  if (s.roof >= 0 || s.fall) {
    const y = s.base + s.lift
    const accept = (q) => {
      if (!walk.inBounds(q)) return false
      const r = t.surface(q, s.roof, airborne || !walk.free(p))
      if (!r) return airborne && (walk.free(q) || t.clearWater(q) || walk.support(q) > 0)
      const pots = t.all[r.id]?.pots
      if (
        pots &&
        y < r.y + 0.78 &&
        pots.some(
          ([x, z]) =>
            Math.hypot(q[0] - x, q[1] - z) < 0.56 &&
            Math.hypot(q[0] - x, q[1] - z) < Math.hypot(p[0] - x, p[1] - z),
        )
      )
        return false
      return !r.blocked && r.y <= y + 0.245 && (airborne || r.y >= y - 0.27)
    }
    const q = slide(p, next, accept)
    const r = t.surface(q, s.roof, airborne || !walk.free(p))
    if (!airborne) {
      if (r) {
        s.roof = r.id
        s.base = r.y
      }
      return q
    }
    s.fall = true
    if (!r) s.roof = -1
    else if (r.id !== s.roof) s.roof = r.id
    return q
  }
  if (!airborne) return walk.move(p, next, s.lift)
  // A jump can cross the shore. Guided routes, pedestrians and animals
  // always use the ordinary, dry walking mesh.
  const q = walk.move(p, next, s.base + s.lift - t.height(next), true)
  if (!t.clearWater(q) && walk.openWater(q)) return p
  return q
}

export function footing(s, walk, q) {
  const t = walk.terrain
  const r = s.roof >= 0 ? t.surface(q, s.roof, true) : null
  if (r) return { base: r.y, support: 0, roof: r.id }
  if (t.clearWater(q)) return { base: t.waterY, support: 0, roof: -1, water: true }
  return { base: t.height(q), support: walk.support(q), roof: -1 }
}

export function shoreExit(p, end, level) {
  return { p, end, level, t: 0, duration: 0.41 + distance(p, end) * 0.09 }
}
export function haul(s, move, dt) {
  const t = Math.min(1, (move.t += dt) / move.duration)
  s.mantle = Math.sin(Math.PI * t)
  s.swim = 1 - smooth(Math.min(1, t * 1.48))
  s.base = mix(move.level, 0, smooth(t)) + s.mantle * 0.36
  s.haul = t < 1
  if (!s.haul) {
    s.swim = s.mantle = 0
    s.land = 0.64
    s.landed = true
  }
  return {
    p: line(move.p, move.end, smooth(t)),
    facing: Math.atan2(move.end[0] - move.p[0], move.end[1] - move.p[1]),
    moving: false,
    done: !s.haul,
  }
}
