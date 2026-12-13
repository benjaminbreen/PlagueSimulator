const goods = ['cloth', 'paper', 'pots', 'glass', 'bread', 'cloth']

// Leave the quieter residential courts and farm houses without a counter.
export function hasShop(p) {
  return (
    !!p.door &&
    !p.field &&
    (p.id % 4 !== 3 || /Ruga|mosque|Jayrun|Barid|Buzuriyya|seller|weaver|oven|market|turn/.test(p.district))
  )
}

// The household's workbench supplies the ordinary shop stock. Near the
// sanctuary, trades follow the passages described by Ibn Battuta.
export function stock(p) {
  if (p.district === 'Ruga degli Oresi' && p.kit !== 4) return 'cloth'
  if (p.district === 'Darb Bab Jayrun') return p.id % 2 ? 'cloth' : 'glass'
  if (p.district === 'Bab al-Barid' || p.district === 'West of the mosque')
    return p.id % 2 ? 'fruit' : 'candles'
  if (p.district === 'The southern wall of the mosque' || p.district === 'The braziers’ turn') return 'copper'
  if (p.district === 'The melon market' || p.district === 'The produce stalls') return 'fruit'
  if (/weavers|silk|cloth|dyers/.test(p.district)) return 'cloth'
  if (/scribes/.test(p.district)) return 'paper'
  if (/ovens/.test(p.district)) return 'bread'
  if (/spice|Buzuriyya/.test(p.district)) return 'spice'
  if (/wine|flour|quay/i.test(p.district)) return 'cargo'
  return goods[p.kit]
}
