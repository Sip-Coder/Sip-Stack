# Village palms in Upgrade II

[Review index](../REVIEW.md) · [Checks](../README.md#checks)

![Cantina guests making the same gestures at three times. Left shows the old finger caps. Right shows the joined skin.](media/village-palms.webp)

In the [previous build](https://github.com/Sip-Coder/Sip-Stack/commit/b72992397fed7c57d02e6b6932c2950b98a037d4) on the left, a straight shelf ran across the palm behind the fingers. Each digit ended in a separate cap. In an open hand, the separate thumb pad showed through as a dark oval.

The upgrade now joins each finger to the palm with shared edges and a web between neighboring fingers. A curved band of skin follows the thumb as it moves across the palm. The hand uses the existing body material throughout. The knuckles taper toward the little finger, the creases fade near the edges, and each nail follows the changing width of its fingertip.

## Frames reviewed

I compared both sides of each hand in Chromium with the camera fixed to the wrist and the same material settings on both builds.

| Character | Seconds | Detail to watch |
| --- | --- | --- |
| [Cantina guest](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-cantina-guest) | 5.40, 8.67, 9.13 | The base of the thumb as the palm opens. |
| [Cantina neighbors](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-talk) | 0.31, 1.04, 1.45 | The skin between the straight index and curling middle finger. |
| [Harvester](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-harvester) | 0.33, 2.53, 5.41 | The crease behind the knuckles during the pinch and release. |
| [Cantina host](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-taster) | 1.17, 2.55, 3.77 | The thumb mound when the glass tips. |
| [Pier hand](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-pier-hand) | 0.61, 1.00, 1.35 | The back of the hand as the palm opens. |
| [Terrace taster](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-terrace-taster) | 6.14, 6.60, 6.98 | The finger webs as the two leading fingers extend. |

## Verification

- `tools/check-upgrade-village-palms.py` found detached fingers on the previous build. The revised 22 hands passed 2,240 sampled poses across all 11 workers at 8 Hz, including the return stairs. Every digit shares edges with its palm. The check found no open or reversed internal edges and no intersections between the new joins and nonadjacent skin triangles. The smallest sampled triangle in the tested bands measured 1.688 mm².
- Against `b729923`, all 1,452 wrist matrices and 21,780 local finger rotations matched exactly. Samples ran every 0.2 seconds from 0 through 12 seconds, plus every 0.1 seconds from 62 through 67.4 on the stairs.
- `tools/check-upgrade-village-stem.py` now includes the triangles spanning different fingers and the palm when testing against each glass. No glass crossings appeared in 65 samples per grip. The largest measured thumb and middle-finger gap bounds were 0.522 and 0.464 mm.

The hands still look stylized at high magnification, particularly at the nail corners and finger joints. The self-contact check excludes the nail plates and adjacent triangles. It samples poses and cannot rule out a brief intersection between samples.
