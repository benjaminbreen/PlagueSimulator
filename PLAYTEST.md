# Playtesting

Run **npm run playtest** to start Vite and open a fresh Damascus life at the souk. Use the address Vite prints. If the development server is still on port 5184, these links open the test scenes directly.

| Scene | What to look for |
| --- | --- |
| [Maryam and Harun](http://127.0.0.1:5184/?playtest=souk&hour=1&t=14&x=-11&z=6.25&zoom=7&yaw=.14&hide) | Meet the two friends during their midday break |
| [A vacant house](http://127.0.0.1:5184/?playtest=room&lot=11&seed=443&day=5&hide) | Press B to inspect what the family left. Look for Ivory house under People → News and supper invitations and visit its host |
| [A hidden court](http://127.0.0.1:5184/?playtest=room&lot=16&seed=443&hide) | Press B and choose Vine door. Walk past the fountain and read the letter |
| [Damascus roof garden](http://127.0.0.1:5184/?playtest=souk&seed=443&x=1.4914&z=-6.9645&yaw=4.807&zoom=8&hide) | Climb with E. Walk away from the ladder to search the ribboned pot |
| [Venice roof garden](http://127.0.0.1:5184/?playtest=quay&seed=443&x=-50.1535&z=-34.5317&yaw=4.01&zoom=8&hide) | Climb with E and look for the garden on the tiled roof |
| [Canal boat](http://127.0.0.1:5184/?playtest=quay&seed=443&x=-35&z=-66.7&hide) | Press E to board, then E again to look under the seat. Check the red pennant at the far landing for the return journey |
| [Hasan at the market](http://127.0.0.1:5184/?playtest=souk&zoom=1.63&yaw=.27&hide&clean) | Watch an idle blink and turn the camera to see facial depth |
| [Bianca at the bridge](http://127.0.0.1:5184/?playtest=14&city=venice&seed=2&zoom=1.91&yaw=.17&hide&clean) | Inspect the veil and the line of the jaw |
| [Jayrun shops](http://127.0.0.1:5184/?playtest=souk&x=35&z=-55.7&view=eyes&yaw=-.88&look=-.2&hide&clean) | Try the same stop at night to see the shutters |
| [Filippo on the Ruga](http://127.0.0.1:5184/?playtest=14&city=venice&seed=1189&x=-27.5&z=-24.7&zoom=9.5&yaw=1.91&hide) | Turn toward the doorway and inspect the hat brim, threshold and paving |
| [Venice by moonlight](http://127.0.0.1:5184/?playtest=quay&view=eyes&hour=3&hide) | Press E to walk to a household. Check the reflections from the quay |
| [Damascus at night](http://127.0.0.1:5184/?playtest=souk&hour=3&hide) | Change doors, follow the route lights and try a visit |
| [Inside the souk](http://127.0.0.1:5184/?playtest=souk&view=eyes&yaw=0&hide) | Compare daylight and night from the same position |
| [Spice souk](http://127.0.0.1:5184/?playtest=souk&seed=443) | Watch merchants at the counters while people pass through |
| [Northern quay](http://127.0.0.1:5184/?playtest=quay&seed=443) | Turn toward the waterfront to check hulls, reflections and the opposite bank |
| [Rialto bridge](http://127.0.0.1:5184/?playtest=bridge&view=top&zoom=30) | Walk in both directions and watch people pass each other |
| [Venice from above](http://127.0.0.1:5184/?playtest=bridge&view=top&zoom=113) | Click a street or roof |
| [Ghouta farm](http://127.0.0.1:5184/?playtest=farm&hour=1) | Compare the farm paths with the city |
| [Garden island at dusk](http://127.0.0.1:5184/?playtest=farm&city=venice&hour=2) | Watch the walk home |
| [Fountain court](http://127.0.0.1:5184/?playtest=room&lot=5&view=top&rate=0) | Click on the far side of the basin and follow the route around it |

Use **C** to switch first person on or off and **V** for overhead play. **H** toggles the controls during a life. Playtest links accept `hour=3` for night, `view=eyes` for first person and `look` for vertical angle in radians. Positive values look down. Use **F8** to reopen a hidden test panel.

## Interior scenes

- [Cloth merchant at Rialto](http://127.0.0.1:5184/?playtest=room&city=venice&seed=443&lot=0&building=merchant&hide) has a shop counter and water gate.
- [Weaver in Damascus](http://127.0.0.1:5184/?playtest=room&city=damascus&seed=443&lot=4&building=weaver&hide) has a loom, bread board and working stairs.
- [Jayrun upper gallery](http://127.0.0.1:5184/?playtest=room&city=damascus&seed=443&lot=0&site=17&floor=1&view=top&zoom=1.65&hide) has books and glass.
- [Perfumer at eye level](http://127.0.0.1:5184/?playtest=room&city=venice&seed=443&lot=37&building=scents&view=eyes&hide) lets you compare a carried flask, one on the counter and a thrown one.

Use the keys from `src/buildings.js` as the `building` parameter for a temporary override. Floors start at zero. The test clock controls schedules. Player movement, gestures and physics remain interactive while schedules are paused. The playtest has its own copy of the campaign. Changes made there do not overwrite your life.

## From a campaign

Press **F8** while walking or use **Playtest this location** in the pause menu. The game saves your campaign and opens a paused copy in the same tab. A temporary copy in session storage retains the campaign's choices across a test reload. If session storage is unavailable the test rebuilds the scene from its seed and clock. Test actions do not write to the campaign or the Book of lives.

In a test, **F8** hides and restores the panel. The small minus button folds it. **HUD** hides the game controls for screenshots. To return, press Escape and choose **Leave playtest**, then **Continue** on the title screen.

## A repeatable check

1. Choose the place, shift and speed. Pause and press **+0.1 s** for a single step. **+10 s** skips ahead. You can still walk while the residents are paused.
2. Switch between **Close**, **Overhead** and **District**. Rotate with Q and R. The people should stay put while paused. The detailed and distant counts will change as the view changes.
3. **Inside** opens the nearest house. **Next house** moves through the generated addresses. **Street** returns to the door. Press **B** to see workstations, goods and people on this floor. **I** opens the satchel.
4. **Copy link** captures city, seed, day, shift, elapsed time, outdoor position or building, floor and indoor position, view, angle and zoom. Open the link to set a new starting point. **Restart** reloads the current address. **New seed** draws another life.

A copied link recreates the scene from the seed. Campaign decisions, inventory, object changes, small avoidance offsets and the current animation frame are local. Time jumps and shift changes can move residents immediately. Use single steps within one shift to check movement.

## The numbers

The panel counts detailed figures, simpler figures and people outside the camera view. A wall can still hide someone in view. Indoors the counts include everyone on the active floor, including staff. The five-metre count uses actual walking positions. Gap is the smallest centre-to-centre distance between two people within ten metres of the player. The frame rate is measured while the clock runs. The CPU label means the browser reports a software renderer. Draw calls and triangle counts cover the main render pass.

## Automated checks

Run commands from the PlagueSimulatorV2 directory. The browser checks need Playwright Chromium. Run **npx playwright install chromium** if it is missing.

| Command | Coverage |
| --- | --- |
| `npm run check:quarter` | Check the news, explore a court and a roof in both cities, take a boat both ways, share a loaf and accept a bed the next day |
| `npm run check:interiors` | Build both editions, test trade, craft, saves, shutters, phone controls and the building types |
| `node tests/inside-art.js` | Capture three views using the local server on port 5184 |
| `npm run bench` | Three 60-second shifts sampled five times a second at four landmarks per city for seeds 443, 19251 and 935 |
| `npm test` | Schedule persistence, close passes, collision spacing, street boundaries, room access and game rules |
| `npm run check:hosted` | Verify the production menu, both cities, saved interiors and population view |
| `node tests/hosted.js https://plague-simulator.vercel.app/` | Run the same checks against the live site in a fresh browser profile |
| `npm run check:playtest` | Build, load each city, pause, step, zoom, walk overhead, change houses and advance the clock |
| `node tests/playtest.js http://127.0.0.1:5184/` | Same checks on the running server |
| `npm run check:art` | Render 29 seconds of each score, check audio levels, take ten screenshots in test-results |
| `npm run check:night` | Build both versions and run the following three checks |
| `node tests/night.js` | Walk through the evening choices and check the next dawn in both cities |
| `node tests/eyes.js` | First person, camera changes and phone layouts |
| `node tests/afterhours.js` | Night music levels, a saved night walk, supper and population history in the offline game |
| `npm run portable` | Rebuild the offline game before the next three checks |
| `node tests/lab.js` | Open a test from a campaign, change camera and house, reopen the link and check the saved life |
| `node tests/city.js` | Towns, map, rural travel, deliveries, houses and neighbours |
| `npm run smoke` | Offline loading, audio controls, two lives and the population model |

The benchmark reports schedule positions before local avoidance, so the figures are comparable with the old renderer. At the spice souk the maximum within five metres went from 27 to 6 for seed 443, 31 to 10 for 19251 and 32 to 9 for 935. These are sampled peaks. Longer runs and other seeds can differ.

## Browser console

Only test pages expose `window.playtest`. The following sequence pauses the crowd, moves to the market, sets the camera and advances the clock by a tenth of a second. Inspect the snapshot after the next rendered frame.

```js
const test = window.playtest
test.speed(0)
test.jump(2)
test.camera({ top: true, zoom: 24, snap: true, step: 0.1 })
requestAnimationFrame(() => console.table(test.snapshot()))
```

Inspect `test.clock.residents` for names, jobs, stops and partners. Each resident has a scheduled position in `p` and a visible position in `draw` when present in the current scene. `test.url()` returns the same address as **Copy link**.

## Comparing graphics

Run `DETAIL_DPR=2 npm run check:detail` to build the game, capture nineteen scenes and measure frame intervals in five of them. The orbit test turns the camera through the moving market. Check the renderer and drawing buffer size in `test-results/detail.json` before comparing timings. The samples measure browser frame delivery and include the display refresh limit. Geometry counts cover the main pass only.

For a quick visual check after building, run `SKIP_TIMING=1 DETAIL_SCENES=souk,street node tests/detail.js`. This replaces those two captures and the JSON report. Run the full check again to restore the complete report.

Generate baseline captures with `DETAIL_DPR=2 DETAIL_LABEL=prior DETAIL_DIST=/path/to/earlier/dist node tests/detail.js`. Run `node scripts/compare.js` to pair them with the current shots in `release/compare.html`.

The viewer compares fourteen scenes at the same zoom. The four close portraits use the extended camera range and have no matching frame from the older version. The moving test uses the same starting view as the street test in the souk at a wider zoom. The frame rate samples start after the clock resumes.

Run `node tests/motion.js` with FFmpeg installed to capture five short sequences in Chromium. The script saves a silent gameplay clip in `release/Street life.mp4`. It records the canvas at up to 30 frames per second. Use the separate detail test to measure performance.
