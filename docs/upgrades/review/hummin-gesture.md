# Hummin’s thumb and palm

Compare [Heroes](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-hummin) in **Emote** and [Astra](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-hummin) during the first greeting. The pairs use identical cameras and times for the [earlier Upgrade](https://github.com/Sip-Coder/Sip-Stack/commit/ee85362656f540cbf8726f78047f246245c1d559) and this revision.

![Heroes at rest, during the wave and from the thumb side. Astra closing, opening and curling the glove. Each earlier row is followed by its revision.](media/hummin-gesture.webp)

**Heroes.** The outer knuckles now sit in a transverse socket. Separate pins and rounded enamel sleeves replace the long rods and jagged seams. The thumb swings at the heel, then unfolds at one dark hinge. A steel rim frames the palm pad. The fingers ease into the shoulder roll as the torso folds.

I inspected **Emote** ticks 0, 15, 25, 29, 31, 35 and 45 from the palm, back and thumb side, and ticks 52, 59, 65 and 70 over the apron. I also inspected isolated gloves at **Roll** ticks 4, 5, 10, 24, 35, 37, 39 and 42. A tick is 1/60 second.

**Astra.** The guide’s raised thumb used to keep the same bend as the fingers closed. Its tip now follows the index curl. The rings on each side of the crease turn gradually so the inside edge no longer folds over. I inspected 0, 0.51, 0.64, 0.8, 1.22, 2.52, 2.72, 3.92, 9.2 and 16.29 seconds, including the thumb in profile at 0.64 and both sides of the glove at 1.22. The belt hand and display are unchanged.

## Checks

The [gesture check](../../../tools/check-upgrade-servo.py) samples 352 poses per Heroes hand across **Emote**, **Roll** and **Run**, plus 1,441 Astra poses over the full 24 seconds. Heroes’ thumb bend ranged from 18.7° to 24.8°. During the roll, each fingertip moved less than 1.8 mm per tick relative to the wrist in rig space. The closest glove vertex stayed 3.7 mm or more above the floor in world space. Astra’s ranged from 21.9° to 40.3°, compared with 29.1° throughout the earlier wave. The guide returned to the same pose on a backwards seek. No triangle in the checked crease disagreed with its surface normal.

The [bib check](../../../tools/check-upgrade-hummin.py) samples both bows against the stitched pocket. The measured gaps stayed positive, with a maximum of 0.92 mm across the two 32-tick holds. The pad and grip are fitted to this bow. The gesture check uses digit axes for spacing, so it cannot rule out every plate contact between samples. Both hands intentionally retain the robot’s joint count and enamel finish.
