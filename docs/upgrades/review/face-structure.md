# How the face changes with the view

[Anatomy, movement and sources](face-references.md) · [Open Upgrades](https://sip-coder.github.io/Sip-Stack/#upgrades) · [Review index](../REVIEW.md)

**Start with Jo’s chin.** From the front it looks narrow and rounded. At 40° the line of the jaw becomes much more obvious. From below, the transition from chin to throat looks almost flat. I would soften that transition before changing the width of her face.

In the first three panels each row follows **one Upgrade II character**. The first four cameras look at a single frozen pose. The last image returns to the front at another moment. Compare columns one and five to see the expression change. Compare columns two through four to judge depth. The times above each row are seconds into the performance.

## The campus faces

![Aline, Chef Leo and Jo seen from the front, at 40 degrees, in profile, from below, then blinking or speaking.](media/face-structure-campus.webp)

- [Aline](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-47) keeps a clear cheekbone and a gently sloping jaw in the turn. Look just above the closed lashes. The lid still curves over the eye. That is a useful reference for the flatter closures below.
- [Chef Leo](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-0) has the broadest chin of these three. His long nose, lifted inner brows and moustache give him a distinctive profile. The hard shelf beneath the chin is especially visible against the neck in the low view.
- [Jo](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-13) has a much sharper taper from cheek to chin. In profile, her glasses frame the eye well but the lips project as a small wedge. The next useful check would follow the line from the lower lip into the chin as the jaw opens.

## The tasting host and two café guests

![The tasting host blinking, conversation guest A speaking and listening, and Reader B looking down. All three show narrow eye openings and similar chin contours.](media/face-structure-equip.webp)

The [tasting host](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-1) still makes a strong reference for hands and posture. In a close portrait the eyes are harder to read. Notice how little space there is between the lids behind the dark frames. [Guest A](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-34) and [Reader B](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-36) also show a narrow opening, a similar brow arc and a fine vertical line at the chin. These are visual similarities. The [geometry comparison](face-references.md#what-repeats-in-sip-equip) found a distinct head shape for this host.

The reader’s silver hair suggests maturity, yet the cheek and lower lid look almost as smooth as the speaker’s. I would first vary the depth of the upper lid fold and the way the lower lid meets the cheek. Compare the same person looking down and straight ahead before changing any eye size.

## Different ages and styles

![ISG Visitor 01 closes her eyes, the silver-haired cantina guest smiles and Roma blinks. Their cheeks, glasses and hair change the outlines of the faces as the camera turns.](media/face-structure-cast.webp)

- [Visitor 01](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg01) has a particularly readable plane of light below the outer eye. From below, a smooth highlight turns across her darker cheek. In profile the top lip comes to an abrupt point.
- The [cantina guest](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-cantina-guest) moves her gaze back toward the centre as the corners of her mouth lift. Her cheeks barely change at this scale. A small lift beneath the outer eye could help that smile reach the upper face.
- [Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-roma) has the clearest silhouette from the front. Her hair conceals much of the jaw in profile. On the blink, the large eyes reduce to two fine arcs. A little of Aline’s rounded lid volume could carry through closure while preserving Roma’s graphic style.

## What moves during an expression

![Five timed three-quarter portraits per person follow Jo and Leo speaking and guest A blinking.](media/face-structure-motion.webp)

The camera holds at 38°. Follow Jo’s eyelid at 2.53 s, then the exposed teeth and lower chin at 2.76 s. Leo’s moustache hides much of his upper lip. His mouth looks like it moves less, although the difference in opening is small. Using the [speech check’s middle lip points](../../../tools/check-upgrade-campus-speech.py), the gap measured **7.10 mm on Jo at 2.76 s** and **6.73 mm on Leo at 8.16 s**. Both measured zero at the start. This measures the space between the lip edges on the models, independent of head rotation.

Guest A’s eyes are shut at 8.975 s and already reopening at 9.02 s. The timing reads clearly, but the near eye loses most of its relief when shut.

**My first two tests** would be a softer chin-to-neck transition on Jo in profile and a rounded upper lid on Guest A during the blink. Recheck both at the same angles. Keep the chin width, lash contact and timing fixed so the change can be judged on its own.

## Capture notes

These 60 views come from nine animated models rendered in Chromium with WebGL, Studio lighting, the original palette and default surface detail. An orthographic camera follows the head to remove body turns. Each row has its own framing. The light stays fixed relative to the head. Cast shadows are off and a close clipping plane excludes foreground props such as Aline’s vessel and Reader B’s book. Roma uses **Idle**.

These are selected frames. They show how the surface reads at those instants. Watch the linked characters in motion to judge the transitions. The portraits use the existing performances and make no changes to the models.
