import { twin, casement, oriel } from './bays.js'
import { rings, sheet } from './sculpt.js'
import { arcadeArch, windowBay, portal, foundation } from './stonework.js'
import { inn, canals } from './landmarks.js'
import { decorate } from './decor.js'
import { Batch, tint, tau, tau4, group, vec } from './geometry.js'
import { random, pick } from './simulation.js'
const wood = 0x613422,
  oak = 0x956339,
  ebony = 0x2d2020,
  ivory = 0xfde5ba,
  iron = 0x392b28,
  brass = 0xe5a245,
  rust = 0xb23321
const fabrics = [0x236b72, 0xb43125, 0xe6ae55, 0x8a2736, 0xf7d496, 0x42657e]
export function streets(parent, mats, east) {
  const b = new Batch(),
    rand = random(east ? 451 : 18),
    choose = (a) => pick(rand, a)
  const lights = [],
    boats = [],
    shade = []
  const { lamp, house, stall, jar, arch, crate } = fixtures(b, east, rand, lights, shade)
  // The quarter continues past the alleys that open onto the square.
  for (let i = -5; i <= 5; i++) house(i * 7, -18 - rand() * 2, 7, 2 + Math.floor(rand() * 3), 0, false)
  for (let i = -4; i <= 4; i++)
    house(i * 7.83, -7.44 - (i === 0 ? 4 : rand() * 0.7), i === 0 ? 7.8 : 7.64, i % 3 === 0 ? 3 : 2)
  for (let s of [-1, 1]) {
    for (let j = 0; j < 4; j++) house(s * 19.55, -3.41 + j * 7.5, 7.51, j === 0 ? 3 : 2, -s * tau4, j < 2)
    if (!east) for (let j = -5; j <= 5; j++) house(j * 7, 20, 7, 2 + Math.floor(rand() * 3), Math.PI, false)
  }
  for (let x of [-11, 11]) {
    const z = -14,
      h = x > 0 ? 17 : 14
    b.box(x, h * 0.5, z, 2.9, h, 2.9, 0xeec79d, null, east ? 'stone' : 'lime', [0.62, 3])
    for (let j = 0; j < 4; j++) b.box(x, j * 4 + 2, z + 1.46, 0.35, 1, 0.11, ebony)
    b.box(x, h, z, 3.62, 0.49, 3.62, ivory)
    for (let u of [-1.21, 0, 1.21])
      for (let v of [-1.21, 1.21]) b.cyl(x + u, h + 1.2, z + v, 0.155, 0.167, 2.5, ivory)
    b.box(x, h + 2.5, z, 3.31, 0.26, 3.31, ivory)
    if (east) b.ball(x, h + 2.48, z, 3.16, 3.26, 3.16, 0x7e9e92, null, 16)
    else b.cyl(x, h + 4.6, z, 0.03, 2.2, 4, 0x578377, 4, [0, 0.785, 0])
    b.cyl(x, h + (east ? 4 : 6.7), z, 0.032, 0.08, 1.37, brass)
  }
  if (east) {
    b.box(0, -0.596, 0, 78, 1.19, 58, 0xf1dbc7, null, 'paving', [13, 9])
    inn(b, rand, lamp, arch)
  } else {
    b.box(-25.61, -0.596, -17.78, 26.78, 1.19, 49, 0xb8c0c3, null, 'paving', [4.12, 8])
    b.box(15.33, -0.596, -17.78, 47.34, 1.19, 49, 0xb8c0c3, null, 'paving', [7.28, 8])
    canals(b, rand, lamp, arch)
    b.box(0, -0.38, 23, 76, 0.76, 16, 0xc7ada0, null, 'paving', [11, 3])
    for (let i = -24; i < 24; i++) {
      if (i >= -12 && i <= -9) continue
      b.box(i, -0.35, 6.71, 0.99, 0.796, 0.422, 0xc6aa8a)
      if (i % 3 === 0) {
        b.cyl(i, -0.286, 7.34, 0.162, 0.175, 2.37, wood)
        for (let h of [0.24, 0.63]) b.cyl(i, h, 7.34, 0.179, 0.18, 0.124, oak)
      }
    }
    for (let s of [-1, 1]) {
      const boat = group(parent, s * 5, -0.531, 9 + rand() * 2)
      const hull = new Batch()
      for (let i = -10; i <= 10; i++) {
        const a = i * 0.31,
          curve = (i / 10) ** 2
        hull.box(a, 0.15 + curve * 0.25, 0, 0.34, 0.38, 1.47 - curve * 1.354, wood)
        for (let dir of [-1, 1])
          hull.box(a, 0.35 + curve * 0.31, dir * (0.69 - curve * 0.681), 0.392, 0.218, 0.086, oak, [
            0,
            dir * i * 0.042,
            0,
          ])
        if (i % 4 === 0) hull.box(a, 0.39, 0, 0.31, 0.081, 1.36 - curve, oak)
      }
      hull.rod([-1.6, 0.54, -0.46], [1.3, 0.41, 0.56], 0.047, wood)
      hull.finish(boat, mats)
      boats.push(boat)
    }
  }
  stall(-6.035, -5.775, 0.034, rust, 0)
  stall(6.46, -5.775, -0.047, 0x23717b, 1)
  stall(-17.551, 3.58, tau4, 0xad4540, 2)
  stall(17.551, -3.64, -tau4, 0xeab15c, 0)
  if (east) {
    for (let x of [-14, -6, 5, 14]) stall(x, 13.31, Math.PI, choose(fabrics), x > 0 ? 1 : 2)
    stall(17.58, 4.234, -tau4, 0x186576, 1)
  }
  for (let x of east ? [-16, -11, -3, 2.74, 10.35, 14.1] : [-16, 2.74, 10.35, 14.1]) {
    crate(x, -5.997, 0.793)
    for (let j = 0; j < 3; j++)
      jar(
        x + 0.374 + j * 0.322,
        0,
        -5.223 - rand() * 0.672,
        0.716 + rand() * 0.72,
        choose([0x95432b, 0xc27547, 0x40848a]),
      )
  }
  for (let x of [-17, 17]) {
    crate(x, 0, 1.19)
    crate(x, 1.05, 0.78)
    b.cyl(x * 0.97, 1.739, 0.55, 0.069, 0.092, 3.48, wood)
    b.box(x * 0.97, 3.239, 0.55, 1.71, 0.103, 0.138, wood)
    lamp(x * 0.93, 2.689, 0.55)
  }
  // Stone drinking fountain or carved wellhead at the heart of the square.
  b.local(0, 0, -0.842, 0, () => {
    for (let j = 0; j < 2; j++)
      b.cyl(0, 0.093 + j * 0.17, 0, 1.46 - j * 0.21, 1.51 - j * 0.21, 0.18, j ? 0xe0c193 : 0xbb966d, 12)
    b.cyl(0, 0.517, 0, 1.019, 1.033, 0.41, 0xe9ca9a, 12)
    b.cyl(0, 0.74, 0, 1.093, 1.129, 0.159, ivory, 12)
    b.cyl(0, 0.825, 0, 0.923, 0.944, 0.076, east ? 0x349da6 : ebony, 12)
    for (let j = 0; j < 12; j++) {
      const a = (j * tau) / 12
      b.box(
        Math.sin(a) * 1.006,
        0.536,
        Math.cos(a) * 1.006,
        0.163,
        0.163,
        0.082,
        east ? 0x397b80 : 0xad6740,
        [0, a, 0.785],
      )
    }
    if (east) {
      b.lathe(
        0,
        0.837,
        0,
        [
          [0, 0.27],
          [0.18, 0.22],
          [0.41, 0.136],
          [0.595, 0.623],
          [0.691, 0.67],
          [0.69, 0],
        ],
        ivory,
      )
      b.cyl(0, 1.538, 0, 0.524, 0.5, 0.031, 0x298193)
      b.ball(0, 1.63, 0, 0.233, 0.319, 0.233, brass)
    } else {
      for (let d of [-1, 1]) b.cyl(d * 0.865, 1.628, 0, 0.046, 0.061, 1.957, iron)
      arch(0, 2.579, 0, 0.866, 0.098, iron)
      b.box(0, 2.549, 0, 1.88, 0.101, 0.11, iron)
      b.cyl(0, 2.28, 0, 0.026, 0.026, 1.371, oak)
      b.cyl(0, 1.442, 0, 0.217, 0.161, 0.356, wood, 10)
      b.cyl(0, 1.553, 0, 0.23, 0.23, 0.051, iron)
    }
  })
  shade.push([0, -0.842, 2.07, 2.07])
  function tree(x, z, height) {
    const green = east ? 0x657e39 : 0x48653b
    b.cyl(x, height * 0.426, z, 0.108, 0.222, height * 0.88, wood, 8)
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4,
        y = height + rand() * 1.53 - 1.02,
        r = 1 + rand() * 1.39
      const p = [x + r * Math.cos(a), y, z + r * Math.sin(a)]
      b.rod([x, height * 0.53, z], p, 0.097, wood, 6, 0.045)
      for (let j = 0; j < 7; j++) {
        const q = [p[0] + rand() * 1.44 - 0.72, p[1] + rand() * 1.3 - 0.735, p[2] + rand() * 1.44 - 0.72]
        b.oval(...q, 1.7 + rand(), 1.25, 1.8, tint(green, 0.49 + rand() * 0.85), [rand(), a, rand()])
        for (let k = 0; k < 5; k++)
          b.oval(
            q[0] + rand() * 1.75 - 0.88,
            q[1] + rand() - 0.44,
            q[2] + rand() * 1.9 - 0.94,
            0.51,
            0.18,
            0.303,
            tint(green, 0.51 + rand() * 1.5),
            [rand(), a, rand()],
          )
      }
    }
    shade.push([x, z, 3, 3])
  }
  if (east) tree(-10.221, -5.286, 4.281)
  tree(11.343, -5.527, 4.49)
  if (east) {
    tree(-12, 17.5, 4.24)
    tree(10, 17.26, 5.7)
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 18.03
      if (i % 2 === 0) continue
      for (let j = 0; j < 10; j++) {
        const t = (j + 0.5) * 0.1
        b.box(
          x,
          6.46 - Math.sin(t * Math.PI) * 1.383,
          -6.08 + j * 1.58,
          2.06,
          0.039,
          1.712,
          i === 1 ? 0xc56036 : 0xeacf91,
          [0.27 * Math.cos(t * Math.PI), 0, 0],
        )
      }
    }
  }
  for (let side of [-1, 1]) {
    for (let j = 0; j <= 18; j++) {
      const x = (j - 9) * 0.97 + side * 10,
        y = 6.8 - Math.sin((Math.PI * j) / 18) * 1.24
      b.rod([x, y, -4], [x + 0.97, 6.8 - Math.sin((Math.PI * (j + 1)) / 18) * 1.24, -4], 0.023, wood)
      if (j % 3 !== 0 && rand() < 0.644)
        b.box(x + 0.26, y - 0.525, -4, 0.723, 1.099, 0.038, choose(fabrics), [rand() * 0.28, 0, 0.04])
    }
  }
  for (let i = 0; i < 195; i++) {
    let x = rand() * 33 - 16.5,
      z = rand() * 10 - 4
    b.oval(x, 0.013, z, 0.031 + rand() * 0.16, 0.02, 0.068, choose([0xb29076, 0xefbc6b, 0x8b5d38]), [
      0,
      rand() * 5,
      0,
    ])
  }
  decorate(b, east, rand)
  b.finish(parent, mats)
  return { lights, boats, shade }
}

export function fixtures(b, east, rand, lights = [], shade = []) {
  const choose = (a) => pick(rand, a)
  const lamp = (x, y, z) => {
    b.cyl(x, y, z, 0.122, 0.108, 0.326, 0xffdb83, 8, null, 'glow')
    // Brass reveals between the pierced iron hood and the panes.
    const rim = (profile, c) =>
      rings(
        b,
        8,
        profile.map(([u, r, k]) => [u + y, r, r, x, z, k]),
        c,
      )
    rim(
      [
        [-0.314, 0, 0.7],
        [-0.29, 0.042, 1],
        [-0.252, 0.051, 0.71],
        [-0.191, 0.132, 1],
        [-0.166, 0.139, 1],
        [-0.156, 0.097, 0.55],
      ],
      iron,
    )
    rim(
      [
        [0.146, 0.104, 0.34],
        [0.156, 0.153, 0.83],
        [0.177, 0.149, 1],
        [0.246, 0.066, 0.76],
        [0.269, 0.053, 1],
        [0.269, 0, 0.73],
      ],
      iron,
    )
    for (const u of [-0.16, 0.149])
      rim(
        [
          [u - 0.009, 0.128, 0.67],
          [u, 0.138, 1.14],
          [u + 0.012, 0.126, 0.88],
        ],
        0xb57b37,
      )
    for (let j = 0; j < 8; j++) {
      const a = (j * tau) / 8
      sheet(
        b,
        1,
        1,
        (u, v) => [
          x + (0.118 + 0.012 * v) * Math.sin(a + (u - 0.5) * 0.164),
          y - 0.159 + 0.315 * v,
          z + (0.118 + 0.012 * v) * Math.cos(a + (u - 0.5) * 0.164),
        ],
        iron,
      )
    }
    b.cyl(x, y + 0.394, z, 0.012, 0.018, 0.324, iron, 6)
    lights.push(vec(x, y, z).applyMatrix4(b.frame).toArray())
  }
  const arch = (...args) => arcadeArch(b, ...args)
  function house(x, z, width, floors, angle = 0, detail = true, facade, style = 0) {
    b.local(x, 0, z, angle, () => {
      const h = 3.25 * floors + 0.15,
        w = width,
        wall =
          facade ??
          (east
            ? choose([0xe9be95, 0xf4dfa9, 0xffdfb1, 0xfad5ae])
            : choose([0xfff5db, 0xefb39d, 0xffce88, 0xd4aa91, 0xe2cec0]))
      b.box(0, h / 2, -3.3, w, h, 6.6, wall, null, east ? 'stone' : 'lime', [w / 5, h / 4])
      foundation(b, w, floors, east, style, detail)
      if (east) {
        for (let dir of [-1, 1]) {
          b.box(dir * (w - 0.18) * 0.5, h + 0.23, -3.3, 0.19, 0.56, 6.6, wall, null, 'stone')
          b.box(0, h + 0.21, -3.3 + dir * 3.2, w, 0.51, 0.2, wall, null, 'stone')
        }
        if (detail)
          for (let i = -w / 2 + 0.336; i < w / 2; i += 0.47)
            b.box(i, h - 0.32, 0.125, 0.123, 0.146, 0.37, wood)
        if (!facade && rand() < 0.54) {
          b.ball(0, h, -3.4, 4.1, 3.84, 4.1, choose([0x94a49b, 0xffda9a, 0xc3a582]), null, 16)
          b.cyl(0, h + 2, -3.4, 0.046, 0.088, 0.68, brass)
        }
      } else {
        for (let dir of [-1, 1]) {
          b.box(
            0,
            h + 0.68,
            -3.3 + dir * 1.76,
            w + 0.59,
            0.24,
            3.99,
            [0xf3d5b5, 0xdbad89, 0xfceaca, 0xd39671][style],
            [dir * 0.424, 0, 0],
            'tile',
            [w / 4, 1],
          )
          b.box(0, h + 0.68, -3.3 + dir * 1.75, w + 0.65, 0.17, 4, wood, [dir * 0.424, 0, 0])
        }
        b.cyl(0, h + 1.5, -3.3, 0.17, 0.17, w + 0.6, 0xab5135, 10, [0, 0, tau4])
        const stack = style === 1 ? 0.75 : style === 3 ? 2.17 : 1.86
        b.box(stack, h + 1.34, -2, 0.519, 2.29, 0.548, 0xb97150)
        for (const y of [2.23, 2.4]) b.box(stack, h + y, -2, 0.684, 0.099, 0.703, 0x9f4c35)
        b.box(stack, h + 2.498, -2, 0.389, 0.029, 0.37, 0x3a2620)
        if (detail) {
          for (let t = -w / 2; t <= w / 2; t += 0.435)
            b.box(t, h - 0.18, 0.106, 0.102, 0.126, 0.56, wood, [0.412, 0, 0])
        }
      }
      const cols = Math.floor(w / 2)
      for (let i = 0; i < cols; i++) {
        const u = ((i - (cols - 1) * 0.5) * w) / cols
        if (i === Math.floor(cols / 2)) portal(b, u, 0, 0, 1.425, 1.78, east, style, detail)
        else if (facade && (i === 2 || (style === 1 && i === 0) || (east && style === 3))) {
          casement(b, u, 1.067, 0, 1.04, 0.95, east, style, i === 0 && detail, i % 2)
        } else windowBay(b, u, 0.71, 0, 0.94, 1.061, east, style, detail, (i + style) % 2)
        for (let f = 1; f < floors; f++) {
          const y = 0.56 + f * 3.25
          const mode = (i + style + f * 2) % 4,
            dy = 0.073 * Math.sin(i * 5 + style + f)
          if (east && f === 1 && (style === 0 || (style === 1 && i === 1) || (style === 2 && i !== 1))) {
            oriel(b, u, y, detail, style)
          } else if (
            !east &&
            f === 1 &&
            ((style === 2 && i === 1) || (style === 3 && i !== 1) || (style === 1 && i === 1))
          ) {
            twin(b, u, y, 0, detail, style, mode % 2)
          } else if (facade && (mode === 1 || (f > 1 && style === 0) || (style === 3 && east))) {
            casement(
              b,
              u,
              y + 0.1 + dy,
              0,
              mode === 1 ? 1.01 : 0.782,
              mode === 1 ? 1.381 : 1.174,
              east,
              style,
              detail,
              mode % 2,
            )
          } else
            windowBay(
              b,
              u,
              y + dy,
              0,
              0.918 + 0.06 * Math.cos(f + style),
              1.281 - 0.06 * f,
              east,
              style,
              detail,
              mode % 2,
            )
        }
      }
      if (detail) {
        b.box(-1.474, 2.72, 0.417, 0.115, 0.111, 0.86, wood)
        lamp(-1.474, 2.18, 0.799)
        b.rod([-1.474, 2.42, 0], [-1.474, 2.698, 0.625], 0.028, iron, 8)
      }
    })
  }
  function jar(x, y, z, s, c) {
    const small = s < 0.96,
      n = small ? 12 : 18
    const body = [
      [-0.026, 0.138, 0.21],
      [0.007, 0.174, 0.43],
      [0.046, 0.171, 0.63],
      [0.132, 0.217, 0.76],
      [0.321, 0.265, 0.95],
      [0.406, 0.264, 1.04],
      [0.491, 0.24, 1.07],
      [0.561, 0.181, 1.17],
      [0.619, 0.118, 0.91],
      [0.674, 0.116, 0.72],
      [0.714, 0.13, 0.76],
      [0.721, 0.152, 0.91],
      [0.737, 0.159, 1.21],
      [0.755, 0.146, 1.25],
      [0.754, 0.113, 0.88],
      [0.724, 0.104, 0.25],
      [0.668, 0.1, 0.046],
      [0.667, 0, 0.02],
    ]
    const glaze = (points, color) =>
      rings(
        b,
        n,
        points.map(([h, r, k]) => [y + s * h, s * r, s * r, x, z, k]),
        color,
      )
    glaze(small ? body.filter((_, j) => ![1, 3, 5, 7, 9, 11, 15].includes(j)) : body, c)
    glaze(
      [
        [0.466, 0.251, 0.77],
        [0.481, 0.246, 1],
        [0.495, 0.241, 0.84],
      ],
      ivory,
    )
    if (!small)
      glaze(
        [
          [0.436, 0.263, 0.8],
          [0.445, 0.26, 0.89],
        ],
        ivory,
      )
  }
  function crate(x, z, h) {
    b.box(x, h / 2, z, 0.873, h, 0.856, 0xb58560, null, 'wood')
    for (let s of [-1, 1]) b.box(x, h * 0.507, z + s * 0.43, 0.871, 0.083, 0.052, oak, [0, 0, 0.51])
    for (let y of [0.09, h - 0.09]) b.box(x, y, z, 0.9, 0.087, 0.891, oak)
  }
  function stall(x, z, rot, color, kind) {
    b.local(x, 0, z, rot, () => {
      for (let side of [-1, 1]) {
        for (let a of [-1, 1]) b.cyl(1.91 * side, 1.315, a * 0.838, 0.053, 0.073, 2.65 - 0.369 * a, wood, 7)
        b.box(0, 2.534 - side * 0.206, side * 0.847, 4.12, 0.092, 0.098, wood)
      }
      for (let i = -5; i <= 5; i++) {
        const c = i % 3 === 0 && !east ? ivory : tint(color, 1 - rand() * 0.137)
        // Each bolt bows between the rails and curls at the selvedge.
        const width = 0.413,
          weave = { material: 'weave' }
        const cloth = (u, v) => {
          const x = (i + u - 0.5) * width,
            pleat = Math.cos(u * tau)
          const y =
            2.842 - v * 0.529 - Math.sin(v * Math.PI) * 0.138 + 0.042 * pleat - 0.098 * (1 - (x / 2.28) ** 2)
          return [x, y, v * 2.33 - 1.165, 0.94 + 0.1 * pleat]
        }
        sheet(b, 4, 6, cloth, c, { ...weave, reverse: true })
        // The hem hangs directly from the last row, including its sag.
        for (const side of [-1, 1]) {
          const valance = (u, v, trim = 0) => {
            const top = side === 1 ? 1 : 0
            const [x, y, z, k] = cloth(u, top)
            const edgeY = (cloth(Math.floor(u * 4) / 4, top)[1] + cloth(Math.ceil(u * 4) / 4, top)[1]) * 0.5
            const arc = Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2))
            const length = side === 1 ? 0.217 + 0.14 * arc : 0.111 + 0.045 * arc
            return [
              x,
              edgeY - length * v + (y - edgeY) * v + v * 0.028 * (1 - Math.cos(tau * u)),
              z + side * (0.04 * v * Math.sin(tau * u) + trim),
              k * (0.74 + 0.26 * v),
            ]
          }
          sheet(b, 8, 2, (u, v) => valance(u, v), c, weave)
          sheet(b, 8, 1, (u, v) => valance(u, 0.79 + v * 0.071, 0.004), ivory, weave)
        }
      }
      for (let k of [-1, 1]) {
        b.rod([1.914 * k, 0.923, 0.899], [1.914 * k, 1.579, 0.899], 0.075, wood)
        rings(
          b,
          8,
          Array.from({ length: 11 }, (_, j) => [
            1.469 + j * 0.027,
            j % 2 ? 0.091 : 0.077,
            undefined,
            1.913 * k,
            0.846,
            j % 2 ? 1 : 0.6,
          ]),
          ivory,
        )
        for (let j = -1; j <= 1; j++) {
          const x = k * (1.415 + j * 0.146)
          b.rod([x, 2.295, 0.809], [x, 1.965, 0.808], 0.011, ivory)
          for (let t = 0; t < 5; t++)
            b.oval(
              x + 0.027 * Math.cos(t * 3),
              2.057 - t * 0.088,
              0.808,
              0.092,
              0.143,
              0.111,
              east ? (j === 1 ? 0xcb4322 : 0x899342) : 0xc28849,
              [0, 0, 0.28 * Math.sin(t)],
            )
        }
      }
      b.box(0, 0.442, 0.461, 3.53, 0.89, 0.893, 0x8f6045, null, 'wood', [3, 1])
      b.box(0, 0.908, 0.46, 3.65, 0.09, 0.964, oak)
      // A short runner falls over the counter, following the warp.
      const runner = (u, v) => [
        -1.294 + 1.114 * u,
        0.228 + 0.717 * v - 0.042 * Math.sin(3 * u) * (1 - v),
        0.973 + 0.021 * Math.sin(19 * u + 0.72 * v),
        0.85 + 0.221 * Math.sin(19 * u + 0.72 * v),
      ]
      sheet(b, 12, 4, runner, kind === 2 ? 0x216668 : kind === 1 ? 0x8f3528 : 0x3f496a, { material: 'weave' })
      for (const start of [0.061, 0.14, 0.818])
        sheet(
          b,
          12,
          1,
          (u, v) => {
            const [x, y, z, k] = runner(u, start + v * 0.034)
            return [x, y, z + 0.004, k]
          },
          ivory,
        )
      for (let j = 0; j <= 12; j++) {
        const [x, y, z] = runner(j / 12, 0)
        b.rod([x, y, z], [x + 0.011, y - 0.071 - 0.015 * Math.cos(j * 4), z + 0.015], 0.012, ivory, 4, 0.004)
      }
      for (let i = -2; i <= 2; i++) {
        const px = i * 0.682,
          pigment = kind === 1 ? 0xf7b250 : [0xba3f17, 0xe59414, 0x879136, 0xac2922, 0x873041][i + 2]
        b.cyl(px, 1.045, 0.53, 0.33, 0.245, 0.19, oak)
        if (kind === 2) jar(px, 0.955, 0.511, 0.857, choose([0x499193, 0xdcb076, 0xeed79c]))
        else if (!east && kind === 0) {
          for (let j = 0; j < 5; j++) {
            const u = px + ((j % 2) - 0.5) * 0.214,
              v = 0.462 + j * 0.038,
              y = 1.123 + j * 0.051
            b.ball(u, y, v, 0.162, 0.095, 0.491, j % 2 ? 0x81a9ad : 0xaccdd9, [0.19, 0.11, 0])
            b.oval(u, y + 0.052, v - 0.227, 0.213, 0.053, 0.118, 0x769498)
            b.ball(u + 0.047, y - 0.017, v + 0.144, 0.039, 0.039, 0.041, 0x131924)
          }
        } else if (east && kind === 0)
          rings(
            b,
            16,
            [
              [1.133, 0.316],
              [1.158, 0.295],
              [1.323, 0.131],
              [1.355, 0.071],
              [1.377, 0.017],
              [1.374, 0],
            ],
            pigment,
            ([x, y, z, k], a, s, c, j) => [
              px + x + (0.048 * j) / 5,
              y + 0.019 * Math.cos(3 * a + 0.6 * j) * s,
              z + 0.525,
              0.91 + 0.118 * Math.sin(4 * a + j),
            ],
          )
        else
          for (let j = 0; j < 13; j++) {
            const r = j < 9 ? 0.21 : 0.09
            b.ball(
              px + r * Math.cos((j * tau) / (j < 9 ? 9 : 4)),
              j < 9 ? 1.155 : 1.275,
              0.524 + r * Math.sin((j * tau) / (j < 9 ? 9 : 4)),
              kind === 1 ? 0.274 : 0.163,
              0.17,
              0.178,
              tint([0xc4983f, 0xc1642a, 0x849047, 0xa46832, 0xda9545][i + 2], 1 - rand() * 0.36),
              null,
              6,
            )
          }
      }
      lamp(1.55, 1.847, 0.878)
    })
    shade.push([x, z, 3.7, 1.8])
  }
  return { lamp, house, stall, jar, arch, crate }
}
