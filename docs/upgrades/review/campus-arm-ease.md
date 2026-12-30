# Letting the arms hang naturally

[Compare Inês in Sip Academy](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-29) · [Uni](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-29)

The previous Upgrade held Inês's elbows wide of her apron. In profile her wrists were also reaching forward. The walking rig already swings each arm opposite its leg. The extra shoulder turn, arm swing and elbow bend were amplifying that motion.

![Sip Academy at matched stride phases. Original, previous Upgrade and revised Upgrade. Inês from the front and side, then Lena with the longer service apron.](media/campus-arm-ease.webp)

The middle and right columns share the same times and cameras. Inês is at 9.84 s and 10.07 s, then Lena at 9.39 s. The Original walks at a different speed, so the left column matches each point in the stride. Watch the triangle of space between the rolled sleeve and the waist, then the watch as it passes the hem.

The revised arms ease out a little as the hands pass the hips, then fall back in. The longer service aprons leave extra room at the fingertips. The same adjustment covers Maia, Mei, Kofi, Elio, Lena, Bea and Inês in both campus editions. It applies only to empty-handed apron walkers. The Original, fingers, gait timing and foot placement are unchanged.

## Measurements

The comparison test samples 24 matching stride phases and five points during the pause. Half the distance between elbows measures how widely the arms are held, independent of the torso moving side to side.

| Inês, Sip Academy | Original | [Previous Upgrade](https://github.com/Sip-Coder/Sip-Stack/commit/1b92752455c745672ba12ef836c635813a878a4c) | Revised |
| --- | ---: | ---: | ---: |
| Mean elbow half-span | 229.0 mm | 254.3 mm | 233.8 mm |
| Mean absolute difference in wrist half-span from Original | — | 12.4 mm | 6.1 mm |
| Mean absolute difference in fore-and-aft arm swing from Original | — | 30.2 mm | 9.2 mm |

All 14 appearances averaged less than 5 mm of elbow half-span difference. A separate, denser run of the garment ray test sampled 3,576 poses. Minimum lateral clearance was 5.5 mm at the hands and 2.5 mm at the cuffs or forearms. These are sampled distances to the dressed body. Small gaps can vanish in projection, especially from the side.

Run from the repository root with the site served from `docs`. The garment command takes cast rows. The last two commands take student IDs.

```sh
python tools/check-upgrade-apron-ease.py "$URL"
python tools/check-upgrade-campus-walkwear.py "$URL" 41 44 46 47 50 51 56 182 185 187 188 191 192 197
python tools/check-upgrade-campus-walk-fit.py "$URL" 14 17 19 20 23 24 29
python tools/check-upgrade-campus-steps.py "$URL" 14 17 19 20 23 24 29
```
