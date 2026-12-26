# Uni · Sip Academy

Open the [Uni tab](https://sip-coder.github.io/Sip-Stack/#uni) or the [full-screen campus](https://sip-coder.github.io/Sip-Stack/campus/). Choose **Start** to enter at Welcome Road. Once you have a saved walk, **Resume** returns you to your last position with your journal and academy progress. Saves stay in this browser. Starting over requires confirmation and keeps your graphics and motion settings.

Meet Mira at the university arch, follow the lanterns to Theo and climb the steps to Inés beside the globe. Six stair bridges meet on the compass inlay at the centre of the river. The journal and graduation cap give access to two different activities.

* **Academy walks** follow the people making a drink. Open the graduation cap, choose an academy and select **Follow the batch**. The guide runs to the next station and opens the lesson on arrival. Alternatively, choose **Open stations myself** and use **See how it works** when you reach a bench. Continue remembers your choice for each academy. The worker keeps moving while you read unless motion is reduced. Select a numbered 3D tool to see its moving parts. Use × to watch the worker again or move on from the last tool. Visit both orders at the distributor and answer the field check to finish.
* **The Cloudy Current** starts with the chef at the striped riverside stall. Choose **Chef’s mystery** with Mira or select the story from Academy walks. The chef’s order, sketches from the 15 campus exhibits and recipe are in the field journal.

For a first walk, choose **Try Juice** in Academy walks. Read the [first-visit playtest](../../campus-review/playtest.md) for phone screenshots and the differences between the standard and quiet layouts.

## Run locally

From the repository root or the extracted source package, run

```sh
python3 -m http.server 3230 --bind 127.0.0.1 --directory docs
```

Open [the campus](http://127.0.0.1:3230/campus/) on the same computer in a recent browser with WebGL and hardware acceleration. All runtime assets are local. The standalone review file `Uni-production.html` includes the same scripts, catalogue and styles. Some phone file viewers and managed browsers block local HTML or scripts. A phone cannot use another computer's loopback address.

## Controls

| Action | Desktop | Touch |
| --- | --- | --- |
| Walk | WASD, hold Shift to run | Drag the lower-left stick |
| Jump | Press Space, then press again in midair to double jump | Tap Jump, then tap it again in midair |
| Swim | WASD to steer, E for the next exit | Steer with the stick or tap **Swim to exit** |
| Look | Drag or arrow keys | Swipe right to look right or up to look up. The scenery moves opposite the swipe. |
| Sipopedia Encyclopedia | Look at the sun, then click it or focus it and press Enter | Look at the sun and tap it |
| Talk, inspect or use | Click the subject or press E for the nearby action | Tap the subject or the gold action button |
| Look around in Field Notes | Arrow keys or drag the scene. Home recentres the view. | Swipe the scene outside the note |
| Close Field Notes | Enter on **Back to walk**, or Escape | Tap **Back to walk** |
| Academy walks | G | Graduation cap |
| Next lesson step | Right Arrow or Enter | Tap the green button |
| Sip Equip atlas | I | Graduation cap, then Browse |
| Field journal | J | Book |
| Academy Map | V, drag to orbit and scroll to zoom | Mountains, then drag or use the stick |
| Watch campus film | F, Space to pause, arrow keys to change shots | Play, then use the playback bar |
| Settings | H | Sliders |

The **Mystery** tab in the Field journal follows the optional chef’s order. **Academies** separates completed walks from collected sketches and links back to your current itinerary. Enlarge the campus map and tap **Go to Compass Court** or the compass rose to travel there immediately. **Show directions** returns to your walk with a trail to the marked objective.

On mobile, tap the four corners in the top bar to hide the Sip-Stack menu. Tap again to bring it back. Your walk or film stays in place. When the browser blocks full screen, the Academy still fills the space below the browser controls.

Outdoors, aim at the sun until its label appears. Clicking the sun opens the [Sipopedia Encyclopedia](https://sipopedia.com/#app/sipopedia) in another tab. Dragging across it turns the camera. A roof or tower can block your view. At blue hour, look toward the sunset above the mountains.

You can steer while airborne. On touchscreens the Jump button turns mint while you have a second jump available. Landing restores both jumps. Reduced motion keeps the timing and halves the height.

Choose the compass beside your objective to reveal a trail of mint bubbles. Smaller bubbles rise at different speeds between the larger guides. **Follow path** and all academy routes run at twice walking speed. Drag or use the arrow keys to look left, right, up or down without interrupting the route. Release the keys to let the camera ease back toward the path. Manual movement or dragging the view returns control to you. A large bubble pops when you arrive. The speaker controls its sound.

### Swimming the campus river

Jump toward the water from a riverbank or footbridge. For a gentler entry, choose **Academy Map → Travel to… → River stairs** and walk down to the water. Let go to float. The current splits around Compass Court and meets again downstream. Swim with the stick or WASD to change course or go upstream.

Look for the numbered **EXIT** signs at Mill Reach, Orchard, Riverside Stall, Terrace and South Gate. Swim up the steps or use **Walk out** nearby. **Swim to exit** takes you to the next landing and up the stairs. Steering takes over. The last bend brings you to South Gate if you drift the whole way.

Tap the koi, Atlantic salmon, manta rays, harbor seals, geese, ducks and swans for field notes. The rays are fictional visitors from the ocean. The journal and map pause the current. A saved swim resumes on the water.

### Academy Map and trolley

Click or tap a guild pin to open its three academies, or use **Guilds** for any guild outside the current view. Choose an academy to arrive facing its exhibit or the guild button to reach its entrance. The four other pins take you straight to their landmarks. **Travel to…** lists the nine stops, the entrances to eight buildings, five river stairs and four field destinations. Travel clears the walking trail and keeps your journal and academy progress. **Return to walk** closes the map and keeps your trail.

Choose **Trolley** on the map to board at the closest landmark. You can also tap a green trolley sign in the street or the double doors in a cellar. These entrances transfer you to a first-person ride. The underground route uses a separate layout to give the ramps enough length. The train emerges into daylight on two dedicated bridges at Headwaters and Quayside. From either towpath you can watch the train climb a slope, cross the river and descend into the opposite bank. The tracks are for riding only. Pick a stop or **Ride the full loop**. The Campus Loop runs clockwise from Source through Compass Court, Library, Energy, Steep, Culture, Bridge, Stall and Cask, then returns to Source. **Arrive now** skips to the destination. **Back to map** or Escape cancels the trip and preserves your walk. Reduced motion takes you straight to the selected entrance.

### Bottle shop

Choose **Academy Map → Travel to… → Bottle shop**. Tap the doors on Merchant Row or use **Enter shop**. During an Academy walk, open **Shop order → Browse aisles** from the retail stop. Browsing is optional and keeps your place in the batch.

In **Store map**, the blue arrow marks your position and heading. Select an aisle number to see its four shelf sections and the cooler at the end. Facing the coolers, the departments run left to right from whiskey through spirits, liqueurs, wine, beer and cider, then mixers and more. This is one example of a US store layout. Local rules and shopping habits affect where retailers put categories.

Look at a rack and choose **Study shelf**, press **E** or tap the stock. Open **Compare the labels** for three examples in shelf order. Compare the main shelves with the front case displays and chilled selection. Try **Shelf hunt** on the map to find seven products by style. The browser remembers studied sections and your current clue. The stock uses generic category labels.

The back wall has 36 numbered doors. Walk to the end of aisle 2 and choose **Study door** at number 9. Compare the single IPAs there with the packs behind door 10. The store map lists the six doors at the end of each aisle. Studying any one of those doors checks off the section.

At checkout, face either cashier and choose **Talk to Mina** or **Talk to Ben**. Aim at the belt to study the scanner. Both cashiers can see the entrance from their stations.

To follow a delivery, walk down aisle 6 toward cooler door 36 and turn right through **Receiving**. Watch Eli bring a pallet off the truck. With reduced motion or when resuming inside the warehouse, the pallet is already parked. At the desk between Drew and Rosa, choose **Check delivery**. Compare the paperwork with the load and find bay B2. Go back through **Sales Floor** to ask Rafi about restocking aisle 4.

Red locks on the store map mark the Scotch and tequila cases at the middle crossing and the Fine Spirits counter beside the entrance. Choose **Study case** or **Study counter** to compare the labels behind glass with the main shelves. These extra displays leave the 30-section count and hunt progress unchanged.

[See the floor plan, screenshots and teaching references](../../campus-review/shop.md).

### Buildings and field study

Look for an enamel nameplate at the Brewhouse, Source Hall, Clocktower Hall, Watermill, Globe Archives, Garden Laboratory or Sunset Terrace. Click a door to enter, or walk up and use **E**. Each building loads a separate interior with a central hall, three exhibits per floor and two staircases. From the entrance, take the left staircase down to the cellar or the right staircase up to the gallery. Use the main door, **Exit** or Escape to return to the street. You can resume a saved walk on any floor.

Ground and gallery windows look out on the live campus from the position and orientation of each building. Walk past two panes to see a continuous view. Blue hour, passing people and moving vehicles follow the outdoor scene. The interior floor plan is scaled to the building footprint. The windows share one render target, with a smaller image and fewer updates on Light graphics. Cellars have solid walls.

The north stairs in the botanical garden lead to the **Upper Walk**. Follow the railing past the jasmine to the Garden Laboratory door. **Enter studio** brings you straight to the upstairs citrus collection. The **Upper Walk** door returns to the glasshouse. Take the lab stairs down to use its street door instead.

Choose **Academy Map → Travel to…** for the vineyard, hop yard, dairy pasture or botanical garden. Walk between the vines and hop trellises. Greet a Highland cow and her calf near the hay shelter, then compare their coats with the Holsteins. Sheep and goats share the pasture.

Look for the overlapping scales on the hop cones in the yard, at the kettle and in the Copper gallery. The gallery field notes include a close-up you can enlarge.

In the Brewhouse, compare three trays of malt, then take the cellar stairs to see how the same light passes through Riesling, Pinot rosé and Cabernet. Select the image in a note or production lesson for a larger view. [See the ingredient and tasting displays](../../campus-review/ingredients.md).

Tap a plant to study its identifying features. **Field journal → Herbarium** collects 22 species, including the grapes and hops. Tap an image to see it enlarged. The photorealistic plant illustrations are generated study aids. Different life stages of one species share a journal entry.

Students, animals, plants, equipment and landmarks have their own interactions. Tapping unmarked scenery leaves the view and the walk unchanged.

### Sound and motion

Choose **Quiet mode** before starting or in Settings to keep only Tools, sound, settings and the available full-screen switch in the top bar. Open **Tools** for walks, the journal, the film and the Academy Map. Quiet mode uses a steady guide trail, hides arrival effects, folds the equipment list and pauses automatic motion. Select **Play** to animate an inspection. Trolley stops take you directly to your destination. Walking and looking around still work.

Quiet mode keeps birds and leaves at 35% of your ambience setting. It pauses music and silences bells and event sounds. Switch it off to restore your saved settings. The selected song restarts at the beginning. Your browser’s reduced motion setting applies until you choose a motion level in Settings.

By default, music, birds and trolley bells start when you choose **Start** or **Resume** unless you previously muted them. The speaker and the sound switch in Settings both control the full mix. Settings lets you choose **Highland techno**, **Piano & strings** or **Ambience only** and adjust two levels independently. **Music volume** controls songs and piano. **Ambience** controls birds, occasional rustling leaves and bells. The river and waterfall are silent. Both levels persist across walks. Lessons soften music and ambience while you read. The arrival pop and quest cues follow the Ambience slider and the master speaker.

**Songs of the Valley** features nine original instrumental tracks. The album starts with *The Viaduct Reel* and plays through *Orchard Rain*, *Copper & Oak*, *Glasshouse Waltz*, *Spark at the Lab*, *Library at Blue Hour*, *Night Market Jig*, *Lanterns on the Bridge* and *Compass Rose* before repeating. The player loads the next song during the last 30 seconds and blends the two over eight seconds. Choose a tune or select **Next** in Settings for a shorter crossfade. The current song continues while the new one loads. Your browser remembers which song to play on your next visit. The single-file review build embeds all nine.

The film has 21 six-second shots. It keeps the current song, volume settings and mute state. During the film, use the sliders beside the speaker or press **H** to adjust the mix or change tracks. The picture holds while you listen. **Back to film** keeps the new mix and restores the previous playback state. **Back to walk** returns you to your previous position with the same sound settings. With reduced motion, ambient movement stops, the film opens paused, and equipment can be advanced by selecting an operation step.

Settings include blue hour, reduced motion and three graphics options. Adaptive changes resolution in response to sustained frame times. It keeps the current scale within the pixel budget as the browser controls move. Light keeps surface colours and nearby details while disabling dynamic shadows and limiting distant scenery. High uses a larger pixel budget. On touch devices the longest edge of each painted texture is capped at 1024 pixels, and High uses up to a 2048-pixel shadow map. On desktops without touch, reload after selecting High to regenerate the full 4096 × 2048 architectural texture sheet.

Progress saves under `sip-equip.uni.v1` in the browser. The same URL and browser resume an existing walk. **Back to the path** returns to the riverside stall with notes intact. A confirmed reset clears the journal, walks and inspections and returns to the gate. Private browsing or disabled storage can discard a session.

## Walks and equipment

| Guild | Academies | Example production walks |
| --- | --- | --- |
| Source | Water, Juice, Milk | Still spring water, orange juice, whole milk |
| Cask | Wine, Beer, Spirits | Barrel-aged red wine, golden ale, malt whisky |
| Steep | Coffee, Tea, Kombucha | Arabica coffee, black tea, kombucha |
| Energy | Health, Protein, Energy | Citrus and ginger blend, pea protein shake, guarana energy drink |
| Culture | Carbonated, Fermented, Regional | Lime soda, dry apple cider, agua de jamaica |

The 145 route steps use 72 physical stops. Dispatch, distribution, restaurant service and retail are shared locations. The lot name on each counter follows the selected walk. Wine also includes picking, sorting, destemming and crushing, punchdown, pressing, ageing, clarification and bottling.

A guided line shows the equipment used for that particular drink. On small screens, **Tools ↓** jumps to that list. With reduced motion, the lesson asks a question you can answer while the scene is still. In a station lesson, press **Right Arrow** or **Enter** to use the green next-step button. Previewing a later stop does not skip a prerequisite. **More about this station** opens background notes and a comparison of other methods. See [Production walks](PRODUCTION.md) for the examples, their sources and how to export the full sequence.

At the academy entrances, inspect a tabletop model to collect its sketch. See [outdoor display references](EQUIPMENT-SOURCES.md#outdoor-display-references) for the parts to look for across all five guilds.

The 3D atlas includes 554 equipment entries across 89 rooms plus 30 field visits. It uses the [Sipopedia Sip Equip integration](https://github.com/Sip-Coder/Sipopedia/tree/main/integrations/sip-equip), its exhibit corrections and the model factories from its imported Sip-Equip snapshot `63d0dc74691f431b6cba10b2af0da232e1757791`. The local snapshot is independent of the live site. The module build loads the catalogue on the first workshop visit or atlas search, then the interactive viewer on the first close-up. The standalone file embeds both. Soil displays use the built-in earth colours in place of optional remote photography.

Open **Reading list** for technical references. Selected exhibits in every academy also include **Compare the equipment** with a detail to look for and a linked source. Some hall exhibits have a source directly on their field notes. The models demonstrate equipment families and vary in detail. They are illustrative and have no certified dimensions. See the [equipment reference audit](EQUIPMENT-SOURCES.md) for coverage, corrections and limitations. The catalogue applies these editorial changes after loading the generated snapshot.

Search across all academies or select an academy and open an item. Rotate by dragging, zoom by pinching or scrolling, and select a numbered part or its name. Select a step to pause at that part of the demonstration. Some additional notes lack a source marker position. Those are presented in text. The atlas includes related processes and alternative products such as kefir and horchata. For an item used at multiple stops, choose a station before walking there. A comparison at the current bench returns directly to the lesson. Arrow keys change tools when the 3D canvas has no focus. If the model fails to load, the notes stay available and **Reload model** retries. The atlas records an inspection after the first successful draw.

The glasshouse and library interiors load on approach. Other areas include open workshops, teaching stations and exterior exhibits. The 70 people on campus have individually assigned facial profiles, hair and clothing on a local variant of the shared tour rig. See [the character study](CAST.md) for the comparisons, visual references and motion checks. Production actions are illustrative loops. Water reflections are approximate.

## Source and checks

The entry is `docs/campus/index.html`. It loads the existing `docs/isg/three.min.js` and the generated local module `docs/campus/people.js`. The source rig in `docs/tour-people.js` is used only by the generator. See `docs/isg/THREE-LICENSE.txt`. The main site mounts Uni in its own frame and releases the frame when you switch tabs. The other tours and the Sipopedia repository are independent.

Use Node 24 for the offline inventory checks. The browser checks require Python Playwright and Chromium. They serve the checkout locally and advance the walking code at fixed intervals. The bridge, sun and surface checks also exercise WebGL. The surface check samples daylight film frames and the walk at all three graphics settings, then simulates missing texture uploads.

```sh
node tools/build-people.mjs --check
node tools/check-campus-motion.mjs
node tools/check-equipment.mjs
node tools/check-atlas-models.mjs
CHROME=/usr/bin/chromium python3 tools/check-equipment-viewer.py
node tools/check-exhibits.mjs
node tools/check-equipment-sources.mjs
node tools/check-production.mjs --csv Uni-production-order.csv
CHROME=/usr/bin/chromium python3 tools/check-campus.py
CHROME=/usr/bin/chromium python3 tools/check-valley.py
CHROME=/usr/bin/chromium python3 tools/check-arrival.py
CHROME=/usr/bin/chromium python3 tools/check-campus-jump.py
CHROME=/usr/bin/chromium python3 tools/check-campus-encyclopedia.py
CHROME=/usr/bin/chromium python3 tools/check-campus-loop.py
CHROME=/usr/bin/chromium python3 tools/check-campus-bridges.py
CHROME=/usr/bin/chromium python3 tools/check-campus-surfaces.py
CHROME=/usr/bin/chromium python3 tools/check-campus-resize.py
CHROME=/usr/bin/chromium python3 tools/check-campus-fullscreen.py
CHROME=/usr/bin/chromium python3 tools/check-campus-explore.py
CHROME=/usr/bin/chromium python3 tools/check-bottle-shop.py
CHROME=/usr/bin/chromium python3 tools/check-campus-swim.py
CHROME=/usr/bin/chromium python3 tools/check-campus-wildlife.py
CHROME=/usr/bin/chromium python3 tools/check-campus-audio.py
CHROME=/usr/bin/chromium python3 tools/check-campus-quiet.py
CHROME=/usr/bin/chromium python3 tools/check-academies.py
CHROME=/usr/bin/chromium python3 tools/check-academies.py --guided
CHROME=/usr/bin/chromium python3 tools/check-academies.py --guided --phone
```

Both generated equipment files are included. To verify them against a separate, trusted Sipopedia checkout, use Node 24 with esbuild 0.25.12 and Three 0.170.0 available from the working directory. Use `ESBUILD` to set the binary path when needed. The campus uses its local Three build at runtime. The generated machinery bundle includes the licence for its additional geometry helpers.

```sh
node tools/build-equipment.mjs /path/to/Sipopedia/integrations/sip-equip --check
node tools/build-machines.mjs /path/to/Sipopedia/integrations/sip-equip --check
node tools/check-equipment.mjs /path/to/Sipopedia/integrations/sip-equip
python3 tools/bundle-campus.py Uni-production.html
```

Omit `--check` from a generator to regenerate its output from the specified source. Recheck the station mapping if the source changes.
