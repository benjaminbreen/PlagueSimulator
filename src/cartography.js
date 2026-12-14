import { point, distance } from './atlas.js'

// The overview and compass use the same parcels, walking paths and shore
// outlines as the street. Map coordinates increase east and south.
function ink(c, m, mini) {
  const line = (points, color, width, fill) => {
    c.beginPath()
    for (let p of points) c.lineTo(...p)
    if (fill) {
      c.closePath()
      c.fillStyle = fill
      c.fill()
    }
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke()
  }
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.fillStyle = m.east ? '#b1ab73' : '#597f7c'
  c.fillRect(-400, -250, 950, 500)
  if (m.east) {
    line(m.walls, '#944839', 2.4, '#c0a371')
    line(m.river, '#426e70', 5)
  } else for (let [i, poly] of m.land.entries()) line(poly, '#e3cca1', 0.95, i === 2 ? '#a39e67' : '#c5a775')
  for (let [x, z, w, d, t] of m.soil) {
    c.fillStyle = t === 'grain' ? '#bb873a' : '#6c8148'
    c.fillRect(x - w / 2, z - d / 2, w, d)
    c.fillStyle = '#e1cb895e'
    for (let u = 1; u < w; u += 1.5) c.fillRect(x - w / 2 + u, z - d / 2, 0.39, d)
  }
  for (let e of m.edges) line([e.a, e.b], e.bridge ? '#5c3b2b' : '#8c693f', e.r * 2 + 0.61)
  for (let e of m.edges) line([e.a, e.b], e.bridge ? '#ecd3a2' : '#ffe3ac', e.r * 2)
  for (let p of m.blocks) line(p.corners, '#977043', 0.25, '#b6815a')
  for (let p of m.stalls) line(p.corners, '#632f26', 0.21, '#b04b32')
  for (let p of m.lots)
    line(
      p.corners,
      '#704732',
      0.29,
      mini ? '#98674b' : ['#ae724e', '#a6624c', '#9f6941', '#b58059'][p.id % 4],
    )
  for (let [, x, z, w, d, a] of m.landmarks) {
    c.save()
    c.translate(x, z)
    c.rotate(-a)
    c.fillStyle = '#603c32'
    c.fillRect(-w / 2, -d / 2, w, d)
    c.fillStyle = '#d99c59'
    c.fillRect(-w / 2 + 1, -d / 2 + 1, w - 2, d - 2)
    c.restore()
  }
  if (m.east) {
    c.fillStyle = '#f6d7a1'
    c.fillRect(-12.2, -62, 24.4, 8.89)
    line(
      [
        [-18, -55],
        [19, -55],
      ],
      '#ffebbf',
      2.91,
    )
    dot(c, [-8.46, -59.55], 1.92, '#547b71')
    dot(c, [0, -58], 1.34, '#629594')
  }
  for (let g of m.gates || [])
    line(
      [
        [g[0], g[1]],
        [g[0] + 0.02, g[1]],
      ],
      '#623d2d',
      5,
    )
}
function routeLine(c, p, route, size) {
  c.beginPath()
  c.moveTo(...p)
  for (const q of route) c.lineTo(...q)
  c.lineWidth = size
  c.strokeStyle = '#ac2d19'
  c.lineCap = 'round'
  c.setLineDash([size * 1.6, size * 1.6])
  c.stroke()
  c.setLineDash([])
}
function dot(c, p, r, fill, stroke = '#ffde98') {
  c.beginPath()
  c.arc(...p, r, 0, Math.PI * 2)
  c.fillStyle = fill
  c.fill()
  c.strokeStyle = stroke
  c.lineWidth = r * 0.14
  c.stroke()
}
export function miniMap(world) {
  const { map: m, clock } = world
  const base = document.createElement('canvas')
  base.width = 2000
  base.height = 1400
  const pen = base.getContext('2d')
  pen.scale(4, 4)
  pen.translate(174, 184)
  ink(pen, m, true)
  let stamp = 0,
    last
  return (node, p, yaw, path, objective) => {
    if (!node || (node === last && performance.now() - stamp < 95)) return
    stamp = performance.now()
    last = node
    const c = node.getContext('2d')
    c.resetTransform()
    c.translate(100, 100)
    c.scale(2.86, 2.86)
    c.translate(-p[0], -p[1])
    c.drawImage(base, -174, -184, 500, 350)
    for (let a of clock.residents)
      if (a.alive && !a.indoors && distance(p, a.p) < 35) dot(c, a.p, 0.72, '#37251a')
    if (path.length) routeLine(c, p, path, 0.86)
    for (let i = 0; i < m.stops.length; i++) {
      const q = point(m.stops[i])
      if (distance(p, q) < 34)
        dot(c, q, i === objective ? 2.18 : 1.28, i === objective ? '#ffc55f' : '#115154', '#34180f')
    }
    if (Array.isArray(objective)) dot(c, objective, 1.85, '#ffc355', '#56230b')
    for (const l of m.walk.terrain.ladders) {
      if (distance(p, l.foot) > 33) continue
      c.save()
      c.translate(...l.foot)
      c.rotate(-l.facing)
      c.strokeStyle = '#143b42'
      c.lineWidth = 0.82
      c.strokeRect(-1.1, -1.65, 2.2, 3.3)
      c.fillStyle = '#ffe4a0'
      c.fillRect(-0.81, -1.34, 1.62, 2.68)
      c.fillStyle = '#204c51'
      c.fillRect(-0.84, -0.31, 1.68, 0.62)
      c.restore()
    }
    for (const lot of clock.quarter.homes.keys()) {
      if (!lot.status.closed || distance(p, lot.door) > 34) continue
      dot(c, lot.door, 1.32, lot.status.empty ? '#423247' : '#a4402c', '#fff4da')
    }
    if (world.cat) dot(c, world.cat.p, 1.16, '#dd672c', '#4a2011')
    c.translate(...p)
    c.rotate(-yaw)
    c.beginPath()
    c.moveTo(0, -4)
    c.lineTo(2.25, 2)
    c.lineTo(0, 1)
    c.lineTo(-2.25, 2)
    c.closePath()
    c.fillStyle = '#fff'
    c.strokeStyle = '#301316'
    c.lineWidth = 0.85
    c.stroke()
    c.fill()
  }
}
export function overview(node, world, g, rural, index, choose) {
  const { map: m, clock } = world
  const ratio = Math.min(2, devicePixelRatio || 1)
  const w = node.clientWidth,
    h = node.clientHeight
  node.width = w * ratio
  node.height = h * ratio
  const ctx = node.getContext('2d')
  const [x, z] = m.fields.start
  const [l, t, r, b] = rural
    ? [x - 10, z - 59, x + 84, z + 36]
    : m.east
      ? [-81, -103, 168, 51]
      : [-130, -103, 73, 77]
  const scale = Math.min((w - 26) / (r - l), (h - 20) / (b - t))
  const dx = w * 0.5 - ((l + r) / 2) * scale,
    dy = h * 0.5 - ((t + b) / 2) * scale
  ctx.scale(ratio, ratio)
  ctx.save()
  ctx.translate(dx, dy)
  ctx.scale(scale, scale)
  ink(ctx, m, false)
  const p = g.pos,
    q = point(m.stops[index])
  const start = m.region(p) !== m.region(q) ? point(m.stops[rural ? m.ruralStart : 5]) : p
  routeLine(ctx, start, m.walk.route(start, q), 2.7 / scale)
  for (const a of clock.residents) if (a.alive && !a.indoors) dot(ctx, a.p, 1.6 / scale, '#32201a')
  ctx.restore()
  const gradient = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.7)
  gradient.addColorStop(0.48, '#35211600')
  gradient.addColorStop(1, '#24100bbc')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, w, h)
  ctx.font = '600 13px Archivo, sans-serif'
  ctx.textAlign = 'center'
  const markers = []
  const radius = Math.min(12, Math.max(8, scale * 4.55))
  m.stops.forEach((s, i) => {
    if (i >= m.ruralStart !== rural) return
    let u = dx + s[1] * scale,
      v = dy + s[2] * scale
    const selected = i === index
    markers.push([u, v, i])
    dot(
      ctx,
      [u, v],
      radius,
      selected ? '#f6cb81' : g.urban.seen.includes(i) ? '#275d55' : '#38261d',
      selected ? '#663921' : '#f1c888',
    )
    ctx.fillStyle = selected ? '#27130f' : '#fff4d9'
    ctx.fillText(i + 1, u, v + 4)
  })
  const u = dx + p[0] * scale,
    v = dy + p[1] * scale
  dot(ctx, [u, v], 5, '#fff', '#ad2719')
  const label = m.stops[index][0],
    labelWidth = ctx.measureText(label).width + 20
  const tx = Math.min(w - labelWidth / 2 - 4, Math.max(labelWidth / 2 + 4, dx + q[0] * scale))
  const ty = dy + q[1] * scale + (dy + q[1] * scale > 45 ? -26 : 28)
  ctx.fillStyle = '#261c15f5'
  ctx.fillRect(tx - labelWidth / 2, ty - 12, labelWidth, 24)
  ctx.fillStyle = '#ffdfa6'
  ctx.fillText(label, tx, ty + 4)
  ctx.fillStyle = '#2c1e14'
  ctx.fillText('▲', 21, 25)
  ctx.fillText('N', 21, 39)
  node.onclick = (e) => {
    const rect = node.getBoundingClientRect(),
      v = [e.clientX - rect.left, e.clientY - rect.top]
    markers.sort((a, b) => distance(v, a) - distance(v, b))
    if (distance(markers[0], v) < 22) choose(markers[0][2])
  }
}
