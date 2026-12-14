import { trailUI } from './trails.js'
import { neighbors } from './neighbors.js'
import { remember, news, sign } from './quarter.js'
import { roomUI } from './roomUI.js'
import { buildingType, buildings, furnishings } from './buildings.js'
import { rememberDoor, householdNews, eligible } from './rounds.js'
import { point, distance } from './atlas.js'
import { statusLine } from './routines.js'
import { overview, miniMap } from './cartography.js'
import { nextTasks } from './lives.js'

const $ = (s) => document.querySelector(s)
const label = (s) => '<span class="eyebrow">' + s + '</span>'
const goods = {
  damascus: ['a sack of flour', 'a basket of cucumbers', 'a crate of apricots', 'a tray of eggs'],
  venice: ['a flask of wine', 'a bundle of greens', 'a coil of willow', 'a basket of eels'],
}
export function shipment(g, m) {
  const n = (g.seed + g.model.day) % 4
  return { item: goods[g.city][n], from: m.ruralStart + 2 + n, to: [3, 2, 1, 5][n], day: g.model.day }
}
export function reward(g, delta, name) {
  for (const [k, v] of Object.entries(delta)) g[k] += v
  g.log.push([g.model.day, name, delta])
}
export function delivery(g, m, kind) {
  const u = g.urban,
    offer = shipment(g, m)
  if (g.over || g.night || u.orders.includes(g.model.day)) return
  if (kind === 'pick' && !u.accepted && distance(g.pos, point(m.stops[offer.from])) < 2) {
    u.accepted = offer
    return 'Carrying ' + offer.item
  }
  if (kind === 'drop' && u.accepted && distance(g.pos, point(m.stops[u.accepted.to])) < 2) {
    const line = 'Delivered ' + u.accepted.item
    u.orders.push(g.model.day)
    u.accepted = false
    reward(g, { coin: 4, favor: 1 }, line)
    return line + ' · +4 coin · +1 favor'
  }
}
export function exploration(g, w, ui) {
  const { button, show, close, notify, save, hud, icon, portrait, stats, actAt } = ui
  const m = w.map,
    u = g.urban,
    clock = w.clock,
    mini = miniMap(w)
  const social = neighbors(g, w, ui)
  const trail = trailUI(g, w, ui)
  const indoor = roomUI(g, w, { ...ui, social, trail })
  const offer = () => u.accepted || shipment(g, m)
  const routeTo = () => (u.accepted ? u.accepted.to : offer().from)
  const done = () => u.orders.includes(g.model.day)
  const invite = () =>
    done()
      ? '<small>Today’s basket delivered</small>'
      : button(
          'chart',
          '<b>' +
            (u.accepted ? 'Deliver ' : 'Collect ') +
            offer().item +
            '</b><small>' +
            m.stops[routeTo()][0] +
            ' · 4 coin and 1 favor</small>',
          'courier',
          routeTo(),
        )
  let selected, zone
  function update() {
    save()
    hud()
  }
  function panel(index) {
    selected = index
    zone = index >= m.ruralStart
    const s = m.stops[index]
    const across = m.region(g.pos) !== m.region(point(s))
    const choices = m.stops
      .map(([name], i) =>
        i >= m.ruralStart !== zone
          ? ''
          : button(
              'chart',
              '<i>' + (i + 1) + '</i>' + name + (u.seen.includes(i) ? ' ✓' : ''),
              i === index ? 'selected' : '',
              i,
            ),
      )
      .join('')
    const dest = point(s)
    const length = w.map.walk
      .route(g.pos, dest)
      .reduce((r, p, j, list) => r + distance(j ? list[j - 1] : g.pos, p), 0)
    const note = zone
      ? 'Invented settlements based on local farming and waterways.'
      : 'Documented routes and landmarks, compressed for play. Individual houses and side lanes are imagined.'
    const body =
      label('Year 1348 · ' + u.seen.length + ' of ' + m.stops.length + ' places visited') +
      '<div class="maphead"><h2>' +
      (m.east ? 'Damascus' : 'Venice') +
      '</h2><div>' +
      button('chart', 'City', zone ? '' : 'selected', 2) +
      button('chart', m.district, zone ? 'selected' : '', m.ruralStart + 1) +
      '</div></div>' +
      '<div class="mapbody"><div class="mapleft"><div class="mapink"><canvas id="surveyMap" aria-label="Street map. Choose a numbered stop on the map or by name."></canvas></div>' +
      '<div class="maplegend">● You &nbsp; · &nbsp; Dark dots are residents &nbsp; · &nbsp; Red line shows the walk</div>' +
      '<div class="mapdetail">' +
      label(s[3]) +
      '<h3>' +
      (index + 1) +
      '  ·  ' +
      s[0] +
      '</h3><p>' +
      s[4] +
      '</p></div>' +
      '<div class="actions">' +
      (across || w.offStreet
        ? ''
        : button('walk', 'Walk there · ' + Math.max(1, Math.ceil(length / 8.6)) + 's', '', index)) +
      button('jump', across ? 'Take the ferry' : index < 6 ? 'Visit now' : 'Travel now', 'primary', index) +
      '</div></div>' +
      '<div class="mapaside"><div class="maplist">' +
      choices +
      '</div>' +
      invite() +
      '</div></div>' +
      '<div class="maplegend evidence">' +
      note +
      ' ' +
      button('directory', 'Open doors', 'bare mini') +
      ' · ' +
      button('sources', 'History & sources', 'bare mini') +
      '</div>'
    show(body, 'atlas')
    const menu = $('.maplist')
    const row = menu.querySelector('.selected')
    if (row) menu.scrollTop = row.offsetTop - menu.clientHeight / 2
    redraw()
  }
  function redraw() {
    const canvas = $('#surveyMap')
    if (canvas) overview(canvas, w, g, zone, selected, panel)
  }
  function local(id) {
    const a = clock.names.get(id)
    const other = clock.names.get(a.partner)
    const rumor = a.lodging
      ? '“It’s strange waking up in someone else’s house.”'
      : a.indoors
        ? '“Come in. Mind the step by the table.”'
        : other
          ? '“Have you met ' + other.name + '? We meet here whenever the day allows.”'
          : a.outside && !done() && !u.accepted
            ? '“The next basket for town is waiting at ' +
              m.stops[offer().from][0] +
              '. They pay when you bring it in.”'
            : a.mood === 'feeding the birds'
              ? '“Come back after the porters go home. You can hear every wing.”'
              : a.walking
                ? '“I’m going to ' + a.place + '. You can walk with me.”'
                : '“I have a little time. I promised to ' + a.errand + ' before going home.”'
    show(
      '<div class="identity">' +
        portrait(a.face) +
        '<div>' +
        label(a.job) +
        '<h2>' +
        a.name +
        '</h2></div></div><p>' +
        (householdNews(g, a) || rumor) +
        '</p>' +
        routine(id) +
        button('doorstep', 'Visit the household', 'wide', (a.lodging || a.house).id) +
        button('chart', 'Open map', 'wide', a.outside ? m.ruralStart + 1 : a.shift),
      'resident',
    )
  }
  function routine(id) {
    const a = clock.names.get(id)
    if (!a) return ''
    const names = a.stops
      .map((s) => (s.house ? a.lodging?.title || 'Home' : (s.label ?? m.stops[s.id][0])))
      .filter((n, i, list) => list.indexOf(n) === i)
    return (
      '<div class="routecard"><b>' +
      statusLine(a) +
      '</b><small>' +
      names.join(' → ') +
      '</small></div>' +
      social.meet(a) +
      (a.indoors ? '' : button('company', icon('group') + ' Walk with ' + a.name, 'wide', id)) +
      (a.partner == null ? '' : button('talk', 'Meet ' + clock.names.get(a.partner).name, 'wide', a.partner))
    )
  }
  function desk() {
    if (u.inside == null || w.room?.kind === 'garden') return
    const lot = m.lots[u.inside]
    const home = lot === m.homes[0]
    const [title, text] =
      home && g.job === 5
        ? [
            'Glass samples',
            'The little flasks are wrapped in straw. One has a bright thread of cobalt running through the rim.',
          ]
        : furnishings[lot.kit]
    const who = clock.residents.filter((p) => (p.lodging || p.house) === lot && p.alive)
    const needs = who.find((a) => eligible(g, a.index))
    const lives = who
      .map((p) =>
        button(
          'talk',
          portrait(p.face) +
            '<span>' +
            p.name +
            '<small>' +
            (g.model.people[p.index].state === 2
              ? 'Ill · ' + (g.model.people[p.index].support || 0) + ' of 2 care'
              : statusLine(p)) +
            '</small></span>',
          'occupant',
          p.index,
        ),
      )
      .join('')
    const offer = u.visits.some((v) => v.day === g.model.day)
    show(
      label((home ? 'Your home' : lot.title) + ' · ' + (w.room?.layout ?? lot.district)) +
        '<h2>' +
        title +
        '</h2><p>' +
        text +
        '</p>' +
        stats() +
        (lot.status && news(lot.status) ? '<p>' + news(lot.status) + '</p>' : '') +
        social.house(lot) +
        (lot.status?.empty
          ? button('quarter', 'Where did they go?', 'wide')
          : offer
            ? '<p class="fine">You have already helped a household today.</p>'
            : button(
                'errand',
                lot.kit % 2 ? 'Fold the linen · +1 favor' : 'Set out the dishes · +1 bread',
                'wide primary',
              )) +
        (needs
          ? u.request === needs.index
            ? '<p class="fine">First stop on tonight’s rounds.</p>'
            : button(
                'rememberDoor',
                icon('lantern') + 'Visit ' + needs.name + ' on tonight’s rounds',
                'wide',
                needs.index,
              )
          : '') +
        (home
          ? button('visit', 'Rest or work at home', 'wide', 0)
          : lives
            ? '<div class="rule"></div>' + label('The household') + lives
            : '<p class="fine">No one has left their name at this address.</p>') +
        button('outside', 'Return to the street', 'wide'),
      'hearth',
    )
  }
  const chores = m.east
    ? ['', 'Carry the dough', 'Weigh the flour', 'Tend the beds', 'Turn the drying apricots', 'Pack the eggs']
    : ['', 'Draw water', 'Check the casks', 'Tend the beds', 'Tie the vines', 'Mend the nets']
  const arrival = (i) => {
    const s = m.stops[i],
      area = i >= m.ruralStart,
      lot = m.homes[i]
    const extra = area && (s[5] === 'farm' || s[5] === 'grove' || s[5] === 'mill' || s[5] === 'village')
    const task = extra
      ? button(
          'harvest',
          chores[i - m.ruralStart] + (s[5] === 'farm' ? ' · +3 bread' : ' · +3 coin'),
          'wide',
          i,
        )
      : ''
    const route = m.east ? 'Walk to the Ghouta' : 'Take the ferry to the island'
    show(
      label(s[3] + ' · ' + (area ? 'Imagined countryside' : 'City walk')) +
        '<h2>' +
        s[0] +
        '</h2><p>' +
        s[4] +
        '</p>' +
        ui.findControls(i) +
        (task ? '<p class="fine">Farm work costs one of today’s three actions.</p>' : '') +
        task +
        (i === offer().from && !u.accepted && !done()
          ? button('pickup', 'Take ' + offer().item + ' for ' + m.stops[offer().to][0], 'wide primary')
          : area
            ? invite()
            : '') +
        (i === m.ruralStart
          ? button('jump', 'Return to town', 'wide', m.east ? 10 : 5)
          : i === 10 && m.east
            ? button('walk', route, 'wide', m.ruralStart)
            : '') +
        indoor.location(i) +
        button('doorstep', 'Step inside a nearby house', 'wide', lot.id) +
        button('chart', icon('compass') + ' See on map', 'wide', i),
      'site',
    )
  }
  function placeControls(i) {
    return (
      (u.accepted && u.accepted.to === i
        ? button('drop', 'Deliver ' + u.accepted.item + ' · +4 coin · +1 favor', 'wide primary')
        : '') +
      (i === 5 && !m.east
        ? button('goQuay', 'Ride the canal boat', 'wide') +
          button('jump', 'Take the ferry to the gardens', 'wide', m.ruralStart)
        : '') +
      indoor.location(i) +
      button('doorstep', i === 0 ? 'Enter your home' : 'Enter a nearby house', 'wide', m.homes[i].id)
    )
  }
  function nearText(id) {
    if (w.room) {
      if (id <= -10) return w.room.targets()[-id - 10]?.label || 'Explore'
      if (id === -5) return 'Explore this floor'
      if (id >= 6)
        return 'Talk to ' + (w.room.society.present.find((a) => a.index === id - 6)?.name || 'resident')
    }
    if (id === 5002) return 'Look under the seat'
    if (id >= 5000) return 'Board canal boat'
    if (id >= 4000) return 'Search the roof garden'
    if (id >= 2000) return 'Enter ' + m.lots[id - 2000].title
    if (id >= 1000) return m.stops[id - 1000][0]
    if (id === -6) return 'Climb ladder'
    if (id === -7) return 'Climb down'
    if (id === -8) return 'Reverse climb'
    if (id === -9) return 'Climb out'
    if (id === -3) return 'Step outside'
    if (id === -4) return 'Look around'
    return ''
  }
  function interact(i) {
    if (i === 5002) trail.open(trail.boats)
    else if (i >= 5000) trail.board(i - 5000)
    else if (i >= 4000) trail.open(m.trails[i - 4000])
    else if (w.room && i <= -10) w.examine(w.room.targets()[-i - 10])
    else if (w.room && i === -5) indoor.guide()
    else if (i >= 2000) w.enter(i - 2000)
    else if (i >= 1000) w.visit(i - 1000)
    else if (i === -3) w.leave()
    else if (i === -4) desk()
    else return false
    return true
  }
  function frame(p, yaw, room, h, near, project, path) {
    if (!$('#compass')) return
    const inside = u.inside != null
    const mapButton = $('#compass').parentElement
    if (room && mapButton.dataset.action !== 'floorGuide') {
      mapButton.dataset.action = 'floorGuide'
      mapButton.querySelector('span').textContent = 'Floor · B'
    }
    const party = $('#company'),
      fellow = w.companion
    party.hidden = !fellow
    if (fellow) {
      const text = fellow.name + ' · ' + statusLine(fellow) + '  ×'
      if (party.textContent !== text) party.textContent = text
    }
    const aim = room ? null : u.accepted ? routeTo() : nextTasks(g)[0]?.[0]
    if (!room) mini($('#compass'), p, yaw, path, aim)
    else {
      const ctx = $('#compass').getContext('2d')
      ctx.save()
      ctx.clearRect(0, 0, 200, 200)
      ctx.translate(100, 100)
      const f = 94 / Math.hypot(room.w, room.h)
      ctx.scale(f, f)
      ctx.fillStyle = '#f1d8ab'
      ctx.fillRect(-room.w, -room.h, room.w * 2, room.h * 2)
      for (const b of room.boxes) {
        ctx.fillStyle = b.wall ? '#55352b' : b.type === 'stairs' ? '#1a7974' : '#ad7244'
        ctx.fillRect(b.x - b.u / 2, b.z - b.d / 2, b.u, b.d)
      }
      for (const a of room.society.present)
        if (a.draw) {
          ctx.fillStyle = '#60422e'
          ctx.beginPath()
          ctx.arc(...a.draw, 0.36, 0, Math.PI * 2)
          ctx.fill()
        }
      ctx.strokeStyle = '#905628'
      ctx.lineWidth = 0.22
      ctx.beginPath()
      ctx.moveTo(...p)
      for (const q of path) ctx.lineTo(...q)
      ctx.stroke()
      ctx.fillStyle = '#167678'
      ctx.strokeStyle = '#fff8c2'
      ctx.lineWidth = 0.22
      ctx.beginPath()
      ctx.arc(...p, 0.56, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.restore()
    }
    const name = inside ? room.title(p) : (w.location ?? m.locate(p).edge.name)
    if ($('#streetname').textContent !== name) $('#streetname').textContent = name
    const area = $('#local')
    if (inside) {
      const state =
        room.layout + room.level + u.bag.length + '-' + g.model.day + '-' + u.supper?.day + '-' + u.inside
      if (area.dataset.key !== state) {
        area.dataset.key = state
        area.innerHTML =
          (room.site == null && room.kind !== 'garden' ? social.house(m.lots[u.inside], true) : '') +
          button('floorGuide', 'Explore · ' + (room.level + 1) + '/' + room.count, 'primary') +
          button('pack', 'Satchel · ' + u.bag.length) +
          (room.site == null && room.kind !== 'garden' && !g.night ? button('desk', 'Household') : '') +
          button('outside', 'Step outside')
      }
    } else {
      const entry = !w.offStreet && distance(p, h.door) < 8.1
      const key = entry ? h.id + '-' + g.model.day : 'none'
      if (area.dataset.key !== String(key)) {
        area.dataset.key = key
        const state = sign(h.status)
        area.innerHTML = entry
          ? button(
              'doorstep',
              icon('home', 15) + ' ' + buildings[buildingType(h, m.east)][0] + (state ? ' · ' + state : ''),
              '',
              h.id,
            ) + button('shutters', u.buildings?.['lot' + h.id]?.broken ? 'Open window' : 'Shutters', '', h.id)
          : ''
      }
    }
    const feature = $('#landmark')
    if (!feature) return
    const selected = m.stops
      .map((s, i) => [i, distance(point(s), p)])
      .slice(6)
      .sort((a, b) => a[1] - b[1])[0]
    const i = selected[0]
    if (!inside && !w.offStreet && selected[1] < 17 && (!w.overhead || selected[1] > 1.65)) {
      const s = m.stops[i],
        xy = project(s[1], i === 6 && !m.east ? 4.8 : 3.38, s[2])
      if (feature.dataset.index !== String(i)) {
        feature.dataset.index = i
        feature.textContent = s[0]
      }
      feature.hidden =
        xy[2] > 1 || xy[0] < 65 || xy[0] > innerWidth - 65 || xy[1] < 136 || xy[1] > innerHeight - 133
      if (w.overhead) xy[1] -= 24
      feature.style.left = xy[0] + 'px'
      feature.style.top = xy[1] + 'px'
    } else feature.hidden = true
  }
  function controls() {
    return (
      '<button hidden id="company" data-action="separate" title="Stop walking together"></button><button data-action="atlas" class="mapbutton"><canvas id="compass" width="200" height="200"></canvas><span>Map · G</span><small id="streetname"></small></button><div id="local"></div>' +
      (u.accepted
        ? button(
            'chart',
            icon('box', 15) + ' Deliver to ' + m.stops[u.accepted.to][0],
            'cargo',
            u.accepted.to,
          )
        : '')
    )
  }
  function action(key, i) {
    if (trail.action(key, i)) return true
    if (social.action(key, i)) return true
    if (indoor.action(key, i)) return true
    switch (key) {
      case 'atlas': {
        let nearest = 0
        m.stops.forEach((s, j) => {
          if (distance(g.pos, point(s)) < distance(g.pos, point(m.stops[nearest]))) nearest = j
        })
        panel(nearest)
        break
      }
      case 'chart':
        panel(i)
        break
      case 'company':
        close()
        w.join(i)
        break
      case 'separate':
        w.join(null)
        break
      case 'walk':
      case 'jump':
        close()
        w.visit(i, key)
        break
      case 'outside':
        close()
        w.leave()
        break
      case 'rememberDoor':
        if (rememberDoor(g, clock, i)) {
          update()
          desk()
        }
        break
      case 'doorstep':
        close()
        w.doorstep(i)
        break
      case 'desk':
        desk()
        break
      case 'errand': {
        if (u.inside == null || u.visits.some((v) => v.day === g.model.day)) break
        const lot = m.lots[u.inside],
          delta = lot.kit % 2 ? { favor: 1 } : { bread: 1 }
        if (lot.status?.empty) break
        if (lot !== m.homes[0])
          remember(
            g,
            lot,
            w.room.society.occupants[0],
            lot.kit % 2 ? 'folded the linen' : 'set out the dishes',
          )
        reward(g, delta, 'Helped at ' + lot.title)
        u.visits.push({ day: g.model.day, id: u.inside })
        close()
        update()
        notify(delta.favor ? 'Earned 1 favor' : 'Received a loaf')
        break
      }
      case 'harvest': {
        const farm = m.stops[i][5] === 'farm'
        actAt([2, chores[i - m.ruralStart], farm ? { bread: 3 } : { coin: 3 }, 0, 'field'])
        break
      }
      case 'pickup':
      case 'drop': {
        const msg = delivery(g, m, key === 'pickup' ? 'pick' : 'drop')
        close()
        update()
        if (msg) notify(msg)
        break
      }
      case 'sources':
        show(
          label('Reading the map') +
            '<h2>Two reconstructed walks</h2><p>The roads compress distance so a day’s errands stay short. The street pattern and landmark positions draw on maps from several centuries. House plots, interiors, stalls and farming settlements are imagined.</p><p class="fine">For the Rialto, see <a href="https://iris.unive.it/handle/10278/5069921" target="_blank" rel="noopener">Michela Agazzi on the medieval market</a>. For Damascus, see <a href="https://www.ifao.egnet.net/anisl/055/08#page=42" target="_blank" rel="noopener">Mathieu Eychenne’s map of the town and suburbs</a> and <a href="https://syrie-medievale.com/Page-Damas.htm" target="_blank" rel="noopener">the medieval monument survey</a>. The project’s HISTORY.md lists the full sources and uncertainties.</p>' +
            button('chart', 'Back to the map', 'wide', selected),
          'historyInfo',
        )
        break
      default:
        return false
    }
    return true
  }
  return {
    controls,
    frame,
    indoor,
    social,
    action,
    interact,
    nearText,
    arrival,
    placeControls,
    routine,
    local,
    desk,
    invite,
    redraw,
  }
}
