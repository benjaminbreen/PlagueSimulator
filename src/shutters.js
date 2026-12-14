import { cutAttribute, updateCut } from './cutaway.js'
import * as T from 'three'
import { Batch, tint } from './geometry.js'

// The door-side casement belongs to the individual address, even when
// neighbouring buildings share the same instanced facade.
export function streetShutters(parent, mats, m, g, section) {
  const shutters = []
  for (const broken of [false, true]) {
    const b = new Batch()
    b.box(0, 0, 0, 0.932, 0.961, 0.064, 0x231b1a)
    for (let i = 0; i < 8; i++) {
      const height = broken ? [0.65, 0.18, 0.16, 0.21, 0.09, 0.08, 0.15, 0.4][i] : 0.943
      const x = (i - 3.5) * 0.114
      b.box(
        x,
        -0.477 + height * 0.5,
        0.063,
        0.109,
        height,
        0.047,
        tint(0x905234, 0.79 + 0.24 * Math.sin(i * 12.4)),
      )
      if (broken)
        b.box(x, -0.477 + height, 0.071, 0.092, 0.073, 0.046, 0xdb995d, [0, 0, 0.57 - (i % 3) * 0.45])
    }
    if (!broken)
      for (let k of [-1, 1])
        for (let j of [-1, 1]) {
          b.box(0.231 * k, 0.32 * j, 0.095, 0.432, 0.066, 0.042, 0x412521)
          b.ball(0.387 * k, 0.32 * j, 0.124, 0.056, 0.051, 0.026, 0xd39b4d)
        }
    const template = new T.Group()
    b.finish(template, mats)
    const part = template.children[0]
    const mesh = new T.InstancedMesh(part.geometry, part.material, m.lots.length)
    mesh.frustumCulled = false
    mesh.castShadow = true
    mesh.receiveShadow = true
    mesh.count = 0
    cutAttribute(mesh, m.lots.length)
    section.apply(mesh)
    parent.add(mesh)
    shutters.push(mesh)
  }
  const X = new T.Matrix4()
  let last = ''
  const visible = []
  const windowPoint = (lot) => [-2.2, lot.style === 1 || (m.east && lot.style === 3) ? 1.54 : 1.247, 3.488]
  function update() {
    const plots = m.lots.filter((p) => p.onScreen && p.close)
    for (const [j, mesh] of shutters.entries())
      updateCut(
        mesh,
        plots.filter((p) => Number(!!g.urban.buildings?.['lot' + p.id]?.broken) === j),
      )
    const key = plots.map((p) => p.id + (g.urban.buildings?.['lot' + p.id]?.broken ? 'b' : '')).join()
    if (last === key) return
    last = key
    visible.length = 0
    for (const mesh of shutters) mesh.count = 0
    for (const p of plots) {
      const broken = g.urban.buildings?.['lot' + p.id]?.broken
      const mesh = shutters[Number(!!broken)]
      X.makeTranslation(...windowPoint(p)).premultiply(p.transform)
      mesh.setMatrixAt(mesh.count++, X)
      visible.push({ p, at: new T.Vector3().setFromMatrixPosition(X) })
    }
    for (const mesh of shutters) mesh.instanceMatrix.needsUpdate = true
  }
  function select(pos, project, x, y) {
    let id = -1,
      best = Infinity
    for (const { p, at } of visible) {
      if (p.cut > 0.6 || Math.hypot(pos[0] - at.x, pos[1] - at.z) > 8) continue
      const [u, v, d] = project(at.x, at.y, at.z)
      const r = Math.min(56, Math.max(12, Math.abs(project(at.x, at.y + 0.62, at.z)[1] - v)))
      const delta = Math.hypot(x - u, y - v)
      if (d < 1 && d > 0 && delta < r && delta < best) {
        best = delta
        id = p.id
      }
    }
    return id
  }
  return { update, select }
}
