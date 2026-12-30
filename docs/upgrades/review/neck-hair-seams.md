# Neck join and hair under hats

The straw boater is [Grower · intake](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-0). The same Upgrade II neck join shows on bare Equip heads such as [Cellar worker · processing](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-2), on village workers, and on ISG visitors such as [Visitor 04](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg04).

## Neck seam

Upgrade II replaces the authored Equip head with a subdivided facial shell and collapses the original head triangles. The neck stays a separate column. On the restore point (`safe/pre-hive-3d-2026-12-29`, main at `0a310671`) the Upgrade back view already showed a pale neck and a hard lip under the hair, so the later face and hair passes did not create that join. The original pane keeps the authored head, and the neck meets the hair with a softer edge.

The neck column is the joint below the head. Its bind origin is not the same on every Equip rig: the cellar column sits near y −0.28 to −0.03, and the grower column sits near y 0.09 to 0.57. The upper rings are tucked inward, raised toward the skull, and tinted toward the head colour. The lower rim of the facial shell is carried down over that join, leaving the chin on the settled face.

Village [Throat skin](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-harvester) is raised and narrowed at the top so it enters the skull. Campus and ISG necks use the shared nape solve, with the upper ring lifted farther into the head. The nape check still requires the buried margin, neck thickness, and replay.

A close back view of the grower still shows a readable line where the hair meets the neck. The cellar profile still shows a lighter neck and a step under the jaw. Those joins are reduced, and they are not yet a single continuous surface.

## Hair under hats

Village copies call `applyHatHair`. Campus, Heroes, and Academy hat wiring stays with that helper’s own change. Equip copies do not keep the helper result.

Equip hair and the hat share the body mesh. The crown groom is the hair-mask run 771 vertices after the head shell. The hat is the following run on the same joint. Passing those ranges makes `applyHatHair` return `applied: true` on both tiers, and the vertex count stays the same, so the finish masks still match. The helper then places the groom on a skull with `cx = 0` and `cz = -1.9 * unit`. That frame is the campus head. On the Equip bind mesh it pulls the crown into a flat dark shell and drops the strand grooves. The studio leaves the Equip groom unchanged. The helper needs a skull centre taken from the Equip hair range, in that mesh’s own bind frame, before these ranges can be kept.

Bare Equip heads are left alone.

Village straw and caps are rows in the worker mesh, not a named hat object. The studio copy builds a temporary hat mesh in the head frame, passes it to the helper, and removes it. The pier hand’s watch cap is already a separate mesh on the head. Hair vertex counts stay the same.

The grower and packing-operator stills show the Equip groom before any helper pass. A trial pass flattened that groom, so those after stills match the neck work only. The harvester back view keeps hair at the nape under the straw brim, and the neck ring remains. Village low and high tiers both apply, and the hair vertex count stays the same.

Stills, back three-quarter, front, and profile, before and after: `seam-grower-*-before.jpg`, `seam-grower-*-after.jpg`, `seam-packing-*-before.jpg`, `seam-packing-*-after.jpg`, `seam-harvester-*-before.jpg`, `seam-harvester-*-after.jpg`.

## Checks

`tools/check-upgrade-hat-hair.py` loads the grower, the packing operator, the long-haired grower, a bare cellar head, and the hatted village workers. It checks that the helper accepts the Equip ranges and both tiers, that the studio does not keep the flattened Equip groom, that village hat hair moves, that bare heads do not, and that vertex counts and Equip finish masks stay aligned.
