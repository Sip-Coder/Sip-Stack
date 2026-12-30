# Beard edges in Astra and ISG

[Review index](../REVIEW.md) · [Checks and controls](../README.md)

In profile the Press operator’s old beard had a second rim along the jaw. Visitor 04 had a similar ridge in silver. Visitor 34’s short stubble formed a dark V under the mouth.

The six full beards now follow the jaw all the way into the sideburns. Tapered strands grow from edges of the moving face, with less pigment where hair thins on the cheek. Short stubble and moustaches use the same attachment, with the moustache sweeping away from the centre of the upper lip. The original skin and hair colours supply each cut.

![Front and profile views of the Press operator and Visitors 04, 34 and 22. Previous Upgrade on the left and revised Upgrade on the right.](media/tour-beards.webp)

Both sides show Upgrade. The left pair uses [the previous version](https://github.com/Sip-Coder/Sip-Stack/commit/35460776cf0dd3719175342a9d9f469fd1ee3678). For each person below, I compared front, three-quarter and near-profile frames at 1.54, 2.84 and 5.74 seconds respectively, with the same close camera and Studio light. The Grape picker and Barrel sampler used a closer clipping plane for foreground objects.

## Astra

| Appearance | What stood out |
| --- | --- |
| [Grape picker](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-astra01) | The short dark moustache parts at the centre. There is skin between the hairs on the cheek. |
| [Press operator](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-astra03) | The hard rim is gone in profile. Light still picks out the angle of the chin. |
| [Path walker · near](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-astra04) | The white moustache has a softer upper edge and the corners fan outward. |
| [Hall walker](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-astra07) | The smile exposes skin beneath the lower lip. Stubble follows the chin. |
| [Cellar walker](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-astra09) | The lightest growth is easiest to see under the chin at the first angle. |
| [Barrel sampler](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-astra10) | The silver beard tapers near the ear and clears the lower lip. The brightest hairs remain conspicuous in profile. |

## ISG

| Appearance | What stood out |
| --- | --- |
| [Visitor 04](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg04) | The white beard follows the jaw below the glasses and leaves the freckles visible. |
| [Visitor 06](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg06) | Ginger strands turn down the cheek without the previous orange ridge. |
| [Visitor 09](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg09) | The darker stubble thins toward the curls. The curls still have angular ends. |
| [Visitor 18](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg18) | A short dark beard follows the stronger chin. A bright patch remains at its tip in profile. |
| [Visitor 22](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg22) | The black moustache splits into two fans above the lips, with the jaw left bare. |
| [Visitor 26](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg26) | The diagonal stubble boundary below the cheekbone has softened. |
| [Visitor 31](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg31) | The copper beard fades into the cheek. The hair above the ears still has sharp corners. |
| [Visitor 32](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg32) | The warm moustache keeps a narrow centre and full cheeks on either side. |
| [Visitor 34](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg34) | The old V of colour has given way to a rounded patch of short hairs below the mouth. |

## Checks and limits

The largest colour step across adjacent rows on the sampled cheeks fell from 49.3 to 22.3, measured as the mean channel difference on a 0–255 sRGB scale. Visitor 34 dropped from 46.7 to 11.1. These are vertex colours before lighting. The posed skin grid matched the previous version for all 15 appearances at 0.39, 1.54, 2.84, 5.74 and 7.31 seconds.

`tools/check-upgrade-tour-beards.py` recovered the skin edge under each root in Chromium and followed it through 15 time samples per person, including reverse seeks. It checked 21,056 roots at high density and 13,237 at reduced density. The largest measured slip was below 0.001 mm, and the replay matched the first pose. The other 31 tour portraits did not gain facial hair. The separate fine hair and lid checks still passed.

I also checked eight three-quarter views each for the Press operator and Visitors 04 and 34 from 4.66 to 5.64 seconds, 0.14 seconds apart. The hair stayed attached through changes in pose and expression.

The root measurement tracks the middle of each tapered strip where it meets the skin. Free ends can rise away from the jaw. A few bright ends remain visible on the silver beards, and the short hairs can merge into the underlying colour at full-body scale.
