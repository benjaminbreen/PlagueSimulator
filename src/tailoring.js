import { tint, tau } from './geometry.js'
import { rings, sheet, sweep } from './sculpt.js'

// The thumbs face forward and the little fingers curl further into the palm.
export function hand(b, d, skin, hero) {
  rings(
    b,
    hero ? 14 : 10,
    [
      [-0.351, 0.009, 0.032, -0.005 * d, 0.006, 0.7],
      [-0.343, 0.021, 0.049, 0, 0.004, 0.82],
      [-0.328, 0.026, 0.054, 0.005 * d, 0.003, 0.99],
      [-0.303, 0.028, 0.053, 0.005 * d, 0.003, 1.05],
      [-0.276, 0.026, 0.044, 0.003 * d, 0.002],
      [-0.253, 0.027, 0.036, 0, 0, 0.85],
      [-0.22, 0.034, 0.041, 0, 0, 0.52],
    ],
    skin,
  )
  for (let i = 0; i < 4; i++) {
    const z = 0.042 - i * 0.0255,
      len = [0.079, 0.087, 0.081, 0.063][i],
      r = [0.0128, 0.013, 0.012, 0.0105][i]
    const joint = (t, x, radius, shade = 1) => [
      d * (x - 0.021 * t * t - i * 0.003 * t),
      -0.327 - len * t,
      z + (1.5 - i) * 0.004 * t,
      r * radius,
      shade,
      0.9,
    ]
    sweep(
      b,
      [
        joint(0, 0.007, 1.08, 0.8),
        joint(0.19, 0.011, 1.02, 1.08),
        joint(0.45, 0.012, 0.9, 0.89),
        joint(0.58, 0.011, 0.94),
        joint(0.79, 0.006, 0.8, 0.9),
        joint(0.94, 0.001, 0.74, 1.08),
        joint(1, -0.004, 0.09, 0.83),
      ],
      skin,
      hero ? 9 : 6,
    )
  }
  sweep(
    b,
    [
      [-0.012 * d, -0.277, 0.019, 0.018, 0.75],
      [-0.018 * d, -0.295, 0.033, 0.02],
      [-0.026 * d, -0.306, 0.049, 0.017],
      [-0.029 * d, -0.32, 0.058, 0.014, 0.88],
      [-0.026 * d, -0.338, 0.068, 0.012, 1.14],
      [-0.024 * d, -0.346, 0.069, 0.004],
    ],
    skin,
    hero ? 10 : 7,
  )
}

export function headdress(b, { cap, accent, trim, player, cut, hat, scarf, veil, straw }) {
  const n = player ? 48 : 24
  if (hat) {
    const gold = straw ? 0xe4b76e : cap,
      band = straw ? 0x812b27 : accent
    const width = straw ? 0.337 : 0.233
    const shape = ([x, y, z, k], a, s, c, j, v) => {
      const brim = Math.max(0, (Math.hypot(x, z) - 0.204) / (width - 0.204)),
        crown = (y - 0.28) * 5
      const dip = 0.028 * s * s - 0.022 * c + 0.007 * Math.sin(3 * a + cut)
      const crimp = 1 + (0.014 * Math.cos(5 * a + v) + 0.009 * Math.sin(8 * a - 2 * v)) * crown
      return [
        x * crimp - 0.017 * crown,
        y + dip * (0.27 + 0.73 * brim) + 0.008 * s - 0.008 * crown * c * c,
        z * crimp * 1.055 - 0.023,
        k * (1 + 0.04 * Math.cos(8 * a + v)),
      ]
    }
    // Turned edge, depressed top and an uneven rise where the ribbon cinches the crown.
    rings(
      b,
      n,
      [
        [0.259, 0.17, 0.17, 0, 0, 0.42],
        [0.256, width - 0.018, width - 0.018, 0, 0, 0.72],
        [0.258, width - 0.003],
        [0.265, width],
        [0.269, width - 0.004],
        [0.272, width - 0.014],
        [0.278, 0.235],
        [0.29, 0.219],
        [0.336, 0.206],
        [0.391, 0.197],
        [0.415, 0.187],
        [0.426, 0.165],
        [0.426, 0.135],
        [0.415, 0.102],
        [0.42, 0.056],
        [0.415, 0],
      ],
      gold,
      shape,
    )
    rings(
      b,
      n,
      [
        [0.277, 0.228, 0.228, 0, 0, 0.53],
        [0.282, 0.228],
        [0.289, 0.224],
        [0.317, 0.218],
        [0.332, 0.215],
        [0.339, 0.208],
      ],
      band,
      shape,
    )
    for (const [y, r] of [
      [0.286, 0.228],
      [0.325, 0.218],
    ])
      rings(
        b,
        n,
        [
          [y, r],
          [y + 0.0045, r - 0.0006],
        ],
        trim,
        shape,
      )
    if (straw) {
      for (const [y, r] of [
        [0.266, width + 0.001],
        [0.356, 0.205],
        [0.381, 0.201],
      ])
        rings(
          b,
          n,
          [
            [y, r],
            [y + 0.003, r],
          ],
          0xb27e42,
          shape,
        )
      b.ball(-0.167, 0.306, 0.128, 0.049, 0.046, 0.038, trim, null, 10)
      b.ball(-0.18, 0.307, 0.14, 0.026, 0.025, 0.023, 0x1b6664)
    }
    return
  }
  if (scarf) {
    // Oblique layers follow the same underlying cap. Offset folds converge
    // behind the ear where the free end of the wrap falls towards the shoulder.
    rings(
      b,
      n,
      [
        [0.207, 0.159],
        [0.246, 0.218],
        [0.33, 0.241],
        [0.393, 0.219],
        [0.433, 0.176],
        [0.455, 0.117],
        [0.466, 0.039],
        [0.46, 0],
      ],
      cap,
      ([x, y, z, l], a, s, c) => [x - 0.017, y + 0.009 * Math.sin(6 * a) * (y - 0.2) * 4, z - 0.022, l],
    )
    for (let i = 0; i < 4; i++) {
      const r = [0.244, 0.255, 0.251, 0.229][i]
      rings(
        b,
        n,
        [
          [-0.042, r - 0.028, r - 0.028, 0, 0, 0.48],
          [-0.035, r - 0.009, r - 0.009, 0, 0, 0.78],
          [-0.023, r],
          [0.002, r + 0.004],
          [0.026, r - 0.002],
          [0.04, r - 0.014],
          [0.045, r - 0.045],
        ],
        tint(cap, [0.94, 1.06, 0.91, 1][i]),
        ([x, y, z, k], a, s, c) => {
          const path =
            0.247 +
            0.044 * i +
            0.017 * c +
            (0.033 - i * 0.007) * s * (i % 2 ? 1 : -1) +
            0.008 * Math.sin(3 * a + i)
          return [x - 0.004 * i, path + y, z * 0.974 - 0.024, k * (0.97 + 0.045 * Math.cos(a * 7 + i))]
        },
      )
    }
    sheet(
      b,
      12,
      7,
      (u, v) => [
        -0.19 + u * 0.15 + 0.058 * (1 - v),
        -0.186 + v * 0.5 + 0.021 * Math.sin(u * 4),
        -0.258 - 0.021 * Math.cos(u * 13 + v) + 0.093 * v * v,
        0.89 + 0.16 * Math.cos(13 * u + v),
      ],
      cap,
      { reverse: true },
    )
    return
  }
  if (veil) {
    // A continuous hood with an open face and a scalloped shoulder edge.
    const path = [
      [-0.196, 0.303, 0.281, 0.99],
      [-0.181, 0.303, 0.279, 1],
      [-0.15, 0.298, 0.277, 1.05],
      [-0.083, 0.269, 0.249, 1.11],
      [0.028, 0.233, 0.223, 1.09],
      [0.145, 0.217, 0.217, 0.91],
      [0.235, 0.208, 0.219, 0.63],
      [0.276, 0.207, 0.223, 0],
      [0.319, 0.199, 0.208, 0],
      [0.367, 0.166, 0.182, 0],
      [0.402, 0.118, 0.142, 0],
      [0.415, 0.067, 0.084, 0],
      [0.42, 0.001, 0.001, 0],
    ]
    const cloth = (u, j) => {
      const [y, rx, rz, open] = path[j],
        a = open + u * (tau - 2 * open),
        s = Math.sin(a),
        c = Math.cos(a)
      const wave = Math.cos(11 * a + 0.47 * j) + 0.41 * Math.sin(a * 7 + j * 0.17)
      const drop = Math.max(0, 0.85 - j * 0.097),
        fold = 1 + drop * wave * 0.091
      return [
        s * rx * fold,
        y + 0.022 * drop * wave - 0.024 * (1 - c * c) + 0.009 * s,
        c * rz * fold - 0.037,
        0.96 + 0.24 * drop * wave - 0.16 * (j === 0),
      ]
    }
    sheet(b, n + 6, path.length - 1, (u, v, i, j) => cloth(u, j), cap)
    sheet(
      b,
      n + 6,
      1,
      (u, v) => {
        const [x, y, z, k] = cloth(u, v + 1)
        return [x * 1.018, y - 0.001, z * 1.018, k]
      },
      trim,
    )
    for (const end of [0, 1]) {
      const seam = path.slice(0, 8).map((_, j) => [...cloth(end, j).slice(0, 3), 0.012])
      sweep(b, seam, trim, 6)
    }
    const arc = []
    for (let i = -10; i <= 10; i++) {
      const a = i * 0.118
      arc.push([0.213 * Math.sin(a), 0.284 - 0.035 * Math.sin(a) ** 2, 0.23 * Math.cos(a) - 0.035, 0.009])
    }
    sweep(b, arc, accent, 6)
    for (let k = 1; k < arc.length; k += 2) b.ball(...arc[k].slice(0, 3), 0.022, 0.023, 0.025, trim, null, 6)
    return
  }
  const tilt = cut % 2 ? -1 : 1
  rings(
    b,
    n,
    [
      [0.224, 0.166],
      [0.24, 0.207],
      [0.258, 0.214],
      [0.279, 0.204],
      [0.291, 0.22],
      [0.324, 0.23],
      [0.376, 0.212],
      [0.411, 0.164],
      [0.428, 0.09],
      [0.426, 0],
    ],
    cap,
    ([x, y, z, k], a, s, c, j, v) => {
      const f = 1 + 0.02 * Math.cos(9 * a + v) * v
      return [
        x * f + 0.061 * tilt * v,
        y - 0.043 * s * v * tilt + 0.009 * Math.cos(a * 4 + v),
        z * 1.035 - 0.02,
        k * (0.92 + 0.075 * Math.cos(a * 9 + v)),
      ]
    },
  )
  rings(
    b,
    n,
    [
      [0.23, 0.204],
      [0.239, 0.221],
      [0.25, 0.225],
      [0.265, 0.22],
      [0.27, 0.209],
    ],
    tint(cap, 0.62),
    ([x, y, z, k], a, s, c) => [
      x + 0.012 * tilt,
      y - 0.008 * s * tilt + 0.009 * Math.cos(a * 4),
      z * 1.035 - 0.02,
      k,
    ],
  )
}
