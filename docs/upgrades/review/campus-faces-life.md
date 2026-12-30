# Campus faces and idle life

[Review index](../REVIEW.md) · [Checks and controls](../README.md)

Open **Upgrade** and **Face**, then play the idle loop. The campus portraits already had authored conversation, reading and work cycles. At rest the lids still closed on a repeating schedule, the pupils drifted on a short loop, and the torso used one breath sine. The faces also kept a stylized lower third: a short chin, a quiet nasolabial plane and lips that read as a drawn line in profile.

This pass stays inside the campus studio copies. It does not change People factories, shared skin shaders, eye shaders or hands.

## What changed

- The authored campus blinks still close on their original schedule, so pause and replay keep the same closures. Between those closures, each character adds irregular blinks with a quick close, a short hold and a slower reopen, including an occasional double blink. The schedule is a function of absolute time.
- Idle gaze uses short saccades and holds, with a small drift during the hold. Authored reading and partner targets still take over when those studies are active.
- Breath uses a slowly drifting rate. The shoulders lift a little on the inhale, and the two sides are not locked together.
- The head follows the idle gaze on a spring lag, with a sub-degree drift. The spring is resimulated from rest on a fixed clock, so a reverse seek returns to the same pose.
- Standing and seated idle add a slow weight shift through `pose.sway` before the legs and seated supports are solved, so the feet and chair contacts stay planted.
- The rest face is warped toward anatomical thirds, lip volume and mouth corners, cheek and nasolabial structure, jaw and chin, and nose planes. Eye apertures, ears and the cranial vault stay on their authored landmarks. Fern remains square-faced, Jo oval, Chef Leo broad, and Pia tapered.

`prefers-reduced-motion: reduce` scales the idle amplitudes down. The studio still starts paused in that mode.

## Stills and motion

Each composite is the same Face camera at the start of the performance. Left is the previous upgrade. Right is this pass.

| Appearance | Composite |
| --- | --- |
| [Fern with Jo](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-12) | ![Fern before and after](media/campus-faces-life-fern.png) |
| [Jo](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-13) | ![Jo before and after](media/campus-faces-life-jo.png) |
| [Chef Leo](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-0) | ![Chef Leo before and after](media/campus-faces-life-leo.png) |
| [Pia](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-6) | ![Pia before and after](media/campus-faces-life-pia.png) |

Idle playback of Fern and Jo: [mp4](media/campus-faces-life-idle.mp4) · [webm](media/campus-faces-life-idle.webm)

Separate before and after frames sit beside the composites as `media/campus-faces-life-*-before.png` and `media/campus-faces-life-*-after.png`.

## What to inspect

On Fern, look at the profile of the nose, lips and chin. The square jaw should still read as Fern. On Jo, check the lifted nose and the glasses sitting on the same bridge. On Chef Leo, the moustache should stay on the upper lip after the chin and mouth move. On Pia, the hat brim and braids should stay clear of the ears.

Play the idle loop at ¼×. Watch for a blink that does not repeat on a fixed count, a gaze that jumps and then holds, and a small shoulder rise. The seated pair should keep their hands on the table.

## Limits

These remain stylized portraits. The warp does not add pores, wrinkles, individual brow hairs or a photoreal skull. Catchlights still follow the existing campus cornea shader. Iris depth and light-locked highlights belong to the shared eye modules. Skin roughness, terminator bleed and lip wetness belong to the shared surface modules. Hands stay with the open drape work.

No external mesh, texture or scan was added. The motion helpers are original campus code. The anatomy warp is original campus code.

## Recommendations for the eye and skin teams

- Keep one dominant catchlight locked to the light and camera, not to the gaze. A second faint fill is enough.
- Add cheap iris parallax in the existing eye shader so the iris sits behind the cornea when the head turns.
- Soften the limbal ring and darken the iris toward the pupil on the lit side.
- Vary skin roughness: oilier T-zone, more matte cheeks, slightly wetter lips.
- Strengthen the existing wrap scatter with a little red bleed at the terminator.
- Fine brow strands and pore normals can wait until the shared hair and micro-surface passes; they should not be painted into the campus rest mesh.
