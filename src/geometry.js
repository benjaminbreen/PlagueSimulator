import * as T from 'three'

const cache = new Map()
const unit = (id, make) => {
  if (!cache.has(id)) cache.set(id, make())
  return cache.get(id)
}
export const tau = Math.PI * 2
export const tau4 = Math.PI / 2
export const vec = (...a) => new T.Vector3(...a)
export const tint = (c, f) => new T.Color(c).multiplyScalar(f)
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}

// Bake repeated primitives into a single indexed mesh for each surface.
// The same batch can be attached to a moving limb or to a static city block.
export class Batch {
  constructor() {
    this.bins = new Map()
    this.frame = new T.Matrix4()
  }
  local(x, y, z, angle, build) {
    const saved = this.frame
    this.frame = saved.clone().multiply(new T.Matrix4().makeRotationY(angle).setPosition(x, y, z))
    build()
    this.frame = saved
  }
  add(geometry, x, y, z, w, h, d, color, rotation, skin = 'base', uv = [1, 1]) {
    const q = new T.Quaternion()
    if (rotation instanceof T.Quaternion) q.copy(rotation)
    else if (rotation) q.setFromEuler(new T.Euler(...rotation, 'YXZ'))
    const mat = new T.Matrix4().compose(vec(x, y, z), q, vec(w, h, d)).premultiply(this.frame)
    const norm = new T.Matrix3().getNormalMatrix(mat)
    if (!this.bins.has(skin)) this.bins.set(skin, { pos: [], norm: [], color: [], uv: [], index: [] })
    const b = this.bins.get(skin),
      a = geometry.attributes,
      offset = b.pos.length / 3
    const v = vec(),
      c = new T.Color(color)
    for (let i = 0; i < a.position.count; i++) {
      v.fromBufferAttribute(a.position, i).applyMatrix4(mat)
      b.pos.push(v.x, v.y, v.z)
      v.fromBufferAttribute(a.normal, i).applyMatrix3(norm).normalize()
      b.norm.push(v.x, v.y, v.z)
      const ao = 0.86 + 0.14 * Math.min(1, Math.max(0, a.position.getY(i) + 0.55))
      b.color.push(c.r * ao, c.g * ao, c.b * ao)
      b.uv.push(a.uv.getX(i) * uv[0], a.uv.getY(i) * uv[1])
    }
    if (geometry.index) for (let i of geometry.index.array) b.index.push(i + offset)
    else for (let i = 0; i < a.position.count; i++) b.index.push(i + offset)
  }
  box(x, y, z, w, h, d, c, r, s, uv) {
    this.add(
      unit('box', () => new T.BoxGeometry()),
      x,
      y,
      z,
      w,
      h,
      d,
      c,
      r,
      s,
      uv,
    )
  }
  ball(x, y, z, w, h, d, c, r, n = 8) {
    this.add(
      unit('s' + n, () => new T.SphereGeometry(0.5, n, Math.max(4, n / 2))),
      x,
      y,
      z,
      w,
      h,
      d,
      c,
      r,
    )
  }
  oval(x, y, z, w, h, d, c, r) {
    this.add(
      unit('leaf', () => {
        const geo = new T.IcosahedronGeometry(0.5)
        geo.setAttribute('normal', geo.attributes.position.clone())
        geo.normalizeNormals()
        return geo
      }),
      x,
      y,
      z,
      w,
      h,
      d,
      c,
      r,
    )
  }
  cyl(x, y, z, rt, rb, h, c, n = 10, r, s) {
    const radius = Math.max(rt, rb),
      ratio = Math.round((rt / radius) * 100),
      base = Math.round((rb / radius) * 100)
    this.add(
      unit('c' + [ratio, base, n], () => new T.CylinderGeometry(ratio / 100, base / 100, 1, n)),
      x,
      y,
      z,
      radius,
      h,
      radius,
      c,
      r,
      s,
    )
  }
  rod(a, b, r, c, n = 6, top = r) {
    const v = vec(...a),
      t = vec(...b),
      point = v.clone().lerp(t, 0.5)
    const q = new T.Quaternion().setFromUnitVectors(vec(0, 1, 0), t.clone().sub(v).normalize())
    this.cyl(...point, top, r, v.distanceTo(t), c, n, q)
  }
  // Vary the section of clothing, jars, and carved mouldings over their height.
  lathe(x, y, z, profile, c, n = 12, depth = 1, fold = 0) {
    const positions = [],
      uv = [],
      idx = []
    profile.forEach(([py, r, off = 0], j) => {
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          angle = u * tau,
          radius = r * (i % 2 ? 1 - fold : 1)
        positions.push(Math.sin(angle) * radius, py, Math.cos(angle) * radius + off)
        uv.push(u, j / (profile.length - 1))
        const k = j * (n + 1) + i
        if (j && i) idx.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1)
      }
    })
    this.add(raw(positions, uv, idx), x, y, z, 1, 1, depth, c)
  }
  finish(parent, materials, cast = true) {
    for (const [key, b] of this.bins) {
      const geo = raw(b.pos, b.uv, b.index, b.norm)
      geo.setAttribute('color', new T.Float32BufferAttribute(b.color, 3))
      const mesh = new T.Mesh(geo, materials[key])
      mesh.castShadow = cast && key !== 'glow'
      mesh.receiveShadow = true
      parent.add(mesh)
    }
    this.bins.clear()
  }
}
export function raw(pos, uv, idx, norm) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  if (norm) g.setAttribute('normal', new T.Float32BufferAttribute(norm, 3))
  else g.computeVertexNormals()
  return g
}
export function texture(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const t = new T.CanvasTexture(canvas)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
export function materials(image) {
  const basic = (map, extra) =>
    new T.MeshStandardMaterial({ map, roughness: 0.92, vertexColors: true, ...extra })
  const out = {
    window: basic(null, { emissive: 0xff923c, emissiveIntensity: 0.01 }),
    base: basic(null),
    glow: new T.MeshBasicMaterial({ vertexColors: true }),
  }
  for (let [i, name] of ['paving', 'lime', 'tile', 'stone'].entries()) {
    const s = image.width / 2
    const map = texture(1024, 1024, (ctx) =>
      ctx.drawImage(image, s * (i % 2) + 3, s * (i >> 1) + 3, s - 6, s - 6, 0, 0, 1024, 1024),
    )
    out[name] = basic(map, { bumpMap: map, bumpScale: name === 'lime' ? 0.025 : 0.08 })
  }
  out.rug = basic(
    texture(256, 384, (ctx, w, h) => {
      ctx.fillStyle = '#962637'
      ctx.fillRect(0, 0, w, h)
      for (let [m, c, l] of [
        [5, '#ffe8ad', 4],
        [14, '#37222a', 10],
        [26, '#e7ae57', 4],
        [32, '#efd38e', 2],
      ]) {
        ctx.strokeStyle = c
        ctx.lineWidth = l
        ctx.strokeRect(m, m, w - 2 * m, h - 2 * m)
      }
      for (let [x, y, r] of [
        [128, 192, 80],
        [128, 80, 35],
        [128, 304, 35],
        [65, 80, 18],
        [191, 80, 18],
        [65, 304, 18],
        [191, 304, 18],
      ]) {
        for (let j = 0; j < 4; j++) {
          ctx.fillStyle = ['#e9b564', '#20434b', '#edd392', '#9a3929'][j]
          ctx.beginPath()
          for (let i = 0; i < 16; i++) {
            const a = (i * Math.PI) / 8,
              v = r * (i % 2 ? 0.65 : 1) * (1 - j * 0.23)
            ctx.lineTo(x + Math.cos(a) * v, y + Math.sin(a) * v)
          }
          ctx.fill()
        }
      }
      for (let i = 0; i < h; i += 3) {
        ctx.fillStyle = '#25160c33'
        ctx.fillRect(0, i, w, 1)
      }
    }),
  )
  out.wood = basic(
    texture(128, 256, (ctx, w, h) => {
      ctx.fillStyle = '#eaad7e'
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 130; i++) {
        ctx.fillStyle = 'rgba(45,19,8,' + (0.03 + (i % 8) * 0.03) + ')'
        ctx.fillRect((i * 71) % w, ((i * 73) % h) - 40, 1 + (i % 3), 50 + (i % 70))
      }
      for (let i = 0; i < 128; i += 16) {
        ctx.fillStyle = '#402318'
        ctx.fillRect(i, 0, 1.8, h)
      }
    }),
  )
  return out
}
