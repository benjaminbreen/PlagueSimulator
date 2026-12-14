import { streets } from './quarter.js'
import { random, pick } from './simulation.js'
import { point, distance, closest } from './atlas.js'
const eastern = ['Weaver', 'Soap seller', 'Potter', 'Cobbler', 'Muleteer', 'Scribe']
const western = ['Fish seller', 'Rope maker', 'Porter', 'Tailor', 'Chandler', 'Wine seller']
const jobs = {
  Weaver: [2, 'Stretching the warp', 'collect dyed thread'],
  'Soap seller': [4, 'Slicing olive soap', 'buy oil'],
  Potter: [14, 'Turning a water jar', 'deliver the fired jars'],
  Cobbler: [17, 'Fitting a new sole', 'measure a customer'],
  Muleteer: [1, 'Balancing the panniers', 'water the mules'],
  Scribe: [6, 'Reading a letter aloud', 'fetch paper'],
  'Fish seller': [2, 'Sorting the catch', 'buy salt'],
  'Rope maker': [5, 'Twisting the strands', 'sell a length of line'],
  Porter: [1, 'Unloading flour', 'earn another fare'],
  Tailor: [15, 'Cutting a sleeve', 'look for fine cloth'],
  Chandler: [9, 'Dipping wicks', 'weigh a block of wax'],
  'Wine seller': [10, 'Drawing wine', 'take back the empty jugs'],
}
const farmJobs = {
  'Basket maker': [1, 'Splitting willow rods', 'collect reeds', 5],
  Gardener: [3, 'Thinning the seedlings', 'deliver the first basket', 1],
  Miller: [2, 'Measuring out flour', 'return a sack', 1],
  'Orchard hand': [4, 'Turning fruit on drying mats', 'borrow a ladder', 1],
  Vintner: [4, 'Tying vines', 'check the hoops on a cask', 2],
  Fisher: [5, 'Repairing a net', 'borrow a basket', 1],
  'Farm hand': [3, 'Turning the soil', 'fetch a hoe', 1],
}
const farming = Object.keys(farmJobs)
// The errand is part of the trade. Pick a suitable destination each day.
const suppliers = {
  Weaver: [1, 17],
  'Soap seller': [2, 14],
  Potter: [5, 3, 1],
  Cobbler: [1, 7, 14],
  Muleteer: [5],
  Scribe: [17, 1],
  'Fish seller': [1, 5, 17],
  'Rope maker': [1, 2, 17],
  Porter: [5, 11, 2],
  Tailor: [8, 13, 16],
  Chandler: [4, 1, 15],
  'Wine seller': [8, 11, 12],
}
const habits = [
  'taking the long way home',
  'looking for a stray cat',
  'waiting on a letter',
  'counting the shuttered shops',
  'humming an old tune',
  'greeting a cousin',
  'looking for a patch of sun',
  'feeding the birds',
]
const calls = [
  'sharing flatbread',
  'swapping news',
  'settling an old debt',
  'comparing prices',
  'sharing a handful of nuts',
  'planning a wedding',
]
const localNames = [
  ['Salih', 'Faris', 'Aziz', 'Adil', 'Khalil', 'Abdallah', 'Ilyas', 'Ali', 'Harun', 'Dawud'],
  ['Rana', 'Zaynab', 'Fatima', 'Maryam', 'Safiyya', 'Hind', 'Amal', 'Aisha', 'Rim', 'Asma'],
  ['Tomaso', 'Pietro', 'Paolo', 'Ugo', 'Vito', 'Nicolò', 'Marco', 'Luca', 'Marin', 'Matteo'],
  ['Irene', 'Lucia', 'Bona', 'Maria', 'Marina', 'Cecilia', 'Giovanna', 'Bianca', 'Anna', 'Chiara'],
]
export function identity(g, index) {
  const p = g.neighbors[index] ?? (g.story.id === index ? g.story : null)
  if (p) return { face: p.face, name: p.name }
  const rand = random(g.seed * 37 + index * 9031)
  const face = (g.city === 'damascus' ? 0 : 8) + Math.floor(rand() * 8)
  return { face, name: pick(rand, localNames[Math.floor(face / 4)]) }
}
export function prepare(g, m) {
  if (!g.urban) {
    g.pos = m.start.slice()
    g.urban = { seen: [], inside: null, orders: [], visits: [], accepted: false, pulse: 0 }
  }
  // The player's table reflects the trade chosen in the opening dossier.
  m.homes[0].kit = [0, 1, 2, 3, 5, 3, 4, 5][g.job]
  m.homes[0].homeTrade = [
    'weaver',
    'scribe',
    'courtyard',
    'scents',
    'warehouse',
    'glass',
    'bakery',
    'merchant',
  ][g.job]
  m.walk.setHour(g.hour)
  g.pos = m.walk.constrain(g.pos)
  if (!m.lots[g.urban.inside]) g.urban.inside = null
}
// Every resident has a stable home and trade. A schedule advances through
// travel and dwell intervals. Only the closest people need animated rigs.
export function populationClock(m, g) {
  const residents = [],
    cityHouses = m.lots.filter((l) => !l.field),
    country = m.lots.filter((l) => l.field)
  const f = m.ruralStart
  const rural = country.length > 0
  const places = m.stops.map(point)
  const names = new Map(),
    addresses = new Map(),
    taken = new Set([m.homes[0]])
  // Place each family together. A village only takes as many families as
  // there are cottages. Preserve the named relationships of the life.
  for (const [index, person] of g.model.people.entries()) {
    const family = person.family,
      rand = random(g.seed * 7919 + index * 517)
    if (!addresses.has(family)) {
      const outside = index >= 20 && rural && family % 5 === 0 && country.some((h) => !taken.has(h))
      const zone = outside ? country : cityHouses
      const base = outside ? m.fields.mid : places[person.home]
      const open = zone
        .filter((h) => !taken.has(h))
        .sort((a, b) => distance(base, a.door) - distance(base, b.door))
      const house = pick(rand, open.slice(0, 9)) ?? pick(rand, zone)
      taken.add(house)
      addresses.set(family, house)
    }
    const house = addresses.get(family),
      outside = house.field
    const p = g.neighbors[index] ?? (g.story.id === index ? g.story : null)
    const { face, name } = identity(g, index)
    const trade = m.east ? eastern : western
    const candidates = trade.filter((job) => jobs[job][0] === person.work)
    const job =
      p?.job ??
      (outside
        ? pick(
            rand,
            m.east
              ? [...farming.slice(0, 4), 'Farm hand']
              : farming.filter((n) => !['Orchard hand', 'Miller'].includes(n)),
          )
        : pick(rand, candidates.length ? candidates : trade))
    const profile = outside ? farmJobs[job] : jobs[job]
    const shift = (outside ? f : 0) + profile[0]
    const jobLine = profile[1],
      errand = profile[2]
    const mood = pick(rand, habits)
    const home = house.door
    // Most trades have a shop within walking distance of the family.
    // A minority hold a pitch at the public market or work the docks.
    const district = (outside ? country : cityHouses)
      .filter((h) => h !== house && distance(home, h.door) < 42)
      .sort((a, b) => distance(home, a.door) - distance(home, b.door))
    const shop = pick(rand, district.slice(0, 10)) || house
    const publicTrade =
      outside || index < 6 || rand() < (['Muleteer', 'Porter', 'Fish seller'].includes(job) ? 0.39 : 0.16)
    const workshop = publicTrade ? null : rand() < 0.38 ? house : shop
    const actor = {
      workshop,
      district,
      index,
      name,
      job,
      face,
      house,
      home,
      outside,
      shift,
      jobLine,
      errand,
      mood,
      offset: rand(),
      pace: 1.12 + rand() * 0.74,
    }
    residents.push(actor)
    names.set(index, actor)
  }
  const quarter = streets(g, residents, m.lots)
  const approaches = places.map((p) => m.edges.filter((e) => distance(closest(p, e.a, e.b), p) < 1))
  function corner(id, rng) {
    const p = places[id],
      e = pick(rng, approaches[id])
    if (!e) return p.slice()
    const q = distance(p, e.a) > distance(p, e.b) ? e.a : e.b
    const d = distance(p, q) || 1,
      lane = (rng() - 0.5) * e.r * 1.57
    const dx = (q[0] - p[0]) / d,
      dz = (q[1] - p[1]) / d
    const t = Math.min(d * 0.87, 16) * (0.14 + 0.86 * rng())
    return [p[0] + dx * t + dz * lane, p[1] + dz * t - dx * lane]
  }
  function frontage(lot, verb, wait, offset, indoor = false) {
    const p = indoor ? lot.door : m.constrain(lot.door.map((x, k) => x + lot.v[k] * 0.61 + lot.u[k] * offset))
    return { p, id: -1, label: lot.district, verb, wait, house: indoor, pair: false, look: lot.a + Math.PI }
  }
  const ill = (i) => g.model.people[i].state === 2
  function tending(i) {
    const size = g.model.config.household,
      start = g.model.people[i].family * size
    for (let j = start; j < start + size && j < residents.length; j++) if (ill(j)) return true
    return false
  }
  const available = (i) =>
    !names.get(i)?.stayIn &&
    !names.get(i)?.calling &&
    ![2, 4].includes(g.model.people[i].state) &&
    (i % 2 !== 0 || !tending(i))
  // Place short shifts at opposite ends of actual counters. Reserve each
  // space once. Other traders work the approaches or their own street.
  const stands = m.stalls.filter((s) => distance([s.x, s.z], places[2]) < 16)
  const pitches = stands.flatMap((s, i) =>
    [-1, 1].map((dir) => ({
      p: m.constrain(s.at(dir * 1.07, 1.93)),
      look: s.a + Math.PI + dir * 0.17,
      verb: m.east
        ? ['Weighing dyes', 'Comparing glazes', 'Bargaining for figs', 'Buying madder'][i % 4]
        : 'Sorting the catch',
    })),
  )
  let reserved = 0
  for (const a of residents) {
    if (a.workshop || a.shift !== 2 || !available(a.index) || reserved >= pitches.length) continue
    a.pitch = pitches[reserved++]
  }
  function itinerary(a, day, hour) {
    const { index: i, outside, home, shift, jobLine, errand, mood, offset } = a
    const rand = random(g.seed * 19 + i * 31 + day * 607)
    const companion = names.get(a.friend)
    const pairId = Math.min(i, a.friend ?? i)
    const match =
      companion?.friend === i && companion.outside === outside && available(i) && available(companion.index)
    const meet = random(g.seed + 31 * pairId + day * 59)
    const host = names.get(pairId)
    const gathering =
      pick(
        meet,
        host.district.filter((h) => !h.status?.closed),
      ) || host.house
    const rendezvous = match && meet() < (a.bond ? 0.78 : 0.41)
    const meal = a.bond
      ? pick(meet, ['Returning a borrowed dish', 'Making plans for supper', 'Sharing a meal'])
      : pick(meet, calls)
    const shop = outside ? f + farmJobs[a.job][3] : pick(rand, suppliers[a.job])
    const browse = outside
      ? pick(rand, [f, f + 1, f + 2, f + 3, f + 4, f + 5])
      : pick(rand, m.east ? [2, 6, 7, 9, 10, 11, 12, 13, 15, 17] : [6, 7, 8, 9, 10, 11, 12, 14, 15, 16])
    const stop = (id, verb, wait, house = false) => {
      const p = house ? home : corner(id, rand)
      return { id, p, verb, wait: wait * (0.78 + rand() * 0.49), house, pair: false }
    }
    const when = 6 + meet() * 82
    a.lunch = when
    const origin = stop(
      -1,
      hour >= 2 ? 'Closing the shutters' : 'Opening the shutters',
      62 + rand() * 85,
      true,
    )
    const work = a.workshop
      ? frontage(a.workshop, jobLine, 52 + rand() * 51, (offset - 0.5) * 3.8, a.workshop === a.house)
      : stop(shift, jobLine, 42 + rand() * 35)
    if (a.pitch) Object.assign(work, a.pitch)
    work.trade = true
    const neighbor =
      pick(
        rand,
        a.district.filter((h) => !h.status?.closed),
      ) || a.house
    const food =
      outside || rand() < 0.25
        ? stop(shop, 'Stopping to ' + errand, 14)
        : frontage(neighbor, 'Stopping to ' + errand, 13 + rand() * 14, (rand() - 0.5) * 3)
    const rest = rendezvous
      ? {
          ...frontage(
            gathering,
            meal + ' with ' + companion.name,
            a.bond ? 38 : 27,
            i === pairId ? 0.64 : -0.64,
          ),
          pair: true,
        }
      : stop(
          -1,
          pick(rand, ['Eating with the household', 'Resting in the shade', 'Sharing a pot of lentils']),
          105,
          true,
        )
    const signal =
      rand() < 0.26
        ? stop(browse, mood, 18)
        : frontage(pick(rand, a.district) || a.house, mood, 16, (rand() - 0.5) * 3)
    const night = stop(-1, 'Back with the household', 46, true)
    const storm = day === 1 + (g.seed % 2) || day === 5
    const unwell = g.model.people[i].state === 2
    const sickRelative = tending(i)
    if (unwell) return [stop(-1, 'Resting at home', 130, true)]
    if (a.lodging) return [frontage(a.lodging, 'Staying with ' + a.house.status.hostName, 150, 0, true)]
    if (a.stayIn)
      return [
        stop(
          -1,
          sickRelative
            ? 'Keeping watch at home'
            : a.workshop?.status?.closed
              ? 'Waiting for work to resume'
              : 'Spending the day inside',
          140,
          true,
        ),
      ]
    if (a.calling && hour === 2) return [night]
    if (a.calling && hour < 2)
      return [
        origin,
        food,
        frontage(a.calling, 'Bringing supper to ' + a.calling.status.patient, 48, 0.48),
        night,
      ]
    if (hour === 3) {
      // The late shift stays close to home. A few neighbors carry news
      // between doorsteps. The others stay in until morning.
      if (offset > 0.16 || sickRelative)
        return [stop(-1, sickRelative ? 'Keeping watch' : 'Asleep at home', 200, true)]
      const duty = pick(rand, [
        'Checking a shutter',
        'Carrying a message',
        'Making the night rounds',
        'Walking a neighbor home',
      ])
      return [night, frontage(neighbor, duty, 8, 0), origin]
    }
    if (sickRelative && i % 2 === 0)
      return [
        origin,
        stop(outside ? f + 1 : 4, 'Collecting a parcel for the household', 15),
        stop(-1, 'Keeping watch at home', 60, true),
      ]
    if (hour === 0)
      return [origin, ...(offset < 0.48 ? [work, food] : [food, work]), ...(rand() < 0.23 ? [signal] : [])]
    if (hour === 1)
      return [
        work,
        rest,
        storm
          ? stop(-1, m.east ? 'Resting out of the heat' : 'Waiting for the rain to pass', 85, true)
          : rand() < 0.5
            ? signal
            : food,
      ]
    return [
      work,
      ...(rand() < 0.32 ? [rand() < 0.2 ? stop(outside ? f + 1 : 3, 'Buying supper', 12) : signal] : []),
      night,
    ]
  }
  function refresh() {
    const day = g.model.day,
      hour = g.hour
    if (quarter.day !== day) {
      quarter.day = day
      quarter.closed = quarter.update()
      m.walk.setHour(hour, true)
    }
    for (let a of residents) {
      const stops = itinerary(a, day, hour)
      const legs = []
      let clock = 0
      // Friends set out in time for the same noon rendezvous.
      for (let j = 0; j < stops.length; j++) {
        const dest = stops[j],
          from = stops[(j + stops.length - 1) % stops.length]
        const walk = m.route(from.p, dest.p)
        // Bias the intermediate points to one side of the lane. Every
        // road has room for this offset, including the narrowest turns.
        for (let k = 0; k < walk.length - 1; k++) {
          const before = k ? walk[k - 1] : from.p,
            after = walk[k + 1]
          const d = distance(before, after) || 1,
            s = (a.offset * 1.27 + 0.12) / d
          walk[k] = [walk[k][0] + s * (after[1] - before[1]), walk[k][1] - s * (after[0] - before[0])]
        }
        if (j === 0 && hour >= 2) walk.length = 0
        let v = from.p
        for (let w of walk) {
          const duration = distance(v, w) / a.pace
          if (duration > 0.035) legs.push({ begin: clock, end: (clock += duration), v, w, dest, move: true })
          v = w
        }
        if (dest.pair) a.meeting = clock
        legs.push({ begin: clock, end: (clock += dest.wait), v: dest.p, w: dest.p, dest, move: false })
      }
      a.stops = stops
      a.legs = legs
      a.period = clock
      a.timeOffset =
        hour === 3
          ? clock * (a.offset * 6.23)
          : hour === 1 && stops.some((s) => s.pair)
            ? a.meeting - a.lunch
            : hour >= 2
              ? stops[0].wait * a.offset
              : clock * a.offset
    }
    sample(0)
  }
  let last = ''
  function sample(dt) {
    const stamp = g.model.day + '-' + g.hour
    if (stamp !== last) {
      last = stamp
      g.urban.shift = stamp
      g.urban.pulse = 0
      refresh()
      return
    }
    g.urban.pulse += dt
    for (let a of residents) {
      const raw = g.urban.pulse + a.timeOffset
      const t = g.hour === 2 ? Math.min(raw, a.period - 0.01) : ((raw % a.period) + a.period) % a.period
      const leg = a.legs.find((l) => t < l.end) ?? a.legs.at(-1)
      const f = (t - leg.begin) / (leg.end - leg.begin)
      const { dest, v, w, move } = leg
      a.p = [v[0] + (w[0] - v[0]) * f, v[1] + (w[1] - v[1]) * f]
      a.facing = move
        ? Math.atan2(w[0] - v[0], w[1] - v[1])
        : dest.house
          ? a.house.a
          : (dest.look ?? a.offset * 6.28)
      a.partner = null
      if (dest.pair && !move) {
        const partner = names.get(a.friend)
        const other = partner.stops.find((s) => s.pair)
        if (other) {
          a.facing = Math.atan2(other.p[0] - v[0], other.p[1] - v[1])
          a.partner = partner.index
        }
      }
      a.working = !move && !!dest.trade
      a.activity = dest.verb
      // Start and end the outdoor part of a journey at the threshold.
      a.threshold =
        move && dest.house && distance(w, a.home) < 0.1
          ? Math.min(1, (leg.end - t) * 2.4)
          : move && distance(v, a.home) < 0.1
            ? Math.min(1, (t - leg.begin) * 2.4)
            : 1
      a.place = dest.house ? (a.lodging || a.house).title : (dest.label ?? m.stops[dest.id][0])
      a.walking = move
      a.indoors = dest.house && !move
      a.alive = g.model.people[a.index].state !== 4
    }
    for (let a of residents)
      if (a.partner != null && names.get(a.partner).partner !== a.index) {
        a.partner = null
        a.activity = 'Waiting for a friend'
      }
  }
  last = g.model.day + '-' + g.hour
  if (g.urban.shift !== last) g.urban.pulse = 0
  g.urban.shift = last
  refresh()
  return { residents, names, sample, quarter }
}
export const statusLine = (a) => (a ? (a.walking ? 'To ' + a.place : a.activity + ' · ' + a.place) : '')
