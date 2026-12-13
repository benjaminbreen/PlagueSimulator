// All the odds here are game rules. Each day uses its own stream so that
// pausing, rendering, saving, and inspecting a resident never change a run.
export function random(seed) {
  return () => {
    let x = (seed += 0x6d2b79f5)
    x = Math.imul(x ^ (x >>> 15), x | 1)
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}
export const pick = (roll, list) => list[Math.floor(roll() * list.length)]
export const newSeed = () => Math.floor(Math.random() * 999999) + 1
export const cityName = (id) => (id === 'damascus' ? 'Damascus' : 'Venice')
export const district = (id) => (id === 'damascus' ? 'The spice souk' : 'Rialto')
export function date(id, day) {
  const d = new Date(Date.UTC(1348, id === 'damascus' ? 6 : 2, (id === 'damascus' ? 14 : 22) + day))
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}
export const statuses = ['Well', 'Exposed', 'Ill', 'Recovered', 'Dead']
export const colors = ['#cad4c2', '#e5ae55', '#ed6856', '#63beaa', '#9c8ca2']
export const defaults = { size: 360, household: 5, bustle: 1 }
export const LIMIT = 365
const zeros = () => [0, 0, 0, 0, 0]
export function tally(m) {
  const zones = Array.from({ length: 6 }, zeros),
    counts = zeros()
  for (const p of m.people) {
    zones[p.home][p.state]++
    counts[p.state]++
  }
  const frame = { counts, zones, states: m.people.map((p) => p.state) }
  m.people.forEach((p, i) => {
    if (p.support) (frame.support ??= {})[i] = p.support
  })
  return frame
}
export function population(city, seed, config = defaults) {
  const roll = random(seed)
  const people = Array.from({ length: config.size }, (_, i) => {
    const family = Math.floor(i / config.household)
    const home = family % 6
    const work =
      roll() < 0.35
        ? home
        : pick(roll, city === 'damascus' ? [1, 2, 2, 2, 3, 4, 5] : [1, 1, 1, 2, 2, 3, 4, 5])
    return { home, work, family, state: 0, age: 0 }
  })
  const start = city === 'damascus' ? 2 : 1
  const first = people.filter((p) => p.home === start)
  for (let n = 0; n < Math.ceil(config.size / 48); n++) {
    first.splice(Math.floor(roll() * first.length), 1)[0].state = 2
  }
  const m = { city, seed, config: { ...config }, people, day: 0, history: [] }
  m.history.push(tally(m))
  return m
}
export const rate = (a) => a[2] / Math.max(1, a[0] + a[1] + a[2] + a[3])
export function step(m, relief = []) {
  if (m.day >= LIMIT) return
  const { people, config } = m,
    roll = random(m.seed + ++m.day * 11023)
  const family = [],
    work = Array.from({ length: 6 }, zeros)
  const { zones, counts } = m.history.at(-1)
  for (const p of people) {
    work[p.work][p.state]++
    if (p.state === 2) family[p.family] = (family[p.family] || 0) + 1
  }
  for (const p of people) {
    const chance = roll()
    p.age++
    if (p.state === 0) {
      const street = 0.18 * rate(zones[p.home]) + 0.21 * rate(work[p.work]) + 0.04 * rate(counts)
      const risk = (family[p.family] || 0) * 0.038 + street * config.bustle
      if (chance < risk) {
        p.state = 1
        p.age = 0
      }
    } else if (p.state === 1 && (p.age >= 2 || chance < 0.25)) {
      p.state = 2
      p.age = 0
    } else if (p.state === 2 && (p.age >= 5 || (p.age >= 3 && chance < 0.36))) {
      const death = p.support >= 2 ? 0 : p.support || relief.includes(p.home) ? 0.25 : 0.48
      p.state = roll() < death ? 4 : 3
      p.age = 0
    }
  }
  m.history.push(tally(m))
}
export function csv(m) {
  const lines = [['city', 'seed', 'population', 'household', 'bustle', 'day', ...statuses]]
  m.history.forEach(({ counts }, day) =>
    lines.push([m.city, m.seed, m.config.size, m.config.household, m.config.bustle, day, ...counts]),
  )
  return lines.map((line) => line.join(',')).join('\n')
}

// A branch reuses immutable daily snapshots. A person's age in their current
// state is exactly the number of consecutive previous days in that state.
export function branch(model, day, plan) {
  const history = model.history.slice(0, day + 1)
  const people = model.people.map((p, i) => {
    const state = history[day].states[i]
    let since = day
    while (since > 0 && history[since - 1].states[i] === state) since--
    const support = day === model.day ? p.support : history[day].support?.[i]
    return {
      home: p.home,
      work: p.work,
      family: p.family,
      state,
      age: day - since,
      ...(support ? { support } : {}),
    }
  })
  const config = { ...model.config }
  if (plan === 'quiet') config.bustle = 0.5
  if (plan === 'busy') config.bustle = 1.5
  return { city: model.city, seed: model.seed, day, history, config, people, plan, from: day }
}
export function extend(model, day) {
  const relief = model.plan === 'care' ? [0, 1, 2, 3, 4, 5] : []
  while (model.day < Math.min(LIMIT, day)) step(model, relief)
}
export function comparedCsv(model, other) {
  if (!other) return csv(model)
  return csv(model)
    .split('\n')
    .map(
      (line, i) =>
        line +
        ',' +
        (i
          ? [other.from, other.plan, ...other.history[i - 1].counts]
          : ['branch_day', 'alternate_plan', ...statuses.map((s) => 'alternate_' + s)]
        ).join(','),
    )
    .join('\n')
}
