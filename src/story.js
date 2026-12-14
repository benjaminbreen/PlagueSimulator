import { finds } from './finds.js'
import { distance, point, plans } from './atlas.js'
import { random, pick } from './simulation.js'

// These people and objects belong to one life. Give older saves the same
// deterministic introduction without disturbing their state or daily turns.
export function introduce(g) {
  if (g.story) {
    // Previous saves kept the old display strings rather than stable item IDs.
    for (const item of g.story.finds) {
      if (item.title === 'A little bell') item.title = 'A silver bead'
    }
    const retired = new Map([
      ['Kept a little bell', 'Kept a silver bead'],
      ['Returned a little bell', 'Returned a silver bead'],
      ['Ring a bell from your room', 'Call out the name of your house'],
      ['Tell her about the bell', 'Ask who painted the flowers'],
    ])
    for (const row of g.log) row[1] = retired.get(row[1]) ?? row[1]
    return
  }
  const rng = random(g.seed * 97 + 4)
  const id = pick(
    rng,
    g.model.history[0].states.flatMap((state, i) =>
      state === 2 && g.neighbors[i]?.face !== g.face ? [i] : [],
    ),
  )
  const east = g.city === 'damascus'
  const candidate = g.neighbors[id]?.face ?? (east ? 0 : 8) + Math.floor(rng() * 8)
  const face = candidate === g.face ? candidate ^ 1 : candidate
  const first = pick(
    rng,
    east
      ? face < 4
        ? ['Samir', 'Abbas', 'Hisham']
        : ['Nura', 'Huda', 'Zahra']
      : face < 12
        ? ['Angelo', 'Piero', 'Jacopo']
        : ['Teresa', 'Aurelia', 'Bona'],
  )
  const name = g.neighbors[id]?.name ?? first
  const relation = pick(rng, ['cousin', 'old friend', 'neighbor'])
  g.story = { id, face, name, relation, visits: [], finds: [], repaid: [], rushDay: -1, dayOfFate: null }
}
export function patient(g) {
  const story = g.story
  const person = g.model.people[story.id]
  const state = person.state
  const support = story.visits.length
  return {
    ...story,
    state,
    home: person.home,
    support,
    available: state === 2 && support < 2 && !story.visits.includes(g.model.day),
    note:
      state === 3
        ? 'Recovered'
        : state === 4
          ? 'In memory'
          : support >= 2
            ? 'Care arranged'
            : story.visits.includes(g.model.day)
              ? 'Return tomorrow'
              : 'Needs a visit',
  }
}
export function nurse(g, i) {
  const p = patient(g)
  if (!p.available || i !== p.home) return []
  return [
    [i, 'Bring supper to ' + p.name, { bread: -1 }, 1, 'care'],
    [i, 'Keep watch with ' + p.name, { favor: 1 }, 3, 'care'],
  ]
}
export function comfort(g) {
  const p = patient(g)
  if (!p.available) return false
  g.story.visits.push(g.model.day)
  g.model.people[p.id].support = g.story.visits.length
  g.helped++
  return true
}
export function outcome(g, news) {
  const p = patient(g)
  if (p.state === 2 || p.dayOfFate !== null) return
  g.story.dayOfFate = g.model.day
  if (p.state === 3) {
    news.push(
      p.name +
        ' is up and about. ' +
        (p.support
          ? 'Two loaves arrived at your door, wrapped in a familiar cloth.'
          : 'You heard the news from the baker.'),
    )
    if (p.support) g.bread += 2
  } else news.push(p.name + ' died in the night. A clay lamp is burning on the sill.')
}
const trails = {
  damascus: [
    [-4.73, 2.38, 'between the spice stall and the rugs'],
    [1.2, -7.1, 'inside the caravan court'],
    [9.4, 2.7, 'near the bread oven'],
    [-12.31, -0.53, 'by the tree near home'],
    [-0.68, 8.46, 'in the garden south of the fountain'],
    [14.56, 1.13, 'toward the water sellers'],
    [2.57, -1.41, 'beside the fountain'],
  ],
  venice: [
    [-4.27, 0.82, 'at the market end of the bridge'],
    [-13.67, 7.81, 'on the western pier'],
    [12.76, 6.72, 'at the boat landing'],
    [-10.13, 0.71, 'in the middle of the bridge'],
    [2.71, -1.41, 'beside the well'],
    [10.57, -2.66, 'by the warehouse'],
    [-14.23, -1.49, 'on the bank near home'],
  ],
}
export function findOfDay(g) {
  const day = g.model.day
  if (g.night || g.over || day >= 7 || g.story.finds.some((f) => f.day === day)) return null
  const list = finds[g.city]
  const item = list[(g.seed + day) % list.length]
  if (g.urban) {
    const plan = plans[g.city]
    const [id, clue] = plan.clues[day],
      place = plan.stops[id]
    return { day, ...item, point: [place[1], place[2]], clue }
  }
  const [x, z, clue] = trails[g.city][day]
  return { day, ...item, point: [x, z], clue }
}
export function claim(g, keep) {
  const item = findOfDay(g)
  if (!item || g.night) return false
  const delta = keep ? item.reward : { favor: 2 }
  g.story.finds.push({ day: item.day, id: item.id, title: item.title, keep })
  for (const [key, n] of Object.entries(delta)) g[key] += n
  g.log.push([item.day, item.title + (keep ? ' · Kept' : ' · Returned'), delta])
  return delta
}
export function trace(g) {
  const item = findOfDay(g)
  if (!item) return false
  g.story.finds.push({ day: item.day, id: item.id, title: item.title, pending: true })
  return true
}

export function findRecord(g, day) {
  const record = g.story.finds.find((f) => f.day === day)
  if (!record) return
  const item = finds[g.city].find((f) => f.id === record.id)
  if (item) return { record, item, site: plans[g.city].stops[item.stop] }
}

export function resolveFind(g, day, choice) {
  const story = findRecord(g, day)
  if (
    !story?.record.pending ||
    g.over ||
    g.night ||
    g.urban?.inside != null ||
    distance(g.pos, point(story.site)) > 2
  )
    return false
  const answer = story.item.choices[choice]
  if (!answer) return false
  const [label, delta] = answer
  story.record.pending = false
  story.record.choice = choice
  for (const [key, n] of Object.entries(delta)) g[key] += n
  g.log.push([g.model.day, story.item.title + ' · ' + label, delta])
  return true
}
export function returnGift(g, i) {
  if (
    !g.met.includes(i) ||
    g.story.repaid.includes(i) ||
    g.model.people[i].state >= 4 ||
    g.model.people[i].state === 2
  )
    return
  if (!g.neighbors[i].metOn && g.neighbors[i].metOn !== 0) return
  if (g.neighbors[i].metOn >= g.model.day) return
  return [{ coin: 3 }, { bread: 2 }, { favor: 2 }][g.neighbors[i].deal]
}
export function collectGift(g, i) {
  const delta = returnGift(g, i)
  if (!delta || g.over || g.night) return false
  for (const [key, n] of Object.entries(delta)) g[key] += n
  g.log.push([g.model.day, g.neighbors[i].name + ' returned a favor', delta])
  g.story.repaid.push(i)
  return delta
}
const loads = [
  ['Dip another bolt', 'The blue comes out uneven.', 'The silk takes the color beautifully.'],
  ['Copy another page', 'A bead of ink falls on a name.', 'Every line fits on the page.'],
  ['Fill another skin', 'A seam splits.', 'The knot holds.'],
  ['Bottle another scent', 'The neck of the vial snaps.', 'The stopper fits perfectly.'],
  ['Make another crossing', 'The passenger walks away.', 'A full boat and a fair wind.'],
  ['Pack another vial', 'Glass cracks against glass.', 'Not a single scratch.'],
  ['Bake another tray', 'The crusts burn.', 'Every loaf sells.'],
  ['Mend another seam', 'The cloth tears across the grain.', 'The stitches hold.'],
]
// A paid bonus round after the ordinary wage. Drawing from a fixed bag
// means reloading a save can never reroll the result.
export function openOrders(g) {
  if (g.story.rushDay === g.model.day || g.story.orders || g.night || g.over) return false
  const rng = random(g.seed * 71 + g.model.day * 124)
  const bag = [0, 0, 1, 1, 1, 1, 1, 1]
  const draws = Array.from({ length: 4 }, () => bag.splice(Math.floor(rng() * bag.length), 1)[0])
  g.story.rushDay = g.model.day
  g.story.orders = { draws, count: 0, broken: false }
  return true
}
export function orderInfo(g) {
  const o = g.story.orders
  const [verb, loss, win] = loads[g.job]
  const n = o.count
  const prize = [{}, { coin: 1 }, { coin: 2 }, { coin: 3, favor: 1 }, { coin: 5, favor: 2 }][n]
  return {
    verb,
    prize,
    n,
    failed: o.broken,
    done: o.broken || n === 4,
    description: o.broken
      ? loss
      : n
        ? win
        : 'The stall is about to close. A few customers are still waiting.',
    left: 8 - n,
  }
}
export function press(g) {
  const o = g.story.orders
  if (!o || o.broken || o.count === 4) return false
  if (o.draws[o.count]) o.count++
  else o.broken = true
  return true
}
export function settle(g) {
  if (!g.story.orders) return false
  const { failed, prize, n } = orderInfo(g)
  const delta = failed ? {} : prize
  for (const [key, v] of Object.entries(delta)) g[key] += v
  if (n || failed)
    g.log.push([g.model.day, failed ? 'Lost the last order' : 'Filled ' + n + ' extra orders', delta])
  g.story.orders = null
  return delta
}

// Two local stories, told over three evenings. Choices on the first and
// fourth nights change what is available when the neighbors return.
export function localNight(g) {
  const a = g.story.firstNight === 0,
    b = g.story.fourthNight === 0
  const east = g.city === 'damascus'
  if (g.model.day === 0)
    return east
      ? [
          'The runaway mule',
          'Someone has tied a red thread to the bridle. The mule noses at your sleeve. You saw that same thread on a girl’s wrist at the caravan inn.',
          ['Walk it back to the inn', { favor: 2 }, 9],
          ['Leave it with the night watch', {}, 0],
        ]
      : [
          'A voice in the fog',
          'A child calls out the names of the houses, one by one. The fog is so thick you can barely see the boat. A woman has laid an oar across her knees to listen for an answer.',
          ['Take a lamp to the landing', { favor: 2 }, 9],
          ['Call out the name of your house', {}, 0],
        ]
  if (g.model.day === 3)
    return east
      ? [
          'The red thread',
          a
            ? 'The girl from the inn is back. “He knows the way home even in the dark.” Her mule stands under your window, panniers full of warm bread.'
            : 'A girl leads the missing mule down the lane. Someone found it with the watchman. She is selling the bread left over from her rounds.',
          a
            ? ['Take a share to the garden', { bread: 2, favor: 2 }, 8]
            : ['Buy the last basket', { coin: -2, bread: 3 }, 0],
          ['Ask which road she took', {}, 0],
        ]
      : [
          'A painted oar',
          a
            ? 'You know the woman by her oar. Red flowers on a yellow ground. She has brought the boat around to your landing to offer you a share in the day’s catch.'
            : 'A woman with a painted oar calls up from the landing. At last you see the face that was hidden by the fog. There is fish for sale in the bottom of her boat.',
          a
            ? ['Help divide the catch', { bread: 2, favor: 2 }, 8]
            : ['Buy enough for three meals', { coin: -2, bread: 3 }, 0],
          ['Ask who painted the flowers', {}, 0],
        ]
  if (g.model.day === 5)
    return east
      ? [
          'An empty saddle',
          b
            ? 'The mule has come alone. Its packs are empty except for a scrap of paper. You know the hand. The girl wants you to send supper to a house by the fountain.'
            : 'You hear hooves outside. The girl has lost her voice. She points to the empty baskets, then to a dark house beside the fountain.',
          [
            'Send supper to the house',
            { bread: -1, favor: b ? 4 : 2 },
            0,
            'The mule came back with an empty dish. Someone had drawn a little bird in the crumbs.',
          ],
          [
            'Give her a place to rest',
            {},
            0,
            'The girl slept on the stair. At first light you heard her whistling to the mule.',
          ],
        ]
      : [
          'The last crossing',
          b
            ? 'A child from the boat brings the painted oar. Their mother has waited all evening at the market. No one wants to make the crossing.'
            : 'You hear a child calling your house by name. A crowd has gathered by the water, haggling over the price of a crossing.',
          [
            'Pay for a boat for everyone',
            { coin: -2, favor: b ? 4 : 2 },
            0,
            'All night you could hear the knock of the painted oar against the side of the boat.',
          ],
          [
            'Light the landing from home',
            {},
            0,
            'A row of lamps appeared across the water, one by one, answering yours.',
          ],
        ]
}
export function rememberNight(g, index, line) {
  if (g.model.day === 0) g.story.firstNight = index
  if (g.model.day === 3) g.story.fourthNight = index
  if (line) g.story.postscript = line
}

const sayings = {
  Weaver:
    'Look where the blue thread ends. My sister began that piece. I’ll have to guess the rest of the pattern.',
  'Soap seller': 'Three weeks ago I had a shelf of rose soap. Now they buy the plain bars by the sack.',
  Potter: 'Two taps for a good jar. If the sound dies on the first tap, leave it where it is.',
  Cobbler:
    'My neighbor left a single shoe for mending. It’s been a week. I hope he’s walking somewhere barefoot.',
  Muleteer:
    'My lead mule dislikes the smell of cumin. I can tell you which bundles have it in them from thirty paces.',
  Scribe: 'A man paid me to write one letter three times. He wants a copy to go by each road.',
  'Fish seller': 'I found a gold ring in a mullet once. Now everyone in the house wants to clean the fish.',
  'Rope maker': 'Feel that rough spot. My father would have made me start the whole length again.',
  Porter: 'An empty crate feels heavier on the return. There’s no one left to talk to on the stairs.',
  Tailor: 'I keep a scrap of every gown I make. By now I could piece together a whole street.',
  Chandler:
    'People ask for a candle that will last the night. They want to know they’ll still see a flame at dawn.',
  'Wine seller': 'Someone comes here at daybreak and washes my cups. I’ve left a full one out for them.',
}
export const saying = (job) => sayings[job]

export function record(g, title) {
  const p = patient(g)
  return {
    name: g.name,
    face: g.face,
    city: g.city,
    seed: g.seed,
    day: g.model.day,
    job: g.job,
    title,
    survived: g.health > 0,
    promise: g.settled,
    care: p.support === 2,
    friend: p.name,
    helped: g.helped,
    met: g.met.length,
    found: g.story.finds.length + Object.keys(g.urban?.trail ?? {}).length,
    objects: [
      ...g.story.finds.filter((f) => f.id).map(({ id, choice }) => ({ id, choice })),
      ...Object.values(g.urban?.trail ?? {}).filter((t) => t.id),
    ],
  }
}
