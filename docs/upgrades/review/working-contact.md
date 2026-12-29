# Carrying weight, walking and rowing

[Review index](../REVIEW.md) · [Reproduce the checks](../README.md#checks)

For a close comparison, select **Split**, pause at the change of direction and rotate toward the loaded arm. The figures are still stylized. Measurements refer to the rig in its own coordinate system, before framing the study on screen.

## Run with the pack

| Appearance | Close-up inspection |
| --- | --- |
| [Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-sippy) | In the early run frames the brown strap turned outward into a pair of points. Now two stitched leather strips follow the rounded yoke down to the animated waist webbing. From behind, the pack stays centered between them as the torso turns. His headphone band still crosses one shoulder in profile. |
| [Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-roma) | The low side view originally showed a strip of exposed upper arm below the raised sleeve. The longer lining bridges the narrowest part of the armhole as she swings. From above, her curls still brush the edge of the folded gold collar. The coat folds have a firm edge in profile. |

On Sippy, successive cross sections of each strap once turned through as much as 103.6° at the crest. The revised peak turn is 14.7°. The minimum strap width is 19.2 mm and the maximum radial distance from the **outside** of the leather to the underlying shoulder pad is 4.82 mm in the pattern. The rear attachments and moving lower webbing retain their original bindings.

The arm check renders the upper-arm skin or inner liner in a contrasting color. Four points in the run from five angles per explorer showed no exposed pixels in the marked regions after the sleeve fitting. This test isolates the garment geometry before the studio lighting and shoulder drape. Separate studio renders checked the visible result from the front, both sides, behind and above. Both explorers also went through five actions with 105 sampled poses each. The checks cannot rule out all intersections between overlapping fabric layers.

## Campus walks

Both campus editions use the moving thigh frames to carry the trousers through a stride. The upper sleeve no longer borrows the entire elbow bend. In 1,160 poses across 40 walkers, the two halves of the seat stayed joined. The previous gap reached 9.55 mm. Minimum separation of the rolled hem from the elbow increased from 3.73 to 20.37 mm. Knee cross-section variation stayed below 0.82%. The check also follows the feet during stance.

| Appearance | What to watch |
| --- | --- |
| [Maia](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-14) | Turn behind the apron at the start of the stride. The rear seam stays closed and the rolled sleeve leaves the flexing elbow visible. |
| [Hugo](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-15) | At weight transfer the abrupt diagonal shelf across the hip is softer. The knee holds its volume as the foot passes forward. |
| [Finn](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-16) | The book stays in place as his shoulder follows the forward step. From behind, there is no longer a pinhole at the upper trouser seam. |
| [Sylvie](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-26) | The rolled cuff travels above the elbow. There is still some faceting in the folded edge. |
| [Kit](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-28) | The jacket sleeve creases on the inside as the elbow trails the shoulder. The pack strap stays on the coat. |
| [Owen](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-79) | The long jacket holds its line down the back during the arm swing. The hem is stiffer than loose fabric. |

The front, profile, elbow and rear close-ups included stride phases 0.034, 0.324 and 0.963. The correction moves vertices on the source cut. Loose folds have no independent cloth simulation.

## [Oarsman](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-oarsman)

In the previous study the oarsman held the blades flat throughout the pull and swung the shafts through two wooden blocks. There was no water to catch the blades. The feet sat on the sloped planks without support. The knees crowded the stomach, and the legs had substantially less extension than in the revised pose.

The new fixed-seat stroke moves the hips and shoulders in advance of the grips. The longer inboard handles sweep farther out to the catch than back to the ribs. On the drive the submerged portion of each blade increases the grip pressure, expression and local wake. As the blades emerge the fingers ease pressure and the timber turns in the bearings. The hull pitches, rolls and heaves while the river stays level. The fitted foot stretcher carries an oak toe rest and two leather heel pads. The wearer stays seated on the original thwart. Only upgraded geometry is cut or reworked. The planking, oars and materials in the shared mould are left alone.

The camera tracked the hull for the following views, including close-ups of the palm, boot and blade.

- At 0.00 s the blades present their broad faces to the moving water. Pressure and finger flex rise together and the bowed ripples start where the shaft crosses the waterline.
- At 0.74 s the hands pull in by the ribs. The oars are lifting out, leaving a small wake behind the blades.
- At 1.65 s the upper body comes forward again, oars flat and clear with no new contact wake.
- At 2.51 s the outstretched hands are near the catch. The blades square and enter, while the feet and opposite thumb remain planted.

The dedicated browser test samples 211 instants at 30 Hz, with skinned finger pads sampled at every fourth frame. Across 422 blade samples, 122 have high load and 130 are fully feathered in recovery. Peak tip-center depth is 212.3 mm below the mean surface and recovery height is 239.5 mm above. The new wake origins match the measured blade centerline intersections to <0.001 mm in this frame. The elbow opens to 76.0° flexion and bends to 119.9°. Finger-pad compression is 0.14–1.58 mm against the nominal 38 mm grips, seat offset ≤2.44 mm, both soles on the platform and maximum brace mismatch 1.00 mm. The regular 14 s Village check shows 0.00 mm grip and heel drift, 20.88 mm handle clearance, 71.83 mm forearm clearance, 0.51 m/s peak wrist speed, 25.3° maximum wrist bend and 25.1° deviation.

The river uses a local, feathered water surface and analytical wake samples. These approximate pressure and recovery without solving currents or hydrodynamic drag. The timing is a repeated fixed-seat pattern. The old stylized garments and footwear remain, and the wrist still bends perceptibly near the catch.

## Sip Equip walking and load support

The upgrade covers 30 workers carrying a crate or tray and 13 visitors walking the aisle. The shoulder now rises separately from the torso as a foot swings through. Loaded shoulders brace slightly forward. The elbows turn toward the side seam and follow the wrist, while the wrist position stays fixed on the handles. A visitor with a cross-body bag carries the corresponding elbow outside the bag, with a little extra room as the arm passes the hip. The strap and buckle remain in place and the outer gusset sits flatter against the hip.

| Measurement over the full stride and two extra samples at 60 Hz | Before | Revised |
| --- | --- | --- |
| Elbow centre from the midline in the carrier’s local chest frame | 316–362 mm | 245–282 mm |
| Smallest vertical range of a shoulder in the chest frame | <0.002 mm | 4.20 mm |
| Largest wrist angle measured across this group | 10.29° | 23.04° |
| Largest joint rotation per frame, upper arm, lower arm or hand | 2.85° | 2.77° |
| Smallest clearance between sleeve or hand vertices and the satchel panel box | −37.80 mm | +6.05 mm |
| Smallest clearance between a cuff and the crate or tray box | 43.02 mm | 23.41 mm |

The visibly tucked elbows require more wrist bend. The previous arms were splayed out to keep the wrist nearly straight. The post grip and each arm segment length are preserved. The clearance test uses conservative boxes. A negative distance means a vertex entered the box. Contact with the leather itself can be shallower. Local chest distances remove each worker’s height scale. The original foot tracks, amount carried, speed and lighting remain the same.

### Timed visual comparison

I compared the upgraded rigs just before this pass and again after the changes. These images use a fixed three-light local setup and a front, three-quarter, side, high three-quarter and back view at 0%, 18%, 34.5%, 56% and 82% of the stride. Open the linked studies and turn to the side as the leading leg passes the other foot.

| Study | What changed in motion | Limitations |
| --- | --- | --- |
| [Grower · receiving](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-3), [Grower · receiving](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-40) | Growers carry grapes and leaves with elbows dropping behind the forearms, especially visible at 56%. The box and individual finger contacts hold. | The seam around the bare elbow is still visible in profile. |
| [Packing operator](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-4), [Packing operator](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-13), [Packing operator](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-21) | At 34.5% and 82%, the gold packing braces now wrap both shoulders without the prior triangular tips. The ID card sits against the right brace and the arms stay close to the load. | Braces follow a skinned shirt. The webbing does not slide under the buckle. |
| [Tasting guest](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-7), [Tasting guest](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-15), [Café customer](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-31) | The sleeve clears the satchel at passing step. At 56% the elbow opposite the bag hangs closer to the seam. | The bag still rides with the hip without independent sway. |
| [Tasting guest](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-51) | The unencumbered visitor swings the wrist nearer the jacket. | Sleeve volume remains rounded and shoulders fairly broad. |
| [Lab technician · receiving](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-48), [Lab technician · receiving](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-96) | The receiving technicians hold the tray upright and bring their elbows in. The badge follows the slope of the coat at 34.5%. | The lower coat still kicks forward as a single panel over the raised knee. |

The new test samples both centre lines on each of 15 packing uniforms. Their centres lie 2.69–5.79 mm above the underlying shirt through the shoulder and adjusters. The carried load test covers 2,024 frames, with worst fingertip gap 0.176 mm, smallest hand-to-wall clearance 8.10 mm, smallest hand-to-bracket clearance 7.24 mm, zero tray tilt and zero end-to-start drift. The full hand checks constrain the same 125 staff rigs. These checks do not prove collision-free triangles at every moment.
