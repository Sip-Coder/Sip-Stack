# Sleeves and hair in motion

[Review index](../REVIEW.md) · [Checks and controls](../README.md)

## Follow the shoulder

Watch [Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-sippy) raise his wrist in **Emote**, then look from behind during **Walk**. In the earlier version, the sleeve rotated away from the front of the vest as the elbow came up. A small piece of the sweatshirt came through the vest below the other arm. Both sides now have a continuous join around the armhole. The seam follows the moving cloth and the grape embroidery sits closer to the surface.

The final side views show both sleeve caps following the arms. A sewn ridge remains visible across the shoulder. At extreme elevation the elbow fold looks angular. The small discs in front of the straps are the padded earcups. Turn toward the front to see the dark band running up to the neck.

- In 105 poses, the two sides of the new shared seam agreed within 0.00001 mm in the rig. The distance from each crest centre to its sleeve fell from 4.14 mm to at most 1.14 mm.
- A diagnostic render coloured only the hidden layers. Across 60 sampled views the lining stayed out of sight. The test also checked [Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-roma) for visible lining through her jacket.
- The strap and dial still follow the forearm. The chin cleared the rim during the watch check by at least 2.08 mm at the sampled points.

## Follow the hairline

Use **Face** and orbit from the front to a rear three-quarter view. The original hair asset supplies the silhouette and moving locks. The study smooths abrupt changes in the curves and uses highlights that follow the strands. Fine tapered wisps sit on the raised edges of the hairline.

| Study | Close views | What remains |
| --- | --- | --- |
| [Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-sippy) | In **Emote** at 0.28 and 0.63 s the fringe breaks into smaller sections and casts a softer edge across the forehead. On the walking profile at 0.38 s, the highlights change along the sweep above the ear. | The cut across the back still ends in distinct points. |
| [Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-roma) | From the side during **Walk**, the front curls sit under the red band. At 0.83 s during **Run**, the repeated bright lines are softer around the back. Look above the brow at 0.15 s during **Idle**. | Some stray strands cross the edge of the band. The tightest curls still have sharp bends. |

The paired review used matched angles and action times. Secondary motion was reduced for the earlier version and enabled for the later version, so some tip positions differ. The separate motion check ran with secondary movement enabled for both characters. It sampled 48 poses each across Walk, Run, Emote and Roll. The 488 and 308 new strand roots stayed within 0.00002 mm of their selected anchors in head coordinates. Three moving sections on Sippy and eight on Roma kept their animation. One additional draw per head renders the wisps. The test checks root attachment, source geometry and disposal. It does not simulate collisions between individual hairs.
