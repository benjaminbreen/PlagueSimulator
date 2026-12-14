import { passage } from './passage.js'
import { trails } from './trails.js'
import { roofGardens } from './gardens.js'
import { spray as playerSpray } from './spray.js'
import { soak } from './soaking.js'
import { motion, brush } from './motion.js'
import { cutaway } from './cutaway.js'
import { inspectProp } from './roomArt.js'
import { streetShutters } from './shutters.js'
import { handLamp, streetLamps, wayLights, houseCloths } from './lanterns.js'
import { surfaces, candlelight } from './surfaces.js'
import { horizon } from './horizon.js'
import { lagoon } from './lagoon.js'
import { walkers } from './walkers.js'
import { animals } from './animals.js'
import { atlas, point } from './atlas.js'
import { parcels } from './parcels.js'
import { prepare, populationClock } from './routines.js'
import { district } from './district.js'
import { room as buildRoom } from './rooms.js'
import { bridgeHeight } from './masonry.js'
import { streetSound, hush, chirrup } from './audio.js'
import { findOfDay } from './story.js'
import { fountain, pigeons, shower, scuffs } from './ambience.js'
import * as T from 'three'
import { findModel } from './findModels.js'
import { group, vec, materials, texture } from './geometry.js'
import { streets } from './streets.js'
import { citizen } from './actors.js'
import { random } from './simulation.js'

import { dist, positions, constrain as fit, route as navigate } from './paths.js'
export { dist, route, sites } from './paths.js'
const clamp = T.MathUtils.clamp
const mix = T.MathUtils.lerp
function walk(actor, amount) {
  const goal = actor.path[0]
  if (!goal) return false
  const v = actor.g.position,
    d = dist([v.x, v.z], goal)
  if (d > 0.015) actor.g.rotation.y = Math.atan2(goal[0] - v.x, goal[1] - v.z)
  v.x = mix(v.x, goal[0], Math.min(1, amount / (d || 1)))
  v.z = mix(v.z, goal[1], Math.min(1, amount / (d || 1)))
  if (d <= amount) actor.path.shift()
  return true
}
function canal(scene, wide) {
  const shader = new T.ShaderMaterial({
    fog: true,
    uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, { time: { value: 0 } }]),
    vertexShader: `varying vec2 p;
      #include <fog_pars_vertex>
      void main(){
        p=position.xy;
        vec4 mvPosition=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `varying vec2 p;
      uniform float time;
      #include <fog_pars_fragment>
      void main(){
        float t=time*.78;
        float w=sin(p.y*9.+sin(p.x*1.7+t)+p.x+t*2.)*.36
          +sin(p.y*18.+sin(p.x*4.+t*2.)*2.-t*2.)*.17
          +sin(p.y*6.3+sin(p.x*2.7-t)*1.3+t)*.38;
        float r=sin(p.x*.4+w*.64)+sin(p.x*1.38+w*1.27);
        vec3 water=mix(vec3(.012,.104,.116),vec3(.063,.311,.34),.5+w*.49);
        water=mix(water,vec3(.35,.49,.48),smoothstep(.25,1.88,r)*.6);
        water+=vec3(.9,.59,.25)*smoothstep(.52,.84,w)*smoothstep(.8,1.8,r);
        gl_FragColor=vec4(water*.9,1.);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  })
  const plane = new T.Mesh(new T.PlaneGeometry(wide ? 800 : 72, wide ? 600 : 10), shader)
  plane.rotation.x = -Math.PI / 2
  plane.position.set(0, -0.56, 11.45)
  scene.add(plane)
  if (wide) return shader.uniforms.time
  const rio = new T.Mesh(new T.PlaneGeometry(4.55, 14.5), shader)
  rio.rotation.x = -Math.PI / 2
  rio.position.set(-10.28, -0.567, -0.735)
  scene.add(rio)
  return shader.uniforms.time
}
export function makeWorld(canvas, image, game, events) {
  // The observer retains the six statistical groups as a compact tableau.
  const map = events.observing ? null : parcels(atlas(game.city, game.seed))
  if (map) prepare(game, map)
  const clock = map ? populationClock(map, game) : null
  let room = null,
    companion = null
  const sites = map ? map.stops.map(point) : positions(game.city)
  const constrain = (p) => (room ? room.constrain(p) : map ? map.walk.constrain(p) : fit(p, game.city))
  const route = (from, to) =>
    room ? room.route(from, to) : map ? map.walk.route(from, to) : navigate(from, to, game.city)
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const gl = renderer.getContext(),
    info = gl.getExtension('WEBGL_debug_renderer_info')
  const software = info && /swiftshader|llvmpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(42, 1, 0.2, 350)
  scene.add(camera)
  const east = game.city === 'damascus',
    sky = new T.Color(),
    mats = materials(image)
  if (software) {
    for (const k of Object.keys(mats)) {
      const mat = mats[k]
      if (!mat.isMeshStandardMaterial) continue
      mats[k] = new T.MeshLambertMaterial({
        map: mat.map,
        vertexColors: true,
        emissive: mat.emissive,
        emissiveIntensity: mat.emissiveIntensity,
      })
      mat.dispose()
    }
  }
  surfaces(mats, east)
  const candle = map ? candlelight(mats) : null
  const rand = random(game.seed + 33)
  scene.background = sky
  scene.fog = new T.Fog(sky, 21, 53)
  const hemi = new T.HemisphereLight(0xfff8e7, 0xb89887, 1.55)
  const sun = new T.DirectionalLight(0xffdeaa, 2.7)
  scene.add(hemi, sun, sun.target)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 21, bottom: -20, near: 0.5, far: 95 })
  sun.shadow.mapSize.setScalar(software ? 1024 : 2048)
  sun.shadow.radius = software ? 1.15 : 2.05
  sun.shadow.normalBias = 0.023
  sun.shadow.bias = -0.00023
  const outside = group(scene)
  const section = map ? cutaway() : null
  const city = map ? district(outside, mats, map, section) : streets(outside, mats, east)
  const terrain = map?.walk.terrain
  if (map) trails(map, game, clock)
  const gardens = map && roofGardens(outside, mats, map)
  const ferry = map && !east ? passage(outside, mats, terrain) : null
  const savedStep = game.urban?.traversal
  const restore =
    terrain &&
    game.urban.inside == null &&
    Array.isArray(savedStep?.p) &&
    map.walk.inBounds(savedStep.p) &&
    (savedStep.swim
      ? terrain.clearWater(savedStep.p)
      : savedStep.roof >= 0 && terrain.surface(savedStep.p, savedStep.roof, true)?.id === savedStep.roof)
  game.pos = restore ? savedStep.p.slice() : constrain(game.pos)
  const shutters = map ? streetShutters(outside, mats, map, game, section) : null
  const { lights, boats, shade = [] } = city
  const water = east || map ? null : canal(outside, false)
  const reflection = map && !east ? lagoon(outside, scene, mats, map, software, boats) : null
  const backdrop = map ? horizon(outside, east) : null
  if (map) scene.add(sun.target)

  if (software) {
    for (const mat of Object.values(mats)) if (mat.map) mat.map.anisotropy = 1
  }
  const soft = texture(128, 128, (c) => {
    const grad = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    grad.addColorStop(0, '#fff')
    grad.addColorStop(0.36, '#ffffff80')
    grad.addColorStop(1, '#ffffff00')
    c.fillStyle = grad
    c.fillRect(0, 0, 128, 128)
  })
  const halo = new T.SpriteMaterial({
    map: soft,
    color: 0xff9e30,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  for (let p of lights) {
    const sprite = new T.Sprite(halo)
    sprite.position.set(...p)
    sprite.scale.setScalar(1.86)
    const host = p.source ?? outside
    host.add(sprite)
    if (p.source) sprite.position.sub(p.source.position)
  }
  const fires = [
    [-6, -4.625],
    [6, -4.625],
    [-14.82, 3.6],
    [14.833, 3],
  ].map(([x, z]) => {
    const f = new T.PointLight(0xff9239, 0, 6, 1.6)
    f.position.set(x, 1.87, z)
    scene.add(f)
    return f
  })
  const plane = new T.PlaneGeometry(1, 1)
  const ao = new T.MeshBasicMaterial({
    map: soft,
    transparent: true,
    opacity: 0.87,
    depthWrite: false,
    color: 0x200d0b,
  })
  function shadow(g, x, z, w, d) {
    const mesh = new T.Mesh(plane, ao)
    mesh.rotation.x = -Math.PI / 2
    mesh.position.set(x, 0.022, z)
    mesh.scale.set(w, d, 1)
    g.add(mesh)
    return mesh
  }
  for (let [x, z, w, d] of shade) shadow(scene, x, z, w * 1.66, d * 1.65)
  const motes = new T.BufferGeometry()
  const pts = new Float32Array(320 * 3)
  for (let i = 0; i < pts.length; i += 3) {
    pts[i] = rand() * 42 - 21
    pts[i + 1] = rand() * 8
    pts[i + 2] = rand() * 18 - 9
  }
  motes.setAttribute('position', new T.BufferAttribute(pts, 3))
  const dust = new T.Points(
    motes,
    new T.PointsMaterial({
      map: soft,
      transparent: true,
      size: 0.081,
      color: 0xffdf91,
      opacity: 0.802,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  scene.add(dust)
  const spray = east ? fountain(map ? group(outside, 0, 0, -57.238) : scene, soft) : null
  const grit = map ? scuffs(outside, soft) : null
  const fauna = map ? animals(outside, mats, map, shadow) : null
  const square = map ? (east ? [-4, -18] : [-36, -31]) : [0, 0]
  const flock = pigeons(group(outside, square[0], 0, square[1]), mats, rand, shadow)
  const circle = (r, c) => {
    const mesh = new T.Mesh(
      new T.RingGeometry(r - 0.034, r, 64),
      new T.MeshBasicMaterial({ color: c, side: T.DoubleSide, depthWrite: false }),
    )
    mesh.rotation.x = -Math.PI / 2
    mesh.position.y = 0.043
    scene.add(mesh)
    return mesh
  }
  const ring = circle(0.525, 0xffe4a1),
    target = circle(0.32, 0xfcd477)
  function spawn(face, index, pos) {
    const actor = citizen(
      scene,
      mats,
      face,
      index < 0,
      index + 1,
      index < 0 ? game.job : (game.neighbors[index]?.job ?? (east ? 'Weaver' : 'Tailor')),
      game.seed,
    )
    actor.g.position.set(pos[0], 0, pos[1])
    actor.g.rotation.y = index < 0 ? 0.29 : rand() * 6
    actor.path = []
    actor.wait = rand() * 4
    actor.speed = 1 + rand() * 0.64
    actor.shade = shadow(actor.g, 0, 0.04, 1.26, 0.95)
    return actor
  }
  const hero = spawn(game.face, -1, game.pos)
  const motor = motion(),
    pose = motor.state
  const sprayFX = map ? playerSpray(scene, hero) : null
  if (terrain) {
    pose.wet = game.urban.wet ?? 0
    if (restore) {
      if (savedStep.swim) {
        pose.swim = 1
        pose.base = terrain.waterY
      } else {
        pose.roof = savedStep.roof
        pose.base = terrain.surface(game.pos, pose.roof, true).y
      }
    } else pose.base = terrain.height(game.pos)
  }
  const offStreet = () =>
    ferry?.active || pose.roof >= 0 || pose.rail >= 0 || !!pose.swim || pose.haul || pose.fall
  const ladder = () => terrain?.ladder(pos(), pose.roof)
  const bank = () => terrain?.bank(pos(), hero.g.rotation.y)
  function traversalAction() {
    if (!map || room || overview || frozen) return false
    if (ferry?.active) return false
    if (pose.haul || pose.vy) return true
    if (pose.swim) {
      if (!motor.exit(pos(), bank())) events.travel('Swim closer to the bank, then press Space to climb out.')
      return true
    }
    if (!pose.fall && motor.mount(ladder(), pos())) {
      const l = terrain.ladders.find((l) => l.id === pose.rail)
      if (!overhead && !pose.climb) {
        const a = l.facing + Math.PI + (first ? 0 : 0.59)
        const delta = a - spin
        if (first || Math.cos(delta) < 0.42) spin += Math.atan2(Math.sin(delta), Math.cos(delta))
      }
      companion = null
      hero.path = []
      callback = null
      refresh = true
      return true
    }
    if (pose.roof >= 0 && nearest() >= 4000) return false
    return offStreet()
  }
  hero.shade.material = ao.clone()
  const prop = inspectProp(hero, camera, mats)
  // A cool skylight picks out the edge of a cloak in a shaded lane.
  const rim = new T.DirectionalLight(east ? 0xffedda : 0xc7eaff, 0.65)
  rim.position.set(1.2, 2.15, -4)
  scene.add(rim)
  const actors = map
    ? []
    : game.neighbors.map((n, i) =>
        spawn(n.face, i, constrain(i < 6 ? sites[i] : [rand() * 30 - 15, rand() * 8 - 3.6])),
      )
  const resident = (i) => i
  const street = map ? walkers(scene, mats, map, game, clock, shadow, plane, software) : null
  const height = (p) => (!map || east || room ? 0 : bridgeHeight(p))
  const held = map ? handLamp(hero, mats, soft, camera) : null
  const streetGlow = map ? streetLamps(outside, map, soft) : null
  const cloths = map ? houseCloths(outside, clock, game) : null
  const guide = map ? wayLights(outside, map, height, soft) : null
  let local = [],
    rate = 1,
    advance = 0
  function crowd(time, dt) {
    const elapsed = frozen ? 0 : dt * rate + advance
    advance = 0
    clock.sample(elapsed)
    const unseen = room?.store.unseen
    local = street.update(
      pos(),
      height,
      time,
      elapsed,
      range,
      room,
      companion,
      camera,
      frozen ? 0 : dt,
      offStreet(),
    )
    if (unseen && !room?.store.unseen && room?.store.witness)
      events.damage(room.store.witness + ' spotted you by the window.')
  }
  const token = group(scene)
  const treasure = group(token)
  treasure.rotation.y = -0.36
  function displayFind(item) {
    if (treasure.name === item.id) return
    for (const mesh of treasure.children) mesh.geometry.dispose()
    treasure.clear()
    treasure.name = item.id
    findModel(item.id).finish(treasure, mats)
  }
  shadow(token, 0, 0, 0.674, 0.574)
  const glint = new T.Sprite(halo.clone())
  glint.material.color.set(0xffcd43)
  glint.position.y = 0.26
  token.add(glint)
  let find = null,
    day = -1
  const rain = east ? null : shower(outside, random(game.seed + 221))
  const controls = new AbortController(),
    on = (el, type, f, opts) => el.addEventListener(type, f, { signal: controls.signal, ...opts })
  const keys = new Set(),
    ray = new T.Raycaster(),
    ground = new T.Plane(vec(0, 1, 0), 0)
  const homeAngle = map ? (east ? 0.235 : 0.17) : east ? -0.253 : -0.323
  const baseZoom = map ? (east ? 15.7 : 17.5) : 14.6
  let overhead = !!map && !!game.urban.top,
    first = !!map && !overhead && !!game.urban.first,
    look = 0.062,
    roomZoom = 1,
    tilt = overhead ? 1 : 0,
    spin = overhead ? 0 : homeAngle,
    zoom = map ? (game.urban.zoom ?? baseZoom) : baseZoom,
    yaw = spin,
    range = zoom,
    focus = vec(game.pos[0], pose.base + 1, game.pos[1] - 1),
    drag,
    callback
  let overview = false,
    running = true,
    frozen = false,
    phase = 0,
    phaseNow = game.hour ?? 0,
    wet = 0,
    haze = 0,
    time = 0
  if (map) hero.g.rotation.y = homeAngle
  const pos = () => [hero.g.position.x, hero.g.position.z]
  function join(id) {
    const a = clock?.names.get(id)
    companion = a?.alive && !a.indoors && !room ? a : null
    hero.path = []
    callback = null
  }
  function accompany(dt) {
    const a = companion
    if (!a.alive || a.indoors || dist(a.p, pos()) > 7) {
      companion = null
      if (a.indoors) events.travel(a.name + ' has gone inside.')
      return false
    }
    const follow = a.draw ?? a.p
    const d = dist(follow, pos()),
      v = hero.g.position
    hero.g.rotation.y = Math.atan2(follow[0] - v.x, follow[1] - v.z)
    if (d <= 1.27) return false
    const t = Math.min(d - 1.24, dt * 3.36) / d
    const q = map.walk.move(pos(), [mix(v.x, follow[0], t), mix(v.z, follow[1], t)])
    v.x = q[0]
    v.z = q[1]
    return true
  }
  function relocate(p) {
    ferry?.stop()
    motor.reset()
    if (map) {
      pose.base = height(p)
      pose.wet = game.urban.wet ?? 0
      delete game.urban.traversal
      sprayFX.clear()
    }
    prop.clear()
    companion = null
    hero.path = []
    callback = null
    local = []
    hero.g.position.set(p[0], height(p), p[1])
    focus.set(p[0], 1.12, p[1] - 0.7)
    shadowTime = -1
    if (!room) game.pos = p.slice()
    refreshFind = refresh = true
  }
  function leave() {
    if (!room) return
    room.dispose()
    room = null
    outside.visible = true
    game.urban.inside = null
    delete game.urban.indoor
    spin = overhead ? 0 : homeAngle
    relocate(constrain(game.pos))
    events.change()
  }
  function enter(id, options = {}) {
    if (!map || !map.lots[id]) return
    room?.dispose()
    const lot = map.lots[id]
    game.urban.inside = id
    game.pos = options.site != null ? point(map.stops[options.site]) : lot.door.slice()
    room = buildRoom(scene, mats, lot, east, game, clock, events, options, section)
    const { site, level, kind } = room
    game.urban.indoor = { site, level, kind }
    outside.visible = false
    relocate(
      options.fromCourt
        ? (room.stations.find((s) => s.type === 'vine')?.at ?? room.spawn)
        : options.pos
          ? room.constrain(options.pos)
          : options.window
            ? room.fromWindow
            : level || options.stairs
              ? room.stairs.at
              : room.spawn,
    )
    spin = yaw = 0
    hero.g.rotation.y = Math.PI
    game.urban.indoor.pos = pos()
    range = room.range * roomZoom
    if (!options.restore) events.change()
  }
  function examine(item) {
    if (!item || !room) return
    const start = room
    const open = () => {
      if (room !== start || !room.targets().includes(item)) return
      if (item.body && dist(pos(), room.approach(item)) > 1.4) {
        go(room.approach(item), open)
        return
      }
      const [x, z] = room.coords(item)
      hero.g.rotation.y = Math.atan2(x - pos()[0], z - pos()[1])
      if (first) spin = yaw = hero.g.rotation.y + Math.PI
      if (item.type === 'exit' && room.kind !== 'garden') leave()
      else events.object(item)
    }
    if (dist(pos(), room.approach(item)) < 1.26 && room.line(pos(), room.approach(item))) open()
    else go(room.approach(item), open)
  }
  function pointAt(x, y) {
    ray.setFromCamera({ x: (2 * x) / canvas.clientWidth - 1, y: 1 - (2 * y) / canvas.clientHeight }, camera)
    return room.hit(ray.ray)
  }
  function travel(p, after, how = 'auto') {
    if (room) leave()
    const across = map.region(p) !== map.region(pos())
    if (offStreet() || how === 'jump' || across || (how === 'auto' && dist(pos(), p) > 19)) {
      relocate(constrain(p))
      if (across)
        events.travel(
          map.region(p) ? 'You took the ferry to the garden island.' : 'The ferry landed at Rialto.',
        )
      after?.()
    } else go(p, after)
  }
  function go(dest, after) {
    companion = null
    if (overview || offStreet()) return
    hero.path = route(pos(), dest)
    if (map && !room && map.region(pos()) !== map.region(dest)) {
      travel(dest, after, 'jump')
      return
    }
    callback = after
    if (!hero.path.length) {
      callback = null
      if (dist(pos(), dest) < 0.15) after?.()
      return
    }
    const end = hero.path.at(-1)
    target.position.set(end[0], height(end) + 0.069, end[1])
  }
  const npcPos = (i) => [actors[i].g.position.x, actors[i].g.position.z]
  function visit(i, how) {
    if (overview) {
      events.place(i)
      return
    }
    if (map)
      travel(
        sites[i],
        () => {
          if (how === 'jump' && !overhead && !game.urban.zoom) {
            const views = east
              ? {
                  6: [0.31, 18.5],
                  7: [0.046, 20],
                  8: [1.55, 16],
                  10: [1.67, 16],
                  5: [1.5, 17],
                  9: [-1.47, 16],
                }
              : {
                  6: [0.05, 20],
                  7: [-2.3, 18],
                  9: [-0.09, 19],
                  10: [0.71, 20],
                  11: [0.57, 20],
                  12: [-2, 17],
                  14: [-1.98, 16],
                  17: [-1.025, 17.65],
                }
            const landscape =
              i >= map.ruralStart
                ? [
                    [0.16, 17],
                    [-0.9, 17],
                    [2, 18],
                    [2.285, 19],
                    [1.12, 18],
                    [-1.92, 17],
                  ][i - map.ruralStart]
                : null
            const view = views[i] || landscape
            if (view) {
              spin = yaw = view[0]
              zoom = range = view[1]
              hero.g.rotation.y = yaw
            }
          }
          if (!game.urban.seen.includes(i)) {
            game.urban.seen.push(i)
            events.save()
          }
          if (i < 6) events.place(i)
          else events.stop(i)
        },
        how,
      )
  }
  function talk(i) {
    if (overview) return
    if (map) {
      if (room) {
        const who = room.society.present.find((a) => a.index === i)
        if (who) {
          const start = room
          const speak = () => {
            if (room !== start) return
            if (!room.society.present.includes(who)) {
              events.travel(who.name + ' has left.')
              return
            }
            if (dist(pos(), who.draw) > 2.45 || !room.line(pos(), who.draw)) {
              go(who.draw.slice(), speak)
              return
            }
            hero.g.rotation.y = Math.atan2(who.draw[0] - pos()[0], who.draw[1] - pos()[1])
            events.resident(who)
          }
          if (dist(pos(), who.draw) < 2.25 && room.line(pos(), who.draw)) speak()
          else go(who.draw.slice(), speak)
          return
        }
      }
      const a = clock.names.get(i)
      if (!a?.alive) return
      if (a.indoors) {
        const address = (a.lodging || a.house).id
        if (game.urban.inside !== address || room?.site != null || room?.kind === 'garden') enter(address)
      } else {
        const q = room ? a.p : (a.draw ?? a.p)
        const dest = map.walk.constrain([q[0] + 1.02, q[1] + 0.46])
        if (room) leave()
        if (offStreet() || dist(pos(), q) > 2.3) relocate(dest)
        hero.g.rotation.y = Math.atan2(q[0] - pos()[0], q[1] - pos()[1])
      }
      if (first) {
        const q = a.draw ?? a.p
        if (q) spin = yaw = Math.atan2(pos()[0] - q[0], pos()[1] - q[1])
      }
      if (i === game.story.id && game.model.people[i].state === 2) events.npc(game.neighbors.length)
      else if (i < game.neighbors.length) events.npc(i)
      else events.local(i)
      return
    }
    const a = actors[i],
      p = npcPos(i)
    a.path = []
    a.wait = 15
    go([p[0] + (p[0] > 0 ? -0.747 : 0.747), p[1] + 0.43], () => {
      if (game.model.people[resident(i)].state !== 4) {
        hero.g.rotation.y = Math.atan2(p[0] - pos()[0], p[1] - pos()[1])
        a.g.rotation.y = hero.g.rotation.y + Math.PI
        events.npc(i)
      }
    })
  }
  function search() {
    if (frozen || overview || !findOfDay(game)) return
    travel(sites[map.clues[game.model.day][0]], () => events.found())
  }
  function nearest() {
    if (!room && terrain) {
      if (ferry?.active) return 5002
      if (pose.rail >= 0) return -8
      if (pose.haul || pose.fall || pose.vy) return -1
      if (pose.swim) return bank() ? -9 : -1
      if (ladder()) return pose.roof >= 0 ? -7 : -6
      if (!game.night && pose.roof >= 0) {
        const t = map.trails.find((t) => t.type === 'roof' && t.lot.id === pose.roof)
        if (t && dist(pos(), t.pos) < 1.82) return 4000 + t.index
      }
      if (ferry && !game.night) {
        const i = ferry.dock(pos())
        if (i >= 0) return 5000 + i
      }
      if (offStreet()) return -1
    }
    if (room) {
      const o = room.nearby(pos())
      if (o) return -10 - room.targets().indexOf(o)
      const person = local.find((a) => dist(a.draw, pos()) < 1.72 && room.line(pos(), a.draw))
      return person ? 6 + person.index : -5
    }
    if (find && dist(find.point, pos()) < 1.15) return -2
    let best = 2.72,
      id = -1
    for (let [i, p] of sites.entries())
      if (dist(p, pos()) < best) {
        best = dist(p, pos())
        id = i < 6 ? i : 1000 + i
      }
    if (map) {
      const door = map.nearHouse(pos()),
        gap = dist(door.door, pos())
      if (gap < 1.8 && gap < best) {
        best = gap
        id = 2000 + door.id
      }
      for (const a of local)
        if (a.draw && dist(a.draw, pos()) < best) {
          best = dist(a.draw, pos())
          id = 6 + a.index
        }
    }
    for (let [i, a] of actors.entries())
      if (a.g.visible && dist(npcPos(i), pos()) < best) {
        best = dist(npcPos(i), pos())
        id = i + 6
      }
    return id
  }
  function project(x, y, z) {
    const v = vec(x, y, z).project(camera)
    return [((v.x + 1) * canvas.clientWidth) / 2, ((1 - v.y) * canvas.clientHeight) / 2, v.z]
  }
  function at(x, y) {
    let min = Infinity,
      id = -1
    if (map) {
      if (!room && !first && range > 58) return -1
      for (const a of local) {
        const [u, v] = a.draw
        if (!room && dist(a.draw, pos()) > Math.max(17, range * 0.53)) continue
        const p = project(u, height(a.draw) + 1.13, v)
        if (p[2] < -1 || p[2] > 1) continue
        const h = Math.abs(p[1] - project(u, height(a.draw), v)[1])
        const d = Math.hypot((x - p[0]) * (2 - tilt), y - p[1])
        if (d < Math.max(8, first ? 0 : (canvas.clientHeight * 0.57) / range, h * 1.06) && d < min) {
          min = d
          id = a.index
        }
      }
      return id
    }
    actors.forEach(({ g }, i) => {
      if (!g.visible) return
      const a = project(g.position.x, 1.03, g.position.z),
        h = Math.abs(a[1] - project(g.position.x, 0, g.position.z)[1])
      const d = Math.hypot((x - a[0]) * 1.98, y - a[1])
      if (d < Math.max(22, h * 1.12) && d < min) {
        min = d
        id = i
      }
    })
    return id
  }
  function eyes(value = !first) {
    if (!map || first === value) return
    first = game.urban.first = value
    if (first) {
      overhead = game.urban.top = false
      look = 0.062
    } else if (room) spin = yaw = 0
    refresh = true
    events.view?.()
  }
  function magnify(value) {
    if (first) eyes(false)
    if (room) roomZoom = clamp(value, 0.36, 2.4)
    else if (map) zoom = game.urban.zoom = clamp(value, 1.63, 128)
    refresh = true
  }
  function adjust(value) {
    if (value === 0) {
      eyes(false)
      spin = room || overhead ? 0 : homeAngle
      zoom = baseZoom
      if (map) delete game.urban.zoom
      roomZoom = 1
    } else magnify((room ? roomZoom : zoom) * Math.pow(1.27, value / 3))
    refresh = true
  }
  function top(value = !overhead) {
    if (!map) return
    if (value) first = game.urban.first = false
    overhead = game.urban.top = value
    spin = room || value ? 0 : homeAngle
    refresh = true
    events.view?.(value)
  }
  const touches = new Map()
  let pinch
  function span() {
    const [a, b] = touches.values()
    return Math.max(1, dist(a, b))
  }
  function catAt(e) {
    if (room || offStreet() || !fauna || (range > 26 && !first)) return null
    return fauna.select(pos(), project, height, e.clientX, e.clientY)
  }
  function callCat(cat) {
    if (frozen || overview || room || offStreet() || !fauna) return
    const result = fauna.life.call(pos(), cat)
    if (!result) events.travel('No cats within earshot.')
    else if (result.following) {
      fauna.greet(result.cat)
      chirrup()
      events.travel(result.cat.name + ' comes running. Press F to send the cat home.')
    } else events.travel(result.cat.name + ' heads home.')
    refresh = true
  }
  on(canvas, 'pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId)
    touches.set(e.pointerId, [e.clientX, e.clientY])
    if (touches.size > 1) {
      pinch = { distance: span(), zoom: room ? roomZoom : zoom }
      drag = null
    } else drag = { x: e.clientX, y: e.clientY, spin, look, zoom: room ? roomZoom : zoom }
  })
  on(canvas, 'pointermove', (e) => {
    if (touches.has(e.pointerId)) touches.set(e.pointerId, [e.clientX, e.clientY])
    if (pinch && touches.size > 1) {
      if (!overview && !frozen) magnify((pinch.zoom * pinch.distance) / span())
      return
    }
    if (drag && !overview) {
      if (first) {
        spin = drag.spin - (e.clientX - drag.x) * 0.005
        look = clamp(drag.look + (e.clientY - drag.y) * 0.004, -1.03, 1.22)
        refresh = true
        return
      }
      spin = room ? 0 : drag.spin - (e.clientX - drag.x) * 0.006
      if (Math.abs(e.clientY - drag.y) > 4) magnify(drag.zoom * Math.exp((drag.y - e.clientY) * 0.0045))
    } else if (!overview) {
      const i = game.night && !room ? -1 : at(e.clientX, e.clientY)
      const cat = catAt(e)
      const item = cat
        ? { label: cat.name + (cat === fauna.life.follower ? ' · Send home' : ' · Call over') }
        : room
          ? pointAt(e.clientX, e.clientY)
          : map && shutters.select(pos(), project, e.clientX, e.clientY) >= 0
            ? { label: 'Street window' }
            : null
      canvas.style.cursor = i < 0 && !item ? 'crosshair' : 'pointer'
      events.hover(
        i,
        e.clientX,
        e.clientY,
        i >= 0 && room ? room.society.present.find((a) => a.index === i)?.name : item?.label,
      )
    }
  })
  on(canvas, 'pointercancel', () => {
    drag = pinch = null
    touches.clear()
  })
  on(canvas, 'pointerup', (e) => {
    touches.delete(e.pointerId)
    if (pinch) {
      if (!touches.size) pinch = null
      return
    }
    const click = drag && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6
    drag = null
    if (!click || overview || frozen || pose.vy) return
    if (!room && terrain) {
      const l = ladder()
      if (l || pose.rail >= 0) {
        const link = l ?? terrain.ladders.find((r) => r.id === pose.rail)
        const [x, y] = project(link.base[0], 1.08, link.base[1])
        const [u, v] = project(link.top[0], link.height + 0.36, link.top[1])
        const f = clamp((e.clientY - y) / (v - y || 1), 0, 1)
        if (Math.hypot(e.clientX - mix(x, u, f), e.clientY - mix(y, v, f)) < 39 && traversalAction()) return
      }
      if (offStreet()) return
    }
    const cat = catAt(e)
    if (cat) {
      callCat(cat)
      return
    }
    if (find && dist(pos(), find.point) > 1.5 && range < 57) {
      const [x, y] = project(find.point[0], 0.36, find.point[1])
      if (Math.hypot(e.clientX - x, e.clientY - y) < 32) {
        search()
        return
      }
    }
    if (!room && map) {
      const plot = shutters.select(pos(), project, e.clientX, e.clientY)
      if (plot >= 0) {
        events.shutters(plot)
        return
      }
    }
    const item = room && pointAt(e.clientX, e.clientY)
    const i = game.night && !room ? -1 : at(e.clientX, e.clientY)
    if (item && (item.body || i < 0)) {
      examine(item)
      return
    }
    if (i >= 0) {
      talk(i)
      return
    }
    ray.setFromCamera(
      { x: (2 * e.clientX) / canvas.clientWidth - 1, y: 1 - (2 * e.clientY) / canvas.clientHeight },
      camera,
    )
    const hit = ray.ray.intersectPlane(ground, vec())
    if (hit && !east && !room && map) {
      const y = bridgeHeight([hit.x, hit.z])
      if (y > 0) {
        ground.constant = -y
        ray.ray.intersectPlane(ground, hit)
        ground.constant = 0
      }
    }
    if (!hit || (first && hit.distanceTo(camera.position) > 30)) return
    const p = constrain([hit.x, hit.z])
    if (game.night || room) {
      go(p)
      return
    }
    if (map && overhead && range > 42 && dist([hit.x, hit.z], p) > 0.1) {
      const plot = map.lots.find((l) => {
        const dx = hit.x - l.x,
          dz = hit.z - l.z
        return Math.abs(dx * l.u[0] + dz * l.u[1]) < l.w / 2 && Math.abs(dx * l.v[0] + dz * l.v[1]) < l.d / 2
      })
      if (plot) {
        go(plot.door, () => enter(plot.id))
        return
      }
    }
    const j = sites.findIndex((q) => dist(q, p) < 1.32)
    if (j < 0) go(p)
    else visit(j)
  })
  on(
    canvas,
    'wheel',
    (e) => {
      if (!overview)
        magnify(
          (room ? roomZoom : zoom) * Math.exp(clamp(e.deltaY * (e.deltaMode ? 0.052 : 0.00194), -0.65, 0.65)),
        )
      e.preventDefault()
    },
    { passive: false },
  )
  let tabFocus = false
  on(window, 'pointerdown', () => {
    tabFocus = false
  })
  on(window, 'keydown', (e) => {
    if (e.key === 'Tab') {
      tabFocus = true
      return
    }
    if (frozen || overview || e.metaKey || e.ctrlKey || e.altKey) return
    const key = e.key.toLowerCase()
    if (e.target?.matches?.('input,select,textarea')) return
    if (e.code === 'Space' || key === ' ') {
      if (!map || e.target.closest?.('#lab') || (e.target.matches?.('button') && tabFocus)) return
      e.preventDefault()
      if (!e.repeat) {
        if (pose.swim) traversalAction()
        else if (!ferry?.active) motor.jump(true)
      }
      refresh = true
      return
    }
    tabFocus = false
    if (key === 'f' && !e.repeat) callCat()
    else if (key === 'c' && !e.repeat) eyes()
    else if (key === 'v' && !e.repeat) top()
    else if (['=', '+', '-', '_', '0'].includes(key))
      adjust(key === '0' ? 0 : key === '-' || key === '_' ? 3 : -3)
    else if (key === 'e' && !e.repeat) {
      events.interact()
    } else keys.add(key)
  })
  on(window, 'keyup', (e) => {
    keys.delete(e.key.toLowerCase())
    if (e.code === 'Space' || e.key === ' ') pose.held = false
  })
  on(window, 'blur', () => {
    touches.clear()
    drag = pinch = null
    keys.clear()
    pose.held = false
    pose.buffer = pose.vx = pose.vz = 0
  })
  let refreshFind = true,
    refresh = true,
    renderedDay = -1
  let slowFrames = 0,
    highView = 0,
    quality = 1
  function resize() {
    refresh = true
    renderer.setPixelRatio(
      quality *
        Math.min(
          devicePixelRatio,
          software ? Math.min(0.9, Math.sqrt(620000 / (canvas.clientWidth * canvas.clientHeight))) : 1.75,
        ),
    )
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
    camera.aspect = canvas.clientWidth / canvas.clientHeight
    camera.updateProjectionMatrix()
  }
  on(window, 'resize', () => {
    resize()
    events.resize()
  })
  resize()
  let stamp = performance.now(),
    raf,
    shadowTime = -1
  const lastFocus = vec()
  function frame(now) {
    if (!running) return
    raf = requestAnimationFrame(frame)
    // Stop submitting unchanged frames behind dialogs. A CPU-rendered
    // overview only needs a new picture as the model advances.
    if (!refresh && (frozen || (software && overview && (renderedDay === game.viewDay || now - stamp < 900))))
      return
    const settled =
      rate === 0 &&
      !keys.size &&
      !ferry?.active &&
      !motor.active() &&
      (room || !fauna?.active()) &&
      !hero.path.length &&
      !companion &&
      !drag &&
      Math.abs(tilt - Number(overhead)) < 0.0005 &&
      Math.abs(range - (first ? 8 : room ? (room.range ?? 13.4) * roomZoom * (1 + tilt * 0.13) : zoom)) <
        0.004 &&
      Math.abs(yaw - spin) < 0.001 &&
      focus.distanceToSquared(lastFocus) < 0.00001
    if (!refresh && settled && advance === 0 && !room?.active() && !prop.active()) return
    const moved = refresh || !settled || advance > 0
    lastFocus.copy(focus)
    refresh = false
    renderedDay = game.viewDay
    const elapsedMs = now - stamp
    const dt = Math.min(0.2, Math.max(0.001, elapsedMs / 1000))
    if (rate !== 0 && !frozen && !overview && elapsedMs < 1500) {
      // Settle to the device instead of churning render targets.
      if (elapsedMs > 51) slowFrames++
      else slowFrames = Math.max(0, slowFrames - 2)
      if (slowFrames > 18 && quality > 0.69) {
        quality *= 0.82
        slowFrames = 0
        resize()
      }
    }
    stamp = now
    time += map ? (frozen ? 0 : dt * rate + advance) : dt
    let footsteps = false
    if (!frozen && !overview) {
      const dx =
        Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'))
      const dz = Number(keys.has('s') || keys.has('arrowdown')) - Number(keys.has('w') || keys.has('arrowup'))
      if (!room || first) spin += (Number(keys.has('q')) - Number(keys.has('r'))) * dt * 1.6
      const beforeMove = pos(),
        facing = hero.g.rotation.y,
        fast = keys.has('shift')
      const manual = dx || dz
      const angle = Math.atan2(dx, dz) + yaw
      let auto = null
      if (manual) {
        callback = null
        hero.path = []
        companion = null
      } else if (companion || hero.path.length) {
        if (companion) accompany(dt)
        else walk(hero, dt * (room ? (fast ? 6.55 : 5) : first ? (fast ? 7.9 : 4.9) : fast ? 10.5 : 8.6))
        auto = pos()
      }
      const result = ferry?.active
        ? ferry.advance(dt, pose)
        : motor.advance(
            dt,
            beforeMove,
            facing,
            manual ? Math.sin(angle) : 0,
            manual ? Math.cos(angle) : 0,
            fast,
            map?.walk,
            room,
            auto,
          )
      if (result.arrived) {
        relocate(result.p)
        events.travel('Back on the quay. Press E to ride back.')
      }
      hero.g.position.set(result.p[0], 0, result.p[1])
      hero.g.rotation.y = result.facing
      if (auto && first && result.moving && !drag && !keys.has('q') && !keys.has('r')) {
        const turn = result.facing + Math.PI - spin
        spin += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 6))
      }
      if (map && result.moving && !offStreet())
        brush(motor, local, beforeMove, result.p, result.facing, room, companion)
      footsteps = result.moving && pose.ground === pose.lift && !pose.swim
      const cat = room || offStreet() ? null : fauna?.life.follower
      const nearCat = cat && !result.moving && dist(cat.p, result.p) < 2
      const glance = nearCat ? Math.atan2(cat.p[0] - result.p[0], cat.p[1] - result.p[1]) - result.facing : 0
      pose.watch += (Number(!!nearCat && Math.cos(glance) > -0.5) - pose.watch) * (1 - Math.exp(-dt * 5))
      pose.look += (Math.sin(glance) * pose.watch - pose.look) * (1 - Math.exp(-dt * 8))
      hero.animate(
        pose.clock,
        dt,
        result.moving,
        game.fever > 0,
        room?.working() ? 2 : 0,
        pose.phase,
        game.night && !pose.swim && pose.rail < 0,
        pose.look,
        true,
        pose,
      )
      hero.g.position.y += pose.base + pose.lift
      const clearance = Math.max(0, pose.lift - pose.ground)
      hero.shade.visible = !pose.swim && pose.rail < 0 && !pose.fall
      if (pose.roof >= 0 && !east) {
        const lot = terrain.all[pose.roof]
        const r = terrain.surface(pos(), pose.roof, true)
        const slope = Math.abs(r?.v ?? 0) < 0.14 ? 0 : (Math.sign(r.v) * 0.451 * lot.stretch * 6.6) / lot.d
        hero.shade.rotation.set(-Math.PI / 2 + Math.atan(slope), lot.a - result.facing, 0, 'YXZ')
      } else hero.shade.rotation.set(-Math.PI / 2, 0, 0)
      hero.shade.position.y -= clearance / hero.g.scale.y
      hero.shade.material.opacity = 0.87 / (1 + clearance * 1.35)
      hero.shade.scale.set(1.26 + clearance * 0.28, 0.95 + clearance * 0.25, 1)
      if (room) game.urban.indoor.pos = result.p
      else if (!ferry?.active) game.pos = result.p
      if (map) {
        game.urban.wet = pose.wet
        if (!room && pose.rail < 0 && !pose.haul && !pose.fall) {
          if (pose.swim || pose.roof >= 0)
            game.urban.traversal = { p: result.p, roof: pose.roof, swim: !!pose.swim }
          else if (game.urban.traversal) delete game.urban.traversal
        }
        if (pose.splash) events.damage(soak(game))
      }
      if (callback && !hero.path.length && !offStreet() && pose.lift === pose.ground) {
        const f = callback
        callback = null
        f()
      }
    }
    if (day !== game.model.day || refreshFind || (room && find)) {
      day = game.model.day
      refreshFind = false
      find = overview || room || game.night ? null : findOfDay(game)
      if (find && map) find = { ...find, point: sites[map.clues[day][0]] }
      if (find && map && map.region(find.point) !== map.region(pos())) find = null
      if (find) {
        displayFind(find)
        token.position.set(find.point[0], height(find.point) + 0.043, find.point[1])
      }
    }
    token.visible = !!find && !room && dist(pos(), find.point) > 0.55
    glint.scale.setScalar(1.1 + 0.26 * Math.sin(time * 4))
    glint.material.opacity = 0.45 + 0.18 * Math.sin(time * 4)
    target.visible = !!hero.path.length && !overview
    hero.g.visible = ring.visible = !overview && !first
    ring.visible =
      hero.g.visible && !ferry?.active && pose.roof < 0 && !pose.swim && pose.rail < 0 && !pose.fall
    ring.position.set(pos()[0], pose.base + pose.ground + 0.058, pos()[1])
    ring.scale.setScalar(Math.max(1, range * 0.038) + Math.sin(time * 3) * 0.035 + 0.24 * pose.land)
    target.scale.setScalar(Math.max(1, range * 0.046))
    for (let [i, a] of actors.entries()) {
      const person = game.model.people[resident(i)]
      const state = overview ? game.model.history[game.viewDay].states[i] : person.state
      a.g.visible = state !== 4
      if (!a.g.visible || frozen) continue
      if (!a.path.length && (a.wait -= dt) < 0) {
        let visitSite =
          state === 2 || (phase === 2 && rand() < 0.71)
            ? person.home
            : rand() < 0.58
              ? person.work
              : Math.floor(rand() * 6)
        const p = sites[visitSite]
        a.path = route(npcPos(i), [p[0] + rand() * 4 - 2, p[1] + rand() * 4 - 1])
        a.wait = 3 + rand() * 8
      }
      const moving = walk(a, dt * a.speed)
      a.animate(time, dt, moving, state === 2)
      // Leave space around a speaker or someone standing at a stall.
      for (let j = -1; j < i; j++) {
        if ((j < 0 && overview) || (j >= 0 && !actors[j].g.visible)) continue
        const q = j < 0 ? pos() : npcPos(j),
          p = npcPos(i),
          d = dist(p, q)
        if (d > 0.68) continue
        const offset = (0.68 - d) * Math.min(dt * 6, 0.67)
        const v = constrain([
          p[0] + ((p[0] - q[0]) * offset) / (d || 1),
          p[1] + ((p[1] - q[1]) * offset) / (d || 1),
        ])
        a.g.position.x = v[0]
        a.g.position.z = v[1]
      }
    }
    const f = overview || (rate === 0 && software) ? 1 : 1 - Math.exp(-dt * 6.5),
      portrait = camera.aspect < 1
    const narrow = portrait && canvas.clientWidth <= 700
    const side = narrow ? 0 : clamp(canvas.clientWidth * 0.26, 335, 422) + 32
    const remaining = Math.max(300, canvas.clientWidth - side)
    const survey = Math.min(75, Math.max(32, (57 * canvas.clientHeight) / remaining))
    tilt = mix(tilt, overhead ? 1 : 0, f)
    range = first
      ? 8
      : mix(
          range,
          room
            ? (room.range ?? 13.4) * roomZoom * (1 + tilt * 0.13)
            : overview
              ? survey
              : ferry?.active
                ? Math.max(zoom, 9)
                : zoom,
          f,
        )
    yaw = mix(
      yaw,
      map
        ? spin
        : overview
          ? 0
          : clamp(spin, Math.max(-1.15, (-16 - pos()[0]) / range), Math.min(1.15, (16 - pos()[0]) / range)),
      f,
    )
    highView = mix(highView, pose.roof >= 0 || pose.fall ? 1 : 0, f)
    const pitch = map
      ? mix(room ? 0.78 : Math.min(1.15, 0.116 + range * 0.022 + highView * 0.35), Math.PI / 2 - 0.0001, tilt)
      : overview
        ? 1.067
        : 0.168 + range * 0.018
    const offset = overview ? (range * 0.355 * side) / canvas.clientHeight : 0
    const close = (1 - tilt) * clamp((5.6 - range) / 3.97, 0, 1)
    focus.lerp(
      room
        ? vec(
            pos()[0] *
              clamp(1.2 - range * (0.03 + 0.014 * tilt) * Math.min(1, camera.aspect * 0.98), 0.01, 1),
            0.93,
            pos()[1] * clamp(1.2 - range * (0.033 + 0.014 * tilt), 0.01, 1) - 1.29 * (1 - tilt),
          )
        : map
          ? vec(
              pos()[0] - 0.82 * (1 - tilt) * (1 - close) * Math.sin(yaw),
              1.23 +
                pose.base +
                close * 0.44 -
                pose.swim * 0.96 +
                pose.lift * (pose.fall ? 1 : 0.36 + 0.54 * close),
              pos()[1] - 0.82 * (1 - tilt) * (1 - close) * Math.cos(yaw),
            )
          : overview
            ? vec(offset, 0, narrow ? range * 0.18 : 0)
            : vec(pos()[0] * (portrait ? 0.98 : 0.92), 1.27, Math.min(5, pos()[1] * 0.88 - 1.215)),
      (range < 6 || pose.fall || pose.rail >= 0) && !room && map ? Math.max(f, 1 - Math.exp(-dt * 15)) : f,
    )
    camera.position
      .copy(focus)
      .add(
        vec(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(
          range,
        ),
      )
    // Pull the camera in before a foreground roof can block a close view.
    if (!map && !overview && camera.position.z > 19.1) {
      camera.position.z = 19.1
    }
    const field = first ? (portrait ? 83 : 69) : 42
    if (camera.fov !== field) {
      camera.fov = field
      camera.near = first ? 0.063 : 0.2
      camera.updateProjectionMatrix()
    }
    if (first) {
      camera.position.set(
        pos()[0],
        pose.base +
          1.635 -
          1.25 * pose.swim +
          0.039 * pose.swim * Math.sin(pose.stroke) +
          pose.lift -
          pose.land * 0.09 +
          (footsteps ? (0.014 + 0.013 * pose.run) * Math.cos(pose.phase * 2) : 0),
        pos()[1],
      )
      camera.rotation.set(-look, yaw, 0, 'YXZ')
    } else camera.lookAt(focus)
    camera.updateMatrixWorld()
    prop.update(first, frozen ? 0 : dt)
    if (map) crowd(time, dt)
    if (!room) {
      ferry?.idle(pos(), time)
    }
    room?.update(first, time, frozen ? 0 : dt)
    if (map && !room) {
      map.occupiedRoof = pose.rail >= 0 ? pose.rail : pose.roof
      guide.update(pos(), hero.path, time, range, offStreet())
    }
    if (map && !room)
      city.update(
        pos(),
        camera,
        time,
        Math.max(east ? 68 : 88, range * (0.78 + camera.aspect * 0.4) + 17),
        phase,
        first,
        pose.base + pose.lift,
      )
    if (map && !room) {
      gardens(pos(), pose.roof)
      cloths(time, pos())
      shutters.update()
    }
    const changeable = !overview && (day === 1 + (game.seed % 2) || day === 5)
    wet = mix(wet, !east && changeable ? 1 : 0, f * 0.18)
    haze = mix(haze, (east && changeable) || (!east && !overview && day === 0 && phase >= 2) ? 1 : 0, f * 0.2)
    if (rain) rain(time, wet, pos())
    streetSound(
      time,
      frozen || overview ? null : pose,
      map
        ? east
          ? Math.min(dist(pos(), [0, -58]), dist(pos(), map.fields.mill))
          : Math.min(dist(pos(), [0, 0]), dist(pos(), sites[5])) * 0.45
        : dist(pos(), [0, -0.842]),
      wet,
      frozen || overview || !!room,
      phase >= 2,
      phase === 3,
    )
    mats.paving.roughness = 0.92 - 0.615 * wet
    mats.paving.color.setScalar(1 - 0.31 * wet)
    scene.fog.near = range + (map ? Math.max(4.2, range * 0.26) : 3.5) - haze * 4.3 - wet * 2.7
    scene.fog.far = range + (map ? Math.max(east ? 48 : 65, range * 0.76) : 20) - haze * 8 - wet * 7
    phaseNow = mix(phaseNow, overview ? 0.42 : phase, rate === 0 ? 1 : f * 0.46)
    const night = clamp(phaseNow - 2, 0, 1)
    const dusk = clamp(phaseNow - 1, 0, 1),
      noon = Math.sin((Math.min(2, phaseNow) * Math.PI) / 2)
    hemi.color.set(east ? 0xdedaff : 0xb5daff).lerp(new T.Color(0x91aaf2), dusk)
    hemi.intensity = 1.68 - 0.53 * dusk
    sun.color
      .set(east ? 0xffd398 : 0xffdfad)
      .lerp(new T.Color(0xfff8e1), noon)
      .lerp(new T.Color(0xff9047), dusk)
    sun.intensity = 3.34 + 0.12 * noon - 2.42 * dusk
    if (map) {
      // Cool skylight against warm plaster keeps shaded lanes readable.
      hemi.color.lerp(new T.Color(0x7399f5), night)
      hemi.groundColor.set(east ? 0xbf8b69 : 0xb1907b).lerp(new T.Color(0x445792), night)
      hemi.intensity = 1.87 - 0.61 * dusk + 0.06 * night
      rim.color.set(east ? 0xfff4db : 0xbce7ff).lerp(new T.Color(0x8fb8ff), night)
      rim.intensity = 1.035 - 0.48 * dusk + 0.23 * night
      sun.color.lerp(new T.Color(0x83b3ff), night)
      sun.intensity = 3.51 + 0.16 * noon - 2.45 * dusk + 0.37 * night
      candle.value = 0.33 * dusk + 0.43 * night
    }
    const extent = map ? Math.max(23, Math.min(104, range * 0.86)) : 24
    if (Math.abs(sun.shadow.camera.right - extent) > 0.5) {
      Object.assign(sun.shadow.camera, {
        left: -extent,
        right: extent,
        top: extent,
        bottom: -extent,
        far: 3.8 * extent + 70,
      })
      sun.shadow.camera.updateProjectionMatrix()
      sun.shadow.normalBias = 0.013 + extent * 0.00027
    }
    const horizontal = map ? pos() : [0, 0]
    sun.target.position.set(horizontal[0], 0, horizontal[1])
    sun.position.set(
      horizontal[0] - 29 + Math.min(2, phaseNow) * 28 - 49 * night,
      20 + 17 * noon - 8 * dusk + 10 * night,
      horizontal[1] + 22 - phaseNow * 7 - 30 * night,
    )
    if (map && extent > 26)
      sun.position
        .sub(sun.target.position)
        .multiplyScalar(extent / 24)
        .add(sun.target.position)
    if (map) {
      const glow = room ? [] : streetGlow(pos(), camera, time, candle.value)
      const lamp = held(game.night && !pose.swim && pose.rail < 0, time, footsteps, first)
      const nearby = room
        ? [
            [room.axis + room.lane - 0.74, 2.62, -room.h + 1.04],
            [room.axis - room.lane + 0.74, 2.62, -room.h + 1.04],
            [room.axis + room.lane - 0.74, 2.62, room.h - 1.07],
            [room.axis - room.lane + 0.74, 2.62, room.h - 1.07],
          ]
        : [...lights, ...glow].filter(
            (p) =>
              (!p.source || p.source.visible) && Math.hypot(p[0] - horizontal[0], p[2] - horizontal[1]) < 14,
          )
      const d2 = (p) => (p[0] - horizontal[0]) ** 2 + (p[2] - horizontal[1]) ** 2
      nearby.sort((a, b) => d2(a) - d2(b))
      if (lamp) nearby.unshift(lamp.toArray())
      fires.forEach((l, i) => l.position.set(...(nearby[i] ?? [0, -30, 0])))
      if (room) {
        hemi.intensity += 0.52
        sun.intensity *= 0.74
      }
    }
    sky.set(east ? 0xffdfae : 0xfbe2cb).lerp(new T.Color(0x976268), dusk)
    sky.lerp(new T.Color(0xafc6d6), wet * 0.91).lerp(new T.Color(east ? 0xffcb8a : 0xcac3c4), haze * 0.74)
    sky.lerp(new T.Color(east ? 0x354770 : 0x304b69), night)
    sun.intensity *= 1 - wet * 0.66 - haze * 0.23
    hemi.intensity += wet * 0.28
    dust.visible = wet < 0.25 && !room && range < 36
    dust.material.size = (first ? 0.042 : 0.081) + 0.05 * haze
    scene.fog.color.copy(sky)
    if (!east && map) scene.fog.color.lerp(new T.Color(0xadd0d7), 0.52 * (1 - dusk))
    if (room && !first) sky.set(0x28202a)
    else if (room && first) sky.set(0x9dcde0).lerp(new T.Color(0x25223e), dusk)
    backdrop?.update(camera, dusk, wet, night)
    mats.window.emissiveIntensity = 0.014 + 1.03 * dusk * dusk
    mats.light0.emissiveIntensity = 0.031 + 0.15 * dusk
    mats.light1.emissiveIntensity = 0.069 + 1.62 * dusk
    halo.opacity = 0.275 + dusk * 0.51 + Math.sin(time * 6) * 0.05
    fires.forEach(
      (l, i) => (l.intensity = (room ? 8 + 11 * dusk : 2 + dusk * 32) * (1 + 0.05 * Math.sin(time * 6 + i))),
    )
    if (map) {
      mats.window.emissiveIntensity = 0.025 + 1.19 * dusk * dusk + 0.33 * night
      mats.light0.emissiveIntensity = 0.02 + 1.5 * dusk * dusk + 0.33 * night
      mats.light1.emissiveIntensity = 0.047 + 1.68 * dusk * dusk + 0.43 * night
      dust.material.opacity = 0.56 - 0.22 * night
      if (game.night) {
        fires[0].intensity = (first ? 2.1 : 3.36) + 0.21 * Math.sin(time * 5.47) + 0.12 * Math.sin(time * 13)
        fires[0].distance = 5.8
        for (let i = 1; i < fires.length; i++) fires[i].intensity *= 0.57
      }
    }
    dust.position.set(Math.sin(time * 0.21), Math.sin(time * 0.54) * 0.462, Math.cos(time * 0.43))
    if (map) {
      dust.position.x += pos()[0]
      dust.position.z += pos()[1]
    }
    if (water) water.value = time
    if (spray && (!map || dist(pos(), [0, -57]) < 35)) spray(time)
    sprayFX?.update(pose, pos(), first)
    if (grit && !room)
      grit(
        pose,
        pos(),
        height(pos()),
        hero.g.rotation.y,
        !frozen && !first && range < 26 && !pose.ground && !height(pos()) && !offStreet() && !pose.wet,
        wet,
      )
    if (fauna && !room) {
      const was = fauna.life.follower
      fauna.update(frozen ? 0 : dt, pos(), pose.speed, local, camera, height)
      const cat = fauna.life.follower
      if (cat && cat !== was) {
        chirrup()
        if (!events.report && !game.night)
          events.travel(cat.name + ' is following you. Press F or tap the cat to send it home.')
      }
    }
    flock(time, dt, overview || room ? null : [pos()[0] - square[0], pos()[1] - square[1]])
    boats.forEach((b, i) => {
      b.rotation.z = Math.sin(time * 1.7 + i) * 0.025
      b.position.y = -0.539 + Math.sin(time * 2 + i) * 0.038
    })
    if (map) {
      const p = pos()
      const h = map.nearHouse(p)
      events.frame(p, yaw, room, h, nearest(), project, hero.path)
    }
    events.labels(
      sites
        .slice(0, 6)
        .map(([x, z]) =>
          room || offStreet() || (map && (range > 48 || dist([x, z], pos()) > 20))
            ? [0, 0, 2]
            : project(x, overview ? 1 : 2.66, z),
        ),
      project(pos()[0], pose.base + 2.355 + pose.lift - pose.swim * 1.17, pos()[1]),
      nearest(),
      !offStreet() && find && dist(pos(), find.point) > 1.5 && range < 57
        ? project(find.point[0], 0.71, find.point[1])
        : null,
    )
    if (time - shadowTime > (software ? 0.32 : 0.035) || (rate === 0 && moved) || shadowTime < 0) {
      renderer.shadowMap.needsUpdate = true
      shadowTime = time
    }
    renderer.shadowMap.autoUpdate = false
    section?.update(
      camera,
      pos(),
      pose.base + pose.lift - pose.swim * 0.81,
      range,
      first,
      !!room,
      tilt,
      pose.swim || pose.haul || (!east && pose.vy && map?.walk.openWater(pos())) ? -1 : offStreet() ? 1 : 0,
    )
    if (reflection && !room)
      reflection.update(renderer, camera, time, wet, dusk, sun, pos(), moved && rate === 0, night)
    renderer.render(scene, camera)
    events.report?.(diagnostics())
  }
  if (map && game.urban.inside !== null) {
    const id = game.urban.inside
    enter(id, { ...game.urban.indoor, restore: true })
  }
  function diagnostics() {
    return {
      pos: pos(),
      zoom: room ? roomZoom : zoom,
      range,
      yaw,
      overhead,
      first,
      look,
      tilt,
      rate,
      pulse: game.urban?.pulse,
      facing: hero.g.rotation.y,
      motion: { ...pose },
      cat: fauna?.life.follower?.name ?? null,
      animals: fauna?.life.animals
        .filter((a) => dist(a.p, pos()) < 14)
        .map(({ name, kind, p, mode, sitting, speed }) => ({ name, kind, p, mode, sitting, speed })),
      inside: game.urban?.inside,
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      software,
      ...street?.stats,
    }
  }
  raf = requestAnimationFrame(frame)
  return {
    map,
    clock,
    enter,
    examine,
    inspect(k, o) {
      prop.start(k, room?.model(o))
    },
    floor(level) {
      if (room && level >= 0 && level < room.count)
        enter(game.urban.inside, { level, kind: room.kind, site: room.site, stairs: true })
    },
    leave,
    travel,
    sail(i) {
      if (room || offStreet() || game.night || !ferry?.start(pos(), i)) return
      motor.reset()
      if (!first && !overhead) spin += Math.atan2(Math.sin(0.36 - spin), Math.cos(0.36 - spin))
      pose.wet = game.urban.wet ?? 0
      companion = null
      callback = null
      hero.path = []
      refresh = true
      events.travel('Press E to look under the seat.')
    },
    join,
    guide(house) {
      guide?.guide(house)
      refresh = true
    },
    get cat() {
      return fauna?.life.follower
    },
    get guidance() {
      return guide.path
    },
    stopWalk() {
      callback = null
      hero.path = []
      companion = null
    },
    get companion() {
      return companion
    },
    doorstep(id) {
      const p = map.lots[id]
      travel(p.door, () => enter(id))
    },
    visit,
    search,
    talk,
    nearest,
    traversalAction,
    get offStreet() {
      return offStreet()
    },
    get location() {
      if (ferry?.active) return 'Grand Canal · Aboard'
      if (pose.swim) return east ? 'Barada River' : 'In the canal'
      if (pose.rail >= 0) return 'On the ladder'
      if (pose.roof >= 0) return east ? 'Roof terrace' : 'Tiled roof'
    },
    update(isOverview, lock, hour) {
      refreshFind = true
      refresh = true
      overview = isOverview
      frozen = lock
      if (map && (phase !== hour || game.urban.shift !== game.model.day + '-' + game.hour)) {
        const dawn = game.urban.shift?.split('-')[0] !== String(game.model.day)
        clock.sample(0)
        map.walk.setHour(hour, dawn)
        if (room && dawn) enter(game.urban.inside, { ...game.urban.indoor, restore: true })
        if (!room && !offStreet() && !pose.vy && !map.walk.free(pos())) relocate(constrain(pos()))
        else if (!room && hero.path.length) hero.path = route(pos(), hero.path.at(-1))
      }
      if (phase !== hour && (hour === 3 || phase === 3)) phaseNow = hour
      phase = hour
      if (lock || overview) {
        companion = null
        keys.clear()
        pose.held = false
        pose.vx = pose.vz = pose.buffer = 0
        drag = null
        callback = null
        hero.path = []
      }
    },
    adjust,
    top,
    diagnostics,
    eyes,
    get first() {
      return first
    },
    get overhead() {
      return overhead
    },
    get room() {
      return room
    },
    playtest(opts) {
      if (opts.rate != null) rate = clamp(opts.rate, 0, 8)
      if (opts.step != null) advance += opts.step
      if (opts.zoom != null) magnify(opts.zoom)
      if (opts.top != null) top(opts.top)
      if (opts.first != null) eyes(opts.first)
      if (opts.look != null) look = clamp(opts.look, -1.03, 1.22)
      if (opts.yaw != null && (!room || first)) spin = opts.yaw
      if (opts.snap) {
        range = room ? (room.range ?? 13.4) * roomZoom * (overhead ? 1.13 : 1) : zoom
        yaw = spin
        tilt = +overhead
        phaseNow = game.hour
      }
      refresh = true
    },
    destroy() {
      room?.dispose()
      hush()
      reflection?.dispose()
      backdrop?.dispose()
      section?.dispose()
      running = false
      cancelAnimationFrame(raf)
      controls.abort()
      const resources = new Set(Object.values(mats))
      scene.traverse((o) => {
        if (o.isInstancedMesh) o.dispose()
        if (o.geometry) resources.add(o.geometry)
        if (o.material) resources.add(o.material)
      })
      for (const r of resources) {
        r.map?.dispose()
        r.dispose()
      }
      sun.shadow.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
