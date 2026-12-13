import { tau, tau4, tint } from './geometry.js'
const stone = 0xe8cea1,
  ivory = 0xf9e7c5,
  dark = 0x37333a,
  cyan = 0x216c70,
  wood = 0x713722,
  gold = 0xe5a347
export function canals(b, rand, lamp, arch) {
  // At the mouth of the rio a timber footbridge carries the street over the water.
  const x = -10.28,
    z = 0.7
  for (const sign of [-1, 1]) {
    for (let i = -7; i <= 6; i++) {
      b.box(x + 1.936 * sign, -0.41, i, 0.283, 0.862, 0.988, tint(stone, 0.72 + rand() * 0.26))
      if (i % 3 === 0 && Math.abs(i - z) > 1.6) {
        for (let j = 0; j < 9; j++)
          b.cyl(
            x + sign * 1.61,
            -0.54 + j * 0.2,
            i,
            0.103,
            0.104,
            0.201,
            j > 3 ? (j % 2 ? 0xb03725 : ivory) : wood,
          )
        b.cyl(x + sign * 1.61, 1.23, i, 0, 0.121, 0.169, gold)
      }
    }
    const edge = z + sign * 1.022
    b.box(x, -0.152, edge, 4.469, 0.246, 0.2, wood)
    for (let j = 0; j <= 10; j++) {
      const u = x - 2.04 + j * 0.408
      b.cyl(u, 0.377, edge, j % 5 ? 0.042 : 0.081, 0.068, 0.824, wood, 7)
      if (j % 5 === 0) b.ball(u, 0.865, edge, 0.17, 0.17, 0.17, gold)
    }
    b.box(x, 0.792, edge, 4.48, 0.113, 0.125, 0x974b28)
    b.box(x, 0.147, edge, 4.48, 0.132, 0.13, wood)
    for (let q of [-1, 1]) b.rod([x + q * 1.752, -0.71, edge], [x + q * 0.834, -0.162, edge], 0.094, wood)
    b.cyl(x + sign * 2.135, 1.19, z - 1.096, 0.069, 0.096, 2.65, wood)
    b.box(x + sign * 2.135, 2.549, z - 0.87, 0.127, 0.115, 0.675, wood)
    lamp(x + sign * 2.135, 2.001, z - 0.64)
  }
  for (let i = 0; i < 24; i++) {
    b.box(x - 2.093 + i * 0.182, -0.017, z, 0.175, 0.123, 2.186, tint(0xbd875a, 0.64 + rand() * 0.49))
    for (let k of [-1, 1])
      b.cyl(x - 2.093 + i * 0.182, 0.048, z + k * 0.835, 0.022, 0.022, 0.012, 0x584033, 6)
  }
  // Water door at the head of the canal.
  b.box(x, 0.236, -6.794, 3.742, 2.083, 0.21, 0x191923)
  b.cyl(x, 1.21, -6.795, 1.822, 1.822, 0.214, 0x191923, 28, [tau4, 0, 0])
  arch(x, 1.21, -6.605, 1.894, 0.33, stone)
  for (let d of [-1, 1]) {
    b.box(x + d * 1.902, 0.43, -6.62, 0.35, 1.67, 0.473, ivory)
    b.box(x + d * 1.902, 1.225, -6.61, 0.63, 0.181, 0.646, ivory)
  }
  for (let j = -6; j <= 6; j++) b.box(x + j * 0.254, 0.78, -6.621, 0.085, 3.078, 0.083, 0x322729)
  // Draped, cut-tail standards.
  for (let x of [-13.85, 2.17, 9.2]) {
    b.rod([x - 1, 5.93, -6.69], [x + 1, 5.93, -6.69], 0.044, wood)
    for (let j = -7; j <= 7; j++) {
      const c = j % 2 ? 0x9b211d : 0x861824
      const end = 3.609 - 0.15 * Math.cos(j * 2.62),
        u = x + j * 0.093,
        v = -6.67 + Math.sin(j * 1.226) * 0.047
      b.box(u, (5.92 + end) / 2, v, 0.095, 5.92 - end, 0.065, Math.abs(j) === 7 ? gold : c)
      for (let h of [3.96, 4.045, 5.721]) b.box(u, h, v + 0.046, 0.096, 0.037, 0.065, gold)
      b.box(u, 4.834, v + 0.083, 0.097, 0.19 + 0.318 * Math.cos(j * 0.362), 0.068, gold)
    }
    b.cyl(x, 5.154, -6.445, 0.186, 0.186, 0.053, 0xffcf69, 20, [tau4, 0, 0])
  }
}

export function inn(b, rand, lamp, arch) {
  // Ablaq portal and tiled frieze on the recessed façade.
  for (const d of [-1, 1]) {
    for (let i = 0; i < 11; i++) {
      b.box(2.21 * d, i * 0.295 + 0.137, -10.147, 0.672, 0.291, 1.22, i % 2 ? stone : dark)
      b.box(2.793 * d, i * 0.295 + 0.137, -10.42, 0.505, 0.291, 0.646, stone)
    }
    b.box(2.18 * d, 3.213, -10.053, 0.859, 0.198, 1.442, ivory)
    lamp(2.089 * d, 2.719, -9.224)
    b.box(2.106 * d, 3.29, -9.53, 0.151, 0.095, 0.756, wood)
    b.box(1.46 * d, 1.386, -10.41, 0.8, 2.87, 0.161, 0x996043, [0, d * 0.337, 0], 'wood')
    for (let j = 0; j < 4; j++)
      b.box(1.46 * d, 0.39 + j * 0.693, -10.297, 0.81, 0.049, 0.082, gold, [0, d * 0.337, 0])
    for (let q = 0; q < 4; q++) {
      const z = -9.06 + q * 1.214
      b.cyl(d * 3.064, 1.72, z, 0.087, 0.158, 3.44, wood)
      b.box(d * 3.064, 3.416, z, 1.66, 0.081, 0.154, wood)
      b.box(d * 3.19, 3.515, z, 1.831, 0.089, 1.214, q % 2 ? 0xd27642 : 0xa94423)
      b.box(d * 3.275, 2.478, z, 0.054, 1.861, 1.108, 0xfff7d9, [0, tau4, 0], 'rug')
    }
  }
  // Deep pointed opening.
  b.box(0, 1.253, -10.891, 4.126, 4.122, 0.303, 0x241516)
  for (let i = -12; i <= 12; i++) {
    const h = 3.197 + 1.97 * (Math.sqrt(1 - (i / 12) ** 2) + 0.5 * (1 - Math.abs(i / 12)))
    b.box(i * 0.16, h / 2, -10.849, 0.17, h, 0.302, 0x241516)
    b.box(i * 0.255, 6.608, -10.19, 0.25, 0.516, 0.18, cyan)
    b.box(i * 0.255, 6.608, -10.072, 0.161, 0.161, 0.054, i % 2 ? stone : gold, [0, 0, 0.785])
  }
  arch(0, 3.24, -10.145, 2.114, 0.54, ivory, true, true)
  arch(0, 3.24, -9.957, 1.855, 0.094, 0xf6b65c, true)
  for (let y of [6.266, 6.893]) b.box(0, y, -10.182, 6.513, 0.123, 0.375, ivory)
  for (let z of [-6.37, -4.754]) b.box(0, 0.026, z, 3.32, 0.036, 1.605, 0xeccf99, [0, tau4, 0], 'rug')
  for (let x of [-13.44, -4.114, 4.32, 13.78]) {
    b.box(x, 4.578, -6.531, 1.391, 2.337, 0.069, 0xffead3, null, 'rug')
    for (let i = 0; i < 17; i++) b.box(x - 0.635 + i * 0.08, 3.39, -6.53, 0.026, 0.232, 0.033, ivory)
  }
  for (let d of [-1, 1]) {
    const x = d * 4.633
    for (let z of [7.08, 9.77]) {
      b.box(x, 0.234, z, 2.413, 0.441, 2.63, stone, null, 'stone')
      b.box(x, 0.483, z, 2.51, 0.134, 2.816, ivory)
      b.box(x, 0.567, z, 2.247, 0.042, 2.49, 0x345b23)
      for (let i = 0; i < 36; i++) {
        const a = rand() * tau,
          r = rand()
        b.oval(
          x + Math.sin(a) * r,
          0.76 + rand() * 0.462,
          z + Math.cos(a) * r,
          0.35,
          0.57,
          0.53,
          tint(0x517039, 0.47 + rand()),
          [a, 0, 0],
        )
      }
      for (let i = 0; i < 34; i++) {
        b.ball(
          x + rand() * 2 - 1,
          0.985 + rand() * 0.411,
          z + rand() * 2 - 1,
          0.136,
          0.112,
          0.127,
          i % 3 ? 0xffefc1 : 0xf7734d,
        )
      }
    }
  }
}
