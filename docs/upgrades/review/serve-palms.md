# Pouring hands and the cellar spout

[Character review](../REVIEW.md) · [Workshop actions](campus-workshops.md) · [Measured pours](campus-deliveries.md)

Watch [Émile at Sip Academy](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-86) from the bottle side. The first four fingers used to emerge from separate tubes in a flat palm. They now share a web that moves with the knuckles. Watch the little finger curl farther than the index finger when the hand lets go. Esme, Noa, Remy and Émile use this release on both hands. [Enzo at Uni](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-39) keeps both handles gripped throughout the cycle.

![Matched renders of Émile’s released hand, Enzo holding the copper pot and the wine passing through the funnel](media/serve-palms.webp)

The top row shows Upgrade II at `30cecdb`. The bottom row uses the same camera, light and time. Enzo’s old wine stream appeared all at once and stopped 58 mm above the narrow throat. Look down into the filter around 3.3 seconds. The new stream follows the moving lip, narrows as it accelerates and continues through the throat. Around 5 seconds the last wine falls away from the pot as it tips back.

## Verification in Chromium

Run against a local server rooted at `docs`.

```sh
CHROME=/usr/bin/chromium python tools/check-upgrade-serve-palms.py http://127.0.0.1:8402
CHROME=/usr/bin/chromium python tools/check-upgrade-campus-pours.py http://127.0.0.1:8402
CHROME=/usr/bin/chromium python tools/check-upgrade-campus-cellar.py http://127.0.0.1:8402
```

- Across Uni and Sip Academy, 20 hands over 2,078 sampled poses had closed finger joins and unit normals at the web. The smallest triangle touching a finger root measured 2.14 mm². A seek back to the start reproduced the same root positions.
- At 48 samples per second, the two Enzo performances yielded 244 frames of visible flow. The stream stayed at least 1.44 mm inside the filter profile. Its first arrival and detached tail were checked independently of the hand motion.
- The existing tests check wrist angles, grip contact, gaze, measured volumes and clearance at the receiving vessels. The four measured pours keep their existing liquid model.

This pass covers the five pouring roles in each edition on the Upgrade side. It leaves thumbs on their fitted paths. The stream follows a gravity model without splashes or liquid accumulating in the barrel. The sampled measurements cannot rule out every intersection between frames.
