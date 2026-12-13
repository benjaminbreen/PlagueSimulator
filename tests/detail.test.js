import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Group } from 'three'
import { Batch } from '../src/geometry.js'
import { rings } from '../src/sculpt.js'
import { citizen } from '../src/actors.js'
import { bakeGround } from '../src/patina.js'

test('joined fabric surfaces have continuous normals and separate seam UVs', () => {
  const b = new Batch()
  rings(
    b,
    24,
    [
      [0, 0.62],
      [0.25, 0.44],
      [0.5, 0.3],
    ],
    0xffffff,
  )
  const { pos, norm, uv, index } = b.bins.get('base')
  assert.equal(index.length, 24 * 2 * 6)
  for (const k of [0, 25, 50]) {
    assert.equal(uv[k * 2], 0)
    assert.equal(uv[(k + 24) * 2], 1)
    for (const a of [pos, norm])
      for (let i = 0; i < 3; i++) assert.ok(Math.abs(a[k * 3 + i] - a[(k + 24) * 3 + i]) < 0.00001)
  }
})

test('the lowest boot stays on the paving through a stride for every body type', () => {
  for (let i = 0; i < 16; i++) {
    const actor = citizen(new Group(), {}, i, true, 0, 4)
    let tris = 0
    actor.g.traverse(({ geometry: g }) => {
      if (!g) return
      tris += g.index.count / 3
      for (const attr of Object.values(g.attributes)) assert.ok(attr.array.every(Number.isFinite))
    })
    assert.ok(tris > 0 && tris < 20000, `face ${i} has ${tris} triangles`)
    for (let k = 0; k < 16; k++) {
      actor.animate(0, 0, true, false, 0, (k * Math.PI) / 8)
      const y = new Box3().setFromObject(actor.g, true).min.y
      assert.ok(Math.abs(y) < 0.02, `face ${i}, stride ${k}: ${y}`)
    }
  }
})

test('contact shading follows angled walls, fades into the street and leaves courtyards open', () => {
  const at = (x, z) => [(x + z) / Math.SQRT2, (z - x) / Math.SQRT2]
  const lot = { x: 0, z: 0, w: 10, d: 4, a: Math.PI / 4, at }
  const {
    origin: [x0, z0],
    density,
    width,
    data,
  } = bakeGround({ lots: [lot], blocks: [], stalls: [], landmarks: [['mosque', 0, -55, 27, 17, 0]] })
  const sample = (x, z) => data[Math.floor((z - z0) * density) * width + Math.floor((x - x0) * density)]
  assert.ok(sample(...at(4, 0)) > 240)
  assert.ok(sample(...at(0, 4)) < 30)
  assert.ok(sample(...at(3, 2.12)) > sample(...at(3, 2.6)))
  assert.ok(sample(...at(3, 2.6)) > sample(...at(3, 5)))
  assert.equal(sample(0, -58), 0)
  assert.ok(sample(0, -49) > 240)
})

test('expressions are repeatable, respond to speech and keep one moving mesh', () => {
  const capture = (seed) => {
    const actor = citizen(new Group(), {}, 5, false, 1, 'Weaver', seed)
    const section = actor.g.getObjectByName('Expression')
    assert.equal(section.children.length, 1)
    const geo = section.children[0].geometry
    const pose = (t, gesture) => {
      actor.animate(t, 0, false, false, gesture, 0)
      return geo.attributes.position.array.slice()
    }
    const listening = pose(1, 0)
    const talking = pose(1, 1)
    assert.notDeepEqual(listening, talking)
    assert.deepEqual(pose(1, 0), listening)
    for (let i = 0; i < 66; i++) assert.ok(pose(i * 0.1, 1).every(Number.isFinite))
    return talking
  }
  assert.deepEqual(capture(13), capture(13))
  assert.notDeepEqual(capture(13), capture(14))
})

test('shopfronts follow the market, vary by lot and keep the doorstep clear', async () => {
  const { stock, workshop } = await import('../src/workshops.js')
  for (const [district, kind, id] of [
    ['Bab al-Barid', 'candles', 4],
    ['Darb Bab Jayrun', 'glass', 2],
    ['Darb Bab Jayrun', 'cloth', 3],
    ['The southern wall of the mosque', 'copper', 1],
    ['The flour boats', 'cargo', 1],
    ['The scribes’ lane', 'paper', 2],
    ['Buzuriyya', 'spice', 1],
    ['The melon market', 'fruit', 3],
  ]) {
    const p = { id, seed: 331 + id, district, kit: 0, floors: 3, style: 0 }
    assert.equal(stock(p), kind)
    const b = new Batch()
    workshop(b, p, kind !== 'cargo')
    for (const { pos, index } of b.bins.values()) {
      assert.ok(pos.every(Number.isFinite))
      assert.ok(index.every((i) => i >= 0 && i < pos.length / 3))
      for (let k = 0; k < pos.length; k += 3) {
        if (pos[k + 1] < 2.1) assert.ok(Math.abs(pos[k]) > 0.93)
      }
    }
  }
})
