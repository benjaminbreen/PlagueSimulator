import * as T from 'three'
import { random } from './simulation.js'

// Tileable washes and grit. The channels carry large stains, fine grains and
// vertical runoff. Shared by the paving and all the stone and timber batches.
export function weatherMap() {
  const rand = random(38172),
    n = 256,
    data = new Uint8Array(n * n * 4)
  const layers = [4, 8, 16, 32, 64, 128].map((size) => {
    const grid = Float32Array.from({ length: size * size }, () => rand() - 0.5)
    const at = (i, j) => grid[(i & (size - 1)) + (j & (size - 1)) * size]
    return (u, v) => {
      const x = u * size,
        y = v * size,
        i = Math.floor(x),
        j = Math.floor(y)
      let a = x - i,
        b = y - j
      a *= a * (3 - 2 * a)
      b *= b * (3 - 2 * b)
      return (
        (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) +
        (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b
      )
    }
  })
  const byte = (x) => Math.min(255, Math.max(0, 128 + 246 * x))
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const u = i / n,
        v = j / n,
        k = (i + j * n) * 4
      const [a, b, c, d, e, f] = layers.map((fn) => fn(u, v))
      data[k] = byte(0.46 * a + 0.34 * b + 0.24 * c + 0.18 * d + 0.13 * e + 0.11 * f)
      data[k + 1] = byte(0.15 * d + 0.31 * e + 0.49 * f + 0.46 * (rand() - 0.5))
      data[k + 2] = byte(layers[1](u * 8, v) * 0.48 + layers[2](u * 8, v) * 0.28 + 0.24 * c + 0.3 * f)
      data[k + 3] = 255
    }
  const tex = new T.DataTexture(data, n, n)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.needsUpdate = true
  return tex
}

// Store the occlusion from each oriented footprint at a constant world scale.
// One byte per texel, independent of the number of houses visible on screen.
export function bakeGround(m) {
  const density = 8,
    items = []
  const add = (x, z, a, w, d, strength = 1, reach = 1) =>
    items.push({ x, z, c: Math.cos(a), s: Math.sin(a), rx: w / 2, rz: d / 2, strength, reach })
  for (const p of m.lots.concat(m.blocks)) {
    add(p.x, p.z, p.a, p.w + 0.19, p.d + 0.19)
    const [x, z] = p.at(0, p.d * 0.5 + 0.31)
    add(x, z, p.a, p.w * 0.31, 0.62, 0.91, 0.45)
    if (p.door) {
      const prop = (x, z, w, d) =>
        add(
          ...p.at((x * p.w) / 6.6, p.d * (0.5 + z / 6.6)),
          p.a,
          (w * p.w) / 6.6,
          (d * p.d) / 6.6,
          0.954,
          0.47,
        )
      prop(-2.156, 0.387, 0.591, 0.567)
      if (p.id % 2 === 0 || !m.east) prop(-2.638, 0.342, 0.437, 0.45)
      if (!p.field) prop(2.193, 0.372, 1.549, 0.715)
    }
  }
  for (const p of m.stalls) {
    add(p.x, p.z, p.a, p.w, p.d, 0.38, 0.77)
    add(...p.at(0, 0.46), p.a, 3.53, 0.89, 1, 0.6)
    add(...p.at(-1.92, 0.03), p.a, 0.59, 0.59, 1, 0.42)
    for (const side of [-1, 1])
      for (const end of [-1, 1]) add(...p.at(1.91 * side, 0.838 * end), p.a, 0.16, 0.16, 1, 0.34)
  }
  for (const [x, z, w, d, a] of m.ramparts ?? []) add(x, z, a, w, d, 0.96, 1.34)
  for (const [x, z, w, d] of m.soil ?? [])
    for (const side of [-1, 1]) add(x, z + (side * d) / 2, 0, w, 0.09, 0.63, 0.42)
  for (const [x, z, a] of m.gates ?? [])
    for (const side of [-1, 1]) {
      add(x + 5.03 * side * Math.cos(a), z - 5.03 * side * Math.sin(a), a, 4.64, 5.64)
    }
  for (const [kind, x, z, w, d, a = 0] of m.landmarks) {
    // Only the prayer hall, gate piers and columns touch the pavement.
    const local = (u, v, w, d, strength = 1, reach = 1) =>
      add(
        x + u * Math.cos(a) + v * Math.sin(a),
        z - u * Math.sin(a) + v * Math.cos(a),
        a,
        w,
        d,
        strength,
        reach,
      )
    if (kind === 'mosque') {
      local(0, 5.3, 27, 6.21)
      local(0, -8, 27, 1.03)
      for (const s of [-1, 1]) for (const j of [-1, 1]) local(s * 13, 5.19 * j, 1.06, 6.75)
      for (let j = -5; j <= 5; j++) local(j * 2.34, -6.65, 0.54, 0.58, 0.88, 0.44)
      for (let j = -5; j <= 5; j++) local(j * 2.32, 8.52, 0.69, 0.83, 1, 0.57)
    } else if (kind === 'loggia') {
      add(x, z, a, w, d, 0.38, 1.15)
      for (const dz of [-2.78, 2.78])
        for (let i = 0; i < 4; i++) {
          const dx = w * (i / 3 - 0.5)
          local(dx, dz, 0.61, 0.61, 1, 0.64)
        }
    } else add(x, z, a, w, d, 0.86, 1.23)
  }
  const extent = (p) => p.rx + p.rz + 4 * p.reach
  const start = (axis) => Math.floor(Math.min(...items.map((p) => p[axis] - extent(p))))
  const size = (axis) => Math.ceil(Math.max(...items.map((p) => p[axis] + extent(p))) - start(axis)) * density
  const x0 = start('x'),
    z0 = start('z'),
    width = size('x'),
    height = size('z'),
    data = new Uint8Array(width * height)
  const profile = Uint8ClampedArray.from({ length: 1024 }, (_, i) =>
    Math.max(0, 255 * (0.61 * Math.exp(-i / 57) + 0.41 * Math.exp(-i / 308) - 0.016)),
  )
  for (const { x, z, c, s, rx, rz, strength, reach } of items) {
    const cx = (x - x0) * density - 0.5,
      cz = (z - z0) * density - 0.5
    const dx = (Math.abs(c) * rx + Math.abs(s) * rz + 4 * reach) * density,
      dz = (Math.abs(s) * rx + Math.abs(c) * rz + 4 * reach) * density
    for (let j = Math.ceil(cz - dz); j <= cz + dz; j++)
      for (let i = Math.ceil(cx - dx); i <= cx + dx; i++) {
        const u = Math.max(0, Math.abs((i - cx) * c - (j - cz) * s) / density - rx)
        const v = Math.max(0, Math.abs((i - cx) * s + (j - cz) * c) / density - rz)
        const f = Math.floor((Math.sqrt(u * u + v * v) * 256) / reach),
          k = j * width + i
        if (f < 1024) data[k] = Math.max(data[k], profile[f] * strength)
      }
  }
  return { data, width, height, origin: [x0, z0], density }
}
export function contactShadows(mats, m) {
  const { data, width, height, origin, density } = bakeGround(m)
  const shadow = new T.DataTexture(data, width, height, T.RedFormat)
  shadow.magFilter = T.LinearFilter
  shadow.minFilter = T.LinearMipmapLinearFilter
  shadow.generateMipmaps = true
  shadow.needsUpdate = true
  for (const material of [mats.paving, mats.soil]) {
    // Lay one continuous bond across adjacent streets and their junctions.
    const bond =
      material === mats.paving
        ? `
      vMapUv = vec2(terrainPosition.x,-terrainPosition.z)*${m.east ? 0.205 : 0.259};
      #ifdef USE_BUMPMAP
        vBumpMapUv=vMapUv;
      #endif
    `
        : ''
    material.customProgramCacheKey = () => `ground-${bond}`
    material.onBeforeCompile = (shader) => {
      shader.uniforms.occlusion = { value: shadow }
      shader.uniforms.siteBounds = { value: new T.Vector4(...origin, density / width, density / height) }
      shader.uniforms.patina = { value: mats.base.userData.patina }
      shader.vertexShader =
        'varying vec3 terrainPosition;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `#include <project_vertex>
        terrainPosition=(modelMatrix*vec4(transformed,1.)).xyz;${bond}`,
        )
      shader.fragmentShader =
        'uniform sampler2D occlusion, patina; uniform vec4 siteBounds; varying vec3 terrainPosition;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          `#include <map_fragment>
        vec2 pos=terrainPosition.xz;
        vec3 grain=texture2D(patina,pos*.29).rgb;
        vec3 wash=texture2D(patina,pos*.071).rgb;
        float shade=texture2D(occlusion,(pos-siteBounds.xy)*siteBounds.zw).r;
        float dust=smoothstep(.31,.78,grain.r+.4*grain.g+.33*wash.r-.35);
        float dirt=smoothstep(.16,.69,shade+.56*dust-.22);
        vec3 surface=mix(vec3(1.09,1.,.89),vec3(.63,.76,.85),wash.r);
        float stain=smoothstep(.48,.72,grain.r*.35+wash.r*.59+grain.g*.09+shade*.13);
        surface*=mix(vec3(1.),vec3(.62,.58,.54),stain);
        surface*=.81+.29*grain.g+.29*wash.g+.15*grain.r-.26*dust;
        surface*=mix(vec3(1.),vec3(.59,.52,.4),dirt);
        surface*=1.-.79*shade;
        diffuseColor.rgb*=mix(surface,vec3(1.),smoothstep(.15,.55,abs(terrainPosition.y)));`,
        )
    }
  }
  mats.paving.addEventListener('dispose', () => shadow.dispose())
}

export function shadeFacades(mats, night) {
  const patina = weatherMap()
  mats.base.userData.patina = patina
  mats.base.addEventListener('dispose', () => patina.dispose())
  for (const m of [mats.stone, mats.lime, mats.wood, mats.base]) {
    m.onBeforeCompile = (shader) => {
      shader.uniforms.lampStrength = night
      shader.uniforms.patina = { value: patina }
      shader.vertexShader =
        'varying vec4 localWall;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
        localWall=vec4(position,-1.);
        #ifdef USE_INSTANCING
          localWall.w=fract(dot(instanceMatrix[3].xz,vec2(.347,.128)));
        #endif`,
        )
      shader.fragmentShader =
        'varying vec4 localWall; uniform float lampStrength; uniform sampler2D patina;\n' +
        shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
        if(localWall.w>=0.){
          vec3 f=localWall.xyz;
          float band=mod(max(f.y,0.),3.25);
          vec2 coord=vec2(f.x+f.z,f.y)+localWall.w*13.;
          vec3 grain=texture2D(patina,coord*.42).rgb;
          vec3 wash=texture2D(patina,coord*.129).rgb;
          float edge=.1+.78*wash.r+.35*grain.r+.23*(grain.g-.5);
          float damp=1.-smoothstep(edge-.35,edge+.14,f.y);
          float salt=1.-smoothstep(.0,.12,abs(f.y-edge));
          float drip=smoothstep(.44,.85,grain.b+.22*wash.r);
          float ledge=smoothstep(2.41,3.105,band)*(1.-smoothstep(3.11,3.25,band));
          float reveal=1.-smoothstep(.47,.87,abs(abs(f.x)-2.2));
          float sill=reveal*smoothstep(.22,.82,band)*(1.-smoothstep(.82,.96,band));
          float plinth=.34+.66*smoothstep(-.07,.54,f.y);
          float stair=smoothstep(3.49,3.61,f.z)*(1.-smoothstep(.12,.38,f.y));
          plinth=mix(plinth,.94,stair);
          damp*=1.-.69*stair;
          float washLight=.68+.23*grain.g+.23*wash.r+.17*grain.r;
          float streaks=smoothstep(.49,.92,grain.b+.2*wash.r);
          float soot=(1.-smoothstep(.12,1.97,abs(f.y-2.7)))*(1.-smoothstep(.07,.52,abs(f.x+1.48)))*step(3.29,f.z);
          washLight*=1.-.16*streaks-.28*soot;
          float patched=smoothstep(.55,.63,wash.r*.68+grain.r*.23+grain.g*.12);
          washLight*=1.+.18*patched;
          vec3 stone=mix(vec3(1.),vec3(.54,.51,.435),damp);
          stone*=washLight*plinth*(1.-.34*ledge-.17*drip*(ledge+damp)-sill*(.13+.29*drip));
          stone+=salt*.09;
          diffuseColor.rgb*=stone;
          vec3 off=f-vec3(-1.474,2.18,4.10);
          float lamp=max(0.,1.-dot(off,off)*.114);
          totalEmissiveRadiance+=lampStrength*diffuseColor.rgb*lamp*lamp*vec3(.97,.36,.082);
        }`,
        )
    }
  }
}
