# Equip resting cheeks

> Archived study. The studio has [restored the earlier faces](../REVIEW.md#restored-portraits). Images and measurements below describe the experiment.

[Review index](../REVIEW.md) · [Checks and controls](../README.md#checks)

Use **Face** on the upgraded side. The coffee-room pair is [Guest A](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-34) and [Guest B](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-35). The tasting host is [shots-1](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-1). The left half of each pair is the current main build. The right half is this pass.

## What changed

On main, the lower cheek and the skin beside the mouth read as a held puff. The lips sit forward of a resting mouth, and a round blush spot sits on that lower cheek. This pass lets the lower cheek and the buccal area fall in toward the jaw, keeps the rise on the cheekbone, cuts a soft fold beside the nose, and eases the lips back. The eyes, brows and lids stay where they were.

The speech rig writes the rest points back every frame. Those rest points are refreshed after the cheek moves, so the lips do not snap forward again. At rest the mouth is not rounded. Guest A at 0.70 s is mid-phrase, so the lips are open for that line. The host and Guest B are closed at the still times.

The round blush lived in the Equip face finish, not in a shared skin module. On these three faces the warmth is smaller, quieter, and higher on the cheekbone. Other Equip faces keep the earlier spot.

The eye source points sit near the origin on their own bone. This pass leaves that bone alone. In the stills the lids stay open, the sclera stays visible, and the catchlights stay readable. The beard on Guest B and the glasses on the host stay seated. The vertex count and order did not change, so `finish-data/equip.bin` was left as it was.

## Before and after

| Shot | Pair |
| --- | --- |
| Guest A at 0.70 s | ![Guest A before and after](equip-faces-cheeks/shots-34-before-after.jpg) |
| Guest B at 1.00 s | ![Guest B before and after](equip-faces-cheeks/shots-35-before-after.jpg) |
| Tasting host at 5.00 s | ![Tasting host before and after](equip-faces-cheeks/shots-1-before-after.jpg) |

Separate stills: [Guest A before](equip-faces-cheeks/shots-34-before.jpg), [Guest A after](equip-faces-cheeks/shots-34-after.jpg), [Guest B before](equip-faces-cheeks/shots-35-before.jpg), [Guest B after](equip-faces-cheeks/shots-35-after.jpg), [host before](equip-faces-cheeks/shots-1-before.jpg), [host after](equip-faces-cheeks/shots-1-after.jpg).

## Measurements

On the facial shell at rest, the lower cheek moved back from 3.34 in to 3.15 in on the tasting host, from 3.38 in to 3.20 in on Guest A, and from 3.35 in to 3.16 in on Guest B. The cheekbone stayed near 3.41 in. The gap between the cheekbone and the lower cheek grew from about 0.07 in to about 0.24 in, so the fullness sits higher and the lower cheek falls in. The lips moved back by about 0.10 in. The barista, which was not reshaped, kept a lower cheek of 3.35 in and lips at 3.75 in.

Eye width and height matched main on all three faces.

## Against the resting reference

The after stills were compared with a private resting portrait, which was not committed. That portrait has fullness high on the cheekbone, a lower cheek that falls in toward the jaw, a soft fold beside the nose, and lips at rest rather than pressed or pushed forward.

The after stills match that structure in the same order. The cheekbone stays the forward plane, the lower cheek sits back from it, a soft shadow reads beside the nose and mouth, and the closed lips on the host and Guest B sit closer to the face than on main. The round lower-cheek blush is gone on these three faces. The characters stay stylized: the cheeks are still smoother and fuller than the photograph, the eyes stay larger, and the host keeps a slight closed smile. Guest A at 0.70 s is speaking, so the open mouth is the phrase, not a resting purse.

## Limits

At the full-body shot distance the quieter cheek is visible in profile and quieter from the front. Hands, sleeves, eye modules and shared skin modules were not edited. `portrait.js` was not edited.
