# A steady face between frames

[Character review](../REVIEW.md) · [Checks](../README.md#checks) · [Hero idle](hero-idle-life.md)

In **Upgrade**, choose **People** lighting and **Face**. Pause, step once and switch playback speed from 1× to ½×. The eyelids, pupils and brows should stay exactly where they were. Step forward again to see the expression continue.

| Character | What changed | What to watch |
| --- | --- | --- |
| [Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-roma) | The lid opening is fitted as the pose is built. The old adjustment took effect one draw late. | Previously the same paused frame could change from tall oval eyes to round ones. In one repeat the eye’s vertical scale changed from 0.977 to 0.724 with no time elapsed. Watch both eyes as she starts to blink. |
| [Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-sippy) | Each animated brow now moves relative to a fixed support on the head. | The brow used to drop roughly seven pixels on a redraw in the 391 px test. Its height should now stay steady until the expression changes. |
| [Hummin](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-hummin) | The visor and the delayed head turn follow one gaze target on the action clock. The blink sequence starts afresh on replay. | Watch a glance on **Idle**, switch actions and return to **Idle**. The gaze should repeat while the head follows a fraction later. |

The first two problems were easiest to see under People lighting. A second lighting pass could hide the error by updating the face again before it reached the screen. This change preserves the existing socket proportions and brow offsets. Sippy’s eyes still look small at full-body distance.

## Timing and limits

The Chromium check uses a 391 × 312 studio. All three paused portraits matched pixel for pixel after the speed change and moved after another twelve steps. In two twelve-second runs on the same Hummin rig, all 720 pairs of gaze, blink, yaw and pitch samples matched.

The previous chest motion multiplied a changing breath rate by the entire session time. Late in a session the chest could reverse direction during a breath. Sippy and Roma now accumulate the changing rate over time. In thirty minutes of signal samples at 60 Hz, the previous intervals between rising midpoints ranged from 0.30 to 18.18 seconds. Both updated curves had 394 complete intervals, each lasting 4.00 to 5.23 seconds. These measurements cover the breathing signal. They exclude the effects of running, waving and clothing on the visible chest.

The comparison checks frame consistency and timing. It does not assess whether a given expression suits the scene or whether the face matches human proportions.
