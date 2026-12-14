import { witness as report } from './quarter.js'
import { distance } from './atlas.js'
import { random, pick } from './simulation.js'

const trade = {
  weaver: 'Weaver',
  merchant: 'Draper',
  bakery: 'Baker',
  scents: 'Perfumer',
  apothecary: 'Apothecary',
  gallery: 'Cloth seller',
  glass: 'Glass seller',
  school: 'Teacher',
  church: 'Sacristan',
  mosque: 'Caretaker',
  hospital: 'Attendant',
  bath: 'Bath attendant',
  palace: 'Steward',
  exchange: 'Broker',
  citadel: 'Clerk',
  farm: 'Grower',
  mill: 'Miller',
  press: 'Vintner',
  fish: 'Fish seller',
  pots: 'Potter',
  scribe: 'Copyist',
  copper: 'Coppersmith',
  candles: 'Chandler',
  khan: 'Innkeeper',
  fondaco: 'Factor',
  warehouse: 'Porter',
}
const activities = {
  loom: 'Checking the tension on the warp',
  bookcase: 'Putting away a volume',
  counter: 'Waiting on customers',
  bed: 'Folding the bedding',
  chest: 'Putting linens away',
  study: 'Copying a letter',
  kitchen: 'Setting out bread',
  basin: 'Testing the water',
  tally: 'Checking a column of figures',
  oven: 'Turning the loaves',
  still: 'Checking the scent',
  herb: 'Sorting dried leaves',
  niche: 'Tending the lamps',
  mat: 'Straightening the carpet',
  lectern: 'Finding a passage',
  cargo: 'Counting bundles',
  pool: 'Drawing water',
  bench: 'Listening to news',
  wheel: 'Shaping a jar',
}
export function household(plan, lot, g, clock, store, site) {
  const rand = random(lot.seed + 891 + (site ?? 0) * 3271)
  const east = g.city === 'damascus'
  const closed = site == null && lot.status?.closed
  const empty = plan.kind === 'garden' || (site == null && lot.status?.empty)
  const local =
    site == null && !empty ? clock.residents.filter((a) => (a.lodging || a.house) === lot && a.alive) : []
  const names = east
    ? ['Nasir', 'Yusuf', 'Musa', 'Hasan', 'Huda', 'Laila', 'Zahra', 'Mariam']
    : ['Giacomo', 'Andrea', 'Lorenzo', 'Piero', 'Caterina', 'Lucia', 'Maddalena', 'Isabetta']
  const publicHouse =
    plan.temple ||
    ['khan', 'school', 'gallery', 'hospital', 'citadel', 'fondaco', 'bath', 'exchange'].includes(plan.kind)
  const seller = trade[plan.kind] || 'Householder'
  const used = new Set(site == null ? clock.residents.filter((a) => a.house === lot).map((a) => a.name) : [])
  const team = Array.from(
    { length: plan.kind === 'gallery' ? 4 : publicHouse || plan.goods || !local.length ? 3 : 2 },
    (_, i) => {
      const face = (east ? 0 : 8) + Math.floor(rand() * 8)
      const pool = names.slice(face % 8 < 4 ? 0 : 4, face % 8 < 4 ? 4 : 8)
      const name =
        pick(
          rand,
          pool.filter((n) => !used.has(n)),
        ) || pick(rand, pool)
      used.add(name)
      return {
        index: 600 + i,
        face,
        name,
        indoorOnly: true,
        alive: true,
        house: lot,
        pace: 1.05 + rand() * 0.38,
        job:
          i === 0
            ? seller
            : publicHouse
              ? i === 1
                ? 'Assistant'
                : 'Visitor'
              : i === 1 && plan.goods
                ? 'Apprentice'
                : 'Cousin',
      }
    },
  )
  if (plan.kind === 'gallery') {
    team[1].job = 'Bookseller'
    team[2].job = 'Glass seller'
    team[3].job = 'Draper'
    team[3].relation = 'Shares the ground-floor passage with ' + team[0].name
  }
  if (team[0].name === team[1].name)
    team[1].name = names[(((team[1].face % 8) + 1) % 4) + (team[1].face % 8 < 4 ? 0 : 4)]
  team[0].relation = publicHouse
    ? 'Oversees the work of ' + team[1].name
    : plan.goods
      ? 'Teaches ' + team[1].name + ' the trade'
      : 'Shares this home with ' + team[1].name
  team[1].relation = publicHouse || plan.goods ? 'Works with ' + team[0].name : 'Kin of ' + team[0].name
  if (team[2])
    team[2].relation =
      plan.kind === 'gallery'
        ? 'Shares the upper gallery with ' + team[1].name
        : publicHouse
          ? 'Visiting ' + team[0].name
          : 'Cousin of ' + team[0].name
  if (empty) team.length = 0
  const routes = new Map()
  const floor = plan.level
  const upstairs = plan.count > 1 ? 1 : 0
  const homeFloor = (a) => {
    const rest = g.hour === 3
    if (a === team[0] && g.urban.shift === store.alarmShift && store.alarmUntil > g.urban.pulse) return 0
    if (rest) return upstairs
    if (a === team[1] && (plan.kind === 'gallery' || local.some((o) => o.alive && ill(o)))) return upstairs
    if (a === team[2]) return plan.count - 1
    if (!a.indoorOnly && (ill(a) || a.index % 2)) return upstairs
    return 0
  }
  function whereabouts(a) {
    if (!a.indoorOnly && !a.indoors) return a.activity + ' · ' + a.place
    return ['On the ground floor', 'On the first floor', 'On the second floor', 'On the third floor'][
      homeFloor(a)
    ]
  }
  const station = (t) => plan.stations.find((s) => s.type === t)
  const counters = plan.stations.filter((o) => o.type === 'counter'),
    bed = station('bed')
  let present = [],
    alert = 0,
    first = true,
    investigate = null
  const ill = (a) => !a.indoorOnly && g.model.people[a.index].state === 2
  const others = () => local.filter((a) => a.alive && a.indoors)
  function members(hero, dt) {
    const time = g.urban.pulse
    const rest = g.hour === 3
    const family = others()
    const patient = family.find(ill)
    const open = counters.length && !rest && !closed
    const task = Math.floor(time / 22)
    const active = [...team, ...family].filter((a, i) => {
      if (rest && publicHouse && i > 0 && a.indoorOnly) return false
      return homeFloor(a) === floor
    })
    const alive = new Set(active.map((a) => a.index))
    for (const a of present) if (!alive.has(a.index) && a.alive) active.push(a)
    present = []
    alert = Math.max(0, alert - dt)
    for (const [i, a] of active.entries()) {
      let state = routes.get(a.index)
      const phase = Math.floor((time + ((a.index * 5 + lot.seed) % 13)) / 22)
      let target = plan.zones[(i + phase) % 4].station
      if (a === team[1] && !rest && phase % 2 === 0 && !patient) {
        target =
          plan.stations.find((o) =>
            ['loom', 'wheel', 'mill', 'herb', 'kitchen', 'still', 'study', 'tally'].includes(o.type),
          ) || target
      }
      const counter = counters[a === team[2] || a === team[3] ? 1 : 0]
      const other = active.find((o) => o !== a)
      const together = other && ((task % 3 === 1 && i < 2) || (g.hour === 1 && i < 2) || rest)
      let focus = [target.x, target.z],
        goal = target.at
      let text = activities[target.type] || 'Putting the room in order'
      let gesture = 2
      const serving = open && counter && (a === team[0] || (plan.kind === 'gallery' && a.indoorOnly))
      if (serving) {
        focus = [counter.x, counter.z + 0.75]
        goal = [counter.x, counter.z - 1.12]
        text = activities.counter
        gesture = 0
      } else if (ill(a) || rest || (patient && a === team[1] && floor === upstairs)) {
        target = bed || plan.zones[2].station
        focus = [target.x, target.z]
        goal = [target.at[0] + ((i % 3) - 1) * 1.19, target.at[1] + Math.floor(i / 3) * 1.16]
        text = ill(a)
          ? 'Resting with a fever'
          : patient
            ? 'Keeping watch over ' + patient.name
            : rest
              ? 'Settling for the night'
              : 'Making the bed'
        gesture = 0
      } else if (a.lodging) {
        text = 'Staying here after the death of ' + a.house.status.lostName
        gesture = 1
      } else if (together) {
        goal = open
          ? [counters[0].x, counters[0].z + 1.21]
          : [plan.axis + (i === 0 ? -1 : 1) * 0.86, plan.h * 0.49]
        focus = other.draw || [plan.axis, plan.h * 0.49]
        text = 'Sharing news with ' + other.name
        gesture = 1
      }
      if (!a.indoorOnly)
        a.relation = local
          .filter((o) => o !== a && o.alive)
          .map((o) => o.name)
          .slice(0, 2)
          .join(' and ')
      if (alert && !ill(a) && i < 2) {
        const tracked = a.draw && distance(a.draw, hero) < 5.7 && plan.line(a.draw, hero)
        const source = tracked ? hero : investigate
        text = tracked ? 'Asking you to account for the noise' : 'Checking the noise'
        if (tracked && store.unseen && store.alarmShift === g.urban.shift) {
          store.unseen = false
          store.witness = a.name
          report(g, lot, a, store.offense || 'break the shutters', site)
          store.trust = Math.max(-4, store.trust - 1)
          g.favor = Math.max(0, g.favor - 1)
        }
        goal = [source[0] + (i % 2 ? 1 : -1) * 1.52, source[1] + (i - 1) * 0.84]
        focus = source
        gesture = 1
      }
      const leaving = !alive.has(a.index)
      if (leaving) goal = plan.stairs && (plan.level || a.indoorOnly) ? plan.stairs.at : plan.entry
      goal = plan.constrain(goal)
      if (!state) {
        state = {
          p: first ? goal : (floor || a.indoorOnly) && plan.stairs ? plan.stairs.at : plan.entry,
          path: [],
        }
        routes.set(a.index, state)
      }
      if (!state.goal || distance(goal, state.goal) > 0.55) {
        state.path = plan.route(state.p, goal)
        state.goal = goal
      }
      const from = state.p
      let remaining = Math.min(dt, 0.15) * a.pace
      while (state.path.length && remaining > 0) {
        const q = state.path[0],
          gap = distance(q, state.p)
        if (gap <= remaining) {
          state.p = q
          state.path.shift()
          remaining -= gap
        } else {
          state.p = q.map((v, k) => state.p[k] + ((v - state.p[k]) * remaining) / gap)
          break
        }
      }
      if (leaving && !state.path.length) {
        routes.delete(a.index)
        continue
      }
      if (!state.path.length && a.draw && routes.has(other?.index) && together && !alert && !serving && !rest)
        focus = routes.get(other.index).p
      if (state.path.length)
        text = leaving
          ? 'Leaving the room'
          : alert
            ? 'Following the sound'
            : serving
              ? 'Returning to the counter'
              : together
                ? 'Going to speak with ' + other.name
                : 'Walking to ' + plan.title(goal).toLowerCase()
      a.task = {
        text,
        using: !state.path.length && gesture === 2 ? target.type : null,
        serves: serving ? counter.id : null,
        p: state.p,
        moving: distance(from, state.p) > 0.001,
        gesture,
        focus: state.path.length ? state.path[0] : focus,
      }
      present.push(a)
    }
    first = false
    return present
  }
  function disturb(p, sound = 6, deed = 'break something') {
    if (empty) return ''
    store.offense = deed
    const witness = present.find(
      (a) => a.draw && distance(p, a.draw) < Math.min(7, sound) && plan.line(p, a.draw),
    )
    if (!witness && sound < 8) return ''
    investigate = p.slice()
    alert = 12
    if (floor === 0 && plan.stairs && sound >= 8) {
      store.alarmShift = g.urban.shift
      store.alarmUntil = g.urban.pulse + 16
      store.noise = investigate
      store.unseen = !witness
    }
    if (!witness)
      return plan.stairs && g.hour === 3
        ? 'Footsteps on the stairs. Someone heard the noise.'
        : 'Someone heard the noise.'
    store.trust = Math.max(-4, store.trust - 1)
    store.witness = witness.name
    report(g, lot, witness, deed, site)
    g.favor = Math.max(0, g.favor - 1)
    return witness.name + ' noticed. Your welcome here has cooled.'
  }
  if (floor === 0 && g.urban.shift === store.alarmShift && store.alarmUntil > g.urban.pulse) {
    alert = store.alarmUntil - g.urban.pulse
    investigate = store.noise
  }
  return {
    closed,
    empty,
    members,
    calm() {
      alert = 0
    },
    team,
    disturb,
    whereabouts,
    occupants: [...team, ...local],
    get present() {
      return present
    },
    get alarm() {
      return alert > 0
    },
  }
}
