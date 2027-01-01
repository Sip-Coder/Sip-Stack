# Sofia’s plating tweezers

[Open Sofia at Uni](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-89) · [Open Sofia at Sip Academy](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-89) · [Review index](../REVIEW.md)

![Sofia’s tweezers from four angles. Top row shows the previous closed fist. Bottom row shows the thumb and index finger working together.](media/campus-pinch.webp)

The right hand changes in Upgrade II. Original and People keep their source poses.

The old grip put every finger against the thin shaft. The hand now sits back from the tool, with the thumb opposing the index finger over two green pressure pads. The other three fingers curl toward the palm in progressively shorter arcs. The pads and fingertips close together as the tines grip the garnish, and open once it lands. The tines, plate and garnish follow their existing paths.

## What to inspect

Use the Hands view. Compare the open grip at 0 s with the lift at 1.9 s, then step through the release near 3.86 s. From the front, look for space between the three supporting fingers and the stem. Turn toward the thumb to check the opposing contact, then look up from the plate to see the tines. Repeat the return trip starting at 4.84 s.

## Checks

Serve `docs/` at the URL in `$URL` and set `CHROME` to the Chromium executable if needed.

```sh
python tools/check-upgrade-campus-pinch.py "$URL"
python tools/check-upgrade-campus-terrace.py "$URL" 116 257
python tools/check-upgrade-actors.py "$URL" 116 257
```

Both appearances passed. The terrace check measures the two moving contact surfaces for Sofia and retains the five-finger shaft check for the other terrace jobs. The focused check samples the rendered mesh at 12 times, including returning directly to the first pose.

| Measurement | Result for both appearances |
| --- | ---: |
| Maximum fingertip distance from pressure pad, 199 frames per appearance | 0.071 mm or less |
| Pinch opening, released to closed | 13.14 to 9.54 mm |
| Minimum clearance from the widest metal band, supporting fingers | 5.54 mm or more |
| Minimum depth of an uncapped finger root inside the palm | 7.56 mm |
| Inward-facing finger triangles | 0 |
| Peak wrist bend | 17.98° |
| Lift of garnish | 104 mm |
| Peak distance error of a closed tine at the garnish | 0.177 mm or less |
| Drift after seeking back to the first pose | 0 mm |

This is an authored pinch using the existing hand topology. The pads compress with the jaws and follow the palm’s roll. The tests check sampled triangle clearances against the shaft, local finger winding, ring separation, contact and repeatability. They do not simulate soft tissue or measure grip force.
