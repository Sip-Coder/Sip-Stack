# Chef Leo’s spoon and the five paddle grips

[Character review](../REVIEW.md) · [Checks](../README.md#checks)

Choose **Upgrade** and **Hands**. Rotate [Chef Leo](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-0) toward the inside of his right hand as he raises the spoon. On [Aline](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-47), look along the paddle as she changes direction. Watch how the upper and lower thumbs meet the shaft.

Previously a knuckle could touch the tool while the tip floated away. At 1.82 seconds the nearest point on the last five thumb rings was about 13.5 mm from Leo’s spoon and 12 mm from Aline’s paddle. Seven triangles folded inward near each thumb base. [Nina](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-2), [Alba](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-37), [Ren](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-54) and [Marisol](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-64) had the same problem.

Each revised grip has a continuous web, a rounded thumb pad and four fingers curled to the tool’s diameter. As the paddle changes direction, the pads compress with the effort of the stroke. The arm motion, the handles and Leo’s waving hand keep their existing animation.

![The top two rows show the old spoon and paddle grips. Below, the revised hands wrap around the same handles with a connected thumb and palm.](media/tool-palms.webp)

The upper pair of rows shows the previous Upgrade and the lower pair shows the new fit. The second and third angles show the thumb side of the grip.

## Geometry checks

`tools/check-upgrade-tool-palms.py` sampled 48 poses for each of 22 hands across 12 appearances in Uni and Sip Academy. Every grip stayed connected, open only inside the wrist. The smallest shaft clearance across 2,299,968 sampled triangles was 0.047 mm. Each palm and distal pad came within 0.26 mm of the enclosing cylinder, with thumb gaps below 0.14 mm. Even allowing for the flat facets and the slight taper on Nina’s paddle, the upper bound for any pad gap was 0.33 mm. No finger sidewall folded inward. Seeking back to the start reproduced the same vertices.

The test reads the radii of the two handle rings bracketing each grip. It checks the edges and interiors of the hand triangles against the straight section of the handle. These are fitted grips sampled in motion. They do not simulate soft tissue, release or sliding. A wrist seam can still show in close-up.

The ledger, kitchen and vat regressions also cover book grips, gaze, wrist movement, reach and tool clearance. The [sample grip study](sample-palms.md) covers a separate fit for vials and narrow stems.
