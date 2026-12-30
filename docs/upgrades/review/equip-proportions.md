# Equip body proportions

[Review index](../REVIEW.md) · [Checks and controls](../README.md#checks)

Open **Upgrade** and the body view. Compare the left People actor with the right studio copy. This pass reshapes Sip Equip staff toward adult segment ratios while each person keeps the same face, hair, hat, hands and clothes.

`docs/upgrades/body-proportions.js` was not on `main` or in an open pull request when this landed. The ratios live in `EQUIP_CANON` inside `docs/upgrades/equip-proportions.js`. After the shared helper merges, Equip should switch to those names and values.

## Measured against canon

Studio copies at rest, before this pass. Lengths are fractions of standing height unless the row is a ratio. One scene unit is treated as 1 m, so 0.36 m is 14.2 in.

| Measure | Studio before | Target used here | Studio after |
| --- | --- | --- | --- |
| Heads per height | 6.35 standing | 7.5–8 | 6.21 standing |
| Shoulder width / height | 0.213 | 0.242 | 0.219 |
| Hip-to-shoulder / height | 0.236 | 0.252 | 0.241 |
| Torso depth / height | 0.188 | slight ease | 0.192 |
| Visible neck / height | about 0.04 | a little longer | 0.051 |
| Upper arm / forearm | 1.192 | 1.10–1.20 | 1.192 |
| Thigh / shin | 1.025 | 1.22 | 1.220 |

Heads stay large because faces, hair and hats were left with their owners. The head count therefore stays below 7.5. The studio arm solve already used 0.311 and 0.261, a 1.192 ratio, so the arms were left on that solve. The legs were the clear miss: thigh and shin were almost the same length.

Sample joints after the pass, in inches:

| Appearance | Upper arm | Forearm | Thigh | Shin | Shoulder span |
| --- | --- | --- | --- | --- | --- |
| [Espresso barista](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-25) | 12.1 | 10.2 | 18.9 | 15.4 | 14.5 |
| [Tasting host](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-1) | 12.5 | 10.5 | 19.4 | 15.9 | 14.8 |
| [Grower · receiving](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-3) | 12.7 | 10.6 | 19.6 | 16.1 | 15.3 |
| [Coffee barista](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-28) | 12.4 | 10.4 | 19.2 | 15.7 | 15.9 |
| [Guest A](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-34) | 11.5 | 9.7 | 18.0 | 14.7 | 13.1 |

## What changed

`fitStaff` wraps the recorded clip on the studio copy only. Each frame scales the thigh and shin bones so the hip-to-ankle length stays put and the thigh becomes 1.22 times the shin. Standing legs are then solved by the existing studio IK. Seated guests keep the recorded ankles and rebuild the knee on the new lengths. The chest lengthens a little, the head rises for a longer neck, and shoulders move out toward the height target. Rest vertices stay in People export order, so `finish-data/equip.bin` was not regenerated.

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

On the barista, look at the side view and find the knee a little higher than before, with the pitcher still in both hands. On the tasting host, the apron and bottle stay registered while the thigh reads longer than the shin. On the grower, the crate stays between the palms and the hat stays on the same head. On Guest A, both sitters keep their feet under the chair and their cups on the table.

## Limits

These remain stylized staff. The reshape does not change skull size, hands, cloth patterns or the People comparison actor. Shoulder width moved partway toward 0.242 of height so the shirt and sleeve seats stay closed. `tools/check-upgrade-equip-proportions.py` checks the 125 studio ratios and confirms the People legs stay at 1.025.

## Canon constants

```
headsPerHeight: 7.6
biacromialOverHeight: 0.242
biacromialOverHeadMale: 2.0
biacromialOverHeadFemale: 1.84
upperArmOverForearm: 1.192
femurOverTibia: 1.22
thighRest: 0.445
shinRest: 0.434
torsoShoulderOverHeight: 0.252
neckRise: 0.014
torsoDepthScale: 0.982
```
