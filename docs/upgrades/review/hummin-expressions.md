# Hummin expressions

[Review index](../REVIEW.md) · [Checks and controls](../README.md#checks) · [Hummin gloves](hummin-gloves.md)

Choose **Upgrade** on [Heroes Hummin](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-hummin). The **Hummin expression** picker sits under Camera focus. Use Prev, Next, the named list, **Live idle**, or **Cycle** to browse all 33 faces. Choose **Face** to read the visor. **Live idle** keeps the previous studio visor: mirrored arcs, the idle blink, and the existing wink, hearts, sleepy and roll windows. A named expression drives each eye on its own, the ear-ring colour and pulse, and a small head and body pose.

The studio visor wrap now has per-eye curve, tilt, lids, width, vertical offset, brow and shape. Lid masks apply only when a lid is raised, so hearts, dots and spirals stay whole. The Service receiver cyan bands keep their authored material name and slot; the studio clones that material at runtime so the antenna, pen, arm and boot lights stay the shared cyan. Body lifts read the live chest-to-head span, so a shorter Hummin still gets a proportional pose. The 33 presets live as pure data in `hummin-expressions-data.js`. People, the base Heroes figure, and Astra Hummin are unchanged. Astra Hummin uses a different packet mesh and does not get this picker.

## Where to look

| Study | What to inspect |
| --- | --- |
| [Heroes Hummin](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-hummin) | Open **Upgrade**, then **Face**. Pick **Live idle** and confirm the visor still reads as the previous Hummin. Then step through Love, Wink, Skeptical, Confused and Sleep. The two eyes should be able to differ. The ear rings should shift colour with the named face. |
| [Astra Hummin](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-hummin) | Confirm the helmet, visor and antenna are unchanged, and that the expression picker stays hidden. |

## Stills and clip

The contact sheet is a Face still of each named expression, captured from the running studio and labelled. The before-and-after pair is Live idle beside Love. The clip cycles a short set of named faces in the studio, then returns to Live idle.

![All 33 Hummin expressions](hummin-expressions/contact-sheet.jpg)

![Live idle beside Love](hummin-expressions/before-after.jpg)

<video src="hummin-expressions/cycle.mp4" controls></video>

## Checks

`python tools/check-upgrade-hummin-expressions.py` confirms the 33 presets, the required eye, ear, head and transition fields, the per-eye visor uniforms, and the ear-ring material clone. Pass a server URL to load Heroes Hummin and confirm the clone stays on the two Service receiver bands.

## Sources

The expression names, looks, timings and poses follow the Hummin expression spec prepared for this job. Jonathan’s character sheet, coffee studies and vineyard still were the visual refs. No textures or third-party models were added. The visor, lids, brows and ear lights are procedural.

## Limits

The visor is still a stroke face. Subtle moods such as content, grateful and hopeful read mainly through lid, glow and head pose. Body cues stay small and pause while Hummin walks. Reduced motion caps the ear-ring pulse.
