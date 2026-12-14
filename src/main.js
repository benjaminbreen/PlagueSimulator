import { initSkin, setSkin, picker, styleMenu, artNotes } from './editions.js'
import { finds } from './finds.js'
import { drawing } from './plates.js'
import { distance, point } from './atlas.js'
import { nightUI } from './nightUI.js'
import { ledger, served } from './rounds.js'
let rounds
import { testing, initial, setup, testLink } from './playtest.js'
let lab
import { exploration } from './exploration.js'
import { statusLine } from './routines.js'
let explore
import {
  record,
  introduce,
  patient,
  returnGift,
  collectGift,
  findOfDay,
  claim,
  trace,
  findRecord,
  resolveFind,
  openOrders,
  orderInfo,
  press,
  settle,
} from './story.js'
import { icon, emblem, frame, sigil } from './art.js'
import { asset, loadMaterials } from './assets.js'
import { cityName, district, newSeed, date, statuses, step } from './simulation.js'
import {
  places,
  trades,
  placeIcons,
  hours,
  rollLife,
  quest,
  nextTasks,
  can,
  risk,
  actions,
  neighbor,
  act,
  nightEvent,
  night,
  letter,
  careTask,
} from './lives.js'
import { observer, totalLabel } from './observer.js'
import { music, toggle, cue, audible } from './audio.js'

const $ = (s) => document.querySelector(s)
const app = $('#app')
initSkin()
const saveKey = 'plague-v2-life'
const bookKey = 'plague-v2-book'
let book = []
try {
  if (!testing) book = JSON.parse(localStorage.getItem(bookKey)) || []
} catch {}
let game,
  world,
  survey,
  mode = 'menu',
  modal = '',
  options = [],
  saved,
  returnToLife = false,
  notice
try {
  if (!testing) saved = JSON.parse(localStorage.getItem(saveKey))
  if (saved) introduce(saved)
} catch {}
for (const item of ['portraits', 'souk', 'rialto'])
  document.documentElement.style.setProperty('--' + item, 'url("' + asset(item) + '")')
// Start the heavy downloads when the player chooses a city. The menu and
// the saved-life list stay usable on slower connections.
let engine
function loadEngine() {
  return (engine ??= Promise.all([import('./world.js'), loadMaterials()]).catch((error) => {
    engine = undefined
    throw error
  }))
}
const button = (action, body, cls = '', index = '') =>
  `<button data-action="${action}" data-index="${index}" class="${cls}">${body}</button>`
const tool = (action, label, glyph = action, cls = 'tool') =>
  `<button class="${cls}" data-action="${action}" title="${label}" aria-label="${label}">${icon(glyph)}</button>`
const audio = () => tool('audio', audible ? 'Mute sound' : 'Enable sound', audible ? 'sound' : 'mute')
const portrait = (i, cls = '') =>
  `<span class="portrait ${cls}" style="background-position:${((i % 4) * 100) / 3}% ${(Math.floor(i / 4) * 100) / 3}%"></span>`
const caption = (s) => '<span class="eyebrow">' + s + '</span>'
const arrow = icon('arrow', 18)
const showCity = (city) => `<button class="city ${city}" data-action="${city}">
  <span class="painting"></span>
  <span class="cityname"><span class="ornament">${sigil(city)}</span>
    <span class="name">${cityName(city)}</span><span class="era">${city === 'damascus' ? 'July' : 'March'} 1348</span>
  </span></button>`
function save() {
  if (mode !== 'life') return
  saved = game.over ? null : game
  if (testing) return
  try {
    if (saved) localStorage.setItem(saveKey, JSON.stringify(saved))
    else localStorage.removeItem(saveKey)
  } catch {}
}
function logLife() {
  const life = record(game, quest(game).job)
  const sameLife = (r) => r.seed === life.seed && r.city === life.city && r.promise === life.promise
  // Keep prior discoveries when the same character is replayed.
  for (const old of book.find(sameLife)?.objects ?? []) {
    if (!life.objects.some((f) => f.id === old.id && f.choice === old.choice && f.letter === old.letter))
      life.objects.push(old)
  }
  book = [life, ...book.filter((r) => !sameLife(r))].slice(0, 80)
  try {
    if (!testing) localStorage.setItem(bookKey, JSON.stringify(book))
  } catch {}
}
// Reunite finds across completed lives and the current save. Only show
// outcomes the player has actually chosen.
function cabinet() {
  const records = [
    ...book.flatMap((life) => life.objects ?? []),
    ...(saved?.story.finds ?? []),
    ...Object.values(saved?.urban?.trail ?? {}),
  ]
  const known = new Set(records.map((r) => r.id))
  const catalogue = Object.values(finds).flat()
  const total = catalogue.filter((item) => known.has(item.id)).length
  const shelves = Object.entries(finds)
    .map(([city, items]) => {
      const tiles = items
        .map((item, index) => {
          if (!known.has(item.id)) return '<span class="missing" aria-label="Undiscovered object"></span>'
          const rows = records.filter((r) => r.id === item.id)
          const letters = rows.filter((r) => r.letter != null)
          const found = letters.length
            ? '<p>' +
              letters.length +
              ' found with letters · ' +
              [...new Set(letters.map((t) => t.district))].join(', ') +
              '</p>'
            : ''
          const endings = item.choices.filter((_, i) => rows.some((r) => r.choice === i))
          const text = endings.length
            ? '<p>' +
              item.meeting +
              '</p>' +
              endings.map(([label, , line]) => '<p><b>' + label + '</b> ' + line + '</p>').join('')
            : ''
          return `<details class="exhibit" name="archive" style="--slot:${index}">
        <summary title="${item.title}" aria-label="${item.title}">${drawing(item.id)}</summary>
        <div><h3>${item.title}</h3>${found}${letters.length === rows.length ? '' : '<p>' + item.line + '</p>'}${text}
        <p class="fine">${item.note} <a href="${item.source}" target="_blank" rel="noopener">View source ↗</a></p></div>
      </details>`
        })
        .join('')
      return '<h3>' + cityName(city) + '</h3><div class="shelf">' + tiles + '</div>'
    })
    .join('')
  return `<div class="rule"></div>${caption('Objects found · ' + total + ' of ' + catalogue.length)}
    <p class="fine">${total ? 'Select a drawing to read about the object and the choices you made.' : 'Each morning, look for a glint in the street or follow the clue in your journal.'}</p>${shelves}`
}
function chronicles() {
  const settled = trades.filter((_, i) => book.some((l) => l.job === i && l.promise))
  const cards = trades.map((trade, i) => {
    const wins = new Set(book.filter((l) => l.job === i && l.promise).map((l) => l.promise))
    return `<div class="mini"><b>${trade.job}</b><span>${'◆'.repeat(wins.size)}${'◇'.repeat(2 - wins.size)}</span></div>`
  })
  const lives = book
    .map(
      (l, i) =>
        `<div class="chapter">${portrait(l.face)}<div><b>${l.name}</b> · ${l.title}
    <small>${cityName(l.city)} · ${l.survived ? 'Survived' : 'Died on day ' + l.day} · ${l.met} friends · ${l.helped} acts of care</small>
    <p>${l.promise || 'The promise went unfulfilled.'}</p>
    ${button('replay', 'Replay this life ' + arrow, 'bare mini', i)}</div></div>`,
    )
    .join('')
  show(
    caption('The book of lives · ' + settled.length + ' of 8 trades') +
      '<h2>Promises</h2>' +
      '<p class="fine">Each trade has two endings. Keep a promise to record the path you took.</p><div class="ledger">' +
      ['Damascus', 'Venice']
        .map((c, i) => '<section><h3>' + c + '</h3>' + cards.slice(4 * i, 4 * i + 4).join('') + '</section>')
        .join('') +
      '</div>' +
      cabinet() +
      '<div class="rule"></div>' +
      caption('Past lives') +
      (lives ||
        '<p class="fine">Your first life will appear here when the week ends. You can return to the same first morning and choose a different path.</p>') +
      button('close', 'Return to cities', 'wide'),
    'history',
  )
}
function clean() {
  lab?.dispose()
  lab = null
  clearTimeout(notice)
  survey?.stop()
  survey = null
  world?.destroy()
  world = null
  explore = rounds = null
  modal = ''
  app.className = ''
  app.scrollTo(0, 0)
}
function menu() {
  save()
  clean()
  mode = 'menu'
  returnToLife = false
  const help = `<button class="bare" data-action="help" aria-label="How to play" title="How to play">${icon('help')}<span>How to play</span></button>`
  const history = `<button data-action="history" class="bare" aria-label="Book of lives" title="Book of lives">${icon('quill')}<span>Book of lives</span></button>`
  const resume = saved
    ? button('continue', icon('book') + 'Continue · Day ' + (saved.model.day + 1), 'primary')
    : ''
  const observe = button('observe', icon('group', 22) + 'Population model' + arrow, 'observe')
  const sound = audio(),
    expand = tool('fullscreen', 'Full screen', 'expand')
  app.innerHTML = `<div class="titlepage">
    <div class="diptych">${showCity('damascus')}${showCity('venice')}</div>
    <div class="divide"><i></i></div>
    <div class="ashes">${Array.from({ length: 48 }, (_, i) => `<i style="left:${(i * 73) % 100}%;bottom:${8 + ((i * 19) % 42)}%;animation-delay:-${i * 1.8}s;animation-duration:${6 + (i % 9)}s"></i>`).join('')}</div>
    <header class="title"><div class="ornament">${emblem}</div>
      <h1><span>P</span>lague <span>S</span>imulator</h1>
      <div class="ornament"><span class="era">Choose your city</span></div>
    </header>
    ${frame}
    <footer class="bottom"><div class="utility">${help}${history}</div>
      <div class="switches">${resume}${observe}</div>
      <div class="utility">${styleMenu()}${sound}${expand}</div>
    </footer></div><div id="dialog"></div>`
}
let choices = []
function roll(city, again = false, first = null) {
  void loadEngine().catch(() => {})
  const prev = again ? game : null
  choices = first ? [first] : []
  while (choices.length < 3) {
    const g = rollLife(city, newSeed())
    if (!choices.length && prev && (g.job === prev.job || g.face === prev.face)) continue
    if (choices.some((x) => x.job === g.job || x.face === g.face || x.name === g.name)) continue
    choices.push(g)
  }
  mode = 'roll'
  music(city)
  chooseLife(0)
}
function chooseLife(index) {
  game = choices[index]
  const job = quest(game),
    city = game.city,
    p = patient(game)
  app.innerHTML = `<div class="backdrop ${city}"></div>${frame}
    <div class="rolltop">${button('menu', icon('back') + ' Cities', 'bare')}${audio()}</div>
    <div class="center"><section class="sheet casting">
      <div class="ornament">${caption(cityName(city) + ' · ' + date(city, 0))}</div>
      <h2>Choose a life</h2>
      <div class="roles">${choices.map((g, i) => button('choose', portrait(g.face) + '<span>' + quest(g).job + '<small>' + g.name.split(' ')[0] + ' · ' + g.age + '</small></span>', i === index ? 'selected' : '', i)).join('')}</div>
      <div class="bio"><h3>${game.name}</h3>${stats()}</div>
      <div class="fine">${job.perk} ${game.origin}</div>
      <div class="rule"></div>
      ${caption('Your promise · seven days')}<h3>${job.title}</h3>
      <p>${job.intro}</p>
      <div class="kin">${portrait(p.face)}<span>Your ${p.relation} <b>${p.name}</b> has taken ill. Two visits on separate days can save ${p.face & 4 ? 'her' : 'him'}.</span></div>
      <div class="actions">${button('reroll', icon('dice') + 'New lives')}${button('start', 'Begin life ' + arrow, 'primary')}</div>
      ${saved ? '<div class="fine">Beginning a new life replaces your current save.</div>' : ''}
    </section></div><div id="dialog"></div>`
}
function scene(i, title, cap) {
  const art = game.city === 'venice' ? 'rialto' : 'souk'
  return `<div class="tableau ${art}" style="--tx:${(i % 2) * 100}%;--ty:${Math.floor(i / 2) * 50}%"><div>${caption(cap)}<h2>${title}</h2></div></div>`
}
function careInfo() {
  const p = patient(game)
  const message =
    p.state === 4
      ? 'The room is quiet. Your neighbors have laid a sprig of rosemary beside the door.'
      : p.state === 3
        ? '“Next time let me bring supper to you.”'
        : p.support >= 2
          ? 'Neighbors have agreed to sit through the night. ' + p.name + ' will recover.'
          : 'Visit on two separate days before the fever turns. It can turn as early as the third night.'
  return `<div class="kin">${portrait(p.face)}<div><b>${p.name} · ${p.note}</b><small>${message}</small></div></div>`
}
function checkOn() {
  const p = patient(game)
  show(
    scene(p.home, p.name, 'Your ' + p.relation + ' · ' + places(game.city)[p.home]) +
      careInfo() +
      (p.available
        ? button('visit', 'Go to ' + places(game.city)[p.home] + arrow, 'wide primary', p.home)
        : button('close', 'Return', 'wide')) +
      (world?.clock && p.state !== 4
        ? button(
            'doorstep',
            'Visit ' + p.name + '’s household',
            'wide',
            (world.clock.names.get(p.id).lodging || world.clock.names.get(p.id).house).id,
          )
        : '') +
      button('follow', icon('group') + 'Follow this household in the model', 'wide'),
    'storyPanel',
  )
}
function plate(item, label) {
  return `<header class="objectHead">${drawing(item.id)}<div>${caption(label)}<h2>${item.title}</h2></div></header>`
}
function sourceNote(item) {
  return `<details class="objectNote"><summary>Behind the object</summary><p class="fine">${item.note} <a target="_blank" rel="noopener" href="${item.source}">View source ↗</a></p></details>`
}
function found() {
  const item = findOfDay(game)
  if (!item) return
  show(
    plate(item, 'Lost property · Free choice') +
      '<p>' +
      item.line +
      '</p>' +
      stats() +
      button('claim', icon('box') + 'Keep it ' + change(item.reward), 'wide', 1) +
      button('claim', icon('favor') + 'Find the owner ' + change({ favor: 2 }), 'wide', 0) +
      button('trace', 'Follow the clue · ' + world.map.stops[item.stop][0] + arrow, 'wide primary') +
      sourceNote(item),
    'found',
  )
}
function collection() {
  const records = game.story.finds.map(({ day }) => findRecord(game, day)).filter(Boolean)
  return records
    .map(({ record, item, site }) => {
      const status = record.pending
        ? 'Follow to ' + site[0]
        : record.choice != null
          ? item.choices[record.choice][0]
          : record.keep
            ? 'Kept'
            : 'Returned'
      return button(
        'folio',
        drawing(item.id) + '<span>' + item.title + '<small>' + status + '</small></span>' + arrow,
        'choice collected' + (record.pending ? ' quest' : ''),
        record.day,
      )
    })
    .join('')
}
function findControls(stop) {
  if (game.night) return ''
  return game.story.finds
    .filter((r) => r.pending && findRecord(game, r.day)?.item.stop === stop)
    .map((r) => button('folio', r.title + arrow, 'wide primary', r.day))
    .join('')
}
function folio(day) {
  const story = findRecord(game, day)
  if (!story) return
  const { item, record, site } = story
  const here = !world.room && distance(game.pos, point(site)) <= 2
  const meet = record.pending && here && !game.night
  const ending = item.choices[record.choice]
  const detail = meet ? item.meeting : ending ? ending[2] : item.line
  const label = meet
    ? site[0]
    : 'Day ' +
      (day + 1) +
      ' · ' +
      (ending ? 'Resolved' : record.pending ? 'Open clue' : record.keep ? 'Kept' : 'Returned')
  const actions = meet
    ? item.choices
        .map(([name, delta], i) =>
          button(
            'answerFind',
            '<span>' + name + '<small>' + change(delta) + '</small></span>' + arrow,
            'choice',
            2 * day + i,
          ),
        )
        .join('')
    : record.pending
      ? game.night
        ? '<p class="fine">Follow this clue in daylight.</p>'
        : button('pursue', 'Go to ' + site[0] + arrow, 'wide primary', day)
      : button('close', 'Back to the street', 'wide')
  show(
    plate(item, label) +
      '<p>' +
      detail +
      '</p>' +
      (ending ? '<div class="fine">' + ending[0] + ' · ' + change(ending[1]) + '</div>' : '') +
      actions +
      (record.pending
        ? '<small class="fine">Saved in your journal. Following a clue takes no action.</small>'
        : '') +
      sourceNote(item),
    'folio',
  )
}
function pursue(day) {
  const story = findRecord(game, day)
  if (game.night || !story?.record.pending) return
  close()
  world.travel(point(story.site), () => {
    if (!game.urban.seen.includes(story.item.stop)) game.urban.seen.push(story.item.stop)
    save()
    folio(day)
  })
}
function people() {
  const living = game.neighbors.map((p, i) => ({
    ...p,
    i,
    dead: game.model.people[i].state === 4,
    friend: game.met.includes(i),
    gift: returnGift(game, i),
  }))
  living.sort((a, b) => Number(!!b.gift) - Number(!!a.gift) || Number(b.friend) - Number(a.friend))
  show(
    caption('Neighbors · ' + game.met.length + ' befriended') +
      '<h2>The people you know</h2>' +
      button('quarter', 'News and supper invitations', 'wide') +
      '<p class="fine">A neighbor you help can return the favor from the next morning. Calling on a friend takes no action.</p><div class="contacts">' +
      living
        .map(
          ({ name, job, face, i, gift, dead, friend }) =>
            `<button data-action="talk" data-index="${i}" ${dead ? 'disabled' : ''}>${portrait(face)}<span>${name}<small>${job} · ${statuses[game.model.people[i].state]}</small><small>${dead ? 'Remembered by the household' : statusLine(world.clock.names.get(i))}</small>${gift ? '<small>Gift waiting</small>' : friend ? '<small>Friend</small>' : ''}</span></button>`,
        )
        .join('') +
      '</div>',
    'directory',
  )
}
function orders() {
  const o = orderInfo(game)
  const progress = Array.from(
    { length: 4 },
    (_, j) =>
      '<span class="' +
      (o.n > j ? 'hit' : o.n === j && o.failed ? 'broken' : '') +
      '">' +
      (o.n > j ? '✓' : o.n === j && o.failed ? '×' : j + 1) +
      '</span>',
  ).join('')
  show(
    scene(quest(game).work, 'One more order', quest(game).job + ' · Bonus round') +
      '<p>' +
      o.description +
      '</p><div class="orders">' +
      progress +
      '</div><p class="fine">' +
      (o.failed
        ? 'You lost the bonus. Your regular pay is safe.'
        : o.done
          ? 'A perfect shift.'
          : o.left -
            2 +
            ' good orders and 2 bad remain. A bad order costs the bonus. Your regular pay is safe.') +
      '</p>' +
      (o.done ? '' : button('draw', o.verb + arrow, 'wide primary')) +
      button(
        'bank',
        o.failed ? 'Back to work' : o.n ? 'Take the bonus &nbsp; ' + change(o.prize) : 'Finish the shift',
        'wide',
      ),
    'ordersPanel',
    true,
  )
}
function stats() {
  return (
    '<div class="stats">' +
    ['health', 'coin', 'bread', 'favor']
      .map(
        (k) =>
          `<span title="${k}">${icon(k, 19)}${game[k]}${k === 'health' ? '/5' : ''} <small>${k}</small></span>`,
      )
      .join('') +
    '</div>'
  )
}
const change = (cost) =>
  Object.entries(cost)
    .map(([k, v]) => `<span class="${v < 0 ? 'cost' : 'gain'}">${v > 0 ? '+' : ''}${v} ${k}</span>`)
    .join(' · ')
const danger = (n) => (n ? `<span class="cost">${n}% risk</span>` : '<span>Safe</span>')
function show(body, type = 'info', forced = false) {
  modal = type
  if ($('#info')) $('#info').textContent = ''
  if ($('#notice')) $('#notice').classList.remove('up')
  survey?.stop()
  world?.update(mode === 'model', true, game?.hour || 0)
  $('#dialog').innerHTML =
    `<div class="scrim" ${forced ? '' : 'data-action="close"'}></div><div class="popup">
    <section class="sheet ${type}" role="dialog" aria-modal="true" tabindex="-1">${forced ? '' : tool('close', 'Close', 'close', 'close bare')}${body}</section></div>`
  $('#dialog section').focus({ preventScroll: true })
}
function close() {
  modal = ''
  $('#dialog').innerHTML = ''
  world?.update(mode === 'model', false, game?.hour || 0)
  survey?.render()
}
function notify(body, tip = false) {
  const toast = $('#notice')
  if (!toast) return
  clearTimeout(notice)
  toast.classList.toggle('tip', tip)
  toast.innerHTML = body
  toast.classList.add('up')
  notice = setTimeout(() => toast.classList.remove('up'), 3650)
}
function help() {
  show(
    `${caption('Plague Simulator · 1348–1349')}<h2>How to play</h2>${picker()}
    <p>Choose a city and roll a life. You have seven days to keep your promise. Work, trade or help people three times each day. Walking and looking around cost nothing.</p>
    <p>Click a sign, a person or the ground. Move with <b>WASD</b> or the arrows. Hold <b>Shift</b> to run. Press <b>Space</b> to jump. You can clear a low field fence with a running start. Press <b>E</b> nearby to interact. Drag or press <b>Q / R</b> to turn. Use the wheel or <b>+ / −</b> to zoom. <b>V</b> switches overhead view. <b>0</b> resets the camera. Use <b>Places</b> to walk straight to a destination.</p>
    <p>Hold <b>Space</b> to jump higher. Look for ladders with blue bindings or ladder marks on the compass. <b>E</b> climbs, reverses or descends. Run to the edge and jump to another roof or down to the street.</p>
    <p>Jump into the canal or the Barada to swim. <b>Shift</b> swims faster. Press <b>Space</b> or <b>E</b> near a bank to pull yourself out. Water ruins your bread, food, books, silk and perishable deliveries.</p>
    <p>Stand still near a cat and it may follow you. Tap a cat or press <b>F</b> to call one over. Tap it again or press <b>F</b> to send it home. Your cat waits outside when you go indoors.</p>
    <p>Press <b>C</b> or tap the eye to walk in first person. Drag to look up and around. Press <b>H</b> to hide or restore the controls.</p>
    <p>Use <b>Map</b> or <b>G</b> for the street plan. Choose city or countryside, then a destination. Walk the route or travel at once. Both are free. The boat from Rialto takes you to the garden island.</p>
    <p>Click the house name at a doorway to explore inside. Click a workbench or press <b>E</b> nearby. <b>B</b> lists rooms, people and objects on your floor. Select stairs to go up or down. <b>I</b> opens your satchel. Fragile objects can shatter on impact. Households remember damage and gifts. You can help a household and carry one basket from the farms to town each day. Talk to someone outside and choose <b>Walk with</b> to follow their rounds. Click the street or use the arrow keys to leave.</p>
    <p>A pale cloth under a house lantern means someone is ill. Turquoise means someone there has received care. Go inside and look around to put that house first on tonight’s list.</p>
    <p>Open <b>People → News and supper invitations</b> to find a family after a move. A gift, visit or returned letter may earn a place at their table the next day. Accept inside the house. If someone sees you steal, their neighbors can hear about it by the next shift.</p>
    <p>Under <b>Journal → Hidden places and letters</b> choose a district. Use <b>B</b> to look for a vine door, <b>E</b> beside a ribboned pot or the red pennant on the Venetian quay. Read the letters and decide what to do with the objects.</p>
    <p>After your third action, choose <b>Lantern rounds</b> to walk by night. Follow the lights or travel straight to a door. You can help one household each night. Press <b>E</b> to follow the route or knock, then return for supper. Check your journal for news.</p>
    <p>Have supper with a neighbor or eat a loaf each night. Hunger costs two health. Earn favor by helping neighbors. Crowd risks accumulate until nightfall. A fever costs two health the first night and one each of the next three nights. Rest at home or pay for a bed to regain health.</p>
    <p>Your sick friend needs care on two different days. Friends can repay favors the next day. Look for the glint of lost property. Keep it, return it or follow the clue for a story. Open <b>Journal</b> to pick up a trail again or read about the original object. These trips take no action.</p>
    <p>Work at your own trade before dusk to try extra orders. You can stop and take the bonus whenever you like. Your ordinary pay is safe.</p>
    <p>In <b>Population model</b>, watch an independent year unfold. Pick a speed or step a day at a time. Select a group of dots to follow a household. Rewind and choose a comparison to explore two versions of the next month. Open it from your journal to explore a copy of your own street.</p>
    ${button('aboutArt', 'About the title artwork ' + arrow, 'wide')}
    <div class="rule"></div>${caption('Historical setting')}<p class="fine">The characters and probabilities are fictional. The map marks historical routes and imagined places. Open <b>History &amp; sources</b> below the map for details. The dates draw on <a href="https://sourcebooks.fordham.edu/source/1354ibnbattuta-plague.asp" target="_blank" rel="noopener">Ibn Battuta’s account of Damascus</a> and <a href="https://cpb-us-w2.wpmucdn.com/voices.uchicago.edu/dist/d/2159/files/2021/10/barker_corpses.pdf#page=28" target="_blank" rel="noopener">Hannah Barker’s research on Venice</a>.</p>`,
    'help',
  )
}
function journal() {
  const job = quest(game),
    list = nextTasks(game),
    all = places(game.city),
    call = letter(game)
  show(
    `${caption(game.name + ' · ' + job.job)}<h2>Journal</h2>
    ${stats()}<p class="fine">${job.tool}. ${job.perk} Set aside 1 bread unless you have accepted supper.</p>
    ${careInfo()}
    ${button('quarter', 'News and supper invitations', 'wide')}${button('trails', 'Hidden places and letters', 'wide')}
    ${button('directory', 'Open doors · Find a shop or workshop', 'wide')}${explore.invite()}
    <h3>${job.title}</h3><p>${game.settled || job.intro}</p>
    ${job.tasks
      .slice(0, game.stage)
      .map((t) => '<div class="done">✓ ' + t[1] + '</div>')
      .join('')}
    ${list.map((t) => button('visit', t[1] + ' · ' + all[t[0]] + arrow, 'wide', t[0])).join('')}
    ${call ? button('visit', 'Visit ' + call.name + ' · ' + all[call.place] + arrow, 'wide primary', call.place) : ''}
    ${visits()}${ledger(game, portrait)}
    <div class="rule"></div>${caption('Lost property · ' + game.story.finds.length + ' found')}
    ${findOfDay(game) ? button('search', 'Look ' + findOfDay(game).clue + arrow, 'wide') : ''}
    ${collection()}
    <div class="rule"></div>${caption('The quarter')}<div class="totals">${totalLabel(game.model.history.at(-1).counts)}</div>
    ${button('fork', icon('group') + 'Explore population model ' + arrow, 'wide')}
    <p class="fine">Your life pauses while the model runs. The copy starts at the last dawn.</p>
    ${game.log.length ? caption('Record of days') : ''}
    ${[...game.log]
      .reverse()
      .map(
        ([d, line, delta]) =>
          `<div class="entry"><small>${d + 1}</small><span>${line} ${change(delta)}</span></div>`,
      )
      .join('')}`,
    'journal',
  )
}
function visits() {
  if (!game.calls.length) return ''
  return (
    '<div class="rule"></div>' +
    caption('Household requests') +
    game.calls
      .map(
        (c) =>
          '<div class="entry"><small>' +
          (c.day + 1) +
          '</small><span>' +
          c.name +
          ' · ' +
          statuses[game.model.people[c.id].state] +
          ' · ' +
          (c.missed ? 'Missed' : c.label) +
          '</span></div>',
      )
      .join('')
  )
}
function listPlaces() {
  show(`${caption(cityName(game.city) + ' · ' + district(game.city))}<h2>Places</h2>
   ${button('atlas', icon('compass') + ' City & countryside map', 'wide primary')}${button('trails', 'Hidden places and letters', 'wide')}${button('directory', 'Open doors · Find a shop or workshop', 'wide')}${explore.invite()}
   ${places(game.city)
     .map((p, i) =>
       button(
         'visit',
         icon(placeIcons[i]) +
           '<span>' +
           p +
           '<small>' +
           actions(game, i)
             .map((o) => o[1])
             .join(' · ') +
           '</small></span>' +
           arrow,
         'choice',
         i,
       ),
     )
     .join('')}`)
}
function shortage(cost) {
  return Object.entries(cost).flatMap(([key, value]) => {
    const n = (key === 'health' ? 1 : 0) - game[key] - value
    return n > 0 ? [[key, n]] : []
  })
}
function taskHint(t) {
  const missing = shortage(t[2])
  return missing.length ? ' · Need ' + missing.map(([key, n]) => n + ' more ' + key).join(', ') : ''
}
function lead(i) {
  const task = options.find((t) => t.at(-1) === 'quest' || t[4] === 'household')
  if (!task) return ''
  const [key] = shortage(task[2])[0] || []
  if (!key) return ''
  const dest = { coin: quest(game).work === 3 ? 1 : quest(game).work, bread: 3, health: 0, favor: 5 }[key]
  if (dest === i) return '<p class="fine">You can get more ' + key + ' here.</p>'
  return button('visit', 'Get ' + key + ' at ' + places(game.city)[dest] + arrow, 'wide', dest)
}
function syncView() {
  const first = world?.first
  app.classList.toggle('firstPerson', !!first)
  const eye = $('[data-action=eyes]')
  if (eye) {
    eye.setAttribute('aria-pressed', !!first)
    eye.title = first ? 'Return to third person (C)' : 'First person (C)'
    eye.setAttribute('aria-label', eye.title)
  }
  const top = world?.overhead
  const el = $('[data-action=top]')
  if (el) {
    el.setAttribute('aria-pressed', !!top)
    el.title = top ? 'Return to street view (V)' : 'Overhead view (V)'
    el.setAttribute('aria-label', el.title)
  }
  app.classList.toggle('overhead', !!top)
}
function hud() {
  app.classList.toggle('indoors', !!world?.room)
  app.classList.toggle('afterHours', !!game.night)
  if (game.night && !game.story.orders) {
    $('#panel').innerHTML =
      `<div class="lifehud">${rounds.active() ? rounds.controls() : ''}${world?.room ? explore.controls() + '<div id="near"></div>' : '<div id="windowNight"></div>'}
    <div class="zoom">${tool('top', 'Overhead view (V)', 'overhead')}${tool('eyes', 'First person (C)')}${tool('in', 'Zoom in', 'plus')}${tool('out', 'Zoom out', 'minus')}${tool('center', 'Reset view', 'compass')}</div>
    </div>`
    world.update(false, !!modal, 3)
    syncView()
    return
  }
  world.guide(null)
  const job = quest(game),
    m = game.model,
    list = nextTasks(game)
  const call = letter(game)
  if (call) list.push(careTask(call))
  const state = game.fever
    ? 'Fever · ' + game.fever + (game.fever === 1 ? ' night' : ' nights')
    : game.immune
      ? 'Recovered'
      : game.risk + '% risk'
  $('#panel').innerHTML = `<div class="lifehud">
    ${explore.controls()}<div class="player"><button class="bare" data-action="journal">${portrait(game.face)}<span><b>${game.name}</b><small>${job.job} · ${state}</small></span></button>${stats()}</div>
    ${button('care', portrait(patient(game).face) + '<span>' + patient(game).name + '<small>' + patient(game).note + '</small></span><i>' + '◆'.repeat(patient(game).support) + '◇'.repeat(2 - patient(game).support) + '</i>', 'care')}
    <div class="day"><b>${cityName(game.city)}</b><span>${date(game.city, m.day)}</span>
      <small>Day ${Math.min(m.day + 1, 7)} / 7 &nbsp;·&nbsp; ${hours[game.hour] || 'Night'} &nbsp; <i>${'◆'.repeat(3 - game.hour) + '◇'.repeat(game.hour)}</i></small>
    </div>
    <div class="goal"><div class="steps">${Array.from({ length: 5 }, (_, i) => '<i class="' + (i < game.stage ? 'complete' : i === game.stage ? 'current' : '') + '"></i>').join('')}</div>${button('journal', icon('quill', 18) + (call ? 'Help ' + call.name + ' today' : job.title), 'bare promise')}
      ${list.length ? list.map((t) => button('visit', '<span>' + t[1] + '<small>' + places(game.city)[t[0]] + taskHint(t) + '</small></span>' + arrow, 'task', t[0])).join('') : button('journal', 'Promise kept · Reach day seven', 'bare task')}
    </div>
    <div class="dock">${button('places', icon('compass') + ' Places')}${button('people', icon('group') + ' People' + (game.met.some((i) => returnGift(game, i)) ? ' •' : ''))}${button('journal', icon('book') + ' Journal')}</div>
    <div class="zoom">${tool('top', 'Overhead view (V)', 'overhead')}${tool('eyes', 'First person (C)')}${tool('in', 'Zoom in', 'plus')}${tool('out', 'Zoom out', 'minus')}${tool('center', 'Reset view', 'compass')}</div>
    <div id="near"></div><button data-action="visit" class="pin landmark" id="landmark" hidden></button>
    </div>`
  document.querySelectorAll('#labels .pin').forEach((node, i) =>
    node.classList.toggle(
      'gold',
      list.some((t) => t[0] === i),
    ),
  )
  world?.update(false, !!modal, game.hour)
  syncView()
}
function optionList() {
  return options
    .map((opt, i) => {
      const [place, title, cost, level, flag] = opt
      const isQuest = opt.at(-1) === 'quest' || flag === 'household' || flag === 'care'
      const note =
        flag === 'relief'
          ? ' · Aid this area tonight'
          : flag === 'care'
            ? ' · 1 visit'
            : flag === 'trade' && game.hour < 2 && game.story.rushDay !== game.model.day
              ? ' · Bonus orders'
              : ''
      const riskNow = risk(game, place, level)
      const need = shortage(cost)
        .map(([key, n]) => 'Need ' + n + ' more ' + key)
        .join(', ')
      return `<button class="choice ${isQuest ? 'quest' : ''}" data-action="act" data-index="${i}" ${can(game, cost) ? '' : 'disabled'}>
      ${icon(isQuest ? 'quill' : flag === 'relief' ? 'health' : placeIcons[place])}<span>${title}<small>${change(cost)}${Object.keys(cost).length ? ' · ' : ''}${danger(riskNow)}${note}${need ? '<b class="need">' + need + '</b>' : ''}</small></span>${arrow}</button>`
    })
    .join('')
}
function place(i) {
  if (survey) {
    survey.select(i)
    return
  }
  const m = game.model,
    job = quest(game)
  options = actions(game, i)
  const here = options.some((t) => t.at(-1) === 'quest')
  const call = letter(game)
  const flavor = [
    'The street sounds different through the shutters. A single loaf will see you through the night.',
    game.city === 'damascus'
      ? 'The muleteers sleep on their bundles. Only the men at the scales are awake.'
      : 'Grain dust hangs in the light from the open doors. A barge is waiting to unload.',
    game.city === 'damascus'
      ? 'There is powdered sumac in the seams of every purse in this lane.'
      : 'The fish sellers are already pouring water over the last of the morning catch.',
    'The baker cuts a notch in a stick for each loaf sold on credit.',
    'There is scarcely room to turn among the beds. Volunteers are needed for the night.',
    game.city === 'damascus'
      ? 'The water sellers count the empty skins before making another round.'
      : 'A boat bumps against a wooden post. Its owner is looking for another pair of hands.',
  ]
  show(
    `${scene(i, places(game.city)[i], hours[game.hour] + ' · ' + (3 - game.hour) + (game.hour === 2 ? ' action left · ' : ' actions left · ') + m.history.at(-1).zones[i][2] + ' ill')}${stats()}
  ${findControls(i)}
  ${patient(game).home === i && patient(game).state === 2 ? careInfo() : ''}
  ${call?.place === i ? '<div class="request">' + portrait(call.face) + '<div><b>' + call.name + ' · Today only</b><p>“' + call.story + '”</p></div></div>' : ''}
  <p>${call?.place === i ? 'Visiting gives this area a better chance of recovery tonight.' : here && game.stage === job.tasks.length ? job.choice : flavor[i]}</p>
  ${optionList()}${lead(i)}${explore.placeControls(i)}

  ${button('places', icon('compass', 16) + ' Other places', 'bare mini')}`,
    'place',
  )
}
function npc(i) {
  if (i === game.neighbors.length) return checkOn()
  const p = game.neighbors[i],
    data = neighbor(game, i)
  options = data.list
  show(
    `<div class="identity">${portrait(p.face)}<div>${caption(statuses[game.model.people[i].state] + ' · ' + p.job)}<h2>${p.name}</h2></div></div>
    ${explore.routine(i)}<p class="ital">“${data.topic}”</p>${stats()}${returnGift(game, i) ? button('gift', 'Accept gift ' + change(returnGift(game, i)), 'wide primary', i) : optionList()}
    ${button('doorstep', 'Visit this household', 'wide', (world.clock.names.get(i).lodging || world.clock.names.get(i).house).id)}
    ${button('close', 'Take your leave', 'bare mini')}`,
    'place',
  )
}
function evening() {
  const [title, text, ...opts] = nightEvent(game)
  show(
    `${scene([0, 3, 5].includes(game.model.day) ? (game.city === 'venice' ? 5 : 1) : 0, title, 'Night ' + (game.model.day + 1) + ' · ' + cityName(game.city))}<p>${text}</p>${stats()}
    ${opts.map(([label, cost, extra], i) => `<button class="choice" data-action="sleep" data-index="${i}" ${can(game, cost) ? '' : 'disabled'}><span>${label}<small>${change(cost)}${Object.keys(cost).length ? ' · ' : ''}${danger(game.immune || game.fever ? 0 : Math.min(100, game.risk + extra))}</small></span>${arrow}</button>`).join('')}
    ${button('rounds', icon('lantern', 23) + '<span>Lantern rounds<small>' + (served(game) ? 'Walk the streets again' : 'Go out before supper · Help one household') + '</small></span>' + arrow, 'wide watchInvite')}
    <p class="fine">${game.urban.supper?.day === game.model.day ? 'Supper is waiting at ' + game.urban.supper.name + '.' : 'Supper costs 1 bread. Going hungry costs 2 health.'} ${game.fever ? 'Your fever will cost 1 health tonight.' : ''}</p>`,
    'night',
    true,
  )
}
function ending() {
  save()
  logLife()
  const alive = game.health > 0
  show(
    `${caption(game.name + ' · Day ' + game.model.day)}<h2>${alive ? (game.settled ? 'A promise kept' : 'Seven days survived') : 'The last night'}</h2>
    <div class="honors">${[
      [alive, 'Survived'],
      [game.settled, 'Kept promise'],
      [patient(game).support === 2, 'Two visits'],
    ]
      .map(([v, t]) => '<span class="' + (v ? 'earned' : '') + '">' + (v ? '◆ ' : '◇ ') + t + '</span>')
      .join('')}</div>
    <p>${game.settled || 'You never finished the work you set out to do.'}</p>
    <p>${alive ? 'You lived through the week.' : 'Your neighbors carried you out at first light.'} You befriended ${game.met.length} ${game.met.length === 1 ? 'neighbor' : 'neighbors'} and spent ${game.helped} ${game.helped === 1 ? 'shift' : 'shifts'} helping the sick.</p>
    ${game.story.postscript ? '<p class="ital">' + game.story.postscript + '</p>' : ''}
    ${careInfo()}${visits()}${ledger(game, portrait)}<div class="rule"></div>${caption('The quarter')}<div class="totals">${totalLabel(game.model.history.at(-1).counts)}</div>
    <div class="actions">${button('menu', 'Cities')}${button('again', 'Another life ' + arrow, 'primary')}</div>`,
    'ending',
    true,
  )
}
async function startGame(observe = false, follow = false) {
  clean()
  mode = observe ? 'model' : 'life'
  music(game.city)
  app.className = mode
  app.innerHTML = `<div class="backdrop ${game.city}"></div><canvas id="world" aria-label="Walkable street in ${cityName(game.city)}"></canvas>
    <div class="wash"></div><div id="labels" class="${game.city}">
    ${places(game.city)
      .map((name, i) =>
        button(
          'visit',
          observe ? '' : icon(placeIcons[i], 17) + '<span>' + name + '</span>',
          observe ? 'cluster' : 'pin',
          i,
        ),
      )
      .join('')}
    ${observe ? '' : '<span id="self">◆</span><button id="glint" aria-label="Look at lost property" title="Look at lost property" data-action="search">✦</button>'}</div><div id="panel"></div>
    <div class="gamebar">${observe ? button('leave', icon('back') + '<span>' + (returnToLife ? 'Resume life' : 'Cities') + '</span>', 'leave') : ''}${audio()}${tool('help', 'How to play')}${!observe ? tool('pause', 'Menu', 'menu') : ''}</div>
    <div id="info"></div><div id="notice" role="status"></div><div id="dialog"></div>
    <div class="loading">${emblem}${caption('Entering ' + district(game.city))}</div>`
  const nodes = [...document.querySelectorAll('#labels button')],
    self = $('#self')
  const canvas = $('#world')
  const glint = $('#glint')
  function labels(points, hero, near, find) {
    if (!observe && game.night && !world?.room) {
      const buttonNode = $('.watchOptions .primary')
      if (buttonNode && near <= -6 && near >= -9) {
        buttonNode.textContent = explore.nearText(near) + ' · E'
        buttonNode.dataset.action = 'near'
      } else if (buttonNode) buttonNode.dataset.action = 'guide'
      return
    }
    if (glint) {
      glint.hidden =
        !find || find[0] < 18 || find[0] > innerWidth - 18 || find[1] < 44 || find[1] > innerHeight - 32
      if (find && !glint.hidden) {
        if (Math.hypot(find[0] - hero[0], find[1] - hero[1]) < 48) find[0] += 59
        glint.style.left = find[0] + 'px'
        glint.style.top = find[1] + 'px'
      }
    }
    const pins = []
    points.forEach(([x, y, z], i) => {
      if (observe) return
      const el = nodes[i]
      if (find && !glint?.hidden && Math.abs(find[0] - x) < 83 && Math.abs(find[1] - y) < 46) y = find[1] - 42
      if (Math.abs(hero[0] - x) < 82 && y > hero[1] - 15 && y < hero[1] + 79) y = hero[1] - 28
      if (y < 247 && x < 345) y = innerWidth < 701 ? Math.max(y, 187) : 247
      if (y < 120 && Math.abs(x - innerWidth / 2) < 121) y = 141
      if (y < 262 && x > innerWidth - 190) y = innerWidth < 701 ? 226 : 292
      for (const [u, v] of pins) if (Math.abs(x - u) < 145 && Math.abs(y - v) < 39) y = v + 42
      const visible = z <= 1 && x >= 40 && x <= innerWidth - 40 && y >= 30 && y <= innerHeight - 35
      el.hidden = !visible
      if (!visible) return
      x = Math.min(innerWidth - 66, Math.max(66, x))
      pins.push([x, y])
      el.style.left = Math.round(x) + 'px'
      el.style.top = Math.round(y) + 'px'
    })
    if (self) {
      self.style.left = hero[0] + 'px'
      self.style.top = hero[1] + 'px'
      const el = $('#near')
      if (
        el &&
        (el.dataset.id !== String(near) || (world?.room && el.dataset.label !== explore.nearText(near)))
      ) {
        el.dataset.id = near
        el.dataset.label = explore?.nearText(near)
        el.innerHTML = explore?.nearText(near)
          ? button('near', '<kbd>E</kbd> ' + explore.nearText(near))
          : near === -2
            ? button('search', '<kbd>E</kbd> Lost property')
            : near < 0
              ? ''
              : button(
                  'near',
                  '<kbd>E</kbd> ' +
                    (near < 6
                      ? places(game.city)[near]
                      : 'Talk to ' + (world.clock?.names.get(near - 6) ?? game.story).name),
                )
      }
    }
  }
  function hover(i, x, y, description) {
    const box = $('#info')
    const person = world.clock?.names.get(i) ?? game.story
    box.textContent =
      description ||
      (i < 0 ? '' : person.name + ' · ' + (person.job ?? person.relation) + ' · ' + statusLine(person))
    box.style.left = Math.min(x + 15, innerWidth - 186) + 'px'
    box.style.top = y - 38 + 'px'
  }
  try {
    const [{ makeWorld }, image] = await loadEngine()
    if (!canvas.isConnected) return
    world = makeWorld(canvas, image, game, {
      save,
      report: testing ? () => lab?.report() : undefined,
      view() {
        syncView()
        save()
      },
      resize() {
        explore?.redraw()
      },
      frame(...args) {
        if (game.night && !world?.room) {
          rounds?.frame(...args)
          const windowNode = $('#windowNight'),
            house = args[3]
          if (windowNode) {
            const id =
              !world.offStreet && Math.hypot(args[0][0] - house.door[0], args[0][1] - house.door[1]) < 4.5
                ? house.id
                : -1
            if (windowNode.dataset.id !== String(id)) {
              windowNode.dataset.id = id
              windowNode.innerHTML = id >= 0 ? button('shutters', 'Window', '', id) : ''
            }
          }
        } else explore?.frame(...args)
      },
      change() {
        hud()
        save()
      },
      interact,
      shutters(id) {
        explore.action('shutters', id)
      },
      damage(message) {
        hud()
        save()
        notify(message)
      },
      object(o) {
        explore.indoor.object(o)
      },
      resident(a) {
        explore.indoor.resident(a)
      },
      travel: notify,
      stop(i) {
        save()
        explore.arrival(i)
      },
      local(i) {
        explore.local(i)
      },
      desk() {
        explore.desk()
      },
      observing: observe,
      hover,
      labels,
      place,
      npc,
      found,
      places: listPlaces,
    })
  } catch (error) {
    if (!canvas.isConnected) return
    console.error(error)
    show(
      '<h2>The street could not load</h2><p>Reload the page to get the latest game files. If the problem persists, check that WebGL 2 is available in your browser.</p>' +
        button('menu', 'Return to cities'),
      'info',
      true,
    )
    $('.loading').remove()
    return
  }
  if (observe) {
    survey = observer(game)
    if (follow) survey.follow(game.story.id)
    else survey.render()
    world.update(true, false, 0)
  } else {
    explore = exploration(game, world, {
      show,
      close,
      notify,
      save,
      hud,
      icon,
      button,
      portrait,
      stats,
      place,
      findControls,
      plate,
      sourceNote,
      talk(i) {
        if (i === game.story.id && game.model.people[i].state === 2) checkOn()
        else if (i < game.neighbors.length) npc(i)
        else explore.local(i)
      },
      actAt(choice) {
        options = [choice]
        action('act', 0)
      },
    })
    rounds = nightUI(game, world, {
      button,
      show,
      close,
      notify,
      save,
      hud,
      icon,
      portrait,
      stats,
      caption,
      change,
      evening,
      cue,
    })
    hud()
    save()
    if (testing) lab = setup(world, game, hud)
    else if (game.story.orders) orders()
    else if (game.night && !rounds.active()) evening()
    else if (!game.log.length && !world.offStreet) notify('WASD to walk · Shift to run · Space to jump')
  }
  requestAnimationFrame(() => requestAnimationFrame(() => $('.loading')?.remove()))
}
function pause() {
  save()
  show(`${caption(cityName(game.city) + ' · Day ' + (game.model.day + 1))}<h2>Life paused</h2>${picker()}
    ${button('close', 'Resume life', 'wide primary')}${button('help', 'How to play', 'wide')}
    ${button('fork', 'Population model', 'wide')}
    ${testing ? button('exitLab', 'Leave playtest', 'wide') : button('lab', 'Playtest this location', 'wide')}
    ${button('menu', testing ? 'Choose another life in playtest' : 'Save and return to cities', 'wide')}`)
}
function interact() {
  if (world.traversalAction()) return
  if (game.night && !world.room) return rounds.action('guide')
  const i = world.nearest()
  if (explore?.interact(i)) return
  if (i === -2) world.search()
  else if (i < 0) listPlaces()
  else if (i < 6) world.visit(i)
  else world.talk(i - 6)
}
function restore() {
  game = saved
  returnToLife = false
  startGame()
}
function watch(city) {
  game = rollLife(city, newSeed())
  startGame(true)
}
function action(key, i) {
  if (document.querySelector('.loading') && !world && key !== 'audio') return
  if (key !== 'audio') cue('tap')
  if (rounds?.action(key, i)) return
  if (explore?.action(key, i)) return
  switch (key) {
    case 'aboutArt':
      $('#styles')?.hidePopover?.()
      show(artNotes(), 'artNotes')
      break
    case 'skin':
      setSkin(i)
      if (modal === 'artNotes') show(artNotes(), 'artNotes')
      for (const node of app.querySelectorAll('.picker [data-action="skin"]')) {
        node.setAttribute('aria-pressed', Number(node.dataset.index) === i)
      }
      if (!modal) {
        $('#styles')?.hidePopover?.()
        $('.styleToggle')?.focus({ preventScroll: true })
      }
      break
    case 'audio':
      toggle()
      $('[data-action=audio]').outerHTML = audio()
      break
    case 'fullscreen':
      if (document.fullscreenElement) document.exitFullscreen()
      else document.documentElement.requestFullscreen?.()
      break
    case 'damascus':
    case 'venice':
      roll(key)
      break
    case 'history':
      chronicles()
      break
    case 'replay': {
      const life = book[i]
      close()
      roll(life.city, false, rollLife(life.city, life.seed))
      break
    }
    case 'again':
      clean()
      roll(game.city, true)
      break
    case 'choose':
      chooseLife(i)
      break
    case 'care':
      checkOn()
      break
    case 'search':
      if (modal) close()
      world.search()
      break
    case 'trace':
      if (trace(game)) {
        hud()
        save()
        pursue(game.model.day)
      }
      break
    case 'pursue':
      pursue(i)
      break
    case 'folio':
      folio(i)
      break
    case 'answerFind': {
      const day = Math.floor(i / 2)
      if (resolveFind(game, day, i % 2)) {
        hud()
        save()
        folio(day)
      }
      break
    }
    case 'claim': {
      const delta = claim(game, i === 1)
      close()
      hud()
      save()
      if (delta) notify((i ? 'Kept it · ' : 'Returned it · ') + change(delta))
      break
    }
    case 'talk':
      close()
      world.talk(i)
      break
    case 'people':
      people()
      break
    case 'gift': {
      const delta = collectGift(game, i)
      close()
      hud()
      save()
      if (delta) notify(game.neighbors[i].name + ' returned a favor · ' + change(delta))
      break
    }
    case 'draw':
      press(game)
      save()
      orders()
      break
    case 'bank': {
      const delta = settle(game)
      close()
      hud()
      save()
      notify('Shift complete · ' + (change(delta) || 'Wages paid'))
      break
    }
    case 'reroll':
      roll(game.city, true)
      break
    case 'start':
      startGame()
      break
    case 'continue':
      restore()
      break
    case 'menu':
      menu()
      break
    case 'lab': {
      save()
      const url = new URL(testLink(world, game))
      url.searchParams.set('rate', '0')
      try {
        sessionStorage.setItem('plague-v2-playtest', JSON.stringify(game))
        url.searchParams.set('copy', '1')
      } catch {}
      location.href = url.href
      break
    }
    case 'exitLab':
      try {
        sessionStorage.removeItem('plague-v2-playtest')
      } catch {}
      location.search = ''
      break
    case 'pause':
      pause()
      break
    case 'close':
      close()
      break
    case 'help':
      help()
      break
    case 'places':
      listPlaces()
      break
    case 'journal':
      journal()
      break
    case 'observe':
      watch(saved?.city || 'damascus')
      break
    case 'follow':
    case 'fork':
      save()
      game = structuredClone(game)
      returnToLife = true
      startGame(true, key === 'follow')
      break
    case 'leave':
      if (returnToLife) restore()
      else menu()
      break
    case 'other':
      watch(game.city === 'damascus' ? 'venice' : 'damascus')
      break
    case 'settings':
      show(survey.settings(), 'settings')
      break
    case 'visit':
      if (modal) close()
      world.visit(i)
      break
    case 'near':
      interact()
      break
    case 'eyes':
      world.eyes()
      break
    case 'top':
      world.top()
      break
    case 'in':
    case 'out':
    case 'center':
      world.adjust(key === 'in' ? -3 : key === 'out' ? 3 : 0)
      break
    case 'act': {
      const choice = options[i]
      const settled = game.settled
      if (act(game, choice)) {
        explore.social.helped(choice)
        close()
        hud()
        save()
        cue('act')
        if (choice[4] === 'trade' && openOrders(game)) {
          save()
          orders()
        } else if (!settled && game.settled) {
          show(
            caption('Promise kept') +
              '<h2>' +
              quest(game).title +
              '</h2><p>' +
              game.settled +
              '</p><p class="fine">Households in the quarter are asking for help. Each request lasts one day. You can follow their fates in your journal.</p>' +
              button('accept', 'Continue ' + arrow, 'wide primary'),
            'settled',
            true,
          )
        } else if (game.night) evening()
        else notify(choice[1] + ' &nbsp; ' + change(choice[2]))
      }
      break
    }
    case 'accept':
      close()
      if (game.night) evening()
      break
    case 'sleep': {
      const news = night(game, i)
      if (!news) return
      const bed = game.urban.supper
      if (!game.over && bed?.day === game.model.day - 1 && bed.lot != null) {
        world.clock.sample(0)
        world.enter(bed.lot)
      }
      save()
      hud()
      cue('day')
      if (game.over) ending()
      else
        show(
          `${caption(date(game.city, game.model.day))}<h2>Day ${game.model.day + 1}</h2>
        <p>${news.join(' ')}</p>${stats()}${explore.social.dawn()}${button('close', (world.room ? 'Start the day' : 'Into the street') + ' ' + arrow, 'wide primary')}`,
          'dawn',
          true,
        )
      break
    }
    default:
      survey?.action(key, i)
  }
}
app.addEventListener('click', (e) => {
  const node = e.target.closest('[data-action]')
  if (node && !node.disabled && (!modal || node.closest('#dialog')))
    action(node.dataset.action, Number(node.dataset.index))
})
app.addEventListener('input', (e) => {
  if (e.target.id === 'rewind') survey.action('scrub', Number(e.target.value))
})
app.addEventListener('submit', (e) => {
  e.preventDefault()
  const { size, household, bustle, seed } = Object.fromEntries(new FormData(e.target))
  survey.reset({ size: +size, household: +household, bustle: +bustle }, +seed)
  close()
})
document.addEventListener('keydown', (e) => {
  if (e.target.matches('input,select,textarea') || (!world && $('.loading'))) return
  if (e.key === 'Escape') {
    if (modal) {
      if (!['night', 'ending', 'settled', 'ordersPanel'].includes(modal)) close()
    } else if (mode === 'life') pause()
    else if (mode === 'roll') menu()
    else if (survey) action('leave')
  }
  if (modal || e.ctrlKey || e.metaKey || e.repeat) return
  if (e.key.toLowerCase() === 'h' && mode === 'life') app.classList.toggle('unframed')
  if (e.key === 'F8' && !testing && mode === 'life') {
    e.preventDefault()
    action('lab')
    return
  }
  if (mode === 'life' && explore) {
    if (e.key.toLowerCase() === 'i') explore.indoor.pack()
    if (e.key.toLowerCase() === 'b' && world.room) explore.indoor.guide()
  }
  if (mode === 'life' && explore && !game.night) {
    if (e.key.toLowerCase() === 'j') journal()
    if (e.key.toLowerCase() === 'g') explore.action('atlas')
    if (e.key.toLowerCase() === 'm') listPlaces()
    if (e.key.toLowerCase() === 'p') people()
  }
  if (survey && e.code === 'Space') {
    e.preventDefault()
    survey.action('play')
  }
})
window.addEventListener('pagehide', save)
if (testing) {
  if (new URLSearchParams(location.search).has('copy')) {
    try {
      const clone = JSON.parse(sessionStorage.getItem('plague-v2-playtest'))
      if (clone?.seed === initial.seed && clone.city === initial.city && clone.model.day === initial.day) {
        game = clone
        introduce(game)
        game.urban.pulse = 0
        game.urban.inside = null
      }
    } catch {}
  }
  if (!game) {
    game = rollLife(initial.city, initial.seed)
    for (let i = 0; i < initial.day; i++) step(game.model)
  }
  game.hour = initial.hour
  game.night = initial.hour === 3
  if (game.urban) game.urban.outAtNight = game.night
  startGame()
} else menu()

window.addEventListener('resize', () => explore?.redraw())
