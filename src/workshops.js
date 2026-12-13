import { stock, hasShop } from './trades.js'
export { stock, hasShop } from './trades.js'
import { tint, tau, tau4 } from './geometry.js'
import { sheet, sweep } from './sculpt.js'
import { random, pick } from './simulation.js'

const wood = 0x764423,
  dark = 0x44271e,
  wax = 0xf0c775,
  iron = 0x332625,
  sand = 0xe0b682
const dyes = [0x6c3342, 0x376564, 0x374463, 0xd0994f, 0xb14d2b, 0xdac2a2]
const bolt = [0x852e23, 0x354458, 0xb77133, 0x4c6551, 0xd4b77b, 0x622637]
const grain = [0xe2a654, 0x6a763b, 0xb7682e, 0x9c4632]
const glass = [0x427a78, 0x9bb2a1, 0x488094, 0x9e5932]

function jug(b, x, y, z, s, c) {
  b.lathe(
    x,
    y,
    z,
    [
      [0, 0.095],
      [0.053, 0.14],
      [0.213, 0.162],
      [0.284, 0.119],
      [0.322, 0.057],
      [0.412, 0.048],
      [0.426, 0.063],
      [0.442, 0.06],
      [0.444, 0.032],
      [0.39, 0],
    ].map(([h, r]) => [h * s, r * s]),
    c,
    14,
  )
  b.cyl(x, y + 0.291 * s, z, 0.11 * s, 0.122 * s, 0.019 * s, sand, 14)
}
function basket(b, x, y, z, s, kind, rng) {
  b.lathe(
    x,
    y,
    z,
    [
      [0, 0.148],
      [0.034, 0.181],
      [0.17, 0.222],
      [0.194, 0.24],
      [0.223, 0.241],
      [0.23, 0.217],
      [0.206, 0],
    ].map(([h, r]) => [s * h, s * r]),
    0x976332,
    11,
  )
  for (let i = 1; i <= 4; i++) {
    const r = s * (0.169 + 0.016 * i)
    b.cyl(x, y + s * i * 0.049, z, r + 0.007, r, 0.015, tint(sand, 0.85), 11)
  }
  const c = pick(rng, grain)
  for (let j = 0; j < 11; j++) {
    const r = j < 8 ? 0.146 : 0.059,
      t = j < 8 ? (j * tau) / 8 : (j * tau) / 3
    b.ball(
      x + s * r * Math.cos(t),
      y + s * (j < 8 ? 0.233 : 0.313),
      z + s * r * Math.sin(t),
      0.127 * s,
      0.135 * s,
      0.133 * s,
      tint(kind === 'fruit' ? c : 0xd7a456, 0.67 + 0.53 * rng()),
      [0, t, 0],
      7,
    )
  }
}
function cask(b, x, y, z, s) {
  b.lathe(
    x,
    y,
    z,
    [
      [0, 0.245],
      [0.202, 0.288],
      [0.435, 0.3],
      [0.652, 0.282],
      [0.817, 0.246],
      [0.837, 0.243],
      [0.841, 0],
    ].map(([h, r]) => [s * h, s * r]),
    0x87532f,
    12,
  )
  for (const h of [0.081, 0.225, 0.601, 0.768]) {
    const r = s * (h > 0.65 || h < 0.19 ? 0.273 : 0.301)
    b.cyl(x, y + s * h, z, r, r, 0.036 * s, iron, 12)
  }
}
function pan(b, x, y, z, s, c) {
  b.lathe(
    x,
    y,
    z,
    [
      [0, 0.07],
      [0.034, 0.164],
      [0.128, 0.208],
      [0.147, 0.22],
      [0.157, 0.197],
      [0.061, 0.131],
      [0.054, 0],
    ].map(([h, r]) => [s * h, s * r]),
    c,
    12,
  )
}
function scale(b, x, y, z) {
  b.local(x, y, z, 0, () => {
    b.cyl(0, 0.026, 0, 0.11, 0.138, 0.052, 0x9b6829)
    b.cyl(0, 0.377, 0, 0.018, 0.032, 0.721, 0xc59047, 8)
    b.rod([-0.367, 0.653, 0], [0.367, 0.705, 0], 0.019, 0xd2a15b)
    for (const d of [-1, 1]) {
      const h = 0.235 + 0.026 * d
      pan(b, d * 0.34, h, 0, 0.66, 0xd8a04a)
      for (let i = 0; i < 3; i++)
        b.rod(
          [d * 0.34, h + 0.444, 0],
          [d * 0.34 + 0.132 * Math.cos((i * tau) / 3), h + 0.098, 0.132 * Math.sin((i * tau) / 3)],
          0.005,
          0xe6bf7d,
          4,
        )
    }
  })
}

function show(b, kind, rng) {
  for (let j = -1; j <= 1; j++) {
    const x = j * 0.421
    if (kind === 'bread' || kind === 'fruit') {
      if (j !== 0 || kind === 'fruit') basket(b, x, 0.92, 0.418, 0.887, kind, rng)
      else
        for (let i = 0; i < 3; i++) {
          const y = 0.996 + i * 0.124
          b.ball(0.021 * Math.sin(i * 4), y, 0.483, 0.397, 0.171, 0.332, 0xcc873d, [0, 0.2, i * 0.016], 12)
          for (let j = -1; j <= 1; j++)
            b.rod(
              [j * 0.088 - 0.02, y + 0.032, 0.632 - 0.019 * j * j],
              [j * 0.088 + 0.016, y + 0.074, 0.583 - 0.012 * j * j],
              0.009,
              0x91542c,
              5,
            )
        }
    } else if (kind === 'cloth') {
      for (let i = 0; i < 3; i++) {
        const y = 1.007 + 0.166 * i + 0.031 * rng()
        b.cyl(x, y, 0.451, 0.093, 0.093, 0.523, pick(rng, dyes), 10, [tau4, 0, 0])
        b.cyl(x, y, 0.716, 0.05, 0.05, 0.025, 0x724326, 8, [tau4, 0, 0])
        b.cyl(x, y, 0.633, 0.098, 0.098, 0.038, wax, 10, [tau4, 0, 0])
      }
    } else if (kind === 'glass' || kind === 'pots') {
      jug(b, x, 0.922, 0.48, 0.7 + 0.54 * rng(), pick(rng, glass))
    } else if (kind === 'paper') {
      for (let i = 0; i < 4; i++)
        b.box(x, 0.934 + i * 0.044, 0.415, 0.348, 0.042, 0.449, i % 2 ? sand : 0xdabc95, [0, rng() * 0.3, 0])
      if (j === 1) {
        jug(b, x, 1.088, 0.49, 0.47, 0x31424e)
        for (let i = -1; i <= 1; i++) b.rod([x, 1.259, 0.49], [x + i * 0.1, 1.598, 0.421], 0.008, wax, 4)
      }
    } else if (kind === 'candles') {
      for (let l = 0; l < 6; l++) {
        const a = (l * tau) / 6,
          y = 0.42 + 0.146 * rng(),
          z = 0.417 + 0.079 * Math.cos(a)
        b.cyl(x + 0.079 * Math.sin(a), 0.916 + y * 0.5, z, 0.036, 0.047, y, wax, 7)
        b.cyl(x + 0.079 * Math.sin(a), 0.926 + y, z, 0.008, 0.008, 0.049, dark, 4)
      }
      b.cyl(x, 1.113, 0.417, 0.131, 0.131, 0.045, 0xb45433)
    } else if (kind === 'copper') {
      for (let n = 0; n < 3; n++) pan(b, x, 0.922 + 0.068 * n, 0.421, 0.917, n % 2 ? 0xd7a854 : 0xb86438)
    } else if (kind === 'spice') {
      pan(b, x, 0.922, 0.414, 0.88, 0xb9843f)
      b.cyl(x, 1.113, 0.414, 0.039, 0.167, 0.151, [0x704329, 0xc99841, 0x84402c][j + 1], 10)
    } else jug(b, x, 0.921, 0.42, 0.8, 0x763d22)
  }
  if (['copper', 'spice', 'paper', 'glass'].includes(kind)) scale(b, 0, 1.54, 0.383)
  else if (kind === 'cloth') {
    for (let n = -2; n <= 2; n++)
      b.box(n * 0.228, 1.93, 0.238, 0.201, 0.74, 0.168, pick(rng, bolt), [0, 0, 0.024 * n])
  } else for (let j = -1; j <= 1; j++) jug(b, j * 0.393, 1.54, 0.26, 0.71 + 0.66 * rng(), pick(rng, glass))
}

// A folding counter projects only over the margin between the wall and
// the walking lane. The shutter above doubles as a weather cover.
function booth(b, kind, rng, east) {
  const c = pick(rng, bolt),
    canvas = pick(rng, [0xe8cb95, 0xdfbc7e, 0xd9b17f])
  b.box(0, 1.483, 0.147, 1.625, 1.949, 0.182, 0x37241e)
  for (let j = -5; j <= 5; j++)
    b.box(j * 0.133, 1.54, 0.247, 0.129, 1.717, 0.026, tint(wood, 0.162 + 0.105 * rng()))
  for (const h of [0.913, 1.561, 2.37]) b.box(0, h, 0.258, 1.452, 0.063, 0.036, 0x261617)
  for (let d of [-1, 1]) {
    b.box(0.796 * d, 1.489, 0.199, 0.111, 2.026, 0.216, wood)
    b.box(d * 0.604, 0.43, 0.599, 0.089, 0.88, 0.097, wood)
    b.rod([d * 0.608, 0.192, 0.593], [d * 0.608, 0.833, 0.189], 0.034, dark)
    b.rod([d * 0.728, 1.819, 0.229], [d * 0.728, 2.226, 0.988], 0.037, wood)
  }
  b.box(0, 1.491, 0.321, 1.56, 0.076, 0.368, wood)
  b.box(0, 0.864, 0.414, 1.748, 0.113, 0.781, wood)
  b.box(0, 0.611, 0.661, 1.492, 0.406, 0.09, dark)
  for (let j = -6; j <= 6; j++)
    b.box(j * 0.108, 0.626, 0.714, 0.099, 0.387, 0.029, tint(wood, 0.74 + 0.29 * rng()))
  b.box(0, 2.481, 0.131, 1.96, 0.158, 0.366, dark)
  b.box(0, 2.549, 0.178, 2.024, 0.051, 0.399, wood)
  b.rod([-0.89, 2.212, 0.953], [0.89, 2.212, 0.953], 0.031, wood)
  const width = 1.82 + rng() * 0.29
  const drab = kind === 'cargo' || kind === 'paper' || kind === 'pots'
  for (let j = -3; j <= 3; j++) {
    const fold = (u, v) => [
      (width * (j + u - 0.5)) / 7,
      2.603 - 0.333 * v - 0.079 * Math.sin(Math.PI * v) + 0.022 * Math.cos(tau * u),
      0.135 + v * 0.918,
      0.911 + 0.089 * Math.cos(tau * u),
    ]
    const color = drab
      ? tint(canvas, 0.92 + 0.043 * (j % 2))
      : (j + 4) % (east ? 4 : kind === 'bread' ? 2 : 3) === 0
        ? canvas
        : c
    sheet(b, 4, 4, fold, color, { reverse: true, material: 'weave' })
    sheet(
      b,
      4,
      2,
      (u, v) => {
        const [x, y, z, k] = fold(u, 1)
        return [
          x,
          y - (1 - v) * (drab ? 0.068 : 0.136 + 0.064 * Math.sin(Math.PI * u)),
          z - 0.03 * Math.sin(u * tau) * (1 - v),
          k * (0.82 + 0.15 * v),
        ]
      },
      color,
      { material: 'weave' },
    )
  }
  for (const h of [0.861, 1.49]) b.box(0, h, h === 0.861 ? 0.81 : 0.51, 1.59, 0.027, 0.029, 0xb48350)
  show(b, kind, rng)
  // Contrasting fabric and a short border below the counter.
  for (let j = -2; j <= 2; j++)
    b.box(0.204 * j, 0.616, 0.735, 0.134, 0.134, 0.031, j % 2 ? 0xb47b44 : 0x784128, [0, 0, 0.785])
  b.box(0, 0.441, 0.749, 1.496, 0.046, 0.05, 0xb38350)
}

export function workshop(b, p, east) {
  const rng = random(p.seed + 1984)
  const kind = stock(p)
  b.local(0, 0, 3.3, 0, () => {
    if (hasShop(p)) b.local(2.193, 0, 0, 0, () => booth(b, kind, rng, east))
    else {
      // A pair of low trestles with a board laid across them.
      for (const x of [1.51, 2.766]) {
        b.box(x, 0.198, 0.35, 0.114, 0.431, 0.392, dark)
        b.box(x, 0.068, 0.35, 0.197, 0.106, 0.433, wood)
      }
      b.box(2.127, 0.439, 0.363, 1.684, 0.081, 0.421, wood)
      jug(b, 2.73, 0.478, 0.363, 0.89, 0x925436)
    }
    if (kind === 'cargo' || (!east && p.id % 4 === 1)) {
      cask(b, -2.616, 0, 0.384, 0.928)
      cask(b, -1.998, 0, 0.368, 0.706)
    } else if (kind === 'glass' || kind === 'pots') {
      jug(b, -2.33, 0, 0.389, 1.99, pick(rng, glass))
      jug(b, -1.76, 0, 0.356, 1.41, pick(rng, glass))
    } else {
      basket(b, -2.08, 0, 0.413, 1.337, kind, rng)
      if (p.id % 2 === 0) basket(b, -2.663, 0, 0.36, 0.934, 'fruit', rng)
    }
    // Straw and leaves collect along the edges of steps and display boards.
    for (let i = 0; i < 32; i++) {
      const d = i % 2 ? 1 : -1
      const x = d * (1.22 + 1.99 * rng()),
        z = 0.138 + rng() ** 2 * 1.26
      const a = tau * rng(),
        len = 0.048 + 0.156 * rng(),
        w = 0.009 + 0.051 * rng()
      const c = pick(rng, [0xa06c38, 0xc59a5d, 0x6b602d, 0x9f7944, 0xe0bb74])
      sheet(
        b,
        2,
        2,
        (u, v) => {
          const r = (u - 0.5) * len,
            t = (v - 0.5) * (0.16 + 0.84 * Math.sin(Math.PI * u)) * w
          return [
            x + r * Math.cos(a) + t * Math.sin(a),
            0.002 + 0.021 * u * u - 0.01 * Math.sin(v * Math.PI),
            z - r * Math.sin(a) + t * Math.cos(a),
            0.63 + 0.43 * v,
          ]
        },
        c,
        { reverse: true },
      )
    }
    if (p.floors < 2) return
    if (p.id % 3 === 1 || p.style === 0 || p.district === 'Ruga degli Oresi') {
      const y = 5.217 + 0.491 * rng(),
        depth = east ? 1.362 : 1.227
      const line = (t) => [
        (t - 0.5) * 5.92,
        y - 0.516 * Math.sin(t * Math.PI),
        depth + 0.154 * Math.sin(t * Math.PI),
      ]
      for (const d of [-1, 1]) b.rod([d * 2.96, y, 0.02], [d * 2.96, y, depth + 0.083], 0.047, dark)
      sweep(
        b,
        Array.from({ length: 16 }, (_, i) => [...line(i / 15), 0.014]),
        0x563820,
        5,
      )
      for (let j = 0; j < 6; j++) {
        if (rng() < 0.18) continue
        const start = 0.057 + j * 0.152,
          width = 0.075 + rng() * 0.054,
          drop = 0.633 + 0.526 * rng(),
          hue = pick(rng, dyes)
        const cloth = (u, v) => {
          const [x, y, z] = line(start + width * u)
          const k = Math.sin(14 * u + 4 * v + j)
          return [x + 0.104 * v * v, y - v * (drop + 0.085 * k * v), z + 0.043 * k + 0.1 * v, 0.9 + 0.24 * k]
        }
        sheet(b, 10, 4, cloth, hue, { reverse: true, material: 'linen' })
        sheet(
          b,
          10,
          1,
          (u, v) => {
            const [x, y, z] = cloth(u, 0.86 + 0.046 * v)
            return [x, y, z + 0.014, 1, u, 0.86 + 0.046 * v]
          },
          sand,
          { reverse: true, material: 'linen' },
        )
      }
    }
  })
}

// Shallow counters between the piers of the southern wall. The baked
// lighting and the public way remain clear all along the arcade.
export function copperRow(b) {
  for (let i = 0; i < 10; i++) {
    const x = (i - 4.5) * 2.32
    if (i === 3 || i === 6) continue
    b.local(x, 0, 8.431, 0, () => {
      const hue = [0x7b4c2a, 0xbf7243, 0xb9824a]
      const curtain = i % 3 ? 0xa56840 : 0x4c6554
      b.box(0, 1.312, 0.012, 1.612, 2.66, 0.141, 0x603822)
      for (let j = 0; j < 3; j++) b.box(0, 0.756 + j * 0.781, 0.189, 1.656, 0.075, 0.321, wood)
      for (const d of [-1, 1]) b.rod([d * 0.7, 1.83, 0.303], [d * 0.702, 2.462, 1.009], 0.039, wood)
      if (i % 2 === 0) {
        for (let j = -1; j <= 1; j++) {
          const h = 1.813 + 0.037 * Math.cos(i + j * 4)
          b.rod([j * 0.448, h, 0.249], [j * 0.448, 2.32, 0.249], 0.014, 0x422a1d)
          b.cyl(j * 0.448, h, 0.246, 0.183, 0.207, 0.115, hue[j + 1], 12, [tau4, 0, 0])
          b.cyl(j * 0.448, h, 0.312, 0.154, 0.16, 0.038, 0xe1a257, 12, [tau4, 0, 0])
          pan(b, j * 0.438, 0.798, 0.221, 0.89, hue[j + 1])
        }
      } else
        for (let j = -1; j <= 1; j++) {
          jug(b, j * 0.44, 0.796, 0.221, 1.11, hue[j + 1])
          pan(b, j * 0.44, 1.575, 0.204, 0.957, hue[1 - j])
        }
      const top = (u, v) => [
        (u - 0.5) * 1.986,
        2.839 - 0.381 * v + 0.026 * Math.cos(u * tau * 4) - 0.071 * Math.sin(v * Math.PI),
        1.234 * v,
        0.81 + 0.17 * Math.cos(u * tau * 4),
      ]
      sheet(b, 16, 4, top, curtain, { reverse: true, material: 'weave' })
      sheet(
        b,
        16,
        2,
        (u, v) => {
          const [x, y, z, k] = top(u, 1)
          return [x, y - 0.184 * (1 - v), z, k]
        },
        curtain,
        { material: 'weave' },
      )
      b.box(0, 2.287, 1.25, 1.99, 0.025, 0.019, 0xf0cf86)
      for (let j = 0; j < 7; j++)
        b.box((j - 3) * 0.211, 0.312, 0.549, 0.193, 0.611, 0.025, tint(wood, 0.59 + 0.061 * j))
      b.box(0, 0.113, 0.571, 1.579, 0.063, 0.041, 0x94562b)
      b.box(0, 0.307, 0.231, 1.562, 0.68, 0.619, wood)
      b.box(0, 0.686, 0.256, 1.624, 0.083, 0.643, 0x995e31)
    })
  }
}
