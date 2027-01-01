# Build, bind and check a groom

## Working scene

With Blender 4.3.2, from this directory use an empty output path and factory startup.

```sh
blender -b --factory-startup --python-exit-code 1 -P blender_groom.py -- /tmp/follicles.blend
```

Open the **Continuity patches** scene, frame all objects and scrub 1 → 13 → 25 → 13. These floating test patches isolate the skin under the groom. The fixture has no face or rig dependency. Use the Outliner to reveal **Static scalp card study** and hide the scalp guides for strip inspection. The script creates a separate scene and saves the entire scratch file. Run it only on a fresh factory file.

The headless check reads the evaluated Blender dependency graph. It compares root positions against independent triangular interpolation of the moving mesh, then compares guide lengths against rest. It repeats frame 13 and seeks backward. Thresholds of 0.01 mm root error and 0.01% length change apply to this rigid-strand fixture. They are numerical checks for the attachment implementation. Calibrate a physical simulation separately.

| Synthetic region | Roots | Largest miss with guides frozen at rest (mm) |
|---|---:|---:|
| Crown and side cap | 512 | <0.001 (stationary control) |
| Brows | 128 | 8.30 |
| Upper lashes | 128 | 11.04 |
| Moustache | 128 | 11.06 |
| Beard | 128 | 18.28 |

Across all 1,024 attached roots and eight evaluations, worst miss was below 0.000020 mm and maximum length error was below 0.00018%. This measures numerical agreement on synthetic patches. Actor-specific contact, eye clearance, tip collision and export performance remain separate checks.

## Attach once in rest space

1. Request an approved, triangulated duplicate with stable topology, outward normals and a dedicated non-overlapping follicle UV map. Retain the original mesh ID, winding, scale, modifiers and triangle order. Work in metres. Separate left and right patches including eyelids. Avoid mirrored UV overlap. Keep a guard band away from patch boundaries and UV cuts.
2. Paint a comb vector at each vertex and a nonnegative per-triangle density. Zero out wet lip, nostril, mucosa, eyelid interior and cap exclusions. Use the proper lid margin and allow under-hat roots only where intended. A constant world vector can be parallel to a surface normal. Fix the field where its projection vanishes.
3. Sample by triangle area times density once. Save the seed, triangle IDs, barycentric weights, paths, radii and mesh version. Sampling again on every frame causes popping. The reference uses an orthonormal frame from a material edge and the face normal. Transport offsets in that frame so attachment follows the skin without scaling the guides. Reject degenerate faces and reordered topology. A fold, inverted triangle or major shear requires explicit mesh review.
4. In Blender use native Hair Curves with `surface`, `surface_uv_map`, a curve-domain FLOAT2 `surface_uv_coordinate`, and a point-domain tapered radius. Enable the surface rest position attribute before deformation. Evaluate **Deform Curves on Surface** before adding secondary motion. The [Blender implementation](https://github.com/blender/blender/blob/v4.3.2/source/blender/nodes/geometry/nodes/node_geo_deform_curves_on_surface.cc) uses the UV correspondence, rest position and surface frames. The reference Python transport and Blender use different frame constructions. Check positions and lengths independently.
5. Test the exported curves against the posed mesh in a common coordinate system. `Binding.inspect` reports the largest absolute root miss, worst root index, tangential slide, outward lift, inward sink and length error. Hold topology and guide order fixed. A correct root can still have a bad tip. Sweep signed distances to eye, tooth, lip, ear, neck and garment surfaces separately. Interpolate between extremes.

```python
from groom import PRESETS, grow

binding = grow(rest_xyz, triangles, flow_xyz, 240, PRESETS["moustache"], 91, density)
guides = binding.pose(smiling_xyz, triangles)
report = binding.inspect(smiling_xyz, triangles, exported_guides_xyz)
```

## Style and contact passes

| Region | Construction | Stress pose |
|---|---|---|
| Scalp | Lay out the part, whorl and directional families. Vary lift, taper, density and clump size at the fringe. Preserve open wedges at the temples. Add sparse flyaways only after the silhouette reads. | Compare Sippy's short perimeter, Roma's separate locks, Aline's braid, Chef Leo's hat seam and Visitor 03's bun in rear, profile and elevated views. |
| Brows | Keep the inner fan short and more vertical. Angle the body outward. Thin the arch toward the temple. | Alternate brow raise and squint. Confirm the outer tail follows skin. |
| Lashes | Place rows on the dry outer lid margin. Fan away from the cornea. Keep upper and lower guides separate. | Full closure, wink, up gaze and smile. Inspect the globe and opposite lid from below. |
| Moustache | Split the philtrum. Follow the upper lip independently on each side. Keep the mouth opening clear. | Unilateral smile, rounded vowel and wide jaw. Check Chef Leo under the nose with hands clear. |
| Beard | Use local cheek, chin and jaw weights. Shorten near the mouth. Allow chin clumps to swing with pinned roots. | Jaw opening combined with head tilt and collar approach. Inspect under the jaw. |

The lab presets demonstrate seeded variation. They are guide starters, with no authored clump map or collision solver. Do not apply one cap or growth density across the cast. For a realistic comb field, mark guide families on a few primary curves first and interpolate directions only inside the same family.

## Card pass

Choose representative guide clumps for distance views. Offset paired rails along a transported width axis. `ribbon` uses arc-length V, tapered width and minimum rotation between samples. It rejects a parallel initial width and reversals. Preserve the centre at the root, blend nearby card normals toward the scalp near the base and keep split UVs where required. Check both roots of the first edge against the skin on curved areas. Pin separate corners if needed. Bake deformed rails per pose or skin their roots to the same material coordinates. The provided strips are static scalp construction examples only.

Build a padded atlas with alpha, root-to-tip coordinate and variation. Inspect mipmaps, anisotropic highlights, backfaces, cutout edges, alpha overdraw and transitions at the intended viewport size. Stagger the ends, break evenly spaced rows and check the crown in silhouette. Preserve character-specific parting and density across LODs. [Epic's card and mesh reference](https://dev.epicgames.com/documentation/en-us/unreal-engine/setting-up-cards-and-meshes-for-grooms-in-unreal-engine) describes texture layouts and representation tradeoffs. Benchmark on target hardware before setting a budget.

## Live Hero locks

With the local docs server and Chromium from the [capture setup](README.md#benchmark-the-gallery), run the following commands. Omit CHROME for Playwright-managed Chromium.

```sh
export CHROME=/usr/bin/chromium
python lock_study.py http://127.0.0.1:8767 /tmp/hero-locks
python benchmark.py http://127.0.0.1:8767 /tmp/hero-roll --sequence --actor roma-001 --detail-tick 522
python benchmark.py http://127.0.0.1:8767 /tmp/hero-roll --sequence --actor sippy-000 --detail-tick 519
python review.py /tmp/hero-roll
```

The lock study evaluates each skinned lock vertex in the live head frame at 60 Hz. It compares positions in millimetres at the current head scale. Track the first skeleton joint in every lock. Count vertices with all their weight on that joint separately. For other vertices measure distance from the initial sample and steps between successive samples. The largest displacement can come from the free end. It does not represent root drift. Check the published geometry for intersections independently.

The default Sequence covers ticks 0 through 810 inclusive. Each run pauses with a zero delta and compares reset-and-forward replay at four times. Use `--ticks 8100` to stress ten cycles. Fail for more than 0.001 mm movement of a pinned joint or fully pinned vertex, or more than 0.001 mm replay or pause error. A missing fully pinned subset produces no such vertex measurement. Run the existing production explorer hair check separately for static fibres.

| One cycle | Moving mesh vertices | Fully pinned | Normal motion peak | Reduced motion peak |
|---|---:|---:|---:|---:|
| Sippy | 855 | 0 | 17.06 mm at 8.650 s | <0.001 mm |
| Roma | 3,064 | 108 | 136.73 mm at 8.700 s | 34.85 mm at 11.383 s |

Roma's left wave 11 lifts away from the shoulders in the roll. The rear view exposes the nape above the backpack. The scarf still hides the underside. Sippy's forelock crest moves much less and the rear hairline stays visible. In both five-view captures the largest head rotation relative to the chest occurs at 8.750 s. The extra detail frame targets the hair maximum instead. The sequence option enables normal motion. The default Emote study uses the reduced preference for both Heroes. Residual displacement in reduced mode deserves separate contact review, since collision response can still affect the groom.

In the ten-cycle stress run, all four actor and preference combinations passed over 8,101 ticks each. Replay error was zero at the four probes. Root joint, fully pinned and pause drift were below 0.000001 mm. The largest per-tick motion was 31.46 mm on Roma with secondary motion enabled. Review fast tips at playback speed before changing damping.
