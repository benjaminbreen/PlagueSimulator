import * as T from 'three'
import { texture, tau } from './geometry.js'
import { random } from './simulation.js'

function medallion(c, x, y, r, n, colors) {
  c.save()
  c.translate(x, y)
  for (const [i, color] of colors.entries()) {
    c.fillStyle = color
    c.beginPath()
    for (let j = 0; j < 2 * n; j++) {
      const a = (j / n) * Math.PI,
        R = (j % 2 ? 0.69 : 1) * (1 - i / colors.length) * r
      c.lineTo(Math.cos(a) * R, Math.sin(a) * R)
    }
    c.closePath()
    c.fill()
  }
  c.restore()
}
function patina(c, w, h, rng, textile = false) {
  for (let j = 0; j < w * h * 0.1; j++) {
    c.fillStyle = rng() > 0.5 ? '#fffad521' : '#110c1934'
    c.fillRect(rng() * w, rng() * h, textile ? 1 : 2, rng() * 3 + 0.4)
  }
  if (textile) {
    c.fillStyle = '#27171c38'
    for (let j = 0; j < h; j += 3) c.fillRect(0, j, w, 1)
  }
}
function weave(index, rng) {
  const [field, border, cream, accent, thread] = [
    ['#812938', '#253e51', '#eed79e', '#4c8d8a', '#d6924e'],
    ['#224e54', '#642a32', '#ebd197', '#9f462d', '#cca453'],
    ['#ba8e61', '#63362f', '#f7dfae', '#176661', '#95573a'],
    ['#263c59', '#a75c40', '#e9cd90', '#77a695', '#b64238'],
  ][index]
  return texture(512, 768, (c, w, h) => {
    c.fillStyle = field
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 8; i++) {
      c.strokeStyle = [cream, border, thread, border, accent, thread, border, cream][i]
      c.lineWidth = [4, 3, 4, 28, 3, 4, 3, 2][i]
      let m = [4, 9, 14, 29, 46, 51, 55, 61][i]
      c.strokeRect(m, m, w - 2 * m, h - 2 * m)
    }
    for (let j = 0; j < 22; j++)
      for (let s of [29, w - 29]) medallion(c, s, 30 + j * 33.65, 14, 8, [thread, field, accent, cream])
    for (let j = 1; j < 14; j++)
      for (let s of [29, h - 29]) medallion(c, 29 + j * 32.45, s, 14, 8, [cream, field, accent, thread])
    c.save()
    c.beginPath()
    c.rect(64, 64, w - 128, h - 128)
    c.clip()
    const spacing = index === 2 ? 38 : 58
    for (let j = -1; j < 20; j++)
      for (let i = 0; i < 13; i++) {
        const x = 64 + i * spacing + (j % 2) * spacing * 0.5,
          y = 64 + j * spacing
        medallion(c, x, y, spacing * 0.48, 4, [border, field, thread, accent])
        medallion(c, x + spacing / 2, y, spacing * 0.172, 6, [thread, cream])
      }
    if (index !== 2) {
      for (let y of index === 0 ? [180, 384, 588] : [278, 492]) {
        const radius = index === 0 && y === 384 ? 166 : 112
        medallion(c, w / 2, y, radius, 8 + index * 2, [
          thread,
          border,
          cream,
          field,
          accent,
          border,
          thread,
          cream,
          accent,
        ])
        for (let i = 0; i < 8; i++)
          medallion(
            c,
            w / 2 + Math.cos((i * tau) / 8) * radius * 0.51,
            y + Math.sin((i * tau) / 8) * radius * 0.51,
            10,
            6,
            [thread, field, cream],
          )
      }
    }
    c.restore()
    patina(c, w, h, rng, true)
  })
}
export function interiorMaterials(mats, east) {
  if (mats.inlay) return
  const rng = random(east ? 873 : 26)
  const material = (name, map, glow = false) => {
    const m = (mats[name] = glow ? new T.MeshBasicMaterial({ vertexColors: true }) : mats.base.clone())
    m.map = map
  }
  for (let i = 0; i < 4; i++) material('carpet' + i, weave(i, rng))
  material(
    'inlay',
    texture(512, 128, (c, w, h) => {
      c.fillStyle = east ? '#234246' : '#5a2927'
      c.fillRect(0, 0, w, h)
      for (let j = 0; j <= 8; j++) {
        medallion(c, j * 64, 64, 48, 8, ['#e4bd6b', '#472a2b', '#e1b669', '#3c7a73', '#dbad64'])
        for (let s of [-1, 1])
          medallion(c, j * 64 + 32, 64 + s * 31, 19, 6, ['#e8d7a7', '#a1482b', '#cc9c5d'])
      }
      for (let y of [5, h - 10]) {
        c.fillStyle = '#ddb476'
        c.fillRect(0, y, w, 5)
      }
      patina(c, w, h, rng)
    }),
  )
  material(
    'mosaic',
    texture(512, 512, (c, w, h) => {
      c.fillStyle = '#dbc29e'
      c.fillRect(0, 0, w, h)
      for (let i = 0; i <= 4; i++)
        for (let j = 0; j <= 4; j++) {
          let x = i * 128,
            y = j * 128
          medallion(c, x, y, 86, 8, ['#483630', '#ae8057', '#f6e4c3', '#364946', '#ae8057', '#804135'])
          medallion(c, x + 64, y + 64, 43, 4, ['#6b3e36', '#dec698', '#314643', '#95673e'])
        }
      c.fillStyle = '#6a463536'
      for (let j = 0; j < w; j += 8) {
        c.fillRect(j, 0, 1, h)
        c.fillRect(0, j, w, 1)
      }
      patina(c, w, h, rng)
    }),
  )
  material(
    'oak',
    texture(512, 256, (c, w, h) => {
      c.fillStyle = '#efcead'
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 330; i++) {
        c.beginPath()
        const y = rng() * h
        c.strokeStyle = rng() > 0.32 ? '#562b1b25' : '#ffe6a92a'
        c.lineWidth = rng() * 2
        for (let x = 0; x <= w; x += 8)
          c.lineTo(x, y + Math.sin(x / 41 + y / 13) * 3.1 + Math.sin(x / 11 + y * 0.07) * 1.46 + rng())
        c.stroke()
      }
      patina(c, w, h, rng)
    }),
  )
  for (let night of [false, true])
    material(
      night ? 'duskView' : 'streetView',
      texture(256, 384, (c, w, h) => {
        const sky = c.createLinearGradient(0, 0, 0, h)
        for (const [p, color] of night
          ? [
              [0, '#2d2e45'],
              [0.5, '#63505b'],
              [1, '#bb794d'],
            ]
          : [
              [0, '#9dd3e4'],
              [0.47, '#fff5d0'],
              [1, '#ebbe87'],
            ])
          sky.addColorStop(p, color)
        c.fillStyle = sky
        c.fillRect(0, 0, w, h)
        for (let j = 0; j < 2; j++) {
          let x = -20
          while (x < w) {
            const width = rng() * 74 + 43,
              y = h * (0.31 + rng() * 0.29 + j * 0.24)
            c.fillStyle = night ? '#272138' : j === 0 ? '#ddba95' : '#be8662'
            c.fillRect(x, y, width, h)
            if (!east) {
              c.fillStyle = night ? '#362834' : '#b87459'
              c.beginPath()
              c.moveTo(x - 9, y)
              c.lineTo(x + width * 0.65, y - 26)
              c.lineTo(x + width + 9, y)
              c.fill()
            }
            c.fillStyle = night ? '#ffcf7d' : '#865c4e'
            for (let k = 0; k < 3; k++)
              for (let l = 0; l < 3; l++) c.fillRect(x + 11 + width * k * 0.274, y + 12 + l * 41, 10, 20)
            x += width
          }
        }
        c.fillStyle = night ? '#18193340' : '#fff5cb77'
        c.fillRect(0, 0, w, h)
      }),
      true,
    )
}
