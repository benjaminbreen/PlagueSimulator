import { sweep, rings } from './sculpt.js'
import { Batch, group, tint } from './geometry.js'
import { distance } from './atlas.js'
import { streetLife } from './streetLife.js'
import * as T from 'three'

const ivory = 0xffecd1
const fur = [0x453c3b, 0xab5125, 0xd47f32, 0x93897e, 0xf1d8b4, 0x645047]
export function animals(parent, mats, map, shadow) {
  const life = streetLife(map)
  const rigs = new Map()
  function quadruped(root, a) {
    const b = new Batch(),
      dog = a.kind === 'dog'
    const coat = fur[a.variant],
      cream = a.variant === 3 ? 0xfbf6ea : ivory,
      mark = tint(coat, 0.45)
    const body = group(root, 0, 0.32, 0)
    b.ball(0, 0, 0, 0.304, 0.334, 0.77, coat, null, 16)
    b.ball(0, -0.036, 0.22, 0.275, 0.318, 0.316, cream, null, 14)
    b.ball(0, 0.022, 0.206, 0.317, 0.371, 0.329, coat, null, 14)
    b.ball(0, 0.006, -0.214, 0.332, 0.329, 0.35, coat, null, 14)
    if (dog || a.variant === 4) {
      const patch = dog ? mark : 0x985425
      b.ball(-0.066, 0.044, 0.031, 0.194, 0.259, 0.392, patch, [0.14, 0, 0.18], 14)
      b.ball(0.066, 0.049, -0.147, 0.217, 0.222, 0.369, mark, [-0.19, 0.04, 0], 14)
    } else {
      // Follow the curve of the ribs with tapering tabby stripes.
      for (let k = -2; k <= 2; k++) {
        const z = k * 0.084
        sweep(
          b,
          Array.from({ length: 15 }, (_, i) => {
            const t = (i - 7) * 0.207
            const f = Math.sqrt(1 - (z / 0.385) ** 2)
            return [
              0.15 * f * Math.sin(t),
              0.165 * f * Math.cos(t),
              z + 0.016 * Math.sin(2 * t + k),
              0.003 + 0.015 * Math.cos(t),
              0.97,
            ]
          }),
          mark,
          6,
        )
      }
    }
    b.finish(body, mats, false)
    const head = group(root, 0, 0.534, 0.335)
    if (!dog) {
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
      for (let k = -1; k <= 1; k++) {
        const x = k * 0.052
        sweep(
          b,
          [
            [x, 0.075, 0.165, 0.002],
            [x, 0.109, 0.144, 0.013],
            [x, 0.145, 0.096, 0.018],
            [x, 0.165, 0.027, 0.016],
            [x, 0.158, -0.053, 0.006],
          ],
          mark,
          7,
        )
      }
    } else {
      b.ball(0, 0.002, 0.002, 0.354, 0.36, 0.367, coat, null, 16)
      b.ball(0, -0.059, 0.146, 0.221, 0.175, 0.285, cream, [0.19, 0, 0], 14)
      b.ball(0, -0.031, 0.269, 0.104, 0.067, 0.064, 0x2c201d, null, 10)
      b.ball(0, -0.125, 0.208, 0.076, 0.091, 0.112, 0xcc7369, [0.41, 0, 0], 10)
      for (const s of [-1, 1]) {
        b.ball(0.078 * s, 0.041, 0.144, 0.12, 0.15, 0.078, mark, [0, 0.41 * s, 0.17 * s], 14)
        b.ball(0.086 * s, 0.056, 0.176, 0.043, 0.046, 0.029, 0x211b19, null, 10)
        b.ball(0.085 * s - 0.004, 0.063, 0.19, 0.013, 0.013, 0.01, cream, null, 7)
        b.ball(0.091 * s, 0.1, 0.149, 0.078, 0.027, 0.037, cream, [0, 0.35 * s, -0.19 * s], 10)
        sweep(
          b,
          [
            [0.11 * s, 0.086, 0, 0.055],
            [0.163 * s, 0.1, -0.021, 0.074],
            [0.181 * s, 0.038, -0.058, 0.079],
            [0.191 * s, -0.063, -0.107, 0.066],
            [0.186 * s, -0.118, -0.14, 0.023],
          ],
          mark,
          10,
          [1, 0, 0],
        )
      }
      b.cyl(0, -0.141, -0.039, 0.153, 0.162, 0.05, a.variant % 2 ? 0x326961 : 0x8b2923, 16, [0.49, 0, 0])
    }
    b.finish(head, mats, true)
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
    for (const side of [-1, 1])
      for (const end of [-1, 1]) {
        const leg = group(root, 0.091 * side, 0.274, 0.239 * end)
        b.ball(0, -0.025, 0, 0.128, 0.213, 0.159, coat, null, 10)
        b.cyl(0, -0.121, 0, 0.058, 0.037, 0.246, coat, 10)
        b.cyl(0, -0.207, 0, 0.043, 0.044, 0.067, cream, 10)
        b.ball(0, -0.231, 0.025, 0.103, 0.089, 0.151, cream, null, 10)
        b.finish(leg, mats, false)
        paws.push({ leg, side, end })
      }
    const scale = (dog ? 1.32 : 1) * a.size
    root.scale.set(scale, scale, scale)
    const shade = shadow(root, 0, 0, 0.747, 0.964)
    return () => {
      const { time: t, sitting: s, phase, look, speed } = a
      const walk = Math.min(1, speed * 1.54)
      const dash = Math.min(1, Math.max(0, (speed - 2) * 0.41))
      const bob = (0.018 + 0.035 * dash) * walk * Math.sin(phase * 2) + 0.006 * Math.cos(t * 3)
      const attentive = a === life.follower || a.pet > 0
      body.position.y = 0.32 + 0.018 * s + bob
      body.rotation.x = -0.62 * s + dash * 0.116 * Math.sin(phase)
      head.position.set(0, 0.533 + 0.13 * s + 0.53 * bob, 0.337 - 0.105 * s)
      head.rotation.y = look + 0.123 * Math.sin(t * 2.1) * (1 - 0.66 * walk)
      head.rotation.x = 0.12 * walk + (1 - walk) * (0.14 * Math.sin(t * 1.54) - (attentive ? 0.48 : 0.07))
      head.rotation.z = (attentive ? 0.17 : 0.061) * Math.sin(2.15 * t) * (1 - walk)
      tail.position.y = 0.37 - 0.206 * s
      tail.rotation.x = -0.76 * s - 0.63 * dash - (dog ? 0.52 : 0.09)
      tail.rotation.z = Math.sin(t * (dog ? 10 : 3.14)) * (dog ? 0.66 : 0.29) + s * 1.08
      shade.scale.x = 0.747 - 0.084 * s
      for (const { leg, side, end } of paws) {
        const step = phase + (side * end > 0 ? Math.PI : 0) + end * 0.27 + side * dash * 1.05
        const pitch = Math.sin(step) * walk * (0.55 + 0.23 * dash)
        const fold = end < 0 ? s : 0
        leg.rotation.x = pitch - 0.75 * fold
        leg.position.z = end * 0.234 + 0.102 * fold - 0.07 * s
        leg.position.y =
          0.231 * Math.cos(leg.rotation.x) +
          0.025 * Math.sin(leg.rotation.x) +
          0.044 +
          (0.055 + 0.038 * dash) * Math.max(0, Math.cos(step)) * walk
      }
    }
  }
  function hen(root, a) {
    const b = new Batch(),
      color = [0xc0723c, 0xffeecf, 0x9f4a25, 0x3e3835, 0xc6a883, 0x977449][a.variant]
    const body = group(root, 0, 0.292, 0)
    b.ball(0, 0, 0, 0.41, 0.41, 0.585, color, [-0.21, 0, 0], 14)
    const feet = [],
      wings = []
    for (const s of [-1, 1]) {
      for (let j = 0; j < 3; j++)
        b.oval(
          s * (0.029 + 0.034 * j),
          0.18 - 0.031 * j,
          -0.251 - j * 0.012,
          0.098,
          0.41,
          0.142,
          j === 1 ? 0x3c4540 : 0x755036,
          [-0.58, 0, s * 0.21],
        )
      const foot = group(root, s * 0.078, 0.127, 0)
      const part = new Batch()
      part.cyl(0, -0.045, 0, 0.017, 0.021, 0.144, 0xe79432, 6)
      for (let k = -1; k <= 1; k++) part.rod([0, -0.113, 0], [k * 0.037, -0.122, 0.068], 0.01, 0xef9e37, 5)
      part.finish(foot, mats, false)
      feet.push(foot)
      const wing = group(body, 0.17 * s, 0.061, -0.04)
      part.oval(s * 0.017, -0.043, 0, 0.162, 0.243, 0.405, tint(color, 0.87), [0.26, 0, 0])
      for (let j = -1; j <= 1; j++)
        part.oval(
          0.052 * s,
          -0.056 + j * 0.038,
          -0.102 + j * 0.036,
          0.061,
          0.068,
          0.265,
          tint(color, 0.67 + j * 0.12),
          [-0.184, 0, 0],
        )
      part.finish(wing, mats, false)
      wings.push(wing)
    }
    b.finish(body, mats, true)
    const neck = group(body, 0, 0.04, 0.222)
    b.ball(0, 0.144, 0, 0.225, 0.417, 0.25, color, null, 12)
    for (let k = -1; k <= 1; k++)
      b.ball(0, 0.347 - k * k * 0.026, 0.022 + k * 0.059, 0.068, 0.145, 0.083, 0xc83323)
    for (let s of [-1, 1]) {
      b.ball(s * 0.095, 0.211, 0.082, 0.042, 0.042, 0.042, 0x291b20)
      b.ball(s * 0.029, 0.09, 0.12, 0.06, 0.135, 0.062, 0xb8341f)
    }
    b.cyl(0, 0.151, 0.167, 0.017, 0.077, 0.151, 0xf0a949, 5, [1.57, 0, 0])
    b.finish(neck, mats, true)
    shadow(root, 0, 0, 0.65, 0.76)
    root.scale.setScalar(0.84 * a.size)
    return () => {
      const walk = Math.min(1, a.speed * 2),
        flap = Math.max(0, Math.min(1, (a.speed - 1) * 0.61))
      neck.rotation.x =
        walk * (0.49 + Math.sin(a.phase) * 0.23) +
        (1 - walk) * (0.15 + Math.max(0, Math.sin(a.time * 5.1)) ** 2 * 1.67)
      neck.rotation.y = a.look * 0.47
      body.position.y = 0.292 + 0.023 * walk * Math.sin(a.phase * 2) + 0.077 * flap
      for (let j = 0; j < 2; j++) {
        const step = Math.sin(a.phase) * walk * (j ? 1 : -1)
        feet[j].rotation.x = step * 0.65
        wings[j].rotation.z = (j ? 1 : -1) * flap * (1.04 + 0.78 * Math.sin(a.time * 34))
      }
    }
  }

  const heart = new T.Shape()
  heart.moveTo(0, -0.11)
  heart.bezierCurveTo(-0.24, 0.052, -0.084, 0.181, 0, 0.079)
  heart.bezierCurveTo(0.084, 0.181, 0.24, 0.052, 0, -0.11)
  const sign = new T.Mesh(
    new T.ShapeGeometry(heart),
    new T.MeshBasicMaterial({ color: 0xff7b5b, side: T.DoubleSide, transparent: true, depthWrite: false }),
  )
  sign.visible = false
  parent.add(sign)
  let mark = null
  function greet(a) {
    mark = a
    a.pet = 1
  }
  function update(dt, player, speed, people, camera, height) {
    const was = life.follower
    life.update(dt, player, speed, people)
    if (life.follower && life.follower !== was) greet(life.follower)
    for (const a of life.animals) {
      let rig = rigs.get(a)
      const visible = distance(player, a.p) < (rig?.root.visible ? 38 : 33) || a === life.follower
      if (!visible) {
        if (rig) rig.root.visible = false
        continue
      }
      if (!rig) {
        const root = group(parent)
        rig = { root, animate: a.kind === 'hen' ? hen(root, a) : quadruped(root, a) }
        rigs.set(a, rig)
      }
      rig.root.visible = true
      rig.root.position.set(a.p[0], height(a.p), a.p[1])
      rig.root.rotation.y = a.angle
      rig.animate()
    }
    sign.visible = !!mark
    if (mark) {
      mark.pet = Math.max(0, mark.pet - dt)
      sign.position.set(mark.p[0], height(mark.p) + 1.52 - 0.52 * mark.pet, mark.p[1])
      sign.quaternion.copy(camera.quaternion)
      sign.material.opacity = Math.min(1, mark.pet * 3)
      sign.scale.setScalar(0.72 + 0.41 * Math.sin(mark.pet * Math.PI))
      if (!mark.pet) mark = null
    }
  }
  function select(player, project, height, x, y) {
    let best = Infinity,
      chosen = null
    for (const a of life.animals) {
      if (a.kind !== 'cat' || distance(player, a.p) > 9 || !map.walk.line(player, a.p)) continue
      const [u, v, z] = project(a.p[0], height(a.p) + 0.38, a.p[1])
      if (z < 0 || z > 1) continue
      const radius = Math.min(77, Math.max(13, Math.abs(v - project(a.p[0], height(a.p), a.p[1])[1]) * 1.18))
      const gap = Math.hypot(u - x, v - y)
      if (gap < radius && gap < best) {
        best = gap
        chosen = a
      }
    }
    return chosen
  }
  return { update, select, greet, life, active: () => !!mark || !!life.follower?.path.length }
}
