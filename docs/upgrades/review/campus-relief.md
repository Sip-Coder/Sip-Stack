# The face through a change of expression

[Review index](../REVIEW.md) · [Checks and controls](../README.md)

Hold the key light steady and choose **Face**. Watch the highlights beside the nose and under the eyes as the jaw drops and the cheeks lift. On the previous upgrade parts of the skin kept the shading of the neutral expression. There was also a visible triangular point at the tip of the nose on some profiles.

The new shape supports the outer nostril and the bridge. A shallow fold marks where the wing meets the cheek. The upper cheek rounds toward the eye socket and the projecting chin eases into the lower lip. Warmth over the cheekbone, a softer ridge above the nostril and the narrower highlight on the lower lip react to the light. The small folds deepen with expression.

## Timed views

The observations come from turns at 0, 1.32, 2.43 and 4.19 seconds with a controlled camera and light. The close-ups include a low angle under the chin. Use a side angle if the hands or the crate block the face.

| Appearance | What to look for |
| --- | --- |
| [Bruno](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-90) | The cap shades the bridge. Follow the cheek into the wing of the nose at 2.43 seconds. The raised forearm crosses the low camera view at 4.19 seconds. |
| [Mara](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-42) | The side of the nose now curves into the cheek in three-quarter view. The far eyelid foreshortens substantially on the turn. |
| [Luca](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-85) | At 1.32 seconds, compare the chin profile below the beard. The moustache and the upper lip stay together as the mouth opens at 2.43 seconds. The beard still has a strong, stylized outline. |
| [Pia](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-6) and [Mira](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-31) | Compare two skin tones. The bridge catches a warm highlight from one side. The nose folds sit under the tip. The eye and mouth outlines are still visibly drawn. |
| [Chef Leo](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-0) | At 4.19 seconds a narrow line of teeth shows below the raised moustache. In profile the cheek is softer beneath the lower lid. |
| [Dante](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-36) | At 2.43 seconds the eyelids meet. During the same turn the cheek, jaw and upper beard edge stay aligned. |
| [Hugo](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-15) and [Arlo](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-43) | Look under each goatee at 1.32 and 4.19 seconds. The hair folds back under the chin. The two faces have very different cheek widths. |

## Measurements

The [surface test](../../../tools/check-upgrade-campus-relief.py) compares the normal used for lighting with the direction perpendicular to the two local tangents on the actual posed skin. The test samples 608 vertices per frame. A ten-appearance comparison found differences up to 8.97° before correction. Recomputing the directions before the torso leaned still left 1.38° of error. Computing them on the final pose reduced the largest difference to under 0.001° across 210 appearances and 1,260 samples, including a seek back to the start.

The test measures agreement between lighting and the underlying surface. It does not assess whether a face is anatomically convincing. The inner rim, expression lines and pore response are shader details. These characters still use simplified skin, a shared facial grid and authored expressions. The temple hair and sculpted chin tufts remain visible at high magnification.
