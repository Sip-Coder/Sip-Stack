# The hand behind a wave

[Watch Mira and Chef Leo](media/campus-fingers.mp4) · [Uni contact sheet](media/hands-uni.webp) · [Sip Academy contact sheet](media/hands-academy.webp) · [Review index](../REVIEW.md)

Mira used to have a hard line across the back of her hand. You could follow it past the four finger roots to a second seam around the thumb. On Leo, the thumb looked like a separate tube from the side.

Both now have a continuous surface from wrist to fingertips. The knuckles follow an arc. The little finger folds further than the index, and the thumb swings away from the palm and bends at the tip. The nails turn with the pads. The skin has creases at the joints, a pair of folds on the palm and faint ridges towards the knuckles. These details fade with distance.

## How to compare

The six-second clip isolates the hand and forearm. Both columns show the same moment at normal speed with a camera that follows the wrist. The left column is the [previous Upgrade](https://github.com/Sip-Coder/Sip-Stack/commit/2afd687b5492ee53318d47bb8a95ff3bf81dc045). The right column is the revision. The studio itself compares the revision with People.

| Character | What to watch |
| --- | --- |
| [Mira](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-31) | From 0 to 3 s, look between the index finger and thumb as her right palm opens, then at the little finger as she lowers her hand. |
| [Chef Leo](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-0) | From 0.5 to 3.5 s, watch the palm roll over the watch on his left wrist. His right hand keeps the spoon. |
| [Theo](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-32) | Around 1.8 s, the left thumb opens as he indicates the route. The little finger remains slightly bent. |
| [Rosa](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-4) | Watch the right hand in profile as the elbow settles beside the satchel. The other hand still follows the field guide. |
| [Léonie](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-98) | Compare the open invitation with the opposite hand following the register. |

Each sheet shows all 60 revised hands in one edition. The number identifies the role within that campus. Read each group of three images from left to right at 0, 1.82 and 4.1 seconds. The camera moves from the back to an oblique view and then to the side. These isolated views show the silhouette and skin. Use the studio to inspect surrounding props and sleeves.

## Checks and limits

The [finger check](../../../tools/check-upgrade-campus-fingers.py) follows 120 hands on 82 appearances. Each uses 1,260 triangles in the original draw range. The only open boundary is at the wrist. At 2,200 sampled hand poses, no triangles crossed or turned inside out. The largest change in measured segment length was 0.52 mm or less. Replaying an earlier time gave the same vertex positions. On the active hands of Leo, Mira, Theo and Léonie, every fingertip moved at least 10 mm relative to the wrist.

The two campuses still share a hand shape scaled to the actor. The creases and nails use shading, and the fingertip profiles are visibly faceted at high zoom. The wrist overlaps the forearm under a shared lighting transition. These checks sample discrete poses. They do not measure skin compression or rule out collisions between frames. Seated support, tool grips and page contact use separate solvers.
