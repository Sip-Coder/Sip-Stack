# Body proportions

[Review index](../REVIEW.md) · [Checks and controls](../README.md)

Open **Upgrade** and **Full**, then compare the neck, the shoulder line and the limb lengths. The campus and village studio copies now follow adult segment ratios from ANSUR II, with Drillis and Contini as the joint-height cross-check. The People factories are unchanged.

## Shared canon

[`body-proportions.js`](../body-proportions.js) is a pure module. It has no three.js import and no scene side effects. Equip can import it after this change lands.

- `BODY_CANON` holds the male and female ratios, the Drillis fractions, the source list and the default stylization.
- `canonFor({sex, age})` returns one sex canon. Ages under 18 raise the head share of stature.
- `segmentLengths(stature, {sex, age})` returns head, neck, biacromial breadth, hip breadth, upper arm, forearm, thigh, shank and the joint heights, in the same unit as `stature`.
- `blendToward(current, stature, {sex, age, stylization})` mixes a measured set toward that canon.
- `mix`, `ratio` and `headsTall` are the small arithmetic helpers.

ANSUR II means, from the public male and female tables:

| Measure | Men | Women |
| --- | --- | --- |
| Stature | 69.1 in | 64.1 in |
| Biacromial breadth | 16.4 in | 14.4 in |
| Hip breadth | 13.6 in | 13.9 in |
| Upper arm | 13.2 in | 12.3 in |
| Forearm | 10.5 in | 9.5 in |
| Upper arm : forearm | 1.25 | 1.29 |
| Thigh : shank | 0.99 | 1.03 |
| Head, chin to crown | about 7.7 heads | about 7.7 heads |

Drillis and Contini give the same picture in fractions of stature: head 0.130, upper arm 0.186, forearm 0.146, thigh 0.245, shank 0.246. Winter’s joint heights put the shoulder near 0.818 of stature and the knee near 0.285.

The studio keeps part of each authored silhouette, so Pia, Fern and the cellar worker still read as themselves.

## What changed

Campus copies lengthen the neck and move shoulder breadth toward the ANSUR shoulder-to-hip relation. The face, hair and hat rise with the head. Hands, sleeves as garments, and the shared wrist solve stay on their authored contacts. Campus arm and leg lengths stay with that solver, because a post-pose elbow move pinched the seated grips.

Village copies retarget the studio rig: thigh, shank, upper arm and forearm move toward the canon, the neck opens, and shoulder breadth follows the same sex ratio. Bind vertices, skin weights and the dual-quaternion palette move with the bones, so the rake, glass and foot plant still solve.

## Stills

Same camera, front and side. The before frames are the previous Upgrade copy.

| Appearance | Front | Side |
| --- | --- | --- |
| [Pia](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-6) | ![Pia front before](media/body-proportions-pia-front-before.png) ![Pia front after](media/body-proportions-pia-front-after.png) | ![Pia side before](media/body-proportions-pia-side-before.png) ![Pia side after](media/body-proportions-pia-side-after.png) |
| [Fern](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-12) | ![Fern front before](media/body-proportions-fern-front-before.png) ![Fern front after](media/body-proportions-fern-front-after.png) | ![Fern side before](media/body-proportions-fern-side-before.png) ![Fern side after](media/body-proportions-fern-side-after.png) |
| [Cellar worker](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-cellar-worker) | ![Cellar worker front before](media/body-proportions-cellar-front-before.png) ![Cellar worker front after](media/body-proportions-cellar-front-after.png) | ![Cellar worker side before](media/body-proportions-cellar-side-before.png) ![Cellar worker side after](media/body-proportions-cellar-side-after.png) |

## Sources

- Gordon, C. C. et al. *2012 Anthropometric Survey of U.S. Army Personnel: Methods and Summary Statistics (ANSUR II)*, 2014.
- Drillis, R. and Contini, R. *Body Segment Parameters*, New York University, 1966.
- Winter, D. A. *Biomechanics and Motor Control of Human Movement*. Joint centres as fractions of stature.
- NASA *Anthropometric Source Book*, used as a cross-check on stature and segment ratios.
