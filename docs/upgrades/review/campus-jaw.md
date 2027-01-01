# From cheekbone to chin

[Watch the comparison](faces-and-hands.html#jaw) · [Open the studio](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-47) · [Run the checks](../README.md#checks)

Watch the outside of [Leo’s](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-0) cheek at mouth height. In the earlier version, that edge stayed nearly vertical until the sharp turn at the jaw. The new contour slopes from the cheekbone to the corner of the jaw. The amount depends on the original jaw width. Leo keeps his broad chin and [Jo](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-13) keeps her narrower outline.

The clip pairs the [earlier Upgrade](https://github.com/Sip-Coder/Sip-Stack/commit/94a270b409f2e725a8e5a10e48ab4e38ae113466) with the revised performance. Both cameras follow the same points on the head. The light, time and viewing angles match across each pair. The viewer’s **Original** pane still uses the People performance.

## What moves

- During speech, the movement of the lower lip used to stop abruptly under the chin. On wide vowels a row of triangles could fold back. The movement now tapers towards the jaw hinge.
- From the side, the underside of [Aline’s](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-47) jaw rises towards the ear. The neck meets the skull behind it. The collar and head rotation still follow their existing animation.
- During a blink, a strip of skin below each lash line used to catch the key light and stay pale even with both eyes shut. The lower lid now shares part of the socket’s surface direction and receives less light just beneath the lashes.
- On the low graphics setting, watch the faint horizontal bands on Jo’s cheek as she turns. The shadow filter now interpolates adjacent samples and offsets them along the skin normal. This keeps the same 512 × 512 map. Mid and high settings keep their existing filters.

## Measurements

The [jaw check](../../../tools/check-upgrade-campus-jaw.py) compares the fitted skin with the unposed head before the actor turns. The span is the distance between the outermost points of a cross section, in millimetres. These are measurements of the individual models. They do not define ideal human proportions.

| Uni appearance | At the mouth before | At the mouth now | At the cheekbones now |
| --- | ---: | ---: | ---: |
| Chef Leo | 136.0 | 128.3 | 145.3 |
| Jo | 108.6 | 105.8 | 141.8 |
| Aline | 122.1 | 114.4 | 135.0 |

All 210 human appearances in Uni and Sip Academy ran through six poses and a return to the first pose. Across 3,638,558 sampled triangles on the lower face, none reversed direction relative to the source. The lowest normal dot product was 0.898 and the smallest triangle kept 62% of its source area. Repeating the first pose restored the same jaw coordinates. A separate check at the back of the neck found at least 13 mm of overlap inside the head on both campuses.

A matching check compared five roles on both campuses at six points each with the previous Upgrade. The sampled eyes, lip surfaces, mouth seams, nose and central chin kept their positions. The change is concentrated on the side of the face and under the jaw.

The [shadow check](../../../tools/check-upgrade-studio-shadows.py) tilts a smooth, double-sided surface under the studio key. The largest spurious drop in the red channel fell from 15 to 5 on a scale of 0–255. An object in front still casts a shadow at all four tested angles. This test uses software WebGL. Hardware and screens vary.

The [closed eyelid test](../../../tools/check-upgrade-campus-lids.py) compares the rendered lower lid with the skin behind it in the same pose. At full closure, the largest average excess in the green channel across Leo’s and Aline’s four lower lids fell from 39 levels to 13 out of 255. This isolates the lighting change. The iris, lash and contact coordinates are unchanged.

The skin still has a sculpted look. Hard side lighting can reveal the shape of the underlying mesh. The checks sample individual poses and do not measure every possible facial contact.
