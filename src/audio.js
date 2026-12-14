import { score } from './score.js'
let ctx, bus, track
let east = true
export let audible = false
export function music(city) {
  const next = city === 'damascus'
  if (audible && next !== east) track.start(next)
  east = next
}
function pluck(freq, start, vol, duration, pan = 0) {
  const gain = ctx.createGain(),
    p = ctx.createStereoPanner()
  p.pan.value = pan
  gain.connect(p)
  p.connect(bus)
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(vol, start + 0.025)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  for (let i = 1; i <= 4; i++) {
    const o = ctx.createOscillator(),
      partial = ctx.createGain()
    o.frequency.value = freq * i * (i === 3 ? 1.001 : 1)
    partial.gain.value = [0, 1, 0.28, 0.14, 0.06][i]
    o.connect(partial)
    partial.connect(gain)
    o.start(start)
    o.stop(start + duration)
  }
}
export function toggle() {
  if (!ctx) {
    ctx = new AudioContext()
    bus = ctx.createGain()
    const limit = ctx.createDynamicsCompressor()
    limit.threshold.value = -11
    limit.ratio.value = 4
    bus.connect(limit).connect(ctx.destination)
    track = score(ctx, bus)
    atmosphere()
  }
  audible = !audible
  if (audible) {
    ctx.resume()
    bus.gain.value = 0.71
    track.start(east)
  } else {
    track.stop()
    bus.gain.value = 0
  }
}
export function cue(type) {
  if (!audible) return
  if (['smash', 'wood', 'thud', 'loom'].includes(type)) {
    const glass = type === 'smash'
    for (let j = 0; j < (type === 'loom' ? 9 : glass ? 12 : 3); j++) {
      const t = ctx.currentTime + j * (type === 'loom' ? 0.32 : 0.024)
      const source = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter(),
        gain = ctx.createGain()
      source.buffer = noise
      filter.type = 'bandpass'
      filter.frequency.value = (glass ? 3000 : type === 'wood' ? 410 : 172) * (1 + Math.random() * 2)
      gain.gain.setValueAtTime(glass ? 0.13 : 0.28, t)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.17)
      source.connect(filter).connect(gain).connect(bus)
      source.start(t, 0, 0.183)
      if (glass) pluck(1050 + Math.random() * 1270, t, 0.014, 0.46)
    }
    return
  }
  if (type === 'lantern') {
    const line = east ? [293.66, 440, 622.25, 587.33] : [261.63, 392, 493.88, 523.25]
    line.forEach((n, i) => pluck(n, ctx.currentTime + [0, 0.24, 0.71, 0.95][i], 0.038, 2.6, i * 0.18 - 0.3))
    return
  }
  const notes = type === 'day' ? [293.66, 440, 587.33] : type === 'act' ? [293.66, 391.995] : [220]
  notes.forEach((n, i) => pluck(n, ctx.currentTime + i * 0.121, 0.056, 1.2))
}

let noise,
  wind,
  water,
  beatTime = 0,
  callTime = 0
function atmosphere() {
  noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  function layer(f, volume, rate) {
    const source = ctx.createBufferSource()
    source.buffer = noise
    source.loop = true
    source.playbackRate.value = rate
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = f
    const g = ctx.createGain()
    g.gain.value = volume
    source.connect(filter).connect(g).connect(bus)
    source.start()
    return g.gain
  }
  wind = layer(220, 0, 0.72)
  water = layer(1800, 0, 1.12)
}
export function streetSound(time, steps, distance, wet, inside, dusk = false, night = false) {
  track?.scene(inside, dusk, night)
  if (!audible) return
  const t = ctx.currentTime
  wind.setTargetAtTime(inside ? 0.013 : 0.085 + 0.026 * Math.sin(time * 0.82), t, 0.2)
  const wash = east ? 0.068 / (1 + distance * 0.71) : 0.018 + 0.006 * Math.sin(time * 1.6)
  water.setTargetAtTime(inside ? 0.002 : wet * 0.036 + wash, t, 0.17)
  if (inside) return
  if (steps && t > beatTime) {
    const source = ctx.createBufferSource()
    source.buffer = noise
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 430 + Math.random() * 220
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.41, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14)
    source.connect(filter).connect(g).connect(bus)
    source.start(t, Math.random() * 3, 0.17)
    beatTime = t + 0.276
  }
  if (t > callTime) {
    if (night) {
      // Calls in the distance, a little farther apart after dark.
      const f = east ? 392 : 329.63
      for (const [at, pan] of [
        [0, -0.69],
        [1.7, 0.62],
      ]) {
        const source = ctx.createOscillator(),
          volume = ctx.createGain(),
          stereo = ctx.createStereoPanner()
        stereo.pan.value = pan
        source.frequency.setValueAtTime(f * 0.91, t + at)
        source.frequency.linearRampToValueAtTime(f, t + at + 0.21)
        source.frequency.exponentialRampToValueAtTime(f * 0.84, t + at + 0.83)
        volume.gain.setValueAtTime(0.0001, t + at)
        volume.gain.linearRampToValueAtTime(0.015, t + at + 0.16)
        volume.gain.exponentialRampToValueAtTime(0.0001, t + at + 0.83)
        source.connect(volume).connect(stereo).connect(bus)
        source.start(t + at)
        source.stop(t + at + 0.84)
      }
    } else if (east) {
      for (let j = 0; j < 3; j++) {
        const s = t + j * 0.14
        const o = ctx.createOscillator(),
          g = ctx.createGain()
        o.frequency.setValueAtTime(2100 - j * 150, s)
        o.frequency.exponentialRampToValueAtTime(1530, s + 0.114)
        g.gain.setValueAtTime(0.0001, s)
        g.gain.linearRampToValueAtTime(0.009, s + 0.029)
        g.gain.exponentialRampToValueAtTime(0.0001, s + 0.119)
        o.connect(g).connect(bus)
        o.start(s)
        o.stop(s + 0.12)
      }
    } else {
      // Two passes of a blade through water, moving along the quay.
      for (const [delay, pan] of [
        [0, -0.63],
        [1.46, -0.19],
      ]) {
        const at = t + delay
        const source = ctx.createBufferSource(),
          sweep = ctx.createBiquadFilter()
        const gain = ctx.createGain(),
          stereo = ctx.createStereoPanner()
        source.buffer = noise
        sweep.type = 'bandpass'
        sweep.frequency.setValueAtTime(1120, at)
        sweep.frequency.exponentialRampToValueAtTime(260, at + 0.73)
        stereo.pan.value = pan
        gain.gain.setValueAtTime(0, at)
        gain.gain.linearRampToValueAtTime(0.15, at + 0.13)
        gain.gain.exponentialRampToValueAtTime(0.001, at + 0.85)
        source.connect(sweep).connect(gain).connect(stereo).connect(bus)
        source.start(at, Math.random() * 3, 0.86)
      }
    }
    callTime = t + (night ? 27 : 13) + Math.random() * 15
  }
}
export function hush() {
  if (ctx) {
    wind.setTargetAtTime(0, ctx.currentTime, 0.2)
    water.setTargetAtTime(0, ctx.currentTime, 0.2)
  }
}
