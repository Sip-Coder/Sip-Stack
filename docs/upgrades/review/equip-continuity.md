# Sip Equip during longer playback

[Review index](../REVIEW.md) · [Checks](../README.md#checks) · [Speech and gestures](equip-faces-speech.md)

In **Face**, follow [Guest A](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-34) through 2.56 seconds and [Guest B](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-35) through 7.20 seconds. The jaw can close between syllables without tipping the head. The listening tilt now eases in as the speaking turn ends. Each guest still looks down toward the cup before the neck follows.

The [tasting host](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-1) and [barista](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-25) used to run out of spontaneous blinks after about 154 and 156 seconds, respectively. Each worker now repeats a personal sequence of 48 intervals, independent of the task loop. The occasional double blinks remain.

The facial breath control used to speed up as playback continued. It now integrates slow changes in rate. At 0, 3, 5, 10 and 60 minutes, the host's one-minute samples contained 14–15 rises and the barista's contained 15. This control influences the nose, cheeks, lips and brows. The deliberate chest lift when smelling a sample has its own timing.

## What we checked

- In 24 café close-ups, Guest A's mouth closes as the head settles and Guest B lowers the gaze toward the cup before answering. Across 30 measured crossings of the old lip threshold, the largest head rotation over one millisecond fell from 1.39° to under 0.08° on A and from 1.55° to under 0.13° on B.
- Six close-ups per worker show the host blinking behind the glasses at 240.04 seconds and the barista blinking over the pitcher at 242.88 seconds. Both reopen while the hands continue the task.
- The Chromium check sampled all 125 blink schedules at 60 Hz during the first four minutes and for a minute after a one-hour seek. It also checked the actual lids and replay on these four faces. The test samples the two breath rates separately. The café guests use their own phrase timing.

The sequences still repeat. The gestures follow a recorded conversation and cannot respond to a new speaker.
