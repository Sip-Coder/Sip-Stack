# From the little finger to the wrist

[Open the study](https://sip-coder.github.io/Sip-Stack/upgrades/review/faces-and-hands.html#fruit) · [Full-size stills](media/fruit-grip.webp)

![Pia holding an apple and Sol an orange, seen from above, below, behind and at an angle](media/fruit-grip.webp)

Each pair shows the same Upgrade II action at 2.04 seconds under the same lights. In the third column, trace the little finger back to the wrist. In the second, check where the thumb crosses the peel. The hand used to narrow abruptly at the knuckle, and the thumb could pull back towards the watch as the grip opened.

The palm now continues through the webs into the fingers. The back of the hand flattens towards the nails, and the pads round towards the fruit. The thumb and fingers turn about their joints on release. The shader separates nail sheen, softer palm light and narrow knuckle folds. A separate correction moves one small-finger corner back by 1.5 mm on the cellar handle.

| Character | Sip Academy | Uni | Check |
| --- | --- | --- | --- |
| Pia | [Inspect](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-6) | [Inspect](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-6) | Apple against the base of the thumb |
| Sol | [Inspect](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-44) | [Inspect](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-44) | Orange rolling against the fingertips |
| Robin | [Inspect](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-56) | [Inspect](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-56) | Finger lengths on the second fruit |
| Lila | [Inspect](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-62) | [Inspect](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-62) | Thumb opening at the end of the inspection |
| Lina | [Inspect](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-92) | [Inspect](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-92) | Outside of the palm as the wrist turns |

## What the measurements cover

The silhouette test slices the little-finger edge every millimetre and measures the deepest inward cut against a 24 mm chord. It covers 16 hands at 16 points in the cycle, seen from the back and at ±15°. The largest cut dropped from 7.13 to 1.91 mm from behind and from 6.80 to 3.33 mm at an angle. The only open edge loop is the wrist.

The wider object test includes 94 campus grips. It checks the finger triangles and how close the pads come to the modeled object. At the closest sampled grasp, the largest pad gap was 0.63 mm. The material test toggles the hand treatment and checks the rest of ten matched frames for changes. All 293,328 pixels it classified outside the hands stayed the same.

A smooth outline cannot prove that skin compresses convincingly. At high zoom, the wrist transition and the nails still look sculpted. This particular hand shape fits round produce. The jar, cup and bottle have separate geometry.

Run from the project root with the URL of the served docs directory.

```sh
python tools/check-upgrade-grip-edge.py "$URL"
python tools/check-upgrade-campus-grip-material.py "$URL"
python tools/check-upgrade-campus-grasp.py "$URL"
python tools/check-upgrade-campus-grading.py "$URL"
python tools/check-upgrade-campus-resting.py "$URL"
python tools/check-upgrade-campus-market.py "$URL"
python tools/check-upgrade-serve-palms.py "$URL"
```
