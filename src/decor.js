import { tau, tau4, tint } from './geometry.js'

const cream = 0xf9deb1,
  marble = 0xebcfad,
  walnut = 0x502516,
  oak = 0xad7146,
  iron = 0x3a3330
export function decorate(b, east, rand) {
  const green = east ? 0x4a6d28 : 0x416141
  function planter(x, z, scale) {
    b.lathe(
      x,
      0,
      z,
      [
        [0.02, 0.24],
        [0.09, 0.28],
        [0.61, 0.43],
        [0.64, 0.445],
        [0.7, 0.44],
        [0.7, 0.39],
        [0.61, 0.39],
      ].map(([h, r]) => [scale * h, scale * r]),
      east ? 0xb56238 : 0xa24628,
    )
    b.cyl(x, 0.64 * scale, z, 0.39 * scale, 0.39 * scale, 0.014, walnut)
    for (let j = 0; j < 20; j++) {
      const a = j * 2.4,
        y = scale * (0.74 + rand() * 0.67),
        r = scale * (0.14 + rand() * 0.34)
      const end = [x + Math.sin(a) * r, y, z + Math.cos(a) * r]
      b.rod([x, scale * 0.531, z], end, 0.014, green, 4)
      for (let d of [-1, 1])
        b.oval(
          end[0] + 0.088 * d,
          y - 0.09,
          end[2],
          0.148 * scale,
          0.068 * scale,
          0.417 * scale,
          tint(green, 0.7 + rand()),
          [0.496 * d, a, 0],
        )
      if (j % 2 === 0) b.oval(...end, 0.123, 0.117, 0.129, east ? cream : 0xdf3925)
    }
  }
  for (let x of [-13.66, -8.9, -4.11, 3.94, 8.93, 12.91])
    if (east || x !== -8.9) planter(x, -5.08, 1 + rand() * 0.43)
  for (let x of [-16.2, 16.2]) planter(x, 1.5, 1.3)

  // Narrow courses of contrasting stone tie the façades to the market.
  for (let z of [-4.3, 5.65]) {
    for (let [x, w] of east
      ? [[0, 33]]
      : [
          [-14.36, 4.27],
          [4.06, 24.86],
        ]) {
      b.box(x, 0.002, z, w, 0.011, 0.35, east ? 0xbc936b : 0xd2bda0)
      for (let d of [-1, 1]) b.box(x, 0.01, z + d * 0.169, w, 0.01, 0.063, east ? 0x614c42 : 0x997760)
    }
    for (let i = -37; i <= 37; i++) {
      if (!east && i * 0.433 > -12.28 && i * 0.433 < -8.36) continue
      b.box(
        i * 0.433,
        0.013,
        z,
        0.152,
        0.01,
        0.152,
        i % 2 ? cream : east ? 0x4b6464 : 0x81503b,
        [0, 0.7854, 0],
      )
    }
  }
  for (let j = 0; j < 32; j++) {
    const a = (j * tau) / 32
    b.local(0, 0, -0.842, a, () => {
      b.box(0, 0.014, 1.701, 0.333, 0.036, 0.422, east ? (j % 2 ? marble : 0x976c51) : marble)
      b.box(0, 0.035, 1.713, 0.14, 0.012, 0.14, east ? (j % 2 ? 0x3b6966 : cream) : 0xab855d, [0, 0.782, 0])
      b.box(0, 0.016, 2.001, 0.396, 0.024, 0.086, 0x8d654b)
    })
  }

  if (east) {
    // Two bolts of cloth on a rug, each wrapped around a wooden core.
    for (let x of [-8.1, 7.2]) {
      b.local(x, 0, 6.943, x < 0 ? 0.105 : -0.11, () => {
        b.box(0, 0.044, 0, 3.49, 0.054, 1.949, 0xeddacf, null, 'rug', [2, 1])
        for (let j = 0; j < 5; j++) {
          const z = j < 3 ? -0.56 + j * 0.538 : -0.291 + (j - 3) * 0.55,
            y = j < 3 ? 0.362 : 0.787
          b.cyl(0, y, z, 0.256, 0.256, 2.461, [0xdd9834, 0xcaa86e, 0x146169, 0x8d2333, 0x276589][j], 14, [
            0,
            0,
            tau4,
          ])
          for (let d of [-1, 1]) {
            b.cyl(d * 1.241, y, z, 0.187, 0.187, 0.035, marble, 12, [0, 0, tau4])
            b.cyl(d * 1.276, y, z, 0.092, 0.092, 0.11, walnut, 10, [0, 0, tau4])
            b.cyl(d * 1.003, y, z, 0.266, 0.266, 0.071, cream, 14, [0, 0, tau4])
          }
        }
      })
    }
    return
  }

  // A timber landing and a handcart between the stalls and canal.
  for (let x of [-14, 12]) {
    for (let i = 0; i < 17; i++)
      b.box(x, 0.015, 6.413 + i * 0.205, 3.67, 0.094, 0.2, tint(oak, 0.56 + rand() * 0.41))
    for (let d of [-1, 1]) {
      b.cyl(x + d * 1.69, -0.051, 9.581, 0.126, 0.17, 1.65, walnut)
      b.cyl(x + d * 1.69, 0.481, 9.581, 0.158, 0.158, 0.234, 0xc49763)
    }
  }
  b.local(-1.4, 0, -5.615, 0.08, () => {
    b.box(0, 0.58, 0, 2.021, 0.184, 1.015, oak)
    for (let d of [-1, 1]) {
      b.rod([-0.425, 0.504, d * 0.46], [2.76, 0.16, d * 0.46], 0.058, walnut)
      for (let j = 0; j < 3; j++) b.box(0, 0.74 + j * 0.142, d * 0.463, 2.081, 0.112, 0.066, oak)
      for (let i = 0; i < 16; i++) {
        const a = (i * tau) / 16
        const at = (a) => [0.52 * Math.cos(a), 0.543 + 0.52 * Math.sin(a), d * 0.727]
        b.rod(at(a), at(a + tau / 16), 0.059, iron)
        if (i % 2 === 0) b.rod([0, 0.543, d * 0.727], at(a), 0.027, walnut)
      }
      b.cyl(0, 0.543, d * 0.727, 0.1, 0.1, 0.24, oak, 8, [tau4, 0, 0])
    }
    for (let j = 0; j < 3; j++) {
      const x = (j - 1) * 0.578
      b.ball(x, 0.972, 0, 0.655, 0.746, 0.724, 0xdbb98d)
      b.cyl(x, 1.32, 0, 0.117, 0.043, 0.18, cream)
    }
  })
}
