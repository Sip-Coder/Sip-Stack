# Tess pays by phone

[Review index](../REVIEW.md) · [Watch the reach from two angles](media/campus-mobile.mp4) · [Checks](../README.md#checks)

Open [Tess at Uni](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-73) or [Ben at Sip Academy](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-72). In **Upgrade**, watch Tess turn her phone to read it. Her thumb slides across the glass while her other four fingers hold the back. She tilts the top of the phone towards the payment reader, leaving room for her knuckles below it.

![Tess holding the phone at rest, checking the wallet and reaching the reader. The previous grip is above the revised grip.](media/campus-mobile.webp)

The two rows show the same times and camera angles on [the previous Upgrade](https://github.com/Sip-Coder/Sip-Stack/commit/b72992397fed7c57d02e6b6932c2950b98a037d4) and the revised one. The four-second video follows the revised hand at 24 frames per second from two sides of the counter.

## Contact checks

Part of a finger near the palm touched the phone, so the old distance check passed even when the pads floated 3.6 to 6.5 mm above the case. The [mobile test](../../../tools/check-upgrade-campus-mobile.py) measures each distal pad separately and checks whole triangles against both the glass and case. It also tests for inward-facing finger surfaces and exposed roots.

Across both sides of the transaction on both campuses, all five pads came within 0.14 mm of the intended surface. The thumb travelled 14.5 mm relative to the phone. Drift at the rear fingers was under 0.001 mm. The sampled poses had no detected cuts, flipped finger triangles or exposed roots. Seeking back to the start reproduced the grip.

The [checkout test](../../../tools/check-upgrade-campus-checkout.py) follows the reach at 16 frames per second. The knuckles cleared the front of the reader by at least 6 mm. The wrist turned with the phone and the antenna stayed within 25 mm of its target during the tap.

The thumb and palm still overlap under blended shading, and the fingertips have nine sides in close view. The pads follow a fitted pose without simulating the compression of skin. The Original and People views keep their source motion.
