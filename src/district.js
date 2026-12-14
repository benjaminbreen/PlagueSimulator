import { shopClosed } from './walking.js'
import { houseCut, cutAttribute, updateCut } from './cutaway.js'
import { breeze, hearths } from './air.js'
import { workshop, hasShop } from './workshops.js'
import { casement } from './bays.js'
import { windowBay } from './stonework.js'
import { sheet } from './sculpt.js'
import { contactShadows } from './patina.js'
import { frontage } from './facades.js'
import * as T from 'three'
import { Batch, vec, tint, group, tau4, tau, texture } from './geometry.js'
import { random, pick } from './simulation.js'
import { inside, distance } from './atlas.js'
import { fixtures } from './streets.js'
import { monuments, drawBridge, waterfront } from './masonry.js'

const wood = 0x583425,
  gold = 0xecbe70,
  ivory = 0xffe7bc,
  clay = 0xa64c31
function floor(parent, mats, polygon, style, tone, y = 0) {
  const corners = polygon.map(([x, z]) => new T.Vector2(x, -z))
  const g = new T.ShapeGeometry(new T.Shape(corners))
  const uv = g.getAttribute('uv')
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 5, uv.getY(i) / 5)
  g.setAttribute(
    'color',
    new T.Float32BufferAttribute(
      Array.from({ length: uv.count }, () => new T.Color(tone).toArray()).flat(),
      3,
    ),
  )
  const mesh = new T.Mesh(g, mats[style])
  mesh.rotation.x = -tau4
  mesh.position.y = y
  mesh.receiveShadow = true
  parent.add(mesh)
}
// A street of two hundred houses needs only a handful of facade templates.
// The instances carry individual dyes, proportions, direction and position.
function houses(parent, mats, m) {
  const sets = []
  const all = m.lots.concat(m.blocks)
  for (const p of all) {
    p.counter = hasShop(p)
    p.transform = new T.Matrix4()
      .makeRotationY(p.a)
      .scale(vec(p.w / 6.6, p.stretch, p.d / 6.6))
      .multiply(new T.Matrix4().set(1, p.lean[0], 0, 0, 0, 1, 0, 0, 0, p.lean[1], 1, 0, 0, 0, 0, 1))
      .setPosition(p.x, 0, p.z)
    p.halfHeight = (p.floors * 3.25 + (m.east ? 0.84 : 2.6)) * p.stretch * 0.5
    p.radius = Math.hypot(p.w / 2 + 1.45, p.d / 2 + 1.7, p.halfHeight)
    p.shade = new T.Color(p.color)
    const tinted = p.tintRoll
    if (!m.east && tinted < 0.22) p.shade.lerp(new T.Color(0x954b37), 0.46)
    if (m.east && tinted > 0.67) p.shade.lerp(new T.Color(0xfff1d6), 0.69)
  }
  for (const detailed of [false, true])
    for (let style = 0; style < 4; style++)
      for (let floors = 1; floors <= (m.east ? 3 : 4); floors++) {
        const lots = all.filter((p) => p.floors === floors && p.style === style)
        if (!lots.length) continue
        const template = new T.Group()
        const b = new Batch(),
          rand = random(111 * floors + style * 3389 + (m.east ? 25 : 44))
        const fx = fixtures(b, m.east, rand),
          { house } = fx
        house(0, 3.3, 6.6, floors, 0, detailed, 0xffffff, style)
        frontage(b, fx, m.east, floors, style, detailed)
        const ht = floors * 3.25
        // The longer facades of Venetian merchants' houses have reused
        // carved panels between the windows, above the string course.
        if (!m.east && detailed && floors > 1 && style !== 0) {
          for (const d of [-1, 1]) {
            const x = d * 1.107,
              y = 5.461
            b.cyl(x, y, 3.334, 0.256, 0.245, 0.101, 0xd3bb95, 20, [tau4, 0, 0])
            b.cyl(x, y, 3.392, 0.208, 0.21, 0.027, 0x84543c, 20, [tau4, 0, 0])
            const petals = style === 1 ? 6 : 8
            for (let k = 0; k < petals; k++) {
              const a = (tau * k) / petals
              b.oval(x + 0.109 * Math.sin(a), y + 0.109 * Math.cos(a), 3.419, 0.066, 0.172, 0.067, ivory, [
                0,
                0,
                -a,
              ])
            }
          }
        }
        for (let face = 1; face <= 3; face++)
          b.local(0, 0, 0, face * tau4, () => {
            for (let f = 0; f < floors; f++)
              for (const [i, x] of (face === 2 ? [-2.08, 0, 2.08] : [-1.537, 1.537]).entries()) {
                const mode = (style + f + face * 2 + i) % 5
                if (mode === 0 || (m.east && f === 0 && i === 1)) continue
                const dx = 0.243 * Math.sin(f * 3.9 + face + style + i * 5)
                const y = (m.east && !f ? 1.37 : 0.723) + f * 3.25 + 0.123 * Math.cos(style + f + face)
                if (mode === 2 || mode === 4) {
                  casement(
                    b,
                    x + dx,
                    y,
                    3.3,
                    mode === 2 ? 0.839 : 1.072,
                    m.east && !f ? 0.695 : 1.13,
                    m.east,
                    style,
                    detailed && f === 0,
                    i % 2,
                    true,
                  )
                } else
                  windowBay(
                    b,
                    x + dx,
                    y,
                    3.3,
                    0.846 + 0.032 * style,
                    m.east && !f ? 0.564 : 1.096,
                    m.east,
                    style,
                    detailed && f === 0,
                    (f + face + style) % 2,
                    true,
                  )
              }
            if (!m.east && face !== 2) {
              // A single gable fills the gap beneath the roof instead of stacked strips.
              const g = new T.BufferGeometry()
              g.setAttribute(
                'position',
                new T.Float32BufferAttribute([-3.3, ht, 0, 3.3, ht, 0, 0, ht + 1.65, 0], 3),
              )
              g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1.32, 0, 0.66, 0.41], 2))
              g.computeVertexNormals()
              b.add(g, 0, 0, 3.3, 1, 1, 1, 0xffffff, null, 'lime')
            }
          })
        // When the roof is cut away, show a capped section of the
        // ground floor, with a dark core and dressed stone around the edge.
        b.box(0, 0.1, 0, 6.74, 0.3, 6.74, 0x674e3c)
        b.box(0, 0.23, 0, 6.25, 0.062, 6.25, 0x76503b, null, 'stone', [2, 2])
        if (detailed) {
          for (let side of [-1, 1]) {
            b.box(side * 2.869, 0.26, 0, 0.046, 0.019, 5.78, 0xc09765)
            b.box(0, 0.26, side * 2.869, 5.78, 0.019, 0.046, 0xc09765)
            for (let k of [-1, 1])
              b.box(side * 2.73, 0.263, k * 2.73, 0.173, 0.019, 0.173, 0xd2b180, [0, 0.785, 0])
          }
          for (let side = 0; side < 4; side++) {
            b.local(0, 0, 0, side * tau4, () => {
              for (let j = -3; j <= 3; j++) {
                if (side === 0 && j === 0) continue
                const tone = tint(m.east ? 0xe7c494 : 0xf6e1bc, 0.83 + 0.13 * Math.sin(style + side + 2 * j))
                b.box(j * 0.916, 0.235, 3.212, 0.896, 0.078, 0.348, tone)
              }
              b.box(0, 0.23, 2.996, 6.076, 0.083, 0.079, 0x352b26)
            })
          }
          b.box(0, 0.235, 3.23, 0.89, 0.078, 0.37, 0x91552b)
          for (let j = -2; j <= 2; j++) b.box(j * 0.167, 0.255, 3.25, 0.141, 0.044, 0.066, gold)
        }
        b.finish(template, mats)
        const meshes = template.children.map((part) => {
          const o = new T.InstancedMesh(part.geometry, part.material, lots.length)
          cutAttribute(o, lots.length)
          o.receiveShadow = true
          o.castShadow = part.castShadow
          o.frustumCulled = false
          o.userData.tint = [mats.lime, mats.stone].includes(part.material)
          o.instanceMatrix.setUsage(T.DynamicDrawUsage)
          parent.add(o)
          return o
        })
        sets.push({ lots, meshes, detailed, last: '' })
      }
  const frustum = new T.Frustum(),
    vp = new T.Matrix4(),
    ball = new T.Sphere(vec(), 9)
  return (pos, camera, limit, first, y) => {
    vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(vp)
    for (const p of all) {
      p.onScreen = false
      const radius = p.close ? 24 : 21
      p.close =
        camera.position.y < (p.close ? 42 : 36) && (p.x - pos[0]) ** 2 + (p.z - pos[1]) ** 2 < radius * radius
    }
    for (const set of sets) {
      const visible = []
      for (const p of set.lots) {
        const d2 = (p.x - pos[0]) ** 2 + (p.z - pos[1]) ** 2
        if (d2 > (limit + p.radius) ** 2 || p.close !== set.detailed) continue
        ball.center.set(p.x, p.halfHeight, p.z)
        ball.radius = p.radius
        if (!frustum.intersectsSphere(ball)) continue
        p.cut = first || p.id === m.occupiedRoof ? 0 : houseCut(p, pos, camera.position, y + 1.1)
        p.onScreen = true
        visible.push(p)
      }
      for (const mesh of set.meshes) updateCut(mesh, visible)
      const key = visible.map((p) => p.id).join()
      if (key === set.last && set.initialized) continue
      set.last = key
      set.initialized = true
      for (const mesh of set.meshes) {
        mesh.count = visible.length
        mesh.visible = !!mesh.count
        visible.forEach((p, i) => {
          mesh.setMatrixAt(i, p.transform)
          if (mesh.userData.tint) mesh.setColorAt(i, p.shade)
        })
        mesh.instanceMatrix.needsUpdate = true
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      }
    }
  }
}
function tree(m, b, x, z, s, rand, fruit = false) {
  m.walk.post(x, z, 0.05 * s)
  b.cyl(x, s * 0.35, z, 0.068 * s, 0.036 * s, s * 0.71, 0x704025, 6)
  for (let i = 0; i < 8; i++) {
    const a = i * 2.4,
      r = s * (i < 6 ? 0.245 : 0.08),
      u = x + Math.cos(a) * r,
      v = z + Math.sin(a) * r,
      h = s * (0.54 + rand() * 0.21 + (i >= 6 ? 0.19 : 0))
    b.rod([x, s * 0.33, z], [u, h, v], 0.047 * s, wood, 5, 0.016 * s)
    b.oval(u, h, v, s * 0.54, s * 0.52, s * 0.56, tint(fruit ? 0x658638 : 0x4e723d, 0.57 + rand() * 0.75), [
      a,
      a,
      0,
    ])
    if (fruit)
      for (let k = 0; k < 3; k++)
        b.ball(
          u + Math.cos(a + k) * 0.23 * s,
          h - 0.075 * s,
          v + Math.sin(a + k) * 0.23 * s,
          0.145,
          0.162,
          0.143,
          0xff963c,
        )
  }
}
function country(b, m, rand) {
  const { mill, mid } = m.fields
  const f = fixtures(b, m.east, rand)
  for (const [x, z, w, d, type] of m.soil) {
    b.box(x, 0.015, z, w, 0.084, d, type === 'grain' ? 0xbc903a : 0x785237)
    if (type === 'trees' && m.east) {
      for (let i = -1; i <= 1; i++)
        for (let j of [-1, 1]) tree(m, b, x + i * w * 0.344, z + j * 2.46, 3.49 + rand(), rand, true)
    } else {
      for (let i = 0; i < w - 1; i += 1.36) {
        const u = x - w / 2 + i + 0.7
        b.box(u, 0.079, z, 0.86, 0.196, d - 0.21, 0x937042)
        if (type === 'trees') {
          for (let s of [-1, 1]) b.cyl(u, 0.84, z + s * (d / 2 - 0.4), 0.067, 0.082, 1.68, wood)
          b.box(u, 1.19, z, 0.046, 0.05, d - 0.57, wood)
        }
        for (let j = 0; j < d - 1; j += 0.659) {
          const v = z - d / 2 + 0.52 + j
          if (type === 'grain') {
            for (let k of [-0.22, 0.25]) {
              b.oval(u + k, 0.59, v, 0.659, 1.2 + rand() * 0.42, 0.69, tint(0xc99939, 0.82 + rand() * 0.38), [
                0,
                rand(),
                0.11,
              ])
              b.rod([u + k, 0.97, v], [u + k + 0.107, 1.29, v], 0.043, 0xf9cf6a, 4)
            }
          } else if (type === 'trees') {
            b.rod([u, 0.13, v], [u + 0.166, 1.23, v], 0.051, wood)
            b.oval(u, 1.213, v, 0.642, 0.568, 0.933, 0x607637)
          } else {
            for (let k of [-1, 1])
              b.oval(u + 0.106 * k, 0.341, v, 0.456, 0.541, 0.396, tint(0x609040, 0.64 + rand() * 0.66), [
                0,
                0,
                -0.52 * k,
              ])
          }
        }
      }
    }
    if (m.east) {
      b.box(x + w * 0.5 - 0.28, 0.092, z, 0.422, 0.033, d, 0x45908d)
      for (let k of [-1, 1]) b.box(x + w * 0.5 - 0.28 + k * 0.248, 0.12, z, 0.096, 0.142, d, 0xc49c68)
    }
    for (let k of [-1, 1]) {
      for (let j = 0; j <= 5; j++)
        b.cyl(x - w / 2 + (j * w) / 5, 0.459, z + (k * d) / 2, 0.058, 0.079, 0.9, wood, 6)
      for (let y of [0.34, 0.71]) b.box(x, y, z + (k * d) / 2, w, 0.097, 0.081, 0x97613a)
    }
  }
  b.local(mill[0] - 6, 0, mill[1] + 3, 0, () => {
    f.house(0, 3, 6, 1, 0, true, 0xf6c894)
    for (let i = -1; i <= 1; i++) {
      f.jar(i, 0, 3.5, 1.1, clay)
      f.crate(i - 1.7, 4.61, 0.71)
    }
  })
  if (m.east) {
    b.box(mill[0] - 2.11, 0.033, mill[1] + 8, 1.71, 0.055, 12, 0x458f92)
    for (let i of [-1, 1]) b.box(mill[0] - 2.11 + i * 0.92, 0.19, mill[1] + 8, 0.24, 0.39, 12, 0xb8a588)
  } else {
    b.box(mill[0] - 2, 0.49, mill[1] + 4, 1.7, 0.861, 1.36, wood)
    for (let k of [-1, 1]) b.box(mill[0] - 2 + k * 0.68, 1.28, mill[1] + 4, 0.15, 2.55, 0.17, wood)
    b.box(mill[0] - 2, 2.52, mill[1] + 4, 2, 0.2, 0.24, wood)
    b.cyl(mill[0] - 2, 1.9, mill[1] + 4, 0.105, 0.12, 1.64, 0x92633e)
  }
  for (const [x, z, jar] of m.supplies) {
    if (jar) f.jar(x, 0.014, z, 1.1, clay)
    else for (let k = 0; k < 3; k++) b.cyl(x, 0.19 + 0.383 * k, z, 0.47, 0.46, 0.367, 0xc99958, 9)
  }
  // Grass in the margins, with clusters of small flowers by the paths.
  for (let k = 0; k < 950; k++) {
    const x = mid[0] - 22 + rand() * 86,
      z = mid[1] - 51 + rand() * 84
    if (!m.east && !inside([x, z], m.land[2])) continue
    const gap = m.locate([x, z]).gap
    if (
      gap < 0.61 ||
      gap > 10 ||
      m.soil.some(([u, v, w, d]) => Math.abs(x - u) < w / 2 + 0.36 && Math.abs(z - v) < d / 2 + 0.31)
    )
      continue
    const c = pick(rand, [0x64753f, 0x4d672f, 0x829044, 0x8d913c])
    for (let l = -1; l <= 1; l++) {
      b.oval(x + l * 0.059, 0.104, z, 0.086, 0.176 + rand() * 0.283, 0.083, c, [0, k, -l * 0.45])
      if (k % 6 === 0)
        b.ball(x + l * 0.1, 0.211 + rand() * 0.067, z, 0.104, 0.061, 0.14, l ? 0xf9df8b : 0xfa8850, null, 5)
    }
  }
  for (let k = 0; k < 66; k++) {
    const x = mid[0] - 17 + rand() * 75,
      z = mid[1] - 46 + rand() * 69
    if (
      (m.east || inside([x, z], m.land[2])) &&
      m.locate([x, z]).gap > 4.1 &&
      m.soil.every(([u, v, w, d]) => Math.abs(x - u) > w / 2 + 1.5 || Math.abs(z - v) > d / 2 + 1.5) &&
      m.lots.every((h) => distance([h.x, h.z], [x, z]) > 6)
    )
      tree(m, b, x, z, rand() * 2 + 2.6, rand, true)
  }
}
function terrain(parent, mats, m, rand) {
  const b = new Batch()
  mats.soil = new T.MeshStandardMaterial({
    roughness: 1,
    vertexColors: true,
    map: texture(256, 256, (c, w, h) => {
      c.fillStyle = '#e1d6bb'
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 5600; i++) {
        c.fillStyle = i % 2 ? '#7c653b31' : '#fffde564'
        c.fillRect(rand() * 256, rand() * 256, 2 + rand() * 4, rand() * 3)
      }
    }),
  })
  if (!m.east) {
    // Fired bricks in a herringbone bond. Four cells repeat on each axis.
    const bricks = texture(1024, 1024, (c) => {
      c.scale(2, 2)
      c.fillStyle = '#896752'
      c.fillRect(0, 0, 512, 512)
      const palette = ['#ca906b', '#a9745d', '#b47a63', '#cb9471', '#b97f62', '#c48f73']
      const wear = random(6612)
      for (let i = 0; i < 16; i++)
        for (let j = 0; j < 16; j++) {
          const slot = (i + j) % 4
          if (slot % 2) continue
          // Render edge bricks across the wrap with the very same chips and glaze.
          const chipped = () => 1 + wear() * 2.7
          const outline = [
            [chipped(), 0.6],
            [28, 0.37 + wear() * 0.66],
            [64 - chipped(), 0.71],
            [63.34, chipped()],
            [63.21, 32 - chipped()],
            [64 - chipped(), 31.34],
            [40, 31.1 + wear() * 0.5],
            [chipped(), 31.26],
            [0.61, 32 - chipped()],
            [0.75, chipped()],
          ]
          const col = pick(wear, palette),
            light = wear() * 0.16 + 0.08
          const flecks = Array.from({ length: 220 }, () => [
            wear() * 63,
            wear() * 31,
            0.4 + wear() ** 3 * 2.5,
            wear() * 1.9,
          ])
          const nick = wear() < 0.18,
            offset = wear() * 36 + 8
          const draw = (x, y) => {
            c.save()
            c.translate(x, y)
            if (slot === 2) {
              c.translate(32, 0)
              c.rotate(Math.PI * 0.5)
            }
            c.beginPath()
            for (const pt of outline) c.lineTo(...pt)
            c.closePath()
            c.fillStyle = col
            c.fill()
            c.clip()
            const shade = c.createLinearGradient(4, 2, 58, 32)
            shade.addColorStop(0, 'rgba(255,215,167,' + light + ')')
            shade.addColorStop(0.43, '#dc9a5a0c')
            shade.addColorStop(1, '#421a142d')
            c.fillStyle = shade
            c.fillRect(0, 0, 64, 32)
            c.strokeStyle = '#ffddaf69'
            c.lineWidth = 2
            c.stroke()
            c.translate(0, -0.72)
            c.strokeStyle = '#57271773'
            c.lineWidth = 1.4
            c.stroke()
            for (let k = 0; k < flecks.length; k++) {
              c.fillStyle = k % 3 ? '#fff3cc24' : '#53272129'
              c.fillRect(...flecks[k])
            }
            if (nick) {
              c.beginPath()
              c.moveTo(offset, 0)
              c.lineTo(offset + 4.2, 5)
              c.lineTo(offset + 4, 7)
              c.lineTo(offset + 9, 11)
              c.lineWidth = 0.64
              c.strokeStyle = '#52251673'
              c.stroke()
            }
            c.restore()
          }
          draw(i * 32, j * 32)
          if (i === 15) draw(-32, j * 32)
          if (j === 15) draw(i * 32, -32)
        }
    })
    const mat = mats.paving
    mat.map.dispose()
    mat.map = mat.bumpMap = bricks
    mat.bumpScale = 0.038
  }
  if (m.east) {
    floor(
      parent,
      mats,
      [
        [-180, -185],
        [395, -185],
        [395, 159],
        [-180, 159],
      ],
      'soil',
      0x9ba764,
      -0.055,
    )
    floor(parent, mats, m.walls, 'paving', 0xf5c69d, -0.022)
    // The river and its banks share the same centreline as swimming.
    // Scroll the small ripples downstream and break up the bank with reeds.
    const rng = random(m.seed + 1885)
    mats.current = new T.MeshStandardMaterial({ color: 0x43837e, roughness: 0.52 })
    const seconds = { value: 0 }
    mats.current.userData.seconds = seconds
    mats.current.onBeforeCompile = (shader) => {
      shader.uniforms.riverTime = seconds
      shader.vertexShader =
        'varying vec3 riverPoint;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
        #include <begin_vertex>
        riverPoint=position;
      `,
        )
      shader.fragmentShader =
        'uniform float riverTime; varying vec3 riverPoint;\n' +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          `
        #include <color_fragment>
        vec2 q=riverPoint.xz;
        float t=riverTime;
        float current=sin(5.3*q.y+sin(2.1*q.x-1.6*t)+0.9*t);
        float curl=sin(2.7*q.x-.9*t+current);
        float foam=sin(23.*q.y+1.73*curl+sin(3.*q.x-2.*t)+3.1*t);
        float fleck=sin(42.*q.y+2.4*current-1.7*t+curl);
        float glint=pow(max(0.,.56*foam+.44*fleck),7.);
        float angle=1.-normalize(cameraPosition-riverPoint).y;
        diffuseColor.rgb=mix(vec3(.012,.105,.107),vec3(.058,.319,.26),.48+.21*current+.11*curl+.09*foam);
        diffuseColor.rgb+=vec3(.28,.37,.34)*angle*angle*(.5+.29*foam+.15*fleck);
        diffuseColor.rgb+=vec3(.91,.85,.62)*glint*(.47+.38*curl);
      `,
        )
    }
    for (let i = 1; i < m.river.length; i++) {
      const a = m.river[i - 1],
        c = m.river[i]
      const len = distance(a, c)
      b.local((a[0] + c[0]) / 2, 0, (a[1] + c[1]) / 2, Math.atan2(a[1] - c[1], c[0] - a[0]), () => {
        b.box(0, 0.014 + i * 0.00009, 0, len + 1, 0.07, 5.4, 0xffffff, null, 'current')
        for (const k of [-1, 1]) {
          for (let j = 0; j < len * 1.9; j++) {
            const x = rng() * len - len / 2
            const r = rng() * 0.22
            b.oval(
              x,
              0.006,
              k * (2.68 + r),
              0.33 + r * 2,
              0.1 + r,
              0.38 + r,
              pick(rng, [0x817355, 0x90765c, 0x9f946a, 0x646043, 0xbda888]),
              [0, x, 0],
            )
            if (rng() < 0.79) continue
            for (let blade = 0; blade < 7; blade++) {
              const lean = rng() - 0.5
              const h = 0.18 + rng() ** 2 * 0.61
              b.oval(
                x + lean * 0.54,
                h / 2,
                k * (2.52 + 0.38 * rng()),
                0.074,
                h,
                0.05,
                pick(rng, [0x6a802e, 0x99a83e, 0xbb9944, 0x61733d]),
                [0.24 * k, 0, lean],
              )
            }
          }
        }
      })
    }
  } else
    for (let [i, poly] of m.land.entries()) {
      floor(parent, mats, poly, i !== 2 ? 'paving' : 'soil', i !== 2 ? 0xfbf1dd : 0x95a759, -0.023)
      for (let k = 0; k < poly.length; k++) {
        let a = poly[k],
          c = poly[(k + 1) % poly.length]
        const d = distance(a, c)
        b.box(
          (a[0] + c[0]) / 2,
          -0.66,
          (a[1] + c[1]) / 2,
          d + 0.32,
          1.38,
          0.73,
          i === 2 ? wood : ivory,
          [0, Math.atan2(a[1] - c[1], c[0] - a[0]), 0],
          i === 2 ? 'wood' : 'stone',
          [d / 3, 1],
        )
      }
    }
  // Group footway stones into small sectors for frustum culling.
  const walks = new Map()
  m.edges.forEach(({ a, b: c, d, r, bridge, field }, i) => {
    if (bridge) return
    const theta = Math.atan2(a[1] - c[1], c[0] - a[0])
    const rustic = field || (m.east && a[0] >= 155)
    b.local((a[0] + c[0]) / 2, 0, (a[1] + c[1]) / 2, theta, () => {
      if (!rustic) {
        // A lighter tint on the same bond marks the walked paths.
        const y = -0.018 + i * 0.000092
        if (m.east && r >= 1.78 && !/court|arcades/.test(m.edges[i].name)) {
          // Flanking walks beside the central riding track. Stop short
          // of junctions and leave the route mesh uninterrupted.
          const key = Math.floor(a[0] / 28) + ',' + Math.floor(a[1] / 28)
          if (!walks.has(key)) walks.set(key, new Batch())
          const paving = walks.get(key)
          paving.frame.copy(b.frame)
          const length = d - 2 * Math.min(2.44, 0.23 * d)
          for (const sign of [-1, 1]) {
            const width = Math.min(0.899, r * 0.53)
            const pieces = Math.ceil(length / 0.821)
            for (let j = 0; j < pieces; j++) {
              const x = length * ((j + 0.5) / pieces - 0.5)
              const z = (r - 0.42 * width) * sign
              const col = tint(0xf5daae, 0.75 + 0.113 * Math.cos(11.53 * j + 3 * i + sign))
              sheet(
                paving,
                3,
                3,
                (u, v, k, l) => [
                  x + ([-0.496, -0.45, 0.467, 0.496][k] * length) / pieces,
                  [-0.023, -0.002, 0.002, -0.022][l] + 0.000098 * i,
                  z + width * [0.51, 0.446, -0.439, -0.49][l],
                  (k === 0 || k === 3 ? 0.53 : 1) * [0.28, 0.99, 1, 0.41][l],
                  u * 0.199,
                  v * 0.201,
                ],
                col,
                { material: 'stone' },
              )
            }
          }
        }
        b.box(0, y - 0.037, 0, d, 0.074, 2 * r, m.east ? 0xfbd0a8 : 0xfdf4e3, null, 'paving', [
          d / 5,
          r * 0.4,
        ])
      } else {
        b.box(0, -0.049 + i * 0.0001, 0, d + 0.78, 0.097, 2 * r + 0.77, 0xe1b681, null, 'soil', [d / 5, 1])
        b.cyl(-d / 2, -0.036 + i * 0.0001, 0, r + 0.38, r + 0.34, 0.088, 0xe1b681, 16, null, 'soil')
      }
    })
  })
  for (const paving of walks.values()) paving.finish(parent, mats, false)
  b.finish(parent, mats, false)
}
export function district(parent, mats, m, cutaway) {
  const rand = random(m.seed + 161)
  terrain(parent, mats, m, rand)
  contactShadows(mats, m)
  parent = group(parent)
  const homes = houses(parent, mats, m)
  const seconds = breeze(mats),
    smoke = hearths(parent, m)
  const parts = [],
    boats = [],
    lights = []
  // Large assemblies are partitioned so distant alleys incur no draw cost.
  function chunk(x, z, r, fn) {
    const obj = group(parent, x, 0, z),
      b = new Batch()
    const fx = fixtures(b, m.east, rand)
    fn(b, fx)
    b.finish(obj, mats)
    parts.push({ x, z, r, obj })
    return obj
  }
  // Keep each ladder in a single batch, including the blue bindings.
  for (const l of m.walk.terrain.ladders) {
    const [x, z] = l.base
    const ladder = chunk(x, z, l.height + 2, (b) => {
      const [nx, nz] = l.outward
      const along = (y, side, depth = 0) => [
        ((l.top[0] - x) * y) / l.height + nz * side + nx * depth,
        y,
        ((l.top[1] - z) * y) / l.height - nx * side + nz * depth,
      ]
      for (const side of [-0.387, 0.387]) {
        b.rod(along(0, side), along(l.height + 0.72, side), 0.067, 0x774227, 8, 0.056)
        for (const h of [0.24, l.height + 0.14, l.height + 0.59]) {
          b.rod(along(h - 0.108, side), along(h + 0.102, side), 0.073, 0x1c6870, 8)
          for (const d of [-0.102, 0.102])
            b.rod(along(h + d, side), along(h + d + 0.035, side), 0.077, gold, 8)
        }
        b.rod(along(l.height - 0.17, side), along(l.height - 0.17, side, -0.44), 0.037, wood)
      }
      for (let n = 1; n <= l.steps; n++) {
        const y = (l.height * n) / l.steps
        b.rod(along(y, -0.442), along(y, 0.442), 0.049, n % 3 ? 0xc3894d : 0xe2aa62, 7)
      }
    })
    ladder.userData.ladder = l
  }
  if (m.east) {
    const rng = random(m.seed + 1011)
    for (let i = 1; i < m.river.length; i++) {
      const a = m.river[i - 1],
        c = m.river[i]
      for (let j = 0; j < 5; j++) {
        const f = (j + 0.4) / 5,
          x = a[0] + (c[0] - a[0]) * f,
          z = a[1] + (c[1] - a[1]) * f - 8 - rng() * 8
        if (!m.walk.free([x, z]) || m.locate([x, z]).gap < 6) continue
        chunk(x, z, 6, (b) => {
          const y = 3.4 + rng() * 3.1
          b.rod([0, -0.1, 0], [0.16, y * 0.7, 0], 0.16, wood, 8, 0.056)
          for (let j = 0; j < 10; j++) {
            const r = (0.3 + 0.54 * rng()) * y * 0.29
            const u = r * Math.sin(j * 2.4),
              v = r * Math.cos(j * 2.4),
              h = y * (0.46 + rng() * 0.48)
            b.rod([0.11, h * 0.66, 0], [u, h, v], 0.063, wood, 6, 0.021)
            b.oval(u, h, v, 1.55, 2.22, 1.6, pick(rng, [0x77843a, 0x75863a, 0x63723b, 0x476333]), [
              u * 0.54,
              j,
              v * 0.46,
            ])
          }
        })
        m.walk.post(x, z, 0.16)
      }
    }
  }
  const streetColor = [0x225d6b, 0xb43723, 0xc46f19, 0x86273d, 0x374e87]
  for (let [i, p] of m.stalls.entries()) {
    chunk(p.x, p.z, 4, (b, f) =>
      b.local(0, 0, 0, p.a, () => {
        f.stall(0, 0, 0, streetColor[(i + 1) % 5], p.kind)
        if (m.east) b.box(0, 0.008, 1.35, 3.16, 0.03, 1.21, 0xffdab7, null, 'rug')
        f.jar(-1.92, 0.014, 0.03, 1.49, clay)
        f.crate(1.28, -0.45, 0.94)
        for (let k = 0; k < 3; k++) f.jar(1 + k * 0.31, 0.94, -0.45, 0.54, k % 2 ? 0x9c3a19 : 0x308078)
        // A rail with hanging samples, weighted at the selvedge.
        b.rod([-1.91, 2.667, -0.838], [1.91, 2.667, -0.838], 0.048, wood)
        for (let k = 0; k < 5; k++) {
          const c = pick(rand, streetColor),
            length = 1.134 + 0.303 * Math.cos(31 * i + 8 * k)
          const sample = (u, v) => {
            const wave = Math.sin(13 * u + 2 * v + k)
            return [
              (k - 2) * 0.55 + (u - 0.5) * 0.522,
              2.665 - v * length + 0.034 * wave * v,
              -0.79 + 0.053 * wave + 0.088 * v,
              0.83 + 0.234 * wave,
              u,
              v,
            ]
          }
          sheet(b, 8, 4, sample, c, { reverse: true, material: 'linen' })
          for (const start of [0.831, 0.894])
            sheet(
              b,
              8,
              1,
              (u, v) => {
                const a = sample(u, start + v * 0.026)
                a[2] += 0.009
                return a
              },
              ivory,
              { reverse: true, material: 'linen' },
            )
        }
      }),
    )
    lights.push([p.x, 1.87, p.z])
  }
  if (m.east) {
    // Suspended lanterns, trailing jasmine and woven shade at the souk.
    for (const [j, z] of [-21.53, -27.75, -33.23].entries()) {
      const left = -10.29,
        right = 1.43
      const strand = (u) => [
        left + (right - left) * u,
        5.32 - 1.69 * Math.sin(Math.PI * u),
        z + 0.24 * Math.sin(Math.PI * u),
      ]
      const shade = chunk(-4.43, z, 8, (b, f) =>
        b.local(4.43, 0, -z, 0, () => {
          for (let k of [left, right]) {
            b.cyl(k, 2.624, z, 0.084, 0.111, 5.31, wood, 8)
            for (let y of [0.343, 3.26, 4.57, 5.25]) b.cyl(k, y, z, 0.127, 0.149, 0.138, gold)
            b.ball(k, 5.431, z, 0.22, 0.281, 0.222, gold)
            if (j !== 2) {
              f.jar(k, 0, z, 1.92, j ? 0x3d7870 : clay)
              for (let i = 0; i < 15; i++) {
                const a = i * 2.4,
                  y = 1.25 + (i % 5) * 0.577
                const p = [k + 0.415 * Math.sin(a), y + 0.35, z + 0.41 * Math.cos(a)]
                b.rod([k, y - 0.242, z], p, 0.023, 0x6f7230, 5)
                // Arch each spray out from the cane. The flowers cluster at its tips.
                for (let n = 0; n < 7; n++) {
                  const angle = a + n * 2.4,
                    s = Math.sin(angle),
                    c = Math.cos(angle)
                  const length = 0.243 + 0.062 * Math.sin(i + n * 8)
                  sheet(
                    b,
                    2,
                    3,
                    (u, v) => {
                      const off = (u - 0.5) * 0.151 * Math.sin(v * Math.PI),
                        r = v * length
                      return [
                        p[0] + s * r + c * off,
                        p[1] +
                          0.092 * Math.sin(4 * v) -
                          0.073 * v +
                          0.089 * v * Math.sin(n) +
                          0.42 * Math.abs(off),
                        p[2] + c * r - s * off,
                        0.48 + 0.63 * v + 0.12 * u,
                      ]
                    },
                    tint(0x548039, 0.61 + (n % 4) * 0.19),
                    { material: 'weave' },
                  )
                  if (n % 3 === 0) {
                    const tip = [p[0] + s * length, p[1] - 0.125 + 0.089 * Math.sin(n), p[2] + c * length]
                    for (let l = 0; l < 5; l++) {
                      const theta = (l * tau) / 5
                      sheet(
                        b,
                        1,
                        1,
                        (u, v) => [
                          tip[0] + 0.051 * v * Math.sin(theta) + 0.032 * (u - 0.5) * Math.cos(theta),
                          tip[1] + 0.034 * v + 0.016 * Math.sin(l),
                          tip[2] + 0.051 * v * Math.cos(theta) - 0.032 * (u - 0.5) * Math.sin(theta),
                          0.66 + 0.61 * v,
                        ],
                        j ? 0xffdc8f : 0xfff7d6,
                        { material: 'weave' },
                      )
                    }
                  }
                }
              }
            }
          }
          // A woven sun screen strung between the posts. Slits of sun
          // fall between the strips, including on the people below.
          for (const d of [-1, 1]) {
            const path = (t) => {
              const [x, h, w] = strand(t)
              return [x, h + 0.164, w + d * 1.193]
            }
            for (let k = 0; k < 14; k++) b.rod(path(k / 14), path((k + 1) / 14), 0.021, wood, 5)
            for (const t of [0, 1]) {
              const [x, h, w] = path(t)
              b.rod([x, h - 0.23, z], [x, h, w], 0.05, wood)
              b.rod([x, h - 0.85, z], [x, h - 0.02, w], 0.032, wood)
            }
          }
          const colors = [0x9c5633, 0xffdc99, 0xead0a2, 0xb9946a, 0xf5d7a7, 0x694227]
          const count = j === 1 ? 24 : 16
          for (let n = 0; n < count; n++) {
            const cloth = (u, v) => {
              const t = (n + 0.04 + u * (n % 5 === 1 ? 0.68 : 0.92)) / count
              const [x, h, w] = strand(t)
              const crease = 0.032 * Math.sin(8 * u + v)
              return [
                x,
                h + 0.159 - 0.234 * Math.sin(Math.PI * v) + crease,
                w + (v - 0.5) * 2.386,
                0.82 + crease * 3,
              ]
            }
            sheet(b, 4, 6, cloth, colors[(j + n) % 6], { reverse: true, material: 'weave' })
          }
          for (let n = 0; n < 14; n++) b.rod(strand(n / 14), strand((n + 1) / 14), 0.024, wood, 5)
          const [x, y, w] = strand(0.5)
          b.rod([x, y, w], [x, y - 0.327, w], 0.036, wood)
          b.cyl(x, y - 0.604, w, 0.229, 0.221, 0.53, 0xffd578, 8, null, 'glow')
          for (let d of [-1, 1])
            b.cyl(
              x,
              y - 0.604 + d * 0.307,
              w,
              d === 1 ? 0.082 : 0.264,
              d === 1 ? 0.264 : 0.082,
              0.184,
              0x9b5126,
              8,
            )
          for (let n = 0; n < 8; n++)
            b.cyl(
              x + 0.22 * Math.cos(n * 0.785),
              y - 0.604,
              w + 0.22 * Math.sin(n * 0.785),
              0.018,
              0.018,
              0.559,
              wood,
              6,
            )
          b.ball(x, y - 1.044, w, 0.118, 0.238, 0.118, gold)
        }),
      )
      const light = [-4.43, 3.012, z + 0.27]
      light.source = shade
      lights.push(light)
    }
  }
  for (const p of m.lots) {
    const [x, z] = p.door
    chunk(x, z, 4, (b) => {
      b.frame.copy(p.transform)
      b.frame.elements[12] -= x
      b.frame.elements[14] -= z
      workshop(b, p, m.east)
    }).userData.lot = p
    // At dusk the counters fold up and goods go inside.
    if (p.counter) {
      const closed = chunk(x, z, 4, (b) => {
        b.frame.copy(p.transform)
        b.frame.elements[12] -= x
        b.frame.elements[14] -= z
        for (let i = -4; i <= 4; i++)
          b.box(
            2.193 + i * 0.161,
            1.487,
            3.445,
            0.154,
            1.812,
            0.09,
            tint(0x814a29, 0.91 + 0.076 * Math.sin(p.id + i)),
          )
        for (const h of [0.766, 1.478, 2.189]) b.box(2.193, h, 3.517, 1.551, 0.094, 0.078, wood)
        b.box(2.193, 1.481, 3.582, 0.139, 0.287, 0.055, 0x33272a)
      })
      closed.userData = { lot: p, closed: true }
    }
  }
  for (const spec of m.landmarks) monuments(chunk, spec, m.east)
  if (m.east) {
    for (const [x, z, w, d, a] of m.ramparts) {
      chunk(x, z, 8, (b) =>
        b.local(0, 0, 0, a, () => {
          b.box(0, 2.8, 0, w, 5.6, d, 0xcaad8b, null, 'stone', [2, 1])
          for (let k = -3; k <= 3; k++) b.box((k * (w - 0.1)) / 7, 5.97, 0, 0.856, 0.78, 1.79, 0xcfaca0)
        }),
      )
    }
    for (const [x, z, a] of m.gates) monuments(chunk, [x === 155 ? 'eastGate' : 'gate', x, z, 10, 4, a], true)
  } else {
    drawBridge(chunk)
    waterfront(chunk, m, rand, boats, parent, mats, lights)
  }
  const { start, mill } = m.fields
  chunk(0, 0, 1, (b) => country(b, m, rand))
  const countryObj = parts.pop().obj
  let wheel
  if (m.east) {
    wheel = group(parent, mill[0] - 2.15, 1.41, mill[1] + 2.72)
    const b = new Batch()
    for (let i = 0; i < 16; i++) {
      const a = (tau * i) / 16
      b.rod([0, 0, 0], [0, 1.49 * Math.sin(a), 1.49 * Math.cos(a)], 0.067, wood)
      b.box(0, 1.49 * Math.sin(a), 1.49 * Math.cos(a), 1.26, 0.159, 0.348, 0x865139, [-a, 0, 0])
    }
    b.finish(wheel, mats)
  }
  chunk(0, 0, 1, (b) => {
    for (let i = 0; i < 45; i++) {
      const x = m.east ? rand() * 214 - 65 : rand() * 151 - 102,
        z = m.east ? rand() * 90 - 66 : rand() * 85 - 57
      if (
        (m.east || m.land.slice(0, 2).some((poly) => inside([x, z], poly))) &&
        m.locate([x, z]).gap > 3.75 &&
        m.lots.concat(m.blocks).every((p) => distance([x, z], [p.x, p.z]) > 5.2) &&
        m.landmarks.every(([k, u, v, w, d]) => distance([x, z], [u, v]) > Math.max(w, d) * 0.64)
      )
        tree(m, b, x, z, 3 + rand() * 2, rand)
    }
  })
  for (const boat of boats)
    m.walk.terrain.hull(boat.position.x, boat.position.z, boat.rotation.y, boat.scale.x)
  parts.pop()
  for (const { obj } of parts) if (obj.userData.lot) for (const mesh of obj.children) cutAttribute(mesh)
  cutaway.apply(parent)
  return {
    lights,
    boats,
    update(pos, camera, time, limit, hour, first, y) {
      homes(pos, camera, limit, first, y)
      seconds.value = time
      if (mats.current) mats.current.userData.seconds.value = time
      mats.screen.emissiveIntensity = hour < 2 ? 0.044 : 0.37
      smoke(pos, camera, time, hour)
      countryObj.visible = pos[0] > start[0] - limit
      if (wheel) wheel.rotation.x = time * 0.53
      for (const { x, z, r, obj } of parts) {
        const { lot, closed } = obj.userData
        if (obj.userData.ladder) {
          const p = m.lots[obj.userData.ladder.id]
          obj.visible = p.cut < 0.55 && p.onScreen && Math.hypot(x - pos[0], z - pos[1]) < 45
        } else if (lot) {
          const d = Math.hypot(x - pos[0], z - pos[1])
          const shut = shopClosed(lot, hour)
          obj.visible =
            lot.onScreen &&
            d < (obj.visible ? 40 : 36) &&
            camera.position.y < (obj.visible ? 53 : 47) &&
            (!lot.counter || Boolean(closed) === shut)
          if (obj.visible) for (const mesh of obj.children) updateCut(mesh, lot)
        } else obj.visible = Math.hypot(x - pos[0], z - pos[1]) < limit + r
      }
    },
  }
}
