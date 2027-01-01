# Character material foundry

Run commands from this directory. The catalog describes proposed **swatches** for five character studies. Nothing here patches a character, publishes files or replaces a production texture. The sample colors are editable sRGB references. Retain each character's authored complexion, outfit colors and markings in any integration.

```sh
python spec.py
python -m unittest
```

## Review targets

Use identical pose, exposure, camera and neutral environment for the baseline and candidate. Rotate a broad key, then a small grazing light. Check both close-up and thumbnail in motion. Reject highlights painted into base color, repeating dark spots, crawling threads, chalky silhouettes or lost facial readability.

| Study | Material decision | Acceptance cue |
| --- | --- | --- |
| Sippy | Burgundy cotton body, smoother pads, metal watch case under a separate crystal | Soft folds break up the body highlight while the case keeps a sharp reflection. Check the raised wrist. |
| Roma | Matte gold fabric, directional silk, grain on leather, conductive hoops | Satchel grain follows the cut. The strap stays distinct from the jacket through a wave. |
| Hummin | Dielectric enamel over metal, bare pins, woven scarf and denim | Keep visor emission independent. A moving highlight should separate shell, pins and cloth without losing the thumb socket. |
| Chef Leo | Off-white cotton coat, slub linen toque, silk neckerchief and brushed spoon fittings | Keep detail in white folds. Keep the beech spoon and compare its trim to a glazed plate swatch, a separate service study. |
| Winery tasting host | Cream linen, wine cotton, brass trim and glass | At pour angle keep eyes visible and separate glass rim, liquid and bottle. Test transmission against light and dark backgrounds. |

## Contract

* All tiles are square. A meter of UV coverage takes 1000 / tileMm repeats. Keep equal texel density on both axes. Feature size denotes the resolved repeat, not literal fiber diameter. Author relief as peak-to-peak millimeters. Values are art-direction starting points, not measurements of a particular fabric.
* Base color is sRGB, unlit, without AO or specular. Use linear light for shading and blending. Tangent normal is RGB +Y (OpenGL). Decode as 2 × RGB − 1. ORM packs linear occlusion R, perceptual roughness G and conductor mask B. Set scalar roughness and metalness to 1 when sampling it. Only exposed metal is conductive. A painted metal housing stays dielectric. Height is linear with midpoint 0.5, offline only. Avoid counting height and normal relief twice.
* Portrait 1024², desktop 512², mobile 256². Whole visible cast shares at most six unique sets per budget pool, respectively 96, 24 and 6 MiB for base, normal and ORM including mip chains. Share identical bindings, reduce tiers or use scalar presets for background actors. Separate environment, geometry, framebuffers, transmission and upload staging need their own headroom. Avoid concurrent full-tier replacements. File sizes do not measure residency.
* Use Standard on mobile. Drop clearcoat, sheen, anisotropy and transmission. Use tinted low-opacity glass with depth writes disabled and inspect sorting. Under pressure replace distant maps with solid color and mean roughness. On desktop reserve Physical for visible layering. Provide filtered environment lighting for metal and glass.
* For skin start with broad diffuse response and restrained pore normals. Keep oily highlights local to nose and forehead. For close shots a thickness-controlled warm backlight at thin ears can suggest transport. A higher tier can blur **diffuse only** across several radii with greater red spread, rejecting depth and normal discontinuities. Preserve sharp specular and eye boundaries. Neither Standard nor Physical supplies anatomical skin scattering by default. Do not use glass transmission on faces.

## UV and baking

At real mesh scale unwrap in rest pose. Follow warp along seams, align brushed grain with machining and avoid projection across eyelids, lips or articulated pins. Check a 10 mm grid at rest and full flex. Use box projection for rigid previews only. For reusable tiles wrap UV0. For unique dirt or baked AO use separate non-overlapping islands and a second UV channel. Split unique AO from tiled ORM if their coordinates differ.

Freeze triangulation and transforms. Bake high to low with matched tangent basis, isolated neighboring pieces and a cage just beyond detail. Check rays at fingers and cuffs. Bake color without lights, tangent normal, and occlusion separately. Dilate by 16 pixels at 1024, scale with resolution and inspect small mips. Test a mirrored seam in a moving key. Invert DirectX green once on import. Displace only sufficiently subdivided offline meshes by (height − 0.5) × reliefMm / 1000 meters. Bake down for runtime.

See [research and rights](SOURCES.md) before importing any asset.

See [reproducible generation](WORKFLOW.md) for the offline exporter and ComfyUI graph.

See [KTX2 selection study](COMPRESSION.md) for encoded sizes, quality limits and PNG fallbacks.

Use the [swatch studio and read-only UV audit](STUDIES.md) to evaluate character integration.
