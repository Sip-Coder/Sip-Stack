# Where the eyes settle

[Review index](../REVIEW.md) · [Studio checks](../README.md#checks)

Choose **Upgrade**, then **Face**. Watch a full cycle before pausing. Look for the pupils to find a moving prop, the head to follow and the face to relax on release. In **Split**, the two performances share a clock. The right side can now change its gaze, expression and timing independently of the archived left side.

## Heroes

The portrait view follows the moving eyes. On a narrow phone the offset for the controls stays constant on screen when the lens moves closer. The surrounding hair and hat may extend outside the frame. Use **Full** for a head-to-toe comparison.

| Hero | What changed |
| --- | --- |
| [Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-sippy) | In profile the former point of the nose now has a curved transition from the bridge to the underside. Both nostrils follow the new surface. The hair still breaks into distinct clumps. |
| [Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-roma) | As she blinks, the upper and lower eyelids pass over the iris. Previously the iris squashed with the narrowing opening. In a fixed close-up, the pupil measured 82 × 82 pixels open, 82 × 83 partway down and 82 × 44 as the lids covered it. Her eyes are still strongly stylized. |

## Villa Solara greetings

The two 24-second greetings keep the guides’ existing face contours, expression keys, freckles, hair, clothes, jewelry and hand performances. The studio adds movement and materials only to the upgraded faces.

| Appearance | Timed observations |
| --- | --- |
| [Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-sippy) | At 0.42 and 1.52 s the eyebrows keep matching brown pigment through the head turn. The original mirrored brow had reflected gray. The iris catches the light as he looks to the side at 5.44 s, disappears under the lashes at 7.25 s, then looks up at 9.91 s. The corners of the changing smile remain in front of the cheek at 8.20 s. His lower lip rises with the 12.67 s laugh. The unilateral wink at 16.45 s precedes a more restrained mouth at 21.69 s. |
| [Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-roma) | The visitor glance at 1.52 s leads into a profile at 2.89 s. Fine outer lashes fan from the liner at 5.555 s, rotate down at the 7.365 s blink and stay on the rolled lid. The mouth narrows at 8.20 s before a curious look at 9.91 s. At 12.67 s she smiles with both eyes closed. The wink at 16.45 s has a different lip and lid shape. In the 11.32 and 19.01 s close-ups, the loops hang from their studs while the curls remain independently posed. Hair can hide an earring from the side. |

### Motion and contact

The browser sampled 721 frames per greeting at 30 Hz, including loop endpoints. It checked both iris tracks, eyelid contact, a selection of lash roots, joined tooth and lip boundaries, the hoop attachments and five reverse seeks. For both guides, the measured edge seams and reverse-seek drift were zero. Sampled lash roots were within 0.000008 mm of the liner in local mesh coordinates. Sippy’s central mouth opening varied from 0.50 to 36.17 mm and Roma’s from 0.65 to 36.32 mm. The peak frame-to-frame change was 2.93 mm. These are head-model dimensions before placement and body scaling.

A separate sample of Roma at 5 Hz checked 48 points along each hoop against the moving curl and crown triangles. The minimum observed centerline-to-hair distance was 7.31 mm against a 2.5 mm wire radius. Each stud center was 4.09 mm from its lobe against a 4.6 mm bead radius. This is sampled clearance, with no accessory changes.

The guide expressions retain intentionally enlarged eyes and stylized proportions. They look toward an implied visitor along fixed cues. The iris is shaded on the cornea, and the smile uses a continuous enamel surface with shaded tooth boundaries. The curls remain sculpted masses. These are authored, silent greetings.

## Visitors and estate workers

The surface changes follow the facial landmarks on 46 people. The bridge and nose tip have a softer transition in profile. The lashes turn with the eyelids and the mouth opening changes under the cheeks. The rendered checks below used front, side and close views at 0, 1.32, 2.43 and 4.19 seconds. A separate frame sequence followed the blink. These close views sometimes isolate the head to see past a prop.

| Appearance | What to watch |
| --- | --- |
| [Visitor 01](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg01) | The front view shows a softer tip and two nostril shadows. The gold hoop stays below the ear as her eyes slide sideways. |
| [Visitor 17](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg17) | The mouth corners soften at rest. The long pale curls still have conspicuous ridges. |
| [Visitor 24](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg24) | He raises his gaze under the cap. The upper eyelid covers more of the white at rest. |
| [Visitor 04](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg04) | Both eyes close behind the glasses, then reopen. The beard below the moving lip remains a sculpted mass. |
| [Grape picker](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-astra01) | The brim hides his eyes from above at the low reach. From the side, his gaze follows the stem past the knuckles. |
| [Grape carrier](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-astra02) | Her cheeks lift as she parts her lips and the lashes close on the blink. |
| [Press operator](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-astra03) | The lower edge of the blue cap frames the eye sockets as he bows. The beard follows the jaw. |
| [Terrace pourer](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-astra06) | The upper lashes drop into the liner on closure. A narrow dark seam appears in the smile as the eyes reopen. |
| [Barrel sampler](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-astra10) | The side view shows a rounded nasal tip above the barrel. In front, the staves still hide much of the working expression. |

Across 5,566 frames the sampled lip and eyelid seams closed. The largest mouth opening was about 6.7 mm, with a maximum step of 1.35 mm. These are checks of selected vertices. They do not guarantee that every hair avoids every piece of eyewear.

## Sip Equip

The measurements cover the right-hand Upgrades rigs, before and after this pass. The reference is the previous 125-face build. The People models, source animation clips and left-hand Original views are unchanged. A sightline here means the midpoint of the sockets projected along the iris shader's x/y offset on a 12 mm sphere. This estimates the displayed direction of the eyes. It cannot by itself establish that the viewer reads a natural expression.

| Measure | Previous build | This pass |
| --- | --- | --- |
| Mean angle to the receiving rim while the stream runs and the eyes are visible, 12 servers | 10.217° (1,929 samples) | 0.089° (1,928 samples) |
| Largest angle across those samples | 21.603° | 0.220° |
| Open-eye samples landing on the 3 mm ink strips, two readers | 31 of 840 | 775 of 840 |
| Mean absolute difference between the two café guests' jaw morphs, aligned by half a conversation | effectively 0 | 0.109 on a 0–1 scale |

I also checked the two irises independently. Each worker’s horizontal convergence now comes from the measured distance between the irises and the live working distance. The worst measured error from either eye to the receiving rim or the touched line centre was 0.337°. The largest extra inward shift was 1.274 mm for one iris, about 6.1° on the optical sphere. This applies to the two readers and twelve pourers. The other staff keep their previous convergence rules.

The serving target comes from the highest local vertex on the receiving vessel, transformed into the moving joint frame. The bartender and tea server have very different rim heights. Each server follows the guest after the release and glances back to the source container. That guest is a fixed point across the counter. There is no second visible person in this study. General coffee and tea preparation still use the previous hand-driven focus solver.

The two readers have different line lengths, stops and paragraph rhythms. Both move from positive to negative X as viewed from behind the head. The slow neck motion follows their page, the eyes scan four rows at a time, and the return still crosses blank paper. The page uses embossed strips representing text. It does not simulate reading individual visible words. Changes to the page geometry would require updating the row positions.

The first café guest speaks in two measured phrases and replies with a single nod. The second keeps the more animated three-phrase cadence and two shorter listening nods. Each returns to the opposite pair of eyes between cup checks. A pre-speech breath lifts the brow and widens the nasal rim slightly. Load bearing and concentration subtly change the mouth corners. These beats are procedural, with no recorded speech or audio matching.

## Timed visual checks

| Appearance | Observations |
| --- | --- |
| [Tasting host](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-1) | At 1.20 s the bottle crosses the eye line from the front. The revised head turns toward the bowl under its mouth. At 5.26 s the glass remains beside the cheek as the source bottle drops. At 9.08 s the brow relaxes and the look returns to the guest. The bottle still occludes part of the face from some angles. |
| [Reader A](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-33) | At 0.08 s and 1.48 s both pupils move across the opening row. By 4.11 s the line is shorter, the neck has turned less and the eyes are lower. The steep original brow still looks stern. A camera below the chin can look into the tabletop. |
| [Reader B](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-36) | At 0.08 s, 1.56 s and 4.25 s the eyes scan the opposite page under the upper rim of the glasses. The metal frame stays seated on the cheeks. The source hairline is still sharply defined. |
| [Conversation guest A](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-34) | At 0.96 s, 2.12 s and 3.32 s the mouth opens, rounds and settles on its own cadence. The listening nod is a separate beat. |
| [Conversation guest B](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-35) | At 0.91 s and 1.78 s a small change of fixation and partial blink accompany listening. At 6.63 s the reply is under way and the lips and moustache move together. |
| [Quality technician](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-23) | At 1.34 s and 2.90 s the gloved hand and probe partially block the eyes from a frontal camera. At 4.13 s the brow loosens slightly as the instrument lifts. The operator-side indicator and liquid retain their distinct sightlines. |
| [Grower · receiving](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-27) | At 1.34 s, 2.90 s and 4.13 s the hat brim leaves the eyes visible. Look shifts settle while loaded and lip compression stays discreet under the moustache. The source beard is still stylized at this magnification. |

The materials remain stylized. The café hands, the hand guides on the book and the existing glass contacts are inherited. Photos and captured performances were not used. The animated facial reaction is more responsive, but this does not make the resulting characters photoreal.
