# Grip poses

[Review index](../REVIEW.md) · [Checks and controls](../README.md#checks)

The studio now shares one grip library, `grip-poses.js`. Each named hold stores its own curl for the index, middle, ring and little finger, a light ring–little coupling, and a thumb rotation at the CMC so the pad can face the opposing digits. A fit step seats every named contact on the prop surface and keeps a pad gap, so the fingertip centre stays outside the solid.

Holds, with the user-facing sizes:

| Grip | Hold | Prop size |
| --- | --- | --- |
| Wine glass by the stem | Precision pad pinch, thumb opposed | Stem diameter 0.44 in |
| Mug by the handle | Index hooked through the handle, thumb on the ridge | Handle opening 1.26 in |
| Pen | Dynamic tripod | Barrel diameter 0.31 in |
| Wine bottle | Power wrap, plus a lower pour hold | Body diameter 2.91 in |
| Phone, one hand | Fingers behind the slab, thumb on the near edge | 2.91 × 6.02 × 0.47 in |

`tools/check-upgrade-grip-poses.py` fits all six holds. Every fingertip centre sits one pad thickness off the surface, within 0.10 in, and none of the fitted contacts lie inside the prop.

## Where to look

Choose **Upgrade**, then **Idle** on the Heroes, and **Hands**.

| Study | What to inspect |
| --- | --- |
| [Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-sippy) | Idle: wine glass on the right hand and the pen on the left. The glass should stay upright. |
| [Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-roma) | Idle: mug on the right hand and the bottle on the left. |
| [Hummin](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-hummin) | Idle: phone in the right hand. The servo fingers still open on Emote. |
| [Noor](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-40) | Both tasting glasses stay on the stems. The library unclips the distal pads from the 0.44 in stem. |
| [Tess](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-73) | Phone hold at the reader. |
| [Rafi](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-74) | Bottle wrap on the aisle bottle. |
| [Émile](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-86) | Pour hold on the bottle, stem hold on the glass. |

Equip serving grips stay in `equip-grips.js`, which now calls `equip-hand-fit.js` for finger length. This revision does not edit those Equip files. Campus finger lengths and the open drape pull request were left alone.

## Stills

Before is `main` before this revision. After is this revision. Heroes stills use Idle and Hands, then a close pan on the holding hand.

Sippy, wine glass:

![Sippy before](grip-poses/before-sippy.jpg)
![Sippy after](grip-poses/after-sippy.jpg)

Sippy, pen:

![Sippy pen after](grip-poses/after-pen.jpg)

Roma, mug:

![Roma before](grip-poses/before-roma.jpg)
![Roma after](grip-poses/after-roma.jpg)

Roma, bottle:

![Roma bottle after](grip-poses/after-bottle-hero.jpg)

Hummin, phone:

![Hummin before](grip-poses/before-hummin.jpg)
![Hummin after](grip-poses/after-hummin.jpg)

Campus wine stems, Noor:

![Wine before](grip-poses/before-wine.jpg)
![Wine after](grip-poses/after-wine.jpg)

Campus phone, Tess:

![Phone before](grip-poses/before-phone.jpg)
![Phone after](grip-poses/after-phone.jpg)

Campus bottle, Rafi:

![Bottle before](grip-poses/before-bottle.jpg)
![Bottle after](grip-poses/after-bottle.jpg)

## Limits

Hero hands are still one mesh per wrist. The Idle hold curls that mesh toward the library pose; it is not a full finger rig. The pen and the bottle read as wraps. The wine stem, mug handle and phone sit against the curled hand, and a fingertip can still sit beside the prop rather than close through it. Campus holds keep their existing bakers and only take the unclip pass. The break-coffee cup stays a wrap, because that student check measures the sleeve. Sources for the grasp angles are the open pages cited in the hands research: Feix GRASP taxonomy, Napier as summarised by Flatt, and the joint-range papers listed there. No paid models were used.
