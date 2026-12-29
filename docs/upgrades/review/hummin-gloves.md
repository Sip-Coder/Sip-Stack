# Hummin’s gloves

[Review index](../REVIEW.md) · [Checks and controls](../README.md)

## [Hummin](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-hummin) in Heroes

Select **Emote**, slow the greeting and switch the camera to **Hands**. In the wave, look across the palm and turn toward the thumb. Previously the whole hand moved as one piece. The thumb now swings from the base, then bends once at the dark joint. The four fingers extend in order and the little finger settles first. The back plates stay rigid as they fan apart.

Follow the other hand as it comes to rest against the apron. Seen edge-on, the fingertips used to pass through the raised fruit on the pocket by about 14 mm at the deepest point of the bow. The wrist now turns as the bib rises, and the middle of the pocket and its embroidery give together. The sewn rim stays in place. I reviewed frames 15, 26, 28, 33 and 41 of the wave and 44, 52, 58, 59 and 66 of the approach and bow. A fixed tick lasts 1/60 s.

The regression check follows the controller through **Emote** and the full **Sequence**. It projects the moving glove and chest triangles onto a grid with a third of a millimetre between samples in rig space. Across the two bows there were no overlapping samples. The glove came within 0.13–0.98 mm of the embroidery during the two 32-tick holds. Pocket deflection peaked at 1.2 mm. The test also checks travel on each digit and monitors distances within the plates. These are sampled clearances, with a fitted response to this gesture. They cannot rule out every contact between samples.

## [Hummin](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-hummin) at Villa Solara

The estate guide has a different hand. At 0.41, 0.68 and 0.86 s the thumb leads as the wrist lifts and successive fingers uncurl. At 1.22 s the palm opens fully. At 2.45 and 2.71 s the little finger curls under as the hand closes. Compare the relaxed wrist at 3.79 s with the salute at 16.29 s. The thumb keeps its single dark bend. The plates follow the wrist with small differences in timing across the knuckles.

The guide check sampled 721 poses over 24 seconds. The minimum measured thumb and index separation exceeded 31 mm and the wrist angle stayed below 34 degrees. A separate baseline comparison matched 1,080 original guide poses across the three characters and all 61 original mesh buffers. Hummin still has stylized mechanical hands. His expressive movements are authored for these specific gestures.
