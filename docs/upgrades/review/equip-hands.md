# Equip hands

[Review index](../REVIEW.md) · [Checks and controls](../README.md#checks)

Choose **Hands**, pause, and look down on the fingers. The three studies are [Reader B](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-36), the [tasting host](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-1), and the [espresso barista](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-25). The left pane is the People model after the studio hand fit. The right pane rebuilds the same joints.

## What was equal

On Reader B the exported mesh gives every finger the same 1.14 in (29.0 mm) first segment. Each root sits at the same height, the roots are an even 0.67 in (17 mm) apart, and the Upgrade rebuild reads those joints. The reading pose adds almost no curl, so both panes showed one finger repeated four times.

The coded root is neither the visible knuckle nor the finger web. On the bind hand the wrist ring is at −1.85 in (−47 mm) and the palm rim reaches +2.36 in (+60 mm). The root sits at −1.02 in (−26 mm), inside that palm, and the first bend at +0.12 in (+3 mm) is still short of the rim. The Upgrade palm ends near the roots, so that joint becomes the base of the free finger. The chain ratios below follow that reading. They are not the shorter tip-to-web ratios.

## What changed

Only the Upgrade actor gets the fitted hand. Original uses the same hand and motion as People. Relative to the middle finger, the index chain is 0.88, the ring 0.96, and the little finger 0.77. On Reader B that is about 2.40 in, 2.63 in, and 2.11 in against a 2.73 in middle finger. The knuckle line arcs, with the middle knuckle highest and the little knuckle about 0.43 in (11 mm) farther back. The fingers keep their taper, the little finger stays the thinner tube, and the thumb sits lower and turns outward.

The distal palm follows that arc so the retreated little knuckle stays covered. On the reading and conversation rest, curl increases from the index to the little finger, and the ring and little finger stay lightly linked. The fingertips then land at different depths. Held grips keep the earlier curl, with a little extra room where the shorter little finger meets the tasting glass.

`tools/check-upgrade-equip-hands.py` fits Reader B, the tasting host, the barista, and the Gongfu host. It checks the four chain ratios and that the knuckle line is no longer straight.

## Checking Original

A previous version fitted the comparison hand on both sides. It changed 240–272 vertices on each reference, with up to 14.04 mm of displacement in the rest pose. The source assets stayed intact.

`tools/check-upgrade-reference.py` now compares the hand and body in the viewer against an independent People load. Across 125 Equip humans, positions, normals, skinning attributes and local joint transforms matched at load and through three steps in Original, Split and Upgrade. The 500 comparisons check the meshes and poses. Lighting and screen resolution can still change the image.

## Before and after

| Study | Top | Curl |
| --- | --- | --- |
| Reader B | [before](equip-hands/reader-b-top-before.jpg) · [after](equip-hands/reader-b-top-after.jpg) | [before](equip-hands/reader-b-curl-before.jpg) · [after](equip-hands/reader-b-curl-after.jpg) |
| Tasting host | [before](equip-hands/tasting-host-top-before.jpg) · [after](equip-hands/tasting-host-top-after.jpg) | [before](equip-hands/tasting-host-curl-before.jpg) · [after](equip-hands/tasting-host-curl-after.jpg) |
| Espresso barista | [before](equip-hands/barista-top-before.jpg) · [after](equip-hands/barista-top-after.jpg) | [before](equip-hands/barista-curl-before.jpg) · [after](equip-hands/barista-curl-after.jpg) |

On Reader B the after stills show the middle finger longest, the ring and index shorter, and the little finger ending sooner. The curled view keeps those tips at different depths. The tasting and barista stills show the same hands on the stem, bottle, and pitcher.

## Still open

Finger widths stayed close to the sizes that keep the cup and glass contacts. A stronger difference in breadth is possible if those contacts are retuned. Campus and Village hands are outside this pass. If the little fingertip should sit nearer the ring finger’s end joint, the free-length ratio 0.72 would shorten that chain further than 0.77.
