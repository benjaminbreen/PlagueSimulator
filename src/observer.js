import {
  colors,
  statuses,
  cityName,
  date,
  branch,
  extend,
  LIMIT,
  comparedCsv,
  population,
  newSeed,
} from './simulation.js'
import { places } from './lives.js'
import { icon } from './art.js'

const inks = colors.map((color, i) => 'var(--health-' + i + ', ' + color + ')')
export const totalLabel = (values) =>
  values
    .map((v, i) => `<div style="--key:${inks[i]}"><strong>${v}</strong><small>${statuses[i]}</small></div>`)
    .join('')
const chart = (data, ref, size, cursor, key = 2, from = 0) => {
  const days = Math.max(42, data.length - 1, ref?.length - 1 || 0)
  const path = (series, i) =>
    series
      .map(
        ({ counts }, j) =>
          (j ? 'L' : 'M') + ((j / days) * 320).toFixed(1) + ' ' + (110 - (counts[i] * 108) / size).toFixed(1),
      )
      .join(' ')
  return `<svg class="chart" viewBox="-3 -4 326 136" role="img" aria-label="Residents by health status since the first day">
    <path d="M0 2H320M0 56H320M0 110H320" stroke="var(--border)" fill="none"/>
    ${ref ? `<path d="${path(ref, key)}" fill="none" stroke="var(--cream)" stroke-width="1.5" stroke-dasharray="3 4"/>` : ''}
    ${from ? `<path d="M${(from * 320) / days} 0V110" stroke="var(--gold)" stroke-width="1" />` : ''}
    <path d="M${(cursor * 320) / days} 0V110" stroke="var(--sub)" stroke-dasharray="2 3"/>
    ${inks.map((color, i) => `<path d="${path(data, i)}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="${(cursor * 320) / days}" cy="${110 - (data[cursor].counts[i] * 108) / size}" r="2.5" fill="${color}"/>`).join('')}
    <g fill="var(--sub)" font-size="10"><text x="0" y="129">Day 0</text><text x="160" y="129" text-anchor="middle">${Math.round(days / 2)}</text><text x="320" text-anchor="end" y="129">${days}</text></g>
    </svg>`
}
export function observer(game) {
  let cursor = game.model.day,
    peak = 0
  let speed = 1,
    timer = null,
    selected = -1,
    reference = null,
    other = null,
    householdIndex = 0,
    tracked = -1,
    compact = false
  const el = () => document.querySelector('#panel')
  function stop() {
    clearInterval(timer)
    timer = null
  }
  function run() {
    stop()
    if (cursor < LIMIT) timer = setInterval(advance, 1000 / speed)
    render()
  }
  function advance() {
    jump(1)
    if (cursor === LIMIT) stop()
    render()
  }
  function jump(n) {
    cursor = Math.min(LIMIT, cursor + n)
    extend(game.model, cursor)
    if (other) extend(other, cursor)
  }
  function compare(plan) {
    stop()
    other = branch(game.model, cursor, plan)
    reference = null
    extend(other, game.model.day)
    jump(30)
    render()
  }
  function scenario(m, pop) {
    if (!other) {
      const plan = m.config.bustle === 0.5 ? 'busy' : 'quiet'
      return cursor === LIMIT
        ? '<small>Rewind to compare two futures.</small>'
        : `<div class="row mini"><b>Compare the next 30 days</b></div>
       <div class="actions"><button data-action="${plan}">${plan === 'quiet' ? 'Quiet' : 'Busy'} streets</button><button data-action="carePlan">Relief for all</button></div>`
    }
    const day = other.history[cursor]
    const now = selected < 0 ? day.counts : day.zones[selected]
    const label = { quiet: 'Quiet streets', busy: 'Busy streets', care: 'Relief for all' }[other.plan]
    const delta = (i) =>
      now[i] - pop[i] > 0 ? '+' + (now[i] - pop[i]) : String(now[i] - pop[i]).replace('-', '−')
    return `<div class="row mini"><b>${label} · from day ${other.from}</b><button class="bare mini" data-action="uncompare">Clear ×</button></div>
       <div class="row mini">${cursor < other.from ? 'Both runs share this day.' : `<span>${now[2]} ill (${delta(2)})</span><span>${now[4]} dead (${delta(4)})</span>`}</div>`
  }
  function family(m, states) {
    if (selected < 0) return ''
    const ids = m.people.flatMap((p, i) => (p.home === selected ? [i] : []))
    const homes = [...new Set(ids.map((i) => m.people[i].family))]
    const f = homes[((householdIndex % homes.length) + homes.length) % homes.length]
    const members = ids.filter((i) => m.people[i].family === f)
    return `<div class="row mini"><button class="bare mini" data-action="prevFamily" aria-label="Previous household">◀</button><b>Household ${f + 1} · ${members.length} residents</b><button class="bare mini" data-action="nextFamily" aria-label="Next household">▶</button></div>${members
      .map((id) => {
        const state = states[id]
        const original = m.seed === game.seed && m.config.size === 360 && m.config.household === 5
        const name = original
          ? id === game.story.id
            ? game.story.name
            : (game.neighbors[id]?.name ?? game.calls.find((c) => c.id === id)?.name)
          : null
        let since = cursor
        while (since > 0 && m.history[since - 1].states[id] === state) since--
        return `<div class="row mini"><span>${id === tracked ? '◆ ' : ''}${name || 'No. ' + (id + 1)} · ${places(m.city)[m.people[id].work]}</span><span style="color:${inks[state]}">${statuses[state]} · d${since}</span></div>`
      })
      .join('')}<small>Workplace and first day in current state</small>`
  }
  function controls() {
    return `<div class="playerbar">
      <button data-action="play" aria-label="${timer ? 'Pause' : 'Play'}" class="primary" ${cursor === LIMIT ? 'disabled' : ''}>${icon(timer ? 'pause' : 'play')}</button>
      <button data-action="step" title="Advance one day" aria-label="Advance one day" ${cursor === LIMIT ? 'disabled' : ''}>${icon('step')}</button>
      <button data-action="week" title="Advance seven days" aria-label="Advance seven days" ${cursor === LIMIT ? 'disabled' : ''}>+7d</button>
      ${[1, 4, 16].map((n) => `<button data-action="speed" data-index="${n}" class="${speed === n ? 'chosen' : ''}">${n}×</button>`).join('')}
      <button data-action="reset" aria-label="Reset this run" title="Reset this run">${icon('again')}</button>
    </div>`
  }
  function render() {
    const m = game.model,
      { counts, zones, states } = m.history[cursor],
      { size, household, bustle } = m.config
    game.viewDay = cursor
    const pop = selected < 0 ? counts : zones[selected]
    const series = selected < 0 ? m.history : m.history.map((x) => ({ counts: x.zones[selected] }))
    const chartSize = pop.reduce((a, b) => a + b, 0)
    const lookup = other?.history
    const ref = other
      ? selected < 0
        ? lookup
        : lookup.map((x) => ({ counts: x.zones[selected] }))
      : selected < 0 && reference?.[0].counts.reduce((a, b) => a + b) === size
        ? reference
        : null
    peak = series.reduce((j, x, i) => (x.counts[2] > series[j].counts[2] ? i : j), 0)
    const content = `<aside class="observer sheet ${compact ? 'compact' : ''}">
      <div class="row"><span class="eyebrow">Population model</span><button class="bare" aria-label="Toggle details" data-action="compact">${icon(compact ? 'plus' : 'minus')}</button></div>
      <div class="row"><h2>${cityName(m.city)}</h2><button class="bare mini" data-action="other">Switch city ${icon('arrow', 15)}</button></div>
      <div class="row date"><span>${date(m.city, cursor)}</span><span>Day ${cursor} / ${LIMIT}</span></div>
      ${controls()}
      <div class="row area"><b>${selected < 0 ? 'Whole quarter' : places(m.city)[selected]}</b>${selected >= 0 ? '<button class="bare mini" data-action="all">Show all ×</button>' : '<small>' + size + ' residents</small>'}</div>
      <div class="totals">${totalLabel(pop)}</div>
      <div class="details">
      ${chart(series, ref, chartSize, cursor, other?.plan === 'care' ? 4 : 2, other?.from)}
      <input id="rewind" type="range" min="0" max="${m.day}" value="${cursor}" aria-label="Revisit a day" ${m.day ? '' : 'disabled'}>
      <div class="row mini"><button class="mini bare" data-action="peak">Peak of ${series[peak].counts[2]} ill on day ${peak}</button>${other ? '<span>┄ Alt. ' + (other.plan === 'care' ? 'dead' : 'ill') + '</span>' : ref ? '<span>┄ Prior run, ill</span>' : ''}</div>
      <div class="compare">${scenario(m, pop)}</div>
      <div class="families">${family(m, states)}</div>
      <div class="rule"></div>
      <div class="row mini"><span>Households of ${household} · ${['Quiet', 'Usual', 'Busy'][[0.5, 1, 1.5].indexOf(bustle)]} streets</span><span>#${m.seed}</span></div>
      <div class="actions"><button data-action="settings">Model settings</button><button data-action="csv">${icon('download', 16)} CSV</button></div>
      <p class="fine">Each dot is one resident. Pick a group to follow a household. Rewind to try another future. Fictional model.</p>
      </div>
    </aside>`
    // Keep the controls attached while the clock runs, including at 16×.
    const current = el().querySelector('.observer')
    if (current) {
      const template = document.createElement('template')
      template.innerHTML = content
      const fresh = template.content.firstElementChild
      current.className = fresh.className
      for (const sel of [
        '.date',
        '.compare',
        '.families',
        '.area',
        '.totals',
        '.details .row.mini',
        '.details .rule + .row',
        '.playerbar button:first-child',
        '.row:first-child button',
      ]) {
        const a = current.querySelector(sel),
          b = fresh.querySelector(sel)
        if (a.innerHTML !== b.innerHTML) a.innerHTML = b.innerHTML
        if (b.hasAttribute('aria-label')) a.setAttribute('aria-label', b.getAttribute('aria-label'))
      }
      const slider = current.querySelector('#rewind')
      slider.max = m.day
      slider.value = cursor
      slider.disabled = m.day === 0
      current.querySelector('.chart').replaceWith(fresh.querySelector('.chart'))
      current.querySelectorAll('.playerbar button').forEach((a, i) => {
        const b = fresh.querySelectorAll('.playerbar button')[i]
        a.className = b.className
        a.disabled = b.disabled
      })
    } else el().innerHTML = content
    const groups = document.querySelectorAll('.cluster')
    const residents = Array.from({ length: 6 }, () => [])
    m.people.forEach((p, i) => residents[p.home].push(states[i]))
    groups.forEach((node, i) => {
      node.classList.toggle('muted', selected >= 0 && i !== selected)
      node.innerHTML = `<div class="dots" style="--cols:${Math.ceil(Math.sqrt(residents[i].length * 1.62))}">${residents[i].map((s) => '<i style="background:' + inks[s] + '"></i>').join('')}</div><span>${places(m.city)[i]} · ${zones[i][2]}</span>`
    })
  }
  function reset(config = game.model.config, seed = game.model.seed) {
    stop()
    if (game.model.day > 0) reference = game.model.history
    other = null
    tracked = -1
    game.model = population(game.city, seed, config)
    cursor = 0
    selected = -1
    render()
  }
  function settings() {
    const cfg = game.model.config
    const select = (name, label, values, labels) =>
      `<label>${label}<select name="${name}">${values.map((n, i) => `<option value="${n}" ${n === cfg[name] ? 'selected' : ''}>${labels?.[i] || n}</option>`).join('')}</select></label>`
    return `<span class="eyebrow">Population model</span><h2>Run an experiment</h2>
      <form id="params">
      ${select('size', 'Residents', [120, 360, 720])}
      ${select('household', 'People per household', [2, 5, 8])}
      ${select('bustle', 'Street activity', [0.5, 1, 1.5], ['Quiet', 'Usual', 'Busy'])}
      <label>Random seed<input name="seed" type="number" required step="1" min="1" max="999999" value="${game.model.seed}"></label>
      <p class="fine">People share a household, a neighborhood and a workplace. Each day, random draws move them from well to exposed, ill and eventually recovered or dead. Street activity changes the influence of shared places. The outbreak starts in the spice souk in Damascus or at the warehouse in Venice.</p>
      <p class="fine">The comparison follows the same people from the selected day. Quiet and busy streets change shared activity. Relief gives each area the recovery bonus every night. The rules are invented for play. Keep the seed and population fixed to compare the next illness curve with this one.</p>
      <div class="actions"><button type="button" data-action="seed">${icon('dice')} New seed</button><button class="primary" type="submit">Restart model</button></div></form>`
  }
  function action(k, n) {
    switch (k) {
      case 'play':
        if (timer) {
          stop()
          render()
        } else run()
        break
      case 'step':
        stop()
        advance()
        break
      case 'week':
        stop()
        jump(7)
        render()
        break
      case 'quiet':
      case 'busy':
      case 'carePlan':
        compare(k === 'carePlan' ? 'care' : k)
        break
      case 'uncompare':
        other = null
        render()
        break
      case 'prevFamily':
      case 'nextFamily':
        householdIndex += k === 'prevFamily' ? -1 : 1
        render()
        break
      case 'peak':
        stop()
        cursor = peak
        render()
        break
      case 'scrub':
        stop()
        cursor = n
        render()
        break
      case 'speed':
        speed = n
        run()
        break
      case 'reset':
        reset()
        break
      case 'all':
        selected = -1
        render()
        break
      case 'compact':
        compact = !compact
        render()
        break
      case 'seed':
        document.querySelector('[name="seed"]').value = newSeed()
        break
      case 'csv': {
        const a = document.createElement('a')
        a.download = game.city + '-' + game.model.seed + '.csv'
        a.href = URL.createObjectURL(new Blob([comparedCsv(game.model, other)], { type: 'text/csv' }))
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 1500)
      }
    }
  }
  return {
    render,
    settings,
    stop,
    action,
    reset,
    follow(id) {
      tracked = id
      const members = game.model.people
      selected = members[id].home
      const families = [...new Set(members.filter((p) => p.home === selected).map((p) => p.family))]
      householdIndex = families.indexOf(members[id].family)
      render()
      el().querySelector('.families').scrollIntoView({ block: 'nearest' })
    },
    select(i) {
      householdIndex = 0
      selected = selected === i ? -1 : i
      render()
    },
  }
}
