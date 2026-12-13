import * as T from 'three'
import { texture } from './geometry.js'
import { random } from './simulation.js'
// A little wind over two different scales of swell. Sample a low-resolution
// mirrored view of the actual quays and rigging in the broken surface.
function swells() {
  const rng = random(1304)
  return texture(256, 256, (ctx, n) => {
    const img = ctx.createImageData(n, n)
    const h = new Float32Array(n * n)
    for (let j = 0; j < 29; j++) {
      const fx = Math.floor(rng() * 13 - 6),
        fy = 2 + Math.floor(rng() * 19),
        offset = rng() * 6
      for (let i = 0; i < n * n; i++)
        h[i] += Math.sin((((i % n) * fx + Math.floor(i / n) * fy) * Math.PI * 2) / n + offset) / Math.sqrt(fy)
    }
    for (let i = 0; i < n * n; i++) {
      const x = i % n,
        y = Math.floor(i / n)
      img.data.set(
        [
          128 + (h[y * n + ((x + 1) % n)] - h[i]) * 510,
          128 + (h[(i + n) % (n * n)] - h[i]) * 262,
          128 + h[i] * 42,
          255,
        ],
        i * 4,
      )
    }
    ctx.putImageData(img, 0, 0)
  })
}
export function lagoon(parent, scene, mats, map, software, boats) {
  const mirror = new T.PerspectiveCamera()
  const draw = new T.WebGLRenderTarget(software ? 384 : 704, software ? 244 : 448)
  const flat = new T.MeshBasicMaterial({ vertexColors: true })
  const matrix = new T.Matrix4(),
    sunlight = new T.Vector3(),
    bufferSize = new T.Vector2()
  const wave = swells()
  wave.colorSpace = T.NoColorSpace
  const uniform = {
    time: { value: 0 },
    dusk: { value: 0 },
    night: { value: 0 },
    storm: { value: 0 },
    valid: { value: 0 },
    reflected: { value: draw.texture },
    surface: { value: wave },
    lookup: { value: matrix },
    sunlight: { value: sunlight },
  }
  const mat = new T.ShaderMaterial({
    uniforms: uniform,
    vertexShader: `varying vec3 world;
     void main(){
       vec4 p=modelMatrix*vec4(position,1.);
       world=p.xyz;
       gl_Position=projectionMatrix*viewMatrix*p;
     }`,
    fragmentShader: `
    varying vec3 world;
    uniform float time,dusk,storm,valid,night;
    uniform mat4 lookup;
    uniform vec3 sunlight;
    uniform sampler2D surface,reflected;
    void main(){
      vec3 eye=normalize(cameraPosition-world);
      float t=time*(1.+.42*storm);
      vec2 p=world.xz;
      vec3 c=texture2D(surface,p*.039+vec2(.008,.023)*t).rgb-.5;
      vec3 a=texture2D(surface,p*.088-vec2(.017,.035)*t+c.gb*.029).rgb-.5;
      vec3 b=texture2D(surface,mat2(.82,-.57,.57,.82)*p*.214+vec2(.02,-.051)*t).rgb-.5;
      vec2 slope=c.rg*.24+a.rg*.16+b.rg*.113;
      vec3 normal=normalize(vec3(slope.x,1.,slope.y));
      float facing=clamp(dot(normal,eye),0.,1.);
      float shine=pow(1.-facing,2.);
      vec3 deep=mix(vec3(.011,.119,.121),vec3(.019,.24,.225),smoothstep(-.74,.66,c.z+a.z*.54));
      vec3 pale=mix(vec3(.38,.65,.65),vec3(.84,.38,.2),dusk);
      vec4 q=lookup*vec4(world,1.);
      vec2 uv=q.xy/max(.01,q.w)*.5+.5;
      vec2 jitter=vec2(.24,.64)*slope*(.18+.28*shine);
      vec2 refuv=clamp(uv+jitter,.002,.998);
      vec3 reflection=texture2D(reflected,refuv).rgb;
      float margin=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
      float w=valid*smoothstep(.0,.064,margin)*step(0.,q.w);
      reflection=mix(pale,reflection,w);
      vec3 col=mix(deep,reflection*vec3(.77,.91,.95),.115+.599*shine);
      col+=vec3(.05,.09,.077)*(a.z+b.z*.47);
      float sparkle=max(0.,dot(reflect(-eye,normal),normalize(sunlight)));
      float fleck=smoothstep(.45,.56,c.y+a.x*.39+b.y*.75)*smoothstep(-.15,.41,a.z);
      col+=(vec3(1.,.78,.48)*(1.-.77*storm))*(pow(sparkle,320.)*2.+.18*pow(sparkle,23.)+fleck*(.064+.79*shine));
      col*=1.-dusk*.37-storm*.22;
      col=mix(col,pale,.57*smoothstep(65.,149.,distance(world.xz,cameraPosition.xz)));
      if(night>0.001){
        vec3 reflectedLight=texture2D(reflected,clamp(uv+jitter*vec2(.65,1.52),.002,.998)).rgb;
        vec3 water=vec3(.004,.024,.058)+vec3(.012,.036,.06)*(c.z+a.z*.52);
        vec3 image=mix(vec3(.046,.076,.148),reflectedLight,w);
        water+=image*(.33+.58*shine);
        water+=vec3(.35,.63,1.)*(pow(sparkle,114.)+.11*fleck);
        col=mix(col,water,night);
      }
      gl_FragColor=vec4(max(vec3(.001),col),1.);
      #include <colorspace_fragment>
    }`,
  })
  // Only scenery enters the reflected pass. Dynamic figures and shadow
  // maps stay on the main camera's layer.
  parent.traverse((o) => {
    if ((o.isMesh || o.isInstancedMesh) && o.material?.vertexColors) o.layers.enable(1)
  })
  const plane = new T.Mesh(new T.PlaneGeometry(960, 690), mat)
  plane.rotation.x = -Math.PI / 2
  plane.position.y = -0.56
  parent.add(plane)
  // Thin rings of scattered light and a soft waterline around each hull.
  const wakes = new T.InstancedMesh(
    new T.PlaneGeometry(9, 4),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: uniform,
      vertexShader: `varying vec2 local;
      void main(){
        local=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
      fragmentShader: `varying vec2 local; uniform float time,night;
      void main(){
        float k=sin(11.*local.x+6.*local.y+time*2.3)+sin(3.*local.x+time*1.2);
        float d=length(local*vec2(.297,1.49))+.055*k;
        float foam=smoothstep(.73,1.,sin(d*17.-time*3.1))*smoothstep(.67,1.1,d)*smoothstep(-1.64,-1.,-d);
        float shade=.47*(1.-smoothstep(.36,1.46,d));
        vec3 c=mix(vec3(.008,.041,.052),vec3(.72,.93,.85),foam);
        gl_FragColor=vec4(c*(1.-night*.73),shade+foam*.42);
        #include <colorspace_fragment>
      }`,
    }),
    boats.length,
  )
  for (const [i, boat] of boats.entries()) {
    const m = new T.Matrix4()
      .makeRotationY(boat.rotation.y)
      .multiply(new T.Matrix4().makeRotationX(-Math.PI / 2))
    m.scale(boat.scale).setPosition(boat.position.x, -0.541, boat.position.z)
    wakes.setMatrixAt(i, m)
  }
  parent.add(wakes)
  mirror.layers.set(1)
  const focus = new T.Vector3(),
    last = new T.Vector3(1e8, 0, 0)
  const lastAngle = new T.Quaternion()
  let stamp = -500,
    drawn = false
  return {
    update(renderer, camera, time, wet, dusk, sun, here, force, night) {
      uniform.time.value = time
      uniform.dusk.value = dusk
      uniform.night.value = night
      flat.color.setRGB(1 - 0.949 * night, 1 - 0.86 * night, 1 - 0.65 * night)
      uniform.storm.value = wet
      sunlight.copy(sun.position).sub(sun.target.position).normalize()
      const close = camera.position.y < 55 && (map.region(here) === 0 || here[0] < 170)
      uniform.valid.value = close && drawn ? 1 : 0
      if (!close) return
      const moved =
        last.distanceToSquared(camera.position) > 0.028 || lastAngle.angleTo(camera.quaternion) > 0.008
      if (
        !force &&
        drawn &&
        ((!moved && time - stamp < 0.87) ||
          (moved && time - stamp < (software ? 0.17 : 0.045) && time > stamp))
      )
        return
      last.copy(camera.position)
      lastAngle.copy(camera.quaternion)
      renderer.getDrawingBufferSize(bufferSize)
      const width = software ? 384 : 704
      if (draw.height !== Math.round((width * bufferSize.y) / bufferSize.x))
        draw.setSize(width, Math.round((width * bufferSize.y) / bufferSize.x))
      camera.getWorldDirection(focus)
      focus.y *= -1
      mirror.position.copy(camera.position)
      mirror.position.y = -1.12 - camera.position.y
      mirror.up.set(0, -1, 0)
      mirror.lookAt(focus.add(mirror.position))
      mirror.projectionMatrix.copy(camera.projectionMatrix)
      mirror.updateMatrixWorld()
      matrix.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
      const old = renderer.getRenderTarget(),
        shadows = renderer.shadowMap.enabled
      scene.overrideMaterial = flat
      renderer.setRenderTarget(draw)
      renderer.shadowMap.enabled = false
      renderer.render(scene, mirror)
      renderer.shadowMap.enabled = shadows
      renderer.setRenderTarget(old)
      scene.overrideMaterial = null
      uniform.valid.value = 1
      stamp = time
      drawn = true
    },
    dispose() {
      draw.dispose()
      wave.dispose()
      flat.dispose()
    },
  }
}
