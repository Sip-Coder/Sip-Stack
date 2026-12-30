# Campus close-ups and speech

[Review index](../REVIEW.md) · [Speaking and listening](campus-speech.md) · [Checks](../README.md#checks)

While Dante spoke, his jaw still opened but his mouth barely changed width. The lower face had stretched downward while the expression controls stayed behind. The revised fit keeps the upper lip near its rest line and gives the chin and cheeks a gentler contour. The corners, lip roll and jaw take their influence from each actor's landmarks before the face changes shape.

## Same camera, same pose

Left shows the previous Upgrade. Right shows the revised Upgrade. These local Chromium captures use a fixed portrait camera and lights to compare the face at the same time, independent of the studio's automatic framing.

| Appearance | What to look for |
| --- | --- |
| [Pia](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-6) at rest | The gap under her nose used to pull the corners into a purse. The mouth now sits higher and the jaw still tapers. |
| [Chef Leo](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-0) at rest | The moustache follows the upper lip, leaving more room for his chin. Check the turned-up ends under the nose as he looks down. |
| [Dante](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-36) at 6.6 s | Watch his lower lip and beard through the reply from 6.4 to 7 s. The corners draw inward before he relaxes. |

![Pia, Chef Leo and Dante from top to bottom, previous fit on the left and revised fit on the right](media/campus-articulation.webp)

## Movement in the mesh

The test compares each upgraded actor with a second copy that skips the final proportion adjustment. The reference here is that control copy at the same instant. Distances use the asset's centimetre scale, converted to millimetres. They describe motion in this rig. They are not anatomical targets for a person.

| Reply | Mouth width excursion in control | Previous fit | Revised fit | Revised opening excursion |
| --- | ---: | ---: | ---: | ---: |
| Uni · [Mira](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-31) | 1.91 | 2.20 | 1.95 | 6.33 |
| Uni · [Dante](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-36) | 2.36 | 0.74 | 2.44 | 2.68 |
| Uni · [Lina](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-92) | 1.80 | 1.72 | 1.80 | 5.68 |
| Sip Academy · [Mira](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-31) | 2.28 | 1.82 | 2.32 | 6.33 |
| Sip Academy · [Dante](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-36) | 2.39 | 0.68 | 2.48 | 2.68 |
| Sip Academy · [Lina](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-92) | 2.06 | 1.44 | 2.06 | 5.68 |

All six replies stayed within 3.6% of their control width excursion across 556 poses, with zero measured drift on replay. Dante's opening stayed at 2.68 mm even when the width response was lost, which is why we check both directions.

Across 26 appearances covering ten face outlines and eight nose profiles, the distance from the recessed nostril guides to the central upper lip previously increased by 40.3–50.4%. The change now falls between 5.4% and 7.1%. Pia's central upper lip dropped 2.17 mm in the revised fit, down from 13.49 mm.

Orbit [Fern](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-12) and [Jo](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-13) in **Face**. The former keeps a square jaw beneath the ear. The latter keeps a rounder chin under her glasses. Both still show a sharp transition where the hair meets the nape. The lips use procedural cues. Matching the width excursion cannot establish phoneme accuracy or photorealism.

## Check a blink in slow motion

With **Face** selected, use ¼× playback and advance a frame at a time through a blink. The eyelid should cover the pupil. Watch the second and third frames in each row. Previously the entire iris shrank into the gap, leaving a flat black oval just before closure. Now the skin can pass in front of a round iris. The fitted surface and the area of iris visible through it move together. The authored eye coordinates still determine where the person looks.

Each pair shows the previous eye mapping above and the corrected one below. From the top, the pairs show Pia, Mira and Chef Leo. These close-ups isolate the opening, with the camera and lights held the same across each pair.

![Seven samples per blink. Pia, Mira and Leo each show a flattened pupil in the first row and a round pupil disappearing under the lid in the second.](media/campus-iris.webp)

The samples straddle the first closure at 0.617 s on Pia, 1.183 s on Mira and 0.867 s on Chef Leo. The three portraits still have evenly spaced lashes, and the reflections remain stylized.

The regression tracks all twelve rows through the centre of both eyes on Chef Leo, Fern and Matteo in each campus. The visible texture span is compared with the actual opening as a fraction of each eye’s open height. The maximum discrepancy on the visible samples fell from over 85% to under 0.1%. The twelve eyes closed, reopened and replayed identically. Fern also glanced from her partner to the drink twice in each edition.

## How far the review went

For the mouth fit we compared three 142 px face views for each of the 105 Uni and 105 Sip Academy appearances, using the first person in paired scenes. Uni samples were taken at 0, 0.7 and 2.3 seconds. Academy samples were at 0.4, 1.2 and 3.4 seconds. Wide hats, tables and low head angles sometimes hide the mouth. For example, Flora and Nico need an additional view aligned with the face to see past the work surface. On Jo and Fern a profile makes it easier to see the difference between the jaw below the ear and the tip of the chin.

Across 1,260 sampled poses the normal check compared the moving face with its skin surface at 766,080 points. The first study above isolates the lower-face change. The separate blink sequences show the subsequent correction to iris movement. The portrait sweep cannot establish eye contact, speech quality or clearance through every action. Several workers, particularly those under caps, still have a fixed-looking stare. The close views also show a uniformly smooth lip surface and fairly rigid hair ends.
