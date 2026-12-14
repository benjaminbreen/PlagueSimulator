import * as T from 'three'
import { random } from './simulation.js'
import { vec, texture } from './geometry.js'

// Free cloth edges use their existing vertex UVs. Keep the pinned edge
// and the solid supports still even when the wind changes direction.
export function breeze(mats) {
  const seconds = { value: 0 }
  mats.linen = mats.weave.clone()
  mats.linen.onBeforeCompile = (shader) => {
    shader.uniforms.seconds = seconds
    shader.vertexShader =
      'uniform float seconds;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vec3 p=(modelMatrix*vec4(position,1.)).xyz;
      float gust=sin(seconds*1.28 + p.x*.54 + p.z*.75);
      float billow=uv.y*uv.y*(.048+.043*gust);
      transformed.x+=billow*.5;
      transformed.z+=billow*(1.35+.81*cos(seconds*3.24+p.y*5.1+p.x*3.));
      transformed.y+=billow*.44*sin(seconds*3.59+p.z*3.5+p.x*4.);
    `,
      )
  }
  return seconds
}

// Only keep plumes for hearths in the local view. Each wisp expands and
// loses opacity as it drifts. One buffer and one draw for all the hearths.
export function hearths(parent, m) {
  const rng = random(m.seed + 738)
  const sources = []
  for (const p of m.lots.concat(m.blocks)) {
    const oven = p.kit === 4 || p.district === 'A lane of ovens'
    if (!oven && rng() > 0.29) continue
    const x = p.style === 1 ? 0.75 : p.style === 3 ? 2.17 : 1.86
    const anchor = m.east
      ? vec(
          p.style === 0 || p.style === 2 ? -1.84 : 1.68,
          p.floors * 3.25 + (p.style === 0 || p.style === 2 ? 1.97 : 0.38),
          -1.79,
        )
      : vec(x, p.floors * 3.25 + 2.67, 1.3)
    anchor.applyMatrix4(p.transform)
    sources.push({ anchor, p, offset: rng(), strength: oven ? 1 : 0.53 })
  }
  const map = texture(96, 96, (c, n) => {
    for (let i = 0; i < 80; i++) {
      const a = i * 2.4,
        r = rng() * 0.32 * n,
        x = n / 2 + r * Math.sin(a),
        y = n / 2 + r * Math.cos(a),
        size = 8 + 7 * rng()
      const grad = c.createRadialGradient(x, y, 0, x, y, size)
      grad.addColorStop(0, '#fff6')
      grad.addColorStop(1, '#fff0')
      c.fillStyle = grad
      c.fillRect(x - size, y - size, size * 2, size * 2)
    }
  })
  const mat = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: 0.16 })
  const puffs = new T.InstancedMesh(new T.PlaneGeometry(1, 1), mat, 8 * sources.length)
  puffs.frustumCulled = false
  const puff = new T.Object3D()
  const alpha = new T.InstancedBufferAttribute(new Float32Array(8 * sources.length), 1)
  puffs.geometry.setAttribute('density', alpha)
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'attribute float density; varying float puffDensity;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n puffDensity=density;')
    shader.fragmentShader =
      'varying float puffDensity;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n diffuseColor.a*=puffDensity;',
      )
  }
  mat.color.set(0xe2d9ca)
  parent.add(puffs)
  puffs.instanceMatrix.setUsage(T.DynamicDrawUsage)
  return (pos, camera, time, hour) => {
    let n = 0
    if (camera.position.y < 41 && hour !== 3)
      for (const { p, anchor, offset, strength } of sources) {
        if (p.status?.empty || !p.onScreen || p.cut === 1 || Math.hypot(pos[0] - p.x, pos[1] - p.z) > 39)
          continue
        for (let i = 0; i < 8; i++) {
          const v = (time * 0.162 + i / 8 + offset) % 1
          const s = 0.46 + v * 2.65
          puff.position.copy(anchor)
          puff.position.y += v * 4.3
          puff.position.x += v * v * 2.21 + 0.35 * v * Math.cos(time * 1.1 + offset * 6 - v * 4.1)
          puff.position.z += 0.25 * v * Math.sin(time * 1.7 - v * 6.9)
          puff.scale.set(s, 1.31 * s, 1)
          puff.quaternion.copy(camera.quaternion)
          puff.rotateZ(v * 2.4 + offset * 6)
          puff.updateMatrix()
          puffs.setMatrixAt(n, puff.matrix)
          alpha.setX(n++, (1 - v) * strength * (1 - p.cut))
        }
      }
    puffs.visible = n > 0
    puffs.count = n
    if (n) puffs.instanceMatrix.needsUpdate = alpha.needsUpdate = true
  }
}
