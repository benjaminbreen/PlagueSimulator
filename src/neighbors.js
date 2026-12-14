import { greeting, invited, memory, news, remember, rumor, shelter } from './quarter.js'
import { buildings, buildingType } from './buildings.js'

export function neighbors(g, w, ui) {
  const { show, button, close, notify, hud, save } = ui
  const { map, clock } = w,
    u = g.urban
  const memo = (lot) => u.memories?.['lot' + lot.id]
  const place = (lot) => lot.title + ' · ' + buildings[buildingType(lot, map.east)][0] + ' · ' + lot.district
  const note = (text) => (text ? '<p class="fine">' + text + '</p>' : '')
  const supper = () => u.supper?.day === g.model.day
  const welcome = (lot) => invited(g, memo(lot)) && !lot.status?.closed && !supper() && lot !== map.homes[0]
  function dawn() {
    const changed = [...clock.quarter.homes.keys()].filter(
      (h) => h.status.changed != null || h.status.returned,
    )
    const score = (h) =>
      (memo(h)?.help ? 8 : 0) +
      (h.status.changed < 18 ? 4 : 0) +
      (h.status.empty ? 2 : 0) +
      (h.status.better ? 1 : 0)
    const lot = changed.sort((a, b) => score(b) - score(a))[0]
    return (
      note(lot ? lot.district + ' · ' + news(lot.status) : '') +
      button(
        'quarter',
        'News from the quarter · ' + clock.quarter.closed + ' households away from work',
        'wide',
      )
    )
  }
  function board() {
    const events = []
    for (const lot of map.lots) {
      const s = lot.status,
        m = memo(lot)
      const offer = welcome(lot)
      const r = rumor(g, m)
      const recent = m?.report || r
      const text = [
        news(s),
        recent
          ? (r ? 'Word has reached this house from ' : 'You owe restitution to ') + recent.name + '.'
          : '',
        m?.help ? 'Day ' + (m.help.day + 1) + ' · You ' + m.help.deed + ' here.' : '',
        offer ? 'Supper invitation' : '',
      ].filter(Boolean)
      if (!text.length) continue
      const host = s?.host != null ? button('doorstep', 'Call on ' + s.hostName, 'wide', s.host) : ''
      events.push({
        score: offer ? 6 : recent ? 5 : m?.help ? 4 : s?.empty ? 3 : s?.changed != null ? 2 : 1,
        html:
          '<div class="routecard"><b>' +
          place(lot) +
          '</b><small>' +
          text.join(' ') +
          '</small></div>' +
          button(
            'doorstep',
            offer ? 'Visit for supper' : s?.empty ? 'Look in the vacant rooms' : 'Visit this house',
            'wide' + (offer ? ' primary' : ''),
            lot.id,
          ) +
          host,
      })
    }
    show(
      '<h2>News from the quarter</h2>' +
        note(
          'Day ' +
            (g.model.day + 1) +
            ' · ' +
            clock.quarter.closed +
            ' households away from work. Look for white cloth for illness, teal for care, dark for mourning and gold for a return.',
        ) +
        (supper() ? note('You have a place at ' + u.supper.name + ' tonight.') : '') +
        button('trails', 'Ask about hidden places', 'wide') +
        events
          .sort((a, b) => b.score - a.score)
          .map((e) => e.html)
          .join(''),
      'housePanel',
    )
  }
  function meet(a, lot = a.lodging || a.house, site = null) {
    const quote = greeting(g, lot, a, site)
    save()
    const m = memory(g, lot, site)
    const f = clock.names.get(a.friend)
    const tie = lot.status?.guests
    const relation =
      tie && !a.lodging
        ? '“You should have seen us trying to find enough blankets for ' +
          tie[0] +
          ' and the others. We slept in our coats.”'
        : !f
          ? ''
          : !f.alive
            ? '“I still set aside a stool for ' + f.name + '. We used to sit together.”'
            : a.lodging
              ? '“They made room for us here when we lost ' + a.house.status.lostName + '.”'
              : a.calling
                ? '“I promised to bring something to ' + a.calling.status.patient + ' before dark.”'
                : a.bond
                  ? '“When one of our houses fell ill, the other kept the pot full. Now ' +
                    f.name +
                    ' and I eat together whenever we can.”'
                  : '“My friend ' +
                    f.name +
                    ', the ' +
                    f.job.toLowerCase() +
                    ', lives by ' +
                    f.house.district +
                    '. We look after each other.”'
    return (
      (quote ? '<p>“' + quote + '”</p>' : '') +
      note(relation) +
      (m.report ? button('makeGood', 'Make amends · 2 coin', 'wide', lot.id) : '') +
      (rumor(g, m) ? button('doorstep', 'Go to the witness’s house', 'wide', m.heard.from) : '') +
      (site == null ? house(lot) : '') +
      (f?.alive && !g.night ? button('talk', 'Ask after ' + f.name, 'wide', f.index) : '') +
      (!g.night ? button('whisper', 'Any secrets around here?', 'wide', lot.id) : '')
    )
  }
  function house(lot, compact = false) {
    return welcome(lot)
      ? u.inside === lot.id && w.room?.site == null
        ? button(
            'hospitality',
            compact ? 'Stay for supper' : 'Accept supper and a bed · Save a loaf tonight',
            compact ? 'primary' : 'wide primary',
            lot.id,
          )
        : button('doorstep', 'Visit for supper', 'wide', lot.id)
      : ''
  }
  function action(key, id) {
    if (key === 'quarter') {
      board()
      return true
    }
    const lot = map.lots[id]
    if (key === 'hospitality' && u.inside === id && w.room?.site == null && welcome(lot) && shelter(g, lot)) {
      close()
      save()
      hud()
      notify('A bed is made up. You’ll eat here tonight, even if you go out again.')
      return true
    }
    if (key === 'makeGood' && lot) {
      const site = w.room?.site
      const m = memory(g, lot, site)
      if (!m.report) return true
      if (g.coin < 2) {
        close()
        notify('You need 2 coin.')
        return true
      }
      g.coin -= 2
      const s = u.buildings?.[site == null ? 'lot' + lot.id : 'site' + site]
      if (s) {
        s.trust = Math.max(0, s.trust)
        delete s.witness
        delete s.unseen
        delete s.alarmUntil
        w.room?.society.calm()
      }
      for (const p of Object.values(m.people)) delete p.report
      delete m.report
      g.log.push([g.model.day, 'Made amends at ' + lot.title, { coin: -2 }])
      close()
      save()
      hud()
      notify('Your payment is accepted. The neighbors will hear of it.')
      return true
    }
    return false
  }
  function helped(choice) {
    const id =
      choice[4] === 'friend'
        ? choice[5]
        : choice[4] === 'household'
          ? choice[5].id
          : choice[4] === 'care'
            ? g.story.id
            : null
    const a = clock.names.get(id)
    if (a)
      remember(
        g,
        a.lodging || a.house,
        a,
        choice[4] === 'friend'
          ? choice[2].bread === -1
            ? 'shared your bread'
            : 'did business with us'
          : 'looked after our family',
      )
  }
  return { board, meet, house, action, dawn, helped }
}
