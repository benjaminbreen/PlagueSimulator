import { distance } from './atlas.js'
const clamp = (n, l, h) => Math.max(l, Math.min(h, n))
const inside = ([x, z], [a, b, c, d]) => x > a && x < c && z > b && z < d
function clear(a, b, walls) {
  for (const r of walls) {
    let from = 0,
      to = 1
    for (let k = 0; k < 2; k++) {
      const v = b[k] - a[k]
      if (Math.abs(v) < 1e-8) {
        if (a[k] <= r[k] || a[k] >= r[k + 2]) {
          to = -1
          break
        }
        continue
      }
      const l = (r[k] - a[k]) / v,
        h = (r[k + 2] - a[k]) / v
      from = Math.max(from, Math.min(l, h))
      to = Math.min(to, Math.max(l, h))
    }
    if (from < to - 1e-7) return false
  }
  return true
}
export function navigation(w, h, boxes) {
  const X = w - 0.52,
    Z = h - 0.53
  const walls = boxes.map(({ x, z, u, d }) => [
    x - u / 2 - 0.34,
    z - d / 2 - 0.34,
    x + u / 2 + 0.34,
    z + d / 2 + 0.34,
  ])
  const free = (p) => Math.abs(p[0]) <= X && Math.abs(p[1]) <= Z && !walls.some((r) => inside(p, r))
  const corners = []
  for (const [a, b, c, d] of walls)
    for (let x of [a, c]) for (let z of [b, d]) if (free([x, z])) corners.push([x, z])
  const line = (p, q) => clear(p, q, walls)
  const edges = corners.map((p) => corners.map((q) => (line(p, q) ? distance(p, q) : Infinity)))
  function constrain([x, z]) {
    const p = [clamp(x, -X, X), clamp(z, -Z, Z)]
    if (free(p)) return p
    let best = Infinity,
      answer
    function test(q) {
      const d = distance(p, q)
      if (d < best && free(q)) {
        answer = q
        best = d
      }
    }
    for (const [a, b, c, d] of walls) {
      test([a, p[1]])
      test([c, p[1]])
      test([p[0], b])
      test([p[0], d])
    }
    for (const v of corners) test(v)
    return answer?.slice() ?? [0, 2]
  }
  function route(p, dest) {
    const q = constrain(dest)
    if (line(p, q)) return [q]
    const scores = corners.map((c) => (line(p, c) ? distance(p, c) : Infinity))
    const previous = [],
      done = new Set()
    let best = Infinity,
      last
    while (true) {
      let i = -1
      scores.forEach((s, k) => {
        if (!done.has(k) && s < best && (i < 0 || s < scores[i])) i = k
      })
      if (i < 0) break
      done.add(i)
      const finish = scores[i] + distance(corners[i], q)
      if (finish < best && line(corners[i], q)) {
        best = finish
        last = i
      }
      edges[i].forEach((d, k) => {
        if (scores[i] + d < scores[k]) {
          scores[k] = scores[i] + d
          previous[k] = i
        }
      })
    }
    if (last == null) return []
    const out = [q]
    while (last != null) {
      out.unshift(corners[last].slice())
      last = previous[last]
    }
    return out
  }
  return { free, line, constrain, route }
}
