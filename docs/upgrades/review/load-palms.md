# Carrying crates, trays and freight

[Character review](../REVIEW.md) · [Checks](../README.md#checks)

In **Upgrade**, choose **Hands** and rotate to the inside of the grip. Follow the thumb as the load settles. The same nine roles appear in both Uni and Sip Academy.

- [Dante](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-36), Mara, Tomas and Lee carry grapes, dairy, malt and bottled stock. The fingers fit between the collars of the two upright handles. The thumbs ease up as the stand takes the weight.
- [Idris](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-87) and Giselle bring coffee and dessert to the pass. The elbows open a little so the wrists stay straighter. The grip axis now follows the vertical handle on the tray.
- [Kai](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-75) and Jo push loaded dollies. [Eli](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-82) pulls a pallet jack. The fingers follow the larger radius of the horizontal bar and the thumbs brace from underneath.

![Dante, Mara, Idris, Kai and Jo at matching moments. The lower row shows the new webbing, continuous knuckles and opposing thumbs.](media/load-palms.webp)

The upper row shows the [previous Upgrade](https://github.com/Sip-Coder/Sip-Stack/commit/30cecdbff75fc5206ab9abdaa26b7151d0a98db3). The lower row shows the new grip. At 1.82 seconds, the previous right thumb pad was 13.31 mm away from Dante’s handle, 13.30 mm from Idris’s and 10.13 mm from Kai’s. A joint closer to the wrist nearly touched each handle, masking the gap in the earlier check.

## Contact through motion

The palm, web and five fingers now form one surface. Both hands tighten under load and relax together as the load settles. The handle stays in contact throughout the cycle.

`tools/check-upgrade-load-palms.py` checks both hands at 48 points per cycle, including the repositioning and return. Each fingertip must make contact on its final five rings. The test checks every hand triangle against the cylinder, then bounds the contact gap to the actual flat facets of the handle.

| Load | Hand poses | Smallest clearance | Largest gap bound |
| --- | ---: | ---: | ---: |
| Crates | 768 | 0.071 mm | 0.335 mm |
| Trays | 384 | 0.071 mm | 0.357 mm |
| Dollies and pallet jack | 576 | 0.028 mm | 0.378 mm |

All 1,728 sampled hand poses cleared the handles. The thumb pads stayed within 0.168 mm of the nominal radius. No digit sidewall faced inward. Replaying the start produced the same hand positions. The crate, terrace and stockroom checks cover wrists, foot plants and load travel.

These are sampled grips on rigid handles. The characters keep hold of them through set-down and return. The wrist still joins the forearm at a separate seam. The two shelf workers’ bottle grips and the pouring roles are outside this pass.
