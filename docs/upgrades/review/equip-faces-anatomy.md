# Equip face proportions

> Archived study. The studio has [restored the earlier faces](../REVIEW.md#restored-portraits). Images and measurements below describe the experiment.

[Review index](../REVIEW.md) · [Checks and controls](../README.md#checks)

Use **Face** on the upgraded side. The coffee-room pair is [Guest A](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-34) and [Guest B](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-35). The tasting host is [shots-1](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-1). The left half of each pair is the current main build. The right half is this pass.

## What changed

The earlier chin drop was a few millimetres and was easy to miss. On these three faces the lower third is longer again, the chin comes forward, and the mouth drops part of the way so it stays near a third of the distance from the nose base to the chin. The jaw corner drops slightly. Face width, eye size, brows and the nose bridge stay where they were, so each person still reads as the same character.

The eye source points sit near the origin on their own bone. A height test alone would drag those points down with the chin and close the lids over the iris. This pass leaves that bone alone. In the stills the lids stay open, the sclera stays visible, and the catchlights stay readable, including at the shot camera distance.

The beard on Guest B and the glasses on the host are seated before the lower face moves. The pose then keeps the new rest points, so the lips and the beard follow the longer chin. The vertex count and order did not change, so `finish-data/equip.bin` was left as it was.

## Before and after

| Shot | Pair |
| --- | --- |
| Guest A at 0.70 s | ![Guest A before and after](equip-faces-anatomy/shots-34-before-after.jpg) |
| Guest B at 1.00 s | ![Guest B before and after](equip-faces-anatomy/shots-35-before-after.jpg) |
| Tasting host at 5.00 s | ![Tasting host before and after](equip-faces-anatomy/shots-1-before-after.jpg) |

Separate stills: [Guest A before](equip-faces-anatomy/shots-34-before.jpg), [Guest A after](equip-faces-anatomy/shots-34-after.jpg), [Guest B before](equip-faces-anatomy/shots-35-before.jpg), [Guest B after](equip-faces-anatomy/shots-35-after.jpg), [host before](equip-faces-anatomy/shots-1-before.jpg), [host after](equip-faces-anatomy/shots-1-after.jpg).

## Measurements

On the facial shell, the lowest midline point in front of the face moved from 0.57 in to 0.44 in on the tasting host, from 0.60 in to 0.46 in on Guest A, and from 0.59 in to 0.45 in on Guest B. The barista, which was not reshaped, stayed at 0.79 in. The chin also moved forward by about 0.14 in.

The mouth check sampled 1,418 café poses. The lip edge stayed within 0.006 in of the lining. The lid check covered 125 workers. The largest lid step was 0.045 in. Café partner aim stayed within 1.18°.

## Research items

Applied, inside the Equip face modules:

- Faces-hands item 17: a further lower-third lengthening, chin projection and mouth placement on shots 1, 34 and 35. Eye size and face width were not changed. Brows were not lowered.
- The Loomis notes in that research: mouth near one third of the nose-base-to-chin distance, and a clearer jaw corner. The face was already close to five eye-widths, so the width was left alone.

Skipped:

- Catchlights and iris parallax live in the eye shaders. Those modules were not edited. The existing catchlights were checked in the after stills and left as they are.
- Hands, sleeves and shared skin modules were not touched.
- `portrait.js` is shared with the museum and the estate. It was not edited.
- Hairline and ear height were left with the hair and ear owners. Moving them would unseat the glasses and the fringe.

Inspiration only, not copied and not committed: [procedural head frames](https://x.com/i/status/2137246287665782863) and [character proportion cards](https://x.com/i/status/2136808748597264818). Licenses for those posts were not verified.

## Limits

The faces stay stylized. The eyes are still larger than a strict anatomical drawing. The conversations are still silent. At the full-body shot distance the longer chin is visible in profile and quieter from the front.
