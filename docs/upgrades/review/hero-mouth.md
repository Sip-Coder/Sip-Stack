# Smiles and lip contact

[Character review](../REVIEW.md) · [Face and eyes](hero-eyes-faces.md)

Choose **Upgrade** and **Face**. Watch [Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-sippy) and [Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-roma) on **Idle** and **Emote** at ¼× speed. Turn from the front to a three-quarter view. Follow the upper teeth as the smile grows. Check that the lips meet the skin along both sides of the mouth.

Sippy’s smile used to expose a jagged strip of teeth. The mouth lining crossed the enamel because the layers had different widths and depths. Both Heroes now share a contour between the upper lip, opening and enamel. The lip edge rolls into the face, with a warmer border and a softer reflection. The rest and focus poses close along the same curve. Sippy’s idle grin is smaller, and Roma retains her raised corners. The jaw motion and expression timing are unchanged.

## Compare the two fits

The left column shows the previous Upgrade and the right column shows the refitted mouth. The first two rows show Sippy, followed by Roma. Look at the tooth edge above the dark opening in a smile. In the relaxed pose, follow the contact line to the corners.

![Previous and new mouth shapes on Sippy and Roma in smile and rest poses](media/hero-lip-contact.webp)

## Checks

With `docs/` served at the test address, run `python tools/check-upgrade-hero-lips.py http://localhost:9000` and `python tools/check-upgrade-jaw.py http://localhost:9000`.

The first check measures the meeting edges of all mouth targets. It also renders the face with separate colours for the lips, opening and teeth. At 352 × 176, neither closed pose showed any tooth or interior pixels. Neither rounded vowel exposed teeth. Across the central 85 columns of the half and full smiles, the thickness of the exposed enamel varied by at most one pixel between adjacent columns for each Hero.

The jaw check sampled 378 frames per character during **Emote**, **Run** and **Jump**. The sampled outer edges stayed under the moving face surface by at least 0.26 mm on Sippy and 0.43 mm on Roma in the head frame.

A thin sliver of white enamel could flash while the head moved a fraction of a pixel. We compared four vertical offsets at two scales in a 72 × 36 crop with one sample per pixel. The new material softens the enamel highlight when its exposed height falls below a pixel. A small amount of stepping is still visible in that crop.

The viewer blends several expressions. The isolated closed targets in the test need not occur during an idle smile. The teeth remain one shaded strip, and the rounded vowel is a single shape. These checks cover mouth contact and visibility, leaving natural speech timing and photorealism unassessed.
