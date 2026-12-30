# Hands around the campus ledgers

[Character review](../REVIEW.md) · [Checks](../README.md#checks)

Select **Upgrade** and **Hands**. On [Inés](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-33), rotate from the compass cover to the map at 1.8 seconds. The four fingers curl over the cover and the thumb rests on the map side. At [Max’s packing station](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-61), watch how the two thumbs shift as he switches between lines. [Joan](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-67), [Viktor](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-68) and [Clémence](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-83) use the same grip on their own records.

Previously the fingers ended in separate open tubes. On Max’s right hand a root protruded about 8.8 mm from the palm in a sampled pose. Each revised hand has one continuous surface. The fingers share the web, and the thumb joins through a curved pad. The grip follows the wrist as the book tilts. The original movements, printed pages and timing stay in place.

![Inés, Max and Joan at the same point in their movements. The first three rows show the prior grips and the next three show the joined hands.](media/ledger-hands.webp)

The top three rows show the previous Upgrade and the bottom three show the revised hands. Follow the outside of Max’s palm where his four fingers curl over the cover.

## What the check covers

`tools/check-upgrade-ledger-hands.py` samples 48 points around each cycle, covering 20 hands across both campuses. The only open edges were inside the wrist seam. Every sampled triangle stayed outside the rectangular envelope of the rounded case. The smallest clearance was about 0.09 mm. All five distal pads came within 0.15 mm of their respective flat faces at every sample. Returning to the start reproduced the same vertex positions.

The test checks sampled poses. The models still use a rigid book and overlapping wrist and forearm surfaces. A faint wrist seam can show at close range. The grip does not simulate paper bending or the pressure of individual pages.
