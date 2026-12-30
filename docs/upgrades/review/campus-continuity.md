# Campus motion during long sessions

[Character review](../REVIEW.md) · [Checks](../README.md#checks)

The longer a Uni or Sip Academy model played, the longer it took to calculate the next head pose. A conversation paid that cost for each participant. The head controller used to replay every tick from the start, and each tick replayed the full history of eye movements. Separately, the breathing rate could speed up, stall or run backwards as elapsed time grew.

## What to watch

In the upgraded **Face** view, follow a blink at quarter speed and then watch the first turn back to the visitor. The eyes can shift before the head starts to turn. We rendered close-ups of the upgraded rigs at five instants per performance, spanning a boundary between two blocks of head poses.

| Appearance | Seconds | Observation |
| --- | --- | --- |
| [Pia, Uni](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-6) | 179.90, 180.00, 180.10, 180.50, 181.00 | The head stays inclined under the hat while the fingers move. The lids close at the fourth sample, then open with the gaze still lowered. |
| [Chef Leo, Sip Academy](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-0) | 3599.90, 3600.00, 3600.10, 3600.50, 3601.00 | The eyes lift from the work and the head rises. The mouth opens under the moustache during the turn and closes at the last sample. |

## Timing and limits

Each of the 105 campus identities keeps one second of head motion. A seek warms the damped spring for at most eight preceding seconds. The gaps between eye shifts repeat after 320 intervals. Each shift still selects a fresh target. The secondary blink schedule repeats after 128 or 129 events, with any extra closure near an authored blink suppressed. The breath phase accumulates the changing rate continuously.

- Across 144,720 samples at 60 Hz, the largest difference in eye or head angles from the uninterrupted reference was below 0.00000000001 radians. Every identity was checked for 12 seconds. Four continued to five minutes.
- Reverse seeks to the same timestamps up to 24 hours reproduced the same values. Switching reduced motion on and back off restored the same head pose. The test also checks the smaller gaze, breathing and weight shifts and the preserved blink timing.
- In 246 full breathing intervals sampled at the start and around 3 minutes, 1 hour and 24 hours, each cycle took 4.00 to 5.09 seconds.
- On one Chromium run, eight successive motion samples, including a fresh head block, took a median of about 0.1 ms at each of 8, 180, 3,600 and 86,400 seconds. These are calculation timings on a shared test machine. Drawing, clothing and body animation take additional time.

The long timestamps were reached by seeking. The test does not establish sustained frame rates on a phone. The face proportions, mouth placement, grip and individual work routines remain separate review items.
