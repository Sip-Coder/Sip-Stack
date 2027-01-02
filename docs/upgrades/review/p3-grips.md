# Human grip studies

## Hive round 4b

[Hero close-ups](p3-grips/round4b-heroes.jpg) · [Campus close-ups](p3-grips/round4b-campus.jpg)

Integrated #440 at `0be83dde5310d1295b108992f20c271a7f74ba2b`, including
#436 at `aa8a4001cae277cc31866f300d4fb8ef4e8980c7`. The previous wine
pose penetrated the recalibrated hand by 3.48 mm. All four hero fits
now use the updated sections. No sampled penetration remained.

Lengths start at the mean of the two adjacent webs, using the sole
adjacent web for the outer digits. Middle is 1. Targets are 0.88,
0.94 and 0.72 with a tolerance of 0.02 each. For heroes, run
`check-upgrade-hero-hands.py` for #436's welded skin sweep in the
open left and flexed right reference poses. The Idle columns measure
contact separately, since a hook shortens the wrist-axis projection.

| Idle hold | Index | Ring | Little | Arc | Largest required distal gap |
|---|---:|---:|---:|---:|---:|
| Sippy left pen | .8800 | .9443 | .7232 | 7.72% | 0.382 mm |
| Sippy right stem | .8800 | .9392 | .7176 | 7.76% | 0.357 mm |
| Roma left bottle | .8814 | .9413 | .7200 | 7.23% | 0.343 mm |
| Roma right mug | .8827 | .9424 | .7207 | 7.02% | 0.342 mm |

Gap bounds round up. The pen web was within 0.37 mm. Stem ring and
little MCP/PIP angles measured 60°/58° and 64°/55°. Bottle MCP measured
60.6–73.3° and PIP 72.8–84.6°, with all four middle phalanges within
0.44 mm. The mug index passed through the handle at 80.1° PIP with
the thumb on top.

`check-upgrade-grip-poses.py` follows the loaded Campus strips to their
pads at 25 forward and 25 reverse samples in each school. Each row
shows the sample with greatest absolute ratio error and a gap bound
across the run. Noor's two hands agree to four decimals.

| Loaded hold | Index | Ring | Little | Largest distal gap |
|---|---:|---:|---:|---:|
| Noor A and B, both schools | .8815 | .9391 | .7198 | 0.330 mm |
| Leo spoon, both schools | .8841 | .9396 | .7196 | 0.260 mm |
| Tess phone, Uni | .8722 | .9530 | .7364 | 0.338 mm |
| Tess phone, Sip Academy | .8722 | .9530 | .7362 | 0.338 mm |

## Hive round 3 archive

Select Idle on Sippy or Roma. Walk, Emote and Sequence release the props.
The wrist remains attached. These studies use the corrected hero proportions
from #436 through #440. Original is unchanged.

[Hero close-ups](p3-grips/round3-heroes.jpg) · [Campus close-ups](p3-grips/round3-campus.jpg)

| Hold | Measured contact |
|---|---|
| Sippy right, stem | Thumb, index and middle distal pads within 0.40 mm. Ring and little MCP flexion 60° and 64°. |
| Sippy left, pen | Middle pad 0.35 mm and thumb web 0.38 mm. |
| Roma left, bottle | All five pads within 0.35 mm. Four middle phalanges within 0.44 mm. MCP 60–75° and PIP 71–84°. |
| Roma right, mug | Index PIP 84°. The index passes through the opening and the thumb rests on top. All three pads within 0.37 mm. |
| Noor, both stems | Index and middle 0.33 mm. Thumb 0.19 mm. The lower fingers rest below the pinch. |
| Leo, spoon | Index extends along the shaft. Wrapped fingers within 0.26 mm and thumb 0.14 mm. |
| Tess, phone | Existing right-hand wrap in `campus-checkout.js` under `mobile()`, selected for role 73. All five pads within 0.34 mm. |

Run `python tools/check-upgrade-grip-poses.py http://127.0.0.1:8914` with
the docs directory served at that address. Hero distances use the two final
scan sections per digit, assigned before posing. Joint measurements estimate
planar rotation from the skin on each link. Campus distances use the last
five digit rings in prop space, sampled forward and backward in Uni and
Sip Academy. The phone probe selects Tess independently of the cashier.
Distances are point samples against the grip profiles. They cannot rule
out every triangle intersection.

## Earlier review archive

The links and clips below show the initial #444 submission before the
round 3 corrections. Its finger-band measurements included the knuckles
and cannot establish fingertip contact.

[Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-sippy) · [Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-roma) · [Chef Leo](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-0) · [Noor](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-40) · [Cupping](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-43) · [Tess](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-73) · [Stockroom](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-74) · [Émile](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-86)

Project-owned Upgrade meshes captured in Chromium. Each sheet pairs the main baseline above the revision from the same wrist camera. The columns turn from straight on through three-quarter and profile to the opposite face. These isolated views omit the surrounding set. The Original pane is unchanged.

[Review PDF](p3-grips.pdf)

Bottle · [Clip](p3-grips/Bottle.mp4) · [1440 × 900](p3-grips/Bottle-1440.jpg) · [768 × 1024](p3-grips/Bottle-768.jpg) · [390 × 844](p3-grips/Bottle-390.jpg)

Cupping · [Clip](p3-grips/Cupping.mp4) · [1440 × 900](p3-grips/Cupping-1440.jpg) · [768 × 1024](p3-grips/Cupping-768.jpg) · [390 × 844](p3-grips/Cupping-390.jpg)

Emile · [Clip](p3-grips/Emile.mp4) · [1440 × 900](p3-grips/Emile-1440.jpg) · [768 × 1024](p3-grips/Emile-768.jpg) · [390 × 844](p3-grips/Emile-390.jpg)

Mug · [Clip](p3-grips/Mug.mp4) · [1440 × 900](p3-grips/Mug-1440.jpg) · [768 × 1024](p3-grips/Mug-768.jpg) · [390 × 844](p3-grips/Mug-390.jpg)

Noor · [Clip](p3-grips/Noor.mp4) · [1440 × 900](p3-grips/Noor-1440.jpg) · [768 × 1024](p3-grips/Noor-768.jpg) · [390 × 844](p3-grips/Noor-390.jpg)

Pen · [Clip](p3-grips/Pen.mp4) · [1440 × 900](p3-grips/Pen-1440.jpg) · [768 × 1024](p3-grips/Pen-768.jpg) · [390 × 844](p3-grips/Pen-390.jpg)

Spoon · [Clip](p3-grips/Spoon.mp4) · [1440 × 900](p3-grips/Spoon-1440.jpg) · [768 × 1024](p3-grips/Spoon-768.jpg) · [390 × 844](p3-grips/Spoon-390.jpg)

Stem · [Clip](p3-grips/Stem.mp4) · [1440 × 900](p3-grips/Stem-1440.jpg) · [768 × 1024](p3-grips/Stem-768.jpg) · [390 × 844](p3-grips/Stem-390.jpg)

Stockroom · [Clip](p3-grips/Stockroom.mp4) · [1440 × 900](p3-grips/Stockroom-1440.jpg) · [768 × 1024](p3-grips/Stockroom-768.jpg) · [390 × 844](p3-grips/Stockroom-390.jpg)

Tess · [Clip](p3-grips/Tess.mp4) · [1440 × 900](p3-grips/Tess-1440.jpg) · [768 × 1024](p3-grips/Tess-768.jpg) · [390 × 844](p3-grips/Tess-390.jpg)
