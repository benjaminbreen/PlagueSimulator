import { gardenArt } from './gardens.js'
import * as T from 'three'
import { Batch, group } from './geometry.js'
import { articles, buildingPlan, sites, storehouse } from './buildings.js'
import { buildArt, objectArt } from './roomArt.js'
import { household } from './household.js'
import { dynamics } from './possessions.js'
import { distance } from './atlas.js'
import { cue } from './audio.js'

export function room(parent, mats, lot, east, g, clock, events, options = {}, section) {
  const { site = null, level = 0, kind = sites(east)[site] } = options
  if (site != null) lot = { ...lot, seed: lot.seed + (site + 1) * 7919 }
  const root = group(parent),
    p = buildingPlan(lot, east, kind, level)
  const address = kind === 'garden' ? 'garden' + lot.id : site == null ? 'lot' + lot.id : 'site' + site
  const store = storehouse(g, address)
  if (site == null && !level && kind !== 'garden' && lot.status?.empty) {
    const kinds = ['silk', 'bowl', 'book', 'jug', 'candle', 'flask']
    const count = Math.min(kinds.length, 1 + lot.status.left * 2)
    for (let i = 0; i < count; i++) {
      const kind = kinds[(i + lot.id) % kinds.length]
      const [x, z] = p.constrain([
        p.axis + (i % 2 ? 1 : -1) * (1.08 + i * 0.09),
        p.h * 0.51 - Math.floor(i / 2) * 1.63,
      ])
      p.items.push({ key: 's-left-' + i, kind, x, z, y: articles[kind][2][1] / 2 + 0.01 })
    }
  }
  if (kind === 'garden') {
    for (const s of p.stations) if (s.type === 'exit') s.label = 'Back to the house'
  }
  const society = household(p, lot, g, clock, store, site)
  const art = buildArt(root, mats, p, east, lot.seed, store, g.night, section)
  if (site == null) gardenArt(root, mats, p, lot)
  let timer = 0,
    work,
    burst = options.burst
  const bin = new T.Box3(),
    point = new T.Vector3()
  const models = new Map()
  function disposeGroup(group) {
    group.removeFromParent()
    group.traverse((o) => o.geometry?.dispose())
  }
  function make(o, chip = false) {
    const m = group(root)
    const b = chip ? new Batch() : objectArt(o.kind)
    if (chip) b.box(0, 0, 0, ...o.size, o.wood ? 0x8d5329 : 0x42908b, [0, Math.random(), 0.16])
    b.finish(m, mats)
    models.set(o, m)
  }
  const sim = dynamics(p, store, (type, o) => {
    if (type === 'remove') {
      disposeGroup(models.get(o))
      models.delete(o)
    }
    if (type === 'chip' || type === 'add') make(o, type === 'chip')
    if (type === 'break') {
      cue('smash')
      const q = o.body.position
      events.damage(o.label + ' shattered. ' + society.disturb([q.x, q.z], 9))
    }
    if (type === 'knock') cue('thud')
    if (type === 'settle') events.save()
  })
  for (const o of sim.loose) make(o)
  const targets = () => [...p.stations, ...sim.loose]
  const coords = (o) => (o.body ? [o.body.position.x, o.body.position.z] : [o.x, o.z])
  function approach(o) {
    if (o.at) return o.at
    if (o.station !== undefined) return p.stations[o.station].at
    let [x, z] = coords(o)
    return p.constrain([x, z + 0.69])
  }
  function hit(ray) {
    let best = Infinity,
      selected
    for (const o of targets()) {
      const [x, z] = coords(o)
      const y = o.body ? o.body.position.y : o.v / 2
      const u = Math.max(o.u / 2, 0.25),
        v = Math.max(o.v / 2, 0.2),
        d = Math.max(o.d / 2, 0.24)
      bin.min.set(x - u, y - v, z - d)
      bin.max.set(x + u, y + v, z + d)
      if (ray.intersectBox(bin, point)) {
        const depth = point.distanceTo(ray.origin) - (o.body ? 0.45 : 0)
        if (depth < best) {
          best = depth
          selected = o
        }
      }
    }
    if (selected && ray.origin.y < 2.4) {
      for (const wall of p.walls) {
        bin.min.set(wall.x - wall.u / 2, 0, wall.z - wall.d / 2)
        bin.max.set(wall.x + wall.u / 2, wall.v, wall.z + wall.d / 2)
        if (ray.intersectBox(bin, point) && point.distanceTo(ray.origin) < best) return
      }
    }
    return selected
  }
  function nearby(q) {
    let score = 1.93,
      selected
    for (const o of targets()) {
      const [x, z] = coords(o)
      if (o.type === 'exit' && distance(q, p.entry) > 1.06) continue
      const d =
        Math.hypot(Math.max(0, Math.abs(x - q[0]) - o.u * 0.5), Math.max(0, Math.abs(z - q[1]) - o.d * 0.5)) +
        (o.body ? -0.27 : 0)
      if (d < score && (p.line(q, approach(o)) || distance(q, approach(o)) < 0.89)) {
        score = d
        selected = o
      }
    }
    return selected
  }
  function update(first, time, dt) {
    if (burst) {
      burst = false
      sim.fragments(p.fromWindow[0], 1.09, p.h - 0.57, true)
      const seen = society.disturb(p.fromWindow, 14, 'break the shutters')
      events.damage(seen || 'The shutter gives way. You slip inside.')
      cue('wood')
    }
    timer = Math.max(0, timer - dt)
    if (!timer) work = null
    const helper = society.present.find((a) => ['loom', 'mill', 'wheel'].includes(a.task.using))
    art.update(first, time, work || helper?.task.using, g.model.day)
    sim.tick(dt)
    for (const [o, m] of models) {
      m.position.copy(o.body.position)
      m.quaternion.copy(o.body.quaternion)
      if (o.life < 1) m.scale.setScalar(o.life)
    }
  }
  return Object.assign(p, {
    store,
    site,
    society,
    sim,
    targets,
    coords,
    approach,
    hit,
    nearby,
    update,

    model: (o) => models.get(o),
    operate(type) {
      work = type
      timer = 3.5
      cue(type === 'loom' ? 'loom' : 'act')
    },
    working: () => timer > 0,
    active: () => sim.active || timer > 0 || burst,
    dispose() {
      art.dispose()
      disposeGroup(root)
    },
  })
}
