# Hero eyes and faces

> Archived study. The studio has [restored the earlier faces](../REVIEW.md#restored-portraits). Images and measurements below describe the experiment.

[Review index](../REVIEW.md) · [Checks and controls](../README.md)

Open [Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-sippy), [Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-roma) and [Hummin](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-hummin). Choose **Upgrade** and **Face**. The left still in each pair is the previous studio face. The right still is the same framing after the eye, lid and proportion pass.

![Sippy before and after](media/hero-sippy-compare.png)

![Roma before and after](media/hero-roma-compare.png)

![Hummin before and after](media/hero-hummin-compare.png)

## What changed

Sippy and Roma keep their hair, colour and expression. The eye openings are smaller and sit about one eye-width apart, so each face is about five eye-widths across. At rest the lids stay open enough for sclera to show on both sides of the iris. The sclera is brighter, and the socket shading is lighter, so the eyes do not read as dark or sunken. Brows sit a little above the new eye line instead of shadowing the lids. Roma’s brows are seated on the forehead after that smaller drop, so the arch stays visible.

The cornea bends the iris with a view-dependent offset near an index of 1.376. Straight-on, the pupil stays round for the existing face check. A narrow limbal ring, a small wet highlight and a lower tear line sit on the rim. A compact catchlight stays on the upper iris at the Face zoom, where the shared highlight fades with pixel size. Blinks are uneven, and the gaze makes small saccades. Upper lashes and the lid margin are thick enough to read at the Face zoom. Skin pores, wrinkles and stubble stay outside this pass. The faces remain stylized.

Hummin’s visor keeps the cyan smile and the wet catch. The eye arcs are smaller and farther apart, and they blink and glance with the same idle timing.

## Front and side

Sippy’s profile keeps the brow, lid and nose readable. Roma’s true profile is mostly hair, so the side still is turned about 60 degrees, where the brow, eye and nose still show. Hummin’s profile shows the visor curve and one eye arc.

![Sippy side](media/hero-sippy-after-side.png)

![Roma side](media/hero-roma-after-side.png)

![Hummin side](media/hero-hummin-after-side.png)

## Checks

`tools/check-upgrade-hero-faces.py` measures the new canon: both explorers report 5 eye-widths, with spacing equal to one eye width. Hummin’s cyan visor stays above the readability floor. Roma’s projected pupil still measures 82 × 82 open and 82 × 42 at the narrow aperture. The reflection check still sees the key light travel across Sippy and Roma, and Roma’s brow backing stays 0.54–1.18 mm above the forehead. The same suite was rerun after the lids were opened and the sclera brightened.

Hummin’s identity check hashes the People inspection meshes. Those hashes match main on the mobile and high tiers, so the studio visor wrap does not need a new identity threshold.

## Roma follow-up

Roma’s eyes still read a little small and dark after that pass. The lid aperture is slightly taller, and the iris is a little larger, still inside a youthful range. The sclera is brighter and the catchlight is stronger at the Face zoom. The face stays about five eye-widths across, with one eye-width between the eyes. Sippy and Hummin are unchanged.

The left still is current main. The right still is the same Face framing after this Roma pass.

![Roma eyes before and after](media/hero-roma-eyes-compare.png)

Roma’s projected pupil now measures 84 × 84 open and 84 × 42 at the narrow aperture. The canon check still reports 5 eye-widths and equal spacing.

## Limits

The portraits are still drawn faces. Lash and brow strands read at the Face zoom, and they do not try to match a macro skin study. Roma’s hair still covers a full side view.
