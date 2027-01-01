# Upgrade II field review

The library contains 576 appearances, including 396 humans, two robots, 66 wildlife entries and 112 sculptures. These nine visual samples target movement and contact risks. A passing geometry check alone cannot establish believable acting.

## Priorities for the next art pass

1. **Astra grape picker** — Follow the same bunch through release, deposit and reset. The basket clears the hand now, but the fruit replacement still calls attention to the loop. Check the deposit from above and in profile. Require continuous support or a visible fall until the bunch comes to rest.
2. **Village cellar worker** — The vat hides the hips and legs in front view. In profile the worker crowds the edge of the frame. Recenter the working space and check the rake against the rim throughout the stroke. Preserve the vat depth.
3. **Pia** — The [earlier framing](earlier-pia.jpg) risked losing the fruit. Following the apple reduced its maximum normalized screen extent from 1.055 to 0.783 across the framing test, where 1 is the edge. Inspect pinky contact and the thumb web from underneath before approving the grip.
4. **Chef Leo** — Check wrist shading during spoon rotation under grazing light. The profile shows the grip, but the front angle can conceal a seam. Keep intentional watch and cuff edges distinct from skin.
5. **ISG Visitor 03** — Check the space between each sleeve and the waist at both stride reversals. Avoid pushing the elbows out just to pass clearance tests. Compare arm swing with Original at the same foot plant.

The tasting host is the reference for purposeful work, Roma for fabric and Hummin for mechanical articulation. Check the Porter for weight transfer under load. The priorities above are visual judgments within this sample.

## Matched views

Original is on the left. Upgrade II is on the right. Each row uses the same paused animation time across three views. Camera and lighting change together, so these pictures cannot isolate the effect of a lighting change. Captured on a combined test build including pending changes through PR 314. The draft pour study and pending neck changes were excluded.

| Character | Frame at 60 Hz | Front · Studio | Quarter · Daylight | Side · Dusk |
|---|---:|---|---|---|
| Grape picker | 155 | ![Grape picker front](17-front.jpg) | ![Grape picker quarter](17-quarter.jpg) | ![Grape picker left](17-left.jpg) |
| Cellar worker | 90 | ![Cellar worker front](9-front.jpg) | ![Cellar worker quarter](9-quarter.jpg) | ![Cellar worker left](9-left.jpg) |
| Pia | 67 | ![Pia front](33-front.jpg) | ![Pia quarter](33-quarter.jpg) | ![Pia left](33-left.jpg) |
| Chef Leo | 30 | ![Chef Leo front](27-front.jpg) | ![Chef Leo quarter](27-quarter.jpg) | ![Chef Leo left](27-left.jpg) |
| Visitor 03 | 34 | ![Visitor 03 front](134-front.jpg) | ![Visitor 03 quarter](134-quarter.jpg) | ![Visitor 03 left](134-left.jpg) |
| Porter | 55 | ![Porter front](7-front.jpg) | ![Porter quarter](7-quarter.jpg) | ![Porter left](7-left.jpg) |
| Tasting host | 105 | ![Tasting host front](274-front.jpg) | ![Tasting host quarter](274-quarter.jpg) | ![Tasting host left](274-left.jpg) |
| Roma | 38 | ![Roma front](1-front.jpg) | ![Roma quarter](1-quarter.jpg) | ![Roma left](1-left.jpg) |
| Hummin | 72 | ![Hummin front](5-front.jpg) | ![Hummin quarter](5-quarter.jpg) | ![Hummin left](5-left.jpg) |

## Release checks

- Check active indices, vertex positions, normals and complete triangles for both editions. An invalid draw count surfaced in Sippy and Roma’s guide eyes. Recheck the active range as the lids move. Compare Original before and after each upgraded pose to catch shared geometry writes.
- **Rapier experiment.** Sampled the picker at 10 ms intervals using Rapier 0.19.3 cuboids. Intersections dropped from 81 of 531 samples before the basket changes to zero of 531 after PR 283. Direct axis-aligned box checks agreed on every pose. Keep those inexpensive checks. Test oriented colliders offline for rotating props where boxes overestimate contact. This experiment cannot establish skin contact or triangle clearance.
- **Physika.** No compatible GPU was available for a cloth bake. Start with a pinned apron panel offline, check thigh penetration and loop continuity, then compare baked morph size and decode time on a phone. Keep the current renderer until those measurements justify shipping a bake. See [tool research](../character-tools.md).
- **Mobile layout.** Chromium emulation with touch and reduced motion showed no horizontal page overflow at [320](phone-320.jpg), [390](phone-390.jpg) or [430](phone-430.jpg) CSS pixels.
- **Renderer stress test.** Three passes over twelve appearances at 390 × 844, DPR 1, in a separate render harness. Geometry, texture and program counts matched per actor between passes two and three. Sippy peaked at 178 geometries, 49 textures and 45 programs. No context loss. Counts do not measure retained bytes. Median frame intervals including synchronization under concurrent SwiftShader load were 344.3 ms for the cellar worker, 251.9 ms for Sippy and 85 ms for the host. Profile the first two on physical hardware before making a mobile frame-rate claim.
