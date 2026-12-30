# Following a line with a relaxed hand

[Reader A](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-33) · [Reader B](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-36) · [Whole gesture](reader-touch.md)

Look across the book from the side at 5.55 s. The two middle fingers used to look almost straight under the first knuckle while the little finger hooked away from them. The three free fingers now turn towards the index as they curl. In the overhead view, follow the narrow pale tip of each nail and the softer crescent of the nail bed. The index still follows the printed line.

![Earlier and revised fingertips for both readers. Each pair shows the nails, a turn from the side and the hand over the book.](media/reader-fingers.webp)

Each pair uses the same lights, pose time and hand camera. The earlier view comes from the Upgrade at `9fded68`. The cameras track the middle finger to keep the same part of the hand under inspection.

## Motion checks

The [reading test](../../../tools/check-upgrade-reading-hands.py) sampled both 7.1-second loops at 60 Hz, including each endpoint. The numbers refer to the moving wrist frame and the rendered page.

| Measurement | Earlier | Revised |
| --- | ---: | ---: |
| Most extended fingertip joint of the three free fingers, projected bend | −5.9° | 2.7° |
| Maximum lateral spread of little and index fingertips | 64.15 mm | 62.13 mm |
| Minimum side clearance between neighboring fingers above the web | 1.30 mm | 0.82 mm |
| Minimum vertical clearance beyond the page edge | 2.36 mm | 3.14 mm |

A negative bend means the tip bent back relative to the middle segment in the plane of flexion. Clearance compares the edges of the finger rings from the second station through the last full ring. The web connects the fingers closer to the palm.

Both readers lifted the index four times. The index stayed over its own page through the return, and the mean horizontal gap between the gaze and tracing finger remained 5.2 mm. The visible light at the nail edge comes from color and curvature. The pads still have limited compression against the paper and the finger surface is quite smooth at high zoom.
