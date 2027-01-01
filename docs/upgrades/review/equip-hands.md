# Equip hands

[Review index](../REVIEW.md) · [Checks and controls](../README.md#checks)

## Reading an open book

Open [Reader B](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-36) or [Reader A](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-33) and choose **Hands**. The camera looks down at the book. Pause, then rotate to page level to see how the fingertips meet the paper.

![Close-ups of Reader B above Reader A. Each row shows the previous Upgrade hand on the left and the revised hand on the right.](media/reader-hands.webp)

Each row compares two versions of Upgrade under the same light. The left column shows the previous version. The right column shows the new hand. In the live studio, the left pane still shows the original People model.

The earlier grip pulled the thumb against the palm and made the four fingertips look almost even. The open hand now has a curved knuckle line, a shorter little finger and a thumb that opens from the side of the palm. The web between each pair of fingers shares an edge with the palm. As one hand tracks the text, the outer fingers draw together and bend slightly. The other hand stays on the facing page.

## Checking the fit

- `tools/check-upgrade-reading-hands.py` samples both 7.1-second loops at 60 Hz. It checks finger order, thumb opening, fingertip support, knuckle movement and loop closure. It also checks the seams and the direction of the nail surfaces in two poses.
- `tools/check-upgrade-palms.py` checks finger roots and nail attachment across 125 Equip characters. The 59 with bare hands share the revised skin grain, folds and nail colour. The open-hand shape is specific to the two readers.
- `tools/check-upgrade-reference.py` compares Original with an independent People load. It checks positions, normals, skinning attributes and local joint transforms across 500 poses.

## Earlier grip studies

The [tasting host](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-1) and [espresso barista](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-25) keep their existing grips on the stem, bottle and pitcher. These earlier images document the first finger-length adjustment, including the reader grip that preceded the open hand.

| Study | Top | Curl |
| --- | --- | --- |
| Reader B | [before](equip-hands/reader-b-top-before.jpg) · [after](equip-hands/reader-b-top-after.jpg) | [before](equip-hands/reader-b-curl-before.jpg) · [after](equip-hands/reader-b-curl-after.jpg) |
| Tasting host | [before](equip-hands/tasting-host-top-before.jpg) · [after](equip-hands/tasting-host-top-after.jpg) | [before](equip-hands/tasting-host-curl-before.jpg) · [after](equip-hands/tasting-host-curl-after.jpg) |
| Espresso barista | [before](equip-hands/barista-top-before.jpg) · [after](equip-hands/barista-top-after.jpg) | [before](equip-hands/barista-curl-before.jpg) · [after](equip-hands/barista-curl-after.jpg) |
