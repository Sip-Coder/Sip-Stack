# Village hand gestures

In the previous Upgrade, the Cantina guest's open palm and the neighbor's point both left the last three fingers almost straight. The resting fingers also tended to move together. Eleven hands on seven Village characters now use separate knuckle, middle and fingertip poses. The thumb leads the opening. The ring and little fingers curl farther at rest. A seek samples the gesture at the new time without depending on earlier frames.

## Frames to compare

I compared the Upgrade with `2afd687` in Chromium from the palm, back of the hand and in the upper-body view.

| Character | Time in seconds | Gesture |
| --- | --- | --- |
| [Cantina guest](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-cantina-guest) | 8.27, 8.46, 8.67, 9.13 | The thumb opens first, then all four fingers fan out as she turns the palm up. |
| [Cantina neighbors](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-talk) | 0.31, 0.86, 1.04, 1.45 | The index extends while the other fingers fold inward. The next phrase opens the hand again. |
| [Pier hand](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-pier-hand) | 0.61, 0.91, 1.08, 1.35 | A cupped invitation, with a softer echo in the other hand. |
| [Terrace taster](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-terrace-taster) | 6.14, 6.47, 6.60, 6.98 | The index and middle fingers lead her reply while the ring and little fingers stay curled. The opposite hand keeps the stem. |

The Cantina host relaxes the spare hand during a sip. The Stair walker and Harvester carry a small delayed movement through their strides. The existing grip solvers take over as they approach the rail and grapes. The Porter, Cellar worker, Oarsman and Cooper keep both hands on their tasks.

## Measurement

`tools/check-upgrade-village-fingers.py` samples 12.2 seconds at 60 Hz, with another 6.5 seconds on the return stairs. For the guest, neighbor, pier hand and taster, measured at half release, thumb rotation led index flexion by 5–6 frames. For the neighbor this uses the opening at 2.54–3.23 seconds after the point. The little finger followed the index by 6–8 frames and the index tip followed its knuckle by 3–4. The largest one-frame joint rotation was 1.33° during conversation, 3.08° on the stairs and 7.20° including the Harvester's pinch. Replaying sampled times in reverse reproduced the finger rotations to within 1e-8 per quaternion component.

I also compared both Upgrade builds at 0.2-second intervals through 12 seconds, adding samples every 0.1 seconds from 62 to 67.4 on the stairs. All 1,452 wrist world matrices and 787 sets of protected finger rotations matched exactly. Protected samples include both hands on the four continuously occupied workers, both stem grips, the basket, the picking hand above 68% reach and the rail hand above 36% contact.

These are sampled joint angles and contacts. The hands still use a stylized mesh with a visible palm seam at high zoom. This pass changes joint motion and leaves the hand surface, wrist trajectories and Original pane alone.
