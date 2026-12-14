import { remember, rumor, news } from './quarter.js'
import { articles, buildings, buildingType, sites, storehouse } from './buildings.js'
const floorName = (i) => ['Ground floor', 'First floor', 'Second floor', 'Third floor'][i]
const jobs = {
  loom: ['Work the loom', 'You pass the shuttle and beat the new line of thread into place.', 'silk'],
  oven: ['Bake a loaf', 'You draw a blistered loaf from the hot stone.', 'bread'],
  flour: ['Measure flour', 'The wooden scoop leaves a clean cut in the flour.', 'bread'],
  mill: ['Turn the mill', 'The upper stone catches. Flour falls into the cloth.', 'bread'],
  wheel: ['Turn the wheel', 'You shape the lip. The potter gives you a fired jug in exchange.', 'jug'],
  press: ['Work the press', 'Juice runs into the waiting tub. The grower pays you in fruit.', 'fruit'],
  herb: ['Grind the herbs', 'A pinch of dried mint releases a sharp, cool scent.', 'perfume'],
  still: ['Collect the rose water', 'A cool drop runs down the copper beak.', 'perfume'],
  wax: ['Dip a wick', 'Each dip leaves a slender, pale skin of wax.', 'candle'],
  metal: ['Polish a bowl', 'Your reflection comes back in a circle of copper.', 'bowl'],
  catch: ['Pack the catch', 'You tuck salt between the fish and fold the wrapping tight.', 'fish'],
  kitchen: ['Knead the dough', 'Your palms smell of dough and woodsmoke.', 'bread'],
  fruit: ['Sort the fruit', 'You set the bruised fruit aside to eat first.', 'fruit'],
  tally: ['Check the weights', 'You find the missing weight tucked into the grain sack.'],
  study: ['Copy a letter', 'The last line runs into the margin. The writer thanks you.'],
  cargo: ['Check the delivery', 'One bale bears the wrong mark. You return it to the carrier.'],
  bed: ['Change the linen', 'You fold the old sheet into a basket and draw a fresh one over the bed.'],
  bench: ['Listen for news', 'Someone mentions a household that could use help before dark.'],
  pool: ['Draw water', 'The household’s pitcher fills with a hollow song.'],
  basin: ['Wash your hands', 'Warm water runs over your fingers.'],
  bookcase: [
    'Read a page',
    'Ink has soaked through a leaf. A reader has traced the missing words along the edge.',
  ],
  mat: ['Straighten the carpet', 'You lay the edge flat and step back into the shade.'],
  candlebank: ['Light a taper', 'A point of light joins the others.'],
  altar: ['Keep a moment of silence', 'A voice comes from behind the screen, then falls silent.'],
  niche: ['Listen in the prayer hall', 'A low voice carries all the way across the stone.'],
  font: ['Pause by the font', 'The water mirrors the lamp overhead.'],
  glass: ['Count the glass', 'You find a hairline crack and set one piece aside.'],
  lectern: ['Listen to the reading', 'A page turns. The last words linger in the rafters.'],
  chest: ['Sort the linen', 'Beneath a faded sheet, a bright length of braid has kept its color.'],
  pots: ['Sort the pots', 'You turn each jar over to find the mark on its foot.'],
}
const uses = {
  bread: ['Eat bread', 'Under the crisp crust the crumb is still warm.'],
  fruit: ['Eat the fruit', 'Sweet juice runs down your wrist.'],
  fish: ['Eat salt fish', 'A fierce salty bite. You wish for a drink.'],
  perfume: ['Smell the perfume', 'Roses first, then a trace of bitter peel and the wax of the stopper.'],
  flask: ['Look through the glass', 'The world turns blue. A trail of tiny bubbles climbs the neck.'],
  book: ['Read the margin', 'Someone has added up the price of three journeys in a very small hand.'],
  silk: ['Feel the weave', 'Turn the fold and the red crosses the blue, like evening light on water.'],
  jug: ['Listen at the rim', 'A low note rises as you tip the jug.'],
  bowl: ['Ring the bowl', 'The metal quivers with a clear, thin note.'],
  candle: ['Smell the wax', 'Honey and smoke cling to the wick.'],
}
const edible = (k) => ['bread', 'fruit', 'fish'].includes(k)
const badge = (s) => '<span class="eyebrow">' + s + '</span>'
const name = (k) => articles[k][0]
const title = (s) => '<h2>' + s + '</h2>'
const hint = (s) => '<p class="fine">' + s + '</p>'
export function roomUI(g, w, ui) {
  const { show, close, notify, button, hud, save, portrait, stats } = ui,
    m = w.map,
    u = g.urban
  const bag = (u.bag ??= [])
  let target,
    person,
    packIndex,
    menuTargets = []
  const publicSites = sites(m.east)
  const welcome = () => u.memories?.[w.room.site == null ? 'lot' + u.inside : 'site' + w.room.site]
  const gossip = () => rumor(g, welcome())
  const mine = () => w.room.site == null && m.lots[u.inside] === m.homes[0]
  const own = (o) => o.owned || mine()
  const finish = (text) => {
    close()
    hud()
    save()
    if (text) notify(text)
  }
  const add = (k) => {
    if (bag.length >= 8) return false
    bag.push(k)
    return true
  }
  const full = 'Your satchel is full. Set something down first.'
  const summary = () => badge(w.room.layout + ' · ' + floorName(w.room.level))
  function location(i) {
    const k = publicSites[i]
    return k
      ? button('publicDoor', 'Enter ' + (k === 'church' ? m.stops[i][0] : buildings[k][0]), 'wide primary', i)
      : ''
  }
  function directory() {
    const kinds = new Map()
    const dist = (lot) => Math.hypot(lot.door[0] - g.pos[0], lot.door[1] - g.pos[1])
    for (const lot of m.lots) {
      if (lot.status?.closed) continue
      const k = buildingType(lot, m.east)
      if (!kinds.has(k) || dist(lot) < dist(kinds.get(k))) kinds.set(k, lot)
    }
    const rows = [...kinds]
      .sort((a, b) => dist(a[1]) - dist(b[1]))
      .map(([kind, lot]) =>
        button(
          'doorstep',
          '<span>' + buildings[kind][0] + '<small>' + lot.district + '</small></span>',
          '',
          lot.id,
        ),
      )
      .join('')
    show(
      badge('By trade and use') +
        title('Open doors') +
        hint('Visit the nearest example of each kind. For a public building, choose its name below.') +
        '<div class="roomslist">' +
        rows +
        '</div>' +
        badge('Public buildings') +
        '<div class="roomslist">' +
        Object.keys(publicSites)
          .map((i) => button('visit', m.stops[i][0], '', i))
          .join('') +
        '</div>',
      'housePanel',
    )
  }
  function guide() {
    const r = w.room
    if (!r) return
    menuTargets = r.targets()
    const row = (o) => button('goObject', o.label, '', menuTargets.indexOf(o))
    const buttons = menuTargets
      .filter((o) => !o.body)
      .sort((a, b) => a.zone - b.zone)
      .map(row)
      .join('')
    const things = r.sim.loose.map(row).join('')
    const people = r.society.present.map((a) => button('meet', a.name + ' · ' + a.job, '', a.index)).join('')
    show(
      summary() +
        title(r.title(w.diagnostics().pos)) +
        hint(
          'Select a destination to walk there. Click the scene or press E to interact. Press I for your satchel.',
        ) +
        '<div class="roomslist">' +
        buttons +
        '</div>' +
        (things ? badge('Loose objects') + '<div class="roomslist">' + things + '</div>' : '') +
        (people ? badge('Here now') + '<div class="roomslist">' + people + '</div>' : '') +
        (r.site == null && r.kind !== 'garden' ? ui.social.house(m.lots[u.inside]) : '') +
        (r.site == null && r.kind !== 'garden' && news(m.lots[u.inside]?.status)
          ? hint(news(m.lots[u.inside].status))
          : '') +
        (r.site == null && r.kind !== 'garden' && !g.night
          ? button('desk', 'Household requests', 'wide')
          : '') +
        button('pack', 'Satchel · ' + bag.length + '/8', 'wide'),
      'housePanel',
    )
  }
  function pack() {
    const items = bag.map((k, i) => button('packItem', name(k), '', i)).join('')
    show(
      badge('Possessions · ' + bag.length + '/8') +
        title('Satchel') +
        (items
          ? '<div class="roomslist">' + items + '</div>'
          : hint('Empty. Buy goods at a counter or pick up loose objects.')) +
        stats() +
        hint(
          'Bread in your provisions pays for supper. Store a loaf from your satchel to add it to your provisions.',
        ) +
        (w.room ? button('floorGuide', 'Explore this floor', 'wide') : ''),
      'housePanel',
    )
  }
  function article(k, carrying) {
    const food = edible(k)
    return (
      button('taste', uses[k][0] + (food && g.health < 5 ? ' · +1 health' : ''), 'wide primary') +
      (k === 'bread' && carrying ? button('provision', 'Save for supper · +1 bread', 'wide') : '') +
      (!carrying ? button('take', own(target) ? 'Take' : 'Take without asking', 'wide') : '') +
      (carrying && w.room
        ? button('setDown', 'Set down', 'wide') + button('toss', 'Throw forward', 'wide')
        : '') +
      (articles[k][4] && w.room ? button('smash', 'Break', 'wide') : '')
    )
  }
  function resident(a) {
    if (!w.room || !a) return
    person = a
    const r = w.room,
      s = r.store
    const relative = a.indoorOnly ? a.relation : a.relation ? 'Lives with ' + a.relation : 'Lives here'
    show(
      summary() +
        '<div class="kin">' +
        portrait(a.face) +
        title(a.name) +
        '</div>' +
        badge(a.job) +
        '<p>' +
        relative +
        '. ' +
        a.task.text +
        '.</p>' +
        (s.trust < 0 && !welcome()?.report
          ? hint('The household remembers what ' + s.witness + ' saw. Sharing food may help.')
          : '') +
        ui.social.meet(a, m.lots[u.inside], r.site) +
        (a.task.serves != null && !g.night ? button('trade', 'Ask to trade', 'wide primary') : '') +
        (!a.indoorOnly && !g.night
          ? button('normalTalk', 'Talk about the neighborhood', 'wide', a.index)
          : '') +
        (g.bread > 0 ? button('shareLoaf', 'Share provisions · −1 bread', 'wide') : '') +
        (s.debt ? button('repay', 'Settle your account · ' + s.debt + ' coin', 'wide') : '') +
        button('askKin', 'Ask about the household', 'wide'),
      'housePanel',
    )
  }
  function remain(o) {
    const s = w.room.store
    const key = w.room.level + '-' + o.id
    if (s.stock[key]?.day !== g.model.day) s.stock[key] = { day: g.model.day, n: 3 }
    return s.stock[key]
  }
  function choices(o) {
    const r = w.room,
      k = o.goods
    if (r.society.closed) return hint(news(m.lots[u.inside]?.status) + ' Trade has stopped.')
    if (gossip())
      return hint(
        'The seller heard what happened at ' +
          gossip().name +
          '’s house and will not trade until you make amends.',
      )
    if (g.night) return hint('The shutters are closed for the night.')
    const seller = r.society.present.find((a) => a.task.serves === o.id)
    if (!seller || r.society.alarm || Math.hypot(seller.draw[0] - o.x, seller.draw[1] - o.z) > 2.4)
      return hint('The attendant is away from this counter. Try again in a moment.')
    if (r.store.trust < 0 && !welcome()?.report)
      return hint('The seller won’t trade with you. Sharing food may help.')
    if (welcome()?.report) return hint('Speak to the seller to make amends before you trade.')
    const stock = remain(o).n
    if (!stock)
      return (
        hint('Sold out for today.') +
        (bag.includes(k)
          ? button('sellGoods', 'Sell one · ' + Math.max(1, articles[k][1] - 1) + ' coin', 'wide')
          : '')
      )
    const cost = articles[k][1]
    return (
      hint(seller.name + ' · ' + name(k) + ' · ' + stock + ' left today') +
      stats() +
      button('purchase', 'Buy ' + name(k).toLowerCase() + ' · ' + cost + ' coin', 'wide primary') +
      (r.store.trust > 0 && !r.store.debt
        ? button('credit', 'Put ' + cost + ' coin on account', 'wide')
        : '') +
      (bag.includes(k) ? button('sellGoods', 'Sell one · ' + Math.max(1, cost - 1) + ' coin', 'wide') : '')
    )
  }
  function object(o) {
    const r = w.room
    if (!r || !o) return
    if (o.type === 'letter') return ui.trail.open(o.trail)
    if (o.type === 'vine') {
      close()
      w.enter(u.inside, { kind: 'garden' })
      notify('The vine door closes behind you. Look beyond the pool.')
      return
    }
    if (o.type === 'exit' && r.kind === 'garden') {
      close()
      w.enter(u.inside, { fromCourt: true })
      return
    }
    target = o
    packIndex = null
    const i = r.level
    const onTop = o.body ? [] : r.sim.loose.filter((x) => x.station === o.id)
    const extras = onTop.map((x) => button('onTable', x.label, 'wide', r.sim.loose.indexOf(x))).join('')
    let text = ''
    if (o.body)
      text =
        hint(
          own(o) ? 'Yours to use.' : 'Household property. Taking, eating or breaking this may be noticed.',
        ) + article(o.kind, false)
    else if (o.type === 'stairs')
      text =
        (i < r.count - 1 ? button('floor', 'Go up · ' + floorName(i + 1), 'wide primary', i + 1) : '') +
        (i ? button('floor', 'Go down · ' + floorName(i - 1), 'wide', i - 1) : '')
    else if (o.type === 'window')
      text = r.store.broken
        ? hint('Splintered boards frame the street.') +
          button('outside', 'Slip outside', 'wide') +
          button('repairShutters', 'Repair the shutters · 1 coin', 'wide')
        : hint('Light comes through a split in the wood.') +
          button('crack', 'Break the shutters · noisy', 'wide')
    else if (o.type === 'canal')
      text =
        hint('The tide is high enough to bring a boat to the sill.') +
        button('byWater', 'Leave for the landing', 'wide primary')
    else if (o.goods) text = choices(o)
    else if (jobs[o.type]) {
      const [verb, , k] = jobs[o.type]
      const bonus = u.labour !== g.model.day && !g.night && !r.society.empty
      text =
        button(
          'operate',
          verb + (bonus ? ' · +1 ' + (k ? name(k).toLowerCase() : 'favor') : ''),
          'wide primary',
        ) +
        hint(
          bonus
            ? 'Your first task each day earns a reward.'
            : g.night
              ? 'Work after dark earns no pay.'
              : r.society.empty
                ? 'There’s nobody here to pay for work.'
                : 'You’ve earned today’s reward. You can still use this station.',
        )
    }
    show(
      summary() +
        title(o.label) +
        text +
        (extras ? badge('Within reach') + extras : '') +
        button('floorGuide', 'Explore this floor', 'wide'),
      'housePanel',
    )
  }
  function action(key, i) {
    const r = w.room,
      s = r?.store,
      o = target
    const held = packIndex != null
    const k = held ? bag[packIndex] : o?.kind
    const remove = () => (held ? bag.splice(packIndex, 1) : r.sim.remove(o))
    const notice = () =>
      !held && !own(o) ? r.society.disturb(w.diagnostics().pos, 6, 'take the ' + name(k).toLowerCase()) : ''
    switch (key) {
      case 'directory':
        directory()
        break
      case 'publicDoor':
        close()
        w.enter(m.homes[i].id, { site: i })
        break
      case 'floorGuide':
        guide()
        break
      case 'goObject':
        close()
        w.examine(menuTargets[i])
        break
      case 'onTable':
        object(r.sim.loose[i])
        break
      case 'meet':
        close()
        w.talk(i)
        break
      case 'normalTalk':
        close()
        ui.talk(i)
        break
      case 'shareLoaf':
        if (g.bread > 0) {
          g.bread--
          s.trust = Math.min(4, s.trust + 2)
          s.shared = person.name
          remember(g, m.lots[u.inside], person, 'shared your bread', r.site)
          finish(
            person.name +
              ' saves half for ' +
              (r.society.present.find((a) => a !== person)?.name || 'the family') +
              '.',
          )
        }
        break
      case 'askKin': {
        const others = r.society.present.filter((a) => a !== person)
        const absent = r.society.occupants.filter((a) => a.alive && !r.society.present.includes(a))
        show(
          summary() +
            title(person.name) +
            others.map((a) => '<p>' + a.name + ' · ' + a.task.text + '</p>').join('') +
            (absent.length
              ? absent.map((a) => hint(a.name + ' · ' + r.society.whereabouts(a))).join('')
              : hint('Everyone is in earshot.')) +
            (s.shared ? hint(s.shared + ' remembers your gift of bread.') : '') +
            button('floorGuide', 'Find someone', 'wide'),
        )
        break
      }
      case 'repay':
        if (g.coin < s.debt) finish('You need ' + s.debt + ' coin.')
        else {
          g.coin -= s.debt
          s.debt = 0
          s.trust++
          remember(g, m.lots[u.inside], person, 'settled your account', r.site)
          finish('Your account is settled.')
        }
        break
      case 'trade': {
        const counter = r.stations.find((a) => a.id === person.task.serves)
        if (counter) {
          close()
          w.examine(counter)
        } else finish('The counter is on the ground floor.')
        break
      }
      case 'purchase':
      case 'credit':
      case 'sellGoods': {
        if (
          r.society.closed ||
          welcome()?.report ||
          gossip() ||
          r.society.alarm ||
          s.trust < 0 ||
          g.night ||
          !r.society.present.some((a) => a.task.serves === o.id)
        ) {
          finish('The shop is closed.')
          break
        }
        const state = remain(o),
          cost = articles[o.goods][1]
        if (key === 'sellGoods') {
          const index = bag.indexOf(o.goods)
          if (index >= 0) {
            g.coin += Math.max(1, cost - 1)
            state.n++
            bag.splice(index, 1)
            finish('Sold ' + name(o.goods).toLowerCase() + '.')
          }
        } else if (!state.n || s.trust < 0 || g.night) finish('The shop is closed.')
        else if (key === 'credit' && (s.trust <= 0 || s.debt)) finish('Settle your account first.')
        else if (key === 'purchase' && g.coin < cost) finish('You need ' + cost + ' coin.')
        else if (!add(o.goods)) finish(full)
        else {
          if (key === 'credit') s.debt = cost
          else g.coin -= cost
          state.n--
          finish(name(o.goods) + ' added to your satchel.')
        }
        break
      }
      case 'operate': {
        const [, text, k] = jobs[o.type]
        const bonus = u.labour !== g.model.day && !g.night && !r.society.empty
        if (bonus && k && !add(k)) {
          finish(full)
          break
        }
        if (bonus) {
          if (!k) g.favor++
          s.trust++
          if (!mine()) remember(g, m.lots[u.inside], r.society.team[0], 'helped here with the work', r.site)
          u.labour = g.model.day
        }
        r.operate(o.type)
        finish(text + (bonus ? ' +1 ' + (k ? name(k).toLowerCase() : 'favor') : ''))
        break
      }
      case 'pack':
        pack()
        break
      case 'packItem':
        packIndex = i
        show(
          badge('In your satchel') +
            title(name(bag[i])) +
            article(bag[i], true) +
            button('pack', 'Back to satchel', 'wide'),
          'housePanel',
        )
        break
      case 'taste': {
        w.inspect(k, held ? null : o)
        let msg = uses[k][1]
        if (edible(k)) {
          msg += ' ' + notice()
          remove()
          g.health = Math.min(5, g.health + 1)
        }
        finish(msg)
        break
      }
      case 'provision':
        g.bread++
        remove()
        finish('A loaf saved for supper.')
        break
      case 'take':
        if (add(k)) {
          const msg = notice()
          remove()
          finish(name(k) + ' · In your satchel. ' + msg)
        } else finish(full)
        break
      case 'smash':
        if (held) {
          const { pos, facing } = w.diagnostics()
          remove()
          r.sim.smash(r.sim.drop(k, pos, facing, false))
        } else r.sim.smash(o)
        close()
        hud()
        save()
        break
      case 'toss':
      case 'setDown': {
        const { pos, facing, yaw, first } = w.diagnostics()
        remove()
        r.sim.drop(k, pos, first ? yaw + Math.PI : facing, key === 'toss')
        finish()
        break
      }
      case 'floor':
        close()
        w.floor(i)
        break
      case 'byWater':
        close()
        w.visit(5)
        break
      case 'crack': {
        s.broken = true
        close()
        w.enter(u.inside, { kind: r.kind, site: r.site, window: true, burst: true })
        break
      }
      case 'repairShutters':
        if (g.coin >= 1 && s.broken) {
          g.coin--
          s.broken = false
          s.trust = Math.min(4, s.trust + 1)
          close()
          w.enter(u.inside, { kind: r.kind, site: r.site, window: true })
          notify('You pay for new boards. The window is secure.')
        } else finish('New boards cost one coin.')
        break
      case 'shutters': {
        const lot = m.lots[i],
          broken = storehouse(g, 'lot' + i).broken
        show(
          badge(lot.title) +
            title(broken ? 'Broken shutters' : 'Street window') +
            hint(
              broken
                ? 'The sill is clear.'
                : 'The household will hear the boards break. Anyone close enough may remember you.',
            ) +
            button(
              'breach',
              broken ? 'Slip in through the window' : 'Break the shutters and climb in',
              'wide primary',
              i,
            ) +
            (g.night
              ? button('close', 'Leave quietly', 'wide')
              : button('doorstep', 'Use the door', 'wide', i)),
          'housePanel',
        )
        break
      }
      case 'breach': {
        close()
        const lot = m.lots[i]
        w.travel(m.walk.constrain(lot.at(-lot.w * 0.315, lot.d / 2 + 1.04)), () => {
          const state = storehouse(g, 'lot' + i),
            burst = !state.broken
          state.broken = true
          w.enter(i, { window: true, burst })
        })
        break
      }
      default:
        return false
    }
    return true
  }
  return { action, object, resident, guide, location, pack }
}
