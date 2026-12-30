# Strand shading and a softer hairline

[Review index](../REVIEW.md) · [Checks and controls](../README.md)

Choose **Upgrade** and **Face**, then zoom until the forehead fills the view. The earlier studio hair kept a hard sculpted edge. Highlights followed the surface normal, so a turn of the head slid a broad sheen across the mass. The revised hair uses a strand tangent: a narrow primary highlight and a wider, hair-tinted secondary highlight stay aligned with the fibres as the head turns. Short baby hairs and a few flyaways break the hairline. Density falls toward the tips, so the edge reads softer up close and stays within the stylized portrait at normal distance.

The Astra guides had sculpted hair and no fine-strand pass. Their hair materials are cloned before shading, so the face and clothes keep the shared guide material. Hummin has no hair and grows no fibres.

## Where to look

| Character | What to inspect |
| --- | --- |
| [Astra Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-sippy) | Zoom on the forehead. The earlier edge was a clean sculpted rim. Short hairs now fall onto the skin, and a few crown strands lift away from the mass. At portrait distance the fringe stays quiet. |
| [Astra Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-roma) | Check the lower curls and the hairline under the scarf. Loose tips carry short wisps. The face should stay the same colour as Original. |
| [Heroes Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-sippy) | In **Face**, follow the baby hairs across the forehead and the strand streaks in the swept hair. The loose fibres stay brown. |
| [ISG Visitor 04](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg04) | The blonde bob already had strands. Look for flyaways at the crown, an uneven fringe, and the grey beard fibres. |
| [Cellar worker, processing](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-2) | From above, the combed hair shows separate strands, flyaways at the crown, and baby hairs along the forehead. |
| [Cantina guest](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-cantina-guest) | Turn to the profile. The grey bun keeps its shape, with strand grooves and a few loose ends at the nape. |
| [Hummin](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-hummin) | Confirm the robot still has no hair fibres and the greeting is unchanged. |

## Stills

Each pair is the same framing. Before is the studio build on `main`. After is this revision.

Astra Sippy, previously without a strand pass:

![Astra Sippy before](astra-sippy-before.jpg)
![Astra Sippy after](astra-sippy-after.jpg)

Hairline close-up, Astra Sippy:

![Astra Sippy hairline before](astra-sippy-hairline-before.jpg)
![Astra Sippy hairline after](astra-sippy-hairline-after.jpg)

Astra Roma:

![Astra Roma before](astra-roma-before.jpg)
![Astra Roma after](astra-roma-after.jpg)

Heroes Sippy:

![Heroes Sippy before](heroes-sippy-before.jpg)
![Heroes Sippy after](heroes-sippy-after.jpg)

Heroes Sippy, hairline close-up:

![Heroes Sippy hairline before](heroes-sippy-hairline-before.jpg)
![Heroes Sippy hairline after](heroes-sippy-hairline-after.jpg)

ISG Visitor 04:

![ISG visitor before](isg-visitor-before.jpg)
![ISG visitor after](isg-visitor-after.jpg)

ISG Visitor 04, hairline close-up:

![ISG visitor hairline before](isg-visitor-hairline-before.jpg)
![ISG visitor hairline after](isg-visitor-hairline-after.jpg)

Cellar worker:

![Cellar worker before](equip-cellar-before.jpg)
![Cellar worker after](equip-cellar-after.jpg)

Cellar worker, hairline close-up:

![Cellar worker hairline before](equip-cellar-hairline-before.jpg)
![Cellar worker hairline after](equip-cellar-hairline-after.jpg)

Cantina guest, profile:

![Cantina guest before](village-cantina-before.jpg)
![Cantina guest after](village-cantina-after.jpg)

## What was measured

- Fine campus hair, 256 appearances: largest root slip 0.000004 in, replay difference 0, largest hair buffer 27,398 vertices, span 1.239.
- Campus groom: 44 beards, 62 moustache sets, 74 temple curls, 12,936 section checks, replay 0, same 27,398 vertex budget.
- Heroes hairline fibres: Sippy 544 roots, peak lift 0.134 in, slip 0.0000005 in. Roma 340 roots, peak lift 0.165 in, slip 0.0000005 in.
- Guide fibres on the high tier: Astra Sippy 12,476 vertices, Astra Roma 13,120. With a coarse pointer the same Sippy guide drops to 2,992 vertices. Heroes loose fibres drop from 8,134 to 6,790. Hummin reports 0 guide fibres, and the guide face material is not fibre-shaded.
- The studio layout was checked at 390×844, 768×1024 and 1280×800.

Coarse pointers and devices reporting 4 GB of memory or less keep the fibre shading and grow fewer strands. Hair modules load with the selected studio entry only. People and the other tabs are unchanged.

## Limits

The hair is still a stylized mass with a strand fringe. It does not resolve every fibre the way a close photographic groom does. Braids, twists and the short crop under a cap keep their authored silhouette. The measurements check roots, budgets and material isolation. They cannot certify the look of every angle.

Shading ideas, with no code or assets copied: Kajiya and Kay, 1989, *Rendering fur with three dimensional textures*; Marschner et al., 2003, *Light scattering from human hair fibers*; Scheuermann, 2004, *Practical Real-Time Hair Rendering and Shading*. A public procedural head study was used only as a look target for strand density, flyaways and a soft hairline. No reference images or downloaded media are in the repository.
