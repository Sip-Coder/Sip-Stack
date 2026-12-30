# Face structure and performance study

For Sip-Stack Upgrades, keep the restored portraits as the identity reference. Start with each character’s own neutral face. First test whether the underlying forms hold together from several angles, then assess movement and light.

## Read the head in depth

| Region | Anatomy | How to inspect a stylized face |
|---|---|---|
| Brow, orbit and cheek | The frontal bone forms the upper rim of the socket. The cheekbone continues its outer and lower rim. [OpenStax, The Skull](https://github.com/openstax/osbooks-anatomy-physiology/blob/main/modules/m46355/index.cnxml#L76-L145) | Turn three quarters. Follow the brow ridge around the eye to the cheek. Check that lids wrap the globe, the inner corner stays seated and the lower lid meets the cheek. Vary lid fold, aperture and orbital depth independently of eye size. |
| Nose and upper lip | The paired nasal bones support the bridge and side cartilages. The upper jaw supports the upper teeth and part of the nasal base. [OpenStax, maxilla and nose](https://github.com/openstax/osbooks-anatomy-physiology/blob/main/modules/m46355/index.cnxml#L124-L145) | From below and in profile, trace bridge, tip, nostril wings, central partition and upper lip. Record width, projection and tip angle separately. Check that a smile carries the cheek toward the nose without dragging the whole bridge. |
| Mouth, chin and jaw | The lower jaw hinges and glides forward during opening. Facial muscles move skin around the eyes, cheeks and mouth. [Jaw joint](https://github.com/openstax/osbooks-anatomy-physiology/blob/main/modules/m46377/index.cnxml#L29-L35) · [Facial muscles](https://github.com/openstax/osbooks-anatomy-physiology/blob/main/modules/m46484/index.cnxml#L17-L22) | Keep upper teeth with the skull. Follow lower teeth and chin through a shallow arc. Test a dropped jaw with closed lips, a smile with the jaw still and rounded vowels. Look for exposed teeth at closure, a floating lip edge or a hard crease under the cheek. |

## Preserve individual differences

Use the two inner eye corners, nose tip and both mouth corners to register a **neutral** front view, following [Matthews and Claes’ five landmarks](https://github.com/harrymatthews50/3DGrowthCurves/blob/master/README.md#L28-L36). In motion use the rig’s head frame, since moving mouth corners would bias alignment. Save frontal, three-quarter and profile views at matched scale. Track cheek breadth, jaw angle, chin projection, lid contour and resting asymmetry per person. A landmark can be hidden in profile. Measure the visible contour separately, as [Microsoft’s projection notes](https://github.com/microsoft/FaceSynthetics/blob/main/README.md#L41-L43) illustrate.

[FaceScape](https://github.com/zhuhao-nju/facescape/blob/master/doc/doc_tu_model.md) describes 847 participants in 20 expressions with shared mesh connectivity and separate displacement detail. [FLAME](https://github.com/soubhiksanyal/FLAME_PyTorch/blob/master/README.md#L11) separates identity shape, joint movement, pose corrections and expression. Apply that distinction here. Preserve a wide jaw, narrow lid opening or natural asymmetry when it belongs to that character. Compare how each face changes with expression. Neither dataset supplies universal ideal proportions for this cast.

## What repeats in Sip Equip

At Sip-Stack revision `c3510aa`, the study compared the unposed `Facial contours` vertex coordinates and all four expression offset arrays across all **125** upgraded human appearances. Exact numeric matches gave **52 distinct face shells**. Thirty shells recur across 103 appearances. The other 22 occur once each. The expression offsets grouped the same way. The [winery tasting host](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-1) has a unique shell. The [espresso barista](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-25) shares one with [host 62](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-62) and [host 118](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-118).

This checks local geometry before skinning. It does not count distinct people or compare coloring, hair, separate lips, eye shapes, scale or performance. Confirm which repeat appearances portray the same person before adding variation. For the shared barista and host shell, compare a working glance with an invitation to taste, then judge whether the pose or the facial structure needs attention.

## Direct motion by visible actions

[OpenFace’s action list](https://github.com/TadasBaltrusaitis/OpenFace/blob/master/lib/local/Utilities/src/Visualizer.cpp#L47-L64) labels visible movements. [Py-Feat](https://github.com/cosanlab/py-feat/blob/main/docs/pages/au_reference.md#L12-L19) explains individual variation and approximate mapping to rig controls. [MediaPipe](https://github.com/google-ai-edge/mediapipe/blob/master/mediapipe/tasks/python/vision/face_landmarker.py#L48-L104) separates 52 coefficients and uses the subject’s left and right.

- Compare lip-corner pull (AU12) alone, then with cheek lift (AU6). Keep a restrained acknowledgment distinct from Roma’s broad smile.
- Compare lid tightening (AU7), a blink (AU45), a downward glance and a one-sided brow raise. Follow the iris through full closure and reopening. A squint should leave room for a separate blink.
- Separate lips parting (AU25) from jaw drop (AU26). In a dialogue, compare the listener’s eye target and mouth at the speaker’s last syllable, during the pause and at the reply.

[Multiface’s expression scripts](https://github.com/facebookresearch/multiface/blob/main/documentation/EXPRESSIONS.md) provide useful stress poses, including closed and open smiles, separate left/right motions and light through strong blinks. Review onset, peak, release and return to rest. Sweep the light across a paused face and repeat the pose after a direct seek. Inspect for mesh crossings, abrupt motion, sliding highlights and wrinkles that stay painted on after relaxation.

Sources reviewed were public documentation and code. No participant images, scans or trained models were downloaded. These are art and testing recommendations. They do not establish a clinical standard or infer emotion from appearance.

[View the portraits](face-structure.md) · Reproduce the comparison with `python tools/study-equip-faces.py "$URL"` against the served docs directory.
