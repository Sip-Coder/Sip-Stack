# Stocking bottles

[Character review](../REVIEW.md) · [Checks](../README.md#checks)

In **Upgrade**, select **Hands**. Watch [Rafi in Uni](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-74) lift the Cabernet or [Ada in Sip Academy](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-76) return the vodka to the cart. Look down from above to see the thumb oppose the fingers. Turn to the back of the hand to follow the knuckles as the fingers relax.

![Matching views of Rafi and Ada. The upper row shows the previous flat knuckle edge and thumb seam. The lower row shows the continuous web, wrapped thumb and opening fingertips.](media/shelf-grips.webp)

At 1.82 seconds in the [previous Upgrade](https://github.com/Sip-Coder/Sip-Stack/commit/94a270b409f2e725a8e5a10e48ab4e38ae113466), eight triangles on Rafi’s thumb and eleven on Ada’s faced inward. At 9.2% of either cycle the bottle had already lifted, yet the finger pads were still 2.79 mm from the label radius and the thumb pad was 2.08 mm away.

The palm and five digits now share one surface. Both workers close their fingers before lifting and keep them closed until the shelf or cart supports the bottle. The fingertips ease away at different times while the palm stays close. The elbow follows the lifted bottle and lowers with it on the return.

## Motion checks

`tools/check-upgrade-shelf-grips.py` sampled both roles in Uni and Sip Academy at 24 samples per second or finer. The gap bound includes the flat facets of the printed label. Each digit must reach the band with its last five rings.

| Role across both campuses | Poses | Airborne | Minimum clearance | Largest loaded gap bound | Peak wrist bend |
| --- | ---: | ---: | ---: | ---: | ---: |
| Rafi | 468 | 310 | 0.039 mm | 0.377 mm | 29.21° |
| Ada | 510 | 338 | 0.063 mm | 0.377 mm | 29.19° |

All 2,130,084 sampled hand triangles cleared the bottle. No finger sidewalls faced inward. The direction change between adjacent thumb sections peaked at 15.95° or less. This measures local sharpness along the thumb, distinct from the wrist angle. The hand returned to the same positions after a backward seek. Additional checks at eight stages per cycle found no crossing hand surfaces. The stockroom test covers shelf clearance, label facing and travel.

These are fitted grips around rigid glass. The workers keep a hand on the bottle between lifts. The wrist still meets the forearm at a separate seam.
