# Upgrades

Start at [Upgrades](https://sip-coder.github.io/Sip-Stack/#upgrades) or open `upgrades/` on a local server rooted at `docs/`. The library covers all 576 appearances in [People](../people/README.md). The original portraits identify the entries. Opening an entry creates its working version on demand.

## Comparing a pose

1. Open the espresso barista. In Split view, the left side uses People materials and lighting. The right side shows your experiment. Pick **People** under Lighting to isolate surface differences.
2. Pause the pour. Try **Face** and **Hands** or position the camera manually. Click the step button to advance by 1/60 second. Focus the canvas for Space, period, arrow keys, Shift + arrows, +, − and Home. Frame shortcuts are fixed views. A moving hand can leave the close-up.
3. Try Studio, Daylight or Dusk. Adjust texture detail, sheen and color. Compare the cantina crew’s clothing, a visitor’s book grip and the tea host’s cuffs. Heroes offer separate actions for testing gait and gestures. The 112 sculptures remain static.
4. Use **Notes** to record a finding or mark a study Keep or Revisit. **Reset** returns the appearance to the studio defaults and leaves notes intact. The camera has a separate reset control.

Appearance, review marks, notes and the last selection are stored locally under `sip.upgrades.v1.`. A study key includes the source tab and portrait ID so shared designs can have distinct reviews. If storage is blocked, changes last for the session. **Export studies** downloads all records with edits or notes as JSON, including those hidden by filters. Nothing is sent to a server.

## How it works

- `stage.js` advances the source motion once per frame, then draws the requested views into one WebGL canvas. Each pass uses the same camera and pose. The original materials are restored after the experiment. Closing the tab or selecting another entry disposes of the previous render resources.
- `surface.js` applies different light and texture treatments to materials such as fabric, leather, skin, metal, fur and stone. The Village pass refines garment edges and stitching. Cantina neighbors uses the detailed worker instead of the crowd model in the upgraded pass. Both versions use the same motion timing. Combined meshes without garment labels, notably Astra and ISG visitors, rely on approximate color classification.
- `equip-finish.js` uses the original Equip surface masks and separate garment weights. `finish-data/equip.bin` contains 126 little-endian byte offsets followed by six bytes per vertex in People export order, gzip compressed. The six channels describe skin, hair, gloss, strand or binding position, fabric and tint weight. Regenerate matching masks if a mesh changes. This studio shader independently interprets that data. Its lighting and reflections can differ from the Sipopedia scenes.
- The library reuses the source rigs, actions, clips and camera-independent assets. Environment and multi-actor interactions remain isolated. For future paired studies, check turn-taking in the coffee reading room and the shared conversation timing of Academy café guests Fern and Jo.

## Checks

Serve the site with `python -m http.server 9000 --directory docs`. With Python Playwright installed, run `python tools/check-upgrades.py http://localhost:9000`. Set `CHROME` to use an installed Chromium. The checks cover layout, reduced motion, playback, material isolation, persistence, export, shared portraits and returning to People.
