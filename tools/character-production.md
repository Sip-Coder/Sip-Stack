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
| Anatomy | 246 human wrist cases, synthetic cutoff crossings, Leo seam angles and 256 neck cases including controls |
| Motion | Visitor stride acceleration and changes in acceleration, hero replay and Sip Equip blink and breath continuity |
| Material | Ten fruit-grip renders with stable shading and changes contained to the hands |
| Contact | 94 campus hands, Village oar catch and release, Astra finger travel and stretch |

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
