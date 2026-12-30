# Light on a moving face

[Play the comparison](https://sip-coder.github.io/Sip-Stack/upgrades/review/faces-and-hands.html#village) · [Open all 11 pairs at full size](media/village-expressions.webp) · [Review index](../REVIEW.md)

Watch the Oarsman from below. A second reflection across the iris could turn the whole pupil white. The revised eyes keep the moving reflection on the outer lens and diffuse the light hitting the iris beneath it.

The Porter had a second problem. His jaw was almost as wide as the cheeks above it. The side now tapers below the cheekbone, with less adjustment on narrower faces. A smile lifts the cheek with less forward protrusion. During speech the tissue beside the mouth draws slightly inward as the chin drops. Light follows that motion using a separate set of surface normals for each expression.

## What I checked

The [earlier Upgrade](https://github.com/Sip-Coder/Sip-Stack/commit/ee85362656f540cbf8726f78047f246245c1d559) and the revised version use matching lights, camera angles and animation times. The clip spends two seconds each on the Porter, Oarsman and Cantina neighbors. It starts each performance at 0.125 s and follows the head as the camera moves. The stills sample eight angles per person at 0.05, 0.62, 1.24, 2.18, 2.63, 3.38, 4.13 and 5.05 s. Two pairs per person appear below. Some foreground objects obscure the view.

For seven obscured portraits I also moved the near clipping plane past foreground objects at 0.04, 1.24, 2.18, 2.63, 4.13 and 5.05 s. In those extra views the Cellar worker looks down at 2.18 s and turns his eyes to the side by 5.05 s. The Cooper closes his eyes behind the glasses at 1.24 s. These checks isolate the animation. The studio still shows the entire scene.

| Character | Observation | Remaining limitation |
| --- | --- | --- |
| [Harvester](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-harvester) | Both pupils remain visible under the brim at 2.18 s. | A leaf covers most of the profile at 1.24 s. |
| [Porter](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-porter) | At 0.05 s the lower cheek turns inward before it reaches the jaw. | The hairline is jagged and the bottom of the jaw still reads square. |
| [Cantina host](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-taster) | The eyes close behind the glasses at 2.63 s and return to the room at 4.13 s. | The reflective rim obscures the lips at contact from the front. |
| [Cellar worker](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-cellar-worker) | The side views at 1.24 and 3.38 s show the eyes tracking down past the tool. | The vat blocks most frontal views with the full scene visible. |
| [Stair walker](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-stair-walker) | The cheek holds its slope through the turn at 5.05 s. | The fringe has a hard edge and a pole crosses the face at 3.38 s. |
| [Oarsman](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-oarsman) | At 2.18 s the far iris stays readable through the reflection. | The light on the chin still looks waxy at this low angle. |
| [Cantina guest](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-cantina-guest) | The lids meet behind the lenses at 3.38 s. The eyes turn back to the other guest. | Light lashes and spectacles reduce contrast. |
| [Cantina neighbors](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-talk) | The cheek follows the open vowel at 1.24 s. The corners lift at 4.13 s. | The teeth look like a single strip from the side. |
| [Pier hand](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-pier-hand) | The mouth opens at 0.62 s and the cheek lifts with the smile at 4.13 s. | His partner’s shoulder obscures the mouth in the 2.63 s view. |
| [Terrace taster](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-terrace-taster) | The gaze drops towards the drink by 3.38 s. The lids narrow as the glass rises. | The brows blend into the skin under the brighter light. |
| [Cooper](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-cooper) | The face clears the barrel at 2.63 s. The gaze stays below the lenses’ center. | The barrel hides the chin through much of the action. |

![Earlier and revised Upgrade views of eleven Village faces at two times per person](media/village-expressions.webp)

## Repeatable checks

The [expression test](../../../tools/check-upgrade-village-expression.py) compares the normals that drive lighting with the posed triangles at 15 times per face. The largest sampled angular error was 0.35°. On the Pier hand, using resting normals on the same moving geometry produced a mean error of 0.46°. Blending the expression normals lowered it to 0.013°.

A separate WebGL probe inside that test directs the key light into each pupil of the Oarsman. At default sheen the median green channel in the center of each pupil fell from 233 and 234 to 77 and 80 out of 255. The probe also checks zero and maximum sheen. These are controlled measurements of glare. They cannot establish that a gaze looks natural on every display.

The portrait, dialogue, harbor, clothing fit and stem grip checks also passed. They cover the returning gaze, lip seals, hand placement and contact during the sip. The characters still have sculpted skin and hair, and their movements follow scripted performances.
