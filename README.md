# Plague Simulator V2

[Play Plague Simulator](https://plague-simulator.vercel.app) in a browser with WebGL 2. Choose a life in Damascus or Venice, or explore a year in the population model. Sound starts muted. Saves stay in the current browser.

For offline play, install the dependencies with `npm ci` and run `npm run portable`. Open `release/Plague Simulator V2.html` directly. This single file includes the game, artwork, fonts and music.

## Visual styles

**Manuscript** is the default. **Painted** keeps the original design. Use **Style** next to the sound control to change the pictures and type. **Gallery** pairs two historical paintings, **Manuscript** pairs two illuminated scenes and **Atlas** uses hand-colored city views. All four keep the same choices and controls. Your selection stays in this browser, separate from your saved life.

**Style → About the artwork** gives dates, credits and links to each original scan. The historical pictures come from several centuries. The game includes the images and fonts for offline play. Opening a museum or archive link requires a connection.

You can also choose a style in **How to play** or while paused. For a direct preview, add `?skin=painted`, `?skin=gallery`, `?skin=manuscript` or `?skin=atlas` to the address.

## Play a life

Choose the spice souk in Damascus or the Rialto waterfront in Venice. Each city offers three lives at a time. Select a portrait to see the trade, household circumstances, starting supplies and a promise. **New lives** draws three more.

Keep your promise and survive seven days. If you draw the Venetian sail mender, for instance, your aunt needs a roof. Get a discarded sail, find thread and sew it at home. Then decide whether to pay porters to fix it in place or haul up the stones yourself.

- Click a person, a sign or the ground. The task at bottom left takes you to your next stop. Walking and looking are free.
- Spend three actions a day. Put aside one loaf for supper. If you lack supplies, open the task for a route to more.
- A person close to you has taken ill. Select their portrait to visit them. Two visits on different days guarantee their recovery. The fever can turn as early as the third night.
- Work at your trade before dusk to take extra orders once per day. Six orders are good and two go wrong. Draw up to four or stop and collect your bonus. One bad order loses the bonus. You keep your wages.
- **People** lists neighbors. Make a trade to befriend one. From the next day, they may have a gift. Receiving it costs no action.
- Each morning a new object appears somewhere in the street. Look for the spark or use the clue in the journal. You can keep the reward, return the object for favor or **Follow the clue** to meet someone in town. Each trail has two endings. These visits cost no action. Resume an unfinished clue in the journal on any remaining day of the week.
- Risk accumulates until nightfall. Fever costs two health when it starts and one for each of the next three nights. Rest at home or buy a bed at the apothecary. At zero health the life ends.
- After your promise, a household can ask for help each day. Visit before dusk ends. The journal records how the people you met fared.

Each city has seven finds. The **Book of lives** collects drawings from your current save and completed lives. Select a drawing to read the story and see its historical source. The descriptions are available offline. Links to collections and publications need an internet connection.

## Inside buildings

Choose **Places → Open doors** to find a nearby trade. The public buildings are listed below the houses. Visit the destination and choose **Enter**. In Damascus try the Jayrun galleries and a weaver’s courtyard. In Venice try a cloth merchant’s house and San Giacomo.

Click a person, piece of equipment or loose object. **B** opens the floor guide and walks you to a selection. The small floor plan shows the route and stair position. Choose **Stairs** to move between adjacent storeys. **I** opens the eight-slot satchel. **C** lets you look at an object in your hand when you use it. Use **V** to see over partitions.

The first station you use before nightfall each day pays in goods or favor. Shops restock in the morning. A household that trusts you may extend credit. Speak to the residents to pay a debt or share a loaf. Saving bread for supper moves it to provisions. Eating uses it now.

You can take loose objects, set them down or throw them indoors. A fall may break a fragile vessel. A nearby witness can cost you favor and make the household refuse trade. At a street window choose **Shutters** to force entry. The noise draws attention. Broken shutters stay open until repaired. Furniture, architecture and shelf decoration are fixed. Each interior simulates one floor at a time. A saved life preserves the floor, inventory, accounts and changed objects.

## Controls

| Control | Action |
| --- | --- |
| WASD or arrow keys | Walk |
| Hold Shift while moving | Run, swim faster or climb faster |
| Space | Jump, hold for a higher leap, or pull yourself out of water at a bank. In the population model, play or pause |
| F or click a cat | Call a nearby cat or send it home |
| E | Interact nearby, use a ladder, reverse a climb or get out of water |
| B | Explore the active floor |
| I | Open the satchel |
| G | Open the city and countryside map |
| M | Choose a destination |
| P | Find a neighbor |
| J | Open the journal |
| Drag or Q and R | Turn the camera |
| Wheel, pinch, vertical drag or + and − | Zoom from 1.63 to 128 outdoors |
| C or the eye | First person. Drag to look up, down or around |
| H | Hide or restore the controls |
| V or the floor plan button | Switch between street and overhead play |
| 0 or the compass button | Restore the default angle and zoom for the current view |
| F8 | Open this location in an isolated playtest |
| Escape | Pause or close a panel |

The first, fourth and sixth evenings tell a connected story specific to each city. The **Book of lives** on the title screen records up to 80 recent outcomes and lets you replay a life from the same first morning. Each of the eight trades has two possible resolutions.

The game saves one active life in this browser after actions and overnight. Starting another life replaces it. Browser storage can differ between a local file, a private window and a hosted game.

## Lantern rounds

After your third action, choose **Lantern rounds** on the evening panel. You can still choose supper directly. The streets grow quiet as households turn in. A few residents carry messages between houses. Turn on the speaker for the two cities’ night music.

A pale cloth below a porch lamp means someone is ill. Turquoise means an ill resident has received help. These signals are invented for play. During the day you can enter a house, look around and put an eligible resident first on your evening route. Your close friend has separate visits.

Follow the lights on the paving. **E** starts the walk or knocks when you are close. **Other door** changes the destination and **Travel now** skips the walk. You can help one household per night. Leave a loaf, sit up with the family at some risk or spend two coins and a favor to arrange both points of care. One point improves the resident’s odds. Two guarantee recovery in the game. Each recovery after a visit earns one favor. Use **Return for supper** to finish the evening and check the journal for news.

## Explore the city

Take a running jump to clear a low field fence. You can steer in midair. A shoulder bump checks your speed briefly. Running and jumping cost no actions.

Look for ladders with blue bindings, marked on the compass. Press **E** beside one to climb. Press it again to reverse direction or to descend from the top. Run across the tiles in Venice or the terraces in Damascus. The edge stops an ordinary stride. Hold **Shift** and jump to clear a gap or drop down to the street. There is no fall damage.

You can swim in the Barada and in Venice’s canals. Take a running jump from a bank or across a bridge rail. Swim with the movement keys and press **Space** or **E** near the bank to pull yourself out. Getting soaked ruins bread, food, books, silk and perishable deliveries. You can collect a replacement delivery. The journal lists your losses. Your clothes and hair dry in about 34 seconds of play.

Stand still near a street cat for a moment and it may join you. Fig lives near the starting point in Damascus and Pepper lives near the bridge in Venice. Your cat follows the streets, waits outside houses and goes home if you take a ferry or travel too far away. Press **F** or click the cat to send it home. The friendship lasts for the current play session.

Zoom all the way in outdoors to see expressions, then use Q or R to turn around your character. Press 0 to pull back.

In overhead view, movement follows the screen. Click open ground to walk there. You can cross squares, move between stalls and walk along the quays. Nearby houses fade down to their foundations when they block the camera. The stone outline is still a wall. From high above, click a house roof to walk to its door and go inside. Zoom and view mode are saved with your life.

Open **Map** or press **G**. Pick a numbered point or choose a name in the list. **Walk there** follows the red line. **Travel now** skips the walk. Travel costs no action. Short errands from the Places menu use the streets automatically and longer errands jump ahead. Walking with the keys or clicking another point cancels a route.

- **Damascus** has 25 destinations. Walk from the west gate along Straight Street and turn north to the mosque courtyard. At Bab Sharqi the road east leads into the Ghouta.
- **Venice** has 24 destinations. Cross the timber bridge to San Bartolomeo or explore the quays. At the Landing, take the ferry to the garden island. The map can also arrange the crossing.
- Pick up the daily basket from the destination in **Places** or the map. Select the delivery reminder and take the cargo to town for four coins and one favor. A field shift costs one action. The delivery is free.
- Near a door, choose the building name. Select **Household** to meet the residents and help with a chore. One chore a day earns bread or favor. **Step outside** returns to the same door.
- Open **People** to find the 18 neighbors you know, or speak to a passerby. Choose **Walk with** to join someone outside. The banner names their destination or activity. Click it or move on your own to leave. People meet for lunch, go shopping, respond to bad weather and return home. An ill resident stays indoors. The clock pauses while a panel is open.

A saved life remembers the layout, room, cargo and current point in the schedule. A save made before the world expansion resumes at the new starting point with its resources and story intact.

## Watch the population

Open **Population model** on the title screen for an independent run. In a life, open **Journal → Explore population model** to follow a copy from the most recent dawn. **Resume life** takes you back to the original turn. Switching cities in the model leaves your character alone.

Each dot represents one fictional resident. The six groups show where people live. Select one for local counts. Select the arrows under the chart to visit households. Each row shows a workplace, a current state and the day that state began. From a life, click the sick person’s portrait and **Follow this household in the model** to find them in the crowd. In a life all 360 residents have schedules. Everyone outside follows the streets whether you can see them or not. The renderer uses simpler figures in the distance. The disease model uses its own household and workplace groups. A passing encounter on screen does not feed directly into the model. The population view uses a compact scene with six groups and a sample of pedestrians. The player has separate health rules and is outside the population totals.

1. Run at 1×, 4× or 16×, or advance one day or seven days. Space starts and pauses the clock. Each run covers up to 365 days.
2. Click the peak count or drag the timeline to revisit an earlier day. Play resumes from that point. CSV exports the entire recorded run, including any days after the point you are viewing.
3. At any day before the end, choose **Quiet streets**, **Busy streets** or **Relief for all** to branch from that point. The model advances both futures by up to 30 days. They start with identical households, workplaces and individual histories. The numbers in parentheses show the alternate totals minus the original totals for the selected day and area.
4. The dashed line shows alternate illness for a street change, or alternate deaths for relief. Play or scrub to follow both. Export CSV while comparing for both sets of counts. Clear the comparison to try a different starting day.
5. Open **Model settings** and keep the seed and total population fixed. Change street activity or household size and restart. The dashed line shows how many were ill each day in the prior run.

Residents belong to households and share workplaces. Daily random draws account for illness in a household, residential area, workplace and the wider quarter. Exposure precedes visible illness. Recovery and death are final states for the run. Helping an area in the story improves the odds for residents whose illness resolves that night. The model uses invented odds, fixed residence and simplified contacts. Use it to explore game scenarios. It cannot estimate historical mortality or predict a real outbreak.

## Historical setting

The dates draw on [Ibn Battuta’s account of Damascus](https://sourcebooks.fordham.edu/source/1354ibnbattuta-plague.asp) and [Hannah Barker’s discussion of Venice](https://cpb-us-w2.wpmucdn.com/voices.uchicago.edu/dist/d/2159/files/2021/10/barker_corpses.pdf#page=28). See [Reading the streets in 1348](HISTORY.md) for the evidence behind both maps, the changes in scale and the limits of the reconstruction. The exact start dates, people and their stories are fictional.

## News, invitations and hidden places

Open **People → News and supper invitations** to see who has fallen ill, stopped work or moved in with neighbors. Red dots on the compass mark houses that have stopped work. Dark dots mark vacant houses. The colored cloths are game signals. Dark cloth marks mourning and gold marks a recovery or return.

Give a loaf to someone indoors, help a neighbor or bring back a letter. Check for an invitation the next morning. Visit the house and accept supper there. You keep your bread and wake up under their roof. If someone sees you take or break something, word can reach another house on the next shift. Speak to a resident of the original house to make amends.

In **Journal → Hidden places and letters**, choose a neighborhood. Select a clue to visit the house or the foot of a ladder. Indoors, use **B** to find a vine door or a loose tile. On a roof, step away from the ladder toward the pot with the red ribbon and press **E**. In Venice you can also board a boat on the northern quay. Press **E** during the ride to inspect the parcel under the seat.

You can keep each find, sell the object or bring it to a household. The letters, owners, hiding places, boat ride and social customs in these encounters are fictional. Each object has a museum reference under **Behind the object**.

## Playtesting

Choose **Playtest this location** from the pause menu or press **F8** while playing. The original life stays saved. The panel lets you change the time, step through a crowd, inspect nearby houses and compare views. Read [PLAYTEST.md](PLAYTEST.md) for quick links, repeatable scenes and test commands.

## Deployment

Use Node.js 24 and run `npm ci`, `npm test` and `npm run build` from the repository root. Run `npm run preview` to play the production build locally. The hosted game is a static site in `dist/`. It needs no server functions, API keys or external asset host.

The connected Vercel project builds from `main`. [vercel.json](vercel.json) runs the unit tests before building. Only the files with content hashes under `assets/` use an immutable cache. The previous Damascus-only version is preserved at [pre-v2](https://github.com/benjaminbreen/PlagueSimulator/tree/pre-v2). The two versions use separate save formats.

## Development

The project uses JavaScript modules, Three.js, cannon-es and Vite. The asset prompts are in [ART.md](ART.md). The WebP files and font licenses are in [public/art](public/art). A procedural rig animates each figure. The engine combines meshes, instanced buildings, painted surfaces, procedural materials, a distant skyline and reflections of the Venetian waterfront. Web Audio plays an original score for each city. Use the speaker button to listen.

| Command | Result |
| --- | --- |
| `npm ci` | Install dependencies from the lockfile |
| `npm run dev` | Start the development server |
| `npm run playtest` | Start Vite and open the souk test |
| `npm run bench` | Sample the two cities across three seeds |
| `npm test` | Check the model, jobs, requests, replay, walking, crowds and floor plans |
| `npm run check:editions` | Check all four styles at seven screen sizes, both cities, saved clues and the object collection |
| `npm run check:hosted` | Test the production build, both cities, saved rooms and population view in Chromium |
| `npm run check:quarter` | Visit hidden courts and roof gardens in both cities, return letters and ride the Venetian boat both ways |
| `npm run check:traversal` | Climb and descend, jump into water, check losses, swim ashore and dry off in both cities |
| `npm run check:arcade` | Run and jump, clear a field fence, call a cat and measure market frame rate in both cities |
| `npm run check:navigation` | Walk both markets, orbit a doorway and inspect interior walls in Chromium |
| `npm run check:playtest` | Build and run the browser test for both cities |
| `npm run check:interiors` | Check all interior types, object handling and persistent inventory in Chromium |
| `npm run check:night` | Check both cities after dark, the cameras, sound and the offline save |
| `npm run check:art` | Render both scores and capture ten views |
| `npm run build` | Build a hosted version in dist |
| `npm run portable` | Rebuild the self-contained HTML file |
| `npm run smoke` | Exercise the portable file in Playwright Chromium |

The smoke test uses the browser installed by `npx playwright install chromium`. After rebuilding the portable file, run `node tests/visual.js` for desktop and phone screenshots. Run `node tests/replay.js` to check the named household, seventh night and replay. Screenshots go in test-results.
