# Relaxed cheeks

[Review index](../REVIEW.md) · [Checks and controls](../README.md)

Open [Heroes Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-sippy), [Heroes Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-roma), [Astra Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-sippy) and [Astra Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-roma). Choose **Upgrade** and **Face**. The left still is current main. The right still is the same Face framing after this pass. The three-quarter still turns that camera so the cheek-to-jaw line is visible.

![Heroes Sippy face](media/relaxed-cheeks-heroes-sippy-face.png)

![Heroes Sippy three-quarter](media/relaxed-cheeks-heroes-sippy-quarter.png)

![Heroes Roma face](media/relaxed-cheeks-heroes-roma-face.png)

![Heroes Roma three-quarter](media/relaxed-cheeks-heroes-roma-quarter.png)

![Astra Sippy face](media/relaxed-cheeks-astra-sippy-face.png)

![Astra Sippy three-quarter](media/relaxed-cheeks-astra-sippy-quarter.png)

![Astra Roma face](media/relaxed-cheeks-astra-roma-face.png)

![Astra Roma three-quarter](media/relaxed-cheeks-astra-roma-quarter.png)

## What changed

Sippy and Roma keep their hair, colour, eyes and signature features. The studio copies no longer hold the lower cheek out as a round puff. Fullness stays high on the cheekbone. The lower cheek falls in toward the jaw, a soft nasolabial fold sits beside the mouth, and the lips rest instead of pushing forward. The round blush is smaller, softer, higher on the cheekbone and less saturated.

On the Heroes faces, a lower-cheek sample sits about 11 mm farther back on Sippy and about 8 mm farther back on Roma. Sippy’s front cheek is about 3 mm narrower on each side. The eye canon is unchanged: both faces still measure 5 eye-widths, with one eye-width between the eyes.

The Astra guides rebuild the face from pose packets, so the same relax runs on the studio copy after each rewrite. The round flush in the guide face pigment is pulled back, and the smaller cheekbone flush is drawn in the portrait shader. `surface.js` and `micro-surface.js` are unchanged. Blush on these four faces lives in the cloned face colours and in `guide-portrait.js`.

Hummin is unchanged. People factories are unchanged.

## Checks

`tools/check-upgrades.py` passed. `tools/check-upgrade-hero-faces.py` still reports 5 eye-widths for Sippy and Roma, and Hummin’s cyan visor stays readable. `tools/check-upgrade-explorer-face.py` keeps the nose profile and nostril contact. `tools/check-upgrade-jaw.py` keeps the lip seam at 0.112 mm on Sippy and −0.005 mm on Roma, inside the 0.25 mm limit. `tools/check-upgrade-guide-portrait.py` keeps the guide lip seam at 0. `tools/check-upgrade-heroes.py`, `tools/check-upgrade-hummin.py`, `tools/check-upgrade-astra.py` and the actor check for cast indices 0, 1, 3 and 4 passed.

Hummin identity against `main` `af0129d`: mobile and high mesh hashes match, 135 parts on each tier.

## Limits

These are still stylized faces. The cheek-to-jaw line is softer and the blush is quieter, and the portraits do not try to match a photographic cheek. Roma’s hair still covers a full side view, so the three-quarter still is the cheek line to inspect.
