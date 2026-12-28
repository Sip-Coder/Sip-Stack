# People

The gallery at `#people` loads inside the same scene frame as the tours. You can also serve `docs/` over HTTP and visit `/people/` directly. Drag to orbit, scroll or pinch to zoom, and use Pan or two fingers to move. Keyboard users can focus a model and use the arrows, Shift + arrows, +, − and Home. Each panel has its own camera. Opening and closing a model releases its rendering context.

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
- Heroes and the Village scenes use the original model builders in the browser. Other scenes use 532 individually requested Draco files. Each snapshot freezes a pose from the scene's character builder, with skinning and object transforms applied to vertex positions and normals. The files carry triangle indices, 16-bit quantized positions, normals and gamma 2.2 vertex colors. They omit the animation rig, backdrop, some detached props and shader effects such as fabric weave, glass and reflections.
- To refresh an exported character, capture its posed geometry in Y-up coordinates facing +Z and replace the matching mesh and portrait. For a portrait named `portraits/tours-sippy.webp`, the mesh is `models/sippy.drc`. Other exported names retain the portrait stem. Use the source scene for measurements. Each viewer fits the object to its own frame.
- Three.js r170 and addons are distributed under MIT, including the meshoptimizer decoder by Arseny Kapoulkine. The Draco decoder is distributed under Apache 2.0. See `vendor/` for licenses and the Heroes footer links for anatomy credits.

## Verification

From the repository root, serve with `python -m http.server 9000 --directory docs`. With Python Playwright installed, run `python tools/check-people-gallery.py http://localhost:9000 --all`. Set `CHROME` to use a system Chromium. Omitting `--all` skips loading every mesh.
