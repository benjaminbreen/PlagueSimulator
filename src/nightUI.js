import { distance } from './atlas.js'
import { miniMap } from './cartography.js'
import { offers, callAtDoor, helpAtDoor, served } from './rounds.js'

export function nightUI(g, world, ui) {
  const { button, show, close, notify, save, hud, icon, portrait, stats, caption, change, evening, cue } = ui
  const { clock, map } = world,
    u = g.urban
  let chart, target
  const active = () => g.night && u.outAtNight
  const near = () => target && !world.room && !world.offStreet && distance(g.pos, target.home) <= 2.35
  const lantern = icon('lantern', 22)
  function controls() {
    const ids = offers(g, map, clock)
    target = callAtDoor(g, clock)?.a
    world.guide(target?.house)
    const withName = target && clock.names.get(target.index)
    const message = served(g)
      ? 'You kept watch with ' + u.rounds.at(-1).name + '.'
      : 'No one has called for help tonight.'
    return `<section class="watchBar">
    <div class="watchName">${lantern}<div>${caption('Night ' + (g.model.day + 1) + ' · Lantern rounds')}<strong>${withName ? target.name + ' · ' + target.job : 'A quiet walk'}</strong><small id="nightStreet">${target ? target.house.title : message}</small></div></div>
    ${
      target
        ? `<div class="watchOptions">
    ${button('guide', 'Walk with lantern', 'primary')}
    ${button('shortcut', 'Travel now')}
    ${ids.length > 1 ? button('switchDoor', icon('again', 16) + ' Other door') : ''}</div>`
        : ''
    }
    ${button('endRounds', icon('home', 16) + ' Return for supper', 'retire')}
    </section>
    <div class="nightCompass"><canvas id="nightMap" width="200" height="200"></canvas></div>
    ${button('guide', lantern, 'nightPin')}`
  }
  function frame(p, yaw, room, house, nearest, project, path) {
    if (!active()) return
    const node = document.getElementById('nightMap')
    if (!node) return
    chart ??= miniMap(world)
    const way = target && !room ? (path.length ? path : world.guidance) : []
    chart(node, g.pos, yaw, way, target?.home)
    const pin = document.querySelector('.nightPin')
    pin.hidden = true
    if (!target) return
    const label = document.getElementById('nightStreet')
    const length = way.reduce((s, v, i) => s + distance(way[i - 1] || p, v), 0)
    const across = map.region(target.home) !== map.region(g.pos)
    const line =
      target.house.title +
      ' · ' +
      (near() ? 'At the door' : across ? 'By ferry' : room ? 'Outside' : Math.ceil(length) + ' m')
    if (label.textContent !== line) label.textContent = line
    const go = document.querySelector('.watchOptions .primary')
    const text = near() ? 'Knock · E' : path.length ? 'Walking…' : across ? 'Take ferry' : 'Walk with lantern'
    if (go.textContent !== text) go.textContent = text
    if (!room) {
      const [x, y, z] = project(target.home[0], 2.96, target.home[1])
      pin.hidden = z > 1 || x < 30 || x > innerWidth - 30 || y < 55 || y > innerHeight - 110
      pin.style.left = Math.round(x) + 'px'
      pin.style.top = Math.round(y) + 'px'
    }
  }
  function knock() {
    if (!active() || !near()) return
    const { a, neighbor, story, choices, support } = callAtDoor(g, clock)
    show(
      `${caption(a.house.title + ' · ' + a.house.district)}<h2>At ${a.name}’s door</h2>
    <div class="watchEntry">${portrait(neighbor.face)}<span>${neighbor.name} · ${neighbor.job}<small>${neighbor === a ? 'Ill at home' : 'Caring for ' + a.name}</small></span></div>
    <p class="ital">“${support ? 'You came back. I left the latch up for you.' : story}”</p>${stats()}
    <p class="fine">${a.name} has ${support} of 2 care. One point improves the chance of recovery. Two guarantee it. Keep a loaf for supper.</p>
    ${choices.map(({ label, cost, support, risk, available }, i) => `<button class="choice" data-action="giveAid" data-index="${i}" ${available ? '' : 'disabled'}><span>${label}<small>${change(cost) || (risk ? '<span class="cost">+' + risk + '% risk</span>' : 'No added risk')} · ${support} of 2 care</small></span>${icon('arrow', 17)}</button>`).join('')}`,
      'knock',
    )
  }
  function headOut() {
    if (!g.night || g.over || g.story.orders) return
    u.outAtNight = true
    close()
    world.leave()
    hud()
    save()
    cue('lantern')
  }
  function action(key, i) {
    if (!g.night) return false
    if (key === 'rounds') {
      headOut()
      return true
    }
    if (!active()) return false
    switch (key) {
      case 'switchDoor':
        u.watch.index = 1 - u.watch.index
        world.stopWalk()
        hud()
        save()
        break
      case 'shortcut':
      case 'guide':
        if (!target) break
        if (near()) knock()
        else world.travel(target.home, knock, key === 'shortcut' ? 'jump' : 'walk')
        break
      case 'giveAid': {
        const pick = helpAtDoor(g, clock, i)
        if (!pick) break
        close()
        hud()
        save()
        cue('act')
        notify(pick.result, true)
        break
      }
      case 'endRounds':
        u.outAtNight = false
        world.guide(null)
        save()
        evening()
        break
      default:
        return false
    }
    return true
  }
  return { controls, frame, action, active }
}
