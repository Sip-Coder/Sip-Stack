# Hat hair

[Review index](../REVIEW.md) · [Checks and controls](../README.md#checks) · [Hair tone](hair-tone.md)

Choose **Upgrade**. A hatted campus groom used to be cut to fit around the hat: crown locks stopped at the brim and the scalp was tucked in. This pass rebuilds one continuous head of hair on the studio copy, keeps only a thin layer close to the scalp under the hat, leaves the full groom at the nape, ears and sides, and seats the hat on top. Uni and Sip Academy share the same studio copy. People and the base Heroes figures are unchanged. Heroes do not wear these hats. Hummin stays a helmeted robot with no hair.

The helper is `docs/upgrades/hat-hair.js`. Call `applyHatHair(actor, { hat, hair, tier, skull })`. The older call without `skull` still works. Campus expression runs it before the ears and fibres read the hair. A separate toque is lowered onto the hair after the head anchor, so the band stays on the groom. When `skull` is omitted, a campus rig keeps its authored head centre, and any other mesh takes the centre from its hair range.

## Where to look

| Character | What to inspect |
| --- | --- |
| [Chef Leo](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-0) | From behind and in profile, the grey hair should meet the toque band. The crown under the hat stays covered. The eyes stay open. |
| [Pia](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-6) | From behind, the braids and the hair should meet the straw brim, with no bare band. |
| [Ben](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-5) | From behind, the hair should meet the work cap. |
| [Sofia](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-89) | The toque should sit on the hair. The braids stay below the band. |
| [Tomas](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-46) | The hair should meet the straw brim from behind. |
| [Zuri](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-1) | The bob should meet the straw brim. |
| [Mira](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-31) | The waves should meet the straw brim. |
| [Max](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-61) | The braid should meet the work cap. |
| [Jo](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-77) | In profile, the hair should stay under the cap, clear of the ear. |
| [Academy Pia](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-6) | The same straw join as Uni. |
| [Academy Chef Leo](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-0) | The same toque join as Uni. |
| [Academy Sofia](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-89) | The same toque join as Uni. |
| [Hummin](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-hummin) | The helmet stays, and no hair appears. |

The same join covers every hatted campus identity, in Uni and again in Sip Academy: Chef Leo, Zuri, Ben, Pia, Dev, Hugo, Finn, Elio, Bea, Sylvie, Suki, Mira, Flora, Nico, Saul, Vera, Mara, Arlo, Sol, Tomas, Aline, Luca, Luz, Jules, Asha, Iona, Robin, Dara, Jin, Max, Lila, Lee, Rafi, Kai, Ada, Jo, Drew, Eli, Sofia and Bruno. That is 40 identities and 80 appearances.

## Stills

Each image is one framing. The left side is the studio build on `main` at `08d5fab`. The right side is this revision.

Chef Leo, back:

![Chef Leo back, before and after](hat-chef-back.jpg)

Chef Leo, profile:

![Chef Leo profile, before and after](hat-chef-profile.jpg)

Chef Leo, front:

![Chef Leo front, before and after](hat-chef-front.jpg)

Pia, back:

![Pia back, before and after](hat-pia-back.jpg)

Pia, profile:

![Pia profile, before and after](hat-pia-profile.jpg)

Pia, front:

![Pia front, before and after](hat-pia-front.jpg)

Ben, back:

![Ben back, before and after](hat-ben-back.jpg)

Ben, profile:

![Ben profile, before and after](hat-ben-profile.jpg)

Ben, front:

![Ben front, before and after](hat-ben-front.jpg)

Sofia, back:

![Sofia back, before and after](hat-sofia-back.jpg)

Sofia, profile:

![Sofia profile, before and after](hat-sofia-profile.jpg)

Tomas, back:

![Tomas back, before and after](hat-tomas-back.jpg)

Zuri, back:

![Zuri back, before and after](hat-zuri-back.jpg)

Mira, back:

![Mira back, before and after](hat-mira-back.jpg)

Max, back:

![Max back, before and after](hat-max-back.jpg)

Jo, profile:

![Jo profile, before and after](hat-jo-profile.jpg)

Academy Pia, back:

![Academy Pia back, before and after](hat-academy-pia-back.jpg)

Academy Chef Leo, back:

![Academy Chef Leo back, before and after](hat-academy-chef-back.jpg)

Academy Sofia, back:

![Academy Sofia back, before and after](hat-academy-sofia-back.jpg)

## What was measured

- Hat hair check: 40 Uni appearances and 40 Sip Academy appearances. Each kept a groom of at least 400 hair vertices, with the hair top above 1.62 m. Chef Leo and Sofia, in both editions, had hair immediately under the toque hem. The largest swept-fibre buffer was 20,772 vertices.
- The same check on a 390×844 phone viewport loaded Chef Leo, Pia, Ben and Sofia.
- Heroes: Sippy and Roma still have hair. Hummin has none. The helper returns immediately when no hat is present, and it leaves Hummin alone.
- People and the base Heroes factories are unchanged.

Hair modules load with the selected studio entry only. The low tier uses the same shape with a slightly thinner shell.

## Limits

The hair is still a stylized mass. The thin crown is meant to sit under the hat, and it does not resolve every fibre the way a close photographic groom does. Braids, buns and the straw brim keep their authored silhouette. The measurements check that the groom is present and that the toque meets it. They cannot certify every angle.
