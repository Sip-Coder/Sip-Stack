# People

The gallery at `#people` loads inside the same scene frame as the tours. You can also serve `docs/` over HTTP and visit `/people/` directly. Drag to orbit, scroll or pinch to zoom, and use Pan or two fingers to move. Keyboard users can focus a model and use the arrows, Shift + arrows, +, − and Home. Press Space on the focused canvas or use Play and Pause. Camera controls work during playback and on a frozen frame. Each panel has its own camera and clock. Closing a model releases its rendering context.

## Playback

Open a portrait to load the full model. All 464 characters and animals have motion. The 112 sculptures can be inspected from any angle and stay still. Motion starts paused when the device requests reduced motion. Switching browser tabs suspends the clocks. Returning to the page resumes from the same pose.

- For a gait study, open a Heroes portrait and select Walk or Run. Sequence also includes a jump, roll, emote and idle. The test floor controller advances at 60 simulation steps per second.
- For hand contacts, compare the Village harvester, Astra press operator or Sip Equip tea host. Pause one character while the other keeps working.
- The camera follows movement in place. Each entry shows its role in isolation. Scenery, other actors and some freestanding tools are excluded. The viewer fits each figure individually, so image heights cannot be used to measure stature.

## Coverage

The 576 cards are appearances and design variants. An outfit, a job, or a different scene can reuse the same underlying body. Swarms and identical background extras share one entry. World uses SVG and Outline uses diagrams. The gallery does not count itself.

| Source | Humans and robots | Wildlife | Sculpture |
| --- | ---: | ---: | ---: |
| Heroes | 3 | 0 | 0 |
| Village, Tidelight Coast and Sip Creek | 11 | 8 | 0 |
| Astra | 13 | 3 | 0 |
| ISG | 36 | 0 | 110 |
| Cathedral | 0 | 0 | 2 |
| Uni | 105 | 22 | 0 |
| Sipopedia · Sip Academy | 105 | 22 | 0 |
| Sipopedia · Sip Equip | 125 | 11 | 0 |

Sip-Stack snapshot `c7c56c5` and Sipopedia snapshot `cf73891`. The 110 ISG objects are optional studies grouped by exhibit, including reliefs and fragments. The two Cathedral figures are finishes of the same statue. The Academy and Uni wildlife use the same 22 models. The two campuses have 70 outdoor face profiles each, with 35 additional shop and terrace roles per campus. Sip Equip includes four seated visitors.

## Assets and fidelity

- `cast.js` holds the display labels, portrait names and editorial notes. A match is a zero-based index into the catalog. Update reciprocal matches if reordering. Scores are subjective and tucked into the study notes.
- Heroes and Village use the original builders, pose controllers and contact solvers. The Astra adapter loads the original builders in a temporary same-origin frame without starting the tour. ISG uses its visitor rig and wardrobe.
- Uni and Sip Academy share a campus pose solver. Academy uses exported bind meshes, pigments and joint weights in `campus-data/*.rig` and selected recorded gesture targets in `gestures.json`. The numbered files correspond to each Academy portrait ID. The 22 common animal designs use the campus wildlife builders.
- Sip Equip uses one looping action per entry. The files in `equip/` contain the skin, joint samples, material data and animated hand props. The reader interpolates between adjacent samples, including across the loop boundary. The two Sipopedia collections need no private code or network access to the original project.
- The Equip staff clips include a gallery pose correction. During sample inspection, the supporting elbow bends out and forward in the torso’s frame as the palm follows the cup. The gripping arm bends independently. The espresso barista has a shorter cross-body reach and a visible steam control, wand and tray. Walking, bowing and service poses allow room for the sleeves. These corrections are baked into the clips and shared by People and both sides of Upgrades. Re-export the matching portraits and Upgrades finish masks when changing the geometry.
- The two binary formats use gzip envelopes. See `campus-live.js` and `equip-live.js` for the field order. Update a model and its matching WebP when its design changes. The Draco files in `models/` are only for static art. Lighting, reflections, fabric detail and some facial movements may differ under the gallery renderer.
- `models.js` chooses a scene by tab. Each movable root supplies `userData.action` and `userData.animate(elapsedSeconds, deltaSeconds)`. The viewer applies the display scale after solving poses in the original coordinates. Where the source has selectable actions, provide `actions` and `selectAction` as well.
- Three.js r170 and addons are distributed under MIT, including the meshoptimizer decoder by Arseny Kapoulkine. The Draco decoder is distributed under Apache 2.0. See `vendor/` for licenses and the Heroes footer links for anatomy credits.

## Verification

From the repository root, serve with `python -m http.server 9000 --directory docs`. With Python Playwright installed, run `python tools/check-people-gallery.py http://localhost:9000 --all`. Set `CHROME` to use a system Chromium. The shorter run covers playback, keyboard controls, camera gestures, side-by-side independence, static art, reduced motion and responsive layout. The full run also loads every entry, advances each animation and checks for valid geometry bounds.

Run `node tools/check-equip-arms.mjs` with Node 22.15+ to check the 125 staff clips and their finish masks. It samples each stored pose and two points between poses, including the loop seam. It checks the skinned arm and hand vertices against the closed shirt surface with a 0.2 mm tolerance. The shoulder and armpit join is intentionally excluded. Review apron accessories, grip and silhouette visually from several angles. See [matched frames from the arm review](../../people-review/equip-arms.jpg).
