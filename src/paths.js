// X and Z in street units. Walking surfaces are a union of rectangles around
// a single central obstacle. Planks and the bridge share the paving height.
const souk = [
  [-15.5, -4.04, 15.5, 5.61],
  [-2.32, -9.58, 2.32, -4],
  [-3.17, 5.6, 3.17, 10.48],
]
const rialto = [
  [-15.5, -4.04, -12.39, 5.86],
  [-8.16, -4.04, 15.5, 5.86],
  [-12.6, -0.17, -8, 1.57],
  [10.58, 5.82, 13.45, 9.13],
  [-15.4, 5.82, -12.55, 9.13],
]
export const sites = [
  [-13.6, -3.76],
  [14.04, -3.7],
  [-6.18, -3.56],
  [6.45, -3.57],
  [-14.77, 3.31],
  [13.14, 4.59],
]
export const positions = (city) =>
  city === 'venice'
    ? [...sites.slice(0, 5), [12.25, 8.16]]
    : [sites[0], [0, -8.82], ...sites.slice(2, 5), [14.4, 4.1]]
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const center = [0, -0.842],
  radius = 1.81
const rects = (city) => (city === 'venice' ? rialto : souk)
export function constrain(p, city = 'damascus') {
  let best,
    score = Infinity
  for (const [x, z, u, v] of rects(city)) {
    const q = [clamp(p[0], x, u), clamp(p[1], z, v)],
      d = dist(p, q)
    if (d < score) {
      score = d
      best = q
    }
  }
  const a = Math.atan2(best[1] - center[1], best[0])
  return dist(best, center) < radius ? [radius * Math.cos(a), center[1] + radius * Math.sin(a)] : best
}
// Find the interval of the segment lying in each rectangle, then check that
// they cover the entire walk. This also handles clicks inside the canal.
export function clearPath(a, b, city = 'damascus') {
  const dx = b[0] - a[0],
    dz = b[1] - a[1]
  const t = clamp((-a[0] * dx + (center[1] - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1)
  if (Math.hypot(a[0] + t * dx, a[1] + t * dz - center[1]) < 1.75) return false
  let end = 0
  const segments = []
  for (const rect of rects(city)) {
    let low = 0,
      high = 1
    for (let i = 0; i < 2; i++) {
      const dir = b[i] - a[i]
      if (Math.abs(dir) < 1e-7) {
        if (a[i] < rect[i] - 1e-6 || a[i] > rect[i + 2] + 1e-6) high = -1
      } else {
        const u = (rect[i] - a[i]) / dir,
          v = (rect[i + 2] - a[i]) / dir
        low = Math.max(low, Math.min(u, v))
        high = Math.min(high, Math.max(u, v))
      }
    }
    if (high >= low) segments.push([low, high])
  }
  for (let [low, high] of segments.sort((a, b) => a[0] - b[0]))
    if (low <= end + 1e-6) end = Math.max(end, high)
  return end > 1 - 1e-6
}
const networks = {}
function network(city) {
  if (networks[city]) return networks[city]
  const ring = Array.from({ length: 16 }, (_, i) => [
    1.86 * Math.cos((i * Math.PI) / 8),
    center[1] + 1.86 * Math.sin((i * Math.PI) / 8),
  ])
  const points = [
    ...ring,
    ...(city === 'venice'
      ? [
          [-12.53, 0.02],
          [-12.53, 1.39],
          [-8, 0.02],
          [-8, 1.39],
          [10.86, 5.84],
          [13.24, 5.84],
          [-15.1, 5.84],
          [-12.79, 5.84],
        ]
      : [
          [-2.1, -4.02],
          [2.1, -4.02],
          [-2.91, 5.6],
          [2.91, 5.6],
        ]),
  ]
  const cost = points.map((a) => points.map((b) => (clearPath(a, b, city) ? dist(a, b) : Infinity)))
  return (networks[city] = { points, cost })
}
export function route(from, to, city = 'damascus') {
  from = constrain(from, city)
  to = constrain(to, city)
  if (clearPath(from, to, city)) return [to]
  const { points, cost } = network(city)
  const todo = new Set(points.keys()),
    prev = [],
    d = points.map((p) => (clearPath(from, p, city) ? dist(from, p) : Infinity))
  let best = Infinity,
    last
  while (todo.size) {
    let j
    for (let i of todo) if (d[i] < (d[j] ?? Infinity)) j = i
    if (j === undefined || d[j] >= best) break
    todo.delete(j)
    const len = d[j] + dist(points[j], to)
    if (len < best && clearPath(points[j], to, city)) {
      best = len
      last = j
    }
    for (let k of todo)
      if (d[k] > d[j] + cost[j][k]) {
        d[k] = d[j] + cost[j][k]
        prev[k] = j
      }
  }
  if (last === undefined) return []
  const path = [to]
  while (last !== undefined) {
    path.unshift(points[last])
    last = prev[last]
  }
  return path
}
