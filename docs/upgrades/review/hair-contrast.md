# Hair contrast at portrait distance

[Review index](../REVIEW.md) · [Checks and controls](../README.md#checks) · [Earlier strand pass](hair-realism.md)

Choose **Upgrade** and **Face**. The earlier studio hair carried fibre highlights and a softer hairline, but at portrait distance many grooms still read as a smooth sculpted mass. This pass raises the highlight contrast and the strand breakup that survive that distance. The look stays stylized. Each groom keeps its own colour, silhouette and hairline.

The Astra guides now carry coarser strand lanes on the cloned hair shell, so the grooves remain visible when the fine ribbons thin out. Sippy’s lanes are stronger than Roma’s, so the dark quiff reads at portrait distance while the auburn curls keep their colour. Heroes hair uses a coarser band beside the fine silk. Village, cellar, campus and gallery hair use broader strand cuts that fade after the finest lines. The shared fibre highlight is stronger than the previous studio pass, and the pale primary waits until the hair itself is light, so Roma’s auburn curls do not bleach.

Hummin has no hair. The design is a porcelain helmet, a curved visor and a short antenna. `tools/heros-checks.md` names that antenna as Hummin’s secondary motion, beside Sippy’s quiff and Roma’s waves. The identity check hashes the base character meshes, and this job leaves those meshes untouched. The studio guide pass returns when a figure has no hair mesh, and the hair-fibre check fails if Hummin grows guide fibres. No hair or feather pass was added. The before and after portraits match.

## Where to look

| Character | What to inspect |
| --- | --- |
| [Astra Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-sippy) | At portrait distance the quiff should show warmer strand streaks and a few flyaways. The face keeps its colour. |
| [Astra Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-roma) | The curls stay auburn. Look for separated locks and grooves under the scarf, not a lighter hair colour. |
| [Heroes Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-sippy) | The swept hair should show copper strand lines across the crown. The loose fibres stay brown. |
| [Heroes Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-roma) | The side curls keep their brown mass, with clearer strand streaks along the locks. |
| [ISG Visitor 04](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg04) | The blonde bob shows broader strand bands. The brows stay plain. |
| [Cellar worker, processing](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-2) | From above, the combed crown shows separate strands and flyaways. |
| [Cantina guest](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-cantina-guest) | In profile, the grey bun keeps its shape, with clearer vertical grooves. |
| [Hummin](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-hummin) | Confirm the helmet, visor and antenna are unchanged and that no hair fibres appear. |

## Stills

Each pair is the same framing. Before is the studio build on `main` at `ab3a0d0`. After is this revision. Portraits are 720×860. Hairline views use the same camera, zoomed in.

Astra Sippy:

![Astra Sippy before](contrast-astra-sippy-before.jpg)
![Astra Sippy after](contrast-astra-sippy-after.jpg)

Astra Sippy, hairline:

![Astra Sippy hairline before](contrast-astra-sippy-hairline-before.jpg)
![Astra Sippy hairline after](contrast-astra-sippy-hairline-after.jpg)

Astra Roma:

![Astra Roma before](contrast-astra-roma-before.jpg)
![Astra Roma after](contrast-astra-roma-after.jpg)

Astra Roma, hairline:

![Astra Roma hairline before](contrast-astra-roma-hairline-before.jpg)
![Astra Roma hairline after](contrast-astra-roma-hairline-after.jpg)

Heroes Sippy:

![Heroes Sippy before](contrast-heroes-sippy-before.jpg)
![Heroes Sippy after](contrast-heroes-sippy-after.jpg)

Heroes Sippy, hairline:

![Heroes Sippy hairline before](contrast-heroes-sippy-hairline-before.jpg)
![Heroes Sippy hairline after](contrast-heroes-sippy-hairline-after.jpg)

Heroes Roma:

![Heroes Roma before](contrast-heroes-roma-before.jpg)
![Heroes Roma after](contrast-heroes-roma-after.jpg)

Heroes Roma, hairline:

![Heroes Roma hairline before](contrast-heroes-roma-hairline-before.jpg)
![Heroes Roma hairline after](contrast-heroes-roma-hairline-after.jpg)

ISG Visitor 04:

![ISG visitor before](contrast-visitor-before.jpg)
![ISG visitor after](contrast-visitor-after.jpg)

ISG Visitor 04, hairline:

![ISG visitor hairline before](contrast-visitor-hairline-before.jpg)
![ISG visitor hairline after](contrast-visitor-hairline-after.jpg)

Cellar worker:

![Cellar worker before](contrast-cellar-before.jpg)
![Cellar worker after](contrast-cellar-after.jpg)

Cellar worker, hairline:

![Cellar worker hairline before](contrast-cellar-hairline-before.jpg)
![Cellar worker hairline after](contrast-cellar-hairline-after.jpg)

Cantina guest, profile:

![Cantina guest before](contrast-cantina-before.jpg)
![Cantina guest after](contrast-cantina-after.jpg)

Cantina guest, hairline:

![Cantina guest hairline before](contrast-cantina-hairline-before.jpg)
![Cantina guest hairline after](contrast-cantina-hairline-after.jpg)

Hummin, unchanged:

![Hummin before](contrast-hummin-before.jpg)
![Hummin after](contrast-hummin-after.jpg)

## What was measured

- Fine campus hair, 256 appearances: largest root slip 0.000100, replay difference 0, largest hair buffer 27,398 vertices, span 1.239.
- Campus groom: 44 beards, 62 moustache sets, 74 temple curls, 12,936 section checks, replay 0, same 27,398 vertex budget.
- Heroes hairline fibres: Sippy 544 roots, peak lift 3.40 mm, slip 0.000012 mm. Roma 340 roots, peak lift 4.20 mm, slip 0.000012 mm.
- Guide fibres on the high tier: Astra Sippy 13,176 vertices, Astra Roma 13,980. Heroes loose fibres 8,134. Hummin reports 0 guide fibres.
- On a 390×844 phone viewport with a coarse pointer, the studio hair tier is low. Astra Sippy drops to 3,304 guide fibre vertices, Astra Roma to 3,720, Heroes Sippy loose fibres to 6,790, and Hummin stays at 0. The same loads reported no page errors.
- Guide portraits: Sippy and Roma, 721 frames, drift 0.
- Hummin identity against `main` `ab3a0d0`: mobile and high mesh hashes match, 135 parts on each tier.
- The studio layout check passed.

Coarse pointers and devices reporting 4 GB of memory or less keep the fibre shading and grow fewer strands. Hair modules load with the selected studio entry only. People and the base Heroes figures are unchanged.

## Limits

The hair is still a stylized mass with stronger strand contrast. It does not resolve every fibre the way a close photographic groom does. Braids, twists and the short crop under a cap keep their authored silhouette. Hummin stays a helmeted robot. The measurements check roots, budgets, material isolation and Hummin’s base meshes. They cannot certify the look of every angle.

Shading ideas, with no code or assets copied: Kajiya and Kay, 1989, *Rendering fur with three dimensional textures*; Marschner et al., 2003, *Light scattering from human hair fibers*; Scheuermann, 2004, *Practical Real-Time Hair Rendering and Shading*. No reference images or downloaded media are in the repository.
