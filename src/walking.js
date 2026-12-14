import { closest, distance, inside } from './atlas.js'
import { hasShop } from './trades.js'

// Shared by the scenery and footpaths. Openings at the gates are real gaps.
export function ramparts(m) {
  const segments = []
  for (let i = 1; i < m.walls.length; i++) {
    const p = m.walls[i - 1],
      q = m.walls[i],
      d = distance(p, q)
    const n = Math.ceil(d / 10)
    for (let j = 0; j < n; j++) {
      const r = (j + 0.5) / n,
        x = p[0] + (q[0] - p[0]) * r,
        z = p[1] + (q[1] - p[1]) * r
      if (m.gates.some((g) => distance([x, z], g) < 7)) continue
      segments.push([x, z, d / n + 0.1, 1.83, Math.atan2(p[1] - q[1], q[0] - p[0])])
    }
  }
  return segments
}

export const landings = [
  [-57, -70, -0.318],
  [-40, -65, -0.304],
  [-77, -85, -0.714],
  [-29, -59, -0.615],
]

export const span = Math.hypot(15, 13)
export const ramp = (t) => Math.min(1.49, Math.max(0, 1 - Math.abs(t)) * span * 0.095)
export const bridgeHeight = (p) =>
  Math.abs(13 * p[0] - 15 * p[1]) / span < 2.94 ? ramp((15 * p[0] + 13 * p[1]) / 394) : 0

const radius = 0.3
const clamp = (x, r) => Math.min(r, Math.max(-r, x))
function rect(x, z, w, d, a = 0) {
  return { x, z, u: w / 2, v: d / 2, c: Math.cos(a), s: Math.sin(a) }
}
function overlaps(p, b, r) {
  const x = p[0] - b.x,
    z = p[1] - b.z
  const u = Math.max(0, Math.abs(x * b.c - z * b.s) - b.u),
    v = Math.max(0, Math.abs(x * b.s + z * b.c) - b.v)
  return u * u + v * v < r * r
}
function offset(x, z, a, u, v) {
  return [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)]
}

export function shopClosed(lot, hour) {
  return !!lot.status?.closed || hour === 3 || (hour === 2 && lot.id % 3 !== 0)
}

export function walking(m) {
  const [left, top, right, bottom] = m.bounds
  const bins = new Map(),
    decks = []
  const bin = (n) => Math.floor(n / 6),
    key = (i, j) => i + j * 1024
  let search,
    hour = 0
  function solid(x, z, w, d, a = 0, r = radius) {
    const b = { ...rect(x, z, w, d, a), r, height: Infinity }
    const span = Math.hypot(w, d) * 0.5 + r
    for (let i = bin(x - span); i <= bin(x + span); i++)
      for (let j = bin(z - span); j <= bin(z + span); j++) {
        const k = key(i, j)
        if (!bins.has(k)) bins.set(k, [])
        bins.get(k).push(b)
      }
    search = null
    return b
  }
  const post = (x, z, r) => solid(x, z, 0, 0, 0, r + radius)
  for (const p of [...m.blocks, ...m.lots]) {
    solid(p.x, p.z, p.w, p.d, p.a)
    if (!p.door) continue
    const shop = hasShop(p),
      t = shop ? 0.41 : 0.35
    const counter = solid(
      ...p.at(p.w * 0.329, p.d * (0.5 + t / 6.6)),
      p.w * 0.254,
      p.d * (shop ? 0.119 : 0.066),
      p.a,
    )
    const goods = post(...p.at(-p.w * 0.331, p.d * 0.556), 0.29)
    if (shop) counter.lot = goods.lot = p
    else counter.height = 0.51
    goods.height = 0.79
  }
  for (const p of m.stalls) {
    solid(...p.at(0, 0.46), 3.53, 0.893, p.a)
    for (const s of [-1, 1]) for (const k of [-1, 1]) post(...p.at(s * 1.91, k * 0.838), 0.075)
    solid(...p.at(1.28, -0.45), 0.94, 0.94, p.a)
    post(...p.at(-1.92, 0.03), 0.32)
  }
  for (const [type, x, z, w, d, a] of m.landmarks) {
    if (type === 'mosque') {
      solid(0, -49.7, 27, 6.21)
      solid(0, -63, 27, 1.03)
      for (let j = -5; j <= 5; j++) post(j * 2.34, -61.65, 0.23)
      for (let j = 0; j <= 9; j++) post(j * 2.6 - 11.7, -53.19, 0.26)
      for (const s of [-1, 1]) for (const k of [-1, 1]) solid(13 * s, -55 + k * 5.19, 1.06, 6.75)
      post(0, -58.08, 1.51)
      for (let j = 0; j < 8; j++) post(...offset(-8.46, -59.55, (j * Math.PI) / 4, 0, 1.89), 0.24)
    } else if (type === 'loggia') {
      for (const s of [-1, 1]) for (let j = -3; j <= 3; j += 2) post(...offset(x, z, a, j, 2.78 * s), 0.26)
    } else {
      solid(x, z, w, d, a)
      if (type === 'citadel')
        for (let j = 0; j < 4; j++)
          for (const k of [-1, 0, 1]) {
            const yaw = (j * Math.PI) / 2
            solid(...offset(x, z, yaw, k * 10.76, 11), 5, 5.7, yaw)
          }
    }
  }
  if (m.east) {
    for (const z of [-21.53, -27.75, -33.23]) for (const x of [-10.29, 1.43]) post(x, z, 0.108)
    for (const segment of m.ramparts) solid(...segment)
    for (const [x, z, a] of m.gates)
      for (const k of [-1, 1]) solid(...offset(x, z, a, 5.03 * k, 0), 4.64, 5.64, a)
    for (let i = 1; i < m.river.length; i++) {
      const p = m.river[i - 1],
        q = m.river[i]
      solid(
        (p[0] + q[0]) / 2,
        (p[1] + q[1]) / 2,
        distance(p, q) + 1,
        5.4,
        Math.atan2(p[1] - q[1], q[0] - p[0]),
        0.07,
      ).river = true
    }
  } else {
    for (const e of m.edges.filter((e) => e.bridge)) {
      const x = (e.a[0] + e.b[0]) / 2,
        z = (e.a[1] + e.b[1]) / 2,
        a = Math.atan2(e.a[1] - e.b[1], e.b[0] - e.a[0])
      const main = e.name === 'Rialto bridge',
        half = main ? 2.65 : e.r + 0.139,
        len = main ? e.d : e.d - 2
      decks.push(rect(x, z, len, half * 2, a))
      for (const s of [-1, 1]) solid(...offset(x, z, a, 0, half * s), len, 0.13, a).height = 0.995
    }
    decks.push(rect(-35, -62.6, 3.15, 9.4))
    for (const s of [-1, 1]) for (let j = 0; j < 4; j++) post(-35 + s * 1.67, -58 - j * 2.95, 0.16)
    for (const [x, z, a] of landings) {
      decks.push(rect(...offset(x, z, a, 0, -1.45), 2.9, 3.04, a))
      for (const s of [-1, 1]) solid(...offset(x, z, a, s * 1.49, -1.4), 0.17, 2.8, a)
      solid(...offset(x, z, a, -0.88, -1.15), 0.78, 1.67, a)
      solid(...offset(x, z, a, 0.6, -1.25), 0.87, 1.83, a)
    }
  }
  for (const [x, z, w, d] of m.soil) for (const s of [-1, 1]) solid(x, z + (s * d) / 2, w, 0.1).height = 0.81
  const { farm, dock, end, mid } = m.fields
  const [mx, mz] = m.fields.mill
  solid(mx - 6, mz + 2.7, 6, 6.6)
  solid(mx - 7.7, mz + 7.61, 2.7, 0.71)
  for (let j = -1; j <= 1; j++) post(mx - 6 + j, mz + 6.5, 0.23)
  solid(mx - 2, mz + (m.east ? 2.72 : 4), 1.5, m.east ? 3.1 : 1.3)

  const edge = {},
    water = {}
  const inBounds = ([x, z]) => x >= left && x <= right && z >= top && z <= bottom
  function hit(p, lift = 0, flying = false) {
    const [x, z] = p
    if (!inBounds(p)) return edge
    const list = bins.get(key(bin(x), bin(z)))
    if (list)
      for (const b of list)
        if (
          !(flying && b.river) &&
          lift < b.height &&
          overlaps(p, b, b.r) &&
          !(b.lot && shopClosed(b.lot, hour))
        )
          return b
    if (
      !flying &&
      !m.east &&
      !m.land.some((poly) => inside(p, poly)) &&
      !decks.some((d) => overlaps(p, d, 0.001))
    )
      return water
    return null
  }
  function openWater(p) {
    const b = hit(p)
    return b === water || !!b?.river
  }
  const free = (p) => !hit(p)
  // A foot can land on a low rail. Solid walls have no reachable top.
  function support(p) {
    const b = hit(p)
    return Number.isFinite(b?.height) ? b.height : 0
  }
  // Move loose farm supplies away from thresholds and open paths.
  m.supplies = []
  for (const [x, z] of [farm, dock, end, mid]) {
    for (const [side, r] of [
      [2.8, 0.23],
      [-2.4, 0.47],
    ]) {
      for (const [dx, dz] of [
        [side, 2],
        [side, -2],
        [side * 1.3, 2],
        [side * 1.3, -2],
        [side * 2, 1],
      ]) {
        const p = [x + dx, z + dz]
        if (!free(p) || m.lots.some((l) => distance(p, l.door) < 1.3) || m.locate(p).gap < r) continue
        post(...p, r)
        m.supplies.push([...p, side > 0])
        break
      }
    }
  }
  // Project the remaining step along the wall, including rotated facades
  // and round corners. Never snap a moving player across a narrow obstacle.
  function move(from, to, lift = 0, flying = false) {
    const n = Math.ceil(distance(from, to) / 0.12) || 1,
      dx = (to[0] - from[0]) / n,
      dz = (to[1] - from[1]) / n
    let p = from
    for (let i = 0; i < n; i++) {
      const q = [p[0] + dx, p[1] + dz],
        b = hit(q, lift, flying)
      if (!b) {
        p = q
        continue
      }
      let nx, nz, depth
      if (b === edge) {
        p = [Math.max(left, Math.min(q[0], right)), Math.max(top, Math.min(q[1], bottom))]
        if (hit(p, lift, flying)) return from
        continue
      } else if (b === water) {
        let best = Infinity
        for (const poly of m.land)
          for (let j = 0; j < poly.length; j++) {
            const a = poly[j],
              end = poly[(j + 1) % poly.length],
              d = distance(q, closest(q, a, end))
            if (d >= best) continue
            best = d
            nx = end[1] - a[1]
            nz = a[0] - end[0]
          }
        if (best > 0.15) {
          const x = [q[0], p[1]],
            z = [p[0], q[1]]
          if (free(x)) p = x
          else if (free(z)) p = z
          continue
        }
        depth = -(dx * nx + dz * nz) / (nx * nx + nz * nz)
      } else {
        const x = q[0] - b.x,
          z = q[1] - b.z
        const u = clamp(x * b.c - z * b.s, b.u),
          v = clamp(x * b.s + z * b.c, b.v)
        nx = x - u * b.c - v * b.s
        nz = z + u * b.s - v * b.c
        depth = (b.r + 1e-5) / Math.max(1e-8, Math.hypot(nx, nz)) - 1
      }
      const slide = [q[0] + nx * depth, q[1] + nz * depth]
      if (!hit(slide, lift, flying)) p = slide
    }
    return p
  }
  function constrain(p) {
    if (free(p)) return p
    for (let i = 1; i <= 48; i++) {
      for (let k = 0; k < 24; k++) {
        const q = offset(...p, (k * Math.PI) / 12, i * 0.2, 0)
        if (free(q)) return q
      }
    }
    const q = m.constrain(p)
    return free(q) ? q : m.locate(p).q
  }
  function line(p, q) {
    const n = Math.ceil(distance(p, q) / 0.1)
    for (let j = 1; j < n; j++)
      if (!free([p[0] + ((q[0] - p[0]) * j) / n, p[1] + ((q[1] - p[1]) * j) / n])) return false
    return free(q)
  }
  function route(p, dest) {
    const q = constrain(dest)
    if (m.region(p) !== m.region(q)) return []
    if (line(p, q)) return [q]
    search ??= pathfinder(m.bounds, free, line)
    return search(p, q)
  }
  function setHour(next, force = false) {
    if (!force && hour === next) return
    hour = next
    search = null
  }
  return { free, constrain, move, line, route, post, setHour, support, openWater, inBounds }
}

// Search only on a blocked click. Half-metre samples are cached for this
// city. Exact endpoints and sight checks keep a walk smooth at either end.
function pathfinder([x, z, right, bottom], free, line) {
  const width = (right - x) * 2 + 1,
    size = width * ((bottom - z) * 2 + 1)
  const cells = new Int8Array(size),
    cost = new Float32Array(size),
    parent = new Int32Array(size)
  const point = (i) => [x + (i % width) / 2, z + Math.floor(i / width) / 2]
  const open = (i) => {
    if (i < 0 || i >= size || i % width === 0 || i % width === width - 1) return false
    if (!cells[i]) cells[i] = free(point(i)) ? 1 : -1
    return cells[i] > 0
  }
  // Binary min-heap of candidates ordered by distance travelled plus
  // remaining distance in eight directions.
  const heap = []
  function push(node) {
    let i = heap.length
    while (i) {
      const j = (i - 1) >> 1
      if (heap[j].score <= node.score) break
      heap[i] = heap[j]
      i = j
    }
    heap[i] = node
  }
  function pop() {
    const first = heap[0],
      last = heap.pop()
    if (heap.length) {
      let i = 0
      while (2 * i + 1 < heap.length) {
        let j = 2 * i + 1
        if (j + 1 < heap.length && heap[j + 1].score < heap[j].score) j++
        if (last.score <= heap[j].score) break
        heap[i] = heap[j]
        i = j
      }
      heap[i] = last
    }
    return first.i
  }
  const blocked = new Set()
  return function find(from, to) {
    heap.length = 0
    cost.fill(Infinity)
    const sx = Math.round((from[0] - x) * 2),
      sz = Math.round((from[1] - z) * 2)
    const tx = (to[0] - x) * 2,
      tz = (to[1] - z) * 2
    function offer(i, prev, g) {
      if (g >= cost[i] - 0.0001 || !open(i) || blocked.has(prev * size + i)) return
      const dx = Math.abs((i % width) - tx),
        dz = Math.abs(Math.floor(i / width) - tz)
      cost[i] = g
      parent[i] = prev
      push({ i, score: g + 1.04 * (Math.max(dx, dz) + 0.4142 * Math.min(dx, dz)) })
    }
    for (let j = -2; j <= 2; j++)
      for (let k = -2; k <= 2; k++) {
        const i = (sz + j) * width + sx + k
        if (open(i) && line(from, point(i))) offer(i, -1, 2 * distance(from, point(i)))
      }
    while (heap.length) {
      const i = pop(),
        g = cost[i]
      if (g < 0) continue
      cost[i] = -1
      const p = point(i)
      if (distance(p, to) < 1.26 && line(p, to)) {
        // A grid edge can graze a rounded corner even though both
        // samples are clear. Invalidate only that link and try again.
        const path = [to]
        for (let k = i; k >= 0; k = parent[k]) {
          const prev = parent[k],
            q = point(k)
          if (prev >= 0 && !line(point(prev), q)) {
            blocked.add(prev * size + k)
            blocked.add(k * size + prev)
            return find(from, to)
          }
          path.push(q)
        }
        const out = []
        let anchor = from
        for (let j = path.length - 2; j >= 0; j--) {
          if (!line(anchor, path[j])) {
            anchor = path[j + 1]
            out.push(anchor)
          }
        }
        out.push(to)
        return out
      }
      for (const a of [-1, 1]) {
        offer(i + a, i, g + 1)
        offer(i + a * width, i, g + 1)
        for (const b of [-width, width]) {
          if (open(i + a) && open(i + b)) offer(i + a + b, i, g + Math.SQRT2)
        }
      }
    }
    return []
  }
}
