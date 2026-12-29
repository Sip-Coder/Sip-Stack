# Moving seams and facial detail

[Review index](../REVIEW.md) · [Checks and controls](../README.md)

Turn the upgraded figure as the action plays, then pause and step through a change of direction. **Face** and **Hands** are especially useful here. The observations compare two revisions of the right-hand figure. The left pane still shows the original source.

## The jaw, cheeks and ear

On [Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-sippy) the back of the ear used to show separate rounded ends. In profile the rim now curls into the lobe around a recessed centre. On [Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-roma) the near ear is largely covered by hair. Look below the curls for the gold post and hoop. From just behind the cheek the nose used to end in a sharp tip with nostril marks projecting past its outline. The revised tip rounds over into the upper lip. Both nostrils sit on that surface.

With **Emote** selected, watch the chin under the mouth. The upper cheek rises as the lip corners lift. The jaw swings down and back when the mouth opens. In this pass the teeth still read as a continuous strip. [The following study](turns-and-blinks.md) adds enamel shading and tests eyelid coverage.

The jaw check samples 378 frames per figure across Emote, Run and Jump at 60 Hz. These measurements use each head’s local coordinates before the rig scales it to the actor. Peak chin travel is about 0.0030 units for Sippy and 0.0038 for Roma. Maximum sampled travel in one frame is under 0.001 units. The largest sampled gap at the outside of the lip is under 0.00015 units. The ear check samples 132 poses per figure. Roma’s gold posts remain within 0.00047 units of the lobes, less than one sixth of the post radius.

## Hair in motion

The close views at 0, 1.32, 2.43 and 4.19 seconds include a front, profile, back and partial crown angle. For pairs the inspection camera isolates one head. In the studio the two figures remain together.

| Figures | What to look for |
| --- | --- |
| [Fern](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-12), [Inés](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-33), [Chef Leo](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-0) | Fine strands pick up light through Fern’s turn. Inés’s fringe clears her glasses but has a heavy outer edge. Leo has short silver roots below the toque. |
| [Mira](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-31), [Pia](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-6), [Max](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-61) | Mira’s shorter curls group together below the hat. Pia’s braids stay distinct at the back, including the blue clasps. Max’s diagonal braid texture is visible through the opening in the cap when he nods. |
| [Visitor 01](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg01), [Visitor 08](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg08), [Visitor 25](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg25) | A soft fringe above the temples and beside the bun on 01. A darker nape against the scarf on 08. The individual coils on 25 still have sharp outer corners in a tight crop. |
| [Grape picker](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-astra01), [Terrace pourer](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-astra06), [Barrel sampler](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-astra10) | The picker now has a visible short cut beneath the hat. The pourer’s high ponytail clears her earrings. Silver strands catch the light on the sampler’s crown. A profile angle reveals a remaining issue where the neck meets the skull during a deep nod. |

Across 256 appearances, including 28 paired views, the attachment check covered 284 heads. It sampled 7,668 root positions against the moving hair surfaces and found no drift after replay. Individual strands follow their parent locks. The large underlying locks remain visible in silhouette.

## Coats and elbows

These are the frames from a step or lift at 0%, 25%, 40.5%, 69% and 92% of each cycle. The middle frames show both sides. Each pair of links opens a different appearance of the same role.

| Figures | What to look for |
| --- | --- |
| [Grower · receiving](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-3) and [Grower · receiving](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-88) | The transverse line on the forearm is gone. Skin continues under the rolled cuff as the grip moves. The old cuff still has a faceted edge. |
| [Grower · intake](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-37) and [Grower · intake](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-117) | At full flex the inner arm compresses and the back of the elbow forms one curve. |
| [Lab technician · receiving](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-48) and [Lab technician · receiving](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-56) | In profile the patch pockets follow the coat. At 40.5% of the step the near knee pushes up its own side. The fold over the knee is still prominent. |
| [Lab technician · receiving](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-96) and [Lab technician · receiving](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-104) | The tray stays level as the hem and pocket trims move. The rear hem stays low when the front lifts. |

The four lab coats used to rise as much as 144 mm in the centre. The maximum is now 22.3 mm rounded up. The minimum sampled thigh clearance changed from −2.79 mm to +7.74 mm. The closest sampled patch pocket was 1.07 mm from the fabric. The fabric grain now stays with the cloth. Two apron wearers retain their own cut.

Across the four coats and 18 growers the check covers 3,566 frames. The added elbow rings maintain their order under load. The narrowest sampled interval is 0.30 mm. This is a geometric approximation of flexion. Vertex and edge samples cannot exclude every possible intersection between samples.

## The Village at hand distance

The wrist camera looks at both sides of a hand during a gesture. It crops some scenery and props. In the studio, turn to the far side to see behind the handle or rail.

| Figure | Seconds | What to inspect | Limit |
| --- | --- | --- | --- |
| [Harvester](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-harvester) | 0.68, 9.20, with 1.10 and 2.00 at rest | Each fingertip now curves around the basket handle. The thumb no longer cuts through the middle finger when pinching grapes. The picking hand opens as the cluster drops and stays open while withdrawing. | The grapes move as a bunch. There is no separate skin or berry indentation. |
| [Porter](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-porter) | 0.89, 1.35 | The upper and lower pads of each hand remain on the narrow handles. The short little finger formerly cut through and the index floated above. The two hands now change pressure on opposite steps. | The opaque case hides the inside of the hand in palm views. The gap check uses the actual vertices in each handle’s frame. |
| [Cantina host](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-taster) | 0.49, 2.68 | The ring and little fingers stay apart as the stem turns. The free thumb rests against the side of the hand, and the raised nails follow the curved fingers. | At peak grip there is still about 1.1 mm of permitted thumb and middle finger pad compression in the capsule estimate. |
| [Cellar worker](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-cellar-worker) | 0.72, 1.86 | The nails sit flush on the return and both sets of knuckles flex around the shaft. The palm surface has warmer creases. | Existing shaft and vat performance is retained. The hand surface does not deform against individual wood fibers. |
| [Stair walker](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-stair-walker) | 0.74 uphill, 63.60 downhill | The brass passes diagonally across the palm with the thumb opposed and the index opening for descent. The hand moves up and across before taking weight. The post sits beneath the inner edge, leaving a clear route for the fingers. | The ring and little fingers trail during a slide. Watch the thumb lead on release. |
| [Oarsman](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-oarsman) | 0.02, 2.41 | Both thumbs oppose the fingers behind the grips. New nails and knuckle shading ride the existing feather and draw without changing the oar angles or work cycle. | Handle deformation under pressure is not simulated. |
| [Cantina guest](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-cantina-guest) | 0.94, 2.44 | The thumb now sits off the heel of the palm with a visible web at its base while the fingers uncurl. Changes in knuckle tone follow the gesture. | At this high magnification the connected shapes still have a sculpted seam. |
| [Cantina neighbors](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-talk) | 0.82, 3.77 | Both relaxed and gesturing fingers taper at the nail and clear one another. The thumb folds independently as the speaker lowers the wrist. | Palm creases are procedural. The model has no unique fingerprints. |
| [Pier hand](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-pier-hand) | 1.04, 4.13 | The open hail and relaxed gesture have separate thumb and finger arcs. The web connection reads particularly well against the brighter rim light. | The watch and hand retain the source proportions. |
| [Terrace taster](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-terrace-taster) | 0.75, 2.61 | The little finger clears the ring finger better without shifting the stem or glass. Contact on the lower lip and level liquid are maintained in the tasting cycle. | The limit on grip compression is the same as the Cantina host. |
| [Cooper](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-cooper) | 0.47, 2.80 | The splayed thumb now has a soft web instead of a narrow first segment. The nails and cuticles sit closer to the distal phalanges. Both hands retain stave and hoop contact. | Several fingers remain too straight together and the thumb angle is stiff. |

The basket’s little finger used to penetrate the handle by 9.9 mm. On the case the little finger penetrated by 8.1 mm while each index finger hovered about 2.5 mm away. The revised basket pads sit 0.13–1.70 mm inside the handle and the case pads 0.40–1.48 mm inside. These small overlaps stand in for compression. The deepest measured overlap of adjacent pads on the two wine grips is 1.13 mm. The models have no pressure-sensitive soft tissue.

A further stair check sampled 12 intervals over 115 seconds at 30 Hz. The largest wrist bend was 28.6° and the largest lateral deviation was 25.3°. The hand cleared the posts in those intervals. The largest measured overlap with the rail was 1.70 mm.

Turn the Oarsman towards the bow and look down from above. The two sides of the planking meet at the stems. The floorboards used to stick through and leave water visible inside the bow. The narrower boards and closed ends keep that seam covered in the inspected view.
