import * as T from 'three'

// Distance from the sight line to the closest face of an oriented house.
// Fade the frontage, windows, roof and goods together, including when the
// camera is inside a house. The masonry plinth always remains on the map.
export function houseCut(p, pos, eye, y) {
  const dx = eye.x - pos[0],
    dz = eye.z - pos[1],
    dy = eye.y - y
  const x = pos[0] - p.x,
    z = pos[1] - p.z
  const u = x * p.u[0] + z * p.u[1],
    v = x * p.v[0] + z * p.v[1]
  const du = dx * p.u[0] + dz * p.u[1],
    dv = dx * p.v[0] + dz * p.v[1]
  const end = Math.min(1, (p.halfHeight * 2 + 1.2 - y) / Math.max(0.001, dy))
  const reach = Math.hypot(dx, dz)
  const span = reach * end
  if (span < 0.01 || Math.hypot(x, z) > span + p.radius + 2) return 0
  const n = Math.ceil(span / 0.29)
  let gap = Infinity
  for (let j = 0; j <= n; j++) {
    const t = (j * end) / n
    const height = y + t * dy
    const a = Math.abs(u + t * du) - p.w / 2,
      b = Math.abs(v + t * dv) - p.d / 2
    const d = Math.max(a, b, height - p.halfHeight * 2)
    gap = Math.min(gap, d + Math.max(0, Math.min(1.52, reach * 0.65) - t * reach))
  }
  return 1 - T.MathUtils.smoothstep(gap, 0.04, 0.86)
}

export function cutAttribute(mesh, count) {
  const attr = mesh.isInstancedMesh
    ? new T.InstancedBufferAttribute(new Uint8Array(count), 1, true)
    : new T.Uint8BufferAttribute(new Uint8Array(mesh.geometry.attributes.position.count), 1, true)
  attr.setUsage(T.DynamicDrawUsage)
  mesh.geometry.setAttribute('houseCut', attr)
  return attr
}

export function updateCut(mesh, lots) {
  const attr = mesh.geometry.attributes.houseCut
  if (!attr) return
  if (mesh.isInstancedMesh) {
    for (let j = 0; j < lots.length; j++) {
      const amount = Math.round(255 * lots[j].cut)
      if (attr.array[j] !== amount) {
        attr.array[j] = amount
        attr.needsUpdate = true
      }
    }
  } else {
    const amount = Math.round(255 * lots.cut)
    if (attr.array[0] === amount) return
    attr.array.fill(amount)
    attr.needsUpdate = true
  }
}

// Only the main view cuts a sightline. Cast shadows and water reflections
// retain the complete geometry. Keep the bridge intact under a walking player.
export function cutaway() {
  const focus = { value: new T.Vector4() }
  const eye = { value: new T.Vector3() }
  const wallHeight = { value: 100 }
  const special = { value: 0 }
  const variants = [new Map(), new Map(), new Map()]
  function apply(root) {
    root.traverse((mesh) => {
      const source = mesh.material
      if (!mesh.isMesh || !source?.vertexColors || source.isShaderMaterial || mesh.parent?.userData.ladder)
        return
      const house = !!mesh.geometry.attributes.houseCut
      const deck = mesh.parent?.userData.deck
      const cache = variants[deck ? 2 : Number(house)]
      if (!cache.has(source)) {
        const mat = source.clone()
        mat.customProgramCacheKey = () =>
          source.customProgramCacheKey() + (deck ? '-deck' : house ? '-house' : '-cutaway')
        mat.onBeforeCompile = (shader, renderer) => {
          source.onBeforeCompile(shader, renderer)
          shader.uniforms.walker = focus
          shader.uniforms.mainEye = eye
          shader.uniforms.wallHeight = wallHeight
          shader.uniforms.traversalView = special
          shader.vertexShader =
            (house ? 'attribute float houseCut; varying float amount; varying float baseHeight;\n' : '') +
            'varying vec3 wallPosition;\n' +
            shader.vertexShader.replace(
              '#include <project_vertex>',
              `
            #include <project_vertex>
            wallPosition = cameraPosition + mvPosition.xyz * mat3(viewMatrix);
            ${
              house
                ? `
              amount=houseCut;
              #ifdef USE_INSTANCING
                baseHeight=position.y;
              #else
                baseHeight=1.;
              #endif
            `
                : ''
            }
          `,
            )
          shader.fragmentShader =
            (house ? 'varying float amount; varying float baseHeight;\n' : '') +
            'varying vec3 wallPosition; uniform vec4 walker; uniform vec3 mainEye; uniform float wallHeight; uniform float traversalView;\n' +
            shader.fragmentShader.replace(
              '#include <clipping_planes_fragment>',
              `
            #include <clipping_planes_fragment>
            if (walker.w > 0. && distance(mainEye,cameraPosition)<.01) {
              ${house ? 'float aperture = baseHeight>.28 || wallPosition.y>.5 ? amount : 0.;' : 'float aperture=0.;'}
              ${house ? 'if(traversalView>0. && wallPosition.y>walker.y-.65){' : deck ? 'if(traversalView<0.){' : '{'}
                if(wallPosition.y > wallHeight)discard;
                vec3 lens = cameraPosition - walker.xyz;
                vec3 wall = wallPosition - walker.xyz;
                float t = dot(wall,lens) / max(dot(lens,lens),.001);
                vec3 lateral = wall - lens * clamp(t,0.,1.);
                float r = ${house ? 'min(1.18,walker.w)' : 'walker.w'} * (1. + .58 * smoothstep(.05,.9,t));
                float opening = 1.-smoothstep(.78*r,r,length(lateral));
                opening *= smoothstep(.06,.47,t*length(lens));
                opening *= smoothstep(.38,.47,wallPosition.y);
                aperture=max(aperture,opening);
              }
              if(aperture>0.){
                float screen = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711,.005837))));
                if(screen < aperture) discard;
              }
            }
          `,
            )
        }
        cache.set(source, mat)
      }
      mesh.material = cache.get(source)
    })
  }
  function update(camera, p, y, range, first, indoors, tilt, traversal = 0) {
    special.value = traversal
    wallHeight.value = indoors ? T.MathUtils.lerp(4.8, 0.79, T.MathUtils.smoothstep(tilt, 0.22, 0.98)) : 100
    focus.value.set(p[0], 1.09 + y, p[1], first ? 0 : indoors ? 1.42 : Math.min(3.4, 1.33 + range * 0.022))
    eye.value.copy(camera.position)
    for (const cache of variants)
      for (const [src, mat] of cache) mat.emissiveIntensity = src.emissiveIntensity
  }
  function dispose() {
    for (const cache of variants) for (const mat of cache.values()) mat.dispose()
  }
  return { apply, update, dispose }
}
