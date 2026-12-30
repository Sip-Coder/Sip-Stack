# A backpack in motion

[Character review](../REVIEW.md) · [Museum visitors](museum-visitors.md) · [Checks](../README.md#checks)

Follow the straps over the shoulders as each visitor walks and turns. The shoulder webbing stays close to the coat. The bag and clasps move together and settle a moment after the wearer stops.

We inspected all 13 packs from the right at 0.71 seconds, from the rear at 1.27 seconds, from the left at 2.28 seconds and from a front three-quarter angle 57% of the way through the pause.

## Findings by visitor

| Visitor | Observed |
|---|---|
| [Visitor 03](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg03) | The sand cardigan's high, moving shoulder now supports both harness edges. At 6.41 s there is still a defined crease at the front of the strap.|
| [Visitor 04](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg04) | The indigo blazer previously swallowed the return at the reading elbow. At 2.28 s it dips below the arm and the paper stays in place at 8.18 s.|
| [Visitor 05](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg05) | At 1.27 s the brick trench belt and braid remain distinct from the bag. The seam above the arm still turns sharply.|
| [Visitor 06](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg06) | The brick quilt rolls under a straight rear pocket at 1.27 s. The strap and raised channel seams separate on the left side.|
| [Visitor 09](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg09) | The deep teal knit moves under the shoulder webbing. The upper straps remain paired on the shift from walking to studying the painting at 7.41 s.|
| [Visitor 14](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg14) | The clay bomber's loose sleeve now swings clear. The pack's bottom edge sits near the ribbed hem and clears it in rear view.|
| [Visitor 15](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg15) | The ochre cardigan shifts in the opposite direction. Both lower returns pass freely between the jacket and swinging sleeves.|
| [Visitor 19](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg19) | The pea coat's left elbow has space to carry the guide at 7.91 s. Side view shows the low underarm return, which is deliberately looser on this side.|
| [Visitor 20](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg20) | In rear view the sand bomber's hem no longer enters the base. At 6.50 s the wearer has turned the shoulders while the body of the bag stays rigid.|
| [Visitor 22](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg22) | The clay blazer reader has the same elbow clearance as 04. The left hand and folded paper stay together at 7.75 s.|
| [Visitor 27](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg27) | The indigo cardigan now runs below the bottom panel. At 6.49 s its shoulder line remains under the rolled leather edge.|
| [Visitor 30](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg30) | Quilted sand jacket with the greatest side travel relative to the chest. On the left side the lower strap clears the raised quilt bands.|
| [Visitor 32](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg32) | A swinging brick bomber sleeve passes beside the upper strap at 1.27 s. From the front the buckle stays aligned with the leather on the turn at 7.53 s.|

## Verification

- All 13 packs previously cut into the back. The lower strap passed through the sleeve of all three readers. On visitor 14, the piping touched the free sleeve. The final check excludes the brass that fastens to the web.
- Chromium mesh sweep used 25 walking samples and six braking or rest samples per appearance. Zero pack and strap crossings into the sampled upper body, arm and coat meshes in 403 poses. All 1,612 upper and lower strap sockets entered the real shell. Socket-to-shell span drift at most 0.0002 mm. Closest sampled center of the web over each shoulder 1.6–4.24 mm above clothing. Nearest sampled inner panel to coat 1.87–5.11 mm.
- The bottom of the pack sweeps 37.13–50.10 mm laterally and 11.51–11.87 mm vertically relative to the chest, with 3.08–3.17 mm of final vertical response when walking stops. The pack continues to follow the hip and shoulder positions as the visitor studies the work. Re-seeking the same time reproduced the same position. The greatest measured strap arc length change was 25.75 mm, down from 51.14 mm before the lower anchors followed the hips.
- In the earlier pack study, guide fit ran the existing leaflet test in Node for just these 13. It covered 26 hands including three readers over 60 poses. Peak pad gap 0.045 mm, maximum reading wrist angle 26.55°, minimum fingertip spacing 20.55 mm. Free-arm screening used 663 poses of the same group. Estimated minima were 22.93 mm at the hand, 32.07 mm at the forearm and 6.35 mm at the lower sleeve.

## Limits

This is a deterministic sprung load attached to a fitted contact envelope. Its leather shell is rigid. Strap tension, roll and stretch are approximations, and close-up strap folds still have polygonal bends. The mesh test checks discrete frames, selected surfaces and intersections in non-coplanar triangles. It cannot certify all intermediate instants or internal joins. The shoulder and rear clearances measure reference parts of those surfaces with the coat as a reference. The existing hand/forearm screening uses a 5 mm grid. These visitors do not have a hand-on-strap action.
