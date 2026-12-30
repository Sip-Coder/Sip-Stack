# Following the text

[Watch Reader B in motion](faces-and-hands.html#reading) · [Earlier hand shapes](equip-hands.md)

Watch [Reader A](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-33) and [Reader B](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-36) in **Upgrade**. Look down over the book for the first two seconds, then rotate to table height for the return to the next line.

![Each reader before and after, with overhead views at 0.20 and 1.29 seconds and a close-up of the first line change.](media/reader-touch.webp)

Both readers used to slide the same hand across one page with all ten fingertips pressed flat. Reader B looked at the opposite page. Now the index follows the four rows selected by each reader’s gaze. The eyes jump between words and the hand glides beneath them. The wrist rolls towards the index, the other fingers curl, and the supporting hand shifts gently. The index releases at each line break.

The first two columns use matching overhead cameras. The final column follows the hand. Each comparison uses the prior Upgrade and revised Upgrade. The book stays open on the same spread.

## Checks

Serve `docs/` at `$URL` with `CHROME` pointing to Chromium and run `python tools/check-upgrade-reading-hands.py "$URL"`.

Both 7.1-second loops passed at 60 Hz, with 854 poses including the loop boundaries. No hand crossed the central gaze ray. The mean horizontal distance between the index tip and gaze stayed below 5.21 mm per reader. The tip follows 27–29 mm below the line the reader is looking at. Each hand maintained a pad within 0.13 mm of the print surface while the tracking index lifted four times, by up to 5.6 mm. The knuckles and curled outer fingers sometimes extend beyond the paper and cleared print height by at least 2.3 mm there. The tracing pad stays over its page.

An early fit turned the wrist out at the margin. It passed the general staff check but reached 54.23° on Reader A. In the final fit the palm continues the diagonal of the forearm. The largest bend fell to 20.06° or less on the tracking side and 26.07° on the supporting side. A reader-specific check now catches sharp bends on either side. We also checked both sleeves against the desk and book and the central sightline against both hands at 120 Hz.

The sleeve collision check for both readers also passed. These measurements sample the animated meshes against a flat book and fixed desk. They do not simulate paper flex or hand pressure.
