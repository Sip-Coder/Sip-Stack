# Sip Equip knuckles in Upgrade II

[Review index](../REVIEW.md) · [Reader hands](equip-hands.md) · [Checks](../README.md#checks)

![Matched Upgrade close-ups. The top row shows a hard edge at the roots of the barista’s and host’s fingers. The bottom row shows continuous knuckles during the same grips and release.](media/equip-knuckles.webp)

The top row shows the [previous Upgrade](https://github.com/Sip-Coder/Sip-Stack/commit/f0985c2d6573c273c8ca87f423d4303101cc1122). The bottom row uses the same camera, lighting and animation times with the new joint surface. In the studio, **Original** still shows the People model.

Watch the [barista](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-26) hold the mixing rod, then the [winery host](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-1) open the hand after putting down the bottle. Previously the fingers emerged through a closed end on the palm. The palm now continues into all four moving fingers, with a shared web between each pair. The inner pad keeps the deeper profile needed for upright crate and tray handles.

This changes both hands on 123 Sip Equip performers, including gloves. The two readers retain their dedicated open hands. Thumb geometry, nails, fingertip motion, expressions and the People assets are unchanged.

## Verification

- `tools/check-upgrade-palms.py` checks the 36 points around each new join and samples eight poses for each of the 125 people. All 17,712 paired web samples matched in position and normal. The 10,000 root measurements had at least 1.36 mm of cover. The largest nail offset was 0.74 mm.
- `tools/check-upgrade-equip-touch.py` and `tools/check-upgrade-equip-service.py` cover pickup, loading and release, including the winery host, espresso barista and gongfu tea host.
- `tools/check-upgrade-cups.py`, `tools/check-upgrade-tools.py` and `tools/check-upgrade-carry.py` measure the moving grips against the props. The 60 cup sequences stayed within 0.63 mm of the required contacts over 8,880 frames. The 32 tools measured from 0.052 mm of compression to 0.455 mm of clearance over 9,440 frames. The 24 crate and six tray deliveries kept all five digits within 0.28 mm of the posts over 2,024 frames.

The tests sample contact and continuity. They cannot rule out every crease or finger overlap in a tight fist.
