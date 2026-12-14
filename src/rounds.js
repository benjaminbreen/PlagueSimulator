import { remember } from './quarter.js'
import { distance } from './atlas.js'
import { statuses } from './simulation.js'

// The speaker is the resident at the door. The patient can be someone
// else under the same roof. Both IDs refer to the live population.
const stories = {
  Weaver: 'I gave him a shuttle to knock against the wall if he needs me. Now he wants the other one.',
  'Soap seller':
    'The oil merchant took back his jars this morning. I saved enough for the lamp, if we trim the wick.',
  Potter: 'I left a whole firing to cool in the kiln. All day I have been listening to the little cracks.',
  Cobbler:
    'A pair of red shoes, paid for and never collected. I wish I knew which lane the little girl lives in.',
  Muleteer: 'My mules know the road back better than I do. Tonight I let them come home alone.',
  Scribe:
    'I wrote the same line three times today. The man waiting for his letter took the pen out of my hand.',
  'Fish seller':
    'We heard the first boats knock together this morning. We were still awake when they came back.',
  'Rope maker':
    'I spliced a loop onto the bed rope so she can pull herself upright. Try it. It takes hardly any strength.',
  Porter: 'Every sack on the quay has a man to look after it. I can hardly find one to sit here for an hour.',
  Tailor: 'I stitched a little pocket into the bed curtain for a cup. It keeps tipping over.',
  Chandler: 'We used to sell the short ends for a penny. Now we burn them all ourselves.',
  'Wine seller': 'Nobody came to take the empty barrels. I turned two over and laid a mattress across them.',
  Gardener:
    'I can see the weeds coming up between the beans from the window. They have had three days to themselves.',
  Fisher: 'I tied up the boat with the nets still aboard. There was a white cloth waving from this window.',
}
const ways = [
  [
    'Leave a loaf for the household',
    { bread: -1 },
    'They break the loaf into five pieces. One is wrapped in linen for the morning.',
  ],
  [
    'Sit with them until the lamp burns low',
    {},
    'Someone falls asleep on your shoulder. You wait until the house is quiet before slipping out.',
  ],
  [
    'Pay for a second pair of hands',
    { coin: -2, favor: -1 },
    'A neighbor comes across the lane with a stool. Together you draw up a list of names for the watch.',
  ],
]
const pathLength = (start, route) => route.reduce((s, p, i) => s + distance(route[i - 1] || start, p), 0)
export const served = (g) => g.urban?.rounds?.at(-1)?.day === g.model.day

export function eligible(g, id) {
  const p = g.model.people[id]
  return p?.state === 2 && !(p.support >= 2) && id !== g.story.id && !g.calls.some((c) => c.id === id)
}

export function rememberDoor(g, clock, id) {
  const a = clock.names.get(id)
  if (!a || g.night || g.over || !eligible(g, id) || g.urban.inside !== a.house.id) return false
  g.urban.request = id
  return true
}

export function householdNews(g, a) {
  const visit = g.urban.rounds?.findLast((v) => v.house === a.house.id)
  if (!visit) return ''
  const state = g.model.people[visit.id].state
  if (visit.id === a.index)
    return state === 3
      ? '“I remember the light coming up the stairs. I am back at work because someone came.”'
      : '“I thought I dreamt the light at the door. They told me you really came.”'
  if (state === 3)
    return '“' + visit.name + ' was up before me this morning. Could hardly wait to get outside again.”'
  if (state === 4)
    return '“We buried ' + visit.name + ' at dawn. I am glad you were there when we needed you.”'
  return '“You gave us a few hours of sleep. ' + visit.name + ' is still upstairs.”'
}

// Pick two different households, nearest by walking distance. A second
// visit to the same patient can finish the care begun the night before.
export function offers(g, map, clock) {
  if (!g.night || g.over || served(g)) return []
  const current = g.urban.watch
  if (current?.day === g.model.day) return current.ids
  const people = g.model.people
  const candidates = new Map()
  for (const a of clock.residents) {
    const person = people[a.index]
    const requested = g.urban.request === a.index
    if (!eligible(g, a.index) || (!requested && candidates.has(a.house.id))) continue
    const route = map.route(g.pos, a.home)
    const ferry = map.region(g.pos) !== map.region(a.home)
    if (!route.length && !ferry && distance(g.pos, a.home) > 1) continue
    candidates.set(a.house.id, {
      id: a.index,
      score: requested ? -1000 : (ferry ? 300 : pathLength(g.pos, route)) - (person.support ? 45 : 0),
    })
  }
  const ids = [...candidates.values()]
    .sort((a, b) => a.score - b.score)
    .slice(0, 2)
    .map((c) => c.id)
  g.urban.watch = { day: g.model.day, ids, index: 0 }
  return ids
}

export function callAtDoor(g, clock) {
  const w = g.urban?.watch
  if (!g.night || g.over || served(g) || w?.day !== g.model.day) return
  const a = clock.names.get(w.ids[w.index])
  if (!a) return
  const p = g.model.people[a.index]
  if (p.state !== 2 || p.support >= 2 || a.index === g.story.id) return
  const neighbor =
    clock.residents.find(
      (n) => n.house === a.house && [0, 1, 3].includes(g.model.people[n.index].state) && n.name !== a.name,
    ) ?? a
  const story =
    stories[neighbor.job] ??
    'I thought the nights would be quiet out here. Every sound makes me run back up the stairs.'
  const choices = ways.map(([label, cost, result], i) => ({
    label,
    cost,
    result,
    support: p.support || i === 2 ? 2 : 1,
    risk: i === 1 && !g.fever && !g.immune ? Math.min(12, 100 - g.risk) : 0,
    available: Object.entries(cost).every(([key, v]) => g[key] + v >= 0),
  }))
  return { a, neighbor, story, choices, support: p.support || 0 }
}

export function helpAtDoor(g, clock, index) {
  const call = callAtDoor(g, clock)
  if (!call || g.urban.inside != null || distance(g.pos, call.a.home) > 2.35) return
  const { a, choices } = call,
    pick = choices[index]
  if (!pick?.available) return
  for (const [key, v] of Object.entries(pick.cost)) g[key] += v
  g.risk += pick.risk
  g.model.people[a.index].support = pick.support
  g.helped++
  remember(g, a.house, a, 'came by lantern light when we needed help')
  const visit = {
    id: a.index,
    name: a.name,
    job: a.job,
    day: g.model.day,
    face: a.face,
    house: a.house.id,
    choice: index,
  }
  ;(g.urban.rounds ??= []).push(visit)
  g.log.push([g.model.day, 'Night rounds with ' + a.name + ' · ' + pick.label, pick.cost])
  return pick
}

export function dawnReport(g, updates) {
  if (!g.urban) return
  delete g.urban.request
  delete g.urban.watch
  delete g.urban.outAtNight
  const unique = new Map((g.urban.rounds || []).map((v) => [v.id, v]))
  for (const [id, v] of unique) {
    const p = g.model.people[id]
    if (v.resolved) continue
    if (p.state === 3) {
      v.resolved = true
      g.favor++
      updates.push(v.name + ' is back on foot. A neighbor brings you a note of thanks (+1 favor).')
    } else if (p.state === 4) {
      v.resolved = true
      updates.push(v.name + ' died during the night. The household has taken down the lamp.')
    } else if (v.day === g.model.day - 1)
      updates.push(
        v.name +
          ' is still ill. ' +
          (p.support === 2 ? 'The household has enough help.' : 'You can look in again tonight.'),
      )
  }
}

export function ledger(g, portrait) {
  const all = g.urban?.rounds || []
  if (!all.length) return ''
  return (
    '<h3>Night rounds</h3>' +
    [...new Map(all.map((v) => [v.id, v])).values()]
      .map((v) => {
        const p = g.model.people[v.id]
        return `<div class="watchEntry">${portrait(v.face)}<span>${v.name} · ${v.job}<small>${statuses[p.state]} · ${p.support} of 2 care</small></span></div>`
      })
      .join('')
  )
}
