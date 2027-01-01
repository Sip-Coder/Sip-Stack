# Cheek movement during speech

[Review index](../REVIEW.md) · [Five-second comparison](media/cheek-response.mp4) · [Checks](../README.md#checks)

Open [Chef Leo](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-0) or [Jo](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-13), choose **Upgrade**, then **Face**. Watch the area beside Leo’s moustache when his jaw opens. On Jo, follow the cheek from the corner of her mouth towards the lower rim of her glasses as she begins her reply.

![Chef Leo from the front and Jo at an angle. The previous Upgrade is on the left and the revision is on the right.](media/cheek-response.webp)

Both columns show the same performance and light. The left column shows [the previous Upgrade](https://github.com/Sip-Coder/Sip-Stack/commit/f7cd78a924d9d95f38c82a98947b09265b552358). In the live studio the left pane still shows People.

## What changed

Two adjustments added volume to the same spot beside the mouth. During speech, the upper cheek lifted and the jaw dropped while the lower cheek stayed pushed forward. The revised fit keeps each character’s own jaw width. Opening the mouth draws the lower cheek down and in. A smile lifts it towards the cheekbone. The same motion carries freckles and facial hair.

The skin texture now wraps around the head from the start of the animation. This reduces the streaks that appeared on the far cheek when the first pose faced a conversation partner.

## How to check the movement

The [cheek test](../../../tools/check-upgrade-campus-cheeks.py) follows three vertices on each side of the mouth in the unposed head frame. Turning the head cannot add to the measured movement. It checks 210 appearances across Uni and Sip Academy, including 12.5 seconds at 24 frames per second for Leo and Jo in both editions. It also checks that seeking backwards reproduces the same positions.

Depth is the average distance forward of the source cheek over the sequence. A negative value means the surface sits slightly behind the source. Lift is the vertical range on the less mobile side.

| Sip Academy appearance | Depth before | Depth after | Lift before | Lift after |
| --- | ---: | ---: | ---: | ---: |
| Chef Leo | +2.19 mm | -0.13 mm | 0.26 mm | 1.43 mm |
| Jo | +2.16 mm | -0.02 mm | 0.39 mm | 1.52 mm |

These measurements describe the animated models. The film uses a head-relative camera to isolate the facial movement. It shows two excerpts at normal speed.
