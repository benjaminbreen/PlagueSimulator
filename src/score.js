// Original melodies in six and eight pulses. Each line gives semitone
// offsets and lengths in pulses. A null pitch is a rest.
const jasmine = [
  [
    [0, 2],
    [1, 0.5],
    [4, 0.5],
    [5, 2],
    [4, 1],
  ],
  [
    [1, 1],
    [0, 2],
    [-2, 1],
    [0, 2],
  ],
  [
    [5, 1],
    [7, 1],
    [8, 1.5],
    [7, 0.5],
    [5, 1],
    [4, 1],
  ],
  [
    [1, 2],
    [4, 1],
    [0, 2],
    [null, 1],
  ],
  [
    [7, 2],
    [10, 1],
    [8, 1],
    [7, 2],
  ],
  [
    [5, 1.5],
    [4, 0.5],
    [5, 1],
    [7, 2],
    [5, 1],
  ],
  [
    [4, 1],
    [1, 1],
    [0, 2],
    [-2, 1],
    [-5, 1],
  ],
  [
    [0, 4],
    [null, 2],
  ],
  [
    [12, 1.5],
    [10, 0.5],
    [8, 1],
    [7, 2],
    [5, 1],
  ],
  [
    [7, 3],
    [5, 1],
    [4, 1],
    [1, 1],
  ],
  [
    [5, 2],
    [4, 0.5],
    [5, 0.5],
    [7, 1],
    [8, 2],
  ],
  [
    [7, 1],
    [5, 1],
    [4, 1],
    [1, 3],
  ],
  [
    [0, 2],
    [-2, 1],
    [0, 1],
    [1, 1],
    [4, 1],
  ],
  [
    [5, 1],
    [7, 2],
    [4, 1],
    [5, 2],
  ],
  [
    [1, 1.5],
    [4, 0.5],
    [1, 1],
    [0, 1],
    [-2, 2],
  ],
  [
    [0, 4],
    [null, 2],
  ],
]
const wake = [
  [
    [7, 2],
    [10, 1],
    [12, 3],
    [10, 1],
    [7, 1],
  ],
  [
    [5, 3],
    [3, 1],
    [2, 2],
    [0, 2],
  ],
  [
    [3, 2],
    [5, 1],
    [7, 1],
    [9, 2],
    [7, 2],
  ],
  [
    [5, 2],
    [2, 1],
    [3, 1],
    [0, 3],
    [null, 1],
  ],
  [
    [12, 3],
    [14, 1],
    [15, 2],
    [14, 1],
    [12, 1],
  ],
  [
    [10, 2],
    [7, 3],
    [5, 1],
    [7, 2],
  ],
  [
    [9, 2],
    [7, 1],
    [5, 1],
    [3, 2],
    [2, 2],
  ],
  [
    [0, 5],
    [null, 3],
  ],
  [
    [3, 1],
    [7, 3],
    [5, 2],
    [3, 1],
    [2, 1],
  ],
  [
    [0, 2],
    [2, 2],
    [3, 2],
    [5, 2],
  ],
  [
    [7, 3],
    [9, 1],
    [10, 2],
    [12, 2],
  ],
  [
    [14, 3],
    [12, 1],
    [10, 1],
    [9, 1],
    [7, 2],
  ],
  [
    [5, 2],
    [10, 2],
    [9, 2],
    [7, 2],
  ],
  [
    [3, 2],
    [5, 1],
    [7, 1],
    [2, 3],
    [0, 1],
  ],
  [
    [-2, 1],
    [2, 1],
    [5, 2],
    [3, 2],
    [2, 2],
  ],
  [
    [0, 6],
    [null, 2],
  ],
]
export function score(ctx, bus) {
  let east = true,
    next = 0,
    bar = 0,
    indoor = false,
    evening = false,
    night = false,
    timer,
    master
  const waves = [
    [0, 1, 0.51, 0.28, 0.095, 0.14, 0.109, 0.066, 0.017, 0.046, 0.018, 0.009],
    [0, 1, 0.21, 0.107, 0.104, 0.031, 0.019, 0.021],
    [0, 1, 0.066, 0.12, 0.028, 0.017, 0.007],
    [0, 1, 0.23, 0.34, 0.15, 0.098, 0.035, 0.029, 0.015],
  ].map((a) => ctx.createPeriodicWave(new Float32Array(a.length), new Float32Array(a)))
  function channels() {
    if (master) master.gain.setTargetAtTime(0, ctx.currentTime, 0.072)
    master = ctx.createGain()
    master.connect(bus)
    // Two quiet, differently timed room reflections, without feedback.
    for (let k of [-1, 1]) {
      const delay = ctx.createDelay(),
        pan = ctx.createStereoPanner(),
        gain = ctx.createGain(),
        filter = ctx.createBiquadFilter()
      delay.delayTime.value = k < 0 ? 0.153 : 0.257
      pan.pan.value = k * 0.74
      filter.frequency.value = 1660
      gain.gain.value = k < 0 ? 0.129 : 0.077
      master.connect(delay).connect(filter).connect(gain).connect(pan).connect(bus)
    }
  }
  function voice(pitch, t, length, level, pan, tone = 0) {
    const freq = (east ? 293.665 : 261.626) * 2 ** (pitch / 12)
    const lead = tone >= 2
    const env = ctx.createGain(),
      side = ctx.createStereoPanner(),
      o = ctx.createOscillator()
    const attack = lead ? Math.min(0.139, length * 0.27) : 0.007
    side.pan.value = pan
    o.setPeriodicWave(waves[tone])
    o.frequency.setValueAtTime(freq * (lead ? 0.985 : 1.007), t)
    o.frequency.exponentialRampToValueAtTime(freq, t + attack)
    if (lead) {
      const lfo = ctx.createOscillator(),
        amount = ctx.createGain()
      lfo.frequency.value = 4.64 + 0.3 * Math.sin(t)
      amount.gain.setValueAtTime(0, t)
      amount.gain.linearRampToValueAtTime(tone === 2 ? 5.5 : 3.7, t + Math.min(0.31, length * 0.56))
      lfo.connect(amount).connect(o.detune)
      lfo.start(t)
      lfo.stop(t + length + 0.07)
    }
    env.gain.setValueAtTime(0.00001, t)
    env.gain.linearRampToValueAtTime(level, t + attack)
    if (lead) env.gain.linearRampToValueAtTime(level * 0.65, t + length * 0.76)
    else env.gain.exponentialRampToValueAtTime(level * 0.38, t + length * 0.19)
    env.gain.exponentialRampToValueAtTime(0.00001, t + length)
    if (lead) o.connect(env)
    else {
      const filter = ctx.createBiquadFilter()
      filter.frequency.setValueAtTime(4900, t)
      filter.frequency.exponentialRampToValueAtTime(Math.max(465, freq * 1.28), t + length * 0.36)
      o.connect(filter).connect(env)
    }
    env.connect(side).connect(master)
    o.start(t)
    o.stop(t + length + 0.055)
  }
  function drum(t, bass) {
    const o = ctx.createOscillator(),
      level = ctx.createGain()
    o.frequency.setValueAtTime(bass ? 161 : 409, t)
    o.frequency.exponentialRampToValueAtTime(bass ? 69 : 193, t + 0.092)
    level.gain.setValueAtTime(0.0001, t)
    level.gain.linearRampToValueAtTime(bass ? 0.067 : 0.019, t + 0.005)
    level.gain.exponentialRampToValueAtTime(0.00001, t + (bass ? 0.34 : 0.127))
    o.connect(level).connect(master)
    o.start(t)
    o.stop(t + 0.35)
  }
  const nocturne = [
    [
      [7, 8, 7, 3],
      [5, 3, 1, 0],
      [0, 5, 7, 12],
      [8, 7, 5, 3],
      [7, 12, 13, 12],
      [10, 8, 7, 5],
      [3, 1, 3, 5],
      [7, 3, 1, 0],
    ],
    [
      [12, 9, 7, 5],
      [4, 2, 0, -1],
      [0, 4, 7, 12],
      [11, 9, 5, 7],
      [9, 12, 16, 14],
      [12, 11, 9, 7],
      [5, 4, 2, 5],
      [4, 2, -1, 0],
    ],
  ]
  function lanternSong(t) {
    const n = bar % 8,
      stem = (east ? [0, -2, 0, 5, 0, 5, -2, 0] : [5, 0, 0, 7, 5, -3, 5, 0])[n] - 24
    const beat = east ? 0.58 : 0.64
    const notes = nocturne[east ? 0 : 1][n]
    voice(stem, t, beat * 7, 0.081, -0.19, 1)
    voice(stem + 7, t + 0.09, beat * 5, 0.021, 0.31, 3)
    for (const [j, k] of [0, 1, 2.5, 4].entries()) {
      const start = t + beat * k
      voice(notes[j], start, 2.23, 0.05, -0.29, 1)
      if (j === 1 || j === 3) voice(notes[j] - 12, start + 0.27, 1.84, 0.036, 0.34)
    }
    if (n % 2 === 0 && !indoor) voice(notes[0], t + 0.21, beat * 2.1, 0.025, 0.36, 2)
    if (n === 7) voice(-12, t + beat * 5, 2.8, 0.064, -0.18)
    bar++
    return beat * (n === 7 ? 8 : 6)
  }
  function measure(t) {
    if (night) return lanternSong(t)
    const i = bar % 16,
      pass = Math.floor(bar / 8) % 4
    const beat = (east ? 0.432 : 0.395) * (evening ? 1.138 : 1),
      n = east ? 6 : 8
    const bass = (
      east
        ? [0, 0, 5, 0, 7, 5, -2, 0, 5, 7, 5, 1, 0, 5, -2, 0]
        : [0, 5, 5, 0, 3, -2, 5, 0, 3, 0, -2, 7, -2, 5, 7, 0]
    )[i]
    const lead = !indoor && (pass === 1 || pass === 2 || (i >= 4 && i < 7))
    const notes = (east ? jasmine : wake)[i]
    const low = bass - 24
    voice(low, t, beat * n * 1.32, 0.095, -0.12, 1)
    if (!indoor && pass !== 3) voice(low + 7, t + 0.034, beat * (n - 1), 0.032, 0.14, 3)
    if (i % 8 !== 7) {
      const arp = east ? [7, 12, 7, 19] : [7, 12, 19, 12, 7]
      arp.forEach((v, j) =>
        voice(
          low + v,
          t + beat * (1 + j * (east ? 1.15 : 1.42)) + 0.013 * Math.sin(j + bar),
          1.69,
          0.039 - 0.003 * j,
          0.42,
          1,
        ),
      )
      if (!evening && !indoor && pass !== 0) {
        drum(t, true)
        drum(t + beat * (n / 2 + 0.03), false)
        if (i % 2) drum(t + beat * (n - 1), false)
      }
    }
    let cursor = t + 0.017
    for (const [pitch, d] of notes) {
      if (pitch != null) {
        const len = d * beat
        if (d >= 2 && i % 3 === 0) voice(pitch + (east ? 1 : 2), cursor - 0.039, 0.23, 0.029, -0.34)
        voice(pitch, cursor, lead ? len + 0.064 : len + 1.45, lead ? 0.047 : 0.078, -0.239, lead ? 2 : 0)
        if (!lead) voice(pitch + 0.043, cursor + 0.012, len + 1.2, 0.026, -0.393, 1)
        else if (d >= 2) voice(pitch - 12, cursor + 0.021, len + 1.25, 0.056, -0.3, 0)
      }
      cursor += d * beat
    }
    bar++
    return beat * (n + (i % 8 === 7 ? 2 : 0))
  }
  function tick() {
    const t = ctx.currentTime
    if (next < t + 0.045) next = t + 0.091
    if (next < t + 0.46) next += measure(next)
  }
  function stop() {
    clearInterval(timer)
    timer = null
    if (master) master.gain.setTargetAtTime(0, ctx.currentTime, 0.056)
  }
  function start(city) {
    stop()
    east = city
    next = 0
    bar = 0
    channels()
    tick()
    timer = setInterval(tick, 120)
  }
  return {
    start,
    stop,
    scene(inside, dusk, dark = false) {
      night = dark
      indoor = inside
      evening = dusk
    },
    render(city, bars) {
      east = city
      channels()
      let t = 0.12
      for (let j = 0; j < bars; j++) t += measure(t)
      return t
    },
  }
}
