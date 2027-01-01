# Sip Equip apron straps

[Review index](../REVIEW.md) · [Shoulder and sleeve fit](equip-shoulders.md) · [Checks](../README.md#checks)

Choose **Face** and orbit over the [winery host](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-1) as the bottle tips. The old square tab rose beside the neck. On the Upgrade side, each strap follows the shoulder and crosses the other strap on the way down to the belt.

The left column shows the previous Upgrade. The revised straps are on the right. Compare the shoulder beside the bottle in the lower row.

![The winery host at rest and partway through a pour, with the old projecting tab and the refitted strap](media/equip-strap-pour.webp)

| Appearance | What to watch |
| --- | --- |
| [Cooper](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-6) | Look at the chest as the mallet passes the barrel rim. The two studs sit in the brass facing, with the strap ends behind the bib. |
| [Draught server](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-10) | Orbit past the tap. The gold webbing sits along the navy shoulder and curves behind the collar. |
| [Espresso barista](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-25) | From behind, follow the crossed straps to the waistband as the arm reaches up. |
| [Milk](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-70) and [fermented dairy](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-110) hosts | Compare the blue and green straps from above. The collar remains visible beside the rolled edges. |

We compared all 27 apron wearers at the start, 17.4%, 24%, 55% and 88% of each action from the front, overhead, side, rear and front quarter respectively. The studio pass also compared the winery host at the start and 2.5 seconds into the pour.

## What we measured

Run `python tools/check-upgrade-equip-harness.py http://localhost:9000` with `docs/` served on that port. Chromium sampled 4,224 poses across the 27 uniforms, including the full wine pour, espresso and two dairy clips at 60 Hz.

* The highest shoulder sample dropped from 11.02 mm above the shirt to 4.25 mm. All 54 studs straddle the bib surface. The shallowest tuck into the bib or belt measured 1.05 mm.
* Across 55,718 rays through the crossover, the upper strap cleared the lower one by at least 0.65 mm. The largest movement relative to the chest between successive 60 Hz samples was 0.87 mm. The loops closed within 0.01 mm.

The short span from bib to shoulder bridges up to 23.45 mm of space in front of the shirt. The straps follow the jacket through skin weights. These measurements cover sampled surfaces and poses. They do not simulate leather tension or guarantee clearance from every tool.
