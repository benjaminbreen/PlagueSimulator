const strokes = {
  palette:
    'M12 3a9 9 0 1 0 0 18c2.5 0 3.1-1.6 2.1-3.3-1.2-2 .3-3.7 2.3-3.7H18c4.5 0 4.4-5.9.3-8.8A10 10 0 0 0 12 3ZM7 12a.8.8 0 1 0 0 .1M10 8a.8.8 0 1 0 0 .1M15 7.5a.8.8 0 1 0 0 .1M18 10a.8.8 0 1 0 0 .1',
  eyes: 'M2 12Q12 -3 22 12Q12 27 2 12ZM8.5 12a3.5 3.5 0 1 0 7 0 3.5 3.5 0 0 0-7 0',
  lantern: 'M10 5V3a2 2 0 0 1 4 0v2M9 5h6l4 4H5zM6 9l1 10h10l1-10M5 21h14m-7-9c-6 7 6 7 0 0Z',
  overhead: 'M3 4h18v16H3zM3 11h6m6 0h6m-9-7v4m0 7v5M12 10a2 2 0 1 0 .01 0Z',
  arrow: 'M3 12h18m-7-7 7 7-7 7',
  back: 'M21 12H3m7-7-7 7 7 7',
  close: 'M5 5l14 14M5 19 19 5',
  help: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2M12 17h.1',
  sound: 'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',
  mute: 'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
  expand: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  person: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 1 1 16 0z',
  group:
    'M15 8a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M6 20a6 6 0 1 1 12 0zM17 5q5 1 1 6m-12 0q-4-5 1-6M4 13q-3 1-3 5h2m17-5q3 1 3 5h-2',
  coin: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0 M12 9l2 3-2 3-2-3z',
  bread: 'M2 15Q2 6 12 6t10 9q0 3-3 3H5q-3 0-3-3M7 7l2 4m2-5 2 4m2-4 2 4',
  health: 'M12 21 4 13C-2 5 7 0 12 7c5-7 14-2 8 6Z',
  favor: 'M3 13 1 10l5-5 3 2 3-1 3 1 3-2 5 5-3 3M8 8l-2 3 3 1 4-2 7 5-5 5-4-2-2 1-6-6m14 5-3-3m0 5-3-3',
  home: 'M2 12 12 3l10 9M5 11v10h5v-7h4v7h5V11',
  market: 'M3 10 5 4h14l2 6q-1 5-6 2-3 3-6 0-4 3-6-2M5 14v6h14v-6M10 5 9 11m5-6 1 6',
  box: 'M3 7l9-5 9 5v10l-9 5-9-5zm0 0 9 5 9-5m-9 5v10M7 5l9 5v5',
  flask: 'M9 3h6m-5 1v6l-6 9q0 2 2 2h12q2 0 2-2l-6-9V4M8 14h9',
  waves: 'M2 9q3-3 6 0t6 0 7 0M2 14q3-3 6 0t6 0 7 0M2 19q3-3 6 0t6 0 7 0',
  book: 'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9.5 10 18 6l-4 8-8 4z',
  dice: 'M6 4h12q2 0 2 2v12q0 2-2 2H6q-2 0-2-2V6q0-2 2-2M8 8h.4m7.2 0h.4M12 12h.4M8 16h.4m7.2 0h.4',
  play: 'M6 3v18l14-9Z',
  pause: 'M7 4v16m10-16v16',
  step: 'M4 4v16l12-8zm15 0v16',
  again: 'M3 10a9 9 0 1 1 1 7M3 4v6h6',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  plus: 'M12 4v16M4 12h16',
  minus: 'M4 12h16',
  quill: 'M3 21 15 9M7 17Q7 4 22 2L20 8l-5 2h4q-4 7-12 7',
  menu: 'M3 6h18M3 12h18M3 18h18',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
}
export const icon = (name, size = 20) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${strokes[name]}"/></svg>`
const wing = `<path d="M73 33C53 10 26 26 2 11q9 15 36 16Q22 27 12 22q9 11 32 11L23 31q11 9 26 8l-13 1q14 7 24 5l-10 3q11 3 19 0l6 1Z"/><path fill="none" stroke="#4d321b" d="M74 39Q61 22 38 24m32 20Q58 29 39 29m30 19Q56 37 45 36m20 11-11-5"/>`
export const emblem = `<svg class="crest" aria-hidden="true" viewBox="0 0 184 76" fill="currentColor">
  <g transform="translate(92 37)" stroke="currentColor">${Array.from({ length: 44 }, (_, i) => `<path transform="rotate(${(i * 360) / 44})" d="M0-23V-${i % 2 ? 27 : 33}"/>`).join('')}</g>
  ${wing}<g transform="translate(184 0) scale(-1 1)">${wing}</g>
  <circle cx="92" cy="37" r="22" fill="#211811" stroke="currentColor"/>
  <path fill-rule="evenodd" d="M78 32q0-13 14-13t14 13l-2 7 1 5-6 3-1 5h-2v-4h-1v5h-2v-4h-2v4h-2v-5h-1v4h-2l-1-5-6-3 1-5zm4 4c-1 7 8 6 8-1q-6-4-8 1zm20 0c1 7-8 6-8-1q6-4 8 1zm-10 2-3 7 3-1 3 1z"/>
  <path d="M92 0l3 5-3 6-3-6zM92 63l3 5-3 6-3-6z"/></svg>`
const mosque = `M2 35h60M8 33V17h5v16m-6-16h7l-3.5-8zM10.5 9V5m40 28V17h5v16m-6-16h7L53 9zM53 9V5M16 33v-9h32v9M21 24C19 12 29 14 32 6c3 8 13 6 11 18M32 6V1m-5 32v-3q5-9 10 0v3m-16-1v-4m21 4v-4`
const boat = `M4 33q4-3 8 0t8 0 8 0 8 0 8 0 8 0 8 0M9 25l8 6h29l10-8q-22 5-47 2zm22 0V1l8 2-8 2m-3 2q-10 4-11 16 6-3 11-1zm6 0v15q6-2 12 0zM14 23V10L5 22zm34-12 1 11 7-2z`
export const sigil = (city) =>
  `<svg class="sigil" width="64" height="38" viewBox="0 0 64 38" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="${city === 'venice' ? boat : mosque}"/></svg>`
export const filigree = `<svg aria-hidden="true" viewBox="0 0 66 66" class="corner" fill="none" stroke="currentColor"><path d="M1 61V1h60M6 43V6h37M1 46l5 5 5-5-5-5zM46 1l5 5-5 5-5-5zM6 32Q5 14 32 6M9 9l13 5-8 8z"/><path fill="currentColor" d="m6 54 2 5-2 6-2-6ZM54 6l5 2 6-2-6-2z"/></svg>`
export const frame = `<div class="frame">${filigree.repeat(4)}</div>`
