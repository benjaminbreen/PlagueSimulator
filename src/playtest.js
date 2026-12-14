import { buildings, sites } from './buildings.js'
import { distance, point } from './atlas.js'
const params = new URLSearchParams(location.search)
const arg = (key, value) => (params.has(key) && Number.isFinite(+params.get(key)) ? +params.get(key) : value)
export const testing = params.has('playtest')
export const initial = {
  city:
    params.get('city') === 'venice' || ['bridge', 'quay'].includes(params.get('playtest'))
      ? 'venice'
      : 'damascus',
  seed: arg('seed', 443) >>> 0,
  day: Math.min(6, Math.max(0, Math.floor(arg('day', 0)))),
  hour: Math.max(0, Math.min(3, Math.floor(arg('hour', 0)))),
}
export function testLink(world, g, slot = 2) {
  const s = world.diagnostics()
  const u = new URL(location.href)
  const p = new URLSearchParams({
    playtest: slot,
    city: g.city,
    seed: g.seed,
    hour: g.hour,
    view: s.first ? 'eyes' : s.overhead ? 'top' : 'street',
    look: s.look.toFixed(3),
    zoom: s.zoom.toFixed(3),
    yaw: s.yaw.toFixed(3),
    rate: s.rate,
    t: g.urban.pulse.toFixed(3),
  })
  if (s.inside != null) {
    p.set('lot', s.inside)
    p.set('floor', world.room.level)
    p.set('building', world.room.kind)
    if (world.room.site != null) p.set('site', world.room.site)
    p.set('ix', s.pos[0])
    p.set('iz', s.pos[1])
  } else {
    p.set('x', s.pos[0].toFixed(3))
    p.set('z', s.pos[1].toFixed(3))
  }
  p.set('day', g.model.day)
  if (document.body.classList.contains('cleanView')) p.set('clean', '1')
  if (document.getElementById('lab')?.hidden) p.set('hide', '1')
  u.search = p
  return u.href
}

export function setup(world, g, hud) {
  const { map: m, clock } = world
  const panel = document.createElement('aside')
  panel.id = 'lab'
  const places = m.stops.map(([name], i) => `<option value="${i}">${name}</option>`).join('')
  panel.innerHTML = `<header>Playtest <span>Seed ${g.seed}</span><button id="collapse" title="Show or hide controls (F8)">−</button></header>
 <section>
 <div><select id="spot" aria-label="Place">${places}</select><button id="jump">Go</button><button id="home">Inside</button></div>
 <div><button id="prev" title="Previous house">‹</button><button id="next">Next house</button><button id="back">Street</button><button id="swap">${m.east ? 'Venice' : 'Damascus'}</button></div>
 <div><select id="hour" aria-label="Shift"><option>Morning</option><option>Noon</option><option>Dusk</option><option>Night</option></select>
 <select id="rate" aria-label="Speed"><option value="0">Paused</option><option value="0.25">¼×</option><option value="1">1×</option><option value="3">3×</option><option value="6">6×</option></select>
 <button id="tick">+0.1 s</button><button id="skip">+10 s</button></div>
 <div><button id="street">Close</button><button id="plan">Overhead</button><button id="wide">District</button><button id="ui">HUD</button></div>
 <output></output><div><button id="link">Copy link</button><button id="reset">Restart</button><button id="reroll">New seed</button></div></section>`
  document.body.append(panel)
  const $ = (id) => panel.querySelector('#' + id)
  const api = world.playtest
  const state = world.diagnostics
  let slot =
    { souk: 2, bridge: 6, quay: 2, farm: m.ruralStart + 3, room: 0 }[params.get('playtest')] ??
    arg('playtest', 2)
  if (!m.stops[slot]) slot = 2
  function jump(id) {
    slot = id
    $('spot').value = String(id)
    world.travel(point(m.stops[id]), null, 'jump')
  }
  const lot = () => g.urban.inside ?? m.nearHouse(g.pos).id
  const house = (id) => world.enter(((Math.floor(id) % m.lots.length) + m.lots.length) % m.lots.length)
  const shift = (h) => {
    world.stopWalk()
    g.night = g.urban.outAtNight = h === 3
    g.hour = h
    $('hour').selectedIndex = h
    clock.sample(0)
    if (world.room) world.enter(g.urban.inside, { ...g.urban.indoor, pos: state().pos })
    api({ snap: true })
    hud()
  }
  const speed = (x) => {
    api({ rate: x })
    $('rate').value = String(x)
  }
  const setHUD = (shown) => document.body.classList.toggle('cleanView', !shown)
  jump(slot)
  if (params.get('playtest') === 'ladder') {
    const l = m.walk.terrain.ladders[0]
    if (l) world.travel(l.foot, null, 'jump')
  }
  if (params.has('x') && params.has('z'))
    world.travel(m.walk.constrain([arg('x', 0), arg('z', 0)]), null, 'jump')
  if (params.get('playtest') === 'room' || params.has('lot')) {
    const k = params.get('building'),
      site = arg('site', null)
    world.enter(arg('lot', lot()), {
      kind: Object.hasOwn(buildings, k) ? k : undefined,
      site: sites(m.east)[site] ? site : null,
      level: arg('floor', 0),
      pos: params.has('ix') ? [arg('ix', 0), arg('iz', 0)] : undefined,
    })
  }
  if (g.night) {
    g.urban.outAtNight = true
    hud()
  }
  $('hour').selectedIndex = g.hour
  speed(arg('rate', 1))
  if (params.has('t')) clock.sample(Math.max(0, arg('t', 0)))
  api({
    first: params.get('view') === 'eyes',
    look: arg('look', 0.062),
    top: params.get('view') === 'top',
    zoom: arg('zoom', params.get('playtest') === 'quay' ? 8 : undefined),
    yaw: arg('yaw', params.get('playtest') === 'quay' ? 0.64 : undefined),
    snap: true,
  })
  function url() {
    return testLink(world, g, slot)
  }
  function snapshot() {
    const s = state()
    const people = world.room
      ? world.room.society.present
      : clock.residents.filter((a) => a.alive && a.draw && !a.indoors)
    let min = Infinity,
      close = 0
    const near = people.filter((a) => distance(a.draw, s.pos) < 10)
    for (let [i, a] of near.entries()) {
      if (distance(a.draw, s.pos) < 5) close++
      for (let j = 0; j < i; j++) min = Math.min(min, distance(a.draw, near[j].draw))
    }
    return {
      ...s,
      near: near.length,
      close,
      min,
      count: people.length,
      layout: world.room?.layout,
      building: world.room?.kind,
      floor: world.room?.level,
      loose: world.room?.sim.loose.length,
      pieces: world.room?.sim.pieces.length,
      rendered: s.rigs + s.instances,
    }
  }
  let stamp = performance.now(),
    frames = 0
  function report() {
    frames++
    const now = performance.now()
    if (now - stamp < 400 && state().rate > 0) return
    const s = snapshot()
    const fps = (frames * 1000) / (now - stamp)
    stamp = now
    frames = 0
    panel.querySelector('output').textContent = [
      `${s.pulse.toFixed(1)} s · ${s.rate === 0 ? 'paused' : fps.toFixed(1) + ' fps'} · ${s.range.toFixed(1)} m${s.software ? ' · CPU' : ''}`,
      `${s.rigs} detailed + ${s.instances} far · ${s.culled} out`,
      `${s.close} within 5 m · gap ${s.min < 10 ? s.min.toFixed(2) + ' m' : '—'}`,
      `${s.motion.speed.toFixed(1)} m/s · ${s.motion.lift.toFixed(2)} m up · ${s.motion.bumps} bumps`,
      world.location || (s.motion.wet ? 'Drying · ' + Math.ceil(34 * s.motion.wet) + 's' : ''),
      !world.room ? `${s.animals.length} animals nearby${s.cat ? ' · ' + s.cat + ' follows' : ''}` : '',
      `${s.calls} calls · ${Math.round(s.triangles / 1000)}k triangles`,
      s.inside != null
        ? 'House ' +
          (s.inside + 1) +
          ' · ' +
          (s.layout ?? '') +
          ' · ' +
          (s.floor + 1) +
          '/' +
          world.room.count +
          ' · ' +
          s.loose +
          ' items'
        : '',
    ]
      .filter(Boolean)
      .join('\n')
  }
  const collapse = () => {
    $('collapse').textContent = panel.classList.toggle('fold') ? '+' : '−'
  }
  const actions = {
    collapse,
    jump: () => jump(+$('spot').value),
    home: () => house(lot()),
    back: () => world.leave(),
    prev: () => house(lot() - 1),
    next: () => house(lot() + 1),
    swap: () =>
      (location.search = '?playtest=2&city=' + (m.east ? 'venice' : 'damascus') + '&seed=' + g.seed),
    tick: () => {
      speed(0)
      api({ step: 0.1 })
    },
    skip: () => api({ step: 10 }),
    plan: () => api({ top: true, zoom: world.room ? 1 : 26 }),
    wide: () => {
      world.leave()
      api({ top: true, zoom: 113 })
    },
    street: () => api({ first: false, top: false, zoom: world.room ? 0.82 : 8.5 }),
    ui: () => document.body.classList.toggle('cleanView'),
    link: async () => {
      try {
        await navigator.clipboard.writeText(url())
        $('link').textContent = 'Copied'
        setTimeout(() => ($('link').textContent = 'Copy link'), 1200)
      } catch {
        prompt('Playtest link', url())
      }
    },
    reset: () => location.reload(),
    reroll: () => {
      const u = new URL(url())
      u.searchParams.set('seed', Math.floor(Math.random() * 1e7))
      for (const k of ['lot', 'x', 'z', 't']) u.searchParams.delete(k)
      location.href = u.href
    },
  }
  for (let id in actions)
    $(id).onclick = () => {
      actions[id]()
      $(id).blur()
    }
  $('spot').onchange = () => {
    actions.jump()
    $('spot').blur()
  }
  $('hour').onchange = () => {
    shift($('hour').selectedIndex)
    $('hour').blur()
  }
  $('rate').onchange = () => {
    speed(+$('rate').value)
    $('rate').blur()
  }
  const key = (e) => {
    if (e.key === 'F8') {
      e.preventDefault()
      panel.hidden = !panel.hidden
    }
  }
  window.addEventListener('keydown', key)
  panel.hidden = params.has('hide')
  setHUD(!params.has('clean'))
  window.playtest = {
    jump,
    house,
    shift,
    speed,
    camera: api,
    snapshot,
    street: world.leave,
    url,
    clock,
    world,
    game: g,
  }
  return {
    report,
    dispose() {
      window.removeEventListener('keydown', key)
      delete window.playtest
      panel.remove()
      setHUD(true)
    },
  }
}
