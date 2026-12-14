import { portrait } from './portrait.js'
import { headdress, hand } from './tailoring.js'
import { rings, sheet } from './sculpt.js'
import { Batch, group, tint } from './geometry.js'

const wool = [
  0xb13424, 0x216866, 0xd88a27, 0x65403a, 0x992334, 0xead6ac, 0x1d6574, 0x413b51, 0xab3026, 0x345887,
  0xc67b2b, 0x554340, 0xa93222, 0x788658, 0x354f78, 0x875234,
]
const caps = [
  0xf6e4c3, 0x303141, 0xf7e7ca, 0x865338, 0xb3432e, 0xf7e5bc, 0x39626a, 0x483d47, 0x623b24, 0xb43827,
  0xd59138, 0x38313a, 0x904329, 0xf0dab3, 0xe7dabc, 0x71412f,
]
const shoe = 0x43251f,
  gold = 0xf5b950,
  bone = 0xffeaca
const dyes = [
  0x9e4223, 0x255754, 0xa78b66, 0x304369, 0x592935, 0x95753e, 0x486643, 0xbb8064, 0x8c3533, 0x3e6f7b,
  0xe0b176, 0x914c38, 0x6f5061, 0x957967, 0x48597c, 0x484443, 0x784521, 0x29493f, 0x8a6d48, 0x325765,
  0xbd7636, 0x585363, 0xc5aa78,
]
export function wardrobe(face, variation, player = false) {
  const n = (Math.imul(variation + 9, 0x45d9f3b) ^ Math.imul(face + 1, 734273)) >>> 0
  const color = variation <= 7 ? wool[face] : dyes[n % dyes.length]
  const cap =
    variation <= 7
      ? caps[face]
      : [caps[face], 0xf3d9ae, 0xdcb285, 0x7c4331, 0xe3c6a7, dyes[(n >>> 8) % dyes.length]][(n >>> 12) % 6]
  const size = player ? 1.09 : 0.88 + (n % 17) * 0.011
  return {
    color,
    cap,
    size,
    width: size * (0.91 + ((n >>> 4) % 9) * 0.031),
    cut: (n >>> 5) % 7,
    accent: dyes[(n >>> 9) % dyes.length],
    long: !!(face & 4) || face < 8,
  }
}
export function headStyle(face, cut, job, player = false) {
  const east = face < 8,
    woman = !!(face & 4),
    age = face % 4
  const straw = (!east && (job === 4 || job === 'Rope maker')) || job === 'Gardener' || job === 'Farm hand'
  const hat = straw || (cut === 2 && !woman && !player)
  const scarf = east && !woman && !hat
  const veil = !hat && !scarf && ((woman && face !== 12) || (!woman && age === 2))
  const bare = !hat && !scarf && !veil && age === 0
  return { straw, hat, scarf, veil, bare }
}
export function citizen(scene, mats, face, player = false, variation = 0, job = 0, seed = 0) {
  const g = group(scene),
    spine = group(g, 0, 0.88, 0),
    head = group(spine, 0, 0.607, 0)
  const b = new Batch(),
    woman = !!(face & 4),
    east = face < 8,
    age = face % 4
  const { color, cap, size, width, cut, accent, long } = wardrobe(face, variation, player)
  const dark = tint(color, 0.54)
  const textile = mats.textile ?? mats.base
  // Only the player gets wet. Do not darken the shared crowd materials.
  const cloth = { base: player ? textile?.clone() : textile }
  // The individual silhouette reads from behind, down to the length of
  // the cloak, narrow shoulders, hood and a tied headcloth.
  head.scale.set(0.778 + cut * 0.008, 0.889, 0.843)
  const clasp = player ? 0x2ea391 : accent
  const hair = age === 3 ? 0x827065 : face === 12 ? 0x7c321a : east ? 0x25191b : 0x4a281b
  const skin = east
    ? [0xb8734a, 0xb87552, 0xb57042, 0xad6a46][age]
    : [0xe5a473, 0xd28a60, 0xca8663, 0xc38462][age]
  const trim = player ? gold : age % 2 ? 0xe7ba84 : 0xd7ae79

  // A fitted waist, fluted hem, edging, belt, purse and crossed leather strap.
  const hem = long ? -0.67 + cut * 0.019 : -0.23 - cut * 0.039
  // A flared tunic. All rows including the braid use the same pleat phase.
  const pleats = player ? 48 : 24
  const shape = ([x, y, z, k], a, s, c) => {
    const fall = Math.max(0, Math.min(1, (0.08 - y) / (0.08 - hem)))
    const ripple = Math.sin(8 * a + 0.65 * fall) + 0.35 * Math.sin(11 * a - 2 * fall)
    const fold = 1 + 0.045 * ripple * fall + 0.009 * Math.sin(a * 6 + y * 10)
    return [
      x * fold,
      y + 0.009 * fall * Math.cos(4 * a),
      z * 0.767 * fold - 0.018 * fall,
      k * (0.92 + 0.164 * ripple * fall),
    ]
  }
  rings(
    b,
    pleats,
    [
      [hem, 0.328],
      [hem + 0.04, 0.328],
      [hem + 0.118, 0.31],
      [hem * 0.54, 0.279],
      [hem * 0.26, 0.24],
      [0.013, 0.211],
      [0.09, 0.194],
      [0.136, 0.213],
      [0.23, 0.228],
      [0.341, 0.266],
      [0.427, 0.25],
      [0.49, 0.144],
    ],
    color,
    shape,
  )
  for (const [dy, r] of [
    [0.016, 0.332],
    [0.063, 0.327],
  ])
    rings(
      b,
      pleats,
      [
        [hem + dy, r],
        [hem + dy + 0.012, r - 0.002],
      ],
      trim,
      shape,
    )
  if (player || cut % 2 === 0)
    for (let k = 0; k < 16; k++) {
      const a = (k * Math.PI) / 8,
        [x, y, z] = shape(
          [Math.sin(a) * 0.317, hem + 0.104, Math.cos(a) * 0.317, 1],
          a,
          Math.sin(a),
          Math.cos(a),
        )
      b.box(x, y, z, 0.027, 0.03, 0.01, trim, [0, a, 0.785])
    }
  rings(
    b,
    24,
    [
      [-0.006, 0.224, 0.185],
      [0.003, 0.225, 0.185],
      [0.071, 0.218, 0.186],
      [0.077, 0.208, 0.18],
    ],
    shoe,
  )
  b.box(0, 0.04, 0.199, 0.083, 0.067, 0.018, trim)
  b.box(0, 0.04, 0.209, 0.06, 0.044, 0.006, shoe)
  b.rod([-0.038, 0.042, 0.214], [0.009, 0.041, 0.214], 0.006, trim, 6)
  b.ball(-0.214, -0.045, 0.096, 0.14, 0.2, 0.11, 0x804021)
  sheet(
    b,
    2,
    14,
    (u, v) => {
      const x = -0.136 + 0.307 * v + (u - 0.5) * 0.064
      return [
        x,
        0.046 + 0.338 * v,
        0.184 + 0.026 * v - 0.85 * x * x + 0.008 * Math.sin(u * 3.14),
        0.72 + 0.43 * Math.sin(u * 3.14),
      ]
    },
    shoe,
  )
  b.ball(0.061, 0.31, 0.208, 0.055, 0.055, 0.024, gold, null, player ? 12 : 8)
  b.cyl(0, 0.546, 0, 0.087, 0.095, 0.183, tint(skin, 0.76), 18)
  const cape = ([x, y, z, k], a, s, c) => {
    const f = 1 + 0.018 * Math.cos(a * 9 + y * 11)
    return [
      x * f * (1 + 0.092 * s * s),
      y - 0.029 * c + 0.008 * Math.sin(5 * a),
      z * 0.825 * f,
      k * (0.91 + 0.09 * Math.cos(a * 9 + y * 11)),
    ]
  }
  rings(
    b,
    player ? 32 : 24,
    [
      [0.376, 0.286],
      [0.38, 0.311],
      [0.428, 0.306],
      [0.466, 0.27],
      [0.512, 0.191],
      [0.526, 0.161],
      [0.543, 0.17],
      [0.55, 0.144],
      [0.531, 0.089],
    ],
    cap,
    cape,
  )
  for (const [y, r] of [
    [0.391, 0.314],
    [0.418, 0.313],
    [0.507, 0.205],
  ])
    rings(
      b,
      player ? 32 : 24,
      [
        [y, r],
        [y + 0.008, r - (y > 0.5 ? 0.014 : 0.002)],
      ],
      trim,
      cape,
    )
  // Packs and work clothes share a draw call with the tunic. The shape of
  // the load identifies the wearer's occupation even in a rear view.
  const trade = player
    ? job
    : {
        Weaver: 0,
        Draper: 0,
        'Cloth seller': 0,
        Perfumer: 3,
        'Glass seller': 5,
        Grower: 6,
        Baker: 6,
        Clerk: 1,
        Broker: 1,
        Teacher: 1,
        Copyist: 1,
        Factor: 1,
        Apothecary: 3,
        Fishmonger: 8,
        'Soap seller': 6,
        Potter: 3,
        Cobbler: 7,
        Muleteer: 2,
        Scribe: 1,
        'Fish seller': 8,
        'Rope maker': 4,
        Porter: 9,
        Tailor: 7,
        Chandler: 5,
        'Wine seller': 3,
      }[job]
  const loaded = player || cut === 1 || cut === 4 || trade === 9
  // A wrapped sash, turned-back lapels and a fastening at the throat.
  const sash = player ? 0x1f5357 : accent
  rings(
    b,
    28,
    [
      [0.052, 0.218, 0.181],
      [0.064, 0.231, 0.189],
      [0.092, 0.226, 0.182],
      [0.098, 0.223, 0.18],
      [0.119, 0.225, 0.185],
      [0.127, 0.206, 0.165],
    ],
    sash,
    ([x, y, z, k], a, s, c) => [x, y - 0.018 * s + 0.009 * Math.sin(a * 3), z, k],
  )
  for (let d of [-1, 1]) {
    b.rod([d * 0.083, 0.371, 0.194], [0, 0.201, 0.201], 0.01, trim, 6, 0.005)
    b.box(d * 0.123, 0.079, 0.19, 0.028, 0.028, 0.018, trim, [0, 0, 0.785])
  }
  if (!loaded) {
    if (cut === 2 || cut === 3) {
      b.lathe(
        0,
        0,
        -0.159,
        [
          [-0.42, 0.33, -0.106],
          [-0.39, 0.332, -0.105],
          [0.13, 0.24, -0.042],
          [0.4, 0.249],
          [0.462, 0.134],
        ],
        accent,
        18,
        0.43,
        0.09,
      )
      b.lathe(
        0,
        0,
        -0.159,
        [
          [-0.39, 0.335, -0.107],
          [-0.364, 0.332, -0.107],
        ],
        trim,
        18,
        0.445,
        0.09,
      )
    } else {
      b.box(0.124, -0.065, -0.196, 0.218, 0.197, 0.081, shoe, [0, 0, 0.135])
      b.box(0.124, -0.016, -0.244, 0.224, 0.114, 0.024, 0x96562d, [0, 0, 0.135])
      b.ball(0.116, -0.04, -0.263, 0.043, 0.041, 0.022, trim)
      b.rod([-0.127, 0.43, -0.164], [0.13, 0.04, -0.194], 0.029, shoe)
    }
  }
  b.ball(-0.147, 0.411, 0.221, 0.091, 0.091, 0.042, trim, [-0.27, -0.44, 0], player ? 18 : 9)
  b.ball(-0.155, 0.417, 0.237, 0.06, 0.06, 0.028, clasp, [-0.27, -0.44, 0], player ? 16 : 8)
  if (!loaded && !woman && cut % 2 === 1) {
    b.lathe(
      0,
      0,
      -0.135,
      [
        [0.041, 0.112, -0.198],
        [0.181, 0.193, -0.094],
        [0.364, 0.23, -0.054],
        [0.48, 0.167],
      ],
      accent,
      16,
      0.65,
      0.084,
    )
  }
  if (player) {
    b.lathe(
      0,
      0,
      -0.183,
      [
        [-0.317, 0.256, -0.093],
        [-0.05, 0.212, -0.041],
        [0.393, 0.219],
        [0.466, 0.13],
      ],
      dark,
      18,
      0.43,
      0.083,
    )
    for (const dy of [-0.304, -0.27])
      b.lathe(
        0,
        0,
        -0.276,
        [
          [dy, 0.26],
          [dy + 0.016, 0.26],
        ],
        gold,
        18,
        0.44,
        0.073,
      )
  }
  function apron(dye, edge, bib) {
    function cloth(u, v) {
      const t = 2 * u - 1,
        fluting = Math.cos(t * 9 + v) * 0.009
      const x = t * (0.187 - 0.053 * v),
        y = hem + 0.042 + (0.008 - hem) * v + 0.009 * Math.sin(8 * u) * t
      return [x, y, 0.201 + 0.072 * (1 - v) - x * x * 1.36 + fluting, 0.94 + fluting * 15 - 0.09 * v]
    }
    sheet(b, 16, 6, cloth, dye)
    sheet(
      b,
      16,
      1,
      (u, v) => {
        const [x, y, z, k] = cloth(u, 0.066 + v * 0.033)
        return [x, y, z + 0.004, k]
      },
      edge,
    )
    if (bib) {
      sheet(
        b,
        8,
        5,
        (u, v) => {
          const x = (u - 0.5) * (0.283 - 0.103 * v)
          return [
            x,
            0.037 + 0.276 * v + 0.013 * v * (2 * u - 1) ** 2,
            0.225 + 0.011 * v - x * x * 1.18,
            0.97 + 0.08 * Math.sin(12 * u + v),
          ]
        },
        dye,
      )
      for (const d of [-1, 1]) b.rod([d * 0.082, 0.313, 0.233], [d * 0.12, 0.403, 0.148], 0.012, edge, 7)
    }
  }
  if (loaded) {
    for (let d of [-1, 1]) {
      b.rod([d * 0.12, 0.42, -0.182], [d * 0.134, 0.008, -0.204], 0.025, shoe)
      b.rod([d * 0.1, 0.46, -0.166], [d * 0.159, 0.409, -0.292], 0.021, trim)
      b.ball(d * 0.146, 0.411, -0.27, 0.059, 0.056, 0.045, trim)
    }
    if (trade === 0 || trade === 7 || trade === 9) {
      const rolls = trade === 0 ? (player ? 0x233d86 : accent) : trade === 7 ? 0xd8b887 : 0x9c6f40
      // Apron and pair of canvas or silk rolls
      if (trade !== 9) apron(rolls, trim, true)
      for (let k = 0; k < 2; k++) {
        const y = 0.105 + k * 0.186
        b.cyl(0, y, -0.33, 0.105, 0.105, 0.542, k ? rolls : bone, 14, [0, 0, Math.PI / 2])
        for (let d of [-1, 1]) {
          b.cyl(d * 0.149, y, -0.33, 0.11, 0.11, 0.045, shoe, 14, [0, 0, Math.PI / 2])
          b.cyl(d * 0.274, y, -0.33, 0.06, 0.06, 0.017, dark, 10, [0, 0, Math.PI / 2])
        }
      }
      if (trade === 7) b.rod([-0.074, 0.104, 0.219], [0.063, 0.294, 0.221], 0.011, gold)
    } else if (trade === 1) {
      b.box(0, 0.125, -0.327, 0.49, 0.358, 0.146, 0x783622)
      b.box(0, 0.191, -0.403, 0.499, 0.231, 0.045, 0xa25b30)
      for (let d of [-1, 1]) {
        b.cyl(d * 0.107, 0.391, -0.308, 0.074, 0.072, 0.423, bone, 12, [0.112, 0, -d * 0.226])
        b.cyl(d * 0.151, 0.599, -0.283, 0.047, 0.047, 0.017, 0x965428, 10)
        b.box(d * 0.15, 0.147, -0.436, 0.047, 0.286, 0.016, shoe)
        b.box(d * 0.15, 0.129, -0.451, 0.06, 0.062, 0.014, gold)
      }
      b.rod([0.174, 0.02, 0.166], [0.279, 0.342, 0.159], 0.043, 0xb5652c)
      b.rod([0.27, 0.312, 0.16], [0.29, 0.372, 0.16], 0.042, gold)
    } else if (trade === 2) {
      b.ball(0, 0.195, -0.337, 0.456, 0.545, 0.269, 0xa5592d)
      b.cyl(0.097, 0.458, -0.335, 0.059, 0.084, 0.185, shoe, 10, [0, 0, -0.22])
      b.cyl(0.112, 0.534, -0.334, 0.068, 0.065, 0.035, gold)
      for (let d of [-1, 1]) b.rod([0, -0.076, -0.369], [0.204 * d, 0.351, -0.391], 0.019, trim)
      b.cyl(0, 0.164, -0.34, 0.195, 0.19, 0.073, shoe)
    } else if (trade === 4) {
      for (let i = 0; i < 2 + (cut % 3); i++) {
        for (let j = 0; j < 18; j++) {
          const knot = (a) => [Math.cos(a) * 0.207, 0.175 + Math.sin(a) * 0.233, -0.288 - 0.047 * i]
          b.rod(knot(j * 0.3491), knot((j + 1) * 0.3491), 0.033, j % 2 ? 0xf2c37f : 0xd8a465)
        }
      }
      b.box(0, 0.402, -0.343, 0.078, 0.091, 0.185, shoe)
      b.box(0, -0.067, -0.343, 0.078, 0.091, 0.185, shoe)
    } else {
      const basket = trade === 6 || trade === 8
      b.lathe(
        0,
        0,
        -0.356,
        [
          [-0.066, 0],
          [-0.063, 0.159],
          [0.18, 0.244],
          [0.22, 0.243],
          [0.226, 0.218],
          [0.146, 0.2],
          [0.145, 0],
        ],
        0xc58b49,
        18,
        0.72,
        0.043,
      )
      for (let j = 0; j < 6; j++) {
        const r = 0.174 + j * 0.015
        b.lathe(
          0,
          0,
          -0.356,
          [
            [-0.046 + j * 0.049, r],
            [j * 0.049 - 0.032, r],
          ],
          j === 5 ? gold : 0x8d522a,
          18,
          0.739,
        )
      }
      for (let j = -1; j <= 1; j++) {
        const x = j * 0.127,
          y = 0.303 - 0.031 * Math.abs(j)
        if (basket) {
          b.ball(x, y, -0.35, 0.124, 0.311, 0.145, trade === 8 ? 0x7d9eaa : 0xffc566, [0.27, 0, -j * 0.35])
          for (let d of [-1, 1])
            b.ball(x + d * 0.021, y + 0.083, -0.402, 0.063, 0.023, 0.038, bone, [0.27, 0, 0.245])
        } else {
          const glaze = trade === 3 ? [0x874026, 0x50a696, 0xb76438] : [0x2c6ea1, 0x56c1bf, 0x308c98]
          b.lathe(
            x,
            0,
            -0.35,
            [
              [0.18, 0.05],
              [y, 0.077],
              [y + 0.055, 0.067],
              [y + 0.09, 0.027],
              [y + 0.148, 0.027],
              [y + 0.151, 0],
            ],
            glaze[j + 1],
          )
          b.cyl(x, y + 0.144, -0.35, 0.038, 0.036, 0.034, gold)
        }
      }
      if (!basket) b.ball(0.17, 0.119, 0.181, 0.104, 0.125, 0.071, trade === 3 ? 0x198576 : 0x2665a9)
    }
  } else if ([0, 3, 7, 8].includes(trade) || job === 'Gardener') {
    apron(cut % 2 ? 0xb88457 : 0xdbc195, accent, false)
  }
  b.finish(spine, cloth)
  // The hem, its trim and the apron follow the knees. Store one weight
  // per affected vertex and leave all chest details and packs untouched.
  const clothPos = spine.children.find((o) => o.isMesh).geometry.attributes.position
  const hemVertices = []
  for (let i = 0; i < clothPos.count; i++) {
    const y = clothPos.getY(i)
    if (y > -0.145) continue
    const x = clothPos.getX(i),
      z = clothPos.getZ(i)
    hemVertices.push([3 * i, x, y, z, Math.min(1, y / hem) ** 2])
  }
  let lastStep = 0,
    lastBeat = 0,
    lastFlare = 0
  // Taper the temples and jaw. Small changes in cheek width, brow,
  // nose length and eye spacing come from the wearer's fixed traits.
  const { straw, hat, scarf, veil, bare } = headStyle(face, cut, job, player)
  const fitFace = portrait(b, head, mats, {
    skin,
    hair,
    woman,
    age,
    face,
    variation,
    player,
    bare,
    veil,
    seed,
  })
  b.ball(0, 0.254, -0.036, bare ? 0.383 : 0.351, bare ? 0.288 : 0.17, bare ? 0.394 : 0.359, hair, null, 16)
  b.ball(0, 0.129, -0.102, 0.34, 0.319, 0.243, hair, null, 14)
  if (bare) {
    for (let j = 0; j < 9; j++) {
      const a = j * 2.4
      b.ball(
        0.083 * Math.sin(a),
        0.343,
        0.082 * Math.cos(a),
        0.141,
        0.119,
        0.145,
        tint(hair, j % 2 ? 1.24 : 0.98),
      )
    }
  }
  if (!bare) headdress(b, { cap, accent, trim, player, cut, hat, scarf, veil, straw })
  else {
    for (let i = -6; i <= 6; i++) {
      const a = i * 0.321,
        x = 0.162 * Math.sin(a),
        z = 0.152 * Math.cos(a)
      const y = 0.238 + Math.sin(i * 2.34 + cut) * 0.023
      b.ball(x, y, z, 0.094, 0.115, 0.095, tint(hair, 1 + (i % 4) * 0.09), [-0.19, 0, 0.41])
      b.rod([x - 0.016, y + 0.042, z + 0.029], [x + 0.014, y + 0.017, z + 0.043], 0.005, tint(hair, 1.72))
    }
    if (woman) {
      for (let j = 0; j < 9; j++)
        b.ball(
          0.026 * Math.sin(j * 2.5),
          0.218 - 0.045 * j,
          -0.23,
          0.123 - 0.005 * j,
          0.111,
          0.098,
          tint(hair, j % 2 ? 1.49 : 0.96),
          [0, 0, j % 2 ? 0.56 : -0.52],
        )
      b.cyl(0, -0.114, -0.225, 0.056, 0.052, 0.034, gold)
      b.rod([-0.163, 0.249, 0.113], [0.165, 0.249, 0.113], 0.014, accent)
    }
  }
  if (woman) {
    for (let d of [-1, 1]) {
      b.ball(d * 0.195, 0.071, 0.075, 0.03, 0.045, 0.026, gold)
      b.ball(d * 0.195, 0.026, 0.078, 0.034, 0.049, 0.031, player ? 0x49b7be : bone)
    }
  }
  const hairMat = player ? mats.base?.clone() : mats.base
  b.finish(head, player ? { ...mats, base: hairMat } : mats)
  const expression = fitFace()
  const elbows = []
  const legs = [],
    knees = [],
    feet = [],
    arms = []
  for (let d of [-1, 1]) {
    const leg = group(g, d * 0.106, 0.85, 0)
    const hose = long ? dark : cut % 2 ? 0x594239 : accent
    b.cyl(0, -0.218, 0, 0.11, 0.078, 0.415, hose)
    b.finish(leg, mats)
    const knee = group(leg, 0, -0.409, 0)
    knees.push(knee)
    b.ball(0, 0, 0, 0.167, 0.161, 0.168, hose)
    b.cyl(0, -0.145, 0, 0.084, 0.069, 0.29, hose)
    b.cyl(0, -0.168, 0, 0.092, 0.096, 0.054, 0x74472b)
    b.cyl(0, -0.248, 0, 0.083, 0.09, 0.211, shoe)
    for (let k = 0; k < 3; k++)
      b.rod([-0.049, -0.216 - k * 0.032, 0.068], [0.049, -0.232 - k * 0.032, 0.068], 0.007, 0xa37040)
    b.finish(knee, mats)
    const ankle = group(knee, 0, -0.326, 0)
    feet.push(ankle)
    b.local(0, 0.326, 0, 0, () => {
      rings(
        b,
        player ? 14 : 10,
        [
          [-0.427, 0.09, 0.178, 0, 0.071],
          [-0.396, 0.091, 0.174, 0, 0.07],
          [-0.374, 0.09, 0.162, 0, 0.068],
          [-0.353, 0.085, 0.138, 0, 0.053],
          [-0.317, 0.075, 0.087, 0, 0.009],
          [-0.253, 0.076, 0.074],
        ],
        shoe,
      )
      rings(
        b,
        player ? 14 : 10,
        [
          [-0.444, 0, 0],
          [-0.444, 0.091, 0.182, 0, 0.071],
          [-0.431, 0.096, 0.184, 0, 0.071],
          [-0.415, 0.093, 0.183, 0, 0.071],
        ],
        0x351e16,
      )
    })
    b.finish(ankle, mats)
    legs.push(leg)
    const arm = group(spine, d * 0.231, 0.376, 0)
    b.ball(0, -0.064, 0, 0.173, 0.248, 0.191, color)
    b.rod([0, -0.054, 0], [0.064 * d, -0.259, 0], 0.093, color, 9, 0.081)
    b.cyl(0.037 * d, -0.156, 0, 0.103, 0.099, 0.035, cut % 2 ? accent : dark, 12, [0, 0, d * 0.23])
    b.cyl(0.041 * d, -0.182, 0, 0.1, 0.098, 0.012, trim, 12, [0, 0, d * 0.23])
    b.finish(arm, cloth)
    arms.push(arm)
    const elbow = group(arm, 0.06 * d, -0.259, 0)
    b.ball(0, 0, 0, 0.17, 0.17, 0.17, color)
    const sleeve = cut === 5 ? accent : color
    rings(
      b,
      player ? 14 : 10,
      [
        [-0.238, 0.055],
        [-0.221, 0.067],
        [-0.186, 0.068],
        [-0.165, 0.076],
        [-0.144, 0.071],
        [-0.113, 0.085],
        [-0.07, 0.08],
        [-0.024, 0.087],
        [0.006, 0.081],
      ],
      sleeve,
      ([x, y, z, k], a, s, c) => [x, y + 0.005 * Math.cos(4 * a), z, k],
    )
    rings(
      b,
      player ? 16 : 10,
      [
        [-0.253, 0.042, 0.042, 0, 0, 0.45],
        [-0.25, 0.064],
        [-0.24, 0.066],
        [-0.197, 0.069],
        [-0.186, 0.071],
        [-0.18, 0.068],
      ],
      dark,
    )
    for (const y of [-0.19, -0.242])
      rings(
        b,
        player ? 16 : 10,
        [
          [y, y < -0.2 ? 0.067 : 0.072],
          [y + 0.008, y < -0.2 ? 0.068 : 0.073],
        ],
        trim,
      )
    hand(b, d, skin, player)
    b.finish(elbow, cloth)
    elbows.push(elbow)
  }
  g.scale.set(width * 0.928, size, size * 0.956)
  let gait = variation * 3.13,
    stride = 0,
    working = 0,
    talking = 0
  function animate(
    t,
    dt,
    walking,
    sick,
    gesture = 0,
    phase,
    holding = false,
    attention = 0,
    close = true,
    pose,
  ) {
    if (dt === 0 && phase != null) {
      stride = Number(walking)
      working = Number(!walking && gesture === 2)
      talking = Number(!walking && gesture === 1)
    }
    const air = pose?.air ?? 0,
      run = pose?.run ?? 0,
      land = pose?.land ?? 0
    const turnWeight = pose?.turn ?? 0,
      lean = pose?.lean ?? 0,
      impact = pose?.impact ?? 0
    const recoil = (pose?.side ?? 0) * impact,
      lead = pose?.lead ?? 1
    stride += (Number(walking) - stride) * (1 - Math.exp(-dt * 18))
    gait = phase ?? gait + dt * (player ? 14.3 : 7) * stride
    const f = 1 - Math.exp(-dt * 7)
    working += ((!walking && gesture === 2 ? 1 : 0) - working) * f
    talking += ((!walking && gesture === 1 ? 1 : 0) - talking) * f
    const cycle = 3.31 + cut * 0.263 + age * 0.31
    const blinkTime = (t + variation * 1.371 + 1.05) % cycle
    const blink = Math.max(0, 1 - Math.abs(blinkTime - 0.085) * 11.8)
    // A paired conversation has a speaker and a listener. Consecutive
    // neighbours share a clock but take opposite turns.
    const turn = (t + Math.floor((variation - 1) / 2) * 1.31) % 6.6
    const speak =
      Math.min(1, Math.max(0, ((variation % 2 ? 1 : -1) * Math.sin(turn * 0.952) - 0.13) * 3.6)) * talking
    const emphasis = Math.max(0, Math.sin(t * 4.8 + variation)) ** 3
    const nod = emphasis * (talking - speak * 0.55)
    const breath = Math.sin(t * (1.62 + cut * 0.079) + variation)
    const scan = t * 0.92 + variation * 7.3
    const look = Math.tanh(3 * Math.sin(scan)) * 0.63 + 0.29 * Math.sin(scan * 2.7)
    const check = (1 - talking) * (1 - working) * (1 - stride)
    const smile = talking * (0.4 + 0.6 * breath) + (sick ? -0.71 : 0.28 * breath)
    expression(
      t,
      blink,
      look * check + 0.48 * attention,
      nod + speak * emphasis,
      speak * (0.52 + 0.31 * Math.sin(t * 15) + 0.17 * Math.sin(t * 22)),
      smile,
      close,
    )
    // One planted leg carries the pelvis across the body. The free knee
    // folds on the return stroke and tucks higher during a running leap.
    const support = Math.tanh(Math.sin(scan * 0.69) * 2.7) * check
    const climb = pose?.climb ?? 0,
      swim = pose?.swim ?? 0,
      mantle = pose?.mantle ?? 0
    const spring = pose?.launch ?? 0,
      braking = pose?.brake ?? 0
    const descent = Math.max(-1, Math.min(1, -(pose?.vy ?? 0) / 7))
    const gather = air * (1 - descent * descent)
    const power = player ? 0.88 + 0.12 * run : 1
    // Unwind the leading hip on push-off. The trailing leg passes under
    // the pelvis faster than the planted leg travels behind it.
    const cycleWave = player ? Math.sin(gait - 0.135 * Math.sin(2 * gait)) : Math.sin(gait)
    const wave = cycleWave * stride * (1 - air) * power + air * (0.63 - 0.19 * descent) * lead,
      idle = breath
    const beat = Math.cos(gait) * stride * (1 - air)
    const flare = (run * stride + 0.72 * air + 0.35 * land + climb * 0.45) * (1 - (pose?.wet ?? 0) * 0.4)
    const tolerance = player || close || stride < 0.01 ? 0.005 : 0.285
    if (
      Math.abs(wave - lastStep) > tolerance ||
      Math.abs(beat - lastBeat) > tolerance ||
      Math.abs(flare - lastFlare) > tolerance
    ) {
      lastFlare = flare
      lastStep = wave
      lastBeat = beat
      const pos = clothPos.array
      for (const [k, x, y, z, weight] of hemVertices) {
        pos[k] = x - 0.031 * beat * weight
        pos[k + 1] = y + weight * (0.026 * Math.abs(wave) - 0.027 * wave * x + flare * (0.049 + 0.13 * z))
        pos[k + 2] =
          z +
          weight * (0.276 * x * wave + 0.37 * z * Math.abs(wave) + 0.018 * beat + flare * (0.29 * z + 0.025))
      }
      clothPos.needsUpdate = true
    }
    let sole = Infinity
    spine.rotation.z = beat * 0.035 + idle * 0.011 + 0.018 * check * Math.sin(scan * 0.74)
    spine.position.y = 0.88 + idle * 0.006 - 0.011 * beat * beat
    spine.rotation.y = -wave * 0.107 + 0.035 * idle
    spine.rotation.x = (sick ? 0.212 : 0.014) + stride * 0.065
    head.rotation.y =
      check * (0.196 * Math.tanh(2 * Math.sin(scan - 0.27)) + 0.056 * idle) +
      0.07 * idle +
      0.082 * wave +
      attention * 0.67
    head.rotation.z = -0.022 * beat + 0.032 * breath + 0.064 * speak
    head.rotation.x = sick ? 0.181 : 0.027 * idle - stride * 0.064 + nod * 0.144
    const dip = land * 1.07 + 0.32 * impact + 0.51 * braking
    if (player) {
      const rotation = 0.094 * wave * (1 + run * 0.7)
      spine.rotation.y -= rotation
      head.rotation.y += rotation * 0.64
      spine.rotation.x += braking * 0.12 + 0.18 * gather - 0.13 * air * descent
      spine.position.y -= 0.036 * land + 0.032 * braking
      head.rotation.x += 0.25 * air * descent - 0.13 * gather
    }
    if (player && cloth.base && hairMat) {
      const wet = pose?.wet ?? 0
      cloth.base.color.setRGB(1 - 0.54 * wet, 1 - 0.51 * wet, 1 - 0.4 * wet)
      hairMat.color.setScalar(1 - 0.38 * wet)
      cloth.base.roughness = 0.93 - 0.56 * wet
      hairMat.roughness = 0.84 - 0.59 * wet
    }
    // A nearby cat draws the player's eyes down between glances around.
    const watch = (pose?.watch ?? 0) * check * (0.73 + 0.27 * Math.sin(scan * 2.2))
    head.rotation.x += watch * 0.48
    spine.rotation.x += watch * 0.082
    spine.rotation.y += watch * attention * 0.23
    spine.rotation.z += 0.035 * support - turnWeight * 0.21 + recoil * 0.22
    spine.rotation.x += run * 0.176 + lean * 0.155 + air * 0.09 + 0.23 * land - impact * 0.25
    spine.rotation.y += turnWeight * 0.23 + recoil * 0.33 - wave * run * 0.081
    head.rotation.y += turnWeight * 0.39 + recoil * 0.31
    head.rotation.z += turnWeight * 0.09 - recoil * 0.16
    head.rotation.x -= run * 0.136 + lean * 0.091 + air * 0.04 - 0.16 * impact
    for (let j = 0; j < 2; j++) {
      const dir = j ? -1 : 1
      const forward = -dir * wave
      const front = -dir * lead
      const swing = Math.max(0, -dir * beat)
      const idleKnee = 0.24 * Math.max(0, -dir * support)
      let bend =
        0.07 +
        0.083 * stride +
        idleKnee +
        dip +
        swing ** 1.48 * ((long ? 0.671 : 0.904) + run * 0.64) +
        run * 0.16 * (1 - air) +
        air * (0.63 + 0.42 * dir * lead)
      if (player) {
        const catchFoot = Math.max(0, dir * beat)
        bend += 0.29 * catchFoot * catchFoot + swing * run * 0.23
        bend += gather * (0.71 + 0.14 * front) - air * 0.27 * descent
      }
      // The foot rolls over the toe on departure and lands heel first.
      // The ankle cancels shin rotation during the weight-bearing phase.
      const pitch =
        -0.154 * forward + (0.318 + 0.215 * run) * swing * (0.67 - forward) + air * (0.26 + 0.29 * dir * lead)
      const reach =
        ((player ? 0.629 : long ? 0.384 : 0.431) + 0.215 * run + 0.22 * air) * forward +
        (player ? 0.36 * gather + 0.16 * front * air * (1 - descent) + 0.16 * braking : 0)
      const thigh = -reach - 0.46 * bend
      const shin = thigh + bend
      // Move the hip over the planted ankle without moving the sole sideways.
      legs[j].position.x = -dir * 0.106 - 0.029 * support
      if (player) {
        legs[j].position.z = forward * 0.051
        legs[j].rotation.y = -dir * 0.075 - 0.14 * turnWeight
      }
      legs[j].rotation.z = 0.04 * support + air * dir * -0.088
      legs[j].rotation.x = thigh
      knees[j].rotation.x = bend
      feet[j].rotation.x = pitch - shin
      const roll = Math.sin(pitch)
      sole = Math.min(
        sole,
        0.85 -
          0.409 * Math.cos(thigh) -
          0.326 * Math.cos(shin) -
          0.118 * Math.cos(pitch) -
          0.071 * roll -
          0.182 * Math.abs(roll),
      )
    }
    const flight = run * stride * (1 - air) * 0.11 * Math.max(0, Math.abs(wave) - 0.28)
    g.position.y = (-sole * (1 - air) + 0.025 * air + flight) * size - 0.007
    if (player) {
      // Keep the centre of mass steady while the feet exchange support.
      const runningHeight = 0.022 - 0.054 * Math.cos(2 * gait)
      const weight = 0.76 * run * stride * (1 - air) * (1 - Math.min(1, land))
      g.position.y += (runningHeight - g.position.y) * weight
    }
    arms[0].rotation.x = -wave * 0.429 - 0.066 - idle * 0.05
    arms[1].rotation.x = sick ? -1.12 : wave * 0.429 - 0.05 + idle * 0.06
    const pump = run * 0.29 + 0.16 * air
    arms[0].rotation.x -= pump * (wave - 0.36)
    if (!sick) arms[1].rotation.x += pump * (wave + 0.36)
    const measuring = job === 'Scribe' || job === 'Tailor' || job === 'Weaver'
    const rhythm = Math.sin(t * (measuring ? 2.1 : 3.1 + cut * 0.19) + variation)
    const glanceUp = Math.pow(Math.max(0, Math.sin(t * 0.97 + variation)), 4)
    const glance = Math.sin(t * 0.72 + variation)
    for (let j = 0; j < 2; j++) {
      const sign = j === 0 ? -1 : 1
      const motion = working * (0.53 + (measuring ? 0.13 : 0.256) * rhythm * sign)
      elbows[j].rotation.y = sign * (0.31 + idle * 0.07 + talking * 0.48 - 0.2 * working)
      elbows[j].rotation.x =
        -0.21 -
        0.15 * stride +
        idle * 0.085 -
        motion -
        (0.61 + 0.39 * emphasis) * speak * j -
        0.28 * nod * (1 - j)
      arms[j].rotation.z =
        sign * (0.068 + 0.03 * idle + (0.15 + 0.12 * emphasis) * speak * j - 0.158 * working)
      arms[j].rotation.x -= motion + (0.32 + 0.23 * emphasis) * speak * j
      elbows[j].rotation.x -= 0.79 * run + 0.31 * air + 0.43 * impact
      arms[j].rotation.x += 0.22 * land - 0.58 * impact - 0.42 * air
      arms[j].rotation.z += sign * (0.53 * air + 0.14 * run + 0.23 * impact + 0.16 * land) + 0.19 * turnWeight
    }
    head.rotation.x += 0.05 * Math.sin(4 * t + variation) * speak + working * (0.22 - 0.33 * glanceUp)
    head.rotation.y += working * glanceUp * (cut % 2 ? 0.56 : -0.56)
    elbows[1].rotation.z = working * (measuring ? -0.49 : -0.19) + speak * (0.17 + 0.18 * idle)
    elbows[0].rotation.z = working * (measuring ? 0.36 : 0.22)
    spine.rotation.x += working * (0.09 + 0.04 * rhythm)
    spine.rotation.y += talking * 0.14 * idle + working * 0.072 * rhythm
    spine.position.x = 0.029 * beat + 0.033 * glance * (1 - stride)
    spine.position.x += -0.047 * support - 0.058 * recoil + 0.038 * turnWeight
    const shift = check * Math.sin(scan * 0.73)
    spine.rotation.y += 0.103 * shift
    head.rotation.y -= 0.09 * shift
    arms[0].rotation.x -= 0.18 * Math.max(0, shift)
    elbows[0].rotation.x -= 0.36 * Math.max(0, shift)
    if (working > 0) {
      const pull = job === 'Weaver' || job === 'Rope maker'
      const dip = job === 'Chandler' || job === 'Potter'
      const beat = working * Math.sin(t * 2.8 + variation)
      if (pull) {
        elbows[0].rotation.z += beat * 0.43
        elbows[1].rotation.z += beat * 0.43
        spine.rotation.y += 0.17 * beat
      } else if (dip) {
        arms[1].rotation.x -= 0.51 * beat
        elbows[1].rotation.x -= 0.25 * beat
        spine.rotation.x += 0.08 * beat
      } else if (measuring) {
        elbows[1].rotation.y += Math.sin(9 * t) * working * 0.22
        arms[1].rotation.z -= 0.15 * working
      }
    }
    if (sick) elbows[1].rotation.x = -0.973
    if (actor.inspect) {
      const weight = actor.inspect
      const mix = (a, b) => a + (b - a) * weight
      arms[1].rotation.x = mix(arms[1].rotation.x, -0.994)
      arms[1].rotation.z = mix(arms[1].rotation.z, -0.122)
      elbows[1].rotation.x = mix(elbows[1].rotation.x, -1.65 - 0.14 * Math.sin(t * 5))
      elbows[1].rotation.y = mix(elbows[1].rotation.y, -0.46)
      elbows[1].rotation.z = mix(elbows[1].rotation.z, -0.29)
      head.rotation.x += 0.28 * weight
      head.rotation.y += 0.185 * weight
    }
    if (player) {
      for (let j = 0; j < 2; j++) {
        const side = j ? 1 : -1
        arms[j].rotation.y = side * (0.09 * stride + 0.24 * run)
        arms[j].rotation.x +=
          side * 0.18 * wave + 0.55 * spring - 0.51 * gather + 0.27 * air * descent + 0.32 * braking
        arms[j].rotation.z += side * (0.49 * air * Math.max(0, descent) + 0.32 * braking)
        elbows[j].rotation.x -= 0.3 * gather + 0.21 * run * (1 + side * beat)
      }
    }
    if (holding) {
      arms[0].rotation.set(-0.61 + 0.081 * wave, 0, -0.51)
      elbows[0].rotation.set(-0.87 - 0.06 * idle, 0, -0.08)
    }
    if (climb || swim || mantle) {
      const blend = (a, b, x) => a + (b - a) * Math.min(1, x)
      const effort = Math.min(1, (pose.speed ?? 0) / 2.3)
      const stroke = pose.stroke,
        sweep = Math.sin(stroke),
        pull = Math.cos(stroke)
      const reach = climb + mantle
      const pitch = 0.24 + 0.68 * effort + 0.078 * sweep
      const bob = 0.046 * sweep - 0.14 * pose.plunge
      spine.rotation.x = blend(blend(spine.rotation.x, 0.17 + 0.5 * mantle, reach), pitch, swim)
      spine.rotation.z = blend(
        spine.rotation.z,
        climb * 0.07 * Math.sin(pose.rung) + 0.046 * sweep * swim,
        climb + swim,
      )
      spine.rotation.y = blend(spine.rotation.y, climb * 0.11 * Math.cos(pose.rung), climb + swim)
      head.rotation.x = blend(
        blend(head.rotation.x, -0.46 + 0.54 * mantle, reach),
        -pitch + 0.09 * pull,
        swim,
      )
      head.rotation.y *= 1 - Math.max(climb, swim)
      g.position.y = blend(
        blend(g.position.y, 0.024 + 0.022 * Math.sin(2 * pose.rung) - 0.14 * mantle, reach),
        -1.355 + 0.12 * effort + bob,
        swim,
      )
      const paddle = 0.5 + 0.5 * pull
      for (let j = 0; j < 2; j++) {
        const side = j ? 1 : -1
        // Opposite hand and knee advance together, then settle onto a rung.
        // During the planted half of each cycle the hand stays on one
        // rung while the body advances. Solve shoulder and elbow from it.
        const phase = (pose.rung / Math.PI + j) % 2
        const recovery = Math.max(0, phase - 1)
        const pickUp = recovery * recovery * (3 - 2 * recovery)
        const rise = 1 - phase + 2 * pickUp
        const clearance = Math.sin(Math.PI * recovery)
        const dy = 0.051 + rise * 0.32
        const dz = 0.326 - 0.092 * clearance
        const fold = Math.acos(
          Math.min(1, (dy * dy + dz * dz - 0.259 ** 2 - 0.316 ** 2) / (2 * 0.259 * 0.316)),
        )
        const reachAngle =
          Math.atan2(-dz, -dy) + Math.atan2(0.316 * Math.sin(fold), 0.259 + 0.316 * Math.cos(fold))
        arms[j].rotation.x = blend(arms[j].rotation.x, reachAngle - spine.rotation.x + 0.68 * mantle, reach)
        arms[j].rotation.z = blend(arms[j].rotation.z, 0.08 * side, reach)
        elbows[j].rotation.x = blend(elbows[j].rotation.x, -fold, reach)
        elbows[j].rotation.y = blend(elbows[j].rotation.y, 0, reach)
        const knee = 1 - rise
        const drive = Math.max(0, side * Math.sin(pose.rung))
        legs[j].rotation.x = blend(legs[j].rotation.x, -0.63 - 0.84 * knee - 0.17 * drive, reach)
        knees[j].rotation.x = blend(knees[j].rotation.x, 0.72 + 1.18 * knee + 0.2 * drive, reach)
        feet[j].rotation.x = blend(feet[j].rotation.x, -0.13 - 0.31 * knee, reach)
        if (swim) {
          // Reach, scull out to the sides, then fold the elbows in to glide.
          const stretch = 0.53 + effort * 0.47
          arms[j].rotation.x = blend(
            arms[j].rotation.x,
            -1.19 - pitch + stretch * (0.43 * sweep + 0.33),
            swim,
          )
          arms[j].rotation.z = blend(arms[j].rotation.z, side * (0.15 + 1.28 * paddle), swim)
          arms[j].rotation.y = blend(arms[j].rotation.y, -side * (0.64 * paddle), swim)
          elbows[j].rotation.x = blend(elbows[j].rotation.x, -0.22 - 0.69 * (0.5 + 0.5 * sweep), swim)
          legs[j].rotation.x = blend(legs[j].rotation.x, effort * 0.99 + 0.22 * side * sweep, swim)
          knees[j].rotation.x = blend(knees[j].rotation.x, 0.51 - 0.34 * side * pull, swim)
          legs[j].rotation.z = blend(legs[j].rotation.z, side * (0.18 + 0.19 * paddle), swim)
        }
      }
    }
    if (gesture === 3) {
      // The stern oar pivots at the rower's hip. Reach on the return,
      // then let the shoulders turn together on the long stroke.
      const sweep = Math.sin(t * 4)
      spine.rotation.x = 0.13 + 0.08 * Math.cos(t * 4)
      spine.rotation.y = 0.19 * sweep
      head.rotation.y = -0.1 * sweep
      for (let j = 0; j < 2; j++) {
        arms[j].rotation.set(-0.62 - 0.29 * sweep + 0.19 * j, -0.47, -0.18)
        elbows[j].rotation.set(-0.72 + 0.18 * sweep, -0.37, 0.14)
      }
    }
    if (actor.shade) actor.shade.position.y = (0.02 - g.position.y) / size
  }
  const actor = { g, animate, head, spine, skin, color, grip: elbows[0], hand: elbows[1], inspect: 0 }
  return actor
}
