# Hero eyes and faces

[Review index](../REVIEW.md) · [Checks and controls](../README.md)

Open [Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-sippy), [Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-roma) and [Hummin](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-hummin). Choose **Upgrade** and **Face**. Use **Idle** and slow the action to ¼×. Turn about 30° each way. The iris should meet the upper lid at rest and stay visible between the corners as the gaze changes. Watch the upper lid travel over it, then reopen. The [paused redraw check](hero-continuity.md) covers the same pose at different playback speeds.

## Current fit

In both columns the studio clock is at the same point in each action. Compare the earlier fit on the left with the new one on the right. Start at the upper edge of the iris, then look at how much white shows under the upper lid during the turn.

![Heroes Sippy at rest and turned, then Roma open and mid-blink. Previous fit on the left and current on the right.](media/explorer-eye-fit.webp)

Sippy’s first reduction left a thin band of white above the hazel and made a relaxed glance look startled. The revised socket is a little wider. The dome, rims and moving lids sit slightly farther forward together. The wider iris follows the existing gaze and still disappears behind the lids.

Roma’s opening is wider with a slightly lower resting lid. A trial with a larger iris made her pupil lose height too early during a blink. Her iris keeps its previous size relative to the socket. The new socket widths give Sippy a face about 4.63 eye widths across and Roma about 4.74. Those ratios describe the model guides. The skin, tilt and lid edges change how much of the eye is actually seen.

`tools/check-upgrade-eye-fit.py` renders the entire posed head with a mask for the visible eye, iris and pupil. Run `python tools/check-upgrade-eye-fit.py http://localhost:9000` with `docs/` served at that address. The comparison uses the same 640 × 224 framing in each run. The two faces have different proportions, so compare each character against their own earlier measurement.

| Character | Visible opening in pixels | Iris span in pixels | Iris as a share of the opening |
| --- | --- | --- | --- |
| Sippy | 136 → 154–155 | 67 → 88 | 49% → 57% |
| Roma | 182 → 194 | 105 → 111 | 58% → 57% |

Both eyes were sampled at rest, turned roughly 31° left and right, partway through the first blink, at closure, after reopening and during a later glance. No eye surface remained visible at full closure. Sippy still has a pronounced brow arch. Close to the face, the outer corners of his lids can still look a little square. The three-quarter view is the clearest way to check Roma’s far eye around the curls.

These changes apply only to the upgraded **Heroes** rigs. The **Astra** guides in Villa Solara have independent eyes, lashes and greeting animations in `guide-portrait.js`.

## Earlier comparisons

The images below record the earlier socket and iris studies. The left still in each pair shows the version before that study and the right shows its result.

![Sippy before and after](media/hero-sippy-compare.png)

![Roma before and after](media/hero-roma-compare.png)

![Hummin before and after](media/hero-hummin-compare.png)

### First socket study

Sippy and Roma keep their hair, colour and expression. The eye openings are smaller and sit about one eye-width apart, so each face is about five eye-widths across. At rest the lids stay open enough for sclera to show on both sides of the iris. The sclera is brighter, and the socket shading is lighter, so the eyes do not read as dark or sunken. Brows sit a little above the new eye line instead of shadowing the lids. Roma’s brows are seated on the forehead after that smaller drop, so the arch stays visible.

The cornea bends the iris with a view-dependent offset near an index of 1.376. Straight-on, the pupil stays round for the existing face check. A narrow limbal ring, a small wet highlight and a lower tear line sit on the rim. A compact catchlight stays on the upper iris at the Face zoom, where the shared highlight fades with pixel size. Blinks are uneven, and the gaze makes small saccades. Upper lashes and the lid margin are thick enough to read at the Face zoom. Skin pores, wrinkles and stubble stay outside this pass. The faces remain stylized.

Hummin’s visor keeps the cyan smile and the wet catch. The eye arcs are smaller and farther apart, and they blink and glance with the same idle timing.

### Front and side

Sippy’s profile keeps the brow, lid and nose readable. Roma’s true profile is mostly hair, so the side still is turned about 60 degrees, where the brow, eye and nose still show. Hummin’s profile shows the visor curve and one eye arc.

![Sippy side](media/hero-sippy-after-side.png)

![Roma side](media/hero-roma-after-side.png)

![Hummin side](media/hero-hummin-after-side.png)

### Earlier checks

`tools/check-upgrade-hero-faces.py` measured the design guides for the first study. Both explorers were set at five eye widths across, with one eye width between the eyes. Hummin’s cyan visor stays above the readability floor. Roma’s projected pupil still measures 82 × 82 open and 82 × 42 at the narrow aperture. The reflection check still sees the key light travel across Sippy and Roma, and Roma’s brow backing stays 0.54–1.18 mm above the forehead. The same suite was rerun after the lids were opened and the sclera brightened.

Hummin’s identity check hashes the People inspection meshes. Those hashes match main on the mobile and high tiers, so the studio visor wrap does not need a new identity threshold.

### Roma follow-up

Roma’s eyes still read a little small and dark after that pass. The lid aperture is slightly taller, and the iris is a little larger, still inside a youthful range. The sclera is brighter and the catchlight is stronger at the Face zoom. The face stays about five eye-widths across, with one eye-width between the eyes. Sippy and Hummin are unchanged.

The left still shows the first socket study. The right still is the same Face framing after this Roma pass.

![Roma eyes before and after](media/hero-roma-eyes-compare.png)

Roma’s projected pupil now measures 84 × 84 open and 84 × 42 at the narrow aperture. That comparison still used the five-eye-width guide.

## Limits

The portraits are still drawn faces. Lash and brow strands read at the Face zoom, and they do not try to match a macro skin study. Roma’s hair still covers a full side view.
