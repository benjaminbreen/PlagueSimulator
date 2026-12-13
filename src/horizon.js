import * as T from 'three'
import { texture } from './geometry.js'
import { random, pick } from './simulation.js'

// Distant, non-walkable rooflines are painted once around the view.
export function horizon(parent, east) {
  const rng = random(east ? 1947 : 863)
  const map = texture(4096, 768, (c, w, h) => {
    const fill = (color, x, y, u, v) => {
      c.fillStyle = color
      c.fillRect(x, y, u, v)
    }
    const poly = (color, points) => {
      c.fillStyle = color
      c.beginPath()
      for (const p of points) c.lineTo(...p)
      c.closePath()
      c.fill()
    }
    const sun = 620
    const grad = c.createLinearGradient(0, 0, 0, sun)
    grad.addColorStop(0, east ? '#56859b' : '#487ea0')
    grad.addColorStop(0.61, east ? '#b5d2ce' : '#b9d5dd')
    grad.addColorStop(0.91, east ? '#ffe1b7' : '#ffdfbb')
    grad.addColorStop(1, '#ffddbc')
    fill(grad, 0, 0, w, h)
    for (let j = 0; j < 162; j++) {
      const x = rng() * w,
        y = 230 + rng() * 291,
        r = rng() * 53 + 12
      const g = c.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, '#fff8db43')
      g.addColorStop(1, '#fff7df00')
      c.save()
      c.translate(x, y)
      c.scale(2.9, 0.41)
      c.translate(-x, -y)
      fill(g, x - r, y - r, 2 * r, 2 * r)
      c.restore()
    }
    const sunGlow = c.createRadialGradient(1627, 499, 6, 1627, 499, 163)
    sunGlow.addColorStop(0, '#fff9dc')
    sunGlow.addColorStop(1, '#ffcf7000')
    fill(sunGlow, 1450, 310, 366, 356)
    if (east)
      for (let layer = 0; layer < 3; layer++) {
        const row = [[0, sun]]
        for (let i = 0; i <= w; i += 8) {
          const y =
            516 +
            layer * 26 +
            28 * Math.sin(i * 0.009) +
            34 * Math.sin(i * 0.00307) +
            Math.sin(i * 0.036 + layer) * 9 +
            rng() * 6
          row.push([i, y])
        }
        row.push([w, sun])
        poly(['#94909d83', '#b0a2a1a6', '#a38a7f93'][layer], row)
      }
    for (let l = 0; l < 3; l++) {
      let x = -30
      while (x < w) {
        const u = 14 + rng() * 42,
          bottom = sun + 9 + l * 10
        const tower = rng() < 0.09
        const y = bottom - 27 - rng() * 36 - (tower ? 45 + rng() * 56 : 0)
        const stone = pick(rng, ['#928680', '#baa194', '#ab8674', '#bc9280', '#c5ae95', '#73858b'])
        const col = pick(rng, ['#997664', '#8b6657', '#a37361', '#a77559'])
        const width = tower ? 12 : u
        fill(stone, x, y, width, bottom - y)
        fill('#5d566440', x + 0.74 * width, y, 0.26 * width, bottom - y)
        if (tower) {
          fill('#e8d3a8', x - 2, y, 16, 5)
          fill(stone, x, y - 17, 12, 17)
          for (let k = 0; k < 3; k++) fill('#514c53', x + 1 + 4 * k, y - 13, 2, 11)
          poly(east ? '#638584' : col, [
            [x - 2, y - 16],
            [x + 6, y - (east ? 24 : 41)],
            [x + 14, y - 16],
          ])
          fill('#574958', x + 5, y - (east ? 31 : 48), 1, 9)
        } else {
          if (!east)
            poly(col, [
              [x - 3, y],
              [x + u * 0.27, y - 9],
              [x + u * 0.84, y - 9],
              [x + u + 2, y],
            ])
          else if (rng() < 0.15) {
            c.fillStyle = '#838887'
            c.beginPath()
            c.arc(x + u / 2, y, u * 0.394, Math.PI, 2 * Math.PI)
            c.fill()
          }
          for (let j = y + 6; j < bottom - 5; j += 13)
            for (let k = 4; k < width - 4; k += 7)
              fill(rng() > 0.92 ? '#ffdea2' : '#61546080', x + k, j, 2.9, 6)
          fill('#f3d4a671', x - 1, y, width + 2, 2)
        }
        x += width - 1
      }
      const haze = c.createLinearGradient(0, 360, 0, sun)
      haze.addColorStop(0, '#f5e6ce00')
      haze.addColorStop(1, l < 2 ? '#ffe4cb84' : '#e3d2c77e')
      fill(haze, 0, 360, w, h - 360)
    }
    fill('#d1c5b5', 0, sun + 34, w, h - sun - 34)
    for (let i = 0; i < 96; i++) {
      const x = rng() * w,
        y = 444 + rng() * 106
      c.strokeStyle = '#65574f87'
      c.beginPath()
      c.moveTo(x - 3, y - 1)
      c.quadraticCurveTo(x - 1, y - 2, x, y + 1)
      c.quadraticCurveTo(x + 2, y - 2, x + 4, y - 1)
      c.stroke()
    }
  })
  map.wrapT = T.ClampToEdgeWrapping
  const shader = new T.ShaderMaterial({
    depthWrite: false,
    side: T.BackSide,
    uniforms: { paint: { value: map }, dusk: { value: 0 }, night: { value: 0 }, rain: { value: 0 } },
    vertexShader: `varying vec3 direction;
   void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 direction;uniform sampler2D paint;uniform float dusk,rain,night;
   void main(){vec3 dir=normalize(direction);
     vec2 uv=vec2(atan(dir.x,dir.z)*.159155+.5,.167+.91*asin(dir.y));
     vec2 dx=dFdx(uv), dy=dFdy(uv);
     dx.x-=floor(dx.x+.5);
     dy.x-=floor(dy.x+.5);
     vec3 painted=textureGrad(paint,uv,dx,dy).rgb;
     vec3 color=painted;
     color=mix(color,color*vec3(.54,.22,.26)+vec3(.059,.028,.073),dusk);
     color=mix(color,vec3(.38,.465,.51),rain*.65);
     if(night>0.001) {
       float air=smoothstep(.025,.245,dir.y);
       vec3 midnight=mix(vec3(.073,.12,.216),vec3(.009,.022,.098),air);
       vec3 silhouettes=painted;
       midnight*=.32+silhouettes*.97;
       midnight=mix(midnight,vec3(.003,.009,.037),smoothstep(.32,.87,dir.y));
       vec2 grid=uv*vec2(1200.,180.);
       float k=fract(sin(dot(floor(grid),vec2(13.95,4.15)))*573.41);
       float spark=smoothstep(.983,1.,k)*(1.-smoothstep(.0,.27,length(fract(grid)-.5)));
       midnight+=air*vec3(.83,.95,1.)*spark;
       float moon=length(dir-normalize(vec3(-.62,.245,-.88)));
       midnight+=vec3(.59,.8,1.)*(.2*exp(-moon*10.)+1.-smoothstep(.028,.031,moon));
       color=mix(color,midnight+rain*.028,night);
     }
     gl_FragColor=vec4(color,1.);
     #include <colorspace_fragment>
   }`,
  })
  const sky = new T.Mesh(new T.SphereGeometry(295, 48, 32), shader)
  sky.renderOrder = 900
  parent.add(sky)
  return {
    update(camera, dusk, wet, night) {
      sky.position.copy(camera.position)
      shader.uniforms.dusk.value = dusk
      shader.uniforms.rain.value = wet
      shader.uniforms.night.value = night
    },
    dispose() {
      map.dispose()
    },
  }
}
