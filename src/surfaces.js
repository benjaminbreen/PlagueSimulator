import { shadeFacades } from './patina.js'
import * as T from 'three'
import { texture } from './geometry.js'
import { random } from './simulation.js'

// Glazing and leading share a mask with the night lights. Render to two
// small reusable textures, including the stone reveal for distant windows.
function light(c, w, h, east, variant, lit = false) {
  const spring = east ? 133 : 155,
    bottom = 376,
    rand = random(441 + variant)
  function curve(cx, base, r, rise) {
    for (let i = 0; i <= 40; i++) {
      const t = (i / 40 - 0.5) * Math.PI
      c.lineTo(
        cx + r * Math.sin(t),
        base - rise * (Math.cos(t) + (east ? 0 : 0.45 * (1 - Math.abs(Math.sin(t))))),
      )
    }
  }
  function arch(r) {
    c.beginPath()
    c.moveTo(128 - r, bottom)
    curve(128, spring, r, ((spring - 31) * r) / (97 * (east ? 1 : 1.45)))
    c.lineTo(128 + r, bottom)
    c.closePath()
  }
  function ink(color) {
    return lit ? '#080303' : color
  }
  const stroke = (width, color) => {
    c.lineWidth = width
    c.strokeStyle = ink(color)
    c.stroke()
  }
  const fill = (color) => {
    c.fillStyle = ink(color)
    c.fill()
  }
  const line = (x, y, a, b, width, color) => {
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(a, b)
    stroke(width, color)
  }
  const wood = east ? '#835435' : '#694631',
    stone = east ? '#ad7747' : '#d7ba94'
  arch(117)
  fill(stone)
  stroke(3, '#865e42')
  arch(105)
  stroke(6, '#ae865e')
  arch(99)
  fill('#21171a')
  c.save()
  arch(95)
  c.clip()
  const sky = c.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, lit ? '#984938' : '#100e15')
  sky.addColorStop(0.39, lit ? '#e6aa6e' : variant ? '#604331' : '#455158')
  sky.addColorStop(0.71, lit ? '#fff6ce' : variant ? '#342424' : '#292634')
  sky.addColorStop(1, lit ? '#b85e34' : '#312120')
  c.fillStyle = sky
  c.fillRect(0, 0, w, h)
  const dx = east ? 12 : 16,
    dy = east ? 15 : 24
  for (let i = 0; i <= h / dy + 1; i++)
    for (let j = 0; j <= w / dx; j++) {
      if ((i + j) % 2) continue
      const x = j * dx,
        y = i * dy
      c.beginPath()
      c.moveTo(x, y - dy)
      c.lineTo(x + dx, y)
      c.lineTo(x, y + dy)
      c.lineTo(x - dx, y)
      c.closePath()
      c.fillStyle =
        rand() < 0.6 ? 'rgba(0,0,0,' + rand() * 0.26 + ')' : 'rgba(255,233,184,' + rand() * 0.16 + ')'
      c.fill()
      stroke(east ? 4.1 : 2.8, east ? '#95633c' : '#231e21')
      if (!lit) line(x - dx + 1, y, x, y - dy + 1, 1.1, east ? '#e6b37e' : '#988772')
    }
  const fade = c.createLinearGradient(25, 0, 231, 0)
  for (const [p, s] of [
    [0, '#080508ed'],
    [0.27, '#0b0b1809'],
    [0.7, '#10080e25'],
    [1, '#140a0beb'],
  ])
    fade.addColorStop(p, s)
  c.fillStyle = fade
  c.fillRect(0, 0, w, h)
  function bead() {
    stroke(14, '#2c1e1b')
    stroke(9, wood)
    stroke(3, east ? '#c08a54' : '#b58c5f')
  }
  if (!east) {
    for (const p of [82, 174]) {
      c.beginPath()
      c.moveTo(p - 45, bottom)
      curve(p, spring + 12, 45, 60)
      c.lineTo(p + 45, bottom)
      bead()
    }
    c.beginPath()
    c.arc(128, 83, 23, 0, Math.PI * 2)
    bead()
    for (const sign of [-1, 1]) {
      c.beginPath()
      c.arc(128 + sign * 10, 83, 8, 0, Math.PI * 2)
      stroke(3, '#b69362')
    }
  } else {
    for (const x of [70, 128, 186]) line(x, 24, x, bottom, 7, wood)
    for (let y = 50; y < 360; y += 49) line(0, y, w, y, 6, wood)
  }
  for (const y of [spring, spring + 113, bottom - 13]) {
    line(0, y, w, y, 11, ink('#23191a'))
    line(0, y, w, y - 2, 5, wood)
    line(0, y - 4, w, y - 4, 2, '#c19162')
  }
  c.restore()
  arch(96)
  stroke(7, '#352421')
  c.fillStyle = ink(stone)
  c.fillRect(4, 369, 248, 13)
  c.fillStyle = ink('#f5ddb7')
  c.fillRect(4, 368, 248, 4)
}
export function surfaces(mats, east) {
  const rng = random(9757)
  const textile = texture(256, 256, (c, w, h) => {
    c.fillStyle = '#fffdf6'
    c.fillRect(0, 0, w, h)
    for (let j = 0; j < 256; j += 2) {
      c.fillStyle = 'rgba(118,85,62,' + (0.09 + rng() * 0.14) + ')'
      c.fillRect(0, j, w, 1)
      c.fillStyle = 'rgba(122,86,53,' + (0.03 + rng() * 0.12) + ')'
      c.fillRect(j, 0, 1, h)
    }
    for (let j = 0; j < 2800; j++) {
      c.fillStyle = j % 2 ? '#fffdf861' : '#60463122'
      c.fillRect(rng() * w, rng() * h, 1, rng() * 6)
    }
    for (let j = 0; j < 9; j++) {
      const x = (j * w) / 8
      const hue = c.createLinearGradient(x - 15, 0, x + 15, 0)
      for (const [p, color] of [
        [0, '#562c1d00'],
        [0.35, '#562c1d24'],
        [0.47, '#fffcf358'],
        [1, '#562c1d00'],
      ])
        hue.addColorStop(p, color)
      c.fillStyle = hue
      c.fillRect(x - 15, 0, 30, h)
    }
  })
  mats.textile = mats.base.clone()
  mats.textile.map = textile
  for (let j = 0; j < 2; j++) {
    const m = (mats['light' + j] = mats.window.clone())
    m.map = texture(256, 384, (c, w, h) => light(c, w, h, east, j))
    m.alphaTest = 0.32
    m.emissiveMap = texture(256, 384, (c, w, h) => light(c, w, h, east, j, true))
    m.addEventListener('dispose', () => m.emissiveMap.dispose())
  }
  mats.screen = mats.window.clone()
  mats.screen.map = texture(192, 192, (c, w, h) => {
    c.fillStyle = '#27171a'
    c.fillRect(0, 0, w, h)
    for (let i = -1; i <= 6; i++)
      for (let j = -1; j <= 6; j++) {
        const x = i * 32,
          y = j * 32
        c.beginPath()
        for (let k = 0; k <= 8; k++) {
          const a = (k * Math.PI) / 4
          c.lineTo(x + 17 * Math.sin(a), y + 17 * Math.cos(a))
        }
        c.lineWidth = 5
        c.strokeStyle = '#945b3d'
        c.stroke()
        c.lineWidth = 1.2
        c.strokeStyle = '#deb073'
        c.stroke()
        c.fillStyle = '#ab7443'
        c.fillRect(x - 3, y + 13, 6, 6)
      }
  })
  // The back of a banner has the same woven surface as its face.
  mats.weave = mats.textile.clone()
  mats.weave.side = T.DoubleSide
}

// Use the local floor and bay for variation, so a window keeps its light
// as the camera changes between the full and simplified facade.
export function candlelight(mats) {
  const night = { value: 0 }
  for (const material of [mats.window, mats.light0, mats.light1]) {
    material.allowOverride = false
    material.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying vec3 houseXYZ; varying vec2 houseLot;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
        houseXYZ=position;
        houseLot=vec2(0.);
        #ifdef USE_INSTANCING
          houseLot=instanceMatrix[3].xz;
        #endif`,
        )
      shader.fragmentShader =
        'varying vec3 houseXYZ; varying vec2 houseLot;\n' +
        shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          `
        vec3 bay=floor((houseXYZ+vec3(1.1,0.,1.1))/vec3(2.2,3.25,2.2));
        float coin=fract(sin(dot(bay,vec3(3.378,7.854,1.24))+dot(floor(houseLot+.5),vec2(9.318,5.54)))*891.67);
        float lit=smoothstep(.37,.45,coin);
        vec3 wick=mix(vec3(.017,.09,.23),vec3(1.,.62+.25*coin,.35+.38*coin),lit);
        totalEmissiveRadiance*=wick*(.042+lit*(.54+.41*coin));
        #ifdef USE_EMISSIVEMAP
          vec3 lightMap=texture2D(emissiveMap,vEmissiveMapUv).rgb;
          totalEmissiveRadiance*=lightMap;
        #else
          totalEmissiveRadiance*=.44+.71*(1.-fract(houseXYZ.y/3.25));
        #endif`,
        )
    }
  }
  shadeFacades(mats, night)
  return night
}
