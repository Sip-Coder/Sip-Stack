# Hero idle life

> Archived study. The studio has [restored the earlier faces](../REVIEW.md#restored-portraits). Images and measurements below describe the experiment.

[Review index](../REVIEW.md) · [Checks and controls](../README.md)

Open [Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-sippy), [Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-roma) and [Hummin](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-hummin). Choose **Upgrade** and **Idle**. The left still in each pair is the previous studio idle at the same clock. The right still is this pass.

![Sippy before and after](media/hero-idle-life-sippy.png)

![Roma before and after](media/hero-idle-life-roma.png)

![Hummin before and after](media/hero-idle-life-hummin.png)

Idle playback of Sippy: [mp4](media/hero-idle-life-idle.mp4) · [webm](media/hero-idle-life-idle.webm).

Roma idle, with blinks and the shoulder lift: [mp4](media/hero-idle-life-roma.mp4) · [gif](media/hero-idle-life-roma.gif).

Hummin idle sway, visor unchanged: [mp4](media/hero-idle-life-hummin.mp4) · [gif](media/hero-idle-life-hummin.gif).

![Sippy idle on a 390 by 844 phone layout](media/hero-idle-life-mobile.png)

![Sippy idle on a 768 by 1024 tablet layout](media/hero-idle-life-tablet.png)

## What changed

The studio Heroes already had uneven blinks and small saccades. At rest the chest still used one sine, the head used one idle yaw sine, and the hips used a tiny periodic sway. This pass stays on the upgraded studio copies.

- Sippy and Roma breathe with a slowly drifting rate. The chest pitch stays close to the previous amplitude, and the shoulders lift a little on the inhale. The two sides are not locked together.
- Blink timing is irregular and seeded. Occasional double blinks appear. The lid closes faster than it reopens. A blink can land on a large gaze shift or a faster head turn.
- Idle weight shifts move the pelvis a little and tilt it toward the free side. The shift is applied before the legs are solved, so the feet stay planted.
- The head drifts by a small amount and follows the idle gaze on a spring lag. The previous single-sine idle head turn is gone on these studio copies.
- Hummin keeps a slower robot sway and a servo-like head settle. The [replay check](hero-continuity.md) covers the later change that ties the visor and head to the same clock.

`prefers-reduced-motion: reduce` scales the idle amplitudes down. The studio still starts paused in that mode. Pause, single-step and replay stay functions of absolute time.

## What to inspect

Play **Idle** at ¼×. On Sippy and Roma, watch the chest and shoulders, then a blink that does not land on a fixed count. From the front, the feet should stay planted while the hips shift. On Hummin, look for the slow sway and leave the visor to the existing face check.

## Limits

These remain stylized figures. The idle layer does not add cloth simulation, finger idle or a camera look-at. Gloves, sleeves, scarves, backpacks and hands stay with the open drape work. Hummin’s visor is unchanged.

No external mesh, texture or library was added. The motion helpers are original studio code. The drifting-sine and seeded-interval ideas follow published notes on moving holds, blink kinematics and quiet standing; no third-party source was copied.

## Checks

`tools/check-upgrade-hero-life.py` plants both feet through four seconds of Idle, replays the same pose, and checks that reduced motion shrinks the hip and breath amplitudes. It also checks that `followGaze` at 300 s and 3600 s stays close to the cost at 8 s, that the pose matches the previous head-follow result, and that the studio idle overlay on the site loop stays under 2 ms at 8 s, 300 s and 3600 s. `tools/check-upgrade-heroes.py`, `tools/check-upgrade-hummin.py` and `tools/check-upgrade-hero-faces.py` still cover gait, Hummin’s bow contact and the face canon.
