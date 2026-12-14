import { sweep, rings } from './sculpt.js'
import * as T from 'three'
import { Batch, group, vec, tau } from './geometry.js'
import { distance } from './atlas.js'

// A light source follows the character's grip. The lamp hangs vertically,
// with some lag on each stride independent of the forearm rotation.
export function handLamp(hero, mats, soft, camera) {
  const g = group(hero.grip, -0.02, -0.337, 0.012)
  const b = new Batch(),
    brass = 0xbc8439,
    bronze = 0x452c1a
  for (const dir of [-1, 1]) {
    sweep(
      b,
      [
        [0, 0.012, 0, 0.01],
        [dir * 0.057, 0.011, 0, 0.01],
        [dir * 0.08, 0.002, 0, 0.009],
        [dir * 0.092, -0.021, 0, 0.009],
        [dir * 0.092, -0.093, 0, 0.008],
        [dir * 0.084, -0.116, 0, 0.009],
        [dir * 0.051, -0.16, 0, 0.009],
      ],
      brass,
      10,
    )
  }
  rings(
    b,
    24,
    [
      [-0.221, 0.145],
      [-0.215, 0.144],
      [-0.206, 0.138],
      [-0.182, 0.109],
      [-0.156, 0.078],
      [-0.145, 0.072],
      [-0.136, 0.066],
      [-0.131, 0.056],
      [-0.131, 0],
    ],
    bronze,
  )
  rings(
    b,
    24,
    [
      [-0.214, 0.145],
      [-0.207, 0.146],
      [-0.202, 0.139],
    ],
    brass,
  )
  for (let k = 0; k < 12; k++) {
    const s = Math.sin((tau * k) / 12),
      c = Math.cos((tau * k) / 12)
    b.rod([0.134 * s, -0.203, 0.134 * c], [0.068 * s, -0.144, 0.068 * c], 0.0038, brass)
  }
  b.cyl(0, -0.33, 0, 0.115, 0.104, 0.23, 0xffefad, 8, null, 'glow')
  b.cyl(0, -0.471, 0, 0.132, 0.066, 0.074, bronze, 8)
  b.ball(0, -0.529, 0, 0.049, 0.082, 0.049, brass)
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    b.rod(
      [Math.sin(a) * 0.116, -0.219, Math.cos(a) * 0.116],
      [Math.sin(a) * 0.11, -0.45, Math.cos(a) * 0.11],
      0.01,
      bronze,
      5,
    )
  }
  for (let y of [-0.22, -0.252, -0.413, -0.444]) b.cyl(0, y, 0, 0.128, 0.128, 0.015, brass, 8)
  b.finish(g, mats, false)
  const flame = new T.Sprite(
    new T.SpriteMaterial({
      map: soft,
      color: 0xff8827,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  flame.position.set(0, -0.327, 0)
  g.add(flame)
  const q = new T.Quaternion(),
    axis = vec(1, 0, 0),
    swing = new T.Quaternion(),
    pos = vec()
  const arm = group(camera)
  const cuff = hero.color
  b.rod([-0.26, -0.57, 0.54], [-0.055, -0.074, 0.073], 0.139, cuff, 14, 0.077)
  b.rod([-0.087, -0.148, 0.135], [-0.042, -0.053, 0.049], 0.091, bronze, 12, 0.081)
  for (let k = 0; k < 3; k++) {
    const u = k * 0.035
    b.rod(
      [-0.076 + u * 0.4, -0.142 + u, 0.132 - u],
      [-0.071 + u * 0.4, -0.13 + u, 0.122 - u],
      0.093 - k * 0.003,
      brass,
      14,
    )
  }
  const skin = hero.skin
  // The near wrist and knuckles follow the bail. Flatten the palm across it.
  sweep(
    b,
    [
      [-0.059, -0.092, 0.096, 0.051, 0.59],
      [-0.042, -0.058, 0.049, 0.053, 0.83],
      [-0.03, -0.032, 0.019, 0.046, 0.92, 1.23],
      [-0.019, -0.013, -0.014, 0.04, 1, 1.59],
      [-0.012, 0.011, -0.032, 0.031, 1, 1.89],
      [-0.007, 0.031, -0.033, 0.019, 0.84, 2.83],
      [-0.007, 0.036, -0.033, 0.002, 0.75, 17],
    ],
    skin,
    20,
    [1, 0, 0],
  )
  for (let i = 0; i < 4; i++) {
    const x = -0.052 + 0.031 * i,
      h = [0.047, 0.055, 0.057, 0.053][i],
      r = [0.014, 0.016, 0.016, 0.015][i]
    sweep(
      b,
      [
        [x - 0.005, 0.016, -0.039, r, 0.81],
        [x, 0.037, -0.032, r * 1.12, 1.07],
        [x, h, -0.013, r * 1.04],
        [x, h + 0.001, 0.011, r, 0.85],
        [x, h - 0.009, 0.027, r * 1.07, 1.15],
        [x, 0.018, 0.037, r, 0.97],
        [x - 0.002, 0.003, 0.034, r * 0.92, 0.88],
        [x - 0.006, -0.009, 0.018, r * 0.86],
        [x - 0.006, -0.01, 0.01, 0.003, 0.74],
      ],
      skin,
      12,
      [1, 0, 0],
    )
  }
  sweep(
    b,
    [
      [0.001, -0.053, 0.023, 0.031, 0.89],
      [0.027, -0.026, 0.035, 0.028],
      [0.048, -0.006, 0.047, 0.022, 1.07],
      [0.041, 0.012, 0.058, 0.018, 0.92],
      [0.022, 0.021, 0.064, 0.017],
      [0.006, 0.019, 0.062, 0.013],
      [0, 0.018, 0.059, 0.003],
    ],
    skin,
    14,
  )
  b.finish(arm, mats, false)
  return function update(on, time, moving, first) {
    arm.visible = on && first
    g.visible = on
    if (!on) return
    if (first) {
      if (g.parent !== arm) arm.add(g)
      g.position.set(0, 0, 0)
      const small = camera.aspect < 0.9
      arm.scale.setScalar(small ? 0.63 : 0.806)
      arm.position.set(
        -Math.min(0.573, 0.368 * camera.aspect),
        -(small ? 0.074 : 0.105) + (moving ? 0.018 : 0.007) * Math.sin(time * 6),
        -0.956,
      )
      arm.getWorldQuaternion(q)
    } else {
      if (g.parent !== hero.grip) hero.grip.add(g)
      g.position.set(-0.02, -0.337, 0.012)
      hero.grip.getWorldQuaternion(q)
    }
    g.quaternion
      .copy(q.invert())
      .multiply(swing.setFromAxisAngle(axis, Math.sin(time * 5.8) * (moving ? 0.16 : 0.031)))
    flame.scale.setScalar(1.12 + 0.06 * Math.sin(time * 11))
    flame.getWorldPosition(pos)
    return pos
  }
}

// Use a pair of batched quads for each visible lamp. The wall fixtures
// share their houses' visibility, including the foreground cutaway.
export function streetLamps(parent, m, soft) {
  const locations = m.lots.concat(m.blocks).map((lot) => {
    const p = vec(-1.474, 2.18, 4.099).applyMatrix4(lot.transform)
    return { lot, p }
  })
  const glow = new T.MeshBasicMaterial({
    map: soft,
    blending: T.AdditiveBlending,
    depthWrite: false,
    transparent: true,
    color: 0xff8727,
    fog: false,
  })
  const ground = glow.clone()
  const effects = [glow, ground].map((mat) => {
    const mesh = new T.InstancedMesh(new T.PlaneGeometry(), mat, locations.length)
    mesh.frustumCulled = false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    parent.add(mesh)
    return mesh
  })
  const matrix = new T.Matrix4(),
    sc = vec(),
    v = vec(),
    q = new T.Quaternion().setFromAxisAngle(vec(1, 0, 0), -Math.PI / 2)
  return (here, camera, t, strength) => {
    const active = []
    const [halo, pool] = effects
    halo.visible = pool.visible = strength > 0.015
    if (!halo.visible) return active
    let n = 0
    for (const { p, lot } of locations) {
      const d = Math.hypot(p.x - here[0], p.z - here[1])
      if (d < 14) active.push([p.x, p.y, p.z])
      if (!lot.onScreen || !lot.close || d >= 23) continue
      const f = (1 - lot.cut) * Math.min(1, (23 - d) * 0.26) * (0.94 + 0.045 * Math.sin(t * 7 + lot.x))
      halo.setMatrixAt(n, matrix.compose(p, camera.quaternion, sc.setScalar(2.56 * f)))
      v.set(p.x, 0.047, p.z)
      pool.setMatrixAt(n, matrix.compose(v, q, sc.setScalar(6.23 * f)))
      n++
    }
    glow.opacity = 0.52 * strength
    ground.opacity = 0.24 * strength
    for (const mesh of effects) {
      mesh.count = n
      mesh.instanceMatrix.needsUpdate = true
    }
    return active
  }
}

// Sample the remaining street route by arc length from the far end, so
// walking toward a doorway never drags the trail along with the player.
export function wayLights(parent, map, height, soft) {
  const count = 270
  const geo = new T.BufferGeometry()
  const points = new T.BufferAttribute(new Float32Array(count * 3), 3)
  const colors = new T.BufferAttribute(new Float32Array(count * 3), 3)
  geo.setAttribute('position', points)
  geo.setAttribute('color', colors)
  const mat = new T.PointsMaterial({
    vertexColors: true,
    map: soft,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    size: 0.38,
  })
  const dots = new T.Points(geo, mat)
  dots.frustumCulled = false
  parent.add(dots)
  let lot,
    anchor,
    path = []
  function guide(house) {
    lot = house
    anchor = null
    path = []
  }
  function update(here, walk, time, range, away) {
    if (away) {
      dots.visible = false
      return
    }
    if (lot && (!anchor || distance(anchor, here) > 0.58)) {
      path = map.walk.route(here, lot.door)
      anchor = here
    }
    const route = walk.length ? walk : path
    dots.visible = route.length > 0
    if (!dots.visible) return
    let n = 0,
      s = 0.19
    const step = lot ? 0.75 : 0.91
    mat.size = (lot ? 0.42 : 0.29) * Math.min(4, Math.max(1, range / 20))
    for (let j = route.length - 1; j >= 0; j--) {
      const p = route[j],
        q = j === 0 ? here : route[j - 1],
        d = distance(p, q)
      for (; s < d; s += step) {
        const f = s / d,
          x = p[0] + (q[0] - p[0]) * f,
          z = p[1] + (q[1] - p[1]) * f
        if (n === count || Math.hypot(x - here[0], z - here[1]) < 0.72) continue
        const light = 0.77 + 0.23 * Math.cos(time * 4.6 + n * 0.72)
        colors.setXYZ(n, 1.45 * light, 0.71 * light, 0.19 * light)
        points.setXYZ(n++, x, 0.163 + height([x, z]) + 0.04 * Math.sin(time * 2.3 + n), z)
      }
      s -= d
    }
    geo.setDrawRange(0, n)
    points.needsUpdate = colors.needsUpdate = true
  }
  return {
    guide,
    update,
    get path() {
      return path
    },
  }
}

// A scarf tied below the porch lamp shows a household's state. Instance
// the cloth once for the whole district. Free edges move in the breeze.
export function houseCloths(parent, clock, game) {
  const cloth = new T.PlaneGeometry(0.355, 0.716, 8, 12)
  const pos = cloth.attributes.position
  const color = []
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      s = cloth.attributes.uv.getY(i)
    pos.setXYZ(
      i,
      x * (0.38 + 0.62 * (1 - s)),
      y - 0.357 - 0.046 * Math.cos(x * 17) * (1 - s),
      Math.sin(x * 57) * 0.026 + 0.125 * (1 - s),
    )
    const stripe = ((i / 9) | 0) === 10
    color.push(...(stripe ? [0.67, 0.26, 0.058] : [1, 0.97, 0.84]))
  }
  cloth.setAttribute('color', new T.Float32BufferAttribute(color, 3))
  cloth.computeVertexNormals()
  const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, emissive: 0x211608 })
  const breeze = { value: 0 }
  mat.onBeforeCompile = (s) => {
    s.uniforms.secs = breeze
    s.vertexShader =
      'uniform float secs;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      float phase=secs*2.57+instanceMatrix[3].x+position.y*6.;
      transformed.z+=sin(phase)*.098*abs(position.y);
      transformed.x+=cos(phase*.64)*.063*abs(position.y);`,
      )
  }
  const mesh = new T.InstancedMesh(cloth, mat, clock.residents.length)
  mesh.frustumCulled = false
  const ivory = new T.Color(0xfff9dc),
    teal = new T.Color(0x29d7ce),
    ash = new T.Color(0x453553),
    gold = new T.Color(0xf9af32)
  parent.add(mesh)
  const households = new Map()
  for (const a of clock.residents) {
    if (!households.has(a.house)) {
      const p = vec(-1.474, 1.91, 4.099).applyMatrix4(a.house.transform)
      households.set(a.house, {
        transform: new T.Matrix4().makeRotationY(a.house.a).setPosition(p),
        members: [],
      })
    }
    households.get(a.house).members.push(game.model.people[a.index])
  }
  return (time, here) => {
    breeze.value = time
    let n = 0
    for (const [lot, { members, transform }] of households) {
      if (
        !lot.onScreen ||
        lot.cut > 0.5 ||
        !lot.close ||
        distance(lot.door, here) > 22.95 ||
        (!lot.status?.closed && !lot.status?.returned && !lot.status?.better)
      )
        continue
      mesh.setMatrixAt(n, transform)
      mesh.setColorAt(
        n++,
        lot.status?.empty
          ? ash
          : !lot.status?.ill
            ? lot.status?.mourning
              ? ash
              : gold
            : members.some((p) => p.state === 2 && p.support)
              ? teal
              : ivory,
      )
    }
    mesh.visible = !!n
    mesh.count = n
    if (n) mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true
  }
}
