// Four structural families per storey count. The same roof silhouette is
// used at both distances. Lots have independent width, depth, height and dye.
import { tint, tau } from './geometry.js'
import { drape, sheet, sweep } from './sculpt.js'
import { course } from './stonework.js'
const dark = 0x482b21,
  timber = 0x784628,
  cream = 0xefd6a5
const garlands = [0x9f3a39, 0x296965, 0xd49534, 0x344c6a]
export function frontage(b, fx, east, levels, v, detail) {
  const height = levels * 3.25 + 0.15
  const fabric = garlands[v]
  const side = v % 2 ? 1 : -1
  const board = (x, y, z, w, h, d, c = timber, r = null) => b.box(x, y, z, w, h, d, c, r)
  if (east) {
    // A shaded terrace, stair head, drying yard or open pergola.
    board(0, height + 0.024, 0, 6.29, 0.042, 6.32, [0xdfbf8d, 0xe7d1af, 0xbc8c69, 0xd6b28f][v])
    for (const k of [-1, 1]) {
      board(k * 3.21, height + 0.51, 0, 0.246, 0.103, 6.62, cream)
      board(0, height + 0.505, k * 3.21, 6.65, 0.103, 0.256, cream)
    }
    if (v === 0 || v === 2) {
      b.box(-1.84, height + 0.841, -1.79, 2.29, 1.66, 2.37, 0xeee3ce, null, 'stone')
      board(-1.84, height + 1.719, -1.79, 2.51, 0.156, 2.65, cream)
      board(-1.71, height + 0.765, -0.593, 0.889, 1.53, 0.083, dark)
      board(-1.71, height + 1.54, -0.557, 1.097, 0.137, 0.22, timber)
    }
    if (v === 1 || v === 2) {
      for (let k of [-1, 1])
        for (let t of [-1, 1])
          board(0.441 + 1.8 * k, height + 0.989, 1.42 + t * 1.18, 0.116, 1.968, 0.116, dark)
      for (let j = -4; j <= 4; j++) {
        const y = height + 2.01 + 0.021 * j * j
        board(0.447 + j * 0.483, y, 1.42, 0.494, 0.093, 2.887, j % 3 ? fabric : cream, [0.08, 0, j * 0.073])
      }
      board(0.41, height + 0.148, 1.45, 3.81, 0.213, 0.794, 0xb56135)
    } else {
      for (let x of [0.23, 1.897]) {
        board(x, height + 0.087, 0.634, 1.39, 0.071, 2.83, dark)
        board(x, height + 0.129, 0.634, 1.288, 0.036, 2.711, v === 3 ? 0x87382e : 0xbf743c)
        if (detail)
          for (let i = -3; i <= 3; i++) board(x, height + 0.178, 0.634 + i * 0.35, 1.29, 0.076, 0.049, cream)
      }
    }
    if (v === 3) {
      for (const x of [-2.62, 2.62]) board(x, height + 0.83, -1.84, 0.081, 1.57, 0.081, timber)
      board(0, height + 1.58, -1.84, 5.29, 0.069, 0.067, dark)
      for (let j = 0; j < 5; j++)
        board(
          -1.89 + j * 0.92,
          height + 1.061,
          -1.84,
          0.811,
          0.77 + 0.173 * (j % 3),
          0.061,
          j % 2 ? cream : fabric,
          [0.144, 0, 0],
        )
    }
  } else {
    if (v === 1 || v === 3) {
      const x = v === 1 ? -1.17 : -1.86
      board(x, height + 1.166, 1.735, 1.68, 1.32, 1.42, cream)
      board(x, height + 1.31, 2.48, 1.013, 0.766, 0.112, dark)
      board(x, height + 1.31, 2.56, 0.081, 0.834, 0.081, timber)
      for (let k of [-1, 1])
        b.box(x + k * 0.515, height + 1.922, 1.77, 1.197, 0.152, 1.913, 0xffe1ac, [0, 0, -k * 0.389], 'tile')
    }
    if (v === 0 || v === 1) {
      board(-1.8, height + 1.3, -1.312, 0.5, 2.35, 0.504, 0xa76146)
      for (let y of [2.35, 2.52]) board(-1.8, height + y, -1.312, 0.692, 0.126, 0.688, cream)
    }
    if (v === 2) {
      for (let k of [-1, 1])
        for (let j of [-1, 1]) board(1.36 * k, height + 1.18, 1.43 * j, 0.13, 1.34, 0.129, dark)
      board(0, height + 1.795, 0, 3.159, 0.178, 3.216, timber)
      for (let k of [-1, 1]) {
        for (let j = -3; j <= 3; j++) board(j * 0.45, height + 2.23, k * 1.431, 0.081, 0.858, 0.079, dark)
        board(0, height + 2.633, k * 1.431, 3.141, 0.096, 0.098, timber)
        board(k * 1.441, height + 2.633, 0, 0.086, 0.089, 2.89, timber)
      }
    }
    if (levels > 1 && v !== 0) {
      const w = v === 1 ? 2.41 : 6.17,
        edge = w / 2 - 0.098
      const stone = v === 3 ? 0x835335 : v === 2 ? 0xc09d7a : 0xd9bf9b
      board(0, 3.664, 3.79, w, 0.166, 1.052, stone)
      course(
        b,
        0,
        3.692,
        4.293,
        w,
        [
          [-0.11, -0.02, 0.57],
          [-0.084, 0.068, 0.85],
          [-0.05, 0.083, 0.93],
          [-0.016, 0.035, 0.71],
          [0.026, 0.092, 1.07],
          [0.073, 0.086, 0.99],
          [0.084, -0.013, 1],
        ],
        stone,
      )
      const rail = (r, z, wide, side = false) =>
        b.local(r, 0, z, side ? Math.PI / 2 : 0, () => {
          board(0, 4.506, 0, wide, 0.064, 0.13, stone)
          if (!detail) {
            for (let j = 1; j < wide / 0.44; j++)
              sheet(
                b,
                1,
                1,
                (u, v) => [j * 0.44 - wide / 2 + (u - 0.5) * 0.07, 3.766 + 0.73 * v, 0.038],
                stone,
              )
            return
          }
          course(
            b,
            0,
            4.51,
            0.05,
            wide,
            [
              [-0.056, -0.04, 0.49],
              [-0.039, 0.02, 0.9],
              [0.006, 0.042, 1.08],
              [0.048, 0.029, 1.06],
              [0.067, -0.074, 1],
            ],
            stone,
          )
          board(0, 3.816, 0, wide, 0.086, 0.124, stone)
          const count = Math.max(3, Math.round(wide / 0.297))
          for (let i = 1; i < count; i++) {
            const x = wide * (i / count - 0.5)
            const tone = tint(stone, 0.81 + 0.12 * (i % 3))
            if (v === 1) {
              b.lathe(
                x,
                3.844,
                0,
                [
                  [0, 0.071],
                  [0.082, 0.064],
                  [0.129, 0.038],
                  [0.493, 0.033],
                  [0.571, 0.059],
                  [0.647, 0.069],
                ],
                tone,
                6,
              )
            } else {
              board(x, 4.161, 0, 0.069, 0.653, 0.083, tone)
              if (v === 3 && i % 2) board(x - 0.139, 4.161, 0, 0.062, 0.621, 0.063, tone, [0, 0, -0.42])
            }
          }
        })
      rail(0, 4.249, w)
      for (const k of [-1, 1]) {
        rail(k * edge, 3.78, 0.954, true)
        board(k * edge, 4.138, 4.25, 0.153, 0.771, 0.157, stone)
        if (detail) {
          b.lathe(
            k * edge,
            4.556,
            4.25,
            [
              [0, 0.128],
              [0.052, 0.129],
              [0.067, 0.088],
              [0.127, 0.104],
              [0.203, 0.053],
              [0.22, 0],
            ],
            stone,
            10,
          )
          const count = w > 3 ? 2 : 1
          for (let j = 0; j < count; j++) {
            const x = k * (edge - 0.19 - 1.83 * j)
            course(
              b,
              x,
              3.59,
              3.29,
              0.185,
              [
                [-0.477, 0.006, 0.48],
                [-0.43, 0.178, 0.75],
                [-0.368, 0.211, 1],
                [-0.33, 0.148, 0.67],
                [-0.275, 0.341, 0.76],
                [-0.17, 0.48, 0.94],
                [-0.099, 0.801, 0.99],
                [0, 0.94, 0.89],
              ],
              stone,
              0.052,
            )
          }
        }
      }
      if (v === 3 && detail) drape(b, -0.769, 3.555, 4.38, 1.29, 1.044, 0xdfc595)
    }
  }
  if (!detail) return
  // Hooded strips sag between the projecting irons, with scalloped ends.
  if (v === 1 || v === 3) {
    for (let j = -4; j <= 4; j++) {
      const color = j % 3 ? fabric : 0xe4c69c
      const cloth = (u, v) => {
        const curl = Math.sin(v * Math.PI),
          length = Math.sin(Math.PI * u),
          pleat = 0.017 * Math.cos(u * tau)
        return [
          (j + u - 0.5) * 0.318,
          3.129 - 0.378 * v - 0.134 * curl + pleat - 0.023 * Math.cos(j * 0.68),
          3.28 + v * 1.34,
          0.89 + 0.07 * length + 0.05 * curl,
        ]
      }
      sheet(b, 4, 4, cloth, color, { reverse: true, material: 'weave' })
      sheet(
        b,
        4,
        2,
        (u, v) => {
          const [x, y, z] = cloth(u, 1)
          return [
            x,
            y - (1 - v) * (0.096 + 0.113 * Math.sin(u * Math.PI)),
            z + 0.021 * Math.cos(u * tau) + 0.025 * (1 - v),
            0.83 + v * 0.14,
          ]
        },
        color,
        { material: 'weave' },
      )
    }
    for (const k of [-1, 1]) b.rod([k * 1.29, 2.236, 3.31], [k * 1.29, 2.669, 4.525], 0.032, dark, 8)
    b.rod([-1.39, 2.664, 4.525], [1.39, 2.664, 4.525], 0.033, timber, 8)
  } else {
    // Small medallions let the arch stand clear of its masonry.
    for (const d of [-1, 1]) {
      const x = 0.805 * d,
        y = 2.66
      b.cyl(x, y, 3.332, 0.171, 0.176, 0.071, cream, 18, [Math.PI / 2, 0, 0])
      b.cyl(x, y, 3.377, 0.129, 0.129, 0.025, fabric, 16, [Math.PI / 2, 0, 0])
      for (let j = 0; j < 8; j++) {
        const a = (j * tau) / 8
        b.oval(x + 0.073 * Math.sin(a), y + 0.073 * Math.cos(a), 3.395, 0.034, 0.091, 0.028, cream, [
          0,
          0,
          -a,
        ])
      }
    }
  }
  if (v !== 2) {
    const x = side * 2.2,
      bay = east && levels > 1 && v === 0
    const balcony = !east && levels > 1 && v === 3
    const y = levels === 1 ? 0.61 : bay ? 3.492 : 3.805,
      z = balcony ? 4.393 : bay ? 4.15 : 3.659
    // The trough sits on two brackets at the actual depth of this sill.
    for (const k of [-1, 1])
      b.rod([x + k * 0.409, y - 0.345, z - 0.34], [x + k * 0.409, y - 0.109, z + 0.063], 0.041, dark, 7)
    board(x, y - 0.053, z - 0.147, 1.21, 0.216, 0.34, 0x994524)
    course(
      b,
      x,
      y + 0.044,
      z + 0.012,
      1.242,
      [
        [-0.059, -0.014, 0.79],
        [-0.024, 0.028, 1.08],
        [0.031, 0.027, 1],
        [0.043, -0.059, 1],
      ],
      0xbf7247,
    )
    board(x, y + 0.056, z - 0.151, 1.155, 0.027, 0.3, 0x593222)
    for (let j = 0; j < 7; j++) {
      const root = x - 0.52 + j * 0.175,
        drop = (levels === 1 ? 0.25 : 0.33) + 0.75 * Math.sin(1.73 * j + levels) ** 2
      const point = (t) => [
        root + 0.12 * Math.sin(t * 4 + j) * t,
        y + 0.092 - t * drop + 0.082 * Math.sin(t * 5),
        z + 0.013 + 0.104 * Math.sin(t * 3.14) - 0.142 * (1 - t) ** 8,
      ]
      const last = levels === 1 ? 3 : 5
      const branch = Array.from({ length: last + 1 }, (_, n) => [...point(n * 0.194), 0.013 - 0.0017 * n])
      sweep(b, branch, 0x4f5726, 4)
      for (let n = 0; n <= last; n++)
        for (const d of [-1, 1]) {
          const [a, h, depth] = point(0.194 * n)
          const len = 0.82 + 0.47 * Math.cos(2 * j + n * d),
            tilt = 0.069 * Math.sin(n * 5 + j * d)
          const leaf = (u, t) => {
            const s = (u - 0.5) * Math.sin(t * Math.PI) * len
            return [
              a + len * d * 0.121 * t + 0.103 * s,
              h + len * (n ? 0.006 : 0.152) * t - 0.145 * len * t * t + 0.081 * d * s,
              depth + 0.127 * t + tilt * s - 0.077 * Math.abs(s),
              0.53 + 0.61 * t + 0.2 * Math.sin(u * Math.PI),
            ]
          }
          sheet(b, 2, 3, leaf, tint(0x719444, 0.53 + 0.12 * ((j + n * 2 + d + 7) % 5)), {
            reverse: n > 0,
            material: 'weave',
          })
          if (n < 2 && (n + 2 * j + d) % 3 === 0) {
            for (let f = 0; f < 5; f++) {
              const t = (f * tau) / 5
              b.oval(
                a + 0.064 * d + 0.032 * Math.sin(t),
                h + 0.073 + 0.032 * Math.cos(t),
                depth + 0.123,
                0.055,
                0.058,
                0.054,
                east ? 0xfff7dc : 0xdb4934,
              )
            }
            b.oval(a + 0.064 * d, h + 0.073, depth + 0.155, 0.037, 0.038, 0.033, 0xffb645)
          }
        }
    }
  }
}
