import { copperRow } from './workshops.js'
import { rings } from './sculpt.js'
import { windowBay, course } from './stonework.js'
import { Batch, group, tau4, tau, raw, tint } from './geometry.js'

const ivory = 0xffedc3,
  marble = 0xffdeb0,
  light = 0xf8e8cb,
  dark = 0x514039,
  wood = 0x5a3424,
  bronze = 0x826137,
  copper = 0x4a817b,
  brick = 0xb95336,
  gold = 0xf1ad3b
export function monuments(chunk, [type, x, z, w, d, a], east) {
  const gate = type === 'gate' || type === 'eastGate'
  const model = chunk(
    x,
    z,
    Math.max(w, d),
    (b, f) =>
      b.local(0, 0, 0, a, () => {
        const stone = (x, y, z, w, h, d, color = marble) =>
          b.box(x, y, z, w, h, d, color, null, east ? 'stone' : 'lime', [
            Math.max(1, w / 5),
            Math.max(1, h / 4),
          ])
        function dome(x, y, z, r) {
          b.cyl(x, y + 0.58, z, r, r, 1.4, marble, 16)
          b.ball(x, y + 1.18, z, r * 2.08, r * 1.96, r * 2.08, copper, null, 20)
          for (let i = 0; i < 16; i++)
            b.local(x, y, z, (i * tau) / 16, () => b.box(0, 0.64, r - 0.03, 0.356, 0.841, 0.13, dark))
          b.cyl(x, y + 1.72 + r, z, 0.041, 0.087, 1.27, gold)
          for (let i = 0; i < 3; i++) b.ball(x, y + 1.43 + r + 0.27 * i, z, 0.27, 0.24, 0.27, gold)
        }
        function tower(x, z, height, size = 2.5) {
          stone(x, height * 0.46, z, size, height * 0.92, size, east ? 0xd4af89 : brick)
          for (let k = 0; k < 4; k++)
            b.local(x, 0, z, k * tau4, () => {
              for (let t = 1; t <= 3; t++) b.box(0, t * height * 0.201, size * 0.5, 0.24, 0.93, 0.1, dark)
              for (let dir of [-1, 1]) {
                b.box(dir * 0.52, height - 2.4, size * 0.5, 0.7, 1.71, 0.133, dark)
                f.arch(dir * 0.52, height - 1.62, size * 0.5, 0.36, 0.128, light, east)
              }
            })
          for (let h of [height - 3.63, height - 1.16, height - 0.96])
            stone(x, h, z, size + 0.45, 0.227, size + 0.45)
          if (east) {
            b.cyl(x, height, z, size * 0.43, size * 0.47, 2.17, marble, 8)
            b.cyl(x, height + 1.96, z, 0.042, size * 0.59, 2.41, 0x785034, 8)
          } else b.cyl(x, height + 1.23, z, 0.05, size * 0.89, 4.56, brick, 4, [0, 0.785, 0])
          b.cyl(x, height + 3.48, z, 0.036, 0.09, 1.08, bronze)
        }
        function arcade(width, n, h, z, alt = false) {
          const gap = width / n
          for (let i = 0; i <= n; i++) {
            const u = i * gap - width * 0.5
            b.box(u, 0.054, z, 0.607, 0.164, 0.607, 0xb39a78)
            rings(
              b,
              16,
              [
                [0.103, 0.29, 0.43],
                [0.172, 0.292, 0.78],
                [0.204, 0.241, 0.67],
                [0.242, 0.267, 0.96],
                [0.289, 0.257, 1],
                [0.315, 0.204, 0.78],
                [0.373, 0.188, 0.79],
                [0.84, 0.182, 0.96],
                [h - 0.39, 0.155, 0.84],
                [h - 0.334, 0.186, 0.77],
                [h - 0.307, 0.181, 0.94],
                [h - 0.287, 0.152, 0.55],
                [h - 0.199, 0.187, 0.67],
                [h - 0.124, 0.254, 0.81],
                [h - 0.08, 0.264, 0.64],
              ].map(([y, r, k]) => [y, r, r, u, z, k]),
              0xe0c99f,
            )
            b.box(u, h - 0.053, z, 0.534, 0.091, 0.533, 0xd0b38c)
            b.box(u, h + 0.011, z, 0.565, 0.064, 0.562, light)
            if (i < n) f.arch(u + gap / 2, h, z, gap * 0.5, 0.24, 0xdac097, alt, alt)
          }
          b.box(0, h + gap * (alt ? 0.73 : 0.52), z, width + 0.43, 0.29, 0.697, wood)
        }
        function roof(x, y, z, w, d) {
          for (let k of [-1, 1])
            b.box(
              x,
              y + d * 0.108,
              z + k * d * 0.25,
              w + 0.5,
              0.22,
              d * 0.566,
              0xdbae8b,
              [k * 0.4, 0, 0],
              'tile',
              [w / 4, d / 6],
            )
          b.cyl(x, y + d * 0.213, z, 0.129, 0.137, w + 0.61, brick, 8, [0, 0, tau4])
        }
        if (type === 'mosque') {
          // Southern prayer hall, a raised central bay, and three unequal towers.
          stone(0, 3.34, 5.3, 27, 6.68, 6.21)
          b.local(0, 0, 2.03, Math.PI, () => {
            arcade(23.4, 9, 3.44, 0.22)
            for (let i = -5; i <= 5; i++) {
              windowBay(b, i * 2.33, 4.85, 0, 1.05, 1.01, true, 2, true, Math.abs(i) % 2, true)
            }
          })
          for (let i = 0; i < 3; i++) roof(0, 6.74, 3.26 + i * 2.04, 27, 2.16)
          stone(0, 7.11, 5.3, 5.8, 2.13, 6.29)
          for (let j = -5; j <= 5; j++) {
            const u = j * 2.32
            stone(u, 2.11, 8.52, 0.69, 4.22, 0.826)
            windowBay(b, u, 4.29, 8.41, 0.863, 1.48, true, 2, true, Math.abs(j) % 2, true)
          }
          copperRow(b)
          dome(0, 8, 5, 3.24)
          tower(-12.37, 7.26, 13.4)
          tower(12.37, 7.26, 17.69)
        } else if (type === 'citadel' || gate) {
          if (gate) {
            for (let k of [-1, 1]) {
              stone(k * 5.03, 3.12, 0, 4.64, 6.25, 5.64, 0xb49679)
              for (let y = 0; y < 12; y++)
                stone(k * 3.02, y * 0.31 + 0.18, 0, 0.651, 0.305, 5.799, y % 2 ? marble : dark)
              for (let j of [-1, 1]) f.arch(0, 3.73, j * 2.78, 2.777, 0.484, marble, false, true)
              if (type === 'eastGate')
                b.local(k * 5, 0, 2.9, 0, () => {
                  b.box(0, 1.31, 0, 1.46, 2.621, 0.138, wood)
                  f.arch(0, 2.59, 0.1, 0.77, 0.182, light)
                })
            }
            stone(0, 6.956, 0, 14.936, 1.37, 5.727)
            for (let j = -7; j <= 7; j++) stone(j, 7.913, 0, 0.652, 0.74, 5.37)
          } else {
            stone(0, 4.63, 0, w, 9.26, d, 0xc29d76)
            for (let side = 0; side < 4; side++)
              b.local(0, 0, 0, side * tau4, () => {
                for (let i = -9; i <= 9; i++) stone(i * 1.24, 9.82, 11.582, 0.714, 1.213, 1.05)
                for (let i = -1; i <= 1; i++) {
                  stone(i * 10.76, 5.533, 11, 5, 11.08, 5.7, 0xd5ae84)
                  for (let j = -2; j <= 2; j++) {
                    stone(i * 10.76 + j, 11.46, 11, 0.67, 0.855, 5.7)
                    b.box(i * 10.76 + j, 8.9, 13.886, 0.142, 1.14, 0.14, dark)
                  }
                }
              })
          }
        } else if (type === 'loggia') {
          arcade(w, 3, 2.6, 2.78)
          arcade(w, 3, 2.6, -2.78)
          roof(0, 3.71, 0, w + 0.6, 6.4)
        } else if (east) {
          stone(0, 3.34, 0, w, 6.7, d)
          b.box(0, 2.416, d / 2 + 0.02, 3.36, 4.84, 0.074, wood, null, 'wood')
          for (let j of [-1, 1]) {
            for (let h = 0; h < 11; h++)
              stone(j * 2.144, h * 0.361 + 0.171, d / 2 + 0.19, 0.693, 0.352, 0.717, h % 2 ? dark : light)
            f.lamp(j * 2.05, 2.15, d / 2 + 0.798)
            b.box(j * (w * 0.5 - 1.183), 3, d / 2 + 0.078, 1.189, 4.619, 0.071, 0xffefd9, null, 'rug')
          }
          f.arch(0, 3.75, d / 2 + 0.31, 1.798, 0.45, light, true, true)
          if (type === 'hospital') {
            // The projecting entrance is capped by tiers of carved niches.
            for (let j = 0; j < 4; j++) {
              const n = 7 - j
              for (let k = 0; k < n; k++) {
                const u = (k - n * 0.5 + 0.5) * 0.575
                b.cyl(u, 4.37 + j * 0.438, d * 0.5 + 0.385, 0.408, 0.062, 0.68, light, 6)
                b.cyl(u, 4.63 + j * 0.438, d * 0.5 + 0.398, 0.429, 0.429, 0.14, marble, 6)
              }
            }
            stone(0, 6.35, d * 0.5 + 0.2, 5.15, 0.29, 1.4)
            dome(0, 6.6, 0.45, 2.14)
          } else arcade(10, 5, 1.7, d / 2 + 0.46)
        } else {
          const church = ['chapel', 'belfry', 'church', 'parish'].includes(type)
          stone(0, 3.41, 0, w, 6.82, d, church ? 0xba603f : 0xd99262)
          for (let face = 1; face <= 3; face++)
            b.local(0, 0, 0, face * tau4, () => {
              const depth = (face % 2 ? w : d) / 2,
                span = face % 2 ? d : w
              course(
                b,
                0,
                0,
                depth,
                span,
                [
                  [-0.09, 0.11, 0.31],
                  [0.23, 0.124, 0.58],
                  [0.26, 0.114, 0.68],
                  [0.288, 0.095, 0.55],
                  [0.321, 0.114, 0.71],
                  [0.547, 0.116, 0.84],
                  [0.585, 0.143, 0.99],
                  [0.631, 0, 0.84],
                ],
                0xb69576,
              )
              course(
                b,
                0,
                3.505,
                depth,
                span,
                [
                  [-0.061, 0.003, 0.68],
                  [0, 0.109, 0.94],
                  [0.081, 0.112, 0.97],
                  [0.118, 0.002, 0.88],
                ],
                0xd4ad84,
              )
              const count = Math.max(1, Math.floor(span / 2.47))
              for (let j = 0; j < count; j++) {
                const x = ((j + 0.5) / count - 0.5) * span
                windowBay(b, x, 4.253, depth, 0.94, 1.146, false, 1, false, j % 2)
                if (!church || face !== 2) windowBay(b, x, 1.199, depth, 0.943, 1.088, false, 2, false, j % 2)
              }
            })
          roof(0, 6.923, 0, w, d)
          if (church) {
            stone(0, 4.064, 0, w * 0.51, 8.3, d + 0.31, 0xc97650)
            // The nave extends beyond the aisle walls at both ends.
            const end = d * 0.5 + 0.155
            for (const side of [0, Math.PI])
              b.local(0, 0, 0, side, () => {
                course(
                  b,
                  0,
                  0,
                  end,
                  w * 0.51,
                  [
                    [-0.094, 0.13, 0.23],
                    [0.172, 0.132, 0.46],
                    [0.223, 0.143, 0.67],
                    [0.26, 0.091, 0.54],
                    [0.285, 0.112, 0.74],
                    [0.541, 0.112, 0.85],
                    [0.569, 0.155, 1],
                    [0.63, 0, 0.87],
                  ],
                  0xb69576,
                  0.19,
                )
                course(
                  b,
                  0,
                  3.505,
                  end,
                  w * 0.51,
                  [
                    [-0.061, 0.003, 0.68],
                    [0, 0.109, 0.94],
                    [0.081, 0.112, 0.97],
                    [0.118, 0.002, 0.88],
                  ],
                  0xd4ad84,
                )
                for (let sign of [-1, 1])
                  course(
                    b,
                    sign * (w * 0.255 - 0.26),
                    0,
                    end,
                    0.464,
                    [
                      [-0.09, 0.197, 0.26],
                      [0.52, 0.197, 0.62],
                      [0.61, 0.217, 0.91],
                      [0.71, 0.128, 0.87],
                      [6.76, 0.128, 0.81],
                      [6.88, 0.214, 1],
                      [7.02, 0.17, 0.71],
                      [7.12, 0, 0.89],
                    ],
                    0xba7655,
                  )
                if (side)
                  for (const sign of [-1, 1])
                    windowBay(b, 0.872 * sign, 1.396, end, 0.92, 1.161, false, 1, true, 0, true)
              })
            roof(0, 8.371, 0, w * 0.53, d + 0.4)
            if (type !== 'church') tower(w * 0.43, -d * 0.34, 14.3, 2.85)
            else {
              b.cyl(0, 9.64, 0, 2.36, 2.44, 1.26, 0xc87a4d, 12)
              b.ball(0, 10.273, 0, 4.971, 3.42, 4.97, 0x717670, null, 18)
            }
            b.box(0, 10.352, d * 0.5, 0.117, 1.89, 0.144, bronze)
            b.box(0, 10.666, d * 0.5, 1, 0.114, 0.155, bronze)
            b.cyl(0, 6.36, d * 0.5 + 0.246, 1.21, 1.21, 0.14, ivory, 24, [tau4, 0, 0])
            b.cyl(0, 6.36, d * 0.5 + 0.32, 0.91, 0.91, 0.146, dark, 24, [tau4, 0, 0])
            for (let j = 0; j < 6; j++)
              b.box(0, 6.36, d * 0.5 + 0.415, 0.061, 1.81, 0.087, ivory, [0, 0, (j * Math.PI) / 6])
            arcade(w - 0.59, 5, 2.64, d * 0.5 + 1.35)
            roof(0, 3.77, d * 0.5 + 0.66, w, 2.14)
          } else {
            arcade(w - 0.61, 5, 2.64, d * 0.5 + 0.32)
            for (let i = -3; i <= 3; i++) {
              windowBay(b, i * 1.23, 4.39, d * 0.5, 0.825, 1.195, false, 1, false, i % 2)
            }
          }
          b.box(0, 1.641, d * 0.5 + 0.2, 2.47, 3.31, 0.115, wood, null, 'wood')
          f.arch(0, 3.26, d * 0.5 + 0.25, 1.22, 0.21, marble)
        }
      }),
    gate ? 4.5 : Math.min(w, d) * 0.52,
  )
  if (type === 'mosque') {
    model.userData.wall = [-14, -53, 14, -46]
    courtyard(chunk)
  }
}
function courtyard(chunk) {
  // The paving stays in view when the camera cuts through a wall.
  chunk(0, -57, 16, (b, f) => {
    b.box(0, -0.052, 0, 26, 0.136, 10.87, ivory, null, 'paving', [4, 2])
    for (let k = -5; k <= 5; k++) {
      b.box(k * 2.35, 0.023, 0, 0.044, 0.013, 10.6, bronze)
      for (let j = -2; j <= 2; j++) b.box(k * 2.35, 0.028, j * 2.35, 0.31, 0.01, 0.31, copper, [0, 0.7854, 0])
    }
    for (let k = -2; k <= 2; k++) b.box(0, 0.023, k * 2.35, 26, 0.013, 0.044, bronze)
    b.cyl(0, 0.183, -1.08, 1.35, 1.51, 0.33, marble, 12)
    b.cyl(0, 0.478, -1.08, 1.17, 1.07, 0.29, light, 12)
    b.cyl(0, 0.632, -1.08, 1.035, 1.035, 0.06, 0x309aaa, 12)
    b.cyl(0, 0.9, -1.08, 0.119, 0.28, 0.638, light, 12)
    b.cyl(0, 1.25, -1.08, 0.62, 0.225, 0.26, marble, 16)
    b.cyl(0, 1.384, -1.08, 0.541, 0.581, 0.054, 0x5fbeb8, 16)
  })
  chunk(
    -8.46,
    -59.55,
    7,
    (b, f) => {
      for (let j = 0; j < 8; j++)
        b.local(0, 0, 0, (j * tau) / 8, () => {
          b.cyl(0, 1.71, 1.89, 0.129, 0.192, 3.42, ivory, 12)
          for (const h of [0.16, 3.12, 3.31]) b.cyl(0, h, 1.89, 0.29, 0.242, 0.27, marble, 10)
          b.local(0, 0, 0, 0.3927, () => {
            b.box(0, 4.515, 1.78, 1.48, 1.86, 0.113, 0xd4a64e)
            f.arch(0, 4.3, 1.866, 0.482, 0.076, copper, true)
            for (let k of [-1, 1]) b.box(0.474 * k, 4, 1.859, 0.073, 0.79, 0.115, copper)
            b.oval(0, 4.34, 1.87, 0.43, 1.09, 0.119, 0x507044)
          })
        })
      for (let h of [3.43, 3.62, 5.41, 5.61]) b.cyl(0, h, 0, 2.19, 2.212, 0.152, marble, 8)
      b.ball(0, 5.51, 0, 3.91, 3.425, 3.91, copper, null, 18)
      b.cyl(0, 7.39, 0, 0.063, 0.067, 0.81, gold)
    },
    2.25,
  )
  chunk(0, -63, 16, (b, f) => {
    b.box(0, 3.19, 0, 27, 6.38, 1.03, marble, null, 'stone', [4, 2])
    for (let j = -5; j <= 5; j++) {
      const x = j * 2.34
      b.cyl(x, 1.86, 1.35, 0.168, 0.212, 3.72, light, 10)
      for (let y of [0.18, 3.57]) b.box(x, y, 1.35, 0.54, 0.32, 0.58, ivory)
      if (j < 5) {
        f.arch(x + 1.17, 3.72, 1.35, 1.17, 0.34, light)
        b.box(x + 1.17, 5.71, 1.275, 2.344, 1.54, 0.298, 0xcfaa57)
        for (let k = -1; k <= 1; k++) {
          const u = x + 1.17 + k * 0.72
          b.box(u, 5.68, 1.46, 0.462, 0.83, 0.09, 0x36564f)
          f.arch(u, 6.06, 1.458, 0.245, 0.08, light)
        }
      }
    }
    b.box(0, 6.51, 0.63, 27.63, 0.327, 2.76, wood)
    b.box(0, 10.3, 0.24, 2.74, 7.38, 2.69, marble, null, 'stone')
    b.box(0, 14.02, 0.24, 3.13, 0.43, 3.13, light)
    for (let i = -1; i <= 1; i++) b.box(i * 0.739, 12.69, 1.585, 0.473, 1.87, 0.05, dark)
    b.cyl(0, 15, 0.24, 1.07, 1.26, 1.813, ivory, 8)
    b.cyl(0, 17, 0.24, 0.072, 1.48, 2.36, wood, 8)
  }).userData.wall = [-14, -64, 14, -61.4]
  for (let side of [-1, 1]) {
    chunk(13 * side, -55, 10, (b, f) =>
      b.local(0, 0, 0, side * tau4, () => {
        for (let k of [-1, 1]) {
          b.box(k * 5.19, 3.06, 0, 6.75, 6.12, 1.06, marble, null, 'stone', [2, 2])
          for (let l = 0; l < 10; l++)
            b.box(k * 2.089, l * 0.376 + 0.188, 0, 0.533, 0.373, 1.53, l % 2 ? dark : light)
          f.arch(0, 3.79, k * 0.71, 1.834, 0.37, marble, false, true)
          f.lamp(k * 2.25, 2.84, 0.961)
        }
        b.box(0, 6.18, 0, 17.36, 0.84, 1.67, marble)
      }),
    ).userData.wall = [13 * side - 0.91, -63.5, 13 * side + 0.91, -46]
  }
}
const span = Math.hypot(15, 13)
const ramp = (t) => Math.min(1.49, Math.max(0, 1 - Math.abs(t)) * span * 0.095)
export const bridgeHeight = (p) =>
  Math.abs(13 * p[0] - 15 * p[1]) / span < 2.94 ? ramp((15 * p[0] + 13 * p[1]) / 394) : 0
export function drawBridge(chunk) {
  chunk(0, 0, 23, (b) =>
    b.local(0, 0, 0, -Math.atan2(13, 15), () => {
      for (let i = -44; i <= 44; i++) {
        const x = (i * span) / 44,
          y = ramp(i / 44)
        b.box(x, y - 0.096, 0, 0.447, 0.175, 5.62, i % 4 ? 0x9d5c31 : 0xae7446, null, 'wood')
        if (i % 4 === 0)
          for (let s of [-1, 1]) {
            b.box(x, y + 0.425, s * 2.649, 0.124, 1.026, 0.129, wood)
            if (i < 44) {
              for (let h of [0.32, 0.927])
                b.box(x + 0.902, y + h - 0.042 * Math.sign(x), s * 2.65, 1.845, 0.092, 0.113, wood, [
                  0,
                  0,
                  Math.abs(x) < 4 ? 0 : -Math.sign(x) * 0.094,
                ])
              b.box(x + 0.902, y - 0.317, s * 2.4, 1.906, 0.34, 0.317, wood, [0, 0, -Math.sign(x) * 0.09])
            }
            if (i % 12 === 0 && i !== 0) b.cyl(x, y * 0.49 - 0.332, s * 2.37, 0.173, 0.22, y + 1.052, wood, 9)
          }
      }
      for (let i of [-1, 1]) {
        for (let k of [-1, 1]) {
          b.box(i * 4.52, 4.23, k * 2.721, 0.27, 5.98, 0.256, wood)
          b.rod([i * 6.3, 2.309, k * 2.67], [i * 4.52, 4.693, k * 2.72], 0.098, wood)
          b.rod([i * 4.53, 7.1, k * 2.719], [i * 0.41, 1.64, k * 2.71], 0.026, dark)
        }
        b.box(i * 4.52, 7.1, 0, 0.306, 0.226, 6.12, wood)
      }
    }),
  )
}
function fabric(b, n, m, f, c) {
  const vertices = [],
    uv = [],
    ids = []
  for (let j = 0; j <= m; j++)
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        v = j / m
      vertices.push(...f(u, v))
      uv.push(u, v)
      let k = vertices.length / 3 - 1
      if (i && j) ids.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1)
    }
  b.add(raw(vertices, uv, ids), 0, 0, 0, 1, 1, 1, c, null, 'weave')
}
function barrel(b, x, y, z, s) {
  b.local(x, y, z, 0, () => {
    b.lathe(
      0,
      0,
      0,
      [
        [0, 0.32 * s],
        [s * 0.18, s * 0.374],
        [0.5 * s, 0.39 * s],
        [0.82 * s, 0.374 * s],
        [s, 0.32 * s],
      ],
      0xb16b36,
      14,
      1,
      0.03,
    )
    for (let v of [0.06, 0.222, 0.786, 0.947]) {
      const r = s * (v < 0.1 || v > 0.9 ? 0.354 : 0.398)
      b.cyl(0, v * s, 0, r, r, s * 0.041, 0x453331, 14)
    }
    b.cyl(0, s, 0, s * 0.318, s * 0.318, 0.038, 0xd39853, 14)
    for (let n = -1; n <= 1; n++) b.box(0.14 * n * s, s + 0.022, 0, 0.013, 0.013, (n ? 0.51 : 0.63) * s, wood)
  })
}
export function boat(parent, mats, x, z, a, sail = false) {
  const g = group(parent, x, -0.52, z),
    b = new Batch()
  g.rotation.order = 'YXZ'
  g.rotation.y = a
  const paint = sail ? 0x9c3924 : 0x165858
  // A curved gunwale, pitch-dark keel, strakes, ribs and thwarts.
  function hull(s, t, r) {
    return [
      t * (3.25 + r * 0.33),
      -0.217 + 0.841 * r + (0.42 + 0.21 * r) * t * t * t * t,
      s * (0.31 + 0.573 * r) * (1 - 0.956 * Math.pow(Math.abs(t), 2.3)),
    ]
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 5; j++)
      fabric(
        b,
        20,
        1,
        (u, v) => hull(s, u * 2 - 1, (j + v) / 5),
        [0x372720, 0x553123, 0x804428, 0xa55c2e, paint][j],
      )
    for (let i = -10; i < 10; i++) {
      for (const r of [1, 0.77]) {
        b.rod(
          hull(s, i * 0.1, r),
          hull(s, (i + 1) * 0.1, r),
          r === 1 ? 0.044 : 0.021,
          r === 1 ? 0xe0a560 : ivory,
          6,
        )
      }
      if (i % 3 === 0) b.rod(hull(s, i * 0.1, 0.94), hull(s, i * 0.1, 0.24), 0.035, wood)
    }
    b.rod(hull(s, -1, 1), hull(s, -1, 0), 0.056, wood)
    b.rod(hull(s, 1, 1), hull(s, 1, 0), 0.056, wood)
  }
  for (let i = -10; i <= 10; i++) {
    const t = i / 10
    b.box(3.22 * t, 0.132 + 0.313 * t ** 4, 0, 0.334, 0.131, 0.945 - 0.79 * t * t, 0xb47642)
    if (i % 4 === 0) b.box(t * 3.32, 0.489 + 0.334 * t ** 4, 0, 0.207, 0.093, 1.52 - 1.36 * t * t, 0xc89257)
  }
  if (sail) {
    b.cyl(0, 3.6, 0, 0.061, 0.102, 7.31, wood, 10)
    b.rod([-2.58, 7.34, 0], [2.32, 2.31, 0], 0.057, 0xa56a37)
    for (let k = 0; k < 3; k++) b.rod([0, 6.942, 0], [k ? 3.27 : -3.26, 1, 0.53 * (k - 1)], 0.016, 0x543d29)
    for (let j = 0; j < 11; j++) {
      fabric(
        b,
        2,
        10,
        (u, v) => {
          const t = (j + u) / 11,
            flap = Math.sin(Math.PI * v)
          return [
            -2.51 + 4.69 * t + 0.42 * flap,
            1.623 + v * (5.601 - 4.81 * t) + 0.17 * t,
            0.76 * flap * Math.sin(0.285 + Math.PI * t * 0.85) + 0.14 * Math.sin(t * Math.PI),
          ]
        },
        j % 5 === 0 ? 0xb63f2a : 0xffebc5,
      )
    }
    fabric(
      b,
      8,
      1,
      (u, v) => [-2.53 - u * 1.91, 7.42 - 0.323 * v * (1 - u) - 0.17 * u, 0.154 * Math.sin(u * 7)],
      0xbf3728,
    )
    for (let q of [-1, 1]) barrel(b, 1.241 * q, 0.201, 0, 0.856)
  } else {
    b.rod([-2.01, 0.649, -0.62], [1.71, 0.605, 0.899], 0.039, 0xbe8447)
    b.oval(1.882, 0.602, 1.001, 0.807, 0.087, 0.213, 0xbf884e, [0, -0.4, 0])
    barrel(b, -1.93, 0.273, 0, 0.671)
    for (let i = 0; i < 3; i++)
      b.ball(
        1.91 + i * 0.135,
        0.429,
        0.166 - i * 0.188,
        0.811,
        0.374,
        0.429,
        tint(0xe4c18a, 0.75 + i * 0.16),
        [0, -0.191, 0],
      )
  }
  b.finish(g, mats)
  return g
}
export function waterfront(chunk, m, rng, boats, parent, mats, lights) {
  for (const e of m.edges.filter((e) => e.name.endsWith('footbridge'))) {
    const [x, z] = e.a.map((a, i) => (a + e.b[i]) * 0.5)
    const n = 30,
      len = e.d - 2
    chunk(x, z, e.d, (b) =>
      b.local(0, 0, 0, Math.atan2(e.a[1] - e.b[1], e.b[0] - e.a[0]), () => {
        for (let i = 0; i < n; i++)
          b.box(
            ((i + 0.5) / n - 0.5) * len,
            -0.086,
            0,
            len / n - 0.014,
            0.224,
            2 * e.r + 0.64,
            i % 3 ? 0xbf9465 : 0xaa8159,
            null,
            'wood',
          )
        for (const side of [-1, 1]) {
          const v = side * (e.r + 0.139)
          b.box(0, -0.225, v, len, 0.342, 0.319, wood)
          b.box(0, 0.905, v, len, 0.122, 0.156, wood)
          for (let j = -4; j <= 4; j++) b.cyl((j * len) / 8, -0.03, v, 0.083, 0.121, 2.11, wood, 8)
        }
      }),
    )
  }
  boats.push(boat(parent, mats, -100.65, -75, 1.45), boat(parent, mats, -113, -49, 1.005))
  for (const [x, z, a] of [
    [-47, -72, -0.39],
    [-31, -66, -0.42],
    [-23, -65, -0.5],
    [-74, -88, -0.6],
    [7, -26, 1.1],
    [-15, 10, 1.03],
    [-38, 18, 0.55],
    [-65, 33, 0.66],
    [131, -32, 1.57],
    [136, -16, 1.54],
    [-53, 32, -0.52],
    [13, -15, 1.06],
  ]) {
    const sailing = rng() < 0.34
    boats.push(boat(parent, mats, x, z, a, sailing || x === -47))
    chunk(x, z, 6, (b) =>
      b.local(0, 0, 0, a, () => {
        for (let q of [-1, 1]) {
          b.cyl(3.88 * q, 0.38, 1.42, 0.119, 0.17, 3.7, wood)
          for (let k = 0; k < 3; k++)
            b.cyl(3.88 * q, 1.846 + k * 0.119, 1.42, 0.132, 0.133, 0.119, k === 1 ? 0xa13622 : ivory)
          b.cyl(3.88 * q, 2.233, 1.42, 0.044, 0.155, 0.162, 0x78482b)
          for (let i = 0; i < 4; i++) b.cyl(3.88 * q, 0.619 + i * 0.046, 1.42, 0.154, 0.156, 0.042, 0xc19356)
          b.rod([3.88 * q, 0.662, 1.42], [3.39 * q, 0.451, 0.09], 0.023, 0xc59b64)
        }
      }),
    )
  }
  // Small working landings line the quay outside the walking lane.
  for (const [x, z, yaw] of [
    [-57, -70, -0.318],
    [-40, -65, -0.304],
    [-77, -85, -0.714],
    [-29, -59, -0.615],
  ]) {
    lights.push([
      x - 1.49 * Math.cos(yaw) - 2.09 * Math.sin(yaw),
      1.84,
      z + 1.49 * Math.sin(yaw) - 2.09 * Math.cos(yaw),
    ])
    chunk(x, z, 6, (b, f) =>
      b.local(0, 0, 0, yaw, () => {
        b.cyl(-1.49, 1.65, -2.805, 0.063, 0.076, 1.54, wood, 8)
        b.box(-1.49, 2.37, -2.45, 0.1, 0.103, 0.9, wood)
        b.rod([-1.49, 1.963, -2.805], [-1.49, 2.35, -2.37], 0.036, wood, 6)
        f.lamp(-1.49, 1.84, -2.09)
        for (let i = 0; i < 10; i++)
          b.box(0, -0.081, -0.324 * i, 3.2, 0.177, 0.312, i % 3 ? 0xa05a33 : 0xaa734a, null, 'wood')
        for (const k of [-1, 1]) {
          for (let j = 0; j < 2; j++) {
            const xx = 1.49 * k,
              zz = -j * 2.805
            b.cyl(xx, -0.064, zz, 0.127, 0.184, 2.47, wood, 9)
            for (let a = 0; a < 4; a++) b.cyl(xx, 0.724 + a * 0.053, zz, 0.149, 0.154, 0.047, 0xd5b076)
          }
          b.rod([1.49 * k, 0.809, 0], [1.49 * k, 0.413, -1.42], 0.036, 0xc89459)
          b.rod([1.49 * k, 0.809, -2.805], [1.49 * k, 0.413, -1.42], 0.036, 0xc89459)
        }
        barrel(b, -0.886, 0.02, -0.714, 1.05)
        barrel(b, -0.871, 0.02, -1.625, 0.821)
        f.crate(0.557, -1.735, 0.921)
        f.jar(0.557, 0.927, -1.711, 0.78, 0xc19153)
        for (let k = 0; k < 5; k++)
          b.ball(0.544 + k * 0.08, 0.294, -0.67 - 0.052 * k, 0.58, 0.478, 0.644, 0xdbc092, [0, k, 0])
      }),
    )
  }
  for (const [u, v, a] of [
    [-50, -88, -0.53],
    [-20, -77, -0.28],
    [-71, -102, -0.42],
    [1, -52, -0.84],
  ]) {
    const craft = boat(parent, mats, u, v, a, u !== -50)
    craft.scale.setScalar(u === -71 ? 1.37 : 1.04)
    boats.push(craft)
  }
  chunk(-35, -58, 9, (b) => {
    for (let j = 0; j < 24; j++) b.box(0, -0.101, -j * 0.4, 3.6, 0.21, 0.397, 0x925534, null, 'wood')
    for (let s of [-1, 1])
      for (let j = 0; j < 4; j++) b.cyl(1.67 * s, -0.14, -j * 2.95, 0.139, 0.168, 2.613, wood)
  })
}
