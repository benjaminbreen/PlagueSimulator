// Package the captured frames with the viewer for offline review.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
const scenes = {
  pair: 'The noon meeting',
  jayrun: 'Darb Bab Jayrun',
  copper: 'Copper stalls',
  shade: 'Under the canopy',
  ruga: 'Ruga degli Oresi',
  door: 'The doorway',
  oresi: 'Filippo',
  alley: 'Venetian alley',
  lantern: 'Lantern light',
  souk: 'Spice souk',
  lane: 'Damascus',
  district: 'From above',
  quay: 'On the quay',
  street: 'In play',
}
const frames = Object.entries(scenes).map(([key, name]) => [
  name,
  ...['prior', 'detail'].map(
    (label) =>
      'data:image/jpeg;base64,' + readFileSync(`test-results/${label}-${key}.jpg`).toString('base64'),
  ),
])
const html = `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Plague Simulator V2 · Graphics comparison</title>
<style>
* {box-sizing:border-box}
body {background:#151613;color:#f8e7c7;font:15px system-ui,sans-serif;margin:0}
main {width:min(96%,1400px,calc((100svh - 195px)*1.6));min-width:min(96%,710px);margin:0 auto}
header {display:flex;align-items:baseline;justify-content:space-between;gap:6px 18px;flex-wrap:wrap;margin:22px 0 16px}
h1 {font:normal clamp(23px,3vw,35px) Georgia,serif;margin:0;letter-spacing:-.025em}
p {color:#c3b9a5;margin:0;font-size:14px}
section {position:relative;aspect-ratio:8/5;box-shadow:0 0 0 1px #786643,0 8px 32px #0006;overflow:hidden;--split:52%;isolation:isolate}
img,input {position:absolute;inset:0;width:100%;height:100%;margin:0}
#old {clip-path:inset(0 calc(100% - var(--split)) 0 0)}
b {position:absolute;bottom:3%;padding:6px 11px;background:#130f09da;border:1px solid #ffe0ae70;border-radius:3px;font-size:11px;letter-spacing:.13em;text-transform:uppercase}
b:first-of-type {left:2%} b:last-of-type {right:2%}
i {position:absolute;top:0;bottom:0;left:var(--split);width:2px;background:#ffe6b1;box-shadow:0 0 7px #221b12}
i:after {content:'‹  ›';white-space:pre;display:grid;place-items:center;position:absolute;top:50%;left:1px;transform:translate(-50%,-50%);width:38px;height:38px;background:#211c17ee;border:2px solid #ffe6b1;border-radius:100%;font:26px/1 Georgia}
input {opacity:0;cursor:ew-resize;touch-action:pan-y}
section:focus-within i:after {background:#724923}
nav {display:flex;flex-wrap:wrap;justify-content:center;gap:5px;margin:16px auto}
button {background:none;border:1px solid transparent;color:#cfbea2;padding:8px 10px;font:14px system-ui,sans-serif;cursor:pointer;border-radius:3px}
button:hover {color:#fff1db;background:#302b23}
button[aria-pressed=true] {background:#ead3a6;color:#23180d}
</style>
<main>
<header><h1>Plague Simulator V2</h1><p>Drag across the scene or use the arrow keys to compare.</p></header>
<section aria-label="Graphics comparison"><img id="fresh" alt=""><img id="old" alt=""><b>Before</b><b>After</b><i aria-hidden="true"></i><input type="range" min="0" max="100" value="52" aria-label="Percentage of original scene shown"></section>
<nav aria-label="Scenes"></nav>
</main>
<script>
const frames=${JSON.stringify(frames)}
const nav=document.querySelector('nav'),slider=document.querySelector('input')
function update() { slider.parentNode.style.setProperty('--split',slider.value+'%') }
slider.oninput=update
frames.forEach(([name,before,after],index)=>{
  const button=document.createElement('button')
  button.textContent=name
  nav.append(button)
  button.onclick=()=>{
    for (const item of nav.children) item.setAttribute('aria-pressed',String(item===button))
    const old=document.querySelector('#old'),fresh=document.querySelector('#fresh')
    old.src=before
    fresh.src=after
    old.alt=name+' before'
    fresh.alt=name+' after'
  }
})
nav.firstElementChild.click()
</script></html>`
mkdirSync('release', { recursive: true })
writeFileSync('release/compare.html', html)
