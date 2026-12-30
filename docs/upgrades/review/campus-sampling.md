# Light along the jaw and eyelids

[Studio](https://sip-coder.github.io/Sip-Stack/#upgrades) · [Review index](../REVIEW.md) · [Pixel check](../../../tools/check-upgrade-campus-sampling.py)

Choose **Split** and **Face** on [Chef Leo](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-0). Watch the shadow where his chin meets his neck. On [Jo](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-13), look at the edge of her fringe as she turns to listen. On [Aline](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-47), follow the lower eyelids as she looks up from the paddle.

![Two magnified renders of Leo. Dark pinpricks along the chin on the left disappear on the right.](media/campus-sampling.webp)

Both images show the Upgrade pane at the start of the same performance, enlarged three times. The left image comes from [the earlier build](https://github.com/Sip-Coder/Sip-Stack/commit/f0985c2d6573c273c8ca87f423d4303101cc1122). In the studio the left pane still shows the original.

## Why the specks appeared

A thin triangle can cover part of a pixel without covering its centre. Sampling material coordinates there could extend the skin markings past the edge into the range reserved for eyes. A steep change in pigment at the edge of an eyelid could also produce negative light values. Those values appeared as dark or bright specks as the face moved. The upgrade now samples the markings and pigment inside the part of the pixel covered by the face. The darkest grooves in the hair retain a little colour even where three patterns overlap.

The change applies to Uni and Sip Academy people. It leaves the head shape, teeth, facial movement, gaze and timing alone. See [cheek movement](campus-cheeks.md) for the separate work on how a smile or an open mouth moves the lower cheek.

## Inspection

The high quality test reads the right pane before tone mapping. It checks visible pixels at rest and one animation step later on Leo, Jo, Aline, Dante, Mira and Lina. The earlier build returned 236 pixels with negative or non-finite colour components across the 12 frames. The revised build returned zero across the same 1,007,851 visible pixels. This count measures light in the render buffer. The final image can spread the effect across neighbouring pixels.

The visual pass also follows Leo, Jo and Aline at 0, 1.32, 2.43, 3.28, 4.19, 5.15 and 6.04 seconds. Leo turns down towards his spoon, Jo opens her mouth to reply, and Aline raises her eyes under the brim of her cap. These checks cover selected poses in Chromium with software WebGL. The cheeks and eyelids still have a sculpted look. Individual strands and the fine edge of a moustache can still alias at extreme zoom.
