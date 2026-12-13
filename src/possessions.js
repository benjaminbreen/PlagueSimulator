import { World, Body, Box, Vec3, Sphere, SAPBroadphase } from 'cannon-es'
import { articles } from './buildings.js'

export function dynamics(plan, store, change = () => {}) {
  const world = new World({ gravity: new Vec3(0, -9.81, 0), allowSleep: true })
  world.broadphase = new SAPBroadphase(world)
  world.defaultContactMaterial.friction = 0.58
  world.defaultContactMaterial.restitution = 0.14
  const state = (store.floors[plan.level] ??= {})
  const { w, h } = plan,
    loose = [],
    pieces = []
  const cuboid = (u, v, d) => new Box(new Vec3(u / 2, v / 2, d / 2))
  function fixed(x, y, z, u, v, d) {
    world.addBody(new Body({ position: new Vec3(x, y, z), shape: cuboid(u, v, d) }))
  }
  fixed(0, -0.3, 0, 2 * w, 0.6, 2 * h)
  for (let s of [-1, 1]) {
    fixed(s * w, 2.4, 0, 0.36, 4.8, h * 2)
    fixed(0, 2.4, s * h, w * 2, 4.8, 0.36)
  }
  for (const a of plan.boxes) fixed(a.x, a.v / 2, a.z, a.u, a.v, a.d)
  let dirty = false
  function capture(o) {
    const { position: p, quaternion: q } = o.body
    state[o.key] = { key: o.key, kind: o.kind, owned: o.owned, x: p.x, y: p.y, z: p.z, q: q.toArray() }
    if (o.body.sleepState !== Body.SLEEPING) {
      state[o.key].velocity = o.body.velocity.toArray()
      state[o.key].spin = o.body.angularVelocity.toArray()
    }
  }
  function insert(item) {
    const { kind, x, y, z, q, velocity, spin } = item
    const [label, , size, mass, limit] = articles[kind]
    const body = new Body({
      mass,
      shape: kind === 'fruit' ? new Sphere(0.098) : cuboid(...size),
      position: new Vec3(x, y, z),
      angularDamping: 0.42,
      linearDamping: 0.17,
      sleepSpeedLimit: 0.18,
      sleepTimeLimit: 0.57,
    })
    if (q) body.quaternion.set(...q)
    const o = { ...item, label, body, limit, impact: 0, u: size[0], v: size[1], d: size[2] }
    body.addEventListener('collide', ({ contact }) => {
      o.impact = Math.max(o.impact, Math.abs(contact.getImpactVelocityAlongNormal()))
    })
    world.addBody(body)
    if (velocity) {
      body.velocity.set(...velocity)
      body.angularVelocity.set(...spin)
      o.changed = dirty = true
    } else body.sleep()
    loose.push(o)
    return o
  }
  for (const item of plan.items) if (!(item.key in state)) insert(item)
  for (const item of Object.values(state)) if (item) insert(item)
  function remove(o) {
    if (!loose.includes(o)) return
    if (o.key.startsWith('s')) state[o.key] = null
    else delete state[o.key]
    world.removeBody(o.body)
    loose.splice(loose.indexOf(o), 1)
    change('remove', o)
  }
  function fragments(x, y, z, wood = false) {
    for (let j = 0; j < 10; j++) {
      const size = wood
        ? [0.126, 0.28 + Math.random() * 0.38, 0.062]
        : [0.068 + Math.random() * 0.049, 0.034, 0.086]
      const body = new Body({
        mass: 0.044,
        shape: cuboid(...size),
        position: new Vec3(x + (Math.random() - 0.5) * 0.45, y + 0.05 * j, z + Math.random() * 0.21 - 0.22),
        collisionFilterGroup: 2,
        collisionFilterMask: 1,
      })
      body.velocity.set(
        Math.random() * 3 - 1.5,
        Math.random() * 2,
        wood ? -Math.random() * 2 : Math.random() * 2 - 1,
      )
      body.angularVelocity.set(8 * Math.random(), 5, 3)
      const chip = { body, size, wood, life: 5 }
      pieces.push(chip)
      world.addBody(body)
      change('chip', chip)
    }
  }
  function smash(o) {
    if (!loose.includes(o) || !o.limit) return
    const { x, y, z } = o.body.position
    remove(o)
    fragments(x, y, z)
    change('break', o)
  }
  function drop(kind, p, angle, toss) {
    const dx = Math.sin(angle),
      dz = Math.cos(angle)
    const [x, z] = plan.constrain([p[0] + dx * 0.41, p[1] + dz * 0.41])
    let y = toss ? 1.36 : articles[kind][2][1] / 2 + 0.08
    if (!toss)
      for (const o of loose) {
        const q = o.body.position
        if (Math.hypot(x - q.x, z - q.z) < 0.5 && q.y < 1.5)
          y = Math.max(y, q.y + o.v / 2 + articles[kind][2][1] / 2 + 0.04)
      }
    const speed = toss ? 6.5 : 0
    store.serial = (store.serial || 0) + 1
    const o = insert({
      kind,
      owned: true,
      key: 'd' + store.serial,
      x,
      y,
      z,
      velocity: [dx * speed, toss ? 1.75 : 0, dz * speed],
      spin: toss ? [3.6, 1.4, 1.2] : [0, 0, 0],
    })
    capture(o)
    change('add', o)
    return o
  }
  function tick(dt) {
    if (!dt || (!dirty && !pieces.length)) return
    world.step(1 / 90, Math.min(dt, 0.15), 14)
    const wasDirty = dirty
    dirty = false
    for (const o of [...loose]) {
      if (o.limit && o.impact > o.limit) {
        smash(o)
        continue
      }
      if (o.impact > 2) change('knock', o)
      o.impact = 0
      if (o.body.sleepState !== Body.SLEEPING) o.changed = dirty = true
      if (o.changed) {
        o.station = undefined
        capture(o)
        o.changed = o.body.sleepState !== Body.SLEEPING
      }
    }
    for (const c of [...pieces]) {
      c.life -= dt
      if (c.life < 0 || pieces.length > 42) {
        pieces.splice(pieces.indexOf(c), 1)
        world.removeBody(c.body)
        change('remove', c)
      }
    }
    if (wasDirty && !dirty) change('settle')
  }
  return {
    loose,
    pieces,
    drop,
    remove,
    smash,
    tick,
    fragments,
    get active() {
      return dirty || pieces.length > 0
    },
  }
}
