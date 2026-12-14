import { sweep, rings } from './sculpt.js'
import { Batch, group } from './geometry.js'
import { distance } from './atlas.js'
import { random, pick } from './simulation.js'

// A short walk along one lane keeps each animal near its own stall or yard.
export function animals(parent, mats, map, shadow) {
  const rand = random(map.seed + 918),
    flock = []
  function cat(root) {
    const b = new Batch()
    const coat = pick(rand, [0x3b3331, 0xb96126, 0xc68650, 0x6c6460]),
      cream = 0xffefd3
    b.ball(0, 0.31, 0, 0.301, 0.34, 0.78, coat, null, 14)
    b.ball(0, 0.279, 0.22, 0.278, 0.31, 0.31, cream, null, 12)
    b.finish(root, mats, false)
    const head = group(root, 0, 0.534, 0.335)
    b.ball(0, 0, 0, 0.393, 0.356, 0.373, coat, null, 16)
    for (let s of [-1, 1]) {
      rings(
        b,
        10,
        [
          [0.081, 0.087, 0.065, 0.107 * s, -0.022, 0.67],
          [0.157, 0.067, 0.04, 0.115 * s, -0.031],
          [0.207, 0.042, 0.025, 0.134 * s, -0.024],
          [0.251, 0.009, 0.008, 0.147 * s, -0.012],
          [0.255, 0, 0, 0.147 * s, -0.01],
        ],
        coat,
      )
      b.ball(0.123 * s, 0.176, 0.003, 0.061, 0.107, 0.016, 0xb47868, [0.04, 0, -s * 0.33])
      b.ball(0.077 * s, 0.041, 0.165, 0.054, 0.055, 0.022, 0xa5b574, [0, 0.37 * s, 0.19 * s], 10)
      b.ball(0.077 * s, 0.042, 0.172, 0.021, 0.05, 0.014, 0x17101a, [0, 0.37 * s, 0])
      b.ball(0.075 * s - 0.006, 0.052, 0.18, 0.011, 0.011, 0.01, cream, null, 6)
      b.ball(s * 0.048, -0.038, 0.171, 0.128, 0.112, 0.112, cream, null, 12)
      for (let i = 0; i < 3; i++)
        b.rod(
          [s * 0.065, -0.04 + i * 0.012, 0.213],
          [s * (0.227 - i * 0.017), -0.081 + i * 0.046, 0.237],
          0.0024,
          cream,
          4,
          0.0006,
        )
    }
    b.ball(0, -0.003, 0.221, 0.044, 0.031, 0.023, 0x854232, null, 10)
    b.finish(head, mats, false)
    const tail = group(root, 0, 0.37, -0.329)
    const arc = [
      [0, 0, 0, 0.058],
      [0, 0.074, -0.086, 0.055],
      [0, 0.185, -0.164, 0.051],
      [0, 0.29, -0.204, 0.049, 0.75],
      [0, 0.349, -0.216, 0.047, 1.1],
      [0, 0.421, -0.221, 0.046, 0.63],
      [0, 0.487, -0.218, 0.045],
      [0, 0.541, -0.214, 0.044, 0.64],
      [0, 0.595, -0.2, 0.043],
      [0, 0.652, -0.177, 0.042, 0.78],
      [0, 0.681, -0.148, 0.041],
    ]
    sweep(b, arc.slice(0, -1), coat, 10)
    sweep(
      b,
      [
        arc.at(-2),
        arc.at(-1),
        [0, 0.704, -0.112, 0.04],
        [0, 0.709, -0.069, 0.038],
        [0, 0.702, -0.036, 0.033],
        [0, 0.692, -0.017, 0.022],
        [0, 0.688, -0.008, 0.002],
      ],
      cream,
      10,
    )
    b.finish(tail, mats, false)
    const paws = []
    for (let i of [-1, 1]) {
      for (let s of [-1, 1]) {
        const leg = group(root, 0, 0.249, 0.247 * s)
        b.cyl(0.088 * i * s, -0.097, 0, 0.062, 0.049, 0.24, coat, 9)
        b.ball(0.088 * i * s, -0.19, 0.03, 0.112, 0.111, 0.179, cream)
        b.finish(leg, mats, false)
        paws.push({ leg, i })
      }
    }
    return (t, moving) => {
      head.rotation.y = Math.sin(t * 2.44) * (moving ? 0.164 : 0.73)
      head.rotation.x = moving ? 0.156 : Math.sin(t * 1.54) * 0.29
      tail.rotation.z = Math.sin(t * 3.23) * 0.41
      for (const { leg, i } of paws) {
        const pitch = moving ? Math.sin(t * 12) * i * 0.53 : 0
        leg.rotation.x = pitch
        leg.position.y =
          0.19 * Math.cos(pitch) +
          0.03 * Math.sin(pitch) +
          0.054 +
          (moving ? 0.051 * Math.max(0, Math.cos(t * 12) * i) : 0)
      }
    }
  }
  function hen(root) {
    const b = new Batch()
    const color = pick(rand, [0xc0723c, 0xffeecf, 0xa8592c])
    b.ball(0, 0.287, 0, 0.411, 0.437, 0.59, color)
    for (let s of [-1, 1]) {
      b.oval(0.18 * s, 0.331, -0.024, 0.179, 0.26, 0.436, color, [0.3, 0, 0])
      b.cyl(s * 0.078, 0.078, 0, 0.019, 0.022, 0.183, 0xe79432, 5)
      b.oval(s * 0.051, 0.461, -0.256, 0.175, 0.434, 0.19, 0x4d4030, [-0.59, 0, 0])
    }
    b.finish(root, mats, false)
    const neck = group(root, 0, 0.34, 0.222)
    b.ball(0, 0.144, 0, 0.225, 0.417, 0.25, color)
    b.ball(0, 0.355, 0.03, 0.111, 0.16, 0.214, 0xb63120)
    for (let s of [-1, 1]) b.ball(s * 0.095, 0.211, 0.082, 0.042, 0.042, 0.042, 0x291b20)
    b.cyl(0, 0.124, 0.162, 0.017, 0.077, 0.151, 0xf0a949, 5, [1.57, 0, 0])
    b.finish(neck, mats, false)
    return (t, moving) => {
      neck.rotation.x = moving
        ? 0.49 + Math.sin(t * 13) * 0.23
        : 0.15 + Math.max(0, Math.sin(t * 5.1)) ** 2 * 1.69
    }
  }
  for (const id of [2, 3, 5, 9, 14, map.ruralStart + 1, map.ruralStart + 3, map.ruralStart + 5]) {
    const s = map.stops[id],
      home = [s[1], s[2]],
      yard = map.field(home)
    const paths = map.edges.filter((e) => !e.bridge && (distance(e.a, home) < 1 || distance(e.b, home) < 1))
    if (!paths.length) continue
    for (let i = 0; i < (yard ? 4 : 1); i++) {
      const e = pick(rand, paths)
      const root = group(parent)
      const henhouse = yard && i > 0
      const animate = henhouse ? hen(root) : cat(root)
      shadow(root, 0, 0, 0.745, 0.912)
      const [p, q] = distance(e.a, home) < 1 ? [e.a, e.b] : [e.b, e.a]
      const a = Math.atan2(q[0] - p[0], q[1] - p[1])
      flock.push({
        root,
        p,
        a,
        d: Math.min(10, e.d),
        side: (i % 2 ? -1 : 1) * e.r * (0.51 + rand() * 0.29),
        phase: rand() * 35,
        animate,
      })
    }
  }
  return (time, player) => {
    for (let v of flock) {
      const o = v.root
      const t = time + v.phase,
        cycle = t % 24,
        back = cycle >= 12,
        walk = Math.min(1, (cycle % 12) * 0.158)
      const along = v.d * (0.14 + 0.72 * (back ? 1 - walk : walk))
      const side = v.side + 0.12 * Math.sin(time * 2)
      const x = v.p[0] + along * Math.sin(v.a) + side * Math.cos(v.a),
        z = v.p[1] + along * Math.cos(v.a) - side * Math.sin(v.a)
      o.visible = Math.hypot(x - player[0], z - player[1]) < (o.visible ? 46 : 40)
      if (!o.visible) continue
      const moving = walk < 1
      o.position.set(x, 0, z)
      o.rotation.y = v.a + (back ? Math.PI : 0)
      v.animate(t, moving)
    }
  }
}
