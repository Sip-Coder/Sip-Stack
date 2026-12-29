# What moves with the head

[Review index](../REVIEW.md) · [Checks and controls](../README.md)

## Watch a blink in profile

On [Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-sippy), select **Face** and slow down the motion. The eye rotates under a rounded cornea. The upper and lower lids sweep over it and meet along one edge. The lash line should remain visible with no bright pieces of the eyeball sticking through. Turn to the side as the eye reopens. The shading should flow into the cheek. The nostrils now follow the underside of the nose.

In a 256 × 256 inspection view we isolated each eyeball and used the moving lids as masks. On the previous upgrade 832 and 835 pixels of the two eye surfaces remained uncovered at maximum closure. These counts come from the isolated socket. In the full head the cheek can hide part of the defect.

| Closure | Visible pixels in first eye | Second eye |
| --- | ---: | ---: |
| Open | 17,321 | 17,321 |
| One third | 11,556 | 11,559 |
| Two thirds | 5,783 | 5,784 |
| Closed | 0 | 0 |

The closer visual check used six poses, including an oblique and a side view of the closed eye. The lower lid previously had an abrupt change of shade where it crossed the cheek. The new surface samples the face normals at those crossings. The lash line still has a simple outline. The large eyes and high brows are part of Sippy’s design.

On [Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-roma), use **Emote** to get the widest smile. Follow the tooth highlights between the narrow and wide poses. They stay tied to the head as the lips part. The darker corners and fine shading on the enamel are surface effects on both explorers. They have no individual tooth meshes or speech rig. Look under the upper lip in a side view to see the limits of this technique.

## Neck and collar

The crown, side and rear inspections use a camera moving with the head. The existing arm and eye targets stay in place. On the estate the base follows the moving shirt and the top follows the skull. The campus and museum characters use the upper rows of their existing neck mesh.

| Study | View and time | Result |
| --- | --- | --- |
| [Grape picker](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-astra01) | Side at 1.32 s, back at 2.43 s | The collar stays down while the head turns beneath the straw hat. A hand can obscure part of the collar in a front view. |
| [Terrace pourer](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-astra06) and [Barrel sampler](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-astra10) | Side at 1.32 s, back at 2.43 s | The hard edge behind the ear has disappeared in the nod. On the sampler the neck now slopes into the hairline as he leans over the barrel. |
| [Nina](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-2) and [Pia](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-6) | Front at 0.42 s, side at 1.32 s, back at 2.43 s, below at 4.19 s | Nina’s flat ledge above the shirt has gone. The ends of Pia’s braids remain distinct at the collar. At high magnification the four rings of the underlying neck still give the outline a few straight sections. |
| [Visitor 01](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg01) | Front at 0 s, profile at 5.53 s, back at 6.09 s, reading at 7.94 s | The nape follows the lowered head. At 7.94 s the stiff sweater still comes through the chin. The [subsequent fit check](gaze-and-gesture.md) covers this clothing adjustment. |

The attachment check covered 4,544 poses in 256 appearances, including both people in the paired views. The smallest estimated overlap of the top of the neck inside the head was 26.82 mm on the estate, 20.68 mm in ISG, 18.35 mm in Uni and 18.40 mm in Sip Academy. This estimate uses an inscribed radius in the face mesh. It does not test every triangle for contact. A further 776-frame check of short hair against the neck found at least 4.10 mm clearance in those samples.

The Astra builder has a conditional attachment for the upgraded portrait. For the original the same 13 actions at eight times each yielded identical mesh buffers and transforms before and after the change.

## A grip seen from below

Pause the [Cooper](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-cooper) at 0.47 s and 2.80 s. The previous thumb pointed away from the barrel and hovered 12 to 32 mm above it. The revised thumb turns in as the other fingers curl by different amounts. A view down the hoops is useful for spotting gaps.

In a 5.23 s probe at 30 Hz the signed distance of the thumb surface from the modeled wood or steel ranged from −1.8 to +4.75 mm. The greatest gaps occurred along the edge of a hoop. In a separate check across the width of the pad, all 302 sampled grips had support. The minimum estimated separation between digits was 3.18 mm. The finger shapes retain some facets and there is no continuous soft tissue simulation.
