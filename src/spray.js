import * as T from 'three'

// Pools stay in world space. A trail of rings and a single batch of
// ballistic beads cover dives, swimming and runoff from the player's rig.
export function spray(scene, hero) {
  const drops = new T.InstancedMesh(
    new T.SphereGeometry(1, 6, 4),
    new T.MeshBasicMaterial({
      color: 0xc9f4ff,
      transparent: true,
      depthWrite: false,
      opacity: 0.83,
    }),
    112,
  )
  const foam = new T.RingGeometry(0.967, 1, 96)
  const vertices = foam.attributes.position
  for (let i = 0; i < vertices.count; i++) {
    const a = (2 * Math.PI * (i % 97)) / 96
    const scale = 1 + 0.014 * Math.sin(9 * a) + 0.022 * Math.cos(16 * a) + 0.009 * Math.sin(37 * a)
    vertices.setXY(i, vertices.getX(i) * scale, vertices.getY(i) * scale)
  }
  foam.rotateX(-Math.PI / 2)
  const ripples = new T.InstancedMesh(
    foam,
    new T.MeshBasicMaterial({
      color: 0xbef5f8,
      transparent: true,
      depthWrite: false,
      opacity: 0.35,
      blending: T.AdditiveBlending,
    }),
    18,
  )
  const tmp = new T.Object3D()
  const beads = Array.from({ length: drops.count }, () => ({ end: 0 }))
  const rings = Array.from({ length: ripples.count }, () => ({ end: 0 }))
  let serial = 0,
    crest = 0,
    lastWake = 0,
    lastDrop = 0,
    lastClock = -1
  for (const mesh of [drops, ripples]) {
    scene.add(mesh)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled = false
    mesh.visible = false
  }
  const point = new T.Vector3(),
    tint = new T.Color()
  function ring(t, x, y, z, size, life) {
    Object.assign(rings[crest++ % rings.length], { x, y, z, size, life, end: t + life })
  }
  function launch(t, x, y, z, ground, force, spread) {
    const a = ++serial * 2.39996
    const speed = spread * (0.74 + 0.26 * Math.sin(13.8 * serial))
    const vy = force * (0.7 + 0.3 * Math.sin(8.4 * serial))
    const life = (vy + Math.sqrt(vy * vy + 20 * Math.max(0, y - ground))) / 10
    const bead = beads[serial % beads.length]
    Object.assign(bead, {
      t,
      x,
      y,
      z,
      vy,
      vx: Math.sin(a) * speed,
      vz: Math.cos(a) * speed,
      r: force ? 0.007 + 0.013 * Math.abs(Math.sin(a * 7)) : 0.012,
      end: t + life,
    })
  }
  function clear() {
    for (const u of beads) u.end = 0
    for (const r of rings) r.end = 0
    drops.visible = ripples.visible = false
  }
  function update(s, p, first) {
    const t = s.clock,
      [x, z] = p,
      y = s.base
    if (t !== lastClock && (s.wet || s.swim)) {
      if (s.splash) {
        for (let j = 0; j < 79; j++) launch(t, x, y + 0.05, z, y, 5.4, 2.47)
        ring(t, x, y, z, 2.72, 1.4)
        ring(t, x, y, z, 1.78, 1.08)
      }
      if (s.swim && !s.haul) {
        if (t - lastWake > (s.speed > 0.35 ? 0.185 : 0.76)) {
          lastWake = t
          ring(t, x, y, z, 0.94 + s.speed * 0.073, 0.94)
        }
        if (s.step)
          for (const sign of [-1, 1]) {
            const theta = hero.g.rotation.y
            const u = x + 0.58 * Math.sin(theta) + 0.48 * sign * Math.cos(theta)
            const v = z + 0.58 * Math.cos(theta) - 0.48 * sign * Math.sin(theta)
            for (let i = 0; i < 9; i++) launch(t, u, y + 0.042, v, y, 1.91, 1.18)
            ring(t, u, y, v, 0.72, 0.6)
          }
      } else if (s.wet > 0 && !first && t - lastDrop > 0.043 / Math.max(s.wet, 0.03)) {
        lastDrop = t
        const side = serial % 2 ? 1 : -1
        const part = serial % 5
        const joint = part < 2 ? hero.head : part === 2 ? hero.spine : part === 3 ? hero.grip : hero.hand
        if (part < 2) point.set(side * 0.21, 0.09, -0.16)
        else if (part === 2) point.set(side * 0.23, -0.34, -0.21)
        else point.set(side * 0.04, -0.28, 0.025)
        joint.localToWorld(point)
        launch(t, point.x, point.y, point.z, y, 0, 0.26)
      }
      lastClock = t
    }
    if (!s.wet && !drops.visible && !ripples.visible) return
    let n = 0
    for (const u of beads) {
      if (t >= u.end) continue
      const age = t - u.t
      tmp.position.set(u.x + u.vx * age, u.y + age * (u.vy - 5 * age), u.z + u.vz * age)
      tmp.scale.set(u.r, u.r * (1.04 + Math.abs(u.vy - 10 * age) * (u.vy ? 0.27 : 0.68)), u.r)
      tmp.rotation.set(u.vz * 0.16, 0, -u.vx * 0.16)
      tmp.updateMatrix()
      drops.setMatrixAt(n++, tmp.matrix)
    }
    drops.visible = !!n
    drops.count = n
    if (n) drops.instanceMatrix.needsUpdate = true
    n = 0
    tmp.rotation.set(0, 0, 0)
    for (const r of rings) {
      if (t >= r.end) continue
      const f = 1 - (r.end - t) / r.life
      const size = r.size * (0.23 + 0.77 * f)
      tmp.position.set(r.x, r.y + 0.031, r.z)
      tmp.scale.set(size, 1, size * (0.84 + 0.095 * Math.sin(3 * r.x)))
      tmp.updateMatrix()
      ripples.setMatrixAt(n, tmp.matrix)
      ripples.setColorAt(n++, tint.setScalar((1 - f) ** 1.7))
    }
    ripples.count = n
    ripples.visible = !!n
    if (n) ripples.instanceMatrix.needsUpdate = ripples.instanceColor.needsUpdate = true
  }
  return { update, clear }
}
