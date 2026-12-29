# Upgrades

Start at [Upgrades](https://sip-coder.github.io/Sip-Stack/#upgrades) or open `upgrades/` on a local server rooted at `docs/`. The library covers all 576 appearances in [People](../people/README.md). The original portraits identify the entries. Opening an entry creates its working version on demand.

## Review links

- [Hummin](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-hummin) · Choose **Hands** and watch the fingers unfold into a wave. Pause and rotate to check the thumb hinge and palm pad in profile.
- [Grape picker](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-astra01) · Slow the action to ¼× and follow the fruit from the trellis to the crate. Compare the knees and elbows at the lowest reach.
- [Harvester](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-harvester) · Watch the return trip from the side. Check where the feet land as the worker backs up.
- [Cooper](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-6) · Step through the three strikes on the hoop driver. Watch the mallet head meet the tool.
- [Sofia](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-89) · Follow the garnish as the tweezers pick it up and release it on the plate.
- [Tasting host](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-1) · Check the glass stem during the pour, then zoom in on the embroidered apron and sleeve braid.
- [Cantina host](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-taster) · Compare the shoulders, neckline and wrist as the glass rises.

The link selects the actor only. Your lighting, colors and notes stay local.

## Comparing performances

1. Open the espresso barista. In Split view, the left side uses People materials and lighting. The right side shows your experiment. Pick **People** under Lighting to compare both performances under the same light.
2. Pause the pour. Try **Face** and **Hands** or position the camera manually. Click the step button to advance by 1/60 second. Focus the canvas for Space, period, arrow keys, Shift + arrows, +, − and Home. Frame shortcuts are fixed views. A moving hand can leave the close-up.
3. Try Studio, Daylight or Dusk. Adjust texture detail, sheen and color. Compare the cantina crew’s clothing, a visitor’s book grip and the tea host’s cuffs. Heroes offer separate actions for testing gait and gestures. The 112 sculptures remain static.
4. Use **Notes** to record a finding or mark a study Keep or Revisit. **Reset** returns the appearance to the studio defaults and leaves notes intact. The camera has a separate reset control.

Appearance, review marks, notes and the last selection are stored locally under `sip.upgrades.v1.`. A study key includes the source tab and portrait ID so shared designs can have distinct reviews. If storage is blocked, changes last for the session. **Export studies** downloads all records with edits or notes as JSON, including those hidden by filters. Nothing is sent to a server.

## How it works

- `stage.js` loads the reference and a second actor from `revision.js` only for the selected entry. Each has its own pose state, with one action clock and camera. Closing the studio or selecting another entry frees the pair. The People viewer keeps the default factories.
- Astra guides and crew use a separate estate builder. The picker bends the legs and follows through the shoulders. Hummin has a shorter two-part thumb in Astra and Heroes. Hero stride and gesture adjustments run before secondary movement.
- Uni and Sip Academy share arm and face controls, with job-specific hand targets and work surfaces. ISG visitors carry their guides as a unit with their hands. Village workers shift weight before solving foot and hand contacts. Equip staff solve the elbows around the grip points in the recorded motion.
- Wildlife use species-specific secondary movement. The studio swallow has articulated wings and a forked tail. The pond koi uses the river fish profile. The 112 sculptures stay still, with curvature-based shading and separate finishes for identified wood, ceramic and metal works. The 576 entries represent appearances, including recurring people and animals. The second versions build on the original assets procedurally. They do not simulate every possible collision.
- `surface.js` uses garment and material labels where available, including Astra and ISG. Bind coordinates keep embroidery and fabric patterns fixed to moving surfaces. Combined meshes without labels use approximate color classification.
- `equip-finish.js` uses the original Equip surface masks and separate garment weights. `finish-data/equip.bin` contains 126 little-endian byte offsets followed by six bytes per vertex in People export order, gzip compressed. The six channels describe skin, hair, gloss, strand or binding position, fabric and tint weight. Regenerate matching masks if a mesh changes. This studio shader independently interprets that data. Its lighting and reflections can differ from the Sipopedia scenes.
- The library reuses the source rigs, actions, clips and camera-independent assets. Environment and multi-actor interactions remain isolated. For future paired studies, check turn-taking in the coffee reading room and the shared conversation timing of Academy café guests Fern and Jo.

## Checks

Serve the site with `python -m http.server 9000 --directory docs`. With Python Playwright installed, run `python tools/check-upgrades.py http://localhost:9000`. Set `CHROME` to use an installed Chromium. The checks cover layout, reduced motion, playback, material isolation, persistence, export, shared portraits and returning to People.

Run `python tools/check-upgrade-actors.py http://localhost:9000` to load both versions of every entry. It samples transforms and vertices, renders both actors under matching lights, and checks that the baseline stays intact. Pass zero-based cast indices after the URL to narrow the run.

Run `python tools/check-upgrade-contacts.py http://localhost:9000` to measure hip height through route reversals, test coat clearance on the two counter hosts, and check the garnish, mallet and probe against their targets. These checks cover selected poses and actions. Use the review links above to inspect transitions and silhouettes from multiple angles.
