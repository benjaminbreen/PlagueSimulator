import { group, tint, tau } from './geometry.js'
import { sheet, sweep } from './sculpt.js'
import { random } from './simulation.js'

const gaussian = (x) => Math.exp(-x * x)
const arch = (x) => Math.max(0, 1 - x * x)
const blend = (a, b, t) => a + (b - a) * t

// Vertical sections through the skull. Concentrate the samples at the front,
// with separate radii for the chin, cheekbone and the back of the cranium.
export function portrait(
  b,
  head,
  mats,
  { skin, hair, woman, age, face, variation, player, bare, veil, seed },
) {
  const rand = random(9137 * face + variation * 1051 + 37 + seed * 821)
  const jaw = (woman ? 0.095 : 0.108) + 0.021 * rand(),
    cheek = 0.16 + 0.012 * rand()
  const eye = 0.06 + 0.006 * rand(),
    lid = (woman ? 0.014 : 0.0135) - 0.0005 * age + 0.0013 * rand()
  const tip = 0.046 + 0.013 * rand(),
    bridge = 0.021 + 0.007 * rand(),
    flare = 0.028 + 0.005 * rand()
  const mouth = 0.044 + 0.01 * rand(),
    upturn = 0.001 + 0.005 * rand() - 0.0015 * age
  const iris = [0x604129, 0x4b3528, 0x677043, 0x455765, 0x865335][Math.floor(rand() * 5)]
  const angle = -0.001 + rand() * 0.0055
  const temple = 0.172 + 0.005 * rand()
  const chinWidth = 0.81 + 0.35 * rand()
  const length = 0.94 + 0.11 * rand()
  const sections = [
    [-0.076 * length, 0.021, 0.121, 0.055],
    [-0.063 * length, 0.062 * chinWidth, 0.157, 0.03],
    [-0.046 * length, 0.091 * chinWidth, 0.172, 0.017],
    [-0.018, jaw, 0.166, -0.027],
    [0.001, 0.119 + 0.16 * (jaw - 0.1), 0.17, -0.071],
    [0.023, 0.132 + 0.27 * (jaw - 0.1), 0.179, -0.103],
    [0.042, 0.143, 0.175, -0.138],
    [0.059, 0.15, 0.171, -0.151],
    [0.068, 0.153, 0.172, -0.155],
    [0.078, 0.158, 0.175, -0.161],
    [0.09, 0.16, 0.176, -0.167],
    [0.104, cheek, 0.176, -0.172],
    [0.12, cheek, 0.173, -0.177],
    [0.136, cheek, 0.17, -0.181],
    [0.15, cheek, 0.173, -0.184],
    [0.166, temple, 0.177, -0.185],
    [0.181, temple, 0.18, -0.186],
    [0.195, temple, 0.178, -0.185],
    [0.219, 0.175, 0.176, -0.18],
    [0.257, 0.173, 0.163, -0.174],
    [0.309, 0.145, 0.128, -0.144],
    [0.351, 0.086, 0.065, -0.112],
    [0.367, 0.001, -0.02, -0.021],
  ]
  const rows = player ? sections : sections.filter((_, i) => ![1, 6, 12, 14, 17, 20].includes(i))
  const colorStart = b.bins.get('base')?.color.length || 0
  const hues = []
  sheet(
    b,
    player ? 56 : 34,
    rows.length - 1,
    (u, v, i, j) => {
      const [y, w, front, back] = rows[j]
      const a = (u - 0.5) * tau
      const theta = a - 0.685 * Math.sin(a),
        c = Math.cos(theta)
      const x = Math.sin(theta) * w,
        dx = Math.abs(x)
      let z = (front + back) * 0.5 + (front - back) * c * 0.5,
        light = 0.96
      let blush = 0
      if (c > 0) {
        const socket = gaussian((dx - eye) / 0.046) * gaussian((y - 0.138) / 0.025)
        const ridge = gaussian((dx - 0.065) / 0.059) * gaussian((y - 0.18) / 0.017)
        const bone = gaussian((dx - 0.096) / 0.042) * gaussian((y - 0.096) / 0.038)
        const line = gaussian((dx - 0.06 + (y - 0.027) * 0.6) / 0.012) * gaussian((y - 0.043) / 0.037)
        const nose =
          gaussian(x / bridge) *
          (0.033 * gaussian((y - 0.12) / 0.051) + (tip - 0.012) * gaussian((y - 0.089) / 0.021))
        const wing = gaussian((dx - flare) / 0.013) * gaussian((y - 0.078) / 0.011)
        const muzzle = gaussian(x / 0.072) * gaussian((y - 0.026) / 0.036)
        z +=
          c *
          (0.013 * bone +
            0.009 * ridge -
            0.014 * socket +
            nose +
            0.024 * wing +
            0.006 * muzzle -
            0.0013 * age * line)
        light -=
          c *
          age *
          (0.052 * gaussian((dx - eye) / 0.042) * gaussian((y - 0.117) / 0.012) +
            0.03 * gaussian((y - 0.211) / 0.009))
        light +=
          c *
          (0.121 * bone -
            0.39 * socket -
            0.048 * age * line -
            0.16 * gaussian((y - 0.065) / 0.007) * gaussian(x / 0.044) -
            0.09 * gaussian(y / 0.008) * muzzle)
        blush = 0.169 * bone + 0.12 * wing + 0.054 * gaussian(x / 0.027) * gaussian((y - 0.085) / 0.028)
      }
      hues.push(blush)
      return [x, y, z, light * (0.78 + 0.22 * Math.min(1, (y + 0.08) * 9))]
    },
    skin,
    { wrap: true },
  )
  const colors = b.bins.get('base').color
  hues.forEach((v, i) => {
    colors[colorStart + 3 * i] *= 1 + 0.47 * v
    colors[colorStart + 3 * i + 1] *= 1 - v
    colors[colorStart + 3 * i + 2] *= 1 - 0.52 * v
  })
  const beard = !woman && age > 0
  if ((player || variation % 5 === 2) && !beard) {
    for (let i = 0; i < 8; i++) {
      const d = i % 2 ? 1 : -1,
        x = 0.062 + rand() * 0.048
      const y = 0.091 + 0.012 * (rand() - 0.5)
      const z = 0.007 + 0.169 * Math.sqrt(1 - (x / 0.161) ** 2) + 0.011 * gaussian((x - 0.096) / 0.044)
      b.oval(x * d, y, z, 0.003 + rand() * 0.002, 0.003, 0.002, tint(skin, 0.73))
    }
  }
  for (const d of [-1, 1]) {
    const hollow = tint(skin, 0.29)
    b.ball(d * 0.021, 0.071, 0.201, 0.018, 0.007, 0.012, hollow, [0.38, d * 0.23, d * 0.14])
    b.ball(d * 0.167, 0.103, -0.007, 0.062, 0.111, 0.062, tint(skin, 0.92), [0, 0, -d * 0.23], 10)
    b.ball(d * 0.178, 0.104, 0.011, 0.03, 0.07, 0.029, tint(skin, 0.57), [0, 0, -d * 0.23])
    sweep(
      b,
      [
        [0.168 * d, 0.133, 0.021, 0.003],
        [0.184 * d, 0.138, 0.011, 0.008],
        [0.193 * d, 0.121, 0.006, 0.007],
        [0.187 * d, 0.088, 0.004, 0.006],
        [0.176 * d, 0.071, 0.016, 0.003],
      ],
      tint(skin, 1.03),
      5,
    )
    b.ball(d * 0.148, 0.199, -0.061, 0.082, 0.204, 0.201, hair, null, 10)
    // Fine crow's feet and a crease following the lower lid.
    if (age > 1)
      for (let j = 0; j < age - 1; j++) {
        sweep(
          b,
          [
            [0.094 * d, 0.126, 0.145, 0.001],
            [0.108 * d, 0.122 - 0.003 * j, 0.136, 0.002],
            [0.126 * d, 0.124 - 0.012 * j, 0.116, 0.0004],
          ],
          tint(skin, 0.56),
          4,
        )
      }
  }
  if (!veil) {
    // Combed arcs at the temples taper down to the nape.
    const count = bare ? 23 : 15
    for (let k = 0; k < count; k++) {
      const t = (k / (count - 1) - 0.5) * 3.98
      const length = 0.14 + 0.054 * rand() + (woman ? 0.027 : 0)
      const strand = (u, r) => {
        const a = t - 0.19 * Math.sin(4 * u) + 0.1 * u
        return [
          (0.159 + 0.021 * Math.sin(3 * u)) * Math.sin(a),
          0.256 - length * u - 0.057 * u * Math.cos(t),
          -0.041 - (0.153 + 0.02 * Math.sin(3 * u)) * Math.cos(a),
          r,
        ]
      }
      sweep(
        b,
        [strand(0, 0.032), strand(0.33, 0.042), strand(0.61, 0.036), strand(0.84, 0.026), strand(1, 0.003)],
        tint(hair, 0.69 + 0.72 * rand()),
        player ? 7 : 5,
      )
    }
  }
  if (beard) {
    // The beard starts below the mouth, rising toward the sideburns.
    const length = 0.063 + 0.017 * age + 0.018 * rand()
    const tuft = (a, v) => {
      const s = Math.sin(a),
        c = Math.cos(a),
        q = Math.abs(s)
      const rim = 0.005 + 0.099 * q * q
      const ripple = 0.004 * Math.cos(a * 19 + v * 3) + 0.0015 * Math.sin(a * 37 - v)
      const r = 0.176 - 0.028 * v - 0.067 * v ** 3 + 0.005 * Math.sin(v * 4) + ripple
      return [
        s * r,
        blend(rim, -length + 0.027 * q * q, v),
        0.032 + c * (0.157 + ripple) - 0.032 * v * v + 0.007 * Math.sin(v * 4) - 0.032 * q * q,
        0.84 + 33 * ripple,
      ]
    }
    sheet(b, player ? 52 : 32, 6, (u, v) => tuft((u - 0.5) * 3.53, v), hair, { reverse: true })
    for (let j = -8; j <= 8; j++) {
      const a = j * 0.183
      const curl = (v, r) => [...tuft(a + 0.045 * v, v).slice(0, 3), r]
      sweep(
        b,
        [curl(0.23, 0.004), curl(0.6, 0.016), curl(0.91, 0.014), curl(1 + 0.11 * rand(), 0.001)],
        tint(hair, 0.78 + 0.57 * rand()),
        5,
      )
    }
    for (const d of [-1, 1]) {
      sweep(
        b,
        [
          [0, 0.053, 0.189, 0.007],
          [0.022 * d, 0.052, 0.193, 0.015],
          [0.041 * d, 0.047, 0.191, 0.017],
          [0.058 * d, 0.036, 0.182, 0.016],
          [0.073 * d, 0.014, 0.171, 0.012],
          [0.092 * d, 0.002, 0.155, 0.002],
        ],
        tint(hair, 1.11),
        8,
        [0, 1, 0],
      )
    }
  }
  // Keep every moving feature in a single small vertex buffer. The fixed
  // head, hair and headwear can stay in GPU memory throughout a conversation.
  return () => {
    const features = group(head)
    features.name = 'Expression'
    const spans = []
    const mark = () => b.bins.get('base')?.pos.length || 0
    const region = (kind, d, fn) => {
      const start = mark()
      fn()
      spans.push([kind, d, start, mark()])
    }
    for (const d of [-1, 1]) {
      const plane = (x) => 0.165 - 0.39 * x - 2.7 * x * x
      const eyePoint = (s, y, z) => [d * (eye + s), 0.137 + y + (angle * s) / 0.037, plane(s) + z]
      const n = player ? 14 : 9
      const border = (u, top) => {
        const t = u * 2 - 1
        return [t * 0.035, Math.pow(arch(t), 0.78) * lid * (top ? 1 : -0.74)]
      }
      region('eye', d, () => {
        sheet(
          b,
          n,
          4,
          (u, v) => {
            const [s, y] = border(u, true)
            return [
              ...eyePoint(s, y * (1.78 * v - 0.78), 0.004 * arch(2 * u - 1) * Math.sin(v * Math.PI)),
              0.82 + 0.2 * (1 - v),
            ]
          },
          0xe9cfa6,
          { reverse: d < 0 },
        )
      })
      region('iris', d, () => {
        for (const [r, z, col] of [
          [0.014, 0.005, 0x271a15],
          [0.0118, 0.006, iris],
          [0.008, 0.007, 0x160f0b],
          [0.0034, 0.009, 0xfff9dc],
        ]) {
          const glint = r < 0.005
          const [x, y, w] = eyePoint(glint ? -0.004 * d : 0, glint ? 0.006 : 0.001, z)
          sheet(
            b,
            player ? 18 : 12,
            1,
            (u, v) => {
              const dx = v * r * Math.cos(tau * u),
                dy = v * r * Math.sin(tau * u)
              return [x + dx, y + dy * 0.92, w - dx * 0.39 * d - 0.06 * dy]
            },
            col,
            { reverse: true },
          )
        }
      })
      region('lids', d, () => {
        for (const top of [true, false]) {
          const dir = top ? 1 : -1
          sheet(
            b,
            n,
            4,
            (u, v, i, j) => {
              const [s, y] = border(u, top)
              return [
                ...eyePoint(
                  s * (1 + 0.25 * v),
                  y + dir * v * (top ? 0.017 : 0.013),
                  [0.001, 0.005, 0.004, 0.002, -0.006][j],
                ),
                [0.62, 1.08, 1, 0.88, 0.94][j],
              ]
            },
            skin,
            { reverse: d * dir < 0 },
          )
          sheet(
            b,
            n,
            1,
            (u, v) => {
              const [s, y] = border(u, top)
              return eyePoint(s, y + dir * (v - 0.4) * (top ? 0.005 : 0.002), 0.004)
            },
            top ? 0x42251a : tint(skin, 0.62),
            { reverse: d * dir < 0 },
          )
        }
      })
      region('brow', d, () => {
        const thick = (woman ? 0.007 : 0.011) * (0.65 + 0.17 * rand())
        const point = (x, y, z, r) => [x * d, y, z, r]
        sweep(
          b,
          [
            point(0.026, 0.174, 0.182, 0.002),
            point(0.039, 0.176, 0.185, thick * 0.95),
            point(0.066, 0.183, 0.179, thick),
            point(0.086, 0.185, 0.168, thick * 0.86),
            point(0.104, 0.183, 0.155, thick * 0.6),
            point(0.124, 0.169, 0.136, 0.001),
          ],
          tint(hair, age === 3 ? 0.55 : 1),
          7,
          [0, 1, 0],
        )
      })
    }
    const lip = tint(skin, 1)
    lip.r *= 0.87
    lip.g *= 0.51
    lip.b *= 0.62
    const split = (t) => 0.022 + upturn * t * t + 0.0017 * Math.cos(2 * Math.PI * t)
    for (const sign of [0, 1, -1]) {
      region(sign === 0 ? 'inner' : sign === 1 ? 'upper' : 'lower', 0, () => {
        sheet(
          b,
          player ? 20 : 12,
          4,
          (u, v) => {
            const t = u * 2 - 1,
              x = t * mouth
            const len = sign > 0 ? 0.008 + 0.003 * gaussian((Math.abs(t) - 0.33) / 0.21) : 0.01
            const yy = sign === 0 ? 0.003 * (2 * v - 1) : sign * (0.001 + v * len)
            const z =
              0.188 -
              0.016 * t * t +
              (sign === 0 ? 0 : (0.003 + 0.006 * Math.sin(v * 3.14) - 0.01 * v * v) * arch(t))
            return [x, split(t) + yy * arch(t), z, sign === 1 ? 0.7 : 0.83 + 0.48 * Math.sin(4 * v)]
          },
          sign === 0 ? 0x491f19 : lip,
          { reverse: sign < 0 },
        )
      })
    }
    b.finish(features, mats, false)
    const pos = features.children[0].geometry.attributes.position,
      rest = pos.array.slice()
    let last = -Infinity
    return (t, blink, look, nod, speech, smile, close) => {
      if (!close && t >= last && t - last < 0.075) return
      last = t
      const a = pos.array
      for (const [kind, d, start, end] of spans) {
        for (let i = start; i < end; i += 3) {
          const x = rest[i],
            y = rest[i + 1],
            z = rest[i + 2]
          if (kind === 'brow') {
            a[i + 1] = y + nod * (d > 0 ? 0.011 : 0.007) - 0.003 * blink
          } else if (d) {
            const dy = y - 0.137 - (angle * (Math.abs(x) - eye)) / 0.037
            const slide = kind === 'iris' ? look * 0.009 : 0
            const w = kind === 'lids' ? arch(dy / 0.035) : 1
            a[i] = x + slide
            a[i + 1] = y - blink * w * (dy + 0.003)
            a[i + 2] = z - slide * d * 0.41 + blink * (kind === 'iris' ? -0.02 : 0.003 * w)
          } else {
            const corner = (x / mouth) ** 2,
              gap = speech * 0.015 * (1 - corner)
            a[i + 1] =
              y +
              smile * 0.009 * corner -
              (kind === 'inner' ? (split(x / mouth) + 0.003 - y) / 0.006 : kind === 'lower' ? 1 : -0.17) * gap
          }
        }
      }
      pos.needsUpdate = true
    }
  }
}
