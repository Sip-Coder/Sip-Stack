# Fingertips on the page

[Reader A](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-33) · [Reader B](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-36) · [Finger poses and nails](reader-fingers.md) · [Gaze and line changes](reader-touch.md)

At desk height the old fingertips seemed to perch on the raised strips of print. Now the index pad flattens against the page as it follows the line, rounds out on release and settles again. Watch the thumb and supporting hand stay planted. Soft shadows on the paper follow the pressure and distance of each pad.

![Matched desk-height renders for both readers before and after the change. Columns show the tracing index, the thumb alongside it, the index lifting to change lines and the resting hand.](media/reader-pads.webp)

Each pair compares Upgrade at `3546077` and the revised Upgrade from the same moving camera at the times shown. The print stands 0.10 mm above the paper, down from 0.65 mm. Skin clears the ink by 0.02 mm during the trace.

## Motion checks

The [contact check](../../../tools/check-upgrade-reading-pads.py) and [hand check](../../../tools/check-upgrade-reading-hands.py) each sampled 854 poses at 60 Hz, including the endpoints of both 7.1-second loops.

| Reader | Index patch while tracing | Peak clearance over print | Releases |
| --- | ---: | ---: | ---: |
| A | 35.85 mm² | 4.05 mm | 4 |
| B | 27.86 mm² | 3.54 mm | 4 |

Patch area counts the projected triangles of the tracing pad with all three corners within 0.10 mm of the ink. Pressure fell to zero on each lift and repeated on replay. The curled fingers stayed clear. The minimum side clearance above the web stayed at 0.82 mm and the mean horizontal gap from gaze to fingertip stayed at 5.2 mm.

The [palm check](../../../tools/check-upgrade-palms.py) now samples the centre of the readers’ eight-row nail plates. Across eight poses per reader, all 20 nails stayed seated and the largest measured height over the skin was 0.74 mm.

The book is rigid. The skin deformation and contact shadows approximate pressure locally. The fingertip outline still shows some facets at this magnification.
