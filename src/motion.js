import { ascent, climb, haul, shoreExit, traverse, footing } from './climbing.js'
// The player's clock is independent of the city timetable. Distances are in
// street units. Small substeps keep fast turns and jumps consistent at low fps.
const clamp = (v, max = 1) => Math.max(-max, Math.min(max, v))
export const angleDelta = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const ease = (x, y, k, dt) => x + (y - x) * (1 - Math.exp(-k * dt))

export function motion() {
  const state = { phase: 0, clock: 0, steps: 0, jumps: 0, bumps: 0 }
  let transition
  function reset() {
    transition = null
    Object.assign(state, {
      vx: 0,
      vz: 0,
      speed: 0,
      run: 0,
      turn: 0,
      watch: 0,
      look: 0,
      lean: 0,
      impact: 0,
      side: 0,
      lift: 0,
      ground: 0,
      base: 0,
      roof: -1,
      rail: -1,
      climb: 0,
      mantle: 0,
      rung: 0,
      lastRung: 0,
      fall: false,
      swim: 0,
      haul: false,
      stroke: 0,
      splash: false,
      plunge: 0,
      wet: 0,
      spring: 0,
      launch: 0,
      brake: 0,
      held: false,
      vy: 0,
      air: 0,
      lead: 1,
      land: 0,
      buffer: 0,
      cooldown: 0,
      brace: 0,
      step: false,
      landed: false,
      hit: false,
    })
  }
  reset()
  function mount(l, p) {
    const s = state
    if (transition && s.rail >= 0) {
      transition.down = !transition.down
      return true
    }
    if (!l || transition || s.swim || s.lift || s.vy) return false
    transition = ascent(l, s.roof >= 0, p, s.base)
    s.rail = l.id
    s.vx = s.vz = s.buffer = s.speed = s.run = s.turn = s.land = s.lean = 0
    return true
  }
  function exit(p, bank) {
    if (transition || !state.swim || !bank) return false
    transition = shoreExit(p, bank, state.base)
    state.haul = true
    state.speed = state.vx = state.vz = 0
    return true
  }
  function jump(held = false) {
    if (transition || state.swim) return
    state.held = held
    // A tap just before touchdown carries into the next stride.
    if ((!state.vy && state.lift === state.ground) || (state.vy < 0 && state.air < 0.84)) state.buffer = 0.18
  }
  function vertical(h, indoors, fast, terrain) {
    const s = state
    if (s.buffer > 0 && !s.vy && s.lift === s.ground && s.cooldown <= 0) {
      s.buffer = 0
      s.vy = indoors ? 5.52 : fast ? 7.36 : 6.72
      s.launch = 1
      s.spring = 0
      s.lead = Math.sin(s.phase) >= 0 ? 1 : -1
      s.jumps++
      s.land = 0
    }
    s.buffer = Math.max(0, s.buffer - h)
    s.cooldown = Math.max(0, s.cooldown - h)
    s.land *= Math.exp(-h * 12)
    s.launch *= Math.exp(-h * 9)
    if (!indoors && s.vy > 0 && s.held && s.spring < 0.16) {
      s.vy += h * 6.4
      s.spring += h
    }
    if (s.vy !== 0 || s.lift > s.ground) {
      s.lift += h * (s.vy - 10 * h)
      s.vy -= 20 * h
      if (terrain) return
      if (s.lift <= s.ground) {
        s.lift = s.ground
        s.vy = 0
        s.cooldown = 0.07
        s.land = 1
        s.landed = true
      }
    }
    s.air = Math.sin(Math.min(Math.PI / 2, (s.lift - s.ground) * 2.4))
  }
  function resolve(s, walk, q) {
    const f = footing(s, walk, q)
    const y = s.base + s.lift
    s.ground = f.support
    if (y <= f.base + f.support + 0.00001 && s.vy <= 0) {
      s.fall = false
      s.base = f.base
      s.roof = f.roof
      s.lift = f.support
      s.air = 0
      if (f.water) {
        s.swim = s.wet = s.plunge = 1
        s.splash = true
        s.buffer = s.land = s.run = s.launch = s.impact = 0
        s.vx *= 0.52
        s.vz *= 0.52
      } else {
        s.land = Math.min(1.32, Math.max(0.45, -s.vy / 6.72))
        s.landed = true
        s.cooldown = 0.07
      }
      s.vy = 0
    } else {
      // Keep launch height through a gap, even when the surface below
      // changes by a full storey or a bridge falls away to the canal.
      s.air = Math.sin(Math.min(Math.PI / 2, Math.max(0, y - f.base - f.support) * 2.4))
    }
  }
  function impact(side, strength) {
    if (state.brace > 0 || state.air > 0.86) return false
    state.impact = strength
    state.side = side
    state.brace = 0.32
    state.hit = true
    state.bumps++
    return true
  }
  function advance(dt, p, facing, dx, dz, fast, walk, room, auto) {
    const s = state
    s.clock += dt
    s.step = s.landed = s.hit = s.splash = false
    s.wet = s.swim ? 1 : Math.max(0, s.wet - dt / 34)
    s.plunge *= Math.exp(-dt * 4.3)
    if (transition) {
      const result = s.haul ? haul(s, transition, dt) : climb(s, transition, dt, fast, facing)
      if (result.done) transition = null
      return result
    }
    const terrain = !room && walk?.terrain
    const walkSpeed = room ? 3.35 : 4.5
    const speed = fast ? (room ? 5.85 : 8.45) : walkSpeed
    const count = Math.ceil(dt * 90) || 1,
      h = dt / count
    let q = p
    for (let i = 0; i < count; i++) {
      if (!s.swim) {
        if (!terrain) s.ground = !room && s.lift ? walk.support(q) : 0
        else if (s.roof < 0 && !s.vy && !s.fall && s.lift === s.ground) {
          s.base = terrain.height(q)
          s.ground = s.lift ? walk.support(q) : 0
        }
        vertical(h, !!room, fast, terrain)
      }
      s.impact *= Math.exp(-h * 7.8)
      s.brace = Math.max(0, s.brace - h)
      const airborne = s.vy !== 0 || s.lift !== s.ground || s.fall
      if (auto) {
        if (terrain && airborne) resolve(s, walk, q)
        continue
      }
      const drive = dx || dz
      const oppose = Math.max(0, -(s.vx * dx + s.vz * dz) / 8.45)
      s.brake = Math.max(oppose, s.brake * Math.exp(-h * 10))
      const response = s.swim ? (drive ? 6 : 5) : airborne ? (drive ? 10 : 3.7) : drive ? 26 : 34
      const maxSpeed = s.swim ? (fast ? 4.18 : 2.78) : speed
      const impulse = maxSpeed * (1 - 0.46 * s.impact)
      s.vx = ease(s.vx, dx * impulse, response, h)
      s.vz = ease(s.vz, dz * impulse, response, h)
      if (Math.abs(s.vx) + Math.abs(s.vz) < 0.035) {
        s.vx = s.vz = 0
        if (terrain && airborne) resolve(s, walk, q)
        continue
      }
      const next = [q[0] + s.vx * h, q[1] + s.vz * h]
      const moved = room
        ? room.constrain(next)
        : terrain
          ? traverse(s, walk, q, next)
          : walk.move(q, next, s.lift)
      const vx = (moved[0] - q[0]) / h,
        vz = (moved[1] - q[1]) / h
      if (!s.swim && Math.hypot(s.vx - vx, s.vz - vz) > 4.7) impact(0, 0.63)
      // Corrections at a corner may deflect the step but cannot add speed.
      const v = Math.hypot(vx, vz)
      const limit = Math.min(1, maxSpeed / Math.max(0.001, v))
      s.vx = vx * limit
      s.vz = vz * limit
      q = moved
      if (terrain && airborne) resolve(s, walk, q)
    }
    if (auto) {
      q = auto
      s.vx = s.vz = 0
    }
    if (walk && !room && !s.lift && !s.vy && !s.swim && !s.fall && s.roof < 0) {
      if (!walk.free(q)) q = walk.constrain(q)
      if (terrain) s.base = terrain.height(q)
    }
    const distance = Math.hypot(q[0] - p[0], q[1] - p[1])
    const actual = distance / Math.max(0.001, dt)
    const moving = actual > 0.12
    const target = dx || dz ? Math.atan2(dx, dz) : moving ? Math.atan2(q[0] - p[0], q[1] - p[1]) : facing
    const turn = angleDelta(target - facing)
    const change = clamp(turn * (1 - Math.exp(-dt * 23)), dt * 19)
    s.turn = ease(s.turn, clamp(change / (Math.max(0.001, dt) * 12)), 18, dt)
    s.lean = ease(s.lean, clamp((actual - s.speed) / 4), 16, dt)
    s.speed = ease(s.speed, actual, 22, dt)
    s.run = ease(s.run, Math.max(0, clamp((actual - walkSpeed * 0.96) / (room ? 2.31 : 3.21))), 14, dt)
    if (s.swim) {
      const prev = Math.floor(s.stroke / (Math.PI * 2))
      s.stroke += dt * (2.41 + 1.59 * s.speed)
      s.step = prev !== Math.floor(s.stroke / (Math.PI * 2))
      return { p: q, facing: facing + change, moving }
    }
    const prev = Math.floor(s.phase / Math.PI + 0.5)
    s.phase += distance * (2.96 - 0.92 * s.run) * (room ? 1.2 : 1) * (1 - s.air * 0.91)
    if (!s.vy && s.lift === s.ground && moving && Math.floor(s.phase / Math.PI + 0.5) !== prev) {
      s.step = true
      s.steps++
    }
    return { p: q, facing: facing + change, moving }
  }
  function active() {
    const s = state
    return (
      transition ||
      s.swim ||
      s.wet ||
      s.vy ||
      s.vx ||
      s.vz ||
      s.lift !== s.ground ||
      s.buffer ||
      s.land > 0.002 ||
      s.impact > 0.002 ||
      s.speed > 0.01 ||
      Math.abs(s.turn) > 0.005
    )
  }
  return { state, advance, jump, reset, impact, active, mount, exit }
}

// Sweep against the people the player actually passed, including when a
// slow frame spans a shoulder. A brush briefly checks speed but never traps
// either person in a doorway.
export function brush(motor, people, from, to, facing, room, companion) {
  const dx = to[0] - from[0],
    dz = to[1] - from[1],
    d = Math.hypot(dx, dz)
  if (d < 0.001 || motor.state.air > 0.86 || motor.state.brace > 0) return
  for (const a of people) {
    if (!a.draw || a === companion || a.recoil > 0.14) continue
    const x = a.draw[0] - from[0],
      z = a.draw[1] - from[1]
    const ahead = (x * dx + z * dz) / d
    if (ahead < 0.1 || ahead > d + 1.1) continue
    const lateral = (x * dz - z * dx) / d
    if (Math.abs(lateral) > 0.79 || Math.hypot(Math.max(0, ahead - d), lateral) > 1.04) continue
    if (room && !room.line(from, a.draw)) continue
    const side = Math.sign(lateral) || (a.index & 1 ? -1 : 1)
    const strength = (0.45 + 0.51 * motor.state.run) * (1 - 0.42 * Math.abs(lateral))
    if (!motor.impact(side, strength)) return
    // Deflect away from the other shoulder, then let the player steer.
    const shove = 1.65 * strength
    motor.state.vx -= (side * shove * dz) / d
    motor.state.vz += (side * shove * dx) / d
    a.recoil = strength
    a.yieldSide = side
    a.yieldAngle = Math.atan2(dx, dz)
    a.startle = angleDelta(facing + Math.PI - a.heading)
    return
  }
}
