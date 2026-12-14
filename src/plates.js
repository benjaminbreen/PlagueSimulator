// Small two-ink studies for the journal. Each path uses a 96 by 80 plate.
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
const l = (d) => '<path d="' + d + '"/>'
const rim = (r) => '<circle cx="48" cy="40" r="' + r + '"/>'
const mark = (x, y, r = 2) => '<circle fill="var(--gold)" cx="' + x + '" cy="' + y + '" r="' + r + '"/>'
const cuts = (r) =>
  repeat(40, (i) => '<path transform="rotate(' + i * 9 + ' 48 40)" d="M48 ' + (40 - r) + 'v2"/>')
const twig = (x, y) =>
  '<g transform="translate(' +
  x +
  ' ' +
  y +
  ')">' +
  l('M0 0q7 -12 0 -22M3 -7q10 0 9 -7q-7 0 -9 7M3 -11q-10 -1 -10 -7q8 0 10 7') +
  '</g>'
const plates = {
  scent:
    l(
      'M42 8h12v4h-2l1 16c0 5 18 7 18 23q0 16 -15 19v3H40v-3Q25 66 25 51c0 -16 18 -18 18 -23l1 -16h-2zM44 12h8m-9 14h10M40 70h16M29 42q19 6 38 0m-39 3q20 6 40 0M28 59q20 6 40 0m-38 3q18 6 36 0M34 40l8 -6m-11 14l-1 6M46 15v9',
    ) + repeat(5, (i) => mark(32 + i * 8, 54 - (2 - i) ** 2 * 0.6)),
  elephant:
    l(
      'M24 68l3 -33l4 -23l8 -3l5 14h9l5 -14l8 3l4 23l2 33zM24 64l9 4h30l9 -4M27 35l9 4h24l10 -4M36 39l-3 29M60 39l3 29M36 39l-5 -27m35 0l-6 27M44 23l-8 16m17 -16l7 16M37 44h22m-22 16h22',
    ) +
    mark(48, 52, 5) +
    mark(48, 52, 1),
  pens:
    '<g transform="rotate(-21 48 40)">' +
    l(
      'M6 32l8 -7h72l4 4v22l-5 5H10l-4 -4zM6 32h77l7 -3m-7 3v24M6 40h77m-72 -4h66M12 51h65M46 39h8v7h-8zM18 29h43',
    ) +
    repeat(4, (i) => mark(17 + i * 18, 46, 3)) +
    '</g>',
  comb:
    l('M15 12v56h4l1 -20h56l1 20h4V12h-4l-1 19H20l-1 -19zM16 34h64M16 45h64') +
    repeat(13, (i) => (i === 4 ? '' : l('M' + (22 + i * 4.3) + ' 31l1 -19l1 19'))) +
    repeat(21, (i) => l('M' + (22 + i * 2.6) + ' 48v20')) +
    repeat(7, (i) => mark(24 + i * 8, 39.5)),
  ewer:
    l(
      'M27 13l9 18q-16 10 -11 27q3 8 12 11v4h24v-4Q83 57 60 31l3 -18Q50 18 27 13zM62 20Q91 8 79 37L69 50M62 26q24 -12 6 18M36 31q12 3 24 0M37 69h24M27 43q25 8 41 0m-42 4q24 8 44 0M26 56q19 7 43 0M34 38l-5 5M41 20l2 8',
    ) + mark(48, 55),
  birds:
    l(
      'M6 17Q48 24 90 17L79 57l-13 -6l-9 14l-13 -10l-10 6l-16 -9zM7 22q41 7 82 0M12 43q36 7 72 0M13 46q35 7 70 0',
    ) +
    repeat(
      4,
      (i) =>
        '<g transform="translate(' +
        (15 + i * 16) +
        (i === 3 ? ' 30) translate(16 0) scale(-1 1)">' : ' 30)">') +
        l('M0 1l7 4q5 -11 9 -3l-3 1Q12 15 0 1zM8 9v3') +
        '</g>',
    ),
  gold:
    rim(32) +
    rim(27) +
    cuts(31) +
    l('M28 26h40v28H28zM32 32h32M32 47h32M37 29h5m4 0h12m-23 22h17m3 0h5M33 42h7v-6m3 0v6h8v-7m4 0v8h5v-4') +
    mark(48, 21) +
    mark(48, 59),
  lenses:
    repeat(
      2,
      (i) =>
        '<g transform="translate(48 17) scale(' +
        (i ? -1 : 1) +
        ' 1)">' +
        l('M3 -2L17 12a20 20 0 1 1 -9 5L-3 3Q-6 -6 3 -2zM20 17a15 15 0 1 1 -.1 0M9 31l9 -10m-7 15l10 -11') +
        '</g>',
    ) + mark(48, 17),
  chart:
    l(
      'M12 10l28 6l29 -6l15 4v53l-16 -3l-28 6l-28 -7zM40 16v54M69 10v54M14 55l54 -42M14 24l68 35M27 15l12 51M20 33l56 -8M34 32l-8 18l6 5l11 -4l5 4l9 -12l8 5l14 -10',
    ) +
    mark(33, 30) +
    mark(53, 46),
  grosso:
    rim(33) +
    rim(28) +
    cuts(32) +
    l(
      'M48 63V15l12 3l-12 6M32 33l-6 21l12 3l1 -19l9 2v-4l-11 -3zM58 32l-10 5v5l8 -2l-3 16l15 -3l-4 -21zM32 33l-1 -8l6 3v4m20 0v-6h6v6M31 56v4m6 -4v4m20 -4v4m6 -6v5M35 39l-2 15m29 -17l1 14',
    ) +
    mark(60, 28, 6),
  seal:
    rim(30) +
    rim(24) +
    cuts(28) +
    l(
      'M28 47q-2 -11 16 -15l-9 -12q11 2 16 10l9 5l-7 4l10 6q9 9 -5 10l-18 -2l6 -5l-2 -7zM58 46l-6 4l7 4M48 35h1',
    ) +
    mark(66, 43, 3),
  cup:
    l(
      'M18 11q30 5 60 0L67 67q-19 6 -38 0zM20 17q28 6 56 0M21 23q27 5 54 0M29 63q19 5 38 0M40 34h16v11l-8 9l-8 -9zM40 37l13 12M40 42l10 10',
    ) +
    twig(29, 56) +
    twig(63, 56) +
    repeat(6, (i) => mark(28 + i * 8, 21)),
  mirror:
    rim(30) +
    rim(26) +
    cuts(29) +
    repeat(4, (i) => '<g transform="rotate(' + (45 + 90 * i) + ' 48 40)">' + mark(48, 8, 4) + '</g>') +
    l(
      'M29 55q5 -10 10 -15l-1 -10l5 -5l5 2l1 7l-4 2v3l11 4l6 -7l3 2l-7 11l-12 -1l5 15M42 43l-7 15M62 36q-11 -3 -7 -13l6 -3l6 6l-6 -1l5 17M54 26l-6 16',
    ),
  ring:
    l(
      'M48 9c9 0 10 9 21 22a26 26 0 1 1 -42 0C38 18 39 9 48 9zM48 28c6 0 12 5 16 10a20 20 0 1 1 -32 0q7 -10 16 -10M40 15v9h16v-9M30 33l7 -9M26 49q0 8 7 13M65 34l-7 -9',
    ) + mark(48, 17, 6),
}
export function drawing(id) {
  return (
    '<svg class="specimen" viewBox="0 0 96 80" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.45">' +
    plates[id] +
    '</svg>'
  )
}
