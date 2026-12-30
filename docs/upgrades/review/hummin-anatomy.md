# Hummin anatomy and ears

[Review index](../REVIEW.md) · [Checks and controls](../README.md)

Open [Hummin](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-hummin). The left pane is the People build. The right pane is the revision actor, built in the studio so the People factory stays on the source rig.

## Wrist sockets

The revision actor exposes one attachment per side. These names stay fixed.

| Socket | Parent | Position | Orientation |
| --- | --- | --- | --- |
| `humminWristL` | left forearm, distal end | wrist joint | identity; `+Y` points up the forearm toward the elbow |
| `humminWristR` | right forearm, distal end | wrist joint | identity; `+Y` points up the forearm toward the elbow |

The hand mounts as a child of the socket, at the socket origin. The current source hand stays parented there as a placeholder. Socket scale is 1. Rig units use 1.078 for the 5 ft 1 in (1.55 m) standing height; the root scale converts those units to metres. Look the sockets up by name, or as `rig.humminWristL` and `rig.humminWristR`. Swarm M attaches replacement hands to these sockets. Do not rename them.

## What changed

The studio Hummin stands 5 ft 1.1 in (1.552 m), shorter than Roma at 5 ft 7.1 in and Sippy at 5 ft 11.0 in. The People figure is unchanged at 6 ft 0.8 in.

On the revision, the upper arm is 0.100 of height and the forearm is 0.126, so the forearm is the longer segment. The shin is 0.133 of height, the knee sits near 0.243, and the ankle sits near 0.110. The boots are wider and longer than the source boots. Mid-limb widths follow the anatomy sheet: upper arm about 0.080, forearm about 0.065, thigh about 0.110, shin about 0.125.

The ears are flat pucks. Each housing is 0.60 of head height, centered on the eye line and set about 0.30 of head depth behind the dome midline. The outer face stands about 0.16 of head height proud of the shell. The face has a painted rim, a recessed cyan ring, and a dark center. The ring uses the existing cyan ear material.

The scarf and apron follow the lowered hip. The grape bib, straps, belt and pouches stay on the same character. Hands are the source placeholders.

![People Hummin, front](media/hummin-anatomy-before-front.png)

![Studio Hummin, front](media/hummin-anatomy-after-front.png)

![People Hummin, side](media/hummin-anatomy-before-side.png)

![Studio Hummin, side](media/hummin-anatomy-after-side.png)

![Studio Hummin, back](media/hummin-anatomy-after-back.png)

![Studio Hummin beside Roma and Sippy](media/hummin-anatomy-lineup.png)

![Ear puck beside the earlier helmet detail](media/hummin-anatomy-ear-compare.png)

## Checks

`tools/check-upgrade-hummin-anatomy.py` measures standing height, the upper-arm and forearm ratios, the shin, the ear diameter and protrusion, and the wrist sockets. `tools/check-upgrade-hummin.py` still checks the bow contact and the finger hinges. The placeholder hand is eased back along the socket during the bow so it stays within the contact window. The hand mesh is unchanged.

The studio idle keeps the existing arm ease, so the revision stands with the elbows slightly bent. Close inspection still shows the boot shells as separate armor pieces, and the placeholder fingers stay shorter than the sheet hand.
