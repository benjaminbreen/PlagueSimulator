import { test } from 'node:test'
import assert from 'node:assert/strict'
import { finds } from '../src/finds.js'
import { drawing } from '../src/plates.js'
import { point } from '../src/atlas.js'
import { rollLife } from '../src/lives.js'
import { findOfDay, trace, claim, introduce, findRecord, resolveFind, localNight } from '../src/story.js'

for (const city of Object.keys(finds)) {
  test(city + ' offers a different illustrated find each morning and both endings pay once', () => {
    const seen = new Set()
    const g = rollLife(city, 341)
    g.urban = { inside: null }
    for (let day = 0; day < 7; day++) {
      g.model.day = day
      const item = findOfDay(g)
      assert.ok(!seen.has(item.id))
      seen.add(item.id)
      assert.match(item.source, /^https:\/\//)
      assert.doesNotMatch(drawing(item.id), /undefined/)
      assert.equal(item.choices.length, 2)
      assert.ok(trace(g))
      assert.equal(trace(g), false)
      assert.equal(claim(g, false), false)
      assert.equal(findOfDay(g), null)
      const { site } = findRecord(g, day)
      assert.notDeepEqual(point(site), item.point)
      g.pos = item.point
      assert.equal(resolveFind(g, day, 0), false)
      for (const [index, [, delta]] of item.choices.entries()) {
        const copy = JSON.parse(JSON.stringify(g))
        introduce(copy)
        copy.pos = point(site)
        copy.urban.inside = 0
        assert.equal(resolveFind(copy, day, index), false)
        copy.urban.inside = null
        copy.night = true
        assert.equal(resolveFind(copy, day, index), false)
        copy.night = false
        assert.equal(resolveFind(copy, day, 314), false)
        assert.ok(resolveFind(copy, day, index))
        assert.equal(resolveFind(copy, day, 1 - index), false)
        assert.equal(findRecord(copy, day).record.choice, index)
        for (const key of ['coin', 'bread', 'favor']) assert.equal(copy[key], g[key] + (delta[key] || 0))
        assert.equal(copy.hour, 0)
        assert.equal(copy.log.length, 1)
      }
    }
    assert.equal(seen.size, 7)
    g.pos = point(findRecord(g, 0).site)
    assert.ok(resolveFind(g, 0, 0))
    assert.equal(g.log[0][0], 6)
    assert.equal(g.story.finds.filter((r) => r.pending).length, 6)
  })
  test(city + ' lets you take an immediate reward or return an object, never both', () => {
    for (const keep of [false, true]) {
      const g = rollLife(city, 1205)
      const item = findOfDay(g)
      assert.deepEqual(claim(g, keep), keep ? item.reward : { favor: 2 })
      assert.equal(trace(g), false)
      assert.equal(claim(g, !keep), false)
      assert.equal(resolveFind(g, 0, 1), false)
      assert.equal(findRecord(g, 0).record.keep, keep)
      assert.equal(g.hour, 0)
    }
  })
}
test('retired objects and night options disappear from existing journals without losing progress', () => {
  const g = rollLife('venice', 1234)
  g.story.finds.push({ title: 'A little bell', day: 0, keep: true })
  g.log = [
    [0, 'Kept a little bell', { coin: 3 }],
    [0, 'Ring a bell from your room', {}],
    [3, 'Tell her about the bell', {}],
  ]
  const before = g.coin
  introduce(g)
  introduce(g)
  assert.equal(g.coin, before)
  assert.equal(g.log.length, 3)
  assert.equal(findOfDay(g), null)
  for (let i = 0; i < 7; i++) {
    g.model.day = i
    assert.doesNotMatch(
      JSON.stringify([g.log, g.story, finds, localNight(g)]),
      /\b(bells?|chimes?|belfry)\b/i,
    )
  }
})

test('each street find is one finite mesh with a grounded silhouette', async () => {
  const { findModel } = await import('../src/findModels.js')
  const { Group, MeshBasicMaterial } = await import('three')
  const materials = { base: new MeshBasicMaterial() }
  for (const item of Object.values(finds).flat()) {
    const group = new Group()
    findModel(item.id).finish(group, materials)
    assert.equal(group.children.length, 1, item.id)
    const { geometry } = group.children[0]
    geometry.computeBoundingBox()
    const { min, max } = geometry.boundingBox
    assert.ok(min.y >= -0.005 && min.y < 0.025 && max.y < 0.5, item.id)
    assert.ok(max.x - min.x > 0.18 && max.z - min.z > 0.12, item.id)
    assert.ok(geometry.index.count < 6000, item.id)
    geometry.dispose()
  }
  materials.base.dispose()
})
