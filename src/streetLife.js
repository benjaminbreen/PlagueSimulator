import { distance, point } from './atlas.js'
import { angleDelta } from './motion.js'
import { random } from './simulation.js'

const names = {
  damascus: [
    'Fig',
    'Apricot',
    'Ink',
    'Sesame',
    'Pearl',
    'Olive',
    'Saffron',
    'Mulberry',
    'Almond',
    'Date',
    'Mint',
    'Cumin',
    'Rose',
    'Pip',
  ],
  venice: [
    'Pepper',
    'Nutmeg',
    'Moth',
    'Sardine',
    'Amber',
    'Salt',
    'Ribbon',
    'Velvet',
    'Grape',
    'Toast',
    'Copper',
    'Basil',
    'Lemon',
    'Pip',
  ],
}

// Animals keep the same home and appearance when a player revisits a lane.
// Only the animal keeping up with the player needs a long route.
export function streetLife(map) {
  const rng = random(map.seed + 918),
    animals = [],
    walk = map.walk
  const anchors = [map.start, ...map.stops.map(point)]
  let follower = null,
    serial = 0
  let cooldown = 0
  function place(kind, index, offset = 0) {
    const home = anchors[index]
    for (let j = 0; j < 36; j++) {
      const theta = index === 0 && j === 0 ? 2.13 : j * 2.4 + rng() * 0.23 + offset
      const r = index === 0 && j === 0 ? 1.86 : 1.55 + rng() * (offset ? 3.1 : 1.7)
      const p = [home[0] + r * Math.sin(theta), home[1] + r * Math.cos(theta)]
      if (!walk.free(p) || !walk.line(home, p) || animals.some((a) => distance(p, a.p) < 1.16)) continue
      const cat = kind === 'cat'
      animals.push({
        kind,
        name: cat ? names[map.city][serial++ % names[map.city].length] : null,
        variant: Math.floor(rng() * 6),
        size: 0.9 + rng() * 0.2,
        home: p,
        p,
        angle: theta + Math.PI,
        mode: 'idle',
        phase: rng() * 6.28,
        time: rng() * 18,
        speed: 0,
        rest: 1.5 + rng() * 4,
        pace: 0,
        sitting: 0,
        look: 0,
        reach: 0,
        path: [],
        next: 0,
        wait: 0,
      })
      return
    }
  }
  const f = map.ruralStart
  for (const i of [0, 3, 1, 4, 6, 8, 10, 12, 14, 16, 18, f + 1, f + 3, f + 5]) place('cat', i)
  for (const i of [2, 3, 5, 9, 13, 15, f + 2, f + 4]) place('dog', i, 1.5)
  for (const i of [4, 11, f + 2, f + 4, f + 6]) for (let j = 1; j <= 3; j++) place('hen', i, j * 2.09)

  function assign(a, mode, goal, pace, route = false) {
    a.mode = mode
    a.path = walk.line(a.p, goal) ? [goal] : route ? walk.route(a.p, goal) : []
    a.pace = pace
  }
  function idle(a) {
    a.path = []
    a.speed = 0
    a.mode = 'idle'
    a.rest = 1 + rng() * 4.2
    a.sit = a.kind !== 'hen' && rng() < 0.48
  }
  function release() {
    if (!follower) return
    follower.wait = 12
    follower.next = 0
    follower.mode = 'home'
    follower.path = []
    follower = null
    cooldown = 8
  }
  function adopt(a) {
    if (follower !== a) release()
    follower = a
    a.path = []
    a.next = 0
    a.wait = 0
    a.mode = 'follow'
    a.rest = 0
    a.sit = false
    cooldown = 0
  }
  function call(player, chosen = null) {
    if (follower && (!chosen || chosen === follower)) {
      const cat = follower
      release()
      return { cat, following: false }
    }
    const cat =
      chosen ??
      animals
        .filter(
          (a) => a.kind === 'cat' && map.region(a.p) === map.region(player) && distance(a.p, player) < 18,
        )
        .sort((a, b) => distance(a.p, player) - distance(b.p, player))[0]
    if (!cat || distance(cat.p, player) > 18 || !walk.route(cat.p, player).length) return null
    adopt(cat)
    return { cat, following: true }
  }
  function roam(a, angle, r, mode) {
    for (const turn of [0, 0.6, -0.6, 1.2, -1.2, 2, -2]) {
      const q = [a.p[0] + r * Math.sin(angle + turn), a.p[1] + r * Math.cos(angle + turn)]
      if (!walk.free(q) || !walk.line(a.p, q)) continue
      assign(a, mode, q, mode === 'flee' ? (a.kind === 'hen' ? 3.45 : 4.1) : a.kind === 'hen' ? 0.71 : 1.18)
      return true
    }
    return false
  }
  function update(dt, player, speed, people = []) {
    if (dt <= 0) return
    cooldown = Math.max(0, cooldown - dt)
    if (follower && (map.region(follower.p) !== map.region(player) || distance(follower.p, player) > 34))
      release()
    const close = []
    for (const a of animals) {
      const d = distance(a.p, player)
      if (d > 46 && a !== follower) {
        if (a.mode === 'home' && distance(a.home, player) > 46) {
          a.p = a.home
          idle(a)
        }
        continue
      }
      a.time += dt
      a.next -= dt
      a.wait = Math.max(0, a.wait - dt)
      if (!walk.free(a.p)) a.p = walk.constrain(a.p)
      const toward = Math.atan2(player[0] - a.p[0], player[1] - a.p[1])
      const cat = a.kind === 'cat',
        hen = a.kind === 'hen'
      if (cat && !follower && !a.wait && !cooldown && speed < 2 && d < 2.85 && walk.line(a.p, player)) {
        a.reach += dt
        if (a.reach > 0.88) adopt(a)
      } else a.reach = 0
      if (a === follower) {
        const sit = d < 1.68 && speed < 0.25
        a.rest = sit ? a.rest + dt : 0
        a.sit = sit && a.rest > 1.1
        if (d < 0.78 && a.next <= 0) {
          roam(a, toward + Math.PI + 0.35, 0.84, 'follow')
          a.next = 0.2
        } else if (d > 1.46 && a.next <= 0 && walk.free(player)) {
          // Take corners on foot rather than cutting through a building.
          assign(a, 'follow', player.slice(), Math.min(10.9, 1.64 + d * 1.42 + speed * 0.52), true)
          a.next = a.path.length > 1 ? 0.36 : 0.125
        } else if (d < 1.31 && d >= 0.78) a.path = []
      } else if (a.mode === 'home' || distance(a.home, a.p) > 7.6) {
        if (distance(a.p, a.home) < 0.24) idle(a)
        else if (a.next <= 0 && !a.path.length) {
          assign(a, 'home', a.home, 2.46, true)
          a.next = 1.65
        }
      } else if (d < (speed > 4.9 ? 2.88 : hen ? 1.47 : 0.94) && a.next <= 0 && walk.line(a.p, player)) {
        roam(a, toward + Math.PI + (rng() - 0.5) * 1.37, hen ? 2.85 : 2.34, 'flee')
        a.next = 0.68
      } else if (!a.path.length) {
        if (a.mode !== 'idle') idle(a)
        if ((a.rest -= dt) <= 0 && !(cat && d < 3 && speed < 2)) {
          const angle =
            distance(a.p, a.home) > 4.6 ? Math.atan2(a.home[0] - a.p[0], a.home[1] - a.p[1]) : rng() * 6.28
          if (!roam(a, angle, 0.88 + rng() * (hen ? 1.67 : 3.6), 'wander')) idle(a)
        }
      }
      const previous = a.p
      let budget = dt * a.pace
      while (a.path.length && budget > 0) {
        const q = a.path[0],
          len = distance(q, a.p)
        if (len < 0.024) {
          a.path.shift()
          continue
        }
        const k = Math.min(1, budget / len)
        const next = [a.p[0] + (q[0] - a.p[0]) * k, a.p[1] + (q[1] - a.p[1]) * k]
        const moved = walk.move(a.p, next)
        if (distance(moved, next) > 0.025) {
          a.path = []
          a.next = 0.15
          break
        }
        a.p = moved
        budget -= len
        if (k === 1) a.path.shift()
      }
      // Give boots and passing animals a little room. Keep pushes on land.
      function avoid(p, space) {
        const dx = a.p[0] - p[0],
          dz = a.p[1] - p[1],
          r = dx * dx + dz * dz
        if (r >= space * space || r < 1e-8) return
        const k = Math.min(1, dt * 12) * (space / Math.sqrt(r) - 1)
        a.p = walk.move(a.p, [a.p[0] + dx * k, a.p[1] + dz * k])
      }
      if (d < 2) avoid(player, 0.77)
      for (const b of close) avoid(b.p, 0.69)
      if (d < 14) for (const b of people) if (b.draw) avoid(b.draw, 0.62)
      close.push(a)
      const travel = distance(previous, a.p)
      const moving = travel > dt * 0.14
      const desired = moving
        ? Math.atan2(a.p[0] - previous[0], a.p[1] - previous[1])
        : d < 3.2
          ? toward
          : a.angle
      const blend = 1 - Math.exp(-dt * 11)
      a.angle += angleDelta(desired - a.angle) * blend
      a.look +=
        ((d < 4.6 ? Math.max(-0.84, Math.min(0.84, angleDelta(toward - a.angle))) : 0) - a.look) * blend
      a.sitting += ((!moving && a.sit ? 1 : 0) - a.sitting) * (1 - Math.exp(-dt * 5))
      a.speed += (travel / dt - a.speed) * blend
      a.phase += travel * (hen ? 13.9 : Math.max(3.15, 9.2 - 0.99 * a.speed))
    }
  }
  return {
    animals,
    call,
    update,
    get follower() {
      return follower
    },
  }
}
