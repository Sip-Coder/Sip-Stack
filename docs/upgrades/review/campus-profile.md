# Eyes, ears and hair at portrait distance

[Review index](../REVIEW.md) · [Checks and controls](../README.md)

Choose **Upgrade** and **Face**, then pause and rotate a quarter turn. The earlier upgrade had a bright point painted at the same spot on both irises, a distinct band below each eyelid, and an angular strip around the ear. Those features stood out most when a character turned away from a light or closed their eyes.

The revised eyes have a textured iris with a darker outer rim, a warmer ring near the pupil and a narrow lower tear line. A curved corneal surface in the shader reflects the main light and a softer fill near the camera. The lids fade into the moving cheeks. The outer ear now has a rolled rim, a branching inner fold, a recessed bowl and a softer lobe. The hair tucks behind it at the temple.

## Six close views

The times are seconds from the start of each performance. I tracked the face for close crops at 0, 1.32, 2.43 and 4.19 s, substituting a closed blink for Fern’s last pose. The camera in the studio can show the same features from other angles.

| Appearance | What to inspect |
| --- | --- |
| [Fern with Jo](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-12) | At 0 s the white highlights sit high in her eyes. At 2.43 s the reflection is faint at the edge of the near iris. At 13.36 s both lids close without leaving two bright dots or hard lower edges. |
| [Pia inspecting an apple](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-6) | At 1.32 s follow the braid from below the hat to the ear. At 4.19 s the stud still meets the lobe and the old polygonal ring is gone. |
| [Chef Leo](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-0) | At 2.43 s look for the change in iris texture near the pupil and at the outer rim. At 4.19 s, the short grey locks clear the ear bowl. |
| [Mira greeting a visitor](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-31) | At 1.32 and 4.19 s check the near ear where the curls meet the brim. A curl that emerged through the ear in an earlier pass now wraps under the lobe. |
| [Luca with Pia](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-85) | At 2.43 s the warm and cool reflections separate in the near eye. At 4.19 s the inner ear has depth against the swept hair. |
| [Lina at the juice stall](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-92) | At 1.32 s the temple fringe curves around the ear. At 4.19 s follow the gold stud as the face moves. The short purple strands that crossed the middle of the ear now sit behind it. |

## Bounds of the check

The browser check loads all 210 Uni and Sip Academy human appearances. It tests attachment to both temples in seven poses per appearance, casting rays through the ear shell at the first pose. The extra geometry has one draw per guest and follows four skull vertices. It uses the existing rig’s head motion. The check also loads the six corresponding People models and verifies that they have no added ear surfaces.

Across 1,470 poses, relative motion between the ears and their temple anchors stayed below 0.001 mm. The smallest measured depth into the head was 5.52 mm. The outer surface at that point stayed at least 5.44 mm beyond the temple. The check also looks for hair vertices in the central 13 × 25 mm of each ear bowl at the start and verifies the disposal of all 238 meshes, including companions.

I held Mira’s first eye and the camera still and moved the light across it. The centre of the brightest reflected pixels moved by 3.97 mm in the rendered eye plane. The check measures how the highlight responds to lighting. It cannot establish whether she is looking at a particular person.

These are stylised faces. Pia’s front curl still has a sharp cut near the hat and Luca’s beard still reads as a sculpted mass. Freckles, hair edges and studs can look angular at very high zoom. There is no full optical simulation or general hair collision solver. The measurements cover sampled points and poses, so a pass does not rule out every local overlap.
