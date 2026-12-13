import { sheet } from './sculpt.js'
import { windowBay, course } from './stonework.js'
import { tint } from './geometry.js'

const oak = 0x825438,
  heartwood = 0x55311e
// Side lights, unglazed openings and pairs of arches use the same few
// materials as the rest of the house, including the distant silhouette.
export function casement(b, x, y, z, w, h, east, v, detail, variant, side = false) {
  const color = [0x44716a, 0x8d3928, 0x755236, 0x415773][v]
  if (!detail) {
    // Flat reveals keep the rhythm of the openings on distant walls.
    const pane = (dx, dy, width, height, depth, c) =>
      sheet(
        b,
        1,
        1,
        (u, v) => [x + dx + (u - 0.5) * width, y + dy + v * height, z + depth, 0.65 + 0.25 * v],
        c,
      )
    pane(0, -0.054, w + 0.18, h + 0.123, 0.032, oak)
    pane(0, 0, w, h, 0.047, 0x271e1a)
    pane(0, 0, 0.041, h, 0.061, oak)
    pane(0, h * 0.62, w, 0.039, 0.062, oak)
    if (variant) pane((v % 2 ? -1 : 1) * w * 0.326, 0, w * 0.33, h, 0.069, east ? oak : color)
    pane(0, h, w + 0.324, 0.087, 0.079, heartwood)
    pane(0, -0.071, w + 0.224, 0.091, 0.084, east ? oak : 0xcfac83)
    return
  }
  b.box(x, y + h / 2, z + 0.018, w, h, 0.058, 0x22191a)
  const rail = (dy, width, thick, depth, c) => b.box(x, y + dy, z + depth * 0.45, width, thick, depth, c)
  rail(h + 0.045, w + 0.34, 0.132, 0.186, heartwood)
  rail(-0.032, w + 0.27, 0.11, 0.228, east ? oak : 0xcfac83)
  for (const sign of [-1, 1]) {
    b.box(x + sign * w * 0.5, y + 0.5 * h, z + 0.041, 0.079, h, 0.114, oak)

    const half = w * 0.46
    const angle = (v + variant + (sign > 0 ? 1 : 0)) % 4
    const turn = [0.18, 0.62, 1.32, 2.9][angle]
    b.local(x + sign * (w * 0.5 + 0.02), y, z + 0.135, -sign * turn, () => {
      const plank = east ? tint(oak, 0.8 + v * 0.085) : color
      for (let j = 0; j < 3; j++)
        b.box(
          (sign * half * (j + 0.5)) / 3,
          h * 0.5,
          0,
          half / 3 - 0.004,
          h - 0.03,
          0.039,
          tint(plank, 1 - 0.075 * j),
        )
      for (const dy of [0.18, 0.84]) {
        b.box(sign * half * 0.5, h * dy, 0.026, half + 0.015, 0.061, 0.028, heartwood)
        if (!side) b.box(sign * half * 0.23, h * dy, 0.045, half * 0.52, 0.031, 0.016, 0x362721)
      }
    })
  }
  if (east) {
    const n = Math.floor(w / 0.106)
    for (let i = 1; i < n; i++)
      b.box(x + w * (i / n - 0.5), y + h * 0.5, z + 0.069, 0.027, h, 0.036, tint(oak, 0.77))
    for (let j = 1; j < 5; j++) rail((h * j) / 5, w, 0.033, 0.104, oak)
  } else if (!variant) {
    for (let i = 1; i <= 3; i++) rail(h * (0.09 + 0.092 * i), w, 0.036, 0.11, oak)
  } else {
    sheet(
      b,
      8,
      5,
      (u, v) => [
        x + w * (u - 0.5) * 0.93,
        y + h * (0.28 + 0.7 * v + 0.04 * Math.cos(u * 6)),
        z + 0.076 + 0.015 * Math.sin(23 * u),
        0.61 + 0.28 * Math.sin(20 * u),
      ],
      0xdebc8d,
    )
  }
}

// A projecting room screened on three faces. Use a regular woven panel
// for the fine lattice and relief only for the uprights and carved ledges.
export function oriel(b, x, y, detail, v) {
  const sill = y - 0.286,
    width = v === 1 ? 1.96 : 1.72
  b.local(x, sill, 0, 0, () => {
    b.box(0, 0.94, 0.319, width, 1.87, 0.64, heartwood)
    for (const sign of [-1, 1]) {
      const dx = sign * (width * 0.5 - 0.205)
      if (detail) {
        course(
          b,
          dx,
          0,
          0,
          0.134,
          [
            [-0.57, -0.005, 0.4],
            [-0.48, 0.124, 0.69],
            [-0.44, 0.14, 0.89],
            [-0.308, 0.191, 1],
            [-0.19, 0.356, 0.86],
            [-0.11, 0.63, 0.68],
            [0.01, 0.719, 0.84],
          ],
          oak,
          0.06,
        )
        b.rod([dx, -0.47, 0.12], [dx, -0.064, 0.64], 0.054, heartwood, 6)
      }
      b.local(sign * (width / 2), 0.41, 0.32, (sign * Math.PI) / 2, () => {
        b.box(0, 0.674, 0, 0.51, 1.28, 0.022, 0xe1b48a, null, 'screen', [0.74, 1.9])
      })
    }
    if (!detail) {
      b.box(0, 1.06, 0.649, width - 0.099, 1.28, 0.031, 0xf8cf9b, null, 'screen', [2, 2])
      b.box(0, 1.93, 0.34, width + 0.33, 0.132, 1, heartwood)
      return
    }
    const bays = v === 1 ? 3 : 2
    for (let j = 0; j < bays; j++) {
      const mid = width * ((j + 0.5) / bays - 0.5)
      b.box(mid, 1.051, 0.649, width / bays - 0.091, 1.29, 0.034, 0xf8cf9b, null, 'screen', [1, 2])
      b.box(mid, 0.219, 0.652, width / bays - 0.1, 0.289, 0.047, oak)
      if (detail) b.box(mid, 0.214, 0.686, 0.161, 0.161, 0.038, 0xb88553, [0, 0, 0.785])
    }
    for (let j = 0; j <= bays; j++) b.box(width * (j / bays - 0.5), 0.945, 0.662, 0.079, 1.911, 0.093, oak)
    for (let h of [0, 0.39, 1.4, 1.72, 1.901])
      b.box(0, h, 0.347, width + 0.105, 0.064, 0.76, h === 1.4 ? 0xb08554 : oak)
    if (detail) {
      course(
        b,
        0,
        1.88,
        0.68,
        width + 0.129,
        [
          [-0.12, 0.021, 0.85],
          [-0.04, 0.078, 1],
          [0, 0.041, 0.57],
          [0.093, 0.213, 1],
          [0.134, 0.24, 0.87],
          [0.14, -0.07, 1],
        ],
        oak,
        0.65,
      )
      b.box(0, 1.995, 0.35, width + 0.413, 0.077, 1.064, heartwood, [0.05, 0, 0])
    }
  })
}

export function twin(b, x, y, z, detail, style, variant) {
  for (const s of [-1, 1]) windowBay(b, x + s * 0.435, y, z, 0.668, 1.37, false, 1, detail, variant, true)
  if (!detail) return
  b.lathe(
    x,
    y,
    z + 0.102,
    [
      [0, 0.11],
      [0.064, 0.11],
      [0.109, 0.074],
      [0.199, 0.061],
      [1.21, 0.053],
      [1.245, 0.084],
      [1.296, 0.067],
      [1.369, 0.124],
    ],
    0xe9cca1,
    9,
  )
  b.box(x, y + 1.38, z + 0.094, 0.262, 0.072, 0.221, 0xd8b785)
  b.cyl(x, y + 1.808, z + 0.041, 0.142, 0.152, 0.079, 0xdac199, 12, [Math.PI / 2, 0, 0])
  b.cyl(x, y + 1.808, z + 0.085, 0.105, 0.105, 0.022, style === 2 ? 0x853f2d : 0x584235, 12, [
    Math.PI / 2,
    0,
    0,
  ])
}
