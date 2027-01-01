# Hands at the café tables

[Jo in Uni](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-13) · [Jo in Sip Academy](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-13)

Choose **Upgrade** and focus on **Hands**. Start with Jo’s watch hand beside the saucer. At 3.15 seconds, look between the fingers as she gestures. At 8.78 seconds, turn the camera toward the opposite palm. Check each hand in profile as it returns to the table.

![Jo’s hands in four matching poses. Top row shows the previous open fingers. Bottom row shows the revised fingertips and thumb beside the cup.](media/campus-table-hands.webp)

## What changed

The original support solver placed each hand on the table, but the fingers still started in separate open tubes. On Jo’s posed hands the index and little finger roots could protrude through the skin by about a quarter of a millimetre. Her thumb also had a hard edge where it met the palm.

The upgraded guests now use the standing characters’ continuous hand mesh. Thumb and finger webs share vertices with the palm. The nails, palm lines and knuckle creases follow the moving digits. As the arm lowers, the forearm rolls palm down, the thumb draws in and the fingers come together. The support solver then rotates the final curved hand at the wrist until its lowest point meets the table. The wrist targets leave room for the saucer and handle.

This covers both hands of each guest at the four tables in both editions. The seated roles are 12–13, 84–85, 99–100 and 101–102. No People or Original poses were changed.

## Checks

Serve `docs/` at `$URL` and set `CHROME` to the Chromium executable if needed.

```sh
python tools/check-upgrade-campus-fingers.py --seated "$URL"
python tools/check-upgrade-campus.py "$URL"
```

* The seated finger check sampled 544 poses across 32 hands. All 685,440 sampled triangles passed winding and intersection checks. The wrist was the only open boundary. Every fingertip moved at least 5 mm relative to its palm. Measured segment lengths changed by less than 0.21 mm, and replaying the same time reproduced the hand positions exactly.
* The campus check samples 288 frames per conversation. It checks wrist bend, cup and saucer clearance, contact, motion and drift. During a hold, at least two fingertip pads must stay within 5 mm of the tabletop in at least 80% of the contact samples.
* The full check passed for all 210 campus humans. Each guest had at least one supporting hand in every sampled frame, covering 4,608 guest poses. The greatest wrist bend was 11.58° or less. The largest measured slip of the upper palm during a hold was 0.62 mm. The smallest clearances were 4.30 mm at the saucer, 15.09 mm at the handle and 31.05 mm at the cup.

These are geometric checks on sampled poses. They do not measure pressure or guarantee clearance between frames. Nail detail comes from shading, and the fingertips can still look angular at very high zoom.
