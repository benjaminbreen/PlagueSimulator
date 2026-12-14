// Use the existing bag in place. The room UI holds the same array for
// the whole life. Keep sealed vessels, metal, wax and story objects.
const vulnerable = {
  bread: 'loaf',
  fruit: 'fruit',
  fish: 'salt fish',
  book: 'book',
  silk: 'silk',
}
export function soak(game) {
  const { urban } = game
  const lost = []
  const bread = game.bread
  if (bread > 0) lost.push(bread + ' bread')
  game.bread = 0
  const bag = urban.bag || []
  for (let i = bag.length - 1; i >= 0; i--) {
    if (!Object.hasOwn(vulnerable, bag[i])) continue
    lost.push(vulnerable[bag[i]])
    bag.splice(i, 1)
  }
  if (urban.accepted && !['a flask of wine', 'a coil of willow'].includes(urban.accepted.item)) {
    lost.push('delivery')
    urban.accepted = false
  }
  if (!lost.length) return 'Soaked through. Your belongings survived.'
  const summary =
    'Ruined by water · ' +
    [...new Set(lost)]
      .map((k) => {
        const n = lost.filter((v) => v === k).length
        return n === 1 ? k : n + ' × ' + k
      })
      .join(', ')
  game.log.push([game.model.day, summary, {}])
  return summary
}
