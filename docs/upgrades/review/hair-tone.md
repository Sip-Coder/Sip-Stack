# Hair tone

[Review index](../REVIEW.md) · [Checks and controls](../README.md#checks) · [Earlier contrast pass](hair-contrast.md)

Choose **Upgrade** and **Face**. The portrait-distance contrast pass left studio hair too shiny. On the coffee-room guest with the dark beard, the crown and side read as blond, with pale streaks across hair that should stay dark brown. This pass tones those highlights everywhere the studio hair shaders apply. Each groom keeps its own value. Dark hair gets a dark warm band. Grey hair stays grey. Strand grooves and the coarser breakup stay in place.

The shared fibre shader no longer mixes the primary lobe toward white. Both lobes, the sky sheen and the transmission term take the hair’s own colour, and the primary intensity is much lower. The lobes are narrower and softer. The root-to-tip ramp still darkens the roots, and the tips stay close to the groom’s own value. Sculpted Equip hair uses the same rule: the white primary is gone, both lobes follow the sculpted colour, and the hair roughness is higher. Explorer locks keep their coarse strand lanes, with a weaker sheen and a narrower secondary lobe. Campus edge highlights follow the hair colour. The hair rim in the shared studio surface follows the hair ink, and the hair satin is lower. Cloth, skin and hands are unchanged. People and the base Heroes figures are unchanged. Hummin still has no hair.

## Where to look

| Character | What to inspect |
| --- | --- |
| [Coffee room, Guest B](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-35) | At portrait distance the dark hair should stay dark brown. The pale crown streaks should be gone. In a close Face view, strand grooves should still read, without white or blond bands. |
| [Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-sippy) | The swept hair should stay brown. Copper strand lines can remain, quieter than the previous pass. The face keeps its colour. |
| [Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-roma) | The side curls should stay brown, with lock separation and no lighter wash. |
| [Fern](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-12) | The bob should stay reddish brown. Pale streaks should be quieter, and the strands should still show. |
| [Jo](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-13) | The hair should stay copper-brown, with the strand cuts still visible. |
| [Cantina guest](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-cantina-guest) | In profile, the bun should still read as grey, with the vertical grooves intact. |
| [Astra Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-sippy) | The quiff should stay brown. The warmer streaks should follow the hair colour. |
| [Astra Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-roma) | The curls should stay auburn, with separated locks under the scarf. |
| [Hummin](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-hummin) | Confirm the helmet, visor and antenna are unchanged and that no hair fibres appear. |

## Stills

Each image is one framing. The left side is the studio build on `main` at `2b9e28e`. The right side is this revision. Portraits are 720×860. The barista close-up uses the same camera, zoomed in.

Coffee room, Guest B:

![Coffee room Guest B, before and after](tone-barista.jpg)

Coffee room, Guest B, close-up:

![Coffee room Guest B close-up, before and after](tone-barista-close.jpg)

Sippy:

![Sippy, before and after](tone-sippy.jpg)

Roma:

![Roma, before and after](tone-roma.jpg)

Fern:

![Fern, before and after](tone-fern.jpg)

Jo:

![Jo, before and after](tone-jo.jpg)

Cantina guest:

![Cantina guest, before and after](tone-village.jpg)

Astra Sippy:

![Astra Sippy, before and after](tone-astra-sippy.jpg)

Astra Roma:

![Astra Roma, before and after](tone-astra-roma.jpg)

## What was measured

- Fine campus hair, 256 appearances: largest root slip 0.000103, replay difference 0, largest hair buffer 27,398 vertices, span 1.239.
- Campus groom: 44 beards, 62 moustache sets, 74 temple curls, 12,936 section checks, replay 0, same 27,398 vertex budget.
- Heroes hairline fibres: Sippy 544 roots, peak lift 3.40 mm, slip 0.000012 mm. Roma 340 roots, peak lift 4.20 mm, slip 0.000012 mm.
- Guide fibres on the high tier: Astra Sippy 13,176 vertices, Astra Roma 13,980. Heroes loose fibres 8,134. Hummin reports 0 guide fibres.
- On a 390×844 phone viewport with a coarse pointer, the studio hair tier is low. Astra Sippy drops to 3,304 guide fibre vertices, Astra Roma to 3,720, Heroes Sippy loose fibres to 6,790, and Hummin stays at 0. The same loads reported no page errors.
- Guide portraits: Sippy and Roma, 721 frames, drift 0.
- Hummin identity against `main` `2b9e28e`: mobile and high mesh hashes match, 135 parts on each tier.
- The studio layout check passed. The sampled actor check covered Sippy, Roma, the Astra guides, Hummin, the Cantina guest, Fern, Jo and the coffee-room guest.

Coarse pointers and devices reporting 4 GB of memory or less keep the fibre shading and grow fewer strands. Hair modules load with the selected studio entry only. People and the base Heroes figures are unchanged.

## Limits

The hair is still a stylized mass. The quieter bands keep the groom’s colour, and they do not resolve every fibre the way a close photographic groom does. Braids, twists and the short crop under a cap keep their authored silhouette. Hummin stays a helmeted robot. The measurements check roots, budgets, material isolation and Hummin’s base meshes. They cannot certify the look of every angle.

Shading ideas, with no code or assets copied: Kajiya and Kay, 1989, *Rendering fur with three dimensional textures*; Marschner et al., 2003, *Light scattering from human hair fibers*; Scheuermann, 2004, *Practical Real-Time Hair Rendering and Shading*. No reference images or downloaded media are in the repository.
