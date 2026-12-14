import { traversal } from './traversal.js'
import { walking, ramparts } from './walking.js'
import { random, pick } from './simulation.js'
import { inside, distance, closest, point } from './atlas.js'

const palettes = [
  [0xe0bc91, 0xc39b7c, 0xf5d29c, 0xd49466, 0xd8baa1, 0xffe3bb, 0xbf8c60, 0xe5cfad],
  [0xeda77b, 0xdf7560, 0xb64e39, 0xe9ca96, 0xf4dfbb, 0xd09a70, 0xc98e78, 0xc76944, 0xcdab89, 0xe19860],
]
export const paint = (city, index) => palettes[city === 'damascus' ? 0 : 1][index]
const frame = (x, z, w, d, a) => {
  const u = [Math.cos(a), -Math.sin(a)],
    v = [-u[1], u[0]]
  const at = (s, t) => [x + s * u[0] + t * v[0], z + s * u[1] + t * v[1]]
  return {
    x,
    z,
    w,
    d,
    a,
    u,
    v,
    at,
    corners: [at(-w / 2, -d / 2), at(w / 2, -d / 2), at(w / 2, d / 2), at(-w / 2, d / 2)],
  }
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1]
function overlap(a, b) {
  const dif = [a.x - b.x, a.z - b.z]
  if (Math.abs(dif[0]) > a.w + a.d + b.w + b.d || Math.abs(dif[1]) > a.w + a.d + b.w + b.d) return false
  const rad = (p, v) => (Math.abs(dot(p.u, v)) * p.w + Math.abs(dot(p.v, v)) * p.d) / 2
  return [a.u, a.v, b.u, b.v].every((v) => Math.abs(dot(v, dif)) + 0.09 < rad(a, v) + rad(b, v))
}
function roadHit(p, e) {
  const center = [p.x, p.z],
    c = closest(center, e.a, e.b)
  if (distance(c, center) > Math.hypot(p.w, p.d) * 0.5 + e.r + 0.21) return false
  const straight = frame(
    (e.a[0] + e.b[0]) / 2,
    (e.a[1] + e.b[1]) / 2,
    e.d + 0.6,
    e.r * 2 + 0.57,
    Math.atan2(e.a[1] - e.b[1], e.b[0] - e.a[0]),
  )
  if (overlap(p, straight)) return true
  return [e.a, e.b].some((q) => {
    const offset = [q[0] - p.x, q[1] - p.z]
    return (
      Math.hypot(
        Math.max(0, Math.abs(dot(offset, p.u)) - p.w / 2),
        Math.max(0, Math.abs(dot(offset, p.v)) - p.d / 2),
      ) <
      e.r + 0.19
    )
  })
}
export function parcels(m) {
  const rand = random(m.seed * 11 + 17),
    east = m.east,
    black = m.landmarks.map(([type, ...q]) => frame(...q))
  const lots = [],
    stalls = [],
    gates = m.gates || []
  const { mid, mill, dock, out, farm, end, bend } = m.fields
  const sites = [
    [farm[0] - 10, farm[1] + 9, 16, 10, 'beds'],
    [out[0] - 10, out[1] - 6, 17, 10, 'trees'],
    [mid[0] + 14, mid[1] - 8, 12, 9, 'grain'],
    [dock[0] + 11, dock[1] + 5, 12, 10, 'beds'],
    [mill[0] - 9, mill[1] - 6, 11, 10, 'trees'],
    [end[0] + 10, end[1] + 5, 10, 12, 'grain'],
  ]
  const soil = []
  black.push(frame(mill[0] - 6, mill[1] + 3, 7, 6, 0))
  const channels = east
    ? m.river.slice(1).map((b, i) => ({ a: m.river[i], b, d: distance(m.river[i], b), r: 2.7 }))
    : []
  const valid = (p) =>
    p.corners.every((c) =>
      east ? m.field(c) || inside(c, m.walls) : m.land.some((poly) => inside(c, poly)),
    ) &&
    !m.edges.some((e) => roadHit(p, e)) &&
    !channels.some((e) => roadHit(p, e)) &&
    !black.some((b) => overlap(p, b)) &&
    !gates.some((g) => distance([p.x, p.z], g) < 9)
  // Move plots with the paths. Searching outward protects walking
  // corridors and keeps the corners of every bed inside the shore.
  for (const [x, z, w, d, t] of sites) {
    let plot
    for (let size of [1, 0.83, 0.65]) {
      for (let r = 0; r <= 15 && !plot; r += 0.75)
        for (let j = 0; j < (r ? 20 : 1); j++) {
          const p = frame(
            x + r * Math.cos((j * Math.PI) / 10),
            z + r * Math.sin((j * Math.PI) / 10),
            w * size,
            d * size,
            0,
          )
          if (valid(p)) {
            plot = p
            break
          }
        }
      if (plot) break
    }
    if (plot) {
      black.push(plot)
      soil.push([plot.x, plot.z, plot.w, plot.d, t])
    }
  }
  function stand(x, z, a, kind) {
    // Keep a clear strip at the front of each counter. Prefer the
    // original location, then try nearby street edges in distance order.
    for (let r = 0; r <= 6; r += 0.6)
      for (let i = 0; i < (r ? 16 : 1); i++) {
        const p = frame(x + Math.cos(i * 0.392699) * r, z + Math.sin(i * 0.392699) * r, 4.63, 2.56, a)
        if (!valid(p) || m.locate(p.at(0, 1.29)).gap > 1.87) continue
        black.push(p)
        stalls.push({ ...p, kind })
        return
      }
  }
  if (east) {
    stand(-9.18, -19.68, 1.5, 0)
    stand(0.7, -23, -1.57, 2)
    stand(-9.88, -25.41, 1.5, 1)
    stand(0.1, -30, -1.57, 0)
    stand(10, -23, 0, 1)
    stand(27, -59.3, 0, 2)
    stand(-28, 17.03, -0.21, 0)
    stand(-21, 17.3, 0, 1)
    stand(-40, -28, 1.57, 2)
    stand(42, -60.7, 0.1, 0)
    stand(50, -61.9, 0.23, 1)
  } else {
    stand(-40, -37, 0.79, 2)
    stand(-51, -50, 0.79, 1)
    stand(-51, -56, 2.74, 0)
    stand(-59, -60.1, 2.65, 0)
    stand(-42, -54, 2.75, 0)
    stand(-44, -18, 2.45, 1)
    stand(-70, 17, 0.45, 1)
    stand(30, 19, -2.45, 2)
    stand(-81, -72, 2.55, 2)
    stand(-45, 2, 0.5, 2)
  }
  stand(mid[0] + 4, mid[1] - 4, 0, 1)
  const rows = m.edges.filter((e) => !e.bridge)
  for (let e of rows) {
    const a = Math.atan2(e.a[1] - e.b[1], e.b[0] - e.a[0]),
      ux = Math.cos(a),
      uz = -Math.sin(a)
    for (const side of [0, Math.PI]) {
      const angle = a + side
      let step = 0.28
      while (step < e.d - 3.5) {
        const width = Math.min(e.d - step, 5 + rand() * 3.3),
          depth = e.field ? 4.68 : 5.4 + rand() * 1.45
        const u = step + width / 2
        const center = [e.a[0] + ux * u, e.a[1] + uz * u]
        const offset = e.r + depth / 2 + 0.52
        const p = frame(
          center[0] - Math.sin(angle) * offset,
          center[1] - Math.cos(angle) * offset,
          width - 0.13,
          depth,
          angle,
        )
        const hamlet = [mid, dock, end].some((q) => distance(q, center) < 14)
        if ((e.field && (!hamlet || rand() < 0.21)) || !valid(p)) {
          step += 1.49
          continue
        }
        black.push(p)
        const landing = p.at(0, depth / 2 + 0.78)
        const dye = Math.floor(rand() * (east ? 8 : 10)),
          color = paint(m.city, dye)
        const district = e.field ? m.district : e.name
        const floors = e.field
          ? 1 + (rand() < 0.18)
          : east
            ? 2 + (rand() < 0.22)
            : 2 + (rand() < 0.72) + (rand() < 0.17)
        const kit = Math.floor(rand() * 6)
        const style = pick(
          rand,
          east
            ? ['Cypress', 'Indigo', 'Pomegranate', 'Jasmine', 'Bronze', 'Lemon', 'Ivory']
            : ['Coral', 'Amber', 'Oar', 'Gull', 'Linen', 'Olive', 'Shell'],
        )
        lots.push({
          ...p,
          id: lots.length,
          door: landing,
          seed: Math.floor(rand() * 1e8),
          kit,
          color,
          dye,
          floors,
          field: e.field,
          district,
          title: style + ' house · ' + (lots.length + 1),
        })
        step += width + 0.075
      }
    }
  }
  // Outer walls and canal frontages enclose the blocks. These facades
  // back onto private courts and have no door on the public way.
  const blocks = []
  const infill = (p) => {
    if (!valid(p)) return false
    black.push(p)
    const dye = Math.floor(rand() * (east ? 8 : 10))
    blocks.push({
      ...p,
      id: lots.length + blocks.length,
      color: paint(m.city, dye),
      floors: 2 + (rand() < (east ? 0.32 : 0.84)),
    })
    return true
  }
  if (!east)
    for (const poly of m.land.slice(0, 2)) {
      for (let i = 1; i < poly.length; i++) {
        const p = poly[i - 1],
          q = poly[i],
          len = distance(p, q)
        if (len > 70) continue
        const a = Math.atan2(p[1] - q[1], q[0] - p[0])
        for (let t = 3; t < len - 2; t += 1.2) {
          for (const dir of [1, -1]) {
            const s = dir * (3.33 + rand() * 0.32)
            const u = p[0] + Math.cos(a) * t + Math.sin(a) * s,
              v = p[1] - Math.sin(a) * t + Math.cos(a) * s
            if (infill(frame(u, v, 5.86, 5.8, dir > 0 ? a + Math.PI : a))) {
              t += 4.8
              break
            }
          }
        }
      }
    }
  for (let i = 0; i < 1600; i++) {
    const x = east ? rand() * 212 - 64 : rand() * 200 - 128,
      z = east ? rand() * 113 - 79 : rand() * 159 - 88
    const { gap, edge } = m.locate([x, z])
    if (gap < 3 || gap > 20) continue
    infill(
      frame(
        x,
        z,
        5 + rand() * 3.9,
        4.8 + rand() * 1.52,
        Math.atan2(edge.a[1] - edge.b[1], edge.b[0] - edge.a[0]) + (rand() < 0.5 ? 0 : Math.PI),
      ),
    )
  }
  m.blocks = blocks
  m.lots = lots
  m.stalls = stalls
  m.soil = soil
  m.nearHouse = (p) => lots.reduce((a, b) => (!a || distance(p, a.door) > distance(p, b.door) ? b : a), null)
  m.homes = m.stops.map((s) => m.nearHouse(point(s)))
  if (m.east) m.ramparts = ramparts(m)
  m.walk = walking(m)
  m.walk.terrain = traversal(m)
  return m
}
