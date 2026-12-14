import { random } from './simulation.js'
import { navigation } from './floorplan.js'
import { stock, hasShop } from './trades.js'

// Plans are read from the street towards the back, in pairs across the passage.
// The last pair of strings gives the activities on the residential storey.
export const buildings = {
  garden: ['The hidden court', 'bench bench herb fruit', 'bench bench herb fruit'],
  weaver: ['Weaver’s courtyard', 'counter loom kitchen bench', 'bed chest study bed', 'silk'],
  merchant: ['Cloth merchant’s house', 'counter tally cargo loom', 'study bench chest bed', 'silk'],
  palace: ['Merchant palace', 'tally bench cargo chest', 'bench study bed chest', 'silk'],
  gallery: ['Jayrun galleries', 'counter loom counter chest', 'glass study counter bookcase', 'silk'],
  scents: ['Perfumer’s house', 'counter still herb kitchen', 'bed bench study chest', 'perfume'],
  apothecary: ['Apothecary', 'counter herb still bookcase', 'study chest bed kitchen', 'perfume'],
  lodging: ['Shared lodging', 'bench kitchen bed chest', 'bed study chest bed'],
  courtyard: ['Courtyard house', 'bench chest kitchen loom', 'study bed chest bed'],
  scribe: ['Copyist’s workshop', 'counter study bookcase chest', 'bench study bed kitchen', 'book'],
  bakery: ['Bakehouse', 'counter flour oven kitchen', 'bed chest bench study', 'bread'],
  produce: ['Greengrocer', 'counter fruit kitchen cargo', 'chest bed study bench', 'fruit'],
  glass: ['Glass merchant’s shop', 'counter glass cargo tally', 'bench study chest bed', 'flask'],
  pots: ['Pot seller’s house', 'counter pots wheel kitchen', 'chest bed bench study', 'jug'],
  copper: ['Coppersmith', 'counter metal chest tally', 'chest bed kitchen bench', 'bowl'],
  candles: ['Chandler’s workshop', 'counter wax cargo kitchen', 'chest bed bench study', 'candle'],
  warehouse: ['Warehouse', 'cargo tally chest cargo', 'tally cargo chest study'],
  khan: ['Caravan inn', 'tally cargo kitchen cargo', 'bed chest bed bench'],
  fondaco: ['Fondaco dei Tedeschi', 'tally cargo chest cargo', 'study bed bench bed'],
  mosque: ['Great Mosque', 'mat bookcase mat niche', 'mat study mat bookcase'],
  church: ['Parish church', 'font candlebank lectern altar', 'lectern chest study bench'],
  hospital: ['Nur al-Din hospital', 'herb bed bed bookcase', 'study bed herb bed'],
  school: ['Madrasa', 'mat study bookcase niche', 'bed study mat bed'],
  bath: ['Bathhouse', 'chest bench basin basin', 'bench chest basin bench'],
  citadel: ['Citadel audience hall', 'tally bench study chest', 'chest bed bookcase bench'],
  exchange: ['Exchange loggia', 'tally bench chest study', 'tally bench bookcase chest'],
  fish: ['Fishmonger', 'counter catch tally cargo', 'bed kitchen bench chest', 'fish'],
  farm: ['Garden cottage', 'fruit kitchen chest bed', 'bench bed study chest'],
  mill: ['Mill house', 'flour mill cargo kitchen', 'bed chest bench bed'],
  press: ['Wine press', 'fruit press cargo tally', 'bed kitchen chest bench'],
}
export const sites = (east) =>
  east
    ? {
        1: 'khan',
        2: 'scents',
        3: 'bakery',
        4: 'apothecary',
        6: 'mosque',
        7: 'citadel',
        8: 'hospital',
        14: 'produce',
        17: 'gallery',
        21: 'mill',
      }
    : {
        1: 'warehouse',
        2: 'fish',
        3: 'bakery',
        4: 'apothecary',
        7: 'church',
        9: 'church',
        10: 'church',
        11: 'fondaco',
        12: 'church',
        14: 'exchange',
        15: 'merchant',
        20: 'press',
      }
export function buildingType(lot, east) {
  if (lot.homeTrade) return lot.homeTrade
  if (lot.field) return lot.seed % 3 ? 'farm' : east ? 'mill' : 'press'
  if (!hasShop(lot))
    return (
      east
        ? ['lodging', 'school', 'courtyard', 'bath', 'courtyard']
        : ['lodging', 'palace', 'lodging', 'warehouse', 'palace']
    )[lot.seed % 5]
  return (
    {
      cloth: east ? 'weaver' : 'merchant',
      spice: 'scents',
      paper: 'scribe',
      bread: 'bakery',
      pots: 'pots',
      glass: 'glass',
      copper: 'copper',
      fruit: 'produce',
      candles: 'candles',
      cargo: east ? 'khan' : 'warehouse',
    }[stock(lot)] || 'lodging'
  )
}
export const stationNames = {
  loom: 'Treadle loom',
  study: 'Writing desk',
  bookcase: 'Book press',
  chest: 'Carved chest',
  bench: 'Reception',
  cargo: 'Bales and crates',
  counter: 'Shop counter',
  kitchen: 'Bread board',
  bed: 'Sleeping chamber',
  still: 'Scent workshop',
  herb: 'Mortar and herbs',
  tally: 'Counting table',
  glass: 'Glass cups',
  flour: 'Flour sacks',
  oven: 'Bread oven',
  fruit: 'Fruit stand',
  wheel: 'Potter’s wheel',
  pots: 'Earthenware',
  metal: 'Copper bench',
  wax: 'Wax and wicks',
  mat: 'Prayer carpet',
  niche: 'Mihrab',
  font: 'Baptismal font',
  lectern: 'Lectern',
  altar: 'Altar',
  candlebank: 'Votive lights',
  basin: 'Warm basin',
  mill: 'Millstones',
  press: 'Press',
  catch: 'Fish board',
  stairs: 'Stairs',
  window: 'Wooden shutters',
  exit: 'Street door',
  canal: 'Water gate',
  pool: 'Courtyard basin',
}
export const articles = {
  // name, cost, size, mass, impact speed
  bread: ['Round loaf', 1, [0.46, 0.19, 0.41], 0.5],
  perfume: ['Rose perfume', 3, [0.23, 0.45, 0.23], 0.4, 3.2],
  flask: ['Blue glass flask', 2, [0.24, 0.5, 0.24], 0.35, 3.1],
  jug: ['Glazed jug', 2, [0.36, 0.53, 0.36], 1.1, 4.1],
  book: ['Bound volume', 3, [0.45, 0.13, 0.34], 1],
  silk: ['Folded silk', 3, [0.55, 0.19, 0.39], 0.66],
  fruit: ['Fresh fruit', 1, [0.19, 0.2, 0.19], 0.25],
  bowl: ['Copper bowl', 2, [0.4, 0.18, 0.4], 0.7],
  candle: ['Beeswax taper', 1, [0.12, 0.38, 0.12], 0.12],
  fish: ['Salt fish', 1, [0.49, 0.15, 0.21], 0.4],
}
const contents = {
  still: 'perfume flask',
  kitchen: 'bread jug fruit',
  study: 'book candle',
  herb: 'perfume bowl',
  glass: 'flask jug perfume',
  tally: 'book bowl',
  fruit: 'fruit fruit fruit',
  pots: 'jug bowl jug',
  wax: 'candle candle',
  metal: 'bowl jug',
  catch: 'fish fish',
  chest: 'silk',
  bench: 'jug bowl',
  lectern: 'book',
}
const dimensions = {
  counter: [3.1, 1, 1],
  bench: [2.9, 0.63, 1],
  bed: [2.38, 0.67, 2.15],
  mat: [2.75, 0.06, 2.1],
  loom: [2.5, 2.38, 1.64],
  pool: [2, 0.62, 2],
  basin: [2.2, 0.65, 2.2],
  stairs: [1.72, 3, 3.54],
  cargo: [2.65, 1.57, 1.7],
  oven: [2.37, 2.22, 1.85],
  wheel: [1.4, 1.12, 1.4],
  mill: [2.1, 1.55, 1.9],
  press: [2, 2.55, 1.8],
  chest: [2, 0.84, 1],
  niche: [2, 3.45, 0.65],
  bookcase: [2.65, 2.54, 0.62],
  font: [1.23, 1.25, 1.23],
  altar: [2.65, 1.15, 1.18],
}
export function buildingPlan(lot, east, kind = buildingType(lot, east), level = 0) {
  const [layout, lower, upper, goods] = buildings[kind]
  const rand = random(lot.seed + 331)
  const temple = ['church', 'mosque', 'exchange'].includes(kind)
  const grand =
    temple || ['khan', 'palace', 'gallery', 'fondaco', 'hospital', 'citadel', 'school'].includes(kind)
  const count =
    temple || kind === 'bath' || kind === 'garden'
      ? 1
      : kind === 'gallery'
        ? 2
        : Math.max(kind === 'farm' ? 1 : 2, Math.min(4, lot.floors))
  const floor = Math.min(count - 1, Math.max(0, Math.floor(level) || 0))
  const roof = east && floor === count - 1 && floor >= 2 && !grand
  const court =
    kind === 'garden' || (east && !floor && !temple && !['lodging', 'mill', 'bath'].includes(kind))
  const canal = !east && !floor && ['merchant', 'palace', 'warehouse', 'fondaco'].includes(kind)
  const modest = ['lodging', 'farm', 'mill', 'press'].includes(kind)
  const w = (grand ? 11.3 : modest ? 8.69 : 9.28) + (lot.w - 5) * 0.28 + rand() * 0.54
  const h = (grand ? 8.95 : 7.76) + rand() * 0.72
  const axis = (rand() - 0.5) * 1.05,
    split = (rand() - 0.5) * 1.5
  const lane = grand ? 3.7 : court ? 3 : modest ? 1.68 : 2.28
  const boxes = [],
    walls = [],
    arches = [],
    stations = [],
    items = [],
    zones = []
  const entry = [axis, h - 0.65],
    spawn = [axis, h - 2.04]
  const stairX = w - 1.44
  const roomKinds = (
    roof
      ? 'bench fruit chest loom'
      : floor > 1 && kind !== 'gallery'
        ? 'chest bed study kitchen'
        : floor
          ? upper
          : lower
  ).split(' ')
  if (rand() < 0.5 && !temple) [roomKinds[2], roomKinds[3]] = [roomKinds[3], roomKinds[2]]
  function wall(x, z, u, d) {
    const block = { x, z, u, d, wall: true, v: 4.42 }
    boxes.push(block)
    walls.push(block)
  }
  function station(type, x, z, zone, dim = dimensions[type] || [2.43, 0.94, 1.1], fixed = true) {
    const [u, v, d] = dim
    const a = { id: stations.length, type, x, z, u, v, d, zone, label: stationNames[type] }
    if (type === 'counter')
      a.goods = kind === 'gallery' ? (floor ? (zone ? 'book' : 'flask') : 'silk') : goods
    stations.push(a)
    if (fixed && type !== 'mat') boxes.push(a)
    const list = (contents[type] || '').split(' ').filter(Boolean)
    list.forEach((k, i) =>
      items.push({
        key: 's' + a.id + '-' + i,
        kind: k,
        x: x + (i - (list.length - 1) / 2) * 0.72,
        y: v + articles[k][2][1] / 2 + 0.015,
        z,
        station: a.id,
      }),
    )
    return a
  }
  for (const side of [-1, 1]) {
    const edge = axis + side * lane,
      width = w - side * edge
    const mid = edge + side * width * 0.5
    const open = grand || court || roof || (floor && kind === 'merchant')
    if (!roof) {
      if (
        !temple &&
        !(side === -1 && (modest || kind === 'warehouse' || (kind === 'palace' && floor === 1)))
      ) {
        const gap = 1.32
        for (const k of [-1, 1]) wall(mid + k * (width * 0.25 + gap / 2), split, width * 0.5 - gap, 0.26)
        arches.push({ x: mid, z: split, r: gap, a: 0 })
      }
      for (const s of [-1, 1]) {
        const length = h - s * split,
          center = split + (s * length) / 2,
          r = open ? Math.min(2.58, length * 0.37) : 1.5
        for (const t of [-1, 1]) wall(edge, center + t * (length * 0.25 + r / 2), 0.32, length * 0.5 - r)
        arches.push({ x: edge, z: center, r, a: Math.PI / 2 })
      }
    }
    for (const rear of [false, true]) {
      const n = (rear ? 2 : 0) + (side > 0 ? 1 : 0)
      const type = roomKinds[n],
        dim = dimensions[type] || [2.43, 0.94, 1.1]
      const x = mid + (n === 3 && count > 1 ? -1.01 : (rand() - 0.5) * 0.48)
      const z = rear ? -h + dim[2] / 2 + (0.66 + rand() * 0.42) : split + dim[2] / 2 + 1.55 + rand() * 0.44
      const axial = temple && ['altar', 'niche'].includes(type)
      const a = station(type, axial ? axis : x, axial ? -h + 1.36 : z, n)
      if (type === 'counter' && kind === 'gallery') a.label = floor ? 'Bookseller' : 'Cloth counter'
      zones[n] = {
        x: mid,
        z: rear ? (split - h) / 2 : (split + h) / 2,
        w: width,
        d: rear ? h + split : h - split,
        label: a.label,
        station: a,
      }
    }
  }
  if (count > 1) station('stairs', stairX, -h + 2.42, 3)
  if ((court || kind === 'bath') && !floor) station('pool', axis, split, 4)

  if (kind === 'hospital' && !floor) station('bed', zones[1].x, h - 1.85, 1).at = [zones[1].x, h - 3.68]
  if (kind === 'palace' && floor === 1) station('tally', axis, -h + 2.16, 4)
  if (kind === 'gallery' && floor) station('counter', zones[0].x, h - 2.81, 0).label = 'Glass counter'
  if (kind === 'mosque') station('mat', zones[3].x, -h + 2, 3)
  if (kind === 'church') station('candlebank', zones[3].x, -h + 2, 3)
  if (!floor) {
    station('exit', ...entry, 4, [1.84, 2.65, 0.38], false)
    if (!temple && kind !== 'garden') station('window', zones[0].x, h - 0.24, 0, [1.62, 1.84, 0.35], false)
    if (canal) station('canal', axis, -h + 0.22, 4, [2.6, 2.88, 0.4], false)
  }
  if (kind === 'garden') {
    boxes.push({ x: axis, z: -h + 1.17, u: 1.78, v: 0.81, d: 1 })
    for (const s of [-1, 1])
      for (const j of [-1, 1])
        boxes.push({ x: axis + s * (lane - 1.02), z: split + j * 2.26, u: 0.66, v: 0.63, d: 0.66 })
  }
  const nav = navigation(w, h, boxes)
  const fromWindow = [zones[0].x, h - 1.3]
  for (const a of stations) {
    const dz = ['exit', 'window'].includes(a.type) ? -1 : 1
    a.at = nav.constrain(a.at ?? [a.x, a.z + dz * (a.d / 2 + 0.77)])
  }
  const stairs = stations.find((a) => a.type === 'stairs')
  const passage =
    kind === 'exchange'
      ? 'Loggia'
      : kind === 'gallery'
        ? 'Merchants’ gallery'
        : roof
          ? 'Roof terrace'
          : court
            ? 'Open courtyard'
            : temple
              ? east
                ? 'Prayer hall'
                : 'Nave'
              : east
                ? 'Gallery'
                : floor
                  ? 'Portego'
                  : canal
                    ? 'Water passage'
                    : 'Entrance hall'
  const zone = ([x, z]) => (Math.abs(x - axis) < lane ? 4 : (z < split ? 2 : 0) + (x > axis ? 1 : 0))
  const title = ([x, z]) => {
    const closest = stations.find((a) => Math.hypot(a.at[0] - x, a.at[1] - z) < 1.02)
    return closest?.label || zones[zone([x, z])]?.label || passage
  }
  return {
    kind,
    layout,
    goods,
    level: floor,
    count,
    w,
    h,
    axis,
    split,
    lane,
    court,
    temple,
    canal,
    grand,
    roof,
    passage,
    stations,
    items,
    boxes,
    arches,
    walls,
    zones,
    zone,
    title,
    entry,
    spawn,
    stairs,
    fromWindow,
    ...nav,
    range: 15.6,
  }
}

export const furnishings = [
  [
    'A bolt of silk',
    'The loose end is tied to a post. Three colors of thread are knotted into the fringe to mark three separate orders.',
  ],
  [
    'A copyist’s chest',
    'A child has practiced the first letter of a name on the back of a bill for lamp oil.',
  ],
  [
    'The water jars',
    'A line of chalk inside each jar marks the household’s share. The smallest one has been patched with wax.',
  ],
  ['A rack of scents', 'The bottles are stoppered with linen. Even the empty ones smell faintly of roses.'],
  [
    'The bread board',
    'A palm-sized loaf waits under a cloth. Someone has pressed a small thumb into its crust.',
  ],
  [
    'A mending frame',
    'Someone has used yellow thread on a blue sleeve so the owner can see the repair was done.',
  ],
]

export function storehouse(g, address) {
  const all = (g.urban.buildings ??= {})
  g.urban.bag ??= []
  return (all[address] ??= { floors: {}, stock: {}, trust: 0 })
}
