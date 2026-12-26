# Character study · Uni

## Why so many people looked related

The shared rig chose most of its facial measurements from a job or museum slot. Jobs without a preset fell through to the same measurements. This affected the welcome team, lab staff and several field workers, even when each person had a different skin tone, hat or uniform.

With the Uni roster and the original generator, the first grid of the neutral portrait mesh had only **25 distinct sets of coordinates for 70 people** at each detail level. One outline was shared by 14 people. Another was shared by 10. The old and new comparisons use the same job, cast name and pose for each person. The original shared generator in `docs/tour-people.js` is unchanged.

## What informed the redesign

| Reference | Observation | Applied in Uni |
| --- | --- | --- |
| [Astra](https://github.com/Sip-Coder/Sip-Stack/blob/3c0bb58aba052607c953b7f6bd6e0563d9ecb0ce/docs/astra/index.html) | The heroes share much of the crown. The lower jaw, cheek depth, eye socket, bridge and tip differ in front and side views. | Leave the hat fit intact. Shape the cheekbones, sockets, chin and nose separately below the brim. |
| [ISG visitors](https://github.com/Sip-Coder/Sip-Stack/blob/3c0bb58aba052607c953b7f6bd6e0563d9ecb0ce/docs/isg/visitors.js) and [the shared rig](../tour-people.js) | The visitor generator can keep an individual appearance through different actions. Some traits depend on roster order and job type. | Give every guide, student, visitor and worker a persistent named profile at all three levels of detail. |
| [Roma](https://github.com/Sip-Coder/Sip-Stack/blob/3c0bb58aba052607c953b7f6bd6e0563d9ecb0ce/docs/characters/roma-face.js) and [Life](https://github.com/Sip-Coder/Sip-Stack/blob/3c0bb58aba052607c953b7f6bd6e0563d9ecb0ce/docs/life/appearance.js) | A small corner bias changes the resting expression. Small creases read differently with age. | Separate lip curvature from smile depth and the raised brow. Anchor the tear trough, smile fold and cheek marks to facial landmarks. |
| [MakeHuman modelling modifiers](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/modifiers/modeling_modifiers.json) | Head outline, jaw, nose, eyelid, brow and mouth have separate controls. | Author combinations across ten outlines, eight nose profiles and eight eye shapes. Set mouth width, fullness and expression per person. |
| [FLAME implementation](https://github.com/soubhiksanyal/FLAME_PyTorch/blob/master/flame_pytorch/flame.py) and [SMPL-X](https://github.com/vchoutas/smplx/blob/main/smplx/body_models.py) | Identity, expression and pose are distinct inputs to a head model. | Build a consistent rest shape before posing the body. Head turns, nods and blink timing preserve the facial layout. |

The public projects informed the design. Uni uses its own procedural meshes, with no imported scans, model weights, likenesses or portraits.

## What to look for

* **Mira** has a heart-shaped jaw, short lifted tip, open lids, asymmetric smile and dark ringlets. **Theo** has a broad squared jaw, prominent bridge, deeper sockets, a quiff and a beard. **Inés** has fuller cheeks, a rounder nose, almond eyes, glasses and a silver bob.
* Inspect the welcome team at the road, riverside and central compass. Then compare the tea picker, cider taster and cellar analyst. They used to share Mira and Inés's basic facial shape.
* At the fermentation vat, look from the side as the operator moves the paddle through the grape skins. Look down the shoulder line of the cellar staff while they check a sample. The chin should clear the neck, with the base of the neck inside the collar.
* Check the Shipping clerk at the Dispatch dock, the Crush pad operator, Mara and Tomas from the side. Their elbows should hang beside the ribs, with forearms nearly level and thumbs up around the two crate handles.
* Close faces use a 72 × 61 base grid, up from 52 × 45, and 25 × 12 eye surfaces, up from 17 × 8. The other two levels use the original 32 × 28 base grid. The iris is shaded in local physical coordinates to keep it round under differently shaped lids. Small facial texture fades with distance. The 2,048 × 2,048 atlas carries garment weaves and six embroidered crests.
* The cast still shares a stylized art direction, a small set of body frames, and reusable work cycles. Resting expressions and blinks are modelled. There is no facial capture, lip sync or conversational animation.

## Editing and verification

Edit the profile table in [identity.js](identity.js) and the garments in [wardrobe.js](wardrobe.js). The key is the stable name in [students.js](students.js) or the workshop definition. For grooming edits use [style-hair.mjs](../../tools/style-hair.mjs). Changes to grooming or the shared rig require regenerating the local [people.js](people.js). The generator checks the expected source hooks and stops if they have changed.

From the repository root, run

```sh
node tools/build-people.mjs
node tools/build-people.mjs --check
for level in 0 1 2; do
  level=$level frames=60 wide=1 node tools/check-campus-motion.mjs
done
level=2 frames=180 node tools/check-campus-motion.mjs 0 31 32 33 36 37 42 43 46 47 66
```

All 70 outline, nose and eye combinations differ before individual offsets are applied. The test checks those combinations and hashes neutral surface coordinates separately, excluding pigment, hair, clothing and scene position. It checks the whole roster for exact duplicates, invalid indices, nonfinite attributes, changes in head span, the chin relative to the neck surface, elbow direction and paddle grip locations. For the four crate carriers, it also checks both wrists, the direction of each forearm and the distance from each grasp to its handle. The wide run samples 18.8 seconds at intervals of 319 ms. The focused run samples six seconds at 30 Hz. The minimum high-detail chin clearance in this sweep was 7.1 mm. A positive measurement at one landmark cannot rule out all possible collisions. Grip targets do not measure individual finger contact.

The review package includes a material-neutral comparison, 12 close-ups, and the full costumed roster. The comparison uses an orthographic front and side view with identical scale, lights and a single clay material. Inspect the silhouettes in addition to the coordinate counts. Distinct buffers alone cannot establish that a player can tell people apart.
