import { asset } from './assets.js'
import { icon } from './art.js'

export const styles = ['painted', 'gallery', 'manuscript', 'atlas']
const previous = { press: 'gallery', chart: 'atlas', loom: 'manuscript' }
const key = 'plague-v2-skin'
const cities = ['damascus', 'venice']
const label = (id) => id[0].toUpperCase() + id.slice(1)
export function skin() {
  return document.documentElement.dataset.skin
}
export function setSkin(index, remember = true) {
  const name = styles[index] ?? 'manuscript'
  const root = document.documentElement
  root.dataset.skin = name
  root.style.colorScheme = 'dark'
  for (const city of cities) {
    const file = name === 'painted' ? city : name + '-' + city
    root.style.setProperty('--' + city, 'url("' + asset(file) + '")')
  }
  if (remember) {
    try {
      localStorage.setItem(key, name)
    } catch {}
    const url = new URL(location.href)
    if (url.searchParams.has('skin')) {
      url.searchParams.set('skin', name)
      try {
        history.replaceState(null, '', url)
      } catch {}
    }
  }
}
export function initSkin() {
  let preference
  try {
    preference = localStorage.getItem(key)
  } catch {}
  const requested = new URLSearchParams(location.search).get('skin')
  const name = styles.includes(requested) ? requested : (previous[requested] ?? preference)
  setSkin(styles.indexOf(name), false)
}

export function picker() {
  return `<div class="picker" role="group" aria-label="Visual style">${styles
    .map(
      (id, i) =>
        `<button type="button" data-action="skin" data-index="${i}" aria-pressed="${skin() === id}">${label(id)}</button>`,
    )
    .join('')}</div>`
}

export function styleMenu() {
  return `<button type="button" class="bare styleToggle" title="Change visual style" aria-label="Change visual style" popovertarget="styles">${icon('palette')}<span>Style</span></button>
  <div id="styles" popover>${picker()}<button class="bare aboutArt" data-action="aboutArt">About the artwork ${icon('arrow', 16)}</button></div>`
}

const sources = {
  gallery: [
    [
      'The reception of the Venetian ambassadors in Damascus',
      'Anonymous Venetian painter, early sixteenth century. Louvre, Paris.',
      'Anonymous_Venetian_orientalist_painting%2C_The_Reception_of_the_Ambassadors_in_Damascus%27%2C_1511%2C_the_Louvre.jpg',
      'https://collections.louvre.fr/en/ark%3A/53355/cl010061588',
    ],
    [
      'The miracle of the relic of the Cross at the Rialto bridge',
      'Vittore Carpaccio, 1496. Gallerie dell’Accademia, Venice. Look for the wooden bridge behind the boats.',
      'Vittore_Carpaccio_-_The_Miracle_of_the_Relic_of_the_Cross_at_the_Ponte_di_Rialto_-_Gallerie_dell%27Accademia_Venice.jpg',
      'https://www.gallerieaccademia.it/opera/miracolo-della-reliquia-della-croce-al-ponte-di-rialto/',
    ],
  ],
  manuscript: [
    [
      'Riders awaiting a procession',
      'Yahya ibn Mahmud al-Wasiti, 1237. These riders illustrate al-Hariri’s Maqamat. They appear here for their dress and banners. The original scene is set elsewhere.',
      'Yahy%C3%A2_ibn_Mahm%C3%BBd_al-W%C3%A2sit%C3%AE_006.jpg',
    ],
    [
      'The Polos leaving Venice',
      'Around 1410–12. Bibliothèque nationale de France, Français 2810, folio 4r.',
      'Fran%C3%A7ais_2810%2C_fol._4%2C_Les_fr%C3%A8res_Polo_quittant_Venise.jpeg',
    ],
  ],
  atlas: [
    [
      'Damascus',
      'Bird’s-eye view from the city atlas of Georg Braun and Frans Hogenberg, 1588.',
      'Damascus_map_1588.jpg',
    ],
    [
      'Venetia',
      'Georg Braun and Frans Hogenberg, 1572. This impression comes from the 1582 German edition held by Heidelberg University Library.',
      'Braun_Venezia_UBHD.jpg',
    ],
  ],
}

export function artNotes() {
  const works = sources[skin()]
  const info = works
    ? '<p class="fine">These public-domain pictures come from different centuries. The dates below refer to the pictures.</p>' +
      works
        .map(
          ([name, credit, file, museum], i) =>
            `<figure><img src="${asset(skin() + '-' + cities[i])}" alt="${name}"><figcaption><b>${name}</b><p class="fine">${credit} <a href="https://commons.wikimedia.org/wiki/File:${file}" target="_blank" rel="noopener">Original scan ↗</a>${museum ? ' · <a href="' + museum + '" target="_blank" rel="noopener">Museum record ↗</a>' : ''}</p></figcaption></figure>`,
        )
        .join('')
    : '<p>The original city paintings were made with an image generator. Choose Gallery, Manuscript or Atlas to see public-domain artwork and its sources.</p>'
  return '<h2>' + label(skin()) + '</h2>' + picker() + info
}
