import { tint, tau, tau4 } from './geometry.js'
import { sheet, sweep } from './sculpt.js'
import { random } from './simulation.js'

const buff = 0xddc399,
  bronze = 0xb98545,
  iron = 0x382c28
// Horizontal moulding with an independent profile around the returns. Each
// point describes the height, distance from the wall and shade of the stone.
export function course(b, x, y, z, w, profile, color, overhang = 0) {
  const section = profile.map(([h, d, k]) => [h, d, k ?? 1])
  sheet(
    b,
    3,
    section.length - 1,
    (u, v, i, j) => {
      const [h, d, k] = section[j],
        side = i < 2 ? -1 : 1
      return [x + side * (w * 0.5 + d * overhang), y + h, z + (i === 0 || i === 3 ? -0.012 : d), k]
    },
    color,
  )
}
// Long level bands are mitred at the corners. Only the street-facing side
// of each joint needs a face. This avoids intersections at the returns.
export function foundation(b, w, floors, east, style, detail) {
  const rng = random(2279 * style + 77 * floors + (east ? 97 : 7))
  const rock = east ? 0x9b7653 : 0xb69375
  const band = (y, profile, c) => {
    for (let face = 0; face < 4; face++) {
      const depth = face % 2 ? w / 2 : 3.3,
        span = face % 2 ? 3.3 : w / 2
      b.local(0, y, -3.3, face * tau4, () =>
        sheet(
          b,
          1,
          profile.length - 1,
          (_, v, i, j) => {
            const [h, d, k] = profile[j]
            return [(2 * i - 1) * (span + d), h, depth + d, k]
          },
          c,
        ),
      )
    }
  }
  for (let j = 1; j <= floors; j++) {
    const cap = j === floors
    const profile = detail
      ? [
          [-0.19, -0.01, 0.54],
          [-0.15, 0.056, 0.71],
          [-0.113, 0.065, 0.96],
          [-0.089, 0.052, 0.67],
          [-0.062, 0.087, 0.8],
          [-0.046, 0.135, 1.06],
          [0.003, 0.135, 0.94],
          [0.04, -0.01, 0.87],
        ]
      : [
          [-0.16, 0.002, 0.6],
          [-0.06, 0.128, 1],
          [0.024, 0.128, 1],
        ]
    if (!east && style === 2 && !cap) continue
    band(
      3.25 * j,
      profile,
      east ? 0x885030 : cap ? 0xc79971 : [0xd8b890, 0xb88563, 0xc28b67, 0xe4c8a4][style],
    )
  }
  // Dark mortar continues below the ground plane, even on peripheral soil.
  b.box(0, 0.218, -3.3, w + 0.098, 0.664, 6.698, detail ? 0x564439 : rock)
  if (!detail) return
  band(
    0.549,
    [
      [-0.035, 0.052, 0.64],
      [0.002, 0.11, 1],
      [0.038, 0.1, 0.97],
      [0.066, -0.004, 0.82],
    ],
    east ? 0xb79268 : 0xc6a783,
  )
  for (let face = 0; face < 4; face++)
    b.local(0, 0, -3.3, face * tau4, () => {
      const span = (face % 2 ? 6.6 : w) + 0.135,
        edge = face % 2 ? w / 2 : 3.3
      for (let row = 0; row < 2; row++) {
        let start = -span / 2
        for (let i = 0; start < span * 0.5 - 0.01; i++) {
          const width = (i || row ? 0.76 : 0.35) + rng() * 0.55
          const end = start + width > span / 2 - 0.54 ? span / 2 : start + width
          const y = row ? 0.281 : -0.085,
            top = (row ? 0.548 : 0.274) + rng() * 0.009,
            d = 0.082 + 0.033 * rng()
          const left = 0.015 + 0.018 * rng(),
            right = 0.012 + 0.022 * rng(),
            tilt = 0.017 * (rng() - 0.5)
          const c = tint(rock, 0.79 + 0.39 * rng())
          sheet(
            b,
            3,
            3,
            (u, v, k, j) => {
              const x = [start + 0.002, start + left, end - right, end - 0.003][k]
              const h = [y, y + 0.027, top - 0.022, top][j] + tilt * u
              const seam = k === 0 || k === 3 || j === 0 || j === 3
              return [x, h, edge + (seam ? 0.054 : d), seam ? 0.59 : 0.96 + 0.07 * rng()]
            },
            c,
          )
          start = end
        }
      }
      // Chips of mortar and small plants grow in the gap, away from the door.
      for (let cluster = 0; cluster < 3; cluster++) {
        const center = (cluster % 2 === 0 ? 1 : -1) * (1.34 + rng() * (span * 0.5 - 1.52))
        for (let j = 0; j < 5; j++) {
          const x = center + (rng() - 0.5) * 0.46,
            z = edge + 0.115 + rng() * 0.147
          const w = 0.014 + rng() * 0.057
          sheet(
            b,
            2,
            1,
            (u, v) => [
              x + (u - 0.5) * w * 2 + 0.011 * v,
              -0.026 + w * 0.66 * (1 - Math.abs(u * 2 - 1)),
              z - v * w * 1.7,
              0.54 + 0.49 * u,
            ],
            tint(0xb69372, 0.42 + rng() * 0.6),
          )
        }
        if (rng() < 0.51)
          for (let j = 0; j < 7; j++) {
            const fall = rng() * 0.14,
              h = 0.056 + rng() * 0.16,
              a = rng() * tau
            const s = Math.sin(a),
              c = Math.cos(a),
              x = center + 0.082 * s,
              z = edge + 0.16 + 0.045 * c
            sheet(
              b,
              2,
              2,
              (u, v) => {
                const d = (u - 0.5) * [0.011, 0.061, 0.002][2 * v]
                return [
                  x + fall * s * v + d * c,
                  h * (v - 0.31 * v * v) - 0.023 + 0.008 * Math.sin(u * Math.PI),
                  z + fall * c * v - d * s,
                  0.29 + 0.86 * v,
                ]
              },
              rng() > 0.4 ? 0x687137 : 0x84803d,
            )
          }
      }
    })
}

// A single curve defines the light, intrados and outer mouldings. Use a
// denser sweep at a doorway, which can fill the first-person view.
const rise = (t, pointed) => Math.cos(t) + (pointed ? 0.45 * (1 - Math.abs(Math.sin(t))) : 0)
function surround(b, x, y, z, r, h, pointed, profile, color, segments, striped = false) {
  const sideShade = (t) => (striped ? 0.32 + 0.68 * Math.abs(Math.cos(t * 12)) : 1)
  sheet(
    b,
    segments,
    profile.length - 1,
    (u, v, i, j) => {
      const t = (u - 0.5) * Math.PI,
        [extra, d, k] = profile[j]
      return [x + (r + extra) * Math.sin(t), y + h + (r + extra) * rise(t, pointed), z + d, k * sideShade(t)]
    },
    color,
  )
  if (h > 0)
    for (const s of [-1, 1])
      sheet(
        b,
        1,
        profile.length - 1,
        (u, v, i, j) => {
          const [extra, d, k] = profile[j]
          return [x + s * (r + extra), y + h * u, z + d, k]
        },
        color,
        { reverse: s > 0 },
      )
}
export function arcadeArch(b, x, y, z, r, t, c, pointed, striped) {
  const d = Math.min(0.17, t * 0.72)
  surround(
    b,
    x,
    y,
    z,
    r,
    0,
    pointed,
    [
      [-t / 2, -d, 0.62],
      [-t / 2, d * 0.75, 0.74],
      [-t * 0.32, d, 1.1],
      [t * 0.4, d, 1],
      [t / 2, d * 0.7, 0.93],
      [t / 2, -d, 0.62],
      [-t / 2, -d, 0.87],
    ],
    c,
    striped ? 24 : 18,
    striped,
  )
}
const casing = [
  [-0.008, 0.031, 0.27],
  [0, 0.088, 0.49],
  [0.019, 0.119, 1.07],
  [0.043, 0.122, 0.96],
  [0.054, 0.091, 0.65],
  [0.102, 0.092, 1],
  [0.12, 0.075, 0.93],
  [0.121, -0.008, 0.51],
]
const sill = [
  [-0.11, -0.01, 0.44],
  [-0.073, 0.132, 0.76],
  [-0.049, 0.179, 1],
  [-0.039, 0.235, 1],
  [0.018, 0.235, 1.04],
  [0.055, 0.142, 0.93],
  [0.058, -0.009, 0.69],
]
export function windowBay(b, x, y, z, w, h, east, style, detail, variant, side = false) {
  const r = w * 0.5,
    pointed = !east,
    frame = east ? 0x976239 : 0xe1c8a1
  // The painted recess includes the same outline as the near stonework.
  const span = w * 1.32,
    height = h + r * (pointed ? 1.45 : 1) + 0.19
  sheet(b, 1, 1, (u, v) => [x + (u - 0.5) * span, y + v * height - 0.042, z + 0.028, 1], 0xffffff, {
    material: variant ? 'light1' : 'light0',
  })
  if (!detail) return
  const short = side || y > 6.5
  surround(
    b,
    x,
    y,
    z,
    r,
    h,
    pointed,
    short
      ? [
          [-0.01, 0.031, 0.34],
          [0.025, 0.11, 1],
          [0.112, 0.084, 0.98],
          [0.124, -0.01, 0.65],
        ]
      : casing,
    frame,
    short ? 10 : 20,
  )
  course(
    b,
    x,
    y,
    z,
    w + 0.208,
    short
      ? [
          [-0.091, 0.0, 0.6],
          [-0.048, 0.2, 0.9],
          [0.023, 0.2, 1],
          [0.04, 0, 1],
        ]
      : sill,
    east ? 0xaf8358 : buff,
    0.24,
  )
  if (!short) {
    for (const sign of [-1, 1])
      course(
        b,
        x + sign * (r + 0.059),
        y + h,
        z,
        0.154,
        [
          [-0.068, 0.045, 0.72],
          [-0.03, 0.138, 0.84],
          [0.01, 0.161, 1],
          [0.049, 0.103, 1],
        ],
        frame,
        0.11,
      )
    b.box(x, y + h, z + 0.072, w, 0.041, 0.065, 0x533929)
    if (!east) b.rod([x, y + 0.025, z + 0.062], [x, y + h, z + 0.062], 0.022, 0x724c33, 7)
  }
  if (east || style === 1 || (side && variant)) return
  const shutter = [0x35655a, 0x8c4938, 0x3d5666, 0x586048][style]
  for (const sign of [-1, 1]) {
    const cx = x + sign * (r + 0.306)
    b.local(cx, y + h * 0.5, z + 0.088, -sign * (variant ? 0.18 : 0.067), () => {
      b.box(0, 0, 0, 0.346, h, 0.057, tint(shutter, 0.65))
      if (short) return
      for (let i = -1; i <= 1; i++)
        b.box(i * 0.111, 0, 0.029, 0.107, h - 0.019, 0.021, tint(shutter, 1 + i * 0.084))
      for (const d of [-1, 1]) {
        b.box(d * 0.151, 0, 0.037, 0.035, h, 0.034, tint(shutter, 1.13))
        b.box(0, d * (h * 0.5 - 0.058), 0.043, 0.286, 0.088, 0.031, tint(shutter, 1.2))
        b.box(-sign * 0.051, d * h * 0.317, 0.058, 0.255, 0.028, 0.024, iron)
        b.oval(sign * 0.039, d * h * 0.317, 0.069, 0.021, 0.021, 0.021, bronze)
      }
    })
  }
}

export function portal(b, x, y, z, w, h, east, style, detail) {
  const r = w * 0.5,
    c = east ? 0xd6b486 : [0xe3c9a4, 0xbf946a, 0xe4c49b, 0xd3b28b][style]
  // Cut the timber to follow the arched opening, including the fanlight.
  sheet(
    b,
    detail ? 24 : 8,
    1,
    (u, v) => {
      const t = (u - 0.5) * Math.PI,
        dx = Math.sin(t),
        top = h + r * rise(t, true)
      return [x + r * dx, y + v * top, z + 0.118, 0.88 - 0.24 * Math.abs(dx), 0.5 + 0.5 * dx, v * top * 0.55]
    },
    style === 3 ? 0x89553e : 0xa37556,
    { material: 'wood' },
  )
  surround(
    b,
    x,
    y,
    z,
    r,
    h,
    true,
    detail
      ? [
          [0, 0.106, 0.22],
          [0.0, 0.18, 0.52],
          [0.024, 0.195, 1.14],
          [0.045, 0.19, 0.96],
          [0.066, 0.146, 0.55],
          [0.115, 0.152, 0.83],
          [0.139, 0.175, 1.13],
          [0.171, 0.185, 1.05],
          [0.203, 0.139, 0.97],
          [0.205, -0.006, 0.43],
        ]
      : [
          [0, 0.101, 0.34],
          [0.047, 0.17, 1],
          [0.186, 0.151, 0.92],
          [0.2, 0, 0.7],
        ],
    c,
    detail ? 24 : 8,
    east,
  )
  if (!detail) return
  // The outer step is worn down in its centre.
  for (let j = 0; j < 2; j++) {
    const depth = j ? 0.355 : 0.59,
      high = j ? 0.215 : 0.103,
      span = j ? 1.914 : 2.064
    const profile = [
      [-0.102, depth - 0.009, 0.46],
      [high - 0.036, depth, 0.89],
      [high - 0.008, depth - 0.017, 1.04],
      [high, depth - 0.047, 1],
      [high + 0.008, -0.01, 0.71],
    ]
    sheet(
      b,
      10,
      4,
      (u, v, i, k) => {
        const [h, d, l] = profile[k],
          a = 2 * u - 1
        return [
          x + (a * span) / 2,
          y + h - 0.019 * (1 - a * a),
          z + d - 0.025 * Math.sin(u * 19 + j) ** 2 * v - 0.034 * a ** 8,
          l * (0.86 + 0.17 * Math.sin(u * 7) ** 2),
        ]
      },
      buff,
    )
    for (const s of [-1, 1])
      b.box(
        x + s * (span * 0.5 - 0.023),
        y + high * 0.5 - 0.034,
        z + depth * 0.5 - 0.03,
        0.043,
        high + 0.048,
        depth - 0.055,
        tint(buff, 0.76),
      )
  }
  for (const s of [-1, 1]) {
    const post = x + s * (r + 0.112)
    for (const base of [0.223, h])
      course(
        b,
        post,
        y + base,
        z,
        0.215,
        [
          [-0.146, 0.122, 0.53],
          [-0.1, 0.2, 0.83],
          [-0.054, 0.214, 1],
          [-0.031, 0.2, 0.76],
          [-0.023, 0.229, 1],
          [0.022, 0.225, 1.12],
          [0.046, 0.134, 0.88],
        ],
        c,
        0.164,
      )
    for (let j = 0; j < 3; j++) {
      const k = x + s * (0.108 + j * 0.232)
      b.box(k, y + 1, z + 0.121, 0.222, 1.52, 0.024, tint(0x986045, 1 - j * 0.064), null, 'wood', [0.127, 1])
    }
    for (const hi of [0.412, 1.492]) {
      b.box(x + s * 0.399, y + hi, z + 0.149, 0.64, 0.062, 0.032, iron)
      for (let j = 0; j < 4; j++)
        b.oval(x + s * (0.126 + j * 0.165), y + hi, z + 0.168, 0.035, 0.035, 0.023, bronze)
      b.box(x + s * 0.086, y + hi, z + 0.153, 0.087, 0.085, 0.032, iron, [0, 0, 0.785])
    }
    const k = x + s * 0.164
    b.cyl(k, y + 1.139, z + 0.146, 0.08, 0.08, 0.028, iron, 10, [tau4, 0, 0])
    b.ball(k, y + 1.141, z + 0.184, 0.07, 0.068, 0.091, bronze, null, 10)
    const ring = Array.from({ length: 17 }, (_, i) => [
      k + 0.059 * Math.sin((i * tau) / 16),
      y + 1.079 + 0.069 * Math.cos((i * tau) / 16),
      z + 0.199,
      0.012,
    ])
    sweep(b, ring, 0xd6a458, 7)
  }
  b.box(x, y + 0.99, z + 0.14, 0.024, 1.623, 0.037, 0x302121)
  for (const dy of [0, 0.064]) b.box(x, y + h + dy, z + 0.132, w, 0.048, 0.054, dy ? 0x54301e : iron)
  for (let j = -4; j <= 4; j++) {
    const t = j * 0.33
    b.rod(
      [x, y + h + 0.061, z + 0.149],
      [x + r * Math.sin(t), y + h + r * rise(t, true), z + 0.15],
      0.015,
      0x422b23,
      6,
    )
  }
  b.cyl(x, y + h + 0.106, z + 0.157, 0.119, 0.119, 0.053, bronze, 16, [tau4, 0, 0])
}
