# Equip body proportions

[Review index](../REVIEW.md) · [Checks and controls](../README.md#checks)

Open **Upgrade** and the body view. Compare the left People actor with the right studio copy. This pass fits Sip Equip staff toward the shared adult canon while each person keeps the same face, hair, hat, hands and clothes.

`docs/upgrades/body-proportions.js` is on open pull request [#202](https://github.com/Sip-Coder/Sip-Stack/pull/202). The ratio names and values below are copied from that helper's `BODY_CANON`. Equip should switch to the helper once it merges. This branch stays independent of that pull request.

## Measured against canon

Studio copies at rest, before this pass. Lengths are fractions of standing height unless the row is a ratio. One scene unit is treated as 1 m, so 0.36 m is 14.2 in.

| Measure | Studio before | Canon used here | Studio after |
| --- | --- | --- | --- |
| Heads per height | 6.41 standing | 7.69 (`headOverStature` 0.13) | 6.42 standing |
| Shoulder width / height | 0.216 | 0.2367 male / 0.2244 female | 0.217 |
| Hip-to-shoulder / height | 0.239 | small ease | 0.239 |
| Torso depth / height | 0.185 | recorded chest | 0.185 |
| Neck rise / height | 0.051 | 0.050 male / 0.052 female | 0.052 |
| Upper arm / forearm | 1.192 | 1.251 male / 1.29 female | 1.192 |
| Thigh / shank | 1.025 | 0.993 male / 1.026 female | 1.021 |

Heads stay large because faces, hair and hats were left with their owners. The studio arm solve stays on 0.311 and 0.261, a 1.192 ratio, because the stride and wrist checks lock those lengths. Thigh and shank on this rig are the hip-to-knee and knee-to-ankle spans, which the helper records as `thighOverShank`. Staff with a beard or moustache use the male row. The others use the female row.

Sample joints after the pass, in inches:

| Appearance | Upper arm | Forearm | Thigh | Shank | Shoulder span |
| --- | --- | --- | --- | --- | --- |
| [Espresso barista](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-25) | 12.1 | 10.2 | 17.4 | 16.9 | 14.3 |
| [Tasting host](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-1) | 12.5 | 10.5 | 17.9 | 17.4 | 14.3 |
| [Grower · receiving](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-3) | 12.7 | 10.6 | 17.8 | 18.0 | 14.6 |
| [Coffee barista](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-28) | 12.4 | 10.4 | 17.7 | 17.3 | 15.9 |
| [Guest A](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-34) | 11.5 | 9.7 | 16.5 | 16.1 | 13.1 |

## What changed

`fitStaff` wraps the recorded clip on the studio copy only. Each frame scales the thigh and shank bones so the hip-to-ankle length stays put and the thigh-to-shank ratio matches the sex row. Standing legs are then solved by the existing studio IK. Seated guests keep the recorded ankles and rebuild the knee on the new lengths. The chest rises a little, the head rises toward the neck ratio, and shoulders move out toward the height target. Rest vertices stay in People export order, so `finish-data/equip.bin` was not regenerated.

People factories, Heroes, face modules, hand modules, hair, hats and neck-seam blending were not edited. Sleeve, glove, scarf and pack work stayed with the open drape branch.

## Before and after

Each pair uses the same Upgrade camera. Left is the previous studio copy. Right is this pass.

| Appearance | Front | Side |
| --- | --- | --- |
| Espresso barista | ![Barista before front](equip-proportions/barista-before-front.jpg) ![Barista after front](equip-proportions/barista-after-front.jpg) | ![Barista before side](equip-proportions/barista-before-side.jpg) ![Barista after side](equip-proportions/barista-after-side.jpg) |
| Tasting host | ![Host before front](equip-proportions/host-before-front.jpg) ![Host after front](equip-proportions/host-after-front.jpg) | ![Host before side](equip-proportions/host-before-side.jpg) ![Host after side](equip-proportions/host-after-side.jpg) |
| Grower · receiving | ![Grower before front](equip-proportions/grower-before-front.jpg) ![Grower after front](equip-proportions/grower-after-front.jpg) | ![Grower before side](equip-proportions/grower-before-side.jpg) ![Grower after side](equip-proportions/grower-after-side.jpg) |
| Coffee barista | ![Coffee before front](equip-proportions/coffee-before-front.jpg) ![Coffee after front](equip-proportions/coffee-after-front.jpg) | ![Coffee before side](equip-proportions/coffee-before-side.jpg) ![Coffee after side](equip-proportions/coffee-after-side.jpg) |
| Guest A | ![Guest A before front](equip-proportions/guest-a-before-front.jpg) ![Guest A after front](equip-proportions/guest-a-after-front.jpg) | ![Guest A before side](equip-proportions/guest-a-before-side.jpg) ![Guest A after side](equip-proportions/guest-a-after-side.jpg) |

## What to inspect

On the barista, look at the side view and find the knee against the thigh, with the pitcher still in both hands. On the tasting host, the apron and bottle stay registered while the People actor on the left keeps the older leg lengths. On the grower, the crate stays between the palms and the hat stays on the same head. On Guest A, both sitters keep their feet under the chair and their cups on the table.

## Limits

These remain stylized staff. The fit does not change skull size, hands, cloth patterns or the People comparison actor. Shoulder width moved only partway toward the canon so the shirt, sleeve seats and satchel stay closed. `tools/check-upgrade-equip-proportions.py` checks the 125 studio ratios and confirms the People legs stay at 1.025.

## Canon constants

Copied from `BODY_CANON` on pull request #202:

```
stylization: 0.68
male.biacromialOverStature: 0.2367
male.upperOverFore: 1.251
male.thighOverShank: 0.993
male.headOverStature: 0.13
male.neckOverStature: 0.05
male.acromialOverStature: 0.8204
male.trochanterOverStature: 0.513
female.biacromialOverStature: 0.2244
female.upperOverFore: 1.29
female.thighOverShank: 1.026
female.headOverStature: 0.13
female.neckOverStature: 0.052
female.acromialOverStature: 0.8198
female.trochanterOverStature: 0.5191
thighRest: 0.445
shinRest: 0.434
studioUpperOverFore: 1.192
```
