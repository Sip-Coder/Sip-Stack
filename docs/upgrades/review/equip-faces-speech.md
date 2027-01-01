# Equip faces and speech

[Review index](../REVIEW.md) · [Checks and controls](../README.md#checks)

Use **Face** on the upgraded side. The coffee-room pair is [Guest A](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-34) and [Guest B](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-35). The tasting host is [shots-1](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-1). Step through a phrase, a listening nod and a blink.

The host and both guests use their original chin, cheek and lip shapes from `fe1bb64`. Check that the glasses stay on the bridge and that Guest B’s beard follows the jaw. The guests use the earlier lip and cheek timing. Their eyes still lead the turn of the head. The listening tilt eases in and out between turns. Blinks and breathing continue on the same clock after a pause or seek.

Run `tools/check-upgrade-equip-faces.py` against the served site to check the contours, eye openings, glasses, beard and blink replay. The espresso barista serves as the unchanged reference.

## Archived facial study

The images, clips and discussion below document a retired experiment. Each pair shows the earlier face on the left and the longer chin on the right. The current Upgrade view restored the earlier proportions and kept the motion improvements.

| Shot | Pair |
| --- | --- |
| Guest A at 0.70 s | ![Guest A before and after](equip-faces-speech/shots-34-before-after.jpg) |
| Guest B at 1.00 s | ![Guest B before and after](equip-faces-speech/shots-35-before-after.jpg) |
| Tasting host at 5.00 s | ![Tasting host before and after](equip-faces-speech/shots-1-before-after.jpg) |

Separate stills: [Guest A before](equip-faces-speech/shots-34-before.jpg), [Guest A after](equip-faces-speech/shots-34-after.jpg), [Guest B before](equip-faces-speech/shots-35-before.jpg), [Guest B after](equip-faces-speech/shots-35-after.jpg), [host before](equip-faces-speech/shots-1-before.jpg), [host after](equip-faces-speech/shots-1-after.jpg).

A short stepped clip of the coffee-room conversation: [coffee-room.mp4](equip-faces-speech/coffee-room.mp4).

## Measurements

On the facial shell, the lowest midline point in front of the face moved from 20.0 mm to 14.6 mm on the tasting host, 15.2 mm on Guest A and 14.9 mm on Guest B. The barista, which was not reshaped, stayed at 20.0 mm. All 19 beards were still found.

The mouth check sampled 1,418 café poses. The lip edge stayed within 0.160 mm of the lining. The largest lip step was 1.97 mm. The lid check covered 125 workers. The largest lid step was 1.15 mm. Café partner aim stayed within 1.18°. Head steps at 60 Hz stayed under 2.4°.

## Research items

Applied, inside the Equip face modules:

- Faces-hands item 2, in part: asymmetric blinks, irregular gaps and occasional double blinks, on the Equip blink schedule only.
- Faces-hands item 4, in part: the existing fixation holds stay, and the head now follows the café look after the eyes.
- Faces-hands item 17: a lower-third lengthening on shots 1, 34 and 35 only, after the later decision to reshape those three faces. Eye size and face width were not changed.
- Motion-life items 1 and 4: irregular asymmetric blinks, and head lag behind the gaze, for the café pair.
- Motion-life item 2: fixation holds were already in `fixate`. No new random saccade planner was added, because a pose must replay exactly when the studio seeks.

Skipped:

- Catchlights and iris parallax (faces-hands 1, 3, 14, 15) live in the eye shaders and shared eye modules.
- Tear line, lid thickness and Roma or Sippy eye rebuilds are outside the Equip face files.
- Named blendshapes, lip clearcoat and philtrum relief would change feature shape or the shared lip finish.
- Skin roughness and terminator bleed belong to the shared skin modules.
- Hands were not touched.
- Breathing with a shoulder lift needs the body rig. The Equip face files only use breath for cheek and nostril tension, so the shoulder lift was left for the body owner. The breath rate used by the face now drifts.
- Weight shift, hair springs and Hummin idle are outside this slice.
- `portrait.js` is shared with the museum and the estate. It was not edited, so those shots stay as they were.

Inspiration only, not copied and not committed: [procedural head frames](https://x.com/i/status/2137246287665782863) and [character proportion cards](https://x.com/i/status/2136808748597264818). Licenses for those posts were not verified.

## Limits

The chin change is a few millimetres. At the default portrait crop it is easier to measure than to see. The conversations are still silent. Catchlights still come from the existing eye shader.
