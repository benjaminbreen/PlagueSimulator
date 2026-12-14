import { letters } from './letters.js'
import { distance } from './atlas.js'
import { finds } from './finds.js'
import { remember } from './quarter.js'

// Each letter is fictional. The object plates and museum notes are shared
// with the lost property catalogue, but the two sets of choices stay separate.
const keepsakes = {
  scent: [
    'Rose sprinkler',
    'I shook a drop on the pillow. He thought the roses had opened, even with the shutters closed.',
    'A damp thumbprint has blurred the ink.',
  ],
  elephant: [
    'Chess elephant',
    'I have your elephant. Name the square where you lost it and you may have it back.',
    'On the reverse someone has drawn a very small chessboard.',
  ],
  pens: [
    'Inlaid pen box',
    'My brother writes slowly. Please keep the lid shut until he has finished his first page.',
    'There are four reeds inside and the shaving of a fifth.',
  ],
  comb: [
    'Painted comb',
    'Do you remember how we quarrelled over whose turn it was to sit by the window? Now all I want is someone to pull my hair.',
    'A braid of red thread is caught between two teeth.',
  ],
  ewer: [
    'Raqqa ewer',
    'You said the blue would come off with washing. It is older than either of us and as blue as ever.',
    'Someone has mended the handle with wire.',
  ],
  birds: [
    'Enamelled beaker',
    'Count the birds again. The smallest is hiding behind my finger.',
    'There is a child’s drawing of a bird in the margin.',
  ],
  gold: [
    'Gold dinar',
    'I have sewn up the rent money twice. Use the green thread if you must open it again.',
    'A yellow edge glints through the stitches.',
  ],
  lenses: [
    'Reading glasses',
    'In your last letter the hand grew smaller and smaller. I have found a way to read the very last line.',
    'The two frames fold together like a pair of shears.',
  ],
  chart: [
    'Chart fragment',
    'You can keep the coast. I have cut out the bit with our island on it.',
    'A tiny red cross marks a patch of bare parchment.',
  ],
  grosso: [
    'Silver grosso',
    'The first coin we earned together. I will spend it only if you come here and make me.',
    'A circle of grey is rubbed into the paper.',
  ],
  seal: [
    'Bronze seal',
    'My hare runs left on the handle, right on the wax. Which way do you suppose he runs at night?',
    'The letter has been sealed and opened three times.',
  ],
  cup: [
    'Painted beaker',
    'I can still see the little shield through the wine. I put water in it now and the colours are quite different.',
    'A twist of straw protects the rim.',
  ],
  mirror: [
    'Ivory mirror case',
    'I tried to polish the scratches out. Now there are two of me.',
    'Two small faces stare out of a crack in the glass.',
  ],
  ring: [
    'Sapphire ring',
    'The blue stone fits my smallest finger. I have been wearing it for you on washing days.',
    'A flake of soap is lodged under the setting.',
  ],
}

export const quay = [
  [-35, -66.7],
  [-62.3, -71.55],
]
// Look for a walkable strip beyond the overlap with the climb-down prompt.
export function terrace(terrain, l) {
  for (const d of [2.65, 2.3, 2.04]) {
    for (const turn of [0, 0.45, -0.45, 0.9, -0.9, 1.3, -1.3, 1.65, -1.65]) {
      let pos,
        y = l.y
      for (let j = 1; j <= 14; j++) {
        const a = l.facing + turn
        pos = [l.end[0] + ((d * j) / 14) * Math.sin(a), l.end[1] + ((d * j) / 14) * Math.cos(a)]
        const r = terrain.surface(pos, l.id)
        if (
          r?.id !== l.id ||
          r.blocked ||
          Math.abs(r.y - y) > 0.23 ||
          Math.max(Math.abs(r.u), Math.abs(r.v)) > 2.91
        ) {
          pos = null
          break
        }
        y = r.y
      }
      if (pos) return { pos, y }
    }
  }
}
export function trails(m, g, clock) {
  const list = [],
    districts = new Set(m.lots.map((l) => l.district))
  const items = finds[g.city]
  const state = (g.urban.trail ??= {})
  const add = (type, lot, extra = {}) => {
    const index = list.length
    const item = items[(index + (g.seed % items.length)) % items.length]
    const [title, first, detail] = keepsakes[item.id]
    const variant = Math.floor(index / items.length)
    const letter = variant
      ? (letters[item.id][variant - 1] ?? 'Please ask at ' + lot.title + ' for the rest of this letter.')
      : first
    const owners = clock.residents.filter(
      (a) => a.house !== lot && a.house.field === lot.field && a.house.district === lot.district,
    )
    const candidates = owners.length ? owners : clock.residents.filter((a) => a.house.field === lot.field)
    const owner = candidates[(lot.seed + index) % candidates.length]
    const key = type + '-' + lot.id
    const t = {
      index,
      lot,
      owner,
      key,
      item: { ...item, title },
      letter,
      detail,
      type,
      district: lot.district,
      get record() {
        return state[key]
      },
      ...extra,
    }
    list.push(t)
    return t
  }
  const terrain = m.walk.terrain
  for (const district of districts) {
    const lots = m.lots.filter((h) => h.district === district)
    const front = lots[(lots[0].seed + g.seed) % lots.length]
    front.passage = add('court', front)
    const high = terrain.ladders.filter((l) => m.lots[l.id]?.district === district)
    let roof
    for (const l of high) {
      const garden = terrace(terrain, l)
      if (!garden) continue
      roof = add('roof', m.lots[l.id], { ...garden, ladder: l })
      break
    }
    if (!roof) {
      const other = lots.find((h) => h !== front) || front
      other.stash = add('cache', other)
    }
  }
  if (!m.east) add('boat', m.nearHouse(quay[0]), { district: 'The northern quay' })
  m.trails = list
  return list
}
export function claim(g, t, decision) {
  if (!t || !['sell', 'return', 'keep'].includes(decision) || t.record) return
  const record = { decision, day: g.model.day, id: t.item.id, letter: t.index, district: t.district }
  g.urban.trail[t.key] = record
  const delta = decision === 'sell' ? { coin: 2 } : decision === 'return' ? { favor: 2 } : {}
  for (const [k, v] of Object.entries(delta)) g[k] += v
  g.log.push([
    g.model.day,
    { sell: 'Sold ', keep: 'Kept ', return: 'Returned ' }[decision] + t.item.title + ' · ' + t.district,
    delta,
  ])
  if (decision === 'return') {
    const lot = t.owner.lodging || t.owner.house
    remember(g, lot, t.owner, 'brought back the ' + t.item.title.toLowerCase())
  }
  return true
}
const kindName = {
  roof: 'Roof garden',
  court: 'Hidden court',
  cache: 'Loose tile',
  boat: 'The boatman’s parcel',
}
const hints = {
  roof: 'Climb the ladder and step away from the top rung. Look for a planted pot with a ribbon.',
  court:
    'Look for a vine over a narrow door at the back of the ground floor. The folded letter is beyond the pool.',
  cache: 'A corner of painted tile lifts away from the ground floor wall. Look to the left of the entrance.',
  boat: 'Ask for a ride. On the way, look under the seat for a wrapped parcel.',
}
export function trailUI(g, w, ui) {
  const { button, show, close, hud, notify, save, plate, sourceNote } = ui
  const list = w.map.trails
  const caption = (text) => '<p class="fine">' + text + '</p>'
  const boats = list.find((t) => t.type === 'boat')
  const doors = (t) => t.owner.lodging || t.owner.house
  const home = (t) => !t.owner.alive && t.owner.house.status.host == null && t.owner.house.status.empty
  let reading = null
  function clue(t) {
    const lot = t.lot
    const text = kindName[t.type] + ' · ' + (t.type === 'boat' ? t.district : lot.title)
    return (
      '<div class="routecard"><b>' +
      text +
      '</b><small>' +
      hints[t.type] +
      '</small></div>' +
      button(
        'seek',
        t.type === 'roof'
          ? 'Go to the ladder'
          : t.type === 'boat'
            ? 'Go to the quay'
            : 'Visit the house · Explore with B',
        'wide primary',
        t.index,
      )
    )
  }
  const known = (t) =>
    t.record
      ? button(
          'revisit',
          '<span>' +
            t.item.title +
            '<small>' +
            t.district +
            ' · ' +
            { keep: 'Kept', return: 'Returned', sell: 'Sold' }[t.record.decision] +
            '</small></span>',
          'wide',
          t.index,
        )
      : ''
  function book(district) {
    const byDistance = [...list].sort((a, b) => distance(a.lot.door, g.pos) - distance(b.lot.door, g.pos))
    const areas = [...new Set(byDistance.map((t) => t.district))]
    const selected = district || areas[0]
    const notes = list.filter((t) => t.district === selected)
    const discovered = list.filter((t) => t.record).sort((a, b) => b.record.day - a.record.day)
    const row = (d) => {
      const ts = list.filter((t) => t.district === d)
      return button(
        'districtClues',
        d + ' · ' + ts.filter((t) => t.record).length + '/' + ts.length,
        '',
        ts[0].index,
      )
    }
    show(
      '<h2>Hidden places</h2>' +
        caption(
          list.filter((t) => t.record).length +
            ' of ' +
            list.length +
            ' letters found. Choose a neighborhood or ask a resident for a local clue.',
        ) +
        (boats ? button('goQuay', 'Ride the canal boat', 'wide') : '') +
        '<h3>' +
        selected +
        '</h3>' +
        notes.map((t) => known(t) || clue(t)).join('') +
        (discovered.length
          ? '<details class="objectNote"><summary>Read your letters · ' +
            discovered.length +
            '</summary>' +
            discovered.map(known).join('') +
            '</details>'
          : '') +
        '<div class="rule"></div><div class="roomslist">' +
        areas
          .filter((d) => d !== selected)
          .map(row)
          .join('') +
        '</div>',
      'housePanel',
    )
  }
  function open(t) {
    if (!t) return
    reading = t
    const r = t.record,
      owner = t.owner.name
    const recipient = t.owner.alive ? owner : owner + '’s family'
    const intro =
      t.type === 'court'
        ? 'On the stone table beyond the basin, wrapped in oiled cloth.'
        : t.type === 'roof'
          ? 'The ribbon pulls a packet from under the roots.'
          : t.type === 'boat'
            ? 'The boatman hands you a packet from under the seat.'
            : 'A sliver of tile swings out on a loop of cord.'
    show(
      plate(t.item, kindName[t.type] + ' · ' + t.district) +
        caption(intro + (t.letter === keepsakes[t.item.id][1] ? ' ' + t.detail : '')) +
        '<blockquote>“' +
        t.letter +
        '”</blockquote>' +
        caption(
          'Addressed to ' +
            owner +
            ', ' +
            t.owner.job.toLowerCase() +
            ' · ' +
            t.owner.house.title +
            ' · ' +
            t.owner.house.district,
        ) +
        (r
          ? caption(
              'Day ' +
                (r.day + 1) +
                ' · ' +
                { return: 'Returned to ' + recipient, keep: 'In your collection', sell: 'Sold for 2 coin' }[
                  r.decision
                ],
            ) + button('trails', 'All letters', 'wide')
          : (home(t)
              ? caption('There is no one left at this address.')
              : button('returnLetter', 'Bring it to ' + recipient + ' · +2 favor', 'wide primary', t.index)) +
            button('keepLetter', 'Keep with your letters', 'wide', t.index) +
            button('sellLetter', 'Sell the object · +2 coin', 'wide', t.index)) +
        sourceNote(t.item),
      'housePanel',
    )
  }
  function board(i) {
    show(
      '<h2>Along the Grand Canal</h2><p>“Keep the weight in the middle. If you hear something slide under the seat, pass it up here.”</p>' +
        button(
          'castOff',
          'Board for ' + (i ? 'the northern quay' : 'the fishmongers’ turn'),
          'wide primary',
          i,
        ) +
        caption(
          'Free passage. Press E on the water to check the seat. You can ride back from the other landing.',
        ),
      'housePanel',
    )
  }
  function action(key, i) {
    const t = list[i]
    switch (key) {
      case 'trails':
        book()
        break
      case 'districtClues':
        book(t.district)
        break
      case 'whisper':
        book(w.map.lots[i].district)
        break
      case 'revisit':
        if (t.record) open(t)
        break
      case 'goQuay':
      case 'seek': {
        close()
        if (key === 'goQuay' || t.type === 'boat') {
          const which = distance(g.pos, quay[0]) <= distance(g.pos, quay[1]) ? 0 : 1
          w.travel(quay[which], () => board(which), 'jump')
        } else if (t.type === 'roof') {
          w.travel(t.ladder.foot, null, 'jump')
          notify('Press E to climb. Follow the ribbon on the roof.')
        } else {
          w.enter(t.lot.id)
          notify(
            t.type === 'court'
              ? 'Find the vine door · B for the floor plan'
              : 'Look for a loose tile · B for the floor plan',
          )
        }
        break
      }
      case 'castOff':
        close()
        w.sail(i)
        break
      case 'returnLetter':
      case 'keepLetter':
      case 'sellLetter': {
        const decision = key === 'returnLetter' ? 'return' : key === 'keepLetter' ? 'keep' : 'sell'
        if (reading !== t || (decision === 'return' && home(t)) || !claim(g, t, decision)) break
        reading = null
        close()
        if (decision === 'return') w.enter(doors(t).id)
        save()
        hud()
        notify(
          decision === 'return'
            ? 'The household will remember this. +2 favor'
            : decision === 'keep'
              ? 'Added to your letters in the journal.'
              : 'Sold for 2 coin.',
        )
        break
      }
      default:
        return false
    }
    return true
  }
  return { action, open, board, book, boats }
}
