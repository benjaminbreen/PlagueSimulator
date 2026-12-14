import { dawnReport } from './rounds.js'
import { identity } from './routines.js'
import { introduce, nurse, comfort, outcome, returnGift, localNight, rememberNight, saying } from './story.js'
import { random, pick, rate, step, population } from './simulation.js'

export const places = (city) =>
  city === 'damascus'
    ? ['Home', 'Caravan inn', 'Spice souk', 'Bread oven', 'Apothecary', 'Water sellers']
    : ['Home', 'Warehouse', 'Fish market', 'Bread oven', 'Apothecary', 'Landing']
export const placeIcons = ['home', 'box', 'market', 'bread', 'flask', 'waves']
export const hours = ['Morning', 'Noon', 'Dusk']
const names = [
  [
    'Hasan',
    'Khalil',
    'Yusuf',
    'Isma’il',
    'Ahmad',
    'Salim',
    'Nasir',
    'Dawud',
    'Ali',
    'Musa',
    'Umar',
    'Ibrahim',
    'Faraj',
    'Harun',
  ],
  [
    'Maryam',
    'Aisha',
    'Layla',
    'Zaynab',
    'Fatima',
    'Salma',
    'Hind',
    'Shams',
    'Safiya',
    'Khadija',
    'Ruqayya',
    'Asma',
    'Sarah',
    'Jamila',
  ],
  [
    'Pietro',
    'Niccolò',
    'Marco',
    'Andrea',
    'Giacomo',
    'Domenico',
    'Tommaso',
    'Luca',
    'Matteo',
    'Paolo',
    'Alvise',
    'Giovanni',
    'Filippo',
    'Giusto',
  ],
  [
    'Lucia',
    'Elena',
    'Caterina',
    'Agnese',
    'Marina',
    'Chiara',
    'Isabetta',
    'Bianca',
    'Rosa',
    'Francesca',
    'Beatrice',
    'Anna',
    'Antonia',
    'Giovanna',
  ],
]
// A commission has a chain of steps and two irrevocable ways to settle it.
// Each entry lists the place, action, resource change and crowd level.
export const trades = [
  {
    job: 'Silk dyer',
    tool: 'An indigo-stained apron',
    perk: 'Your dyed cloth earns 2 extra coins at the souk.',
    work: 2,
    title: 'A wedding in blue',
    intro:
      'Your cousin has put off her wedding twice. Now her mother lies sick, and she asks to be married at the bedside. You promised her a length of blue silk.',
    tasks: [
      [1, 'Collect the raw silk', { coin: -3 }, 1],
      [5, 'Hire the rinsing trough', { favor: -1 }, 1],
      [2, 'Buy a cake of indigo', { coin: -4 }, 2],
      [0, 'Dip and dry the silk', {}, 0],
    ],
    choice:
      'The bride asks for a second length to hang between the beds. Your finest piece is already promised to a merchant.',
    endings: [
      [
        0,
        'Give her both lengths',
        { coin: -3, favor: 4 },
        0,
        'Two lengths of blue silk moved in the breeze as your cousin took her vows.',
      ],
      [
        2,
        'Sell the second length',
        { coin: 6 },
        2,
        'The merchant paid in full. Your cousin wore her blue silk until the cuffs went white.',
      ],
    ],
  },
  {
    job: 'Copyist',
    tool: 'A pen case of olive wood',
    perk: 'Your letters earn 2 extra coins at the inn.',
    work: 1,
    title: 'The names in the margin',
    intro:
      'A teacher has died without paying his pupils. They say he wrote what he owed them in the margins of a book. The book is about to leave by caravan.',
    tasks: [
      [1, 'Trace the book to a dealer', { favor: -1 }, 2],
      [2, 'Redeem the book', { coin: -5 }, 1],
      [4, 'Buy ink and paper', { coin: -2 }, 1],
      [0, 'Copy the list of debts', {}, 0],
    ],
    choice: 'One name has been scratched out. The dealer offers silver to leave it out of your copy too.',
    endings: [
      [
        3,
        'Find witnesses for the last pupil',
        { favor: -2 },
        2,
        'Three bakers remembered the pupil. In the new copy all twelve names are legible.',
      ],
      [
        1,
        'Deliver the shorter list',
        { coin: 5 },
        1,
        'Eleven pupils took their wages. A single line of your copy is still blank.',
      ],
    ],
  },
  {
    job: 'Water carrier',
    tool: 'A patched leather waterskin',
    perk: 'Two extra coins for each round at the water sellers.',
    work: 5,
    title: 'The locked courtyard',
    intro:
      'No one has come out of your old courtyard for two mornings. Then a small voice calls your name from an upper window. Their cistern has run dry.',
    tasks: [
      [5, 'Borrow a second skin', { favor: -1 }, 1],
      [2, 'Buy rope and a pulley', { coin: -4 }, 2],
      [3, 'Pack bread for the courtyard', { bread: -2 }, 1],
      [5, 'Fill both skins', {}, 1],
    ],
    choice: 'The rope barely reaches the window. A neighbor offers a ladder, if you will pay for the risk.',
    endings: [
      [
        0,
        'Pay for the ladder',
        { coin: -5, favor: 3 },
        0,
        'By dawn a line of full jars stood along the upper gallery.',
      ],
      [
        0,
        'Carry the skins up yourself',
        { favor: 4 },
        3,
        'You knew every stair by heart. Behind the door, six hands reached for the first skin.',
      ],
    ],
  },
  {
    job: 'Perfumer',
    tool: 'A stoppered rosewater flask',
    perk: 'Your scents earn 2 extra coins at the apothecary.',
    work: 4,
    title: 'The last roses',
    intro:
      'Your sister’s stall has gone quiet. A chest of rose petals waits at the inn. If you can save the batch, she can keep her place in the market.',
    tasks: [
      [1, 'Claim the chest', { coin: -3 }, 2],
      [5, 'Wash the still', {}, 1],
      [4, 'Borrow a copper coil', { favor: -2 }, 2],
      [3, 'Hire the coals overnight', { coin: -4 }, 1],
    ],
    choice:
      'A steward wants the entire batch. Your sister has promised half of it to the women washing the dead.',
    endings: [
      [
        2,
        'Keep your sister’s promise',
        { favor: 4 },
        2,
        'Half the little bottles went to the washers. The rest paid the stall rent.',
      ],
      [
        1,
        'Take the steward’s offer',
        { coin: 8, favor: -1 },
        1,
        'Your sister can keep her stall for another season. The washers have stopped coming by.',
      ],
    ],
  },
  {
    job: 'Boat hand',
    tool: 'A coil of hemp line',
    perk: 'Your crossings earn 2 extra coins at the landing.',
    work: 5,
    title: 'The empty berth',
    intro:
      'Your brother went out with the tide and never returned. His boat came back this morning with a torn line and a child’s shoe under the thwart.',
    tasks: [
      [5, 'Examine the mooring line', {}, 1],
      [2, 'Find the owner of the shoe', { favor: -2 }, 2],
      [1, 'Buy back the missing oars', { coin: -5 }, 1],
      [3, 'Pack food for the crossing', { bread: -2 }, 1],
    ],
    choice:
      'A fisher has seen your brother on a mudbank with a stranded family. There is room for three in your boat.',
    endings: [
      [
        5,
        'Hire a second boat',
        { coin: -6, favor: 4 },
        1,
        'Two boats came home laden to the gunwales. The child left both shoes in yours.',
      ],
      [
        5,
        'Make the crossing twice',
        { health: -1, favor: 3 },
        2,
        'You rowed until both palms split. At daybreak your brother took the oars.',
      ],
    ],
  },
  {
    job: 'Glass seller',
    tool: 'A blue glass bead',
    perk: 'Your wares earn 2 extra coins at the fish market.',
    work: 2,
    title: 'The blue ampoules',
    intro:
      'Your father sold his last crate of vials twice, once to a spice broker and once to the apothecary. Now he is too sick to leave his room.',
    tasks: [
      [1, 'Inspect the cracked crate', {}, 1],
      [2, 'Buy straw for packing', { coin: -2 }, 2],
      [5, 'Call in a favor with a boatman', { favor: -1 }, 1],
      [0, 'Salvage the unbroken vials', {}, 0],
    ],
    choice: 'You have enough blue glass to fill one order. The broker taps a coin against the counter.',
    endings: [
      [
        4,
        'Supply the apothecary',
        { coin: -4, favor: 5 },
        2,
        'By evening every shelf held a blue bottle. Your father heard about it before you came home.',
      ],
      [
        1,
        'Honor the first sale',
        { coin: 6 },
        1,
        'The broker paid in silver. Your father hid it beneath a loose floorboard.',
      ],
    ],
  },
  {
    job: 'Bread seller',
    tool: 'A flour-dusted basket',
    perk: 'The baker gives you 2 extra loaves when you work.',
    work: 3,
    title: 'A loaf at every door',
    intro:
      'The baker across the canal has died. His widow slips you a tally of families who bought on credit. She wants one last round for them.',
    tasks: [
      [1, 'Buy the widow’s flour', { coin: -5 }, 2],
      [3, 'Reserve the first oven', { favor: -2 }, 1],
      [0, 'Knead through the quiet hours', {}, 0],
      [3, 'Set six loaves aside', { bread: -6 }, 2],
    ],
    choice:
      'The boatman wants payment in bread. You can walk the long way through the crowd or pay him in silver.',
    endings: [
      [
        5,
        'Buy the crossing',
        { coin: -4, favor: 3 },
        1,
        'You left a loaf at every door. The widow kept the tally as a receipt.',
      ],
      [
        2,
        'Walk the market route',
        { favor: 4 },
        3,
        'Six doors opened a crack. At the last one, someone slipped a warm apple into your palm.',
      ],
    ],
  },
  {
    job: 'Sail mender',
    tool: 'A bronze sail needle',
    perk: 'Repair jobs earn 2 extra coins at the warehouse.',
    work: 1,
    title: 'A roof of canvas',
    intro:
      'Your aunt has taken in three families since the earthquake. Each time it rains they crowd into the only dry room. An old sail might cover the hole.',
    tasks: [
      [5, 'Measure the discarded sail', {}, 1],
      [1, 'Bid on the sailcloth', { coin: -5 }, 2],
      [2, 'Trade a favor for waxed thread', { favor: -2 }, 1],
      [0, 'Sew the torn seams', {}, 0],
    ],
    choice:
      'Wind comes up off the lagoon. The sail needs a second pair of hands, or every stone you can lift.',
    endings: [
      [
        1,
        'Hire two porters',
        { coin: -4, favor: 3 },
        1,
        'The canvas held through the night. By morning someone had drawn a window on it in charcoal.',
      ],
      [
        0,
        'Haul up the stones',
        { health: -1, favor: 3 },
        0,
        'You slept under the new roof, waking once to the sound of rain sliding off it.',
      ],
    ],
  },
]
export function rollLife(city, seed) {
  const r = random(seed),
    east = city === 'damascus',
    base = east ? 0 : 8
  const face = base + Math.floor(r() * 8),
    job = (east ? 0 : 4) + Math.floor(r() * 4)
  const age = [20, 29, 40, 54][face % 4] + Math.floor(r() * 8)
  const used = new Set()
  function name(f) {
    const options = names[Math.floor(f / 4)].filter((n) => !used.has(n))
    const first = pick(r, options)
    used.add(first)
    return first
  }
  const first = name(face)
  const father = pick(
    r,
    names[base / 4].filter((n) => n !== first),
  )
  const full = first + (east ? (face % 8 < 4 ? ' ibn ' : ' bint ') : ' di ') + father
  const neighbors = Array.from({ length: 18 }, (_, i) => {
    const f = base + ((i + face + 1) % 8)
    return {
      name: name(f),
      face: f,
      job: pick(
        r,
        east
          ? ['Weaver', 'Soap seller', 'Potter', 'Cobbler', 'Muleteer', 'Scribe']
          : ['Fish seller', 'Rope maker', 'Porter', 'Tailor', 'Chandler', 'Wine seller'],
      ),
      line: Math.floor(r() * 6),
      deal: i % 3,
    }
  })
  const origin = pick(r, [
    ['The rent is paid, but the cupboard is bare.', 7, 0, 1],
    ['You fed the neighbors last winter. They remember.', 2, 2, 3],
    ['A cousin has sent you a sack of loaves.', 3, 4, 0],
    ['You sold a bronze lamp this morning.', 6, 2, 0],
  ])
  const game = {
    city,
    seed,
    face,
    age,
    name: full,
    job,
    neighbors,
    origin: origin[0],
    coin: origin[1],
    bread: origin[2],
    favor: origin[3],
    health: 5,
    fever: 0,
    immune: false,
    risk: 0,
    stage: 0,
    settled: '',
    hour: 0,
    pos: east ? [-2.6, 3.68] : [-6.87, 2.53],
    night: false,
    over: false,
    calls: [],
    log: [],
    model: population(city, seed),
    met: [],
    relief: [],
    helped: 0,
    twist: Math.floor(r() * 4),
  }
  introduce(game)
  return game
}
export const quest = (g) => trades[g.job]
export const nextTasks = (g) =>
  g.settled ? [] : g.stage < quest(g).tasks.length ? [quest(g).tasks[g.stage]] : quest(g).endings
export const crowd = (g, i) => rate(g.model.history.at(-1).zones[i])
export const labels = { coin: 'coin', bread: 'bread', health: 'health', favor: 'favor' }
export const can = (g, cost) => Object.entries(cost).every(([k, n]) => g[k] + n >= (k === 'health' ? 1 : 0))
export function apply(g, cost) {
  for (let [k, n] of Object.entries(cost)) g[k] = Math.min(k === 'health' ? 5 : Infinity, g[k] + n)
}
export function risk(g, place, level) {
  if (g.immune || g.fever || !level) return 0
  return Math.min(75, Math.round(level * (3 + crowd(g, place) * 39)))
}
export function work(g, i) {
  const jobs =
    g.city === 'damascus'
      ? ['', 'Unload a caravan', 'Tend a spice stall', 'Help at the oven', 'Grind aromatics', 'Carry water']
      : ['', 'Unload grain', 'Sort the catch', 'Help at the oven', 'Grind aromatics', 'Ferry passengers']
  const bonus = quest(g).work === i
  return [
    i,
    bonus ? 'Work as ' + quest(g).job.toLowerCase() : jobs[i],
    i === 3 ? { bread: bonus ? 4 : 2 } : { coin: (i === 1 || i === 2 ? 4 : 2) + (bonus ? 2 : 0) },
    i === 1 || i === 2 ? 2 : 1,
    bonus ? 'trade' : 'work',
  ]
}
export function actions(g, i) {
  const tasks = nextTasks(g)
    .filter((t) => t[0] === i)
    .map((t) => [...t, 'quest'])
  const call = letter(g)
  if (call?.place === i) tasks.push(careTask(call))
  const other = [
    [
      [0, 'Rest at home', { health: 1 }, 0],
      [0, 'Invite a neighbor to supper', { bread: -1, favor: 2 }, 1],
    ],
    [work(g, 1), [1, 'Distribute supplies', { coin: -2, favor: 2 }, 2, 'relief']],
    [work(g, 2), [2, 'Buy three loaves', { coin: -4, bread: 3 }, 2]],
    [work(g, 3), [3, 'Buy four loaves', { coin: -4, bread: 4 }, 1]],
    [
      work(g, 4),
      [4, 'Pay for a quiet bed', { coin: -3, health: 2 }, 0],
      [4, 'Sit with the sick', { favor: 3 }, 3, 'relief'],
    ],
    [work(g, 5), [5, 'Bring water to the sick', { favor: 2 }, 2, 'relief']],
  ][i].filter((a) => !(a[2].health && g.health === 5) && !(a[4] === 'relief' && g.relief.includes(i)))
  return [...tasks, ...other, ...nurse(g, i)]
}
export function neighbor(g, i) {
  const p = g.neighbors[i],
    sick = g.model.people[i].state === 2
  const lines = [
    'I put two bowls out this morning. It took me a moment to remember why I only needed one.',
    'Did you hear them at dawn? Someone was singing on the roof. We all came out to listen.',
    'I have taken the shutters off the shop. My brother says a closed door makes people talk.',
    'My cousin writes that the roads are empty. I wish I knew how his letter got here.',
    'I keep the scales on the counter even when there’s nothing left to weigh.',
    g.city === 'damascus'
      ? 'They say the whole city will go out to pray. Even my father is lacing up his shoes.'
      : 'My mother still sleeps in the boat. She says she can feel the ground shaking under her bed.',
  ]
  const topic = returnGift(g, i)
    ? 'It’s good you came. I set something aside for you.'
    : g.met.includes(i)
      ? sick
        ? 'I heard you at the door. Sit with me a little while.'
        : g.story.repaid.includes(i)
          ? 'Come by again when this is over. There will be a place for you at our table.'
          : 'Let me return the favor tomorrow. I know where to find you.'
      : sick
        ? 'I cannot manage the stairs today. Would you take a loaf up to my room?'
        : g.model.day % 2 === 0
          ? saying(p.job)
          : lines[(p.line + g.model.day) % lines.length]
  const deal = sick
    ? ['Share a loaf', { bread: -1, favor: 4 }, 3]
    : [
        ['Share a loaf', { bread: -1, favor: 3 }, 1],
        ['Call in a favor', { favor: -1, coin: 4 }, 1],
        ['Buy two loaves', { coin: -1, bread: 2 }, 1],
      ][p.deal]
  return { topic, list: g.met.includes(i) ? [] : [[g.model.people[i].home, ...deal, 'friend', i]] }
}
export function act(g, option) {
  if (!option || g.over || g.night || g.story.orders || !can(g, option[2])) return false
  const [place, label, delta, level, flag, id] = option
  if (flag === 'care' && !comfort(g)) return false
  if (flag === 'friend' && g.met.includes(id)) return false
  apply(g, delta)
  g.risk = Math.round(100 - (100 - g.risk) * (1 - risk(g, place, level) / 100))
  if (option.at(-1) === 'quest') {
    if (g.stage === quest(g).tasks.length) {
      g.settled = flag
      g.settledDay = g.model.day
    }
    g.stage++
  } else if (flag === 'household') {
    g.calls.push(id)
    g.helped++
    g.relief.push(place)
  } else if (flag === 'friend') {
    g.met.push(id)
    g.neighbors[id].metOn = g.model.day
  } else if (flag === 'relief') {
    g.relief.push(place)
    g.helped++
  }
  g.log.push([g.model.day, label, delta])
  g.hour++
  if (g.hour >= 3) g.night = true
  return true
}
const events = [
  [
    'A knock at the door',
    'A stranger offers silver for a place to sleep on your floor.',
    ['Make up a bed', { coin: 4 }, 18],
    ['Keep the door shut', {}, 0],
  ],
  [
    'A cold hearth',
    'The family next door has eaten nothing since yesterday.',
    ['Share your supper', { bread: -1, favor: 3 }, 0],
    ['Save the loaf', {}, 0],
  ],
  [
    'The night watch',
    'A watchman asks you to finish his round. He has been on his feet since dawn.',
    ['Take the lantern', { health: -1, coin: 5 }, 0],
    ['Send him on', {}, 0],
  ],
  [
    'An old debt',
    'A friend has saved you a sack of bread. He asks you to forget what he owes you.',
    ['Forgive the debt', { favor: -1, bread: 3 }, 0],
    ['Collect the silver', { coin: 2 }, 0],
  ],
  [
    'The empty shop',
    'Your landlord has gone. A basket of coins sits by the scales.',
    ['Take a handful', { coin: 5, favor: -2 }, 0],
    ['Stand guard', { favor: 2 }, 10],
  ],
  [
    'Lamplight',
    'You hear a song you know. Friends have gathered for the first time in weeks.',
    ['Sing until midnight', { health: 2, favor: 1 }, 20],
    ['Listen from the window', {}, 0],
  ],
  [
    'One last request',
    'A messenger needs a guide across the quarter before the gates close.',
    ['Go along', { favor: 3 }, 15],
    ['Stay with your household', {}, 0],
  ],
]
export function nightEvent(g) {
  return localNight(g) ?? events[(g.model.day + g.twist) % events.length]
}
export function night(g, index) {
  if (!g.night || g.over) return
  const [label, cost, extra, line] = nightEvent(g)[index + 2]
  if (!can(g, cost)) return
  rememberNight(g, index, line)
  apply(g, cost)
  g.log.push([g.model.day, label, cost])
  const updates = line ? [line] : []
  if (g.urban?.supper?.day === g.model.day) {
    updates.push('You ate at ' + g.urban.supper.name + ' and kept your bread.')
  } else if (g.bread) {
    g.bread--
    updates.push('You ate a loaf.')
  } else {
    g.health -= 2
    updates.push('No supper. You lost 2 health.')
  }
  if (g.fever) {
    g.fever--
    g.health--
    if (!g.fever) {
      g.immune = true
      updates.push('The fever broke. You lost 1 health.')
    } else updates.push('The fever cost you 1 health.')
  } else if (!g.immune && random(g.seed * 23 + g.model.day)() * 100 < Math.min(100, g.risk + extra)) {
    g.fever = 3
    g.health -= 2
    updates.push('Fever took 2 health. You will lose 1 each of the next three nights. Rest when you can.')
  }
  const before = g.model.history.at(-1).counts
  const call = g.settledDay === g.model.day ? null : letter(g)
  if (call) g.calls.push({ ...call, missed: true })
  const prev = g.calls.map((c) => g.model.people[c.id].state)
  step(g.model, g.relief)
  outcome(g, updates)
  dawnReport(g, updates)
  g.calls.forEach((c, i) => {
    const state = g.model.people[c.id].state
    if (state !== prev[i]) updates.push(c.name + (state === 3 ? ' has recovered.' : ' died in the night.'))
  })
  const after = g.model.history.at(-1).counts
  updates.push('In the quarter, ' + after[2] + ' are ill and ' + (after[4] - before[4]) + ' died overnight.')
  g.health = Math.max(g.health, 0)
  g.log.push([g.model.day - 1, updates.join(' '), {}])
  g.over = !g.health || g.model.day === 7
  g.night = false
  g.relief = []
  g.risk = 0
  g.hour = 0
  return updates
}

// Once the commission is settled, a household from the running model can
// request help each day. Its members keep their identities after the visit.
const needs = [
  [
    'Bring two loaves',
    { bread: -2 },
    'The little ones have been eating the crusts we put aside for the hens. We have no one to stand in line.',
  ],
  [
    'Pay a porter',
    { coin: -4 },
    'My father has lain upstairs for three days. The neighbors will lend us a litter if we can pay someone to carry it.',
  ],
  [
    'Find two volunteers',
    { favor: -2 },
    'My sister has sat by the bed every night. I found her asleep on the stairs. Can you find someone to take her place?',
  ],
  [
    'Supply clean linen',
    { coin: -3 },
    'We have cut up the tablecloth and every good shift in the house. Even the saddle bags are empty.',
  ],
  ['Prepare a meal', { bread: -2 }, 'There are five of us in this room. I can smell the oven from here.'],
  [
    'Hire a messenger',
    { coin: -3 },
    'My son is away and I need to send for him. The messengers have doubled their price.',
  ],
  [
    'Gather the neighbors',
    { favor: -3 },
    'The shutters are still closed. I have a key, but I cannot bring myself to go in alone.',
  ],
]
export function letter(g) {
  if (!g.settled || g.over || g.calls.at(-1)?.day === g.model.day) return
  const people = g.model.people
  const r = random(g.seed + 525 * g.model.day)
  const cases = []
  for (let i = 0; i < people.length; i++)
    if (people[i].state === 2 && !people[i].support && i !== g.story.id && !g.calls.some((c) => c.id === i))
      cases.push(i)
  if (!cases.length) return
  const id = pick(r, cases)
  const { face, name } = identity(g, id)
  const [label, cost, story] = needs[(g.model.day + g.twist) % needs.length]
  return { day: g.model.day, id, name, face, story, place: people[id].home, label, cost }
}
export const careTask = (c) => [c.place, c.label, c.cost, 2, 'household', c]
