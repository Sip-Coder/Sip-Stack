# Human ears

[Review index](../REVIEW.md) · [Checks and controls](../README.md#checks)

Choose **Upgrade** and **Face**, then turn to the side. Studio copies of the human cast now wear a closed pinna seated from the brow line to the base of the nose. The long axis tips back about 17 degrees, and the ear sits just behind the jaw in profile. The shell carries a helix rim, an antihelix with its fork, a concha bowl, a tragus, an antitragus and a soft lobe. Height follows the brow-to-nose span on that head. Width is about half the height. The rim stands a little off the skull.

The pinna is built in `human-ear.js` and tinted with the shared skin surface, so the ear takes the same pore and scatter response as the face. Heroes, Sip Equip, campus, Village, estate workers, ISG visitors and the Astra guides use that shell on the Upgrade copy only. Hummin is unchanged. Hair and hats stay as authored. Where a groom already covers the ear, the hair stays and the pinna sits under it without cutting through the locks. People factories and the other tabs are unchanged. Equip source vertex order is unchanged, so the finish masks were not regenerated.

## Where to look

| Character | What to inspect |
| --- | --- |
| [Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-sippy) | In **Face**, turn to the left profile. The helix should reach the brow sideburn, and the lobe should end near the base of the nose. The bowl should read as a hollow, not a flat disc. |
| [Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-roma) | Turn about 30 degrees. The hoop stays on the lobe. A full profile is mostly hair; the ear should not poke through the side locks. |
| [Espresso barista](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-25) | Turn to the side. The ear should sit under the short hair at the temple, skin-coloured, with the lobe above the jaw. |
| [Pia](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-6) | Profile under the hat brim. The braid stays clear of the ear, and the pinna follows the head through the idle. |
| [Cooper](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-cooper) | Side view while he looks down at the work. The ear should stay behind the spectacle arm and match the cheek. |
| [Grape picker](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-astra01) | The straw brim should clear the helix. |
| [Visitor 01](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg01) | The old ball ears are gone on the studio copy. The new pinna should follow the glance. |
| [Astra Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-sippy) | The guide ear should match the portrait skin and stay behind the hair. |
| [Hummin](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-hummin) | Helmet, visor and antenna stay unchanged. No human ear is added. |

## Stills

Each pair is the same portrait camera, Upgrade pane, paused. Before is `main` at `0fdf444`. After is this revision.

Sippy, left profile:

![Sippy before](ears/sippy-before.png)
![Sippy after](ears/sippy-after.png)

Roma, three-quarter so the ear and hoop stay visible under the hair:

![Roma before](ears/roma-before.png)
![Roma after](ears/roma-after.png)

Espresso barista, left profile:

![Barista before](ears/equip-before.png)
![Barista after](ears/equip-after.png)

Pia, right profile:

![Pia before](ears/campus-before.png)
![Pia after](ears/campus-after.png)

Cooper, right profile:

![Cooper before](ears/village-before.png)
![Cooper after](ears/village-after.png)

## References

Anatomy follows the public-domain plates in Henry Gray, *Anatomy of the Human Body*, 1918 (Bartleby / Internet Archive). No external mesh, scan or paid reference was used. The pinna is procedural.

## Limits

In profile the helix, inner fold and concha read on Sippy, the barista and Cooper. Roma’s authored hair still covers most of the pinna; the hoop stays on the lobe and a short length of helix shows at the temple. The barista’s hair covers the upper helix. Face shape, hair and hats are unchanged.
