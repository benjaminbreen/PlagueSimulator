import { Batch, group, tau, tint } from './geometry.js'
import { random } from './simulation.js'
import { distance } from './atlas.js'
import { findModel } from './findModels.js'

const blue = 0x147482,
  red = 0xb63d27,
  gold = 0xffbc4d
function shrub(b, x, y, z, s, rand, fruit) {
  b.local(x, y, z, rand() * tau, () => {
    const pot = rand() < 0.5 ? blue : 0xb75431
    b.lathe(
      0,
      0,
      0,
      [
        [0, 0.19 * s],
        [s * 0.06, 0.21 * s],
        [s * 0.45, 0.32 * s],
        [0.46 * s, 0.36 * s],
        [0.52 * s, 0.36 * s],
        [0.52 * s, 0.27 * s],
      ],
      pot,
      14,
    )
    b.cyl(0, s * 0.505, 0, 0.28 * s, 0.27 * s, 0.013, 0x473121)
    b.cyl(0, s * 0.41, 0, 0.317 * s, 0.313 * s, 0.032 * s, 0xffd388)
    const h = fruit ? 1.53 : 0.72
    b.rod([0, 0.46 * s, 0], [0.055 * s, h * s, 0], s * 0.048, 0x6c462e, 7, s * 0.017)
    for (let i = 0; i < 8; i++) {
      const a = (tau * i) / 8 + rand() * 0.3,
        r = (0.3 + rand() * 0.19) * s
      const x = Math.cos(a) * r,
        z = Math.sin(a) * r,
        y = (h + rand() * 0.36) * s
      b.rod([0, (h - 0.23) * s, 0], [x, y, z], s * 0.015, 0x6c642f, 5)
      for (let k = 0; k < 5; k++) {
        const angle = a + k * 2.4
        b.ball(
          x + Math.cos(angle) * s * 0.11,
          y + k * 0.039 * s,
          z + Math.sin(angle) * s * 0.11,
          0.17 * s,
          0.39 * s,
          0.108 * s,
          tint(k % 2 ? 0x356736 : 0x799343, 0.64 + rand() * 0.65),
          [angle, a, k],
          5,
        )
      }
      if (i % 2 === 0 || fruit)
        b.ball(
          x,
          y - (fruit ? 0.07 : -0.17) * s,
          z,
          0.14 * s,
          0.155 * s,
          0.14 * s,
          fruit ? 0xf78a26 : rand() < 0.5 ? 0xffc4bd : 0xef4256,
        )
    }
  })
}
function parcel(b, x, y, z) {
  b.box(x, y + 0.057, z, 0.57, 0.11, 0.366, 0xe8c78c, [0, 0.07, 0])
  b.box(x, y + 0.061, z, 0.06, 0.121, 0.384, red)
  b.box(x, y + 0.062, z, 0.59, 0.123, 0.026, red)
  b.cyl(x, y + 0.141, z, 0.072, 0.074, 0.04, 0xa22216)
  b.cyl(x, y + 0.163, z, 0.038, 0.043, 0.012, gold)
}
function vines(b, x, y, z, rng) {
  for (let j = 0; j < 13; j++) {
    const X = x + j * 0.21
    const length = 2 + Math.floor(rng() * 7)
    for (let k = 0; k < length; k++) {
      b.ball(
        X + 0.044 * Math.sin(k),
        y - 0.125 * k,
        z + 0.036 * Math.sin(j),
        0.204,
        0.239,
        0.115,
        k % 3 === 0 ? 0x537833 : 0x315e38,
        [0.14, 0, k % 2 ? 0.5 : -0.5],
        6,
      )
    }
    if (j % 3 === 1) b.ball(X, y - 0.124 * length, z, 0.105, 0.17, 0.105, 0xf08c5d)
  }
}
export function gardenArt(root, mats, p, lot) {
  if ((!lot.passage && !lot.stash) || p.level) return
  const b = new Batch(),
    rand = random(lot.seed + 501)
  const rear = -p.h + 0.32,
    x = p.axis
  function target(type, label, x, z, t, y = 1.16, u = 1.35, d = 0.33) {
    const at = p.constrain([x, z + (z < 0 ? 1 : -1) * (d / 2 + 0.9)])
    p.stations.push({ id: p.stations.length, type, label, zone: 4, x, z, v: y, u, d, at, trail: t })
  }
  if (p.kind === 'garden') {
    for (const side of [-1, 1]) {
      for (let j = -2; j <= 2; j++) {
        const v = j * p.h * 0.34
        const x = side * (p.w - 0.94)
        shrub(b, x, 0.01, v, 0.77 + rand() * 0.37, rand, j % 2 === 0)
        b.local(x + side * 0.61, 0, v, (side * Math.PI) / 2, () => vines(b, -1.27, 3.66, 0, rand))
      }
      for (let j = 0; j < 4; j++) {
        const x = side * (2.1 + j * 1.85)
        vines(b, x - 1.14, 4.27, rear, rand)
        b.rod([x, 4.28, rear], [x, 4.28, rear + 0.63], 0.076, 0x56382a)
      }
      for (let j of [-1, 1]) {
        const px = p.axis + side * (p.lane - 1.02),
          pz = p.split + j * 2.26
        shrub(b, px, 0, pz, j > 0 ? 0.96 : 1.42, rand, true)
      }
    }
    const z = rear + 0.85
    b.box(x, 0.35, z, 1.65, 0.7, 0.92, 0x316069)
    b.box(x, 0.75, z, 1.83, 0.13, 1, 0xefd7b0)
    for (let k = -3; k <= 3; k++)
      b.box(x + k * 0.214, 0.35, z + 0.469, 0.133, 0.133, 0.04, gold, [0, 0, Math.PI / 4])
    parcel(b, x - 0.34, 0.82, z)
    const object = group(root, x + 0.32, 0.83, z)
    findModel(lot.passage.item.id).finish(object, mats)
    object.scale.setScalar(0.78)
    target('letter', 'Folded letter', x, z, lot.passage, 1.02, 1.78, 1)
  } else {
    if (lot.passage) {
      const X = x + (p.canal ? 1.85 : 0)
      for (let i = -4; i <= 4; i++)
        b.box(X + i * 0.151, 1.22, rear, 0.145, 2.44, 0.12, i % 2 ? 0x226361 : 0x1c5255)
      for (let s of [-1, 1]) {
        b.box(X + s * 0.772, 1.36, rear, 0.168, 2.72, 0.23, 0xe8bf8f)
        b.box(X, 1.22 + s * 0.759, rear + 0.086, 1.32, 0.102, 0.061, 0x39291e)
      }
      b.box(X, 2.695, rear, 1.97, 0.22, 0.34, 0xdfbc94)
      b.ball(X + 0.39, 1.16, rear + 0.15, 0.13, 0.13, 0.13, gold)
      vines(b, X - 1.16, 2.91, rear + 0.18, rand)
      target('vine', 'Vine door', X, rear, lot.passage, 2.72)
    }
    if (lot.stash) {
      const X = p.axis - 1.65,
        z = p.h - 0.44
      b.box(X, 0.04, z, 0.94, 0.07, 0.68, blue)
      b.box(X, 0.08, z, 0.41, 0.013, 0.41, gold, [0, 0.785, 0])
      parcel(b, X, 0.083, z)
      target('letter', 'Loose tile', X, z, lot.stash, 0.33, 0.94, 0.68)
    }
  }
  b.finish(root, mats)
}

// Construct the pots once and only draw the near roofs that are still visible.
export function roofGardens(parent, mats, m) {
  const beds = m.trails
    .filter((t) => t.type === 'roof')
    .map((t) => {
      const b = new Batch(),
        rand = random(t.lot.seed)
      const [x, z] = t.pos
      const root = group(parent, x, t.y, z)
      const a = Math.atan2(t.ladder.end[0] - x, t.ladder.end[1] - z)
      root.rotation.y = a
      const height = (u, v) => {
        const r = m.walk.terrain.surface(
          [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)],
          t.lot.id,
        )
        if (!r || r.id !== t.lot.id || r.blocked || Math.abs(r.y - t.y) > 0.53) return
        return r.y - t.y
      }
      const pots = (t.lot.pots = [])
      for (let i = -1; i <= 1; i++) {
        const X = i * 0.74,
          Y = height(X, 0)
        if (Y == null) continue
        pots.push([x + X * Math.cos(a), z - X * Math.sin(a)])
        b.cyl(X, Y - 0.085, 0, 0.324, 0.27, 0.45, 0x8c4a2a, 12)
        b.cyl(X, Y + 0.122, 0, 0.36, 0.34, 0.06, 0x985c36, 12)
        shrub(b, X, Y + 0.14, 0, i === 0 ? 1.04 : 0.77, rand, i === -1)
      }
      for (let s of [-1, 1]) b.box(s * 0.087, 0.47, 0.335, 0.108, 0.598, 0.023, red, [0.15, 0, s * 0.25])
      b.cyl(0, 0.633, 0, 0.39, 0.39, 0.056, red, 15)
      b.ball(0, 0.59, 0.37, 0.12, 0.12, 0.107, gold)
      b.finish(root, mats)
      return { root, t }
    })
  return (pos, roof) => {
    for (const { root, t } of beds)
      root.visible = roof === t.lot.id || (t.lot.onScreen && !t.lot.cut && distance(t.pos, pos) < 31)
  }
}
