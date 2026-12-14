import { distance } from './atlas.js'

// Keep the street roster out of the save. Only things the player did
// need to persist. The daily census can be reconstructed from the diary.
export function streets(g, residents, lots) {
  const homes = new Map()
  for (const a of residents) {
    if (!homes.has(a.house)) homes.set(a.house, [])
    homes.get(a.house).push(a)
  }
  // Pair households near one another. Keep farm households together.
  const ties = new Map()
  for (const rural of [false, true]) {
    const district = [...homes.keys()].filter((h) => !!h.field === rural)
    const neighbors = district.slice()
    while (neighbors.length) {
      const lot = neighbors.shift()
      const candidates = neighbors.length ? neighbors : district.filter((h) => h !== lot)
      if (!candidates.length) break
      const other = candidates.reduce((a, b) =>
        distance(a.door, lot.door) < distance(b.door, lot.door) ? a : b,
      )
      ties.set(lot, other)
      if (neighbors.length) {
        neighbors.splice(neighbors.indexOf(other), 1)
        ties.set(other, lot)
      }
    }
  }
  for (const [lot, family] of homes) {
    const friends = homes.get(ties.get(lot))
    for (const [i, a] of family.entries()) a.friend = friends?.[i % friends.length]?.index
  }

  // A workshop without a resident family still passes news to a neighbor.
  for (const h of lots) {
    if (homes.has(h)) continue
    const nearby = [...homes.keys()].filter((other) => other.field === h.field)
    const friend = nearby.sort((a, b) => distance(a.door, h.door) - distance(b.door, h.door))[0]
    h.status = { friend: friend?.id }
  }
  function update() {
    const { day, people, history } = g.model
    for (const [lot, family] of homes) {
      const at = (a, d) => (d === day ? people[a.index].state : history[d]?.states[a.index])
      const gone = family.filter((a) => at(a, day) === 4)
      const sick = family.filter((a) => at(a, day) === 2)
      const first = family.find((a) => at(a, day) !== 4)
      const recent = gone.filter((a) => at(a, day - 1) !== 4)
      const yesterday = day > 1 && gone.some((a) => at(a, day - 1) === 4 && at(a, day - 2) !== 4)
      const better = family.find((a) => at(a, day) === 3 && at(a, day - 1) === 2)
      const mourning = day > 0 && (recent.length > 0 || yesterday)
      const empty = !first
      const status = (lot.status = {
        ill: sick.length,
        lost: gone.length,
        mourning,
        empty,
        closed: empty || mourning || !!sick.length,
        friend: ties.get(lot)?.id,
        first: first?.index,
        patient: sick[0]?.name,
        lostName: (recent[0] || gone.at(-1))?.name,
        changed: recent[0]?.index ?? better?.index ?? sick.find((a) => at(a, day - 1) !== 2)?.index,
        returned:
          day > 1 &&
          !empty &&
          !mourning &&
          !sick.length &&
          gone.some((a) => at(a, day - 2) === 4 && at(a, day - 3) !== 4),
        better: better?.name,
        left: empty
          ? 1 +
            day -
            Math.max(
              ...gone.map((a) =>
                Math.max(
                  0,
                  history.findIndex((h) => h.states[a.index] === 4),
                ),
              ),
            )
          : 0,
      })
      for (const a of family) {
        a.lodging = null
        a.calling = null
      }
      if (mourning && !empty) status.left = recent.length ? 1 : 2
    }
    for (const [lot, family] of homes) {
      const s = lot.status,
        other = ties.get(lot)
      if (!other || other.status.closed || other.status.guests || s.empty) continue
      const friends = homes.get(other)
      const host = friends.find((a) => people[a.index].state !== 4 && !a.calling)
      if (s.mourning && !s.ill && host) {
        s.empty = true
        s.host = other.id
        s.hostName = host.name
        other.status.guests = family.filter((a) => people[a.index].state !== 4).map((a) => a.name)
        for (const a of family) a.lodging = other
      } else if (s.ill && host) {
        host.calling = lot
      }
    }
    const shut = [...homes.keys()].filter((h) => h.status.closed)
    const bonded = new Set()
    for (const [lot, other] of ties) {
      if (
        history.slice(0, day).some((h) => {
          const trouble = (home) => homes.get(home).some((p) => h.states[p.index] === 2)
          return trouble(lot) !== trouble(other)
        })
      )
        bonded.add(lot)
    }
    for (const a of residents) {
      // Those who work near a shuttered house cancel nonessential trips.
      a.stayIn = !!(
        a.lodging ||
        a.house.status.mourning ||
        a.workshop?.status?.closed ||
        (day &&
          a.offset < Math.min(0.4, shut.length / homes.size + 0.018 * day) &&
          a.district.some((h) => h.status?.closed))
      )
      if (a.calling) a.stayIn = false
      a.bond = bonded.has(a.house)
    }
    return shut.length
  }
  return { homes, update }
}
export function sign(s) {
  if (!s) return ''
  return s.empty
    ? 'Empty'
    : s.ill
      ? s.ill + ' ill'
      : s.mourning
        ? 'In mourning'
        : s.guests
          ? 'Taking in neighbors'
          : s.returned
            ? 'Home again'
            : s.better
              ? 'Recovered'
              : ''
}
export function news(s) {
  if (!s) return ''
  if (s.empty)
    return s.host != null
      ? 'Since ' +
          s.lostName +
          ' died, the family has been sleeping at ' +
          s.hostName +
          '’s house. The hearth is cold.'
      : 'No one is left to claim the things in this house. ' + s.lostName + ' died here.'
  if (s.ill)
    return (
      s.patient +
      ' is ill. The household has put work aside.' +
      (s.mourning ? ' They are also mourning ' + s.lostName + '.' : '')
    )
  if (s.mourning) return 'The household is in mourning for ' + s.lostName + '.'
  if (s.guests)
    return 'Bedding covers the floor. ' + s.guests.join(', ') + ' moved in after a death next door.'
  if (s.returned) return 'The family is home again. A place at the table still belongs to ' + s.lostName + '.'
  if (s.better) return s.better + ' has recovered. The shutters are open again.'
  return ''
}

export function memory(g, lot, site) {
  const ledger = (g.urban.memories ??= {})
  return (ledger[site == null ? 'lot' + lot.id : 'site' + site] ??= { people: {} })
}
export function remember(g, lot, a, deed, site = null) {
  if (!lot || !g.urban) return
  const m = memory(g, lot, site)
  m.help = { day: g.model.day, name: a?.name, deed }
  if (a) (m.people[a.index] ??= {}).help = m.help
}
export function witness(g, lot, a, deed, site) {
  const m = memory(g, lot, site)
  const report = { index: a.index, name: a.name, deed, day: g.model.day, shift: g.model.day * 4 + g.hour }
  m.report = report
  ;(m.people[a.index] ??= {}).report = report
  if (site == null && lot.status?.friend != null) {
    const target = memory(g, { id: lot.status.friend })
    target.heard = { ...report, from: lot.id }
  }
}
export function rumor(g, m) {
  const r = m?.heard
  return r &&
    r.shift < g.model.day * 4 + g.hour &&
    g.urban.memories['lot' + r.from]?.report?.shift === r.shift
    ? r
    : null
}
export function invited(g, m) {
  return m?.help && !m.help.used && m.help.day < g.model.day && !m.report && !rumor(g, m)
}
export function shelter(g, lot) {
  if (
    !lot ||
    lot.status?.closed ||
    g.urban.supper?.day === g.model.day ||
    !invited(g, g.urban.memories?.['lot' + lot.id])
  )
    return false
  const name = lot.title
  memory(g, lot).help.used = true
  g.urban.supper = { day: g.model.day, name, lot: lot.id }
  g.log.push([g.model.day, 'Supper with the household at ' + lot.title, {}])
  return true
}
export function greeting(g, lot, a, site = null) {
  const m = memory(g, lot, site)
  const p = (m.people[a.index] ??= {})
  const seen = p.last
  p.last = g.model.day
  const r = rumor(g, m)
  if (m.report)
    return (
      (a.index === m.report.index ? 'I' : m.report.name) +
      ' saw you ' +
      m.report.deed +
      '. Pay for the damage before you ask for anything.'
    )
  if (r)
    return (
      r.name + ' came by. Is it true you were seen trying to ' + r.deed + '? Set things right there first.'
    )
  const h = p.help || m.help
  if (h)
    return (
      g.name +
      '! ' +
      (p.help ? 'I remember' : 'We remember') +
      ' how you ' +
      h.deed +
      '.' +
      (site != null || m.help?.used || g.urban.supper?.day === g.model.day
        ? ''
        : lot.status?.closed
          ? ' We’ve little to spare today.'
          : invited(g, m)
            ? ' Stay for supper. There’s room for you here.'
            : ' Come back tomorrow. We’ll set a place for you.')
    )
  if (seen != null)
    return seen === g.model.day ? 'Back so soon, ' + g.name + '?' : 'Good to see you again, ' + g.name + '.'
  return ''
}
