import * as T from 'three'
import { Batch, group, tau, vec } from './geometry.js'

// Water leaves the spout horizontally and breaks into droplets near the basin.
export function fountain(scene, soft) {
  const n = 360,
    spray = new T.BufferGeometry()
  const xyz = new T.BufferAttribute(new Float32Array(n * 3), 3)
  spray.setAttribute('position', xyz)
  const drops = new T.Points(
    spray,
    new T.PointsMaterial({ color: 0xb4f8ff, transparent: true, map: soft, size: 0.059, depthWrite: false }),
  )
  scene.add(drops)
  drops.frustumCulled = false
  return (t) => {
    for (let i = 0; i < n; i++) {
      const a = ((i % 12) * tau) / 12 + Math.sin(i * 7 + t * 4.2) * 0.009
      const f = (t * 2.47 + i * 0.4367) % 1
      const r = 0.52 + 0.333 * f
      xyz.setXYZ(
        i,
        r * Math.cos(a),
        1.57 + 0.13 * f - 0.85 * f * f + Math.sin(2 * i + t * 9) * f * 0.024,
        r * Math.sin(a) - 0.842,
      )
    }
    xyz.needsUpdate = true
  }
}
// The small flock scatters when approached and settles a little farther along.
export function pigeons(scene, mats, rand, shadow) {
  const flock = []
  for (let i = 0; i < 7; i++) {
    const bird = group(scene),
      body = group(bird, 0, 0.17, 0),
      b = new Batch()
    const feather = i === 1 ? 0xffefd6 : 0x727385
    b.ball(0, 0, 0, 0.225, 0.235, 0.396, feather, [-0.31, 0, 0], 10)
    b.ball(0, 0.087, 0.102, 0.145, 0.179, 0.158, 0x435b5a, [-0.55, 0, 0])
    b.ball(0, 0.153, 0.141, 0.138, 0.145, 0.151, 0x354953, null, 10)
    b.rod([0, 0.146, 0.189], [0, 0.116, 0.274], 0.025, 0xc78943, 6, 0.003)
    b.ball(0, 0.023, -0.21, 0.131, 0.035, 0.249, 0x474657, [0.19, 0, 0])
    for (const d of [-1, 1]) {
      b.ball(d * 0.062, 0.169, 0.16, 0.019, 0.021, 0.025, 0x1b1313, null, 6)
      b.rod([d * 0.04, -0.065, 0], [d * 0.043, -0.164, 0.02], 0.01, 0xcb6758, 5)
      b.rod([d * 0.043, -0.164, 0.02], [d * 0.06, -0.168, 0.074], 0.009, 0xef8e67, 4, 0.002)
    }
    b.finish(body, mats)
    const wings = []
    for (const d of [-1, 1]) {
      const wing = group(body, 0.082 * d, 0.066, 0.034)
      b.ball(0.156 * d, 0, -0.075, 0.372, 0.072, 0.246, feather)
      b.ball(0.219 * d, 0, -0.148, 0.244, 0.049, 0.137, 0x494d5c)
      b.finish(wing, mats)
      wings.push(wing)
    }
    shadow(bird, 0, 0, 0.53, 0.44)
    bird.position.set((i % 2 ? 1 : -1) * (4 + rand() * 3), 0, rand() * 2 + 2)
    bird.rotation.y = rand() * tau
    flock.push({ bird, body, wings, f: 0 })
  }
  return (time, dt, player) => {
    for (let [i, p] of flock.entries()) {
      const { bird, body, wings } = p
      const v = bird.position,
        t = time * 4 + i * 32
      if (!p.f && player && Math.hypot(player[0] - v.x, player[1] - v.z) < 1.62) {
        p.f = 0.001
        p.origin = v.clone()
        p.goal = vec(v.x > 0 ? -4 - rand() * 3.5 : 4 + rand() * 5, 0, rand() * 3 + 1)
        bird.rotation.y = Math.atan2(p.goal.x - v.x, p.goal.z - v.z)
      }
      if (p.f) {
        p.f = Math.min(1, p.f + dt * 0.47)
        v.lerpVectors(p.origin, p.goal, p.f)
        body.rotation.x = 0
        body.position.y = 0.17 + Math.sin(Math.PI * p.f) * 2.6
        if (p.f === 1) p.f = 0
      } else {
        body.rotation.x = Math.max(0, Math.cos(t)) * 0.59
        bird.rotation.y += Math.sin(t * 0.32) * dt * 0.54
      }
      // Fold along the back while perched. Unfold during the first wing beat.
      const spread = p.f ? Math.min(1, p.f * 13, (1 - p.f) * 13) : 0
      for (let j = 0; j < 2; j++) {
        const dir = j ? 1 : -1,
          wing = wings[j]
        wing.scale.x = 0.81 + spread * 0.19
        wing.rotation.set(
          0,
          dir * 1.38 * (1 - spread),
          dir * (spread * Math.sin(t * 11) - 0.28 * (1 - spread)),
          'ZYX',
        )
        wing.position.x = dir * (0.08 + 0.058 * (1 - spread))
        wing.position.z = 0.041 + (1 - spread) * 0.036
      }
    }
  }
}

// Slanted streaks share one dynamic buffer. The whole shower switches off
// during clear spells and in the population view.
export function shower(scene, random) {
  const count = 970
  const geo = new T.BufferGeometry()
  const data = new T.BufferAttribute(new Float32Array(count * 6), 3).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position', data)
  const lines = new T.LineSegments(
    geo,
    new T.LineBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.24, depthWrite: false }),
  )
  lines.frustumCulled = false
  scene.add(lines)
  const drops = Array.from({ length: count }, () => [
    random() * 39 - 20,
    random() * 12,
    random() * 22 - 7,
    random() * 4 + 9,
  ])
  return (time, wet, center) => {
    lines.position.set(center[0], 0, center[1])
    lines.visible = wet > 0.02
    if (!lines.visible) return
    lines.material.opacity = wet * 0.27
    drops.forEach(([x, y, z, v], i) => {
      const h = 12 - ((time * v + y) % 12)
      data.setXYZ(i * 2, x - h * 0.173, h, z)
      data.setXYZ(i * 2 + 1, x - h * 0.173 - 0.048, h + v * 0.023, z - 0.023)
    })
    data.needsUpdate = true
  }
}

// A short-lived spray of grit under the boots. The whole pool is one draw.
export function scuffs(parent, soft) {
  const count = 32
  const points = new T.BufferGeometry(),
    pos = new T.BufferAttribute(new Float32Array(count * 3), 3)
  pos.setUsage(T.DynamicDrawUsage)
  points.setAttribute('position', pos)
  const material = new T.PointsMaterial({
    size: 0.158,
    color: 0xf6d39c,
    map: soft,
    transparent: true,
    depthWrite: false,
    opacity: 0.43,
  })
  const cloud = new T.Points(points, material)
  cloud.frustumCulled = false
  parent.add(cloud)
  const pool = Array.from({ length: count }, () => ({ age: 0 }))
  let serial = 0
  return (pose, p, y, yaw, active, wet) => {
    const n = !active || wet > 0.3 ? 0 : pose.landed ? 14 : pose.step && pose.run > 0.55 ? 4 : 0
    for (let i = 0; i < n; i++) {
      const angle = ++serial * 2.39996
      const side = pose.steps % 2 ? 1 : -1
      const u = pool[serial % count]
      u.x = p[0] + 0.096 * Math.cos(angle) + 0.103 * side * Math.cos(yaw)
      u.y = y + 0.062
      u.z = p[1] + 0.106 * Math.sin(angle) - 0.103 * side * Math.sin(yaw)
      u.vx = Math.cos(angle) * 1.16 - 0.6 * Math.sin(yaw)
      u.vz = Math.sin(angle) * 1.16 - 0.6 * Math.cos(yaw)
      u.vy = 0.37 + 0.44 * Math.sin(angle * 4)
      u.age = pose.clock
      u.life = 0.19 + 0.071 * Math.cos(angle * 5)
    }
    let j = 0
    for (const u of pool) {
      const t = pose.clock - u.age
      if (!u.life || t > u.life) continue
      pos.setXYZ(j++, u.x + u.vx * t, u.y + t * (u.vy - 3.51 * t), u.z + u.vz * t)
    }
    cloud.visible = !!j
    if (j) {
      points.setDrawRange(0, j)
      pos.needsUpdate = true
    }
  }
}
