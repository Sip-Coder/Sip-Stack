# Hero eyes and faces

[Review index](../REVIEW.md) · [Checks and controls](../README.md)

Open [Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-sippy), [Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-roma) and [Hummin](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-hummin). Choose **Upgrade** and **Face**. The left still in each pair is the previous studio face. The right still is the same framing after the eye, lid and proportion pass.

![Sippy before and after](media/hero-sippy-compare.png)

![Roma before and after](media/hero-roma-compare.png)

![Hummin before and after](media/hero-hummin-compare.png)

## What changed

Sippy and Roma keep their hair, colour and expression. The eye openings are smaller and sit about one eye-width apart, so each face is about five eye-widths across. Brows drop toward the new eye line. Roma’s brows are seated on the forehead after that drop, so the arch stays visible instead of sinking behind the skin. Sippy’s rest aperture is a little more open, so the smaller iris still reads.

The cornea bends the iris with a view-dependent offset near an index of 1.376. Straight-on, the pupil stays round for the existing face check. A narrow limbal ring, a small wet highlight and a lower tear line sit on the rim. Catchlights follow the key light. Blinks are uneven, and the gaze makes small saccades. Upper lashes and the lid margin are thick enough to read at the Face zoom. Skin pores, wrinkles and stubble stay outside this pass. The faces remain stylized.

Hummin’s visor keeps the cyan smile and the wet catch. The eye arcs are smaller and farther apart, and they blink and glance with the same idle timing.

## Front and side

Sippy’s profile keeps the brow, lid and nose readable. Roma’s true profile is mostly hair, so the side still is turned about 60 degrees, where the brow, eye and nose still show. Hummin’s profile shows the visor curve and one eye arc.

![Sippy side](media/hero-sippy-after-side.png)

![Roma side](media/hero-roma-after-side.png)

![Hummin side](media/hero-hummin-after-side.png)

## Checks

`tools/check-upgrade-hero-faces.py` measures the new canon: both explorers report 5 eye-widths, with spacing equal to one eye width. Hummin’s cyan visor stays above the readability floor. Roma’s projected pupil still measures 82 × 82 open and 82 × 42 at the narrow aperture. The reflection check still sees the key light travel across Sippy and Roma, and Roma’s brow backing stays 0.54–1.18 mm above the forehead.

Hummin’s identity check hashes the People inspection meshes. Those hashes match main on the mobile and high tiers, so the studio visor wrap does not need a new identity threshold.

## Limits

The portraits are still drawn faces. Lash and brow strands read at the Face zoom, and they do not try to match a macro skin study. Roma’s hair still covers a full side view.
