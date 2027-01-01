# Character release process

Keep Original immutable. For Upgrade II, use the winery tasting host as the
reference for weight and hand contact, Sippy and Roma for fabric construction,
and Hummin for articulated hardware. Preserve each character's proportions.
Use real hand references for wrist taper, thumb opposition and finger lengths.

## Tools

Use the project's [Three.js](https://threejs.org/docs/#api/en/core/BufferGeometry)
r170 geometry and materials directly. Inspect deformed positions separately
from normals. A normal changes lighting without closing a gap. Use
[Playwright Chromium](https://playwright.dev/python/docs/browsers) for repeatable
WebGL playback with the real assets, materials, camera and animation callbacks.
These are Sip-Stack tools. No Wix3 engine attribution has been verified.

### Implementation references

- [Three.js r170 material response](https://github.com/mrdoob/three.js/blob/r170/src/renderers/shaders/ShaderChunk/lights_physical_fragment.glsl.js)
  adds geometry roughness after normal mapping. Keep the variation in the
  skin film separate from that term. Campus uses Blinn-Phong and needs its
  own specular response. Check both in the browser.
- [PositionBasedDynamics distance projection](https://github.com/InteractiveComputerGraphics/PositionBasedDynamics/blob/f8bf0670f95d94cd3231fedc3777c193dc369e02/PositionBasedDynamics/XPBD.cpp)
  informs the fixed-length ribbon strips. The studio projects each segment
  from the pinned root every sample. This avoids state drift on a seek.
  This is a lightweight distance constraint, not a complete cloth solver.
- [three-vrm spring joints](https://github.com/pixiv/three-vrm/blob/d381848d37a6342b9e4b0c1dc94a91e0d0b95648/packages/three-vrm-springbone/src/VRMSpringBoneJoint.ts)
  integrate previous tail positions, lengths and collision volumes. A future
  bone-based accessory should reset or precompute those states for replay.
- [MediaPipe hand landmarks](https://github.com/google-ai-edge/mediapipe/blob/e06e573c6da2e06f446f6d05897c0666d6e4f907/mediapipe/tasks/web/vision/hand_landmarker/hand_landmarker.ts)
  can supply reference joint tracks from footage. Evaluate prop occlusion
  and handedness before using those tracks. Verify actual pad-to-object
  distances in the engine. No external models or tracking libraries ship.

## Run before merge

In an isolated Python 3.12 environment at the repository root run

    python -m pip install playwright==1.51.0
    python -m playwright install --with-deps chromium
    python tools/character-gate.py

Set CHROME to use an installed Chromium instead. The runner serves docs on
loopback. Missing scripts, uncaught errors, timeouts or failed assertions
produce a nonzero exit. Check the individual results in the job log. Fix
the failed case before merging. Rerun the entire gate after a fix.

| Release check | Evidence |
| --- | --- |
| Catalog and render | 576 pairs, independent originals, finite geometry, visible output, distinct upgrades |
| Anatomy | 256 face appearances, 246 human wrist cases, five hand layouts, Leo seam angles and 256 neck cases including controls |
| Motion | Planted shoe vertices, visitor stride acceleration and changes in acceleration, hero replay and Sip Equip blink and breath continuity |
| Material | Ribbon length, clasp separation, hair highlight stability and ten fruit-grip renders with stable shading and changes contained to the hands |
| Contact | 94 campus hands, fruit grading, Village oar catch and release, Astra finger travel and stretch |
| Inspection | Seven camera angles, wrist follow, frame step and four screen widths |

For each new action add a targeted test in tools/check-upgrade-NAME.py and
register NAME in CHECKS. Include a failing example. Check the approach, load,
release and loop boundary. Measure distance to the actual moving object,
foot drift during stance and frame-to-frame jumps at a fixed sample interval.
Exercise backward seeking. Keep separate tolerances for skin and rigid parts.
Update counts explicitly when adding a cast member.

## Visual sign-off

Compare the same time, lens and lighting before and after. Inspect the front,
side, back, underside and three-quarter views at normal speed and quarter
speed. For hands include relaxed, loaded and releasing poses. For faces
inspect blink, smile and speech under two lights. Check collar clearance,
cloth folds, grounded feet and whether props respond to contact. Attach
matched evidence to the PR or the review gallery. Hold the release for visible
seams, sliding, clipping, rigid expressions or unintended motion even if the
automated tests pass. Full-cast renders are smoke tests. The specialist
checks sample specific rigs and cannot certify realism.
