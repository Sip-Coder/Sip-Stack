# Hummin anatomy and ears

[Review index](../REVIEW.md) · [Checks and controls](../README.md)

Open [Hummin](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-hummin). The left pane is the People build. The right pane is the revision actor, built in the studio so the People factory stays on the source rig.

## Wrist sockets

The revision actor exposes one attachment per side. These names stay fixed.

| Socket | Parent | Position | Orientation |
| --- | --- | --- | --- |
| `humminWristL` | left forearm, distal end | wrist joint | identity; `+Y` points up the forearm toward the elbow |
| `humminWristR` | right forearm, distal end | wrist joint | identity; `+Y` points up the forearm toward the elbow |

The hand mounts as a child of the socket, at the socket origin. The current source hand stays parented there as a placeholder. Socket scale is 1. Rig units use 1.078 for the 5 ft 1 in (1.55 m) standing height; the root scale converts those units to metres. Look the sockets up by name, or as `rig.humminWristL` and `rig.humminWristR`.
