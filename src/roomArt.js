import { sweep } from './sculpt.js'
import { interiorMaterials } from './interiorMaterials.js'
import * as T from 'three'
import { Batch, group, texture, tint, tau } from './geometry.js'
import { fixtures } from './streets.js'
import { random, pick } from './simulation.js'
import { articles } from './buildings.js'

const walnut = 0x5c3222,
  cedar = 0xa06436,
  black = 0x342325,
  gold = 0xd6a245,
  cream = 0xffe6b7,
  red = 0xa6302b,
  jade = 0x196869,
  indigo = 0x25405d,
  copper = 0xc67940
const dyes = [jade, red, indigo, 0xd99832, 0x6e3453, 0x387582, 0xd8b485]
const plank = (b, x, y, z, u, v, d, c = walnut) =>
  b.box(x, y, z, u, v, d, c, null, 'oak', [u * 0.72, Math.max(0.48, v * 0.54)])
function trim(b, x, y, z, u, v, d, c = gold) {
  b.box(x, y, z, u, v, d, c)
}
function turned(b, x, z, height, r = 0.08, c = walnut) {
  b.lathe(
    x,
    0,
    z,
    [
      [0, 1],
      [0.06, 1.28],
      [0.1, 1.2],
      [0.14, 0.89],
      [0.19, 1.1],
      [0.23, 0.85],
      [0.71, 0.8],
      [0.76, 1.18],
      [0.8, 0.88],
      [0.94, 1.2],
      [1, 1.2],
    ].map(([y, w]) => [height * y, w * r]),
    c,
    10,
  )
}
function book(b, x, y, z, w, d, h, c = red) {
  b.box(x, y, z, w * 0.94, h * 0.8, d * 0.95, cream)
  for (const k of [-1, 1]) b.box(x, y + k * h * 0.435, z, w, h * 0.14, d, c)
  b.box(x, y, z + d * 0.46, w, h, 0.035, c)
  for (const s of [-1, 1]) b.box(x + s * w * 0.35, y, z + d * 0.516, 0.022, h, 0.02, gold)
  b.box(x, y + h * 0.515, z, 0.1, 0.012, 0.1, gold, [0, 0.785, 0])
}
function bottle(b, x, y, z, c = jade, s = 1) {
  b.lathe(
    x,
    y,
    z,
    [
      [0, 0],
      [0.004, 0.076],
      [0.03, 0.099],
      [0.07, 0.111],
      [0.12, 0.117],
      [0.17, 0.116],
      [0.22, 0.107],
      [0.255, 0.095],
      [0.27, 0.084],
      [0.291, 0.062],
      [0.305, 0.045],
      [0.381, 0.041],
      [0.39, 0.061],
      [0.415, 0.061],
      [0.42, 0.028],
    ].map(([y, r]) => [y * s, r * s]),
    c,
    28,
  )
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    b.box(
      x + Math.sin(a) * 0.118 * s,
      y + 0.15 * s,
      z + Math.cos(a) * 0.118 * s,
      0.017 * s,
      0.017 * s,
      0.005 * s,
      cream,
      [0, a, 0.785],
    )
  }
  b.ball(
    x - 0.06 * s,
    y + 0.235 * s,
    z + 0.079 * s,
    0.014 * s,
    0.047 * s,
    0.012 * s,
    0xa1e2ce,
    [0.31, -0.6, -0.22],
    10,
  )
  b.cyl(x, y + 0.399 * s, z, 0.062 * s, 0.062 * s, 0.012 * s, gold, 24)
  for (const yy of [0.13, 0.17, 0.32])
    b.cyl(
      x,
      y + yy * s,
      z,
      (yy > 0.3 ? 0.048 : 0.119) * s,
      (yy > 0.3 ? 0.048 : 0.119) * s,
      0.015 * s,
      gold,
      18,
    )
  b.cyl(x, y + 0.421 * s, z, 0.037 * s, 0.029 * s, 0.06 * s, cedar)
}
function bolt(b, x, y, z, c, w = 0.8) {
  b.cyl(x, y, z, 0.154, 0.154, w, c, 16, [Math.PI / 2, 0, 0])
  b.cyl(x, y, z + w * 0.51, 0.11, 0.11, 0.023, cream, 16, [Math.PI / 2, 0, 0])
  b.cyl(x, y, z + w * 0.53, 0.075, 0.075, 0.026, walnut, 16, [Math.PI / 2, 0, 0])
  for (const k of [-1, 1]) b.cyl(x, y, z + k * w * 0.27, 0.158, 0.158, 0.048, gold, 16, [Math.PI / 2, 0, 0])
}
export function objectArt(kind) {
  const b = new Batch()
  const [, , [u, v, d]] = articles[kind]
  if (kind === 'bread') {
    b.lathe(
      0,
      -0.095,
      0,
      [
        [0, 0],
        [0, 0.154],
        [0.042, 0.222],
        [0.088, 0.23],
        [0.152, 0.185],
        [0.18, 0.117],
        [0.19, 0],
      ],
      0xde892e,
      20,
      0.92,
    )
    for (let i = -1; i <= 1; i++)
      b.ball(i * 0.085, 0.086 - 0.013 * Math.abs(i), 0, 0.034, 0.018, 0.21, cream, [0, 0.34, -0.28 * i], 12)
  } else if (kind === 'fruit') {
    b.ball(0, 0, 0, 0.19, 0.19, 0.19, 0xe6a032, null, 14)
    b.ball(0.038, 0.089, 0, 0.1, 0.018, 0.052, 0x4f7636, [0, 0, 0.33])
  } else if (kind === 'silk') {
    for (let j = 0; j < 3; j++) {
      b.box(0, -0.064 + j * 0.064, 0, u, 0.064, d, indigo, null, 'textile')
      b.box(-0.145, -0.064 + j * 0.064, 0, 0.036, 0.067, d + 0.005, gold)
    }
  } else if (kind === 'book') book(b, 0, 0, 0, u, d, v)
  else if (kind === 'candle') {
    b.cyl(0, 0, 0, 0.05, 0.06, 0.36, cream, 14)
    b.cyl(0, 0.19, 0, 0.007, 0.007, 0.04, black)
  } else if (kind === 'bowl')
    b.lathe(
      0,
      -0.09,
      0,
      [
        [0, 0],
        [0, 0.085],
        [0.04, 0.15],
        [0.15, 0.194],
        [0.18, 0.2],
        [0.18, 0.18],
        [0.1, 0.151],
        [0.04, 0.08],
        [0.04, 0],
      ],
      copper,
      24,
    )
  else if (kind === 'jug') fixtures(b, true, random(7)).jar(0, -0.25, 0, 0.68, 0x37918a)
  else if (kind === 'fish') {
    b.ball(0, 0, 0, 0.42, 0.14, 0.17, 0x738995, null, 14)
    b.cyl(-0.202, 0, 0, 0.1, 0.012, 0.13, 0x647781, 4, [0, 0, Math.PI / 2])
    b.ball(0.155, 0.04, 0, 0.029, 0.039, 0.1, black)
  } else bottle(b, 0, -v / 2, 0, kind === 'perfume' ? 0x32a5a2 : 0x264e8a, v / 0.45)
  return b
}
function furnish(b, a, plan, rand, east, fabric, anim, display) {
  const { type: t, u, v, d, x, z } = a
  const timber = (...args) => plank(b, ...args)
  const { jar, arch } = fixtures(b, east, rand)
  const cloth = (x, y, z, u, v, d, c) => b.box(x, y, z, u, v, d, c, null, 'weave', [2, 2])
  const brass = (x, y, z, u, v, d) => trim(b, x, y, z, u, v, d)
  function table(w = u, h = v, deep = d) {
    for (const k of [-1, 1])
      for (const l of [-1, 1]) turned(b, k * (w / 2 - 0.17), l * (deep / 2 - 0.14), h - 0.08)
    timber(0, 0.26, 0, w - 0.18, 0.095, 0.086)
    timber(0, h - 0.168, 0, w - 0.18, 0.21, deep - 0.18, walnut)
    timber(0, h - 0.055, 0, w, 0.11, deep, cedar)
    brass(0, h - 0.186, deep / 2 - 0.084, w - 0.16, 0.028, 0.025)
  }
  function rails(width, height, at) {
    for (const k of [-1, 1]) timber((k * width) / 2, height / 2, at, 0.109, height, 0.13)
    timber(0, height, at, width + 0.16, 0.11, 0.15)
  }
  if (['window', 'canal', 'exit'].includes(t)) return
  if (t === 'stairs') {
    for (let j = 0; j < 13; j++) {
      const y = (j + 1) * 0.221,
        z = 1.77 - (j + 0.5) * 0.272
      timber(0, y / 2, z, 1.62, y, 0.274)
      timber(0, y, z, 1.71, 0.063, 0.294, cedar)
      if (j % 2 === 0) for (const k of [-1, 1]) b.local(0.795 * k, y, z, 0, () => turned(b, 0, 0, 0.9, 0.055))
    }
    for (const k of [-1, 1]) b.rod([k * 0.796, 1.086, 1.68], [k * 0.796, 3.79, -1.64], 0.073, cedar)
    return
  }
  if (t === 'loom') {
    for (const k of [-1, 1]) {
      rails(2.16, 2.29, 0.643 * k)
      timber(1.086 * k, 2.32, 0, 0.14, 0.17, 1.62, cedar)
      timber(1.086 * k, 0.13, 0, 0.18, 0.19, 1.66)
      b.rod([-1.245, 0.89, 0.65 * k], [1.245, 0.89, 0.65 * k], 0.114, cedar, 16)
      for (let j = -1; j <= 1; j += 2)
        b.cyl(j * 1.186, 0.89, 0.65 * k, 0.194, 0.194, 0.061, walnut, 12, [0, 0, Math.PI / 2])
      timber(0.3 * k, 0.16, 0, 0.146, 0.07, 1.29)
      b.rod([0.32 * k, 0.18, 0.36], [0.73 * k, 1.36, 0.04], 0.017, cream)
    }
    for (let j = -22; j <= 22; j++) {
      const xx = j * 0.04
      b.rod([xx, 0.99, -0.66], [xx, 1.4, 0.05], [0.009, 0.012][Math.abs(j) % 2], j % 6 ? cream : gold, 4)
      b.rod([xx, 1.4, 0.05], [xx, 0.986, 0.65], 0.009, j % 6 ? cream : fabric, 4)
      b.rod([xx, 1.03, 0.09], [xx, 1.8, 0.09], 0.006, cream, 4)
    }
    for (let y of [1.02, 1.8]) timber(0, y, 0.1, 1.91, 0.067, 0.08, cedar)
    for (let k of [-1, 1]) b.rod([k * 0.86, 1.8, 0.1], [k * 0.86, 2.31, -0.62], 0.022, cream)
    b.box(0, 0.686, 0.789, 1.76, 0.668, 0.036, 0xffffff, null, 'carpet1')
    const shuttle = new Batch()
    shuttle.ball(0, 0, 0, 0.49, 0.079, 0.106, cedar, null, 16)
    shuttle.cyl(0, 0, 0, 0.053, 0.053, 0.216, gold, 12, [0, 0, Math.PI / 2])
    anim(shuttle, x, 1.26, z + 0.383, t)
    return
  }
  if (t === 'bed' || t === 'bench') {
    table(u, v - 0.21, d)
    cloth(0, v - 0.12, 0, u - 0.04, 0.24, d - 0.06, cream)
    if (t === 'bed') {
      b.box(0, v + 0.016, 0.26, u * 0.94, 0.049, d - 0.61, 0xffead6, null, 'carpet2')
      cloth(0, v / 2, d * 0.5, u * 0.94, v, 0.056, fabric)
      for (let k of [-1, 1]) {
        b.ball(k * 0.475, v + 0.113, -0.63, 0.93, 0.26, 0.49, cream, [0.05, k * 0.1, 0], 16)
        if (!east || plan.grand) {
          rails(u - 0.15, 2.78, k * (d / 2 - 0.04))
          for (let j = -3; j <= 3; j++)
            cloth(
              k * (u / 2 - 0.08) + Math.sin(j) * 0.058,
              1.72,
              -0.84 + j * 0.09,
              0.091,
              2.19,
              0.12,
              tint(fabric, 1 + 0.18 * Math.cos(j)),
            )
        }
      }
    } else {
      cloth(0, 0.81, -0.4, u, 0.57, 0.19, fabric)
      for (const k of [-1, 1]) {
        b.ball(k * 1.02, 0.81, -0.14, 0.61, 0.48, 0.51, fabric, [0, 0, k * 0.4], 14)
        b.ball(k * 1.02, 0.82, 0.11, 0.06, 0.06, 0.046, gold)
      }
    }
    return
  }
  if (t === 'cargo' || t === 'flour') {
    for (const k of [-1, 1]) {
      if (t === 'cargo') {
        for (let j = 0; j < (k < 0 ? 2 : 1); j++) {
          timber(0.616 * k, 0.39 + j * 0.78, 0, 1.13, 0.76, 1.25, cedar)
          for (let s of [-1, 1]) {
            trim(b, 0.616 * k + s * 0.41, 0.39 + j * 0.78, 0, 0.084, 0.79, 1.29, walnut)
            trim(b, 0.616 * k, 0.39 + j * 0.78 + s * 0.28, 0, 1.15, 0.078, 1.26, walnut)
          }
        }
      } else
        for (let l of [-1, 1]) {
          b.lathe(
            k * 0.51,
            0,
            l * 0.37,
            [
              [0, 0.29],
              [0.24, 0.41],
              [0.68, 0.36],
              [0.86, 0.15],
              [0.93, 0.085],
              [1.07, 0.16],
            ],
            0xc39869,
            16,
            1,
            0.083,
          )
          b.cyl(k * 0.51, 0.93, l * 0.37, 0.097, 0.1, 0.066, walnut)
        }
    }
    if (t === 'cargo') for (let j = -1; j <= 1; j++) bolt(b, 0.586 + j * 0.322, 0.967, 0, pick(rand, dyes))
    return
  }
  if (t === 'pool' || t === 'basin' || t === 'font' || t === 'mill' || t === 'wheel') {
    const r = u * 0.47
    if (t === 'wheel' || t === 'mill') {
      b.cyl(0, 0.337, 0, r * 0.77, r, 0.67, walnut, 24)
      b.cyl(0, 0.74, 0, r, r, 0.23, t === 'wheel' ? cedar : 0xab896c, 32)
      const part = new Batch()
      if (t === 'wheel') fixtures(part, east, rand).jar(0, 0, 0, 0.72, copper)
      else {
        part.cyl(0, 0.15, 0, r * 0.95, r, 0.3, 0xc0ab88, 32)
        plank(part, 0, 0.4, 0, 1.7, 0.18, 0.18)
        part.cyl(0.71, 0.66, 0, 0.063, 0.067, 0.58, cedar)
      }
      anim(part, x, 0.87, z, t)
    } else {
      b.lathe(
        0,
        0,
        0,
        [
          [0, r * 0.94],
          [0.07, r],
          [0.13, r],
          [0.17, r * 0.82],
          [v - 0.22, r * (t === 'font' ? 0.45 : 0.83)],
          [v - 0.11, r],
          [v, r],
          [v, r * 0.83],
          [v - 0.16, r * 0.78],
        ],
        cream,
        12,
      )
      b.cyl(0, v - 0.057, 0, r * 0.854, r * 0.854, 0.027, 0x4eacaa, 24)
      for (let j = 0; j < 12; j++) {
        const th = (j * tau) / 12
        b.local(Math.sin(th) * r * 0.8, v - 0.28, Math.cos(th) * r * 0.8, th, () =>
          trim(b, 0, 0, 0, 0.19, 0.19, 0.041, j % 2 ? jade : indigo),
        )
      }
      if (t === 'pool') {
        const streams = new Batch()
        for (let k of [-1, 1]) {
          const trail = []
          for (let j = 0; j < 12; j++) {
            const m = j / 11
            trail.push([
              k * (0.296 + 0.31 * m),
              1.069 + 0.069 * Math.sin(m * Math.PI) - 0.516 * m * m,
              0,
              0.018 + 0.008 * Math.cos(m * 11),
            ])
          }
          sweep(streams, trail, 0x96ded7, 8)
        }
        anim(streams, x, 0, z, 'pool')
        turned(b, 0, 0, 0.94, 0.11, cream)
        b.lathe(
          0,
          0.88,
          0,
          [
            [0, 0.12],
            [0.178, 0.37],
            [0.21, 0.352],
            [0.086, 0.094],
          ],
          cream,
          24,
        )
        b.cyl(0, 1.05, 0, 0.32, 0.32, 0.034, jade, 24)
      }
    }
    return
  }
  if (t === 'niche' || t === 'mat') {
    if (t === 'mat') b.box(0, 0.029, 0, 2.32, 0.018, 1.87, 0xffeedd, null, 'carpet1')
    if (t === 'niche') {
      trim(b, 0, 1.33, 0, 1.87, 2.66, 0.47, jade)
      for (let k of [-1, 1]) turned(b, k * 0.73, 0.31, 2.11, 0.11, cream)
      for (let j = 0; j < 3; j++)
        arch(0, 2.08, 0.33, 0.73 - 0.119 * j, 0.118, j % 2 ? gold : cream, true, true)
    }
    return
  }
  if (t === 'chest') {
    timber(0, 0.42, 0, u, 0.83, d, cedar)
    for (let k of [-1, 1]) {
      trim(b, k * 0.74, 0.42, 0, 0.093, 0.85, d + 0.019, black)
      trim(b, 0, 0.4 + k * 0.26, 0, u + 0.04, 0.069, d + 0.039, walnut)
    }
    brass(0, 0.57, 0.535, 0.19, 0.223, 0.04)
    for (let j = 0; j < 9; j++)
      trim(b, (j - 4) * 0.195, 0.35, 0.521, 0.087, 0.087, 0.036, j % 2 ? walnut : gold)
    return
  }
  if (t === 'oven') {
    b.box(0, 0.49, 0, 2.3, 0.98, 1.85, 0xd49463, null, 'stone')
    b.ball(0, 0.94, 0, 2.33, 2.46, 1.89, 0xc48255, null, 24)
    b.ball(0, 1.18, 0.878, 1.2, 1.19, 0.27, black, null, 18)
    arch(0, 1.183, 1, 0.6, 0.114, cream, false, false)
    for (let j = 0; j < 12; j++)
      b.ball(rand() * 0.89 - 0.45, 0.995, 0.974, 0.19, rand() * 0.327 + 0.091, 0.09, 0xff7122)
    b.box(0, 0.945, 1, 0.75, 0.054, 0.077, 0xffb339, null, 'glow')
    return
  }
  if (t === 'bookcase') {
    timber(0, 1.25, -0.25, 2.64, 2.5, 0.1)
    for (let j = 0; j < 4; j++) {
      timber(0, 0.31 + j * 0.555, 0, u, 0.069, 0.6, cedar)
      for (let i = -2; i <= 2; i++)
        for (let k = 0; k < 1 + Math.floor(rand() * 3); k++)
          book(b, i * 0.49, 0.41 + j * 0.555 + 0.123 * k, 0, 0.41, 0.37, 0.12, pick(rand, dyes))
    }
    rails(2.58, 2.55, 0.25)
    return
  }
  table()
  if (t === 'counter') {
    cloth(0, 0.47, 0.464, 2.66, 0.79, 0.061, fabric)
    for (let j = -5; j <= 5; j++)
      b.box(j * 0.226, 0.56, 0.504, 0.113, 0.113, 0.016, gold, [0, 0, Math.PI / 4])
    for (let k of [-1, 1]) brass(0, 0.47 + k * 0.31, 0.503, 2.61, 0.041, 0.024)
    for (let i = -3; i <= 3; i++) {
      const X = i * 0.385
      display(a, Math.abs(i) % 3, (b) => {
        const { jar } = fixtures(b, east, rand)
        switch (a.goods) {
          case 'silk':
            bolt(b, X, 1.16, -0.039, dyes[i + 3])
            if (i % 2) bolt(b, X + 0.12, 1.43, -0.06, pick(rand, dyes))
            break
          case 'perfume':
          case 'flask':
            bottle(b, X, 1, -0.07, pick(rand, [jade, indigo, copper]), 0.82 + rand() * 0.43)
            break
          case 'book':
            book(b, X, 1.08, 0, 0.365, 0.44, 0.16, pick(rand, dyes))
            break
          case 'jug':
            jar(X, 1.02, 0, 0.64, pick(rand, dyes))
            break
          default:
            b.local(X, 1 + articles[a.goods][2][1] / 2, 0, Math.PI / 2, () => {
              if (a.goods === 'bowl')
                b.lathe(
                  0,
                  -0.08,
                  0,
                  [
                    [0, 0.08],
                    [0.16, 0.188],
                    [0.16, 0.174],
                    [0.02, 0.08],
                    [0.02, 0],
                  ],
                  copper,
                  14,
                )
              else if (a.goods === 'candle') b.cyl(0, 0, 0, 0.047, 0.05, 0.36, cream)
              else
                b.ball(
                  0,
                  0,
                  0,
                  a.goods === 'fruit' ? 0.23 : 0.48,
                  0.194,
                  a.goods === 'fish' ? 0.16 : 0.338,
                  a.goods === 'fish' ? 0x718e8d : 0xe1993c,
                  null,
                  14,
                )
            })
        }
      })
    }
  } else if (t === 'press') {
    rails(1.82, 2.55, 0)
    b.cyl(0, 1.95, 0, 0.086, 0.086, 1.31, black)
    for (let i = 0; i < 12; i++) b.cyl(0, 1.48 + i * 0.08, 0, 0.11, 0.11, 0.039, cedar)
    timber(0, 2.23, 0, 1.52, 0.09, 0.1)
    b.cyl(0, 1.59, 0, 0.711, 0.711, 0.17, cedar)
  } else if (t === 'candlebank' || t === 'altar') {
    cloth(0, v - 0.19, 0, u + 0.036, 0.4, d + 0.033, cream)
    for (let j = -3; j <= 3; j++) {
      if (t === 'altar' && !j) continue
      let hh = 0.16 + rand() * 0.324
      b.cyl(0.307 * j, v + hh / 2, 0, 0.049, 0.05, hh, cream)
      b.cyl(0.307 * j, v + hh + 0.05, 0, 0.004, 0.044, 0.123, 0xffcb65, 9, null, 'glow')
    }
    if (t === 'altar') {
      brass(0, 1.89, 0, 0.117, 1.48, 0.1)
      brass(0, 2.122, 0, 0.888, 0.115, 0.096)
    }
  } else if (t === 'still' || t === 'herb') {
    b.lathe(
      0.89,
      v,
      -0.12,
      [
        [0, 0.156],
        [0.07, 0.232],
        [0.28, 0.254],
        [0.34, 0.128],
        [0.47, 0.13],
        [0.49, 0.206],
        [0.67, 0.057],
        [0.68, 0],
      ],
      copper,
      20,
    )
    b.rod([0.89, v + 0.616, -0.12], [0.147, v + 0.44, -0.02], 0.035, gold)
  } else if (t === 'tally') {
    b.cyl(0.84, v + 0.465, -0.14, 0.028, 0.037, 0.93, gold)
    b.rod([0.5, v + 0.86, -0.14], [1.18, v + 0.86, -0.14], 0.022, gold)
    for (let k of [0.52, 1.16]) {
      for (let z of [-0.163, 0.163]) b.rod([k, v + 0.85, -0.14], [k, v + 0.414, z - 0.14], 0.009, cream)
      b.lathe(
        k,
        v + 0.34,
        -0.14,
        [
          [0, 0],
          [0.09, 0.19],
          [0.09, 0.17],
          [0.023, 0],
        ],
        gold,
      )
    }
  } else if (t === 'study') {
    b.cyl(0.9, v + 0.07, 0, 0.096, 0.123, 0.14, black)
    b.rod([0.91, v + 0.09, 0], [1.09, v + 0.62, 0], 0.012, cream)
    b.ball(1.057, v + 0.529, 0, 0.082, 0.31, 0.04, cream, [0, 0, -0.32])
  }
}
// A single baked contact layer darkens joints and the edges of each footprint.
// The warm pools on the floor are filtered through the window lattice.
function atmosphere(root, p, rand, night) {
  const { w, h } = p
  const glaze = texture(1024, 1024, (c, W, H) => {
    c.scale(W / (w * 2), H / (h * 2))
    c.translate(w, h)
    c.shadowColor = '#250f09'
    c.fillStyle = '#240e09'
    const blocks = [
      ...p.boxes,
      { x: 0, z: -h, u: w * 2, d: 0.3 },
      { x: 0, z: h, u: w * 2, d: 0.3 },
      { x: w, z: 0, u: 0.3, d: h * 2 },
      { x: -w, z: 0, u: 0.3, d: h * 2 },
    ]
    for (const a of blocks)
      if (a.type !== 'mat') {
        c.globalAlpha = 0.23
        for (let blur of [12, 48]) {
          c.shadowBlur = blur
          c.fillRect(a.x - a.u / 2, a.z - a.d / 2, a.u, a.d)
        }
      }
    c.shadowBlur = 0
    if (!night) {
      c.fillStyle = '#ffe3a2'
      c.globalAlpha = 0.18
      for (const s of [-1, 1])
        for (let z of [-h * 0.48, h * 0.48]) {
          c.save()
          c.translate((w - 0.25) * s, z)
          c.transform(-s, 0.54, 0, 1, 0, 0)
          for (let i = 0; i < 5; i++)
            for (let j = 0; j < 4; j++) c.fillRect(i * 0.677, j * 0.452 - 1, 0.62, 0.418)
          c.restore()
        }
    }
    for (let i = 0; i < 4800; i++) {
      c.globalAlpha = rand() * 0.16
      c.fillStyle = rand() > 0.5 ? '#ffdc91' : '#3d1c10'
      c.fillRect((rand() - 0.5) * 2 * w, (rand() - 0.5) * 2 * h, 0.009 + 0.046 * rand(), 0.021)
    }
  })
  const mesh = new T.Mesh(
    new T.PlaneGeometry(2 * w, 2 * h),
    new T.MeshBasicMaterial({ map: glaze, transparent: true, depthWrite: false }),
  )
  mesh.rotation.x = -Math.PI / 2
  mesh.position.y = 0.076
  root.add(mesh)
  return () => {
    glaze.dispose()
    mesh.material.dispose()
  }
}
export function buildArt(root, mats, p, east, seed, data, night, section) {
  interiorMaterials(mats, east)
  const { w, h, axis, split, lane, roof, court, temple, level } = p
  const rand = random(seed + level * 4242),
    fabric = pick(rand, dyes.slice(0, 6)),
    edge = east ? jade : indigo
  const lime = pick(
    rand,
    east ? [0xf3e1c1, 0xf3dfc8, 0xfbe4c0, 0xf6d7bd] : [0xe9cfb5, 0xf2cda9, 0xd5cea9, 0xecd8bf],
  )
  const marble = east ? 0xf3d8b2 : 0xffe1b9
  const b = new Batch(),
    back = new Batch(),
    front = new Batch(),
    partitions = new Batch(),
    ceiling = new Batch()
  const { jar, lamp } = fixtures(b, east, rand)
  const shade = atmosphere(root, p, random(seed * 39 + 112), night)
  const moving = [],
    shelves = []
  function anim(batch, x, y, z, t) {
    const g = group(root, x, y, z)
    batch.finish(g, mats)
    moving.push({ g, x, t })
  }
  const paving = p.kind === 'garden' || (!level && (east || temple || p.canal || p.grand)) || roof
  if (paving)
    b.box(0, -0.171, 0, 2 * w + 0.26, 0.34, h * 2 + 0.26, east ? 0xf5e4ca : 0xcda98b, null, 'paving', [
      w * 0.39,
      h * 0.39,
    ])
  else
    for (let i = -22; i <= 22; i++)
      plank(b, 0, -0.15, (i * h) / 22, 2 * w + 0.26, 0.3, h / 22 - 0.007, tint(cedar, 0.7 + rand() * 0.42))
  for (let k of [-1, 1]) {
    const x = axis + k * (lane - 0.21)
    for (let d of [0, 0.18, 0.26])
      trim(b, x - k * d, 0.002, 0, d === 0 ? 0.18 : 0.052, 0.008, h * 2, d === 0.18 ? gold : edge)
    if (paving)
      for (let j = -12; j <= 12; j++)
        b.box(x - k * 0.48, 0.006, (j * h) / 13, 0.175, 0.008, 0.175, j % 2 ? marble : edge, [0, 0.785, 0])
  }
  if (!court && !roof) {
    if (temple || p.kind === 'palace' || p.kind === 'gallery' || p.kind === 'hospital')
      b.box(axis, 0.01, 0, lane * 1.74, 0.008, h * 1.91, 0xf7f5e4, null, 'mosaic', [2, 5])
    else if (level && p.kind !== 'lodging')
      b.box(axis, 0.014, 0, lane * 1.51, 0.019, h * 1.47, 0xffeee1, null, 'carpet3', [1, 2])
  } else {
    for (let i = 0; i < 24; i++) {
      const a = (i * tau) / 24
      b.local(axis + Math.sin(a) * 1.72, 0.004, split + Math.cos(a) * 1.72, a, () =>
        b.box(0, 0, 0, 0.274, 0.009, 0.274, i % 2 ? edge : copper, [0, 0.785, 0]),
      )
    }
  }
  for (const z of p.zones) {
    const a = z.station
    if (
      ['bed', 'study', 'bench', 'lectern', 'chest', 'bookcase'].includes(a.type) ||
      (a.type === 'counter' && east)
    ) {
      b.box(
        z.x,
        0.011,
        z.z + 0.91,
        Math.min(z.w * 0.66, 4.18),
        0.018,
        z.d * 0.396,
        tint(0xfff7dc, rand() * 0.21 + 0.78),
        [0, Math.PI / 2, 0],
        'carpet' + ((seed + a.zone) % 4),
      )
    }
  }
  function partition(B, x, z, u, d, exterior = false) {
    const full = roof ? 0.72 : 4.47
    B.box(x, full / 2, z, u, full, d, lime, null, 'lime', [Math.max(u, d) * 0.36, 1.34])
    for (const [y, v, extra, c] of [
      [0.18, 0.36, 0.08, east ? 0x796453 : walnut],
      [0.39, 0.072, 0.115, cedar],
      [0.58, 0.27, 0.061, east ? marble : cedar],
      [0.76, 0.078, 0.12, walnut],
      [3.44, 0.089, 0.085, gold],
      [3.56, 0.148, 0.11, fabric],
      [3.71, 0.066, 0.126, gold],
      [4.18, 0.13, 0.154, walnut],
      [4.39, 0.22, 0.21, cedar],
    ]) {
      if (y > full) continue
      B.box(x, y, z, u + extra, v, d + extra, c, null, east ? 'stone' : 'oak', [Math.max(u, d) * 0.34, 0.29])
    }
    if (!roof) {
      if (east && (court || temple || p.grand)) {
        for (let i = 0; i < 5; i++)
          B.box(
            x,
            1.002 + i * 0.22,
            z,
            u + 0.024,
            0.217,
            d + 0.024,
            i % 2 ? 0xdac5a5 : 0x51433e,
            null,
            'stone',
            [Math.max(u, d) * 0.24, 0.17],
          )
      }
      B.box(x, 3.553, z, u + 0.15, 0.21, d + 0.15, 0xffecd8, null, 'inlay', [Math.max(u, d) * 0.75, 1])
    }
    if (!exterior) {
      trim(b, x, 0.122, z, u + 0.04, 0.24, d + 0.04, east ? 0xa68765 : walnut)
      trim(b, x, 0.377, z, u + 0.094, 0.049, d + 0.094, east ? marble : cedar)
    }
  }
  // Make the threshold legible in the open-front view.
  for (const s of [-1, 1]) {
    const span = w - s * axis - 1.01
    const x = axis + s * (1.01 + span / 2)
    trim(b, x, 0.124, h, span, 0.251, 0.35, walnut)
    trim(b, x, 0.27, h, span, 0.065, 0.39, east ? marble : cedar)
    trim(b, axis + s * 1.04, 0.242, h, 0.25, 0.48, 0.39, cedar)
  }
  trim(b, axis, 0.041, h - 0.13, 1.95, 0.088, 0.45, east ? marble : cedar)
  for (const wall of p.walls) partition(partitions, wall.x, wall.z, wall.u, wall.d)
  for (const { x, z, r, a } of p.arches) {
    const B = partitions
    B.local(x, 0, z, a, () => {
      const f = fixtures(B, east, rand),
        spring = r > 1.85 ? 1.95 : 2.17
      for (let k of [-1, 1]) {
        turned(B, r * k, 0, spring, 0.145, marble)
        for (let y of [0.142, spring - 0.155, spring - 0.05])
          B.box(r * k, y, 0, 0.39, 0.096, 0.415, y === 0.142 ? cedar : marble)
      }
      f.arch(0, spring, 0, r, 0.216, marble, r <= 1.9, east)
      if (r < 1.9) plank(B, 0, 4.27, 0, r * 2 + 0.36, 0.25, 0.45)
      if (east || temple) {
        for (let k of [-1, 1]) {
          B.box(k * r, spring - 0.34, 0, 0.28, 0.184, 0.295, 0xffebbf, null, 'inlay')
          B.cyl(k * r, 0.26, 0, 0.175, 0.204, 0.462, 0x84725b, 12)
        }
      }
    })
  }
  const windowBay = (B, x, span, shutter = false) => {
    const F = fixtures(B, east, rand)
    const r = span * 0.49
    B.box(x, 1.994, 0.26, span, 2.34, 0.092, black)
    B.box(x, 2.06, 0.317, span - 0.18, 2.1, 0.041, 0xfffafa, null, night ? 'duskView' : 'streetView')
    if (!shutter) for (let j = -2; j <= 2; j++) plank(B, x + (span * j) / 5, 2.047, 0.359, 0.033, 2.12, 0.057)
    for (let k of [-1, 1]) {
      turned(B, x + r * k, 0.36, 2.67, 0.066, marble)
      if (!shutter)
        for (let i = -1; i <= 1; i++) {
          const X = x + i * span * 0.26
          B.rod([X - k * 0.22, 1, 0.378], [X + k * 0.22, 2.99, 0.378], 0.013, cedar)
        }
    }
    F.arch(x, 2.66, 0.34, r, 0.143, marble, false, east)
    plank(B, x, 0.887, 0.356, span + 0.41, 0.14, 0.43)
    plank(B, x, 2.68, 0.385, span + 0.047, 0.087, 0.113)
    if (shutter) {
      for (let i = 0; i < 8; i++) {
        const broken = data.broken
        const len = broken ? 0.13 + 0.43 * Math.abs(Math.sin(seed + i * 4.2)) : 2.12
        plank(B, x + ((i - 3.5) * span) / 8, 1 + len * 0.5, 0.49, span / 8 - 0.009, len, 0.09, cedar)
      }
      if (!data.broken) for (let y of [1.28, 2.7]) plank(B, x, y, 0.56, span, 0.09, 0.11)
    }
  }
  for (let s of [-1, 1]) {
    const B = s < 0 ? back : front
    partition(B, 0, h * s, 2 * w + 0.27, 0.34, true)
    partition(back, s * w, 0, 0.34, h * 2, true)
    if (roof) continue
    B.local(0, 0, h * s, s < 0 ? 0 : Math.PI, () => {
      if (!level && (s > 0 || p.canal)) {
        const R = s > 0 ? 1 : 1.42,
          center = -s * axis
        B.box(center, 1.43, 0.258, R * 2, 2.87, 0.12, black)
        for (let i = -4; i <= 4; i++)
          plank(B, center + i * R * 0.215, 1.38, 0.329, R * 0.21, 2.66, 0.096, walnut)
        for (let k of [-1, 1]) {
          turned(B, center + R * k, 0.366, 2.66, 0.117, marble)
          B.ball(center + k * 0.217, 1.17, 0.46, 0.107, 0.114, 0.088, gold)
          trim(B, center, 1.39 + k * 0.83, 0.415, R * 1.88, 0.126, 0.039, black)
        }
        fixtures(B, east, rand).arch(center, 2.642, 0.332, R, 0.16, marble, true, east)
      } else if (temple && s < 0) {
        for (let k of [-1, 1]) windowBay(B, axis + k * 2.41, 1.14)
        B.box(axis, 2.37, 0.25, 3.13, 3.65, 0.126, 0xfff6da, null, 'mosaic', [2, 2])
        fixtures(B, east, rand).arch(axis, 2.48, 0.415, 1.504, 0.243, marble, false, true)
      } else windowBay(B, -axis * s, 1.95)
      for (let k of [-1, 1])
        windowBay(B, -s * p.zones[k < 0 ? 0 : 1].x, 1.63, s > 0 && k < 0 && !level && !temple)
    })
    back.local(s * w, 0, 0, (-s * Math.PI) / 2, () => {
      for (let k of [-1, 1]) {
        const center = k * h * 0.48
        windowBay(back, center, 1.74)
        // Inlaid panelling, a painted beam end and shelves of local ware.
        for (let j of [-1, 1]) {
          const x = center + j * 2.12
          if (temple || j === k || p.kind === 'warehouse') {
            back.box(
              x,
              2.016,
              0.316,
              1.301,
              2.42,
              0.086,
              0xfff8ef,
              null,
              temple ? 'mosaic' : 'carpet' + ((seed + 2 + j) % 4),
              [1, temple ? 2 : 1],
            )
            for (let y of [0.763, 3.26]) plank(back, x, y, 0.363, 1.527, 0.095, 0.095)
            continue
          }
          plank(back, x, 2.024, 0.267, 1.512, 2.36, 0.127)
          back.box(x, 2.02, 0.34, 1.369, 2.17, 0.041, 0x402323)
          for (let i = 0; i < 3; i++) {
            const y = 1.021 + 0.688 * i
            plank(back, x, y, 0.442, 1.589, 0.072, 0.526, cedar)
            for (let q = -1; q <= 1; q++) {
              const X = x + q * 0.457
              if (!temple && rand() < 0.55)
                fixtures(back, east, rand).jar(
                  X,
                  y + 0.066,
                  0.527,
                  0.55 + rand() * 0.21,
                  pick(rand, [jade, indigo, red, copper, cream]),
                )
              else {
                book(back, X, y + 0.109, 0.51, 0.402, 0.295, 0.13, pick(rand, dyes))
                book(back, X, y + 0.239, 0.51, 0.39, 0.315, 0.126, pick(rand, dyes))
              }
            }
          }
        }
      }
    })
  }
  for (let s of [-1, 1]) {
    const x = axis + s * (lane - 0.29)
    if (!roof) {
      for (let z of [-h + 0.72, h - 0.92]) {
        b.cyl(x, 3.53, z, 0.019, 0.019, 1.64, black)
        lamp(x, 2.62, z)
      }
      // A coffered timber roof with an opening over the court.
      let length = court ? w - s * axis - lane : w - s * axis
      let mid = s * (w - length * 0.5)
      plank(ceiling, mid, 4.63, 0, length, 0.19, 2 * h + 0.16)
      for (let j = -6; j <= 6; j++) {
        plank(ceiling, mid, 4.351, j * (h / 6), length, 0.38, 0.237, cedar)
        trim(ceiling, mid, 4.154, j * (h / 6), length, 0.04, 0.067, gold)
      }
      for (let k = -2; k <= 2; k++) plank(ceiling, mid + k * length * 0.18, 4.55, 0, 0.1, 0.21, 2 * h)
    }
    if (court || roof || p.kind === 'palace') {
      for (let side of [-1, 1]) {
        const px = x - s * 0.42,
          z = side * (h - 0.91)
        jar(px, 0, z, 1.04, jade)
        for (let j = 0; j < 18; j++) {
          const tx = px + rand() * 0.96 - 0.48,
            tz = z + rand() * 0.97 - 0.49,
            y = 1.2 + rand() * 0.97
          b.rod([px, 0.65, z], [tx, y, tz], 0.015, 0x5f6526)
          b.ball(tx, y, tz, 0.18, 0.47, 0.161, pick(rand, [0x526c38, 0x3b7348, 0x758839]), [
            rand(),
            rand(),
            rand(),
          ])
          if (j % 4 === 0) b.ball(tx, y - 0.19, tz, 0.096, 0.116, 0.11, 0xd9842a)
        }
      }
    }
  }
  function display(a, n, build) {
    const key = p.level + '-' + a.id
    let lot = shelves.find((s) => s.key === key && s.n === n)
    if (!lot) {
      lot = { key, n, batch: new Batch(), group: group(root, a.x, 0, a.z) }
      shelves.push(lot)
    }
    build(lot.batch)
  }
  for (const a of p.stations)
    b.local(a.x, 0, a.z, 0, () => furnish(b, a, p, rand, east, fabric, anim, display))
  for (const lot of shelves) lot.batch.finish(lot.group, mats)
  const enclosure = group(root)
  for (const B of [b, back, front, partitions, ceiling]) {
    const g = group(B === front || B === ceiling ? enclosure : root)
    B.finish(g, mats, B !== ceiling)
    if (B === partitions) section.apply(g)
  }
  return {
    update(first, time, work, day) {
      for (const lot of shelves) {
        const left = data.stock[lot.key]
        lot.group.visible = left?.day !== day || left.n > lot.n
      }
      enclosure.visible = first
      for (const a of moving) {
        if (a.t === 'pool') a.g.scale.x = 1 + 0.024 * Math.sin(time * 7)
        else if (a.t === 'loom') a.g.position.x = a.x + (work === 'loom' ? 0.768 * Math.sin(time * 7) : -0.59)
        else if (work === a.t) a.g.rotation.y = time * 4.7
      }
    },
    dispose: shade,
  }
}

// The object follows the palm during the gesture. At eye level put the
// same mesh in camera space so it stays in frame on a narrow screen.
export function inspectProp(hero, camera, mats) {
  const hand = group(hero.hand),
    eye = group(camera)
  const b = new Batch()
  const wrist = hero.skin
  sweep(
    b,
    [
      [0.37, -0.46, 0.26, 0.116],
      [0.284, -0.348, 0.193, 0.108],
      [0.23, -0.28, 0.144, 0.113],
      [0.21, -0.254, 0.131, 0.096],
      [0.18, -0.218, 0.114, 0.099],
      [0.12, -0.144, 0.059, 0.079],
    ],
    hero.color,
    20,
  )
  sweep(
    b,
    [
      [0.191, -0.229, 0.116, 0.102],
      [0.18, -0.213, 0.104, 0.104],
      [0.119, -0.129, 0.059, 0.081],
      [0.113, -0.123, 0.053, 0.074],
      [0.113, -0.123, 0.053, 0.059],
    ],
    0x452923,
    20,
  )
  for (let k of [0, 0.01, 0.05]) {
    b.rod(
      [0.175 - k * 0.72, -0.21 + k, 0.104 - k * 0.7],
      [0.17 - k * 0.72, -0.204 + k, 0.1 - k * 0.7],
      0.105 - k * 0.38,
      gold,
      20,
      0.104 - k * 0.38,
    )
  }
  sweep(
    b,
    [
      [0.14, -0.164, 0.064, 0.056, 0.59],
      [0.107, -0.131, 0.047, 0.062, 0.86],
      [0.098, -0.093, 0.028, 0.067],
      [0.094, -0.061, 0.021, 0.067],
      [0.089, -0.031, 0.019, 0.054],
      [0.092, -0.012, 0.019, 0.028],
      [0.09, 0.002, 0.017, 0.003],
    ],
    wrist,
    18,
  )
  for (let i = 0; i < 4; i++) {
    const y = -0.113 + i * 0.032,
      f = [0.0135, 0.016, 0.017, 0.015][i],
      length = [0.049, 0.024, 0.013, 0.022][i]
    sweep(
      b,
      [
        [0.125, y - 0.01, 0.032, f * 0.77, 0.79],
        [0.105, y - 0.004, 0.057, f * 1.21],
        [0.088, y, 0.068, f * 1.08],
        [0.075, y, 0.079, f * 0.98, 0.92],
        [0.061, y + 0.002, 0.085, f * 1.02],
        [length + 0.014, y + 0.003, 0.092, f * 0.91],
        [length, y + 0.005, 0.093, f * 0.86],
        [length - 0.009, y + 0.006, 0.092, f * 0.64],
        [length - 0.014, y + 0.007, 0.09, 0.001],
      ],
      wrist,
      12,
    )
    b.ball(length + 0.004, y + 0.005, 0.093 + f * 0.81, 0.021, 0.017, 0.004, 0xdca383, [0, 0.11, 0.032], 12)
  }
  sweep(
    b,
    [
      [0.1, -0.098, 0.007, 0.026, 0.85],
      [0.086, -0.042, -0.021, 0.026],
      [0.071, -0.018, -0.042, 0.024],
      [0.057, 0.009, -0.05, 0.019],
      [0.053, 0.021, -0.051, 0.012],
      [0.049, 0.028, -0.051, 0.002],
    ],
    wrist,
    14,
  )
  b.finish(eye, mats, false)
  hand.visible = eye.visible = false
  let shown = null,
    kind,
    age = 0,
    source
  const inverse = new T.Quaternion()
  function clear() {
    if (shown) {
      shown.removeFromParent()
      shown.traverse((o) => o.geometry?.dispose())
    }
    hand.visible = eye.visible = false
    if (source) source.visible = true
    source = null
    shown = null
    hero.inspect = 0
  }
  return {
    clear,
    start(k, model) {
      clear()
      if (model) {
        source = model
        source.visible = false
      }
      kind = k
      shown = group(hand)
      objectArt(k).finish(shown, mats, false)
      age = 0
    },
    update(first, dt) {
      if (!shown) return
      age += dt
      if (age > 2.52) {
        clear()
        return
      }
      const lift = Math.min(1, age * 2.65, (2.52 - age) * 2.45)
      const eased = lift * lift * (3 - 2 * lift)
      hero.inspect = eased
      const eat = ['fish', 'fruit', 'bread'].includes(kind)
      const gesture = eased * (0.5 - 0.5 * Math.cos(age * 5))
      hand.visible = !first
      eye.visible = first
      if (first) {
        if (shown.parent !== eye) eye.add(shown)
        const small = camera.aspect < 0.9
        eye.scale.setScalar(small ? 0.68 : 0.92)
        eye.position.set(
          (small ? 0.087 : 0.22) - 0.041 * gesture,
          -0.108 - (1 - eased) * 0.65 + 0.063 * gesture,
          -0.654 + 0.08 * gesture,
        )
        eye.rotation.set(0.064 * gesture, 0.212 * Math.sin(age * 2), 0.051)
        shown.position.set(0, 0, 0)
        shown.rotation.set(0.27, 0.16, -0.072)
      } else {
        if (shown.parent !== hand) hand.add(shown)
        hand.position.set(0, -0.331, 0.043)
        hero.hand.getWorldQuaternion(inverse)
        hand.quaternion.copy(inverse.invert())
        shown.rotation.set(0.104, age * 0.32, 0.077)
        shown.position.set(0, 0.035, 0)
      }
      shown.scale.setScalar(
        (kind === 'book' || kind === 'bread' ? 0.62 : 0.76) * (eat && age > 1.29 ? 0.78 : 1),
      )
    },
    active: () => !!shown,
  }
}
