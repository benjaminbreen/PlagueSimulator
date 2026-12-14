import * as T from 'three'
import { wardrobe, citizen, headStyle } from './actors.js'
import { pedestrians } from './pedestrians.js'
import { distance } from './atlas.js'

// All distant figures share three draw calls, even in a bird's-eye view.
function silhouettes(scene, capacity) {
  const mat = new T.MeshStandardMaterial({ roughness: 0.91 })
  function batch(geometry, n) {
    const o = new T.InstancedMesh(geometry, mat, capacity * n)
    o.instanceMatrix.setUsage(T.DynamicDrawUsage)
    o.frustumCulled = false
    o.castShadow = o.receiveShadow = true
    scene.add(o)
    return o
  }
  const cloth = batch(new T.CylinderGeometry(0.39, 0.5, 1, 8), 4)
  const round = batch(new T.SphereGeometry(0.5, 7, 5), 15)
  const limbs = batch(new T.CylinderGeometry(0.5, 0.42, 1, 6), 4)
  const all = [cloth, round, limbs]
  const pivot = new T.Object3D(),
    piece = new T.Object3D(),
    matrix = new T.Matrix4(),
    color = new T.Color()
  function put(o, c, x, y, z, w, h, d, pitch = 0) {
    piece.position.set(x, y, z)
    piece.rotation.x = pitch
    piece.scale.set(w, h, d)
    piece.updateMatrix()
    o.setMatrixAt(o.count, matrix.multiplyMatrices(pivot.matrix, piece.matrix))
    o.setColorAt(o.count++, color.set(c))
  }
  function add(a, h) {
    const kit = (a.kit ??= wardrobe(a.face, a.index + 1))
    const head = (a.headStyle ??= headStyle(a.face, kit.cut, a.job))
    const swing = a.moving ? Math.sin(a.stride) : 0
    pivot.position.set(a.draw[0], h, a.draw[1])
    pivot.rotation.y = a.heading
    pivot.scale.set(kit.width * 0.928, kit.size, kit.size * 0.956)
    pivot.updateMatrix()
    const bottom = kit.long ? 0.21 + 0.019 * kit.cut : 0.65 - 0.039 * kit.cut
    put(cloth, kit.color, 0, (bottom + 0.96) / 2, 0, 0.674, 0.96 - bottom, 0.528)
    const skin = a.face < 8 ? 0xbc7a4b : 0xd79466
    if (a.detail) {
      put(cloth, 0xd8b582, 0, bottom + 0.05, 0, 0.692, 0.037, 0.548)
      put(round, kit.cap, 0, 1.306, 0, 0.629, 0.212, 0.496)
      put(
        round,
        head.veil ? kit.cap : 0x473025,
        0,
        1.575,
        -0.079,
        head.veil ? 0.454 : 0.317,
        head.veil ? 0.582 : 0.35,
        0.265,
      )
      put(round, skin, 0, 1.564, 0.157, 0.053, 0.076, 0.063)
      if (head.hat)
        put(
          round,
          head.straw ? 0xe4b76e : kit.cap,
          0,
          1.726,
          -0.014,
          head.straw ? 0.582 : 0.401,
          0.044,
          head.straw ? 0.603 : 0.452,
        )
      if (head.scarf || head.hat)
        put(
          round,
          head.straw ? 0x812b27 : kit.cap,
          0,
          1.764,
          -0.014,
          head.scarf ? 0.477 : 0.395,
          head.scarf ? 0.164 : 0.064,
          head.scarf ? 0.482 : 0.418,
          0.07,
        )
      if (!(a.face & 4) && a.face % 4)
        put(round, a.face % 4 === 3 ? 0x827065 : 0x41271e, 0, 1.464, 0.069, 0.262, 0.214, 0.209)
      put(round, kit.accent, 0, 1.1, -0.214, 0.377, 0.368, 0.149)
      for (let dir of [-1, 1]) put(round, 0x38221c, dir * 0.062, 1.609, 0.143, 0.037, 0.024, 0.032)
    }
    put(cloth, 0x51311c, 0, 0.942, 0, 0.553, 0.083, 0.436)
    put(round, kit.color, 0, 1.145, 0, 0.586, 0.625, 0.444)
    put(round, skin, 0, 1.57, 0, 0.307, 0.347, 0.329)
    put(
      round,
      head.straw ? 0xe4b76e : head.bare ? 0x5a301c : kit.cap,
      0,
      1.779,
      -0.032,
      head.scarf ? 0.455 : 0.388,
      head.scarf ? 0.269 : 0.203,
      head.scarf ? 0.462 : 0.391,
    )
    for (let d of [-1, 1]) {
      if (a.detail) {
        put(round, skin, d * 0.306, 0.705, 0.089 - 0.22 * swing * d, 0.109, 0.169, 0.095)
        put(round, 0x392319, d * 0.111, 0.076, 0.048 + 0.303 * swing * d, 0.182, 0.152, 0.339)
      }
      put(limbs, 0x53332a, 0.111 * d, 0.376, 0.157 * swing * d, 0.18, 0.753, 0.178, -swing * d * 0.4)
      put(
        limbs,
        kit.color,
        0.306 * d,
        1.018,
        0.04 - 0.11 * swing * d,
        0.19,
        0.601,
        0.21,
        0.37 * swing * d - 0.16,
      )
    }
  }
  return {
    begin() {
      for (let o of all) o.count = 0
    },
    add,
    end() {
      for (const o of all) {
        o.visible = o.count > 0
        if (!o.visible) continue
        o.instanceMatrix.needsUpdate = o.instanceColor.needsUpdate = true
      }
    },
  }
}

export function walkers(scene, mats, map, game, clock, shadow, plane, software) {
  const solve = pedestrians(map),
    far = silhouettes(scene, clock.residents.length)
  const cache = new Map()
  let generation = 0,
    lastHero,
    lastShift
  const stats = { rigs: 0, instances: 0, culled: 0 }
  const view = new T.Frustum(),
    matrix = new T.Matrix4(),
    ball = new T.Sphere(new T.Vector3(), 3.3)
  function update(from, height, time, dt, range, room, companion, camera, frameDt, away) {
    generation++
    const people = room
      ? room.society.members(from, dt)
      : clock.residents.filter((a) => a.alive && !a.indoors)
    const epoch =
      game.urban.shift + '/' + game.urban.inside + '/' + (room?.level ?? '') + '/' + (room?.site ?? '')
    if (room || dt > 0 || !lastHero || distance(lastHero, from) > 0.00001 || lastShift !== epoch) {
      solve(people, away ? [Infinity, Infinity] : from, dt, epoch, room)
      lastShift = epoch
      lastHero = from
    }
    view.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    let culled = 0
    const reach = software ? 10 : 15
    let rigs = 0,
      instances = 0
    far.begin()
    for (const a of people) {
      if (a.recoil) a.recoil = Math.max(0, a.recoil - 2.14 * frameDt)
      const p = a.draw,
        h = height(p)
      const d = distance(p, from)
      ball.center.set(p[0], h + 1, p[1])
      if (d > 10 && !view.intersectsSphere(ball)) {
        culled++
        continue
      }
      a.detail = d < 26 && range < 49
      let actor = cache.get(a.index)
      if (actor && a.indoorOnly && actor.resident !== a) {
        actor.g.removeFromParent()
        actor.g.traverse((o) => {
          if (o.geometry && o.geometry !== plane) o.geometry.dispose()
        })
        actor = null
      }
      const detailed =
        room ||
        a === companion ||
        ((actor?.g.visible ? d < reach + 3 : d < reach) && range < (actor?.g.visible ? 43 : 36))
      if (!detailed) {
        far.add(a, h)
        instances++
        continue
      }
      if (!actor) {
        actor = citizen(scene, mats, a.face, false, a.index + 1, a.job, game.seed)
        actor.shade = shadow(actor.g, 0, 0.04, 1.26, 0.95)
        actor.resident = a
        cache.set(a.index, actor)
      }
      actor.stamp = generation
      actor.g.visible = true
      actor.g.position.set(p[0], 0, p[1])
      const recoil = a.recoil || 0
      actor.g.rotation.y = a.heading + (recoil ? Math.sin(Math.PI * recoil) * 0.25 * a.startle : 0)
      const pose = (actor.pose ??= { impact: 0, side: 0, turn: 0 })
      pose.impact = recoil
      pose.side = -(a.yieldSide ?? 0) * Math.cos((a.yieldAngle ?? 0) - a.heading)
      const turn = a.heading - (actor.lastHeading ?? a.heading)
      actor.lastHeading = a.heading
      pose.turn +=
        (Math.max(-1, Math.min(1, Math.atan2(Math.sin(turn), Math.cos(turn)) / Math.max(0.02, frameDt * 8))) -
          pose.turn) *
        (1 - Math.exp(-frameDt * 12))
      // Glance at a passer-by in front of us, then return to the job.
      const relative = Math.atan2(from[0] - p[0], from[1] - p[1]) - a.heading
      const glance =
        !away && d < 3.6 && a.partner == null && Math.cos(relative) > 0.37
          ? Math.sin(relative) *
            Math.min(1, (3.6 - d) * 0.8) *
            Math.max(0, Math.sin(time * 1.24 + a.index * 0.78))
          : 0
      actor.attention ??= 0
      actor.attention += (glance - actor.attention) * (1 - Math.exp(-dt * 6))
      actor.animate(
        time,
        dt,
        a.moving,
        game.model.people[a.index]?.state === 2,
        room ? a.task.gesture : a.partner != null ? 1 : a.working ? 2 : 0,
        a.stride,
        false,
        actor.attention,
        d < 6 && range < 14,
        pose,
      )
      actor.g.position.y += h
      rigs++
    }
    for (const [id, actor] of cache) {
      if (actor.stamp === generation) continue
      actor.g.visible = false
      if (cache.size > Math.max(rigs + 8, 24) && generation - actor.stamp > 8) {
        actor.g.removeFromParent()
        actor.g.traverse((o) => {
          if (o.geometry && o.geometry !== plane) o.geometry.dispose()
        })
        cache.delete(id)
      }
    }
    far.end()
    stats.rigs = rigs
    stats.instances = instances
    stats.culled = culled
    return people
  }
  return { update, stats }
}
