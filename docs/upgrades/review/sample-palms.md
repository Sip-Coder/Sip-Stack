# Gripping vials and tasting glasses

[Character review](../REVIEW.md) · [Checks](../README.md#checks)

Choose **Upgrade** and **Hands**. Pause at 1.82 seconds and rotate from the back of the hand to the thumb.

- [Zuri](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-1) turns the graduated water vials. Watch the markings above the thumbs as the wrists turn.
- [Arlo](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-43) and [Inez](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-45) bring the lettered samples together. Iona and Alex use the same grip below the label.
- [Ellis](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-48) compares two glasses. Watch the curved fingers around the narrow stems. [Joss](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-63) swirls the cider and raises it to the nose. Noor and Jin use the same glass fit.

## What changed

In the previous Upgrade, a thumb joint could touch the glass while the pad floated well away from it. At 1.82 seconds, Zuri’s right thumb pad was 12.03 mm off the vial. Ellis’s right thumb pad was 10.77 mm off the stem, with 21 triangles facing inward along the thumb.

Each hand now has a single surface from the wrist through the web to the fingertips. The hand sits lower on Zuri’s vials to clear the scale. The wider vials and fine stems have different finger curves. The middle joints arch away from the stem so the pads can meet the glass while preserving finger lengths. The sample markings turn with the palm. The liquid stays level as the vessel tilts.

![Zuri holding a water vial and Ellis holding a tasting glass. In the upper row the thumbs jut away. In the lower row the pads wrap around the glass.](media/sample-palms.webp)

The upper row shows [the previous Upgrade](https://github.com/Sip-Coder/Sip-Stack/commit/f0985c2d6573c273c8ca87f423d4303101cc1122). The lower row shows the new fit from the same angles.

## Verification

`tools/check-upgrade-tool-palms.py` checks both hands on 18 appearances across Uni and Sip Academy. Over 1,728 hand poses and 3,763,584 triangles, no grip crossed the vessel and no digit folded inward. The closest measured clearance was 0.0247 mm. Thumb pads came within 0.20 mm of the nominal shaft radius. With the facets included, the largest gap bound across all five pads and the palm was 0.354 mm. Returning to the beginning reproduced the same vertex positions.

`tools/check-upgrade-campus-cupping.py` and `tools/check-upgrade-campus-kitchen.py` check the vessel markings, liquid surfaces, wrist motion and eye lines. The spoon and paddle checks still cover 22 other hands.

These are sampled poses. The glass is rigid and the grip stays closed throughout the comparison. A faint seam can still show at the wrist, especially behind the watch.
