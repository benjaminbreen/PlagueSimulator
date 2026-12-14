import { Batch, tau } from './geometry.js'

// Slightly enlarged to read at street scale. The whole object, including its
// ornament, shares the base material and a single draw call.
export function findModel(id) {
  const b = new Batch()
  const brass = 0xcc8c39,
    gold = 0xffce57,
    silver = 0xc6d9d6,
    ink = 0x47362b,
    ivory = 0xffe7b4,
    rose = 0xb8321f,
    blue = 0x2055a0,
    glass = 0x469498
  function loop(x, y, z, r, t, c, n = 14) {
    const p = (i) => [x + r * Math.cos((tau * i) / n), y, z + r * Math.sin((tau * i) / n)]
    for (let i = 0; i < n; i++) b.rod(p(i), p(i + 1), t, c, 5)
  }
  function disk(y, r, h, c, x = 0, z = 0) {
    b.cyl(x, y, z, r, r, h, c, 20)
  }
  if (id === 'scent' || id === 'ewer') {
    const bottle = id === 'scent'
    b.lathe(
      0,
      0,
      0,
      [
        [0, 0.083],
        [0.028, 0.086],
        [0.063, 0.131],
        [0.122, 0.155],
        [0.18, 0.146],
        [0.228, 0.104],
        [0.25, 0.052],
        [0.342, bottle ? 0.027 : 0.065],
        [0.363, bottle ? 0.033 : 0.088],
        [0.37, bottle ? 0.014 : 0.071],
        [0.33, 0.018],
        [0.316, 0],
      ],
      bottle ? blue : glass,
      18,
    )
    for (const [h, r] of [
      [0.03, 0.091],
      [0.118, 0.158],
      [0.175, 0.152],
      [0.246, 0.068],
      [0.344, bottle ? 0.035 : 0.08],
    ])
      disk(h, r, 0.011, bottle ? gold : ivory)
    if (!bottle) {
      b.rod([0.05, 0.31, 0], [0.18, 0.31, 0], 0.017, glass)
      b.rod([0.18, 0.31, 0], [0.194, 0.23, 0], 0.017, glass)
      b.rod([0.194, 0.23, 0], [0.135, 0.15, 0], 0.017, glass)
    }
  } else if (id === 'elephant') {
    b.cyl(0, 0.117, 0, 0.105, 0.135, 0.225, ivory, 8)
    for (const side of [-1, 1])
      b.rod([side * 0.053, 0.22, 0], [side * 0.08, 0.313, 0], 0.044, ivory, 7, 0.022)
    disk(0.028, 0.139, 0.017, rose)
    disk(0.16, 0.12, 0.012, rose)
    b.ball(0, 0.095, 0.121, 0.05, 0.05, 0.018, brass)
  } else if (id === 'pens') {
    b.box(0, 0.062, 0, 0.52, 0.121, 0.168, brass)
    b.box(0, 0.084, 0, 0.524, 0.009, 0.175, ink)
    for (const x of [-0.2, -0.1, 0, 0.1, 0.2]) {
      disk(0.125, 0.038, 0.006, silver, x)
      disk(0.13, 0.023, 0.006, ink, x)
    }
    b.box(0, 0.084, 0.088, 0.043, 0.068, 0.012, silver)
  } else if (id === 'comb') {
    b.box(0, 0.026, 0, 0.405, 0.04, 0.116, rose)
    for (const side of [-1, 1]) {
      b.box(0.19 * side, 0.025, 0, 0.026, 0.04, 0.363, brass)
      const teeth = side > 0 ? 11 : 19
      for (let i = 0; i < teeth; i++)
        if (side < 0 || i !== 3)
          b.box(-0.16 + (0.32 * i) / (teeth - 1), 0.023, 0.112 * side, 0.2 / teeth, 0.022, 0.14, brass)
    }
    for (let i = -3; i <= 3; i++) disk(0.048, 0.014, 0.007, gold, i * 0.05)
  } else if (id === 'birds') {
    b.box(0, 0.033, 0, 0.32, 0.043, 0.24, ivory, [0, 0.32, 0])
    for (let j = -2; j <= 2; j++) {
      const y = 0.065 + j * j * 0.009
      b.box(0, y, j * 0.039, 0.222, 0.02, 0.047, glass, [j * 0.34, 0, 0])
      b.box(-0.075, y + 0.014, j * 0.039, 0.016, 0.014, 0.047, gold, [j * 0.34, 0, 0])
    }
  } else if (id === 'gold' || id === 'grosso' || id === 'mirror') {
    const r = id === 'mirror' ? 0.193 : 0.105,
      c = id === 'gold' ? gold : id === 'grosso' ? silver : ivory
    disk(0.024, r, 0.035, c)
    disk(0.042, r * 0.87, 0.006, brass)
    disk(0.046, r * 0.79, 0.007, c)
    for (let i = 0; i < 12; i++)
      b.cyl(
        Math.sin((i * tau) / 12) * r * 0.68,
        0.054,
        Math.cos((i * tau) / 12) * r * 0.68,
        0.007,
        0.007,
        0.009,
        ink,
        6,
      )
    b.box(0, 0.056, 0, 0.063, 0.011, 0.063, brass, [0, 0.79, 0])
  } else if (id === 'ring') {
    loop(0, 0.025, 0, 0.098, 0.016, gold)
    disk(0.031, 0.045, 0.046, brass, 0, 0.099)
    b.ball(0, 0.052, 0.099, 0.067, 0.068, 0.075, blue)
  } else if (id === 'lenses') {
    for (const side of [-1, 1]) {
      loop(side * 0.115, 0.033, 0, 0.103, 0.014, ink)
      disk(0.031, 0.099, 0.01, 0xa2cac9, side * 0.115)
      b.rod([side * 0.088, 0.039, -0.089], [0, 0.039, -0.16], 0.017, ink)
      b.rod([side * 0.132, 0.044, -0.067], [side * 0.173, 0.044, -0.021], 0.007, ivory)
    }
    disk(0.041, 0.019, 0.045, gold, 0, -0.16)
  } else if (id === 'chart') {
    b.box(0, 0.02, 0, 0.39, 0.027, 0.316, ivory)
    for (const side of [-1, 1]) {
      b.rod([side * 0.19, 0.048, -0.161], [side * 0.19, 0.048, 0.161], 0.036, ivory, 12)
      b.rod([-0.17, 0.037, side * 0.121], [0.16, 0.037, -side * 0.084], 0.004, rose)
      b.rod([0.02, 0.037, -0.14], [side * 0.14, 0.037, 0.15], 0.004, blue)
    }
    disk(0.042, 0.023, 0.006, brass, 0.04, 0)
  } else if (id === 'seal') {
    disk(0.027, 0.122, 0.047, brass)
    disk(0.059, 0.11, 0.024, ink)
    b.lathe(
      0,
      0.067,
      0,
      [
        [0, 0.092],
        [0.028, 0.075],
        [0.063, 0.03],
        [0.156, 0.047],
        [0.177, 0.061],
        [0.196, 0.038],
        [0.199, 0],
      ],
      brass,
    )
    disk(0.24, 0.063, 0.01, gold)
  } else if (id === 'cup') {
    b.lathe(
      0,
      0,
      0,
      [
        [0, 0.096],
        [0.024, 0.096],
        [0.311, 0.153],
        [0.319, 0.144],
        [0.034, 0.084],
        [0.032, 0],
      ],
      glass,
      20,
    )
    loop(0, 0.306, 0, 0.15, 0.009, gold, 20)
    for (let j = 0; j < 3; j++)
      b.local(0, 0, 0, (j * tau) / 3, () => {
        b.box(0, 0.16, 0.121, 0.111, 0.134, 0.018, ivory, [0.21, 0, 0])
        b.box(0, 0.16, 0.132, 0.089, 0.113, 0.016, j === 1 ? blue : rose, [0.21, 0, 0])
        b.box(0, 0.16, 0.14, 0.016, 0.109, 0.012, gold, [0.21, 0, 0])
      })
  }
  return b
}
