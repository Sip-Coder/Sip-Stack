# Upgrades character review

[Open the studio](https://sip-coder.github.io/Sip-Stack/#upgrades) · [Run the checks](README.md#checks)

The library contains **396 human appearances, 2 robot appearances, 66 animals and 112 sculptures**. The same person can appear in different scenes. The measurements below come from the human studies, with separate checks for the guides. The reference is the left pane. The right pane contains the working performance.

**Current assessment** — Hand placement, weight transfer and eye contact are the clearest gains. At portrait distance many faces and much of the hair still read as sculpted. Fingers on several rigs curl together. The people have yet to meet a photorealistic standard.

## Anatomy and motion

The tests measure each rig in its own coordinate system. Wrist swing on a Village rig and the angle to a bottle centre in Astra are different measurements. Compare a row with its earlier version, or replay the linked action to judge the result.

| Study | Observation from the motion checks | What to inspect |
| --- | --- | --- |
| [Harvester](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-harvester) and [Porter](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-porter) | At 30 Hz the largest sampled wrist speeds dropped from 17.24 to 1.64 m/s and 8.31 to 0.88 m/s with the new grips. Both loads now have grips. | View from below the handle as the worker turns. Watch the knees and the hand farthest from the camera. |
| [Press operator](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-astra03) and [Terrace pourer](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-astra06) | Across 2,640 arm observations on ten workers, length error stayed under 0.1 mm. Maximum forearm angle to the handle centre was 40.4° at the press and 36.8° at the bottle. | Step through the direction reversal. Watch for changes in finger pressure, where some contacts still look rigid. |
| [Fern and Jo](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-12) and seven other tables | In 4,608 wrist samples on the 16 seated guests, peak forearm-to-palm bend fell from 93.9° to 5.6°. The closest fingertips were 15 mm above the table. | Check both the speaker and listener. A low bend alone does not guarantee a relaxed hand. |
| [Barista](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-26) and Sip Equip staff | Among 50,455 pose samples for 125 staff the maximum wrist angle fell from over 93° to 62.4°. Both café guests stayed below 35°. | Inspect the tightest grips in profile. The hand surface closes over the joints, but most fingers still share a curl control. |
| [Village taster](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-taster) | Peak swing at the two tasting grips fell from 64.9° and 66.1° to 36.4° and 38.3°. | Follow the rim to the mouth and check the thumb against the stem from the other side. |

## Materials and performance

- **Clothing.** The 27 Sip Equip apron studies passed 891 sampled poses. Nine service towels hang at the hip. The closest sampled towel and pocket clearances were 7.2 mm and 3.2 mm. Check the shoulder and waist at maximum reach, where separate garment pieces can still show seams.
- **Faces.** At 60 Hz, the largest measured facial and eyelid movements per frame stayed below 7 mm through 25 seconds for Sippy and Roma in Astra. All 46 estate worker and museum portraits closed and reopened both eyes in a 30 Hz test. The check measured the physical opening between the lids so turning the head could not fake a blink. Examine the lower lids at a full blink, the jaw in profile and the hairline in backlight. A catchlight alone can give a static eye a misleading sense of life.
- **Interaction.** Eight campus tables, the Sip Equip coffee room and the Village cantina have two-person performances. Speech is silent and timed by the animation. Most work actions are still solo. The gestures have no live dialogue or response to unscripted events.
- **Materials.** Skin, cloth and leather use procedural surface detail under the selected key light. Check the same pose in People lighting and Studio lighting. Visible improvements in shadow and grain do not resolve the shape of a low-detail ear, hair mass or palm.

## Coverage and limits

The render check loads all 576 pairs, samples transforms and geometry and verifies reference isolation. A separate spot check compared geometry, normals, vertex color and transforms for 90 original studies at three times against the build at `9a6c511`. All sampled values matched. The close-up review covers selected actions and viewing angles. It cannot certify continuous collision-free motion, facial realism or the quality of every frame.

The most useful next comparisons are a finger-by-finger grip release on the tasting glass, a three-quarter view of the listener as the speaker stops, and the same face in studio light and daylight at matched scale. Keep the character's recognizable proportions and wardrobe while judging the anatomy underneath.
