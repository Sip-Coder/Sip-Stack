# Sippy and Roma’s hands

[Five-second comparison](media/hero-rest.mp4) · [All face and hand studies](faces-and-hands.html#stride) · [Run the checks](../README.md#checks)

Open [Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-sippy) or [Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-roma) in **Upgrade**. Use **Sequence** to watch the fingers as the walk becomes a run. With **Emote** selected, check the free hand while the other hand goes up to check the time or wave. Use **Idle** for a close look at both wrists beside the pockets.

![Sippy’s right hand, Roma’s right hand and Roma’s left hand. The earlier version is above and the revised one below.](media/hero-clearance.webp)

These are the same moments in [the previous Upgrade](https://github.com/Sip-Coder/Sip-Stack/commit/714d634ea87723e21a27050e82e4e349d59503c6) and the revised performance. The camera follows the wrist. The first two columns show the gesture at tick 64. The third shows Roma standing at rest. In the movie each isolated hand moves at normal speed through 2.5 seconds of **Sequence**. Both cameras turn together.

## What changed

The previous right hands kept the same curl through all seven actions. Some fingers disappeared into Sippy’s trousers or Roma’s belt and pouch. During a run, the forearms turned inward while the fingers were still passing the vest.

The arms now swing clear of the pockets before turning in. The relaxed fingers follow a curve from the index to the little finger. Each finger flexes at the knuckle and two smaller joints. The ring and little fingers trail the first pair, and the thumb turns separately. The left hand relaxes between gestures. Its grip follows the opposite stride, then yields to the original watch check or wave.

At portrait distance, look at the backs of the hands. The palm tapers into the knuckles, the fingertip pads meet the nails and the skin creases travel with the joints. The skin and nails remain stylized. A ridge can still show at the finger roots in side light.

## Measured movement

The [reach test](../../../tools/check-upgrade-hero-reach.py) follows a fingertip on each hand in wrist space at 60 ticks per second. The table gives the diagonal of the box enclosing the right fingertip’s motion, in millimetres. The earlier right fingertips moved 0 mm relative to the wrist in all seven modes.

| Character | Idle | Walk | Run | Emote | Full sequence |
| --- | ---: | ---: | ---: | ---: | ---: |
| Sippy | 5.62 | 8.96 | 22.65 | 10.87 | 29.24 |
| Roma | 3.14 | 7.88 | 21.57 | 11.18 | 36.32 |

- The test checked 810 ticks of **Sequence** and 150 ticks per separate action for both actors. Replaying each action reproduced both final fingertip positions.
- Over 3,420 poses, every third hand vertex below the cuff was checked against the selected moving garment and leg triangles. On the prior build the closest distances rounded to 0.001 mm or less in every mode. Revised distances reached the test’s 4 mm reporting cap in every mode. This sample cannot rule out contact elsewhere on the skin or on other garments.
- The [surface test](../../../tools/check-upgrade-hero-hands.py) checked 34 shapes, including different amounts of curl between the finger pairs. The hands kept one connected surface apiece, open at the wrist, with five nail regions. No tested edge crossed a separate triangle. The test excludes neighbouring triangles that share a vertex and cannot rule out coplanar overlaps.
- The gesture, gait, idle, face and paused playback checks also passed. Hummin, People and the Original pane keep their existing hands. The guides in [Astra](astra-hands.md) have a separate rig.

## Earlier fingertip study

![Earlier and revised fingertips on the watch check and wave, before the resting fingers could move.](media/hero-hands.webp)

This study records the previous stage. It removed bridges between fingers and rounded the pads while leaving the resting hand fixed. The newer motion comparison at the top of this page supersedes those fixed poses.
