# Looking up before the reply

[Studio](https://sip-coder.github.io/Sip-Stack/#upgrades) · [Review index](../REVIEW.md) · [Motion check](../../../tools/check-upgrade-equip-turn.py)

Use **Face** on [Guest B](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-35). At 2.98 s he looks down at the cup. At 4.08 s he meets A’s eyes just as his mouth starts to open. In **Full**, follow his raised hand at 6.40 s, his chin dip at 6.48 s and A’s answering nod at 6.85 s.

On [Guest A](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-34), watch the blink during the downward glance at 9.02 s. By 9.96 s her gaze has returned to B while her chin is still rising. She dips her chin at 11.50 s after the hand rises, then tilts her head as she continues across the loop at 1.22 s.

![Matched café close-ups of both guests glancing down, looking back at the other guest and speaking. The upper row is the earlier animation.](media/equip-turn.webp)

Both rows use the same lights, portrait angles and times. In the upper row, from `ee85362`, the eyes stuck at their movement limits while the head caught up. The revised guests turn along an arc between viewing directions. They adjust the angle between the eyes separately as the viewing distance changes. Each guest now has a different pause and a small head movement timed to the existing hand gesture.

## What the check measures

The Chromium check follows both guests at 60 Hz over 11.8 seconds. It measures gaze against the coffee surface and the partner’s moving eye line, and compares the head, eye, speech and hand controls at 178 reverse seeks after switching the selected guest.

| First loop | Guest A | Guest B |
|---|---:|---:|
| Frames touching an eye movement limit, before → after | 32 → 0 | 36 → 0 |
| Largest gaze error while speaking, before → after | 1.17° → 1.17° | 10.01° → 1.18° |
| Eye contact relative to first visible reply, before → after | 17 ms early → 183 ms early | 133 ms late → 100 ms early |
| Time from raised hand to chin dip | 150 ms | 83 ms |

The sightline comes from the iris shader’s 12 mm eye model. Eye contact means the center ray is within 1.5° of the partner’s eye line. Blinks are excluded from the speaking accuracy measurement. A separate comparison at 710 ticks per guest found no change to the smile, brow and jaw controls or the height of either hand. The restored face shapes and props are unchanged. The conversation remains silent and repeats. At high zoom a small triangle of skin is still visible below B’s collar.
