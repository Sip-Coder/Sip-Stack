# Swatch studio and Upgrade II audit

The studio runs against the repository's bundled Three.js r170. Only swatches are shaded. No actor materials, production maps or shared geometry are changed. The separate audit loads actual Upgrade II models read-only.

## Run

From this directory generate the desired seed 6 tiers once using [the exporter](WORKFLOW.md). Example for a fresh desktop study, then serve from repository root on loopback.

```sh
python tiles.py all desktop
python -m http.server 8925 --bind 127.0.0.1 --directory ../..
```

Open [the local studio](http://127.0.0.1:8925/character-foundry/materials/gallery.html). Bind only to loopback and stop the server when finished. The page lets you choose a character study, tier, light and scalar versus tiled shading. A character filter lists relevant surfaces once each. Exact actor colors and geometry remain in the game. To run automated checks, use another terminal with Playwright and Chromium.

```sh
export CHROME=/usr/bin/chromium
python render.py http://127.0.0.1:8925 --tier desktop --mode pair --light grazing
python render.py http://127.0.0.1:8925 --actor "Winery tasting host" --mode pair
python inspect_uv.py http://127.0.0.1:8925/docs
```

Captured sheets go to new files in .lab/renders. The render test checks the roster, nonblank pixels, browser errors, correct color spaces and ORM reuse, mobile shader choice and visible pixel response for each pair. It does not judge aesthetic quality. The UV audit emits JSON to stdout. Its counts are mesh/material bindings including hidden and interior meshes, not draw calls or visible surface area.

## Interpreting the studio

Compare top (scalar) against bottom (mapped) under identical light and geometry. Both variants keep physical layers enabled at the same tier. Physical materials use filtered studio cards plus an adjustable key. Mobile uses Standard and a translucent glass approximation, with no transmission pass. Each card disposes its GPU maps before the next. The card image grid itself is for desktop review, not a mobile memory benchmark.

The swatch plane spans 106 × 68 mm before folding. The sphere uses a 38 mm radius with reference density at its equator. Sphere poles stretch and the closing meridian can expose a phase mismatch where circumference is not an integer repeat. Inspect seamlessness on a flat repeat instead. Linear height remains offline. Thin-surface transport, real garment thickness and anisotropic strand geometry are outside the preview.

## Model inspection

At a57172a, use Heroes for Sippy, Roma and Hummin, Uni for Chef Leo and Sip Equip at the winery for the tasting host. UV0 triangles with absolute double area ≤ 1e-12 count as collapsed. Partial means some triangles collapse. None had invalid coordinates or exclusively collapsed UV triangles.

| Character | Bindings | UV0 absent | Partial | No collapsed UV triangles | Standard or Physical | Existing color maps |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Sippy | 193 | 46 | 43 | 104 | 193 | 8 |
| Roma | 73 | 38 | 21 | 14 | 73 | 4 |
| Hummin | 155 | 2 | 63 | 90 | 155 | 28 |
| Chef Leo | 12 | 7 | 0 | 5 | 5 | 0 |
| Winery tasting host | 14 | 13 | 0 | 1 | 13 | 0 |

A nonzero UV area alone never clears an asset. Check overlap, scale, seams, draw ranges, intentional pole triangles, mirrored islands, animation and color ownership. Preserve vertex colors and existing maps. A material array can share geometry across slots. Isolate only the intended slot.

* Sippy's face sculpt lacks UV0. Establish a local face unwrap before considering pore maps. Preserve existing knit and embroidery.
* Roma's combined face and band need separation or masks. Use the headband direction for silk and keep satchel seams aligned.
* Hummin has many mapped surfaces. Keep the visor signal and existing graphics independent from enamel and brass. Check pin readability at grazing light.
* Chef Leo mixes Phong, Lambert, Basic and Standard. Calibrate converted highlights in isolation. His beech spoon remains wood with metal trim only.
* The winery host's only nondegenerate UV binding is tracking irises. Leave them alone. Separate the glass, brass and textiles before unwrapping. Verify the visitor sightline during the pour.

Production review still requires author approval, lighting and motion checks on the actual binding and target-device memory and frame measurements.

## CPU reference bake

Generate and validate the mobile seed 6 tiles first. Use a new background process. The script resets its own empty scene for each material and never saves a blend file.

```sh
blender -b -t 2 -noaudio --factory-startup --python-exit-code 1 --python bake.py -- skin leather cotton linen denim silk wool ceramic metal robot glass
```

Tested with Blender 4.3.2 Cycles CPU. The high mesh uses the 16-bit relief in meters and a one-sample wrap border. A flat UV0 receiver uses a 2 mm extrusion and 4 mm projection range. The single island fills the tile so no gutter is needed for this test. On a multi-island asset follow the padding rules in the README. Bake a positive-green tangent normal, check positive Z at every sample and compare to the independently generated normal map at the same texel centers. The 95th percentile directional error must stay under 3° and beat a flipped-green control.

The first wool bake with diagonal triangulation measured 3.41°. Splitting every relief quad around its mean center reduced directional bias. The final wool result was 1.77° versus 37.19° with reversed green. Denim measured 0.84° and linen 0.40°. All eleven passed. Glass has almost no relief, so use wool or denim to diagnose tangent handedness. This reference tests the uncompressed source, independently of the KTX2 fallback decisions.
