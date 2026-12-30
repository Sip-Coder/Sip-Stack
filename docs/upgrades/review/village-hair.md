# Village close-ups during a conversation

[Play the Cantina comparison](https://sip-coder.github.io/Sip-Stack/upgrades/review/faces-and-hands.html#blinks) · [Open the hair study](media/village-hair.webp) · [Review index](../REVIEW.md)

In the previous performance both neighbors blinked at about 1.2 seconds. The same coincidence happened on the pier. Jumping back to the same line of dialogue could leave a person's eyes open on one pass and closed on another. The eyelids were still taking their cue from the preceding frame of a crowd animation.

Both people now use the same twelve-second conversation clock. Each person has a separate set of pauses around a shift in attention, with a quick close and a slower release. The taster still closes both eyes during the sip. In the clip the guest behind the glasses closes her eyes first. Watch the speaker blink as he turns back. The clip pairs two cameras on the same scene at half speed, from 0.99 to 2.47 seconds of the conversation.

## What changed around the face

Short tapered hairs break up the regular edge along the forehead. Longer locks sweep toward an off-centre crown, with the highlight following each section from root to tip. The face mesh, cheek shape and hair colour choices stay with the character. The hair is still sculpted and moves rigidly with the skull. Some heavier locks read as broad bands up close.

![Eleven Village hairlines in two views each, with the previous and revised Upgrade views side by side](media/village-hair.webp)

Each row pairs the same cameras and times against `3546077`. The five angles checked per person include the front, both temples, a profile and the crown. The hats and props are left in place.

| Appearance | What to look for |
| --- | --- |
| [Harvester](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-harvester) | In front, a short fringe breaks up the dark edge under the straw brim. The hat hides the crown. |
| [Porter](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-porter) | The top view shows the sweep across the crown. Some darker groups remain distinct along the part. |
| [Cantina host](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-taster) | Finer hairs cross the hairline above the glasses. The temple is still a broad lock. |
| [Cellar worker](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-cellar-worker) | The vat hides the frontal view. In profile the silver hair curves down behind the ear under the cap. |
| [Stair walker](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-stair-walker) | Watch the shorter hairs along the peak of the fringe and the softer reflection over the part. |
| [Oarsman](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-oarsman) | The small patch under the front of the hat breaks into thinner strands. The rest is mostly covered. |
| [Cantina guest](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-cantina-guest) | The ivory hair has softer shadows. The round glasses stay in place during the blink around 1.35 s. |
| [Cantina neighbors](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-talk) | The speaker's fringe sweeps to one side over his brow. He closes his eyes around 2.22 s. |
| [Pier hand](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-pier-hand) | At the edge of the cap, follow the darker tips down to the ear. The first closure is around 1.90 s. |
| [Terrace taster](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-terrace-taster) | The silver crown shows a curved part. The eyelids remain closed for about 0.42 s during the sip. |
| [Cooper](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-cooper) | Compare the contour above the brows with the overhead sweep. The ends above the glasses still look fairly thick. |

## Repeating the checks

Serve `docs/` on port 9000 and run the following with Playwright and Chromium.

```sh
python tools/check-upgrade-village-blinks.py http://localhost:9000
python tools/check-upgrade-village-hair.py http://localhost:9000
```

The blink check observes all four eyes at 60 Hz for each conversation, returns to 240 earlier frames in reverse and repeats the seeks with the other person selected. Previously 14 of those frames differed in the Cantina and 12 on the pier, by as much as 8.64 mm of eyelid aperture. The new maximum difference was below 0.001 mm. Neither pair blinked together during these two loops. This timing belongs to these performances. Real people can blink together.

The hair test samples 82 of 580 root locations per portrait at full density and 49 of 344 at reduced density. All 1,441 sampled roots met the hair surface or scalp. The test also checks the direction used for highlights. It cannot establish natural hair motion or the quality of an expression.
