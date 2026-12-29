# Beard edges and loose hair

[Review index](../REVIEW.md) · [Checks and controls](../README.md)

Choose **Upgrade** and **Face**. Rotate to a profile and tilt the view slightly up beneath the chin. In the earlier upgrade, a pointed sheet of facial hair ended in midair under several chins. At the temple, a square end on a loose curl could hang clear of the hairline.

The revised beard curves back under the chin. Short, overlapping hairs break up the hard edge at the cheek and follow the jaw as the character speaks. The moustache keeps its individual cut. Loose curls now start at the edge of the scalp and flex toward gravity as the head tilts. Short hair under a hat tapers toward the skull. A softer, uneven edge between the longer locks breaks up the level cut across the back of a bob.

## Where to look

| Character | What to inspect |
| --- | --- |
| [Luca with Pia](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-85) | At 1.32 s, look under the chin. The pointed flap now rolls back into the jaw. The 2.43 s view shows the finer hairs along the cheek as he talks. |
| [Hugo in the orchard](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-15) | At 1.32 s, check the short goatee from the side. At 4.19 s, tilt the camera up to see how the lower edge closes. The patch stays narrower than Luca’s beard. |
| [Dante on the crush pad](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-36) | The dark beard is easiest to see at 0 and 1.32 s. The crate hides it later from a low angle. Follow the outer edge toward the ear while he moves the load. |
| [Arlo comparing samples](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-43) | At 2.43 s the grey hairs taper into the skin. The goatee follows his jaw as he turns toward the samples. |
| [Pia inspecting an apple](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-6) | Compare 0 and 2.43 s. Follow the loose curl above the stud. Its upper end stays anchored to the swept hair below the brim. The free end responds to her head tilt independently of the braid. |
| [Chef Leo](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-0) | Look at 4.19 s from just below eye level. Fine grey hairs follow the curve of the handlebar moustache. The shape remains intentionally distinctive. |
| [Rosa at the library](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-4) | Turn toward her back and check the ends of the darker waves against the light background. The earlier straight edge was most obvious between the tips. |

## What was measured

The geometry check loads all 210 human appearances across Uni and Sip Academy. It samples 0, 0.60, 1.32, 2.43 and 4.19 s and then seeks back to 0. It checks the posed vertices in the moving head frame, so a turn of the entire head cannot count as a loose hair swinging.

- **44 beards and goatees.** The test casts a ray above and below each of 49 vertices in the hidden lower seam at every sample. All 12,936 checks found skin in both directions. The shortest downward distance from that hidden seam to skin was 17.20 mm. The other visible hairs stay on the outside of the jaw.
- **74 appearances with loose temple curls.** In the archived Academy rest poses, the centres of the 74 individual root rings were 3.52–13.68 mm from the scalp edge. On both upgraded campuses, the greatest measured distance was below 0.001 mm. The largest change in tip position relative to its own head was 5.46 mm. Pia’s was 1.61 mm.
- **62 appearances with moustaches, including bearded guests.** The extra hairs share the original fine hair draw. The largest primary guest buffer contained 26,252 vertices. The first pose replayed exactly across all 210 sampled hair buffers.

The curl response follows gravity and head angle. It does not simulate every strand. The measurement is a check of centres and lower seams at specific poses. It cannot rule out overlaps elsewhere, including between individual fibres or at a hat brim. Twists and braids still have a sculpted silhouette. The short stubble in Ben’s crop remains a painted shadow.
