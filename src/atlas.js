import { random, pick } from './simulation.js'

// Plan coordinates run east and south. Each row describes a public way,
// with a walking radius and an ordered run of intersections.
const damascus = {
  start: [-2.35, -12.1],
  center: [42, -31],
  bounds: [-86, -115, 276, 55],
  streets: [
    [
      'Straight Street',
      3.55,
      [-69, 7],
      [-54, 6],
      [-39, 5],
      [-22, 3],
      [-8, 1],
      [0, 0],
      [21, -2],
      [38, -3],
      [55, -5],
      [78, -7],
      [94, -9],
      [119, -11],
      [137, -13],
      [155, -15],
    ],
    ['Buzuriyya', 3, [0, 0], [-3, -13], [-4, -18], [-5, -31], [-5, -43]],
    ['The southern wall of the mosque', 2.3, [-18, -43], [-5, -43], [12, -43], [19, -44]],
    ['Bab al-Barid', 2.9, [-69, -43], [-52, -46], [-35, -49], [-24, -52], [-18, -55]],
    ['West of the mosque', 2.5, [-18, -43], [-18, -55], [-18, -67]],
    ['North of the mosque', 2.1, [-18, -67], [0, -68], [19, -68]],
    ['Bab al-Faradis', 2.1, [0, -68], [0, -78], [0, -88]],
    ['The eastern steps', 2.4, [19, -68], [19, -55], [19, -44]],
    ['Mosque courtyard', 1.46, [-18, -55], [-10, -55], [-4, -55], [0, -55], [8, -55], [19, -55]],
    ['Under the arcades', 1.44, [-4, -55], [-4, -59.4], [4, -59.4], [8, -55]],
    ['Darb Bab Jayrun', 3.1, [19, -55], [32, -55], [48, -57], [64, -61], [81, -60]],
    ['Towards Bab Tuma', 2.35, [81, -60], [98, -66], [117, -79]],
    ['Bab al-Salam', 1.85, [48, -57], [50, -74], [50, -92]],
    ['The weavers’ lane', 1.8, [21, -2], [21, -17], [15, -19], [12, -43]],
    ['The scribes’ lane', 1.8, [38, -3], [39, -19], [32, -32], [32, -55]],
    ['A lane of ovens', 2.2, [-39, 5], [-38, -13], [-25, -15], [-17, -15], [-3, -13], [15, -19]],
    ['The hospital lane', 2, [-25, -15], [-26, -27], [-35, -30], [-35, -49], [-35, -65], [-35, -83]],
    ['Under the citadel', 2.3, [-54, 6], [-53, -12], [-54, -33], [-52, -46]],
    ['The braziers’ turn', 1.8, [-54, -33], [-35, -30], [-18, -32], [-5, -31]],
    ['The dyers’ court', 1.35, [-18, -32], [-17, -23], [-14, -24]],
    ['A lane of stables', 1.65, [-38, -13], [-40, -23], [-45, -24]],
    ['The spice merchants’ court', 1.55, [21, -17], [31, -15], [30, -9]],
    ['A lane of lamps', 1.6, [32, -32], [51, -31], [63, -35], [81, -35]],
    ['Towards the small gate', 2.35, [0, 0], [-4, 13], [-4, 25], [-4, 40]],
    ['The melon market', 2.1, [-39, 5], [-37, 17], [-21, 22], [-4, 25], [15, 25], [34, 28], [55, 25]],
    ['The south lanes', 1.8, [21, -2], [18, 10], [15, 25]],
    ['The south lanes', 1.8, [55, -5], [51, 11], [55, 25], [78, 24], [99, 26]],
    ['The eastern quarters', 2.2, [78, 24], [78, -7], [81, -35], [81, -60]],
    ['The potters’ turn', 1.75, [51, -31], [59, -21], [55, -5]],
    ['Bab Tuma road', 2.2, [119, -11], [114, -24], [119, -42], [113, -59], [117, -79]],
    ['A lane of vines', 1.8, [81, -35], [97, -37], [119, -42], [136, -44], [144, -38]],
    ['The muleteers’ road', 2.45, [155, -15], [166, -16], [179, -24], [194, -27]],
    ['By the river', 1.75, [166, -16], [171, -37], [179, -57], [194, -64]],
  ],
  walls: [
    [-69, 7],
    [-69, -43],
    [-68, -73],
    [-35, -83],
    [0, -88],
    [50, -92],
    [88, -89],
    [117, -79],
    [145, -53],
    [155, -15],
    [141, 14],
    [99, 33],
    [55, 40],
    [-4, 40],
    [-43, 31],
    [-69, 7],
  ],
  gates: [
    [-69, 7, 1.67],
    [155, -15, 1.67],
    [-4, 40, 0],
    [117, -79, -0.82],
    [0, -88, 0],
    [50, -92, 0],
    [-35, -83, 0],
    [-69, -43, 1.72],
  ],
  landmarks: [
    ['mosque', 0, -55, 27, 17, 0],
    ['citadel', -54, -64, 24, 23, 0],
    ['hospital', -42, -39, 9, 10, 1.57],
    ['khan', -22, -6, 13, 9, 0],
  ],
  river: [
    [-85, -79],
    [-39, -92],
    [0, -95],
    [55, -99],
    [92, -97],
    [120, -88],
    [153, -80],
    [194, -81],
    [233, -90],
    [280, -95],
  ],
  stops: [
    [
      'Home',
      -17,
      -15,
      'Oven lane',
      'A bent approach to a family court keeps the front room out of sight of the lane.',
      'house',
    ],
    [
      'Caravan inn',
      -22,
      3,
      'Straight Street',
      'The hostel is invented. Commercial courtyards stood along this east–west street before the middle of the fourteenth century.',
      'house',
    ],
    [
      'Spice souk',
      -4,
      -18,
      'Buzuriyya',
      'A trade route links Straight Street to the markets south of the Great Mosque. The position of this spice counter is conjectural.',
      'shop',
    ],
    [
      'Bread oven',
      15,
      -19,
      'The weavers’ lane',
      'A baker marks the dough of each household with a different stamp. Come early and your loaf gets the hottest stone.',
      'shop',
    ],
    [
      'Apothecary',
      -35,
      -30,
      'Hospital lane',
      'Nearby, the hospital of Nur al-Din had already been receiving patients for nearly two centuries. The shop is fictional.',
      'shop',
    ],
    [
      'Water sellers',
      19,
      -55,
      'Bab Jayrun',
      'The eastern entrance of the mosque faces a long-established trading street. Listen for the click of cups.',
      'shop',
    ],
    [
      'Great Mosque',
      -4,
      -55,
      'Mosque courtyard',
      'Walk west to Bab al-Barid or east to the Jayrun market. The small octagonal treasury stands on eight columns to the northwest. Tankiz commissioned repairs to the marble and mosaics within living memory.',
      'monument',
    ],
    [
      'Citadel',
      -52,
      -46,
      'South wall',
      'The Ayyubid citadel holds the northwest corner of the walled town. Streets skirt its massive rectangular towers.',
      'monument',
    ],
    [
      'Nur al-Din hospital',
      -35,
      -39,
      'The bimaristan',
      'A portal opens toward a court with water and vaulted halls. The foundation dates to the twelfth century.',
      'monument',
    ],
    [
      'Bab al-Jabiya',
      -69,
      7,
      'Western gate',
      'The western threshold of Straight Street. Pack animals turn here for the roads beyond the walls.',
      'gate',
    ],
    [
      'Bab Sharqi',
      155,
      -15,
      'Eastern gate',
      'The eastern end of the old Roman axis opens toward the irrigated belt of the Ghouta. Follow the mule road to the village.',
      'gate',
    ],
    [
      'Bab Tuma',
      117,
      -79,
      'Northeast gate',
      'This lane turns northeast toward the Gate of Thomas. The river runs outside the northern walls.',
      'gate',
    ],
    [
      'Bab al-Saghir',
      -4,
      40,
      'Southern gate',
      'The road from the market turns south toward the small gate and the burial grounds beyond.',
      'gate',
    ],
    [
      'Bab al-Faradis',
      0,
      -88,
      'Northern gate',
      'A northern lane leads from the mosque precinct toward gardens watered by the Barada.',
      'gate',
    ],
    [
      'Melon market',
      -21,
      22,
      'South of Straight Street',
      'Medieval accounts put a melon market south of the main axis. The exact stand is imagined.',
      'shop',
    ],
    [
      'Bab al-Salam',
      50,
      -92,
      'Northern gate',
      'At the Gate of Peace the sound of water carries over the wall.',
      'gate',
    ],
    [
      'Bab al-Faraj',
      -35,
      -83,
      'By the citadel',
      'A gate just east of the citadel leads toward the northern suburbs.',
      'gate',
    ],
    [
      'Jayrun market',
      48,
      -57,
      'Darb Bab Jayrun',
      'Shops on this old approach to the sanctuary predate the Mamluk sultans. The court behind them is imagined.',
      'shop',
    ],
    [
      'Bab al-Nasr',
      -69,
      -43,
      'Gate of Victory',
      'The gate south of the citadel connected the market streets with the western suburbs. The gate has since disappeared. Its appearance here is conjectural.',
      'gate',
    ],
  ],
  clues: [
    [2, 'by the spice scales'],
    [1, 'outside the caravan inn'],
    [3, 'by the stamp for marking bread'],
    [6, 'in the mosque courtyard'],
    [14, 'among the melons'],
    [5, 'by the water cups'],
    [10, 'at the eastern gate'],
  ],
}

const venice = {
  start: [-9.25, -8.02],
  center: [-21, -18],
  bounds: [-144, -131, 240, 81],
  // A single Grand Canal crossing. The two shores turn sharply upstream.
  land: [
    [
      [-146, -5],
      [-122, -26],
      [-115, -40],
      [-99, -61],
      [-95, -95],
      [-83, -90],
      [-62, -72],
      [-36, -64],
      [-15, -49],
      [1, -30],
      [-12, -10],
      [-28, 11],
      [-56, 20],
      [-80, 43],
      [-104, 50],
      [-146, 42],
    ],
    [
      [-136, -160],
      [-117, -145],
      [-103, -125],
      [-64, -114],
      [-42, -94],
      [-12, -84],
      [8, -65],
      [24, -35],
      [24, -12],
      [11, 12],
      [-5, 30],
      [-49, 46],
      [-76, 66],
      [-103, 76],
      [-146, 67],
      [-146, 116],
      [92, 116],
      [92, -160],
    ],
    [
      [-146, -121],
      [-123, -115],
      [-112, -103],
      [-102, -99.4],
      [-105, -65],
      [-121, -44],
      [-129, -30],
      [-146, -15],
    ],
  ],
  streets: [
    ['Rialto bridge', 2.32, [-15, -13], [0, 0], [15, 13]],
    ['Ruga degli Oresi', 2.9, [-15, -13], [-24, -20], [-36, -31], [-49, -42], [-57, -49]],
    ['Ruga Rialto', 2.4, [-57, -49], [-68, -41], [-79, -31], [-92, -19], [-104, -7], [-119, 6]],
    ['Campo San Giacomo', 4.1, [-36, -31], [-30, -39], [-27, -46]],
    ['The bankers’ portico', 2.3, [-30, -39], [-17, -41], [-9, -31], [-15, -13]],
    [
      'The northern quay',
      2.95,
      [-9, -31],
      [-17, -41],
      [-27, -46],
      [-35, -54],
      [-54, -62],
      [-66, -70],
      [-85, -83],
    ],
    ['Quay footbridge', 2.5, [-85, -83], [-109, -92]],
    ['Rio delle Beccarie', 1.86, [-109, -92], [-111, -78], [-109, -65], [-121, -53], [-135, -34]],
    ['Cloth footbridge', 1.75, [-92, -61], [-109, -65]],
    ['The produce stalls', 2.4, [-57, -49], [-54, -62]],
    ['The cloth sellers', 1.75, [-68, -41], [-80, -51], [-92, -61]],
    ['The fishmongers’ turn', 2.1, [-66, -70], [-77, -63], [-92, -61], [-102, -47], [-113, -34]],
    ['Campo delle Beccarie', 2.4, [-85, -83], [-90, -77], [-92, -61]],
    ['The goldsmiths’ court', 1.8, [-49, -42], [-43, -50], [-35, -54]],
    ['Rialto Novo', 2.15, [-49, -42], [-58, -32], [-47, -22], [-36, -31]],
    ['The scales', 1.6, [-58, -32], [-68, -23], [-79, -31]],
    ['The spice sellers', 2, [-24, -20], [-32, -10], [-43, 1], [-58, 11], [-73, 21], [-85, 30]],
    ['From the new square', 1.85, [-47, -22], [-54, -12], [-43, 1]],
    ['The cloth lane', 1.55, [-68, -23], [-63, -14], [-54, -12]],
    ['To San Silvestro', 2.3, [-92, -19], [-85, -12], [-91, 1], [-88, 14], [-85, 30]],
    ['The flour boats', 2.15, [-119, 6], [-109, 20], [-104, 31], [-85, 30]],
    ['A little corte', 1.55, [-91, 1], [-77, 6], [-72, -2]],
    ['Along the wine quay', 2.75, [-15, -13], [-25, 1], [-40, 8], [-58, 11]],
    ['The cloth lane', 1.4, [-113, -34], [-112, -24], [-104, -7]],
    ['To San Bartolomeo', 2.8, [15, 13], [24, 20], [31, 26], [41, 30]],
    ['Mercerie', 2.4, [41, 30], [37, 43], [41, 51], [34, 66]],
    ['By the German house', 2.1, [24, 20], [32, 10], [39, -3], [43, -15], [43, -30]],
    ['The silk sellers', 1.75, [41, 30], [58, 24], [62, 13], [56, -2], [39, -3]],
    ['The lantern court', 1.5, [43, -15], [53, -23], [64, -17]],
    ['At the water stairs', 1.9, [24, 20], [8, 31], [-6, 41], [-24, 49]],
    ['A small square', 1.75, [37, 43], [21, 45], [8, 31]],
  ],
  landmarks: [
    ['church', -20.5, -28.5, 10, 12, -2.38],
    ['parish', -79, -41, 8, 10, -0.75],
    ['chapel', -97, 20, 11, 12, 0],
    ['fondaco', 26, -0.5, 12, 15, -0.65],
    ['loggia', -12, -22, 6, 6, 1.249],
    ['grain', -71.5, 29, 10, 8, 0.75],
    ['parish', 51, 36.5, 9, 12, -1.57],
  ],
  stops: [
    [
      'Home',
      -68,
      -23,
      'Beyond Rialto Novo',
      'An upper room over a workshop. A bundle of reeds catches drips from the roof.',
      'house',
    ],
    [
      'Warehouse',
      -73,
      21,
      'Near San Silvestro',
      'A public flour store is attested near San Silvestro by 1260. Grain came by boat. The exact plan of this store is conjectural.',
      'house',
    ],
    [
      'Fish market',
      -54,
      -62,
      'Northern quay',
      'Barges bring their catch to the food market. These movable stalls are a reconstruction, long before the present fish hall.',
      'shop',
    ],
    [
      'Bread oven',
      -47,
      -22,
      'Rialto Novo',
      'An imagined oven beside the newer market square. Find the numbered loaves cooling on boards outside.',
      'shop',
    ],
    [
      'Apothecary',
      24,
      20,
      'San Bartolomeo bank',
      'The spice scales here are small enough to take a single seed. This shop and its household are invented.',
      'shop',
    ],
    [
      'Landing',
      -35,
      -54,
      'Northern quay',
      'Ferries and produce boats shared the upstream quays. Hire a boat for the garden island here or from the map.',
      'dock',
    ],
    [
      'Rialto bridge',
      0,
      0,
      'Grand Canal',
      'The only bridge across the Grand Canal was a timber drawbridge. The shops shown in later views were added in 1458.',
      'bridge',
    ],
    [
      'San Giacomo',
      -30,
      -39,
      'Campo San Giacomo',
      'The church is documented in 1152. Its portico faced the market square where deals were struck and announcements read.',
      'monument',
    ],
    [
      'Rialto Novo',
      -58,
      -32,
      'New square',
      'The city made room for a second square in 1281. At auction a clerk calls bids from the stairs.',
      'monument',
    ],
    [
      'San Giovanni',
      -79,
      -31,
      'San Giovanni Elemosinario',
      'A church here is recorded in the eleventh century. The structure in the game imagines the site before the fire of 1514.',
      'monument',
    ],
    [
      'San Silvestro',
      -85,
      30,
      'Flour quay',
      'Near the far end of the trading island, approaches to the church lead down to the grain boats.',
      'monument',
    ],
    [
      'Fondaco dei Tedeschi',
      32,
      10,
      'German merchants’ lodging',
      'German traders had quarters on this bank by the thirteenth century. The building seen today postdates the fire of 1505.',
      'monument',
    ],
    [
      'San Bartolomeo',
      41,
      30,
      'Beyond the bridge',
      'Across the bridge, the route to San Marco passes this meeting place and continues through the Mercerie.',
      'monument',
    ],
    [
      'Mercerie',
      34,
      66,
      'Towards San Marco',
      'The chain of shopping streets continues toward the political center. The game ends at this turn.',
      'gate',
    ],
    [
      'Exchange loggia',
      -15,
      -13,
      'Market foot of the bridge',
      'A loggia behind San Giacomo was a meeting place for traders. It disappeared during the sixteenth century.',
      'monument',
    ],
    [
      'Ruga degli Oresi',
      -49,
      -42,
      'Goldsmiths’ row',
      'Long shop rows line the busy approach from the bridge. Their trades included jewelry and fine cloth.',
      'shop',
    ],
    [
      'Ruga Rialto',
      -92,
      -19,
      'The old watercourse',
      'A canal was filled in the thirteenth century to form part of this trading route. The slight bend is a trace of its earlier life.',
      'gate',
    ],
    [
      'Rio delle Beccarie',
      -109,
      -65,
      'West of the market',
      'This narrow canal once marked a parish boundary. Look back across the water toward the market. The two wooden footbridges are imagined crossings.',
      'bridge',
    ],
  ],
  clues: [
    [14, 'by the exchange loggia'],
    [10, 'at the flour quay'],
    [5, 'where the ferry calls'],
    [6, 'halfway across the bridge'],
    [7, 'by the church portico'],
    [1, 'at the flour store'],
    [0, 'by your own front step'],
  ],
}

export const plans = { damascus, venice }
export const point = (s) => [s[1], s[2]]
export const distance = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1])
export function closest(p, a, b) {
  const x = b[0] - a[0],
    z = b[1] - a[1],
    f = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * z) / (x * x + z * z || 1)))
  return [a[0] + x * f, a[1] + z * f]
}
export function inside([x, y], poly) {
  let ok = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i],
      b = poly[j]
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) ok = !ok
  }
  return ok
}
export function atlas(city, seed) {
  const east = city === 'damascus',
    base = plans[city],
    rng = random(seed + 437)
  const land = east ? [] : base.land.slice(),
    streets = base.streets.slice(),
    stops = base.stops.slice()
  const x = east ? 194 : 143,
    z = east ? -27 : -32
  const ruralStart = stops.length
  const place = (name, p, category, description, type) =>
    stops.push([name, ...p, category, description, type])
  const start = [x, z],
    mid = [x + 19, z - 5],
    end = [x + 45, z - 3],
    bend = [x + 62, z - 15]
  const shift = () => Math.round(rng() * 8 - 4)
  const mill = [x + 25 + shift(), z - 29],
    dock = [x + 9, z + 19],
    farm = [x + 58 + shift(), z + 17],
    out = [x + 66, z - 40 + shift()]
  const name = east
    ? pick(rng, ['Apricot', 'Mulberry', 'Walnut']) + ' hamlet'
    : pick(rng, ['Heron', 'Reed', 'Saltwind']) + ' hamlet'
  const district = east ? 'The Ghouta' : 'Garden island'
  if (!east)
    land.splice(2, 0, [
      [x - 5, z - 3],
      [x + 2, z - 30],
      [x + 19, z - 54],
      [x + 52, z - 63],
      [x + 80, z - 48],
      [x + 83, z - 3],
      [x + 72, z + 26],
      [x + 37, z + 39],
      [x + 3, z + 30],
    ])
  streets.push(
    [east ? 'The mule road' : 'Ferry path', 2.4, start, mid, end, bend],
    [name, 2, mid, [x + 14, z - 16], mill, [x + 44, z - 25], bend],
    ['Field path', 1.9, bend, [x + 66, z + 3], farm, [x + 34, z + 15], dock, start],
    ['Mill lane', 1.75, mid, [x + 26, z + 6], [x + 34, z + 15]],
    [east ? 'The orchard wall' : 'Vineyard path', 1.65, mill, [x + 42, z - 45 + shift()], out, bend],
  )
  if (east) streets.push(['Channel walk', 1.7, [194, -64], mill])
  place(
    east ? 'Ghouta road' : 'Ferry steps',
    start,
    district,
    east
      ? 'The walled town falls behind. Paths here follow irrigation channels and orchard boundaries.'
      : 'The boat ties up to a cluster of weathered poles. Return to Rialto from the map.',
    'dock',
  )
  place(
    name,
    mid,
    district,
    east
      ? 'The villagers pool their dough for the journey to the city oven. A blue thread marks each family’s share.'
      : 'A handful of households share a well. One family keeps a list of the boats that brought fresh water.',
    'village',
  )
  place(
    east ? 'Water mill' : 'Vine press',
    mill,
    district,
    east
      ? 'Water taken from the river turns the stones. The miller pays in flour.'
      : 'The press stands empty in March. Now the vines need tying and the baskets need mending.',
    'mill',
  )
  place(
    east ? 'Market garden' : 'Kitchen gardens',
    farm,
    district,
    east
      ? 'Cucumbers ripen beside a shaded ditch. The first baskets go into town before the stones are warm.'
      : 'The gardeners mound the beds high above the brackish water and keep their seed in tall jars in the house.',
    'farm',
  )
  place(
    east ? 'Apricot grove' : 'Vineyard',
    out,
    district,
    east
      ? 'Fruit dries in the sun on woven mats. A child rattles a spoon against a bowl to keep the birds away.'
      : 'The pruned canes are tied in bundles. Last season’s grapes are gone, but there is still a little wine.',
    'grove',
  )
  place(
    east ? 'Orchard cottages' : 'Fishers’ row',
    dock,
    district,
    east
      ? 'At the edge of the fields three families share a water turn. A neighbor counts the hours by a shadow.'
      : 'A basket of eels hangs in the shallows while two sisters mend the same net.',
    'village',
  )
  const region = (p) => (!east && p[0] > 115 ? 1 : 0)
  const field = (p) => p[0] > (east ? 184 : 115)
  const map = {
    ...base,
    city,
    seed,
    east,
    land,
    streets,
    stops,
    ruralStart,
    district,
    field,
    region,
    fields: { start, mid, end, bend, farm, mill, dock, out },
  }
  return Object.assign(map, network(map))
}

function network(map) {
  const nodes = [],
    edges = [],
    keys = new Map()
  function node(p) {
    if (!keys.has(p.join())) {
      keys.set(p.join(), nodes.length)
      nodes.push({ p, links: [] })
    }
    return nodes[keys.get(p.join())]
  }
  for (const [name, r, ...points] of map.streets)
    for (let i = 1; i < points.length; i++) {
      const a = node(points[i - 1]),
        b = node(points[i])
      if (a.links.some((l) => l.node === b)) continue
      const d = distance(a.p, b.p)
      a.links.push({ node: b, d })
      b.links.push({ node: a, d })
      edges.push({
        a: a.p,
        b: b.p,
        r,
        name,
        d,
        bridge: name === 'Rialto bridge' || name.endsWith('footbridge'),
        field: map.field(a.p) || map.field(b.p),
      })
    }
  // The small, fixed street graph supports a table of shortest paths.
  const N = nodes.length
  const costs = nodes.map((a, i) =>
    nodes.map((b, j) => (i === j ? 0 : (a.links.find((l) => l.node === b)?.d ?? Infinity))),
  )
  const next = nodes.map(() => nodes.map((_, j) => j))
  for (let k = 0; k < N; k++)
    for (let i = 0; i < N; i++)
      if (costs[i][k] < Infinity)
        for (let j = 0; j < N; j++) {
          const d = costs[i][k] + costs[k][j]
          if (d < costs[i][j]) {
            costs[i][j] = d
            next[i][j] = next[i][k]
          }
        }
  function locate(p) {
    let best = Infinity,
      edge,
      x,
      z
    for (const e of edges) {
      const dx = e.b[0] - e.a[0],
        dz = e.b[1] - e.a[1]
      const t = Math.max(0, Math.min(1, ((p[0] - e.a[0]) * dx + (p[1] - e.a[1]) * dz) / (dx * dx + dz * dz)))
      const u = e.a[0] + t * dx,
        v = e.a[1] + t * dz
      const d = Math.sqrt((p[0] - u) ** 2 + (p[1] - v) ** 2) - e.r
      if (d < best) {
        best = d
        edge = e
        x = u
        z = v
      }
    }
    return { edge, q: [x, z], gap: best }
  }
  function constrain(p) {
    const { edge, q, gap } = locate(p)
    if (gap <= 0) return p
    const k = edge.r / (gap + edge.r)
    return [q[0] + (p[0] - q[0]) * k, q[1] + (p[1] - q[1]) * k]
  }
  function route(from, to) {
    if (map.region(from) !== map.region(to)) return []
    const f = locate(from),
      t = locate(to)
    if (f.edge === t.edge) return [to]
    let best = Infinity,
      l,
      r
    for (let u of [f.edge.a, f.edge.b])
      for (let v of [t.edge.a, t.edge.b]) {
        const i = keys.get(u.join()),
          j = keys.get(v.join())
        const d = distance(from, u) + costs[i][j] + distance(v, to)
        if (d < best) {
          l = i
          r = j
          best = d
        }
      }
    if (l === undefined) return []
    const out = [nodes[l].p]
    while (l !== r) {
      l = next[l][r]
      out.push(nodes[l].p)
    }
    out.push(to)
    return out.filter((p, i) => distance(p, i ? out[i - 1] : from) > 0.035 || i === out.length - 1)
  }
  return { nodes, edges, locate, constrain, route }
}
