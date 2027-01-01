# Sip Character Foundry · Wardrobe

Offline prototypes. Keep the live character, rig, proportions, palette, distinctive motifs and accessories read-only. Work on duplicate evaluated collision proxies and separate garments. Nothing here loads into a production scene automatically.

## Draft

Run from this directory with Python 3.10+.

```sh
python3 draft.py out/patterns --allowance 8
python3 -m unittest discover -v
```

[patterns.json](patterns.json) contains seven reusable block studies. Each panel is a centered trapezoid specified by **top width, bottom width, height in millimetres, cut count**. Dimensions describe the stitch line. The SVG overlays a mitered cut line, grain arrow and feature centers with tooltips. Use nominal garment dimensions as starting values only. They are illustrative, not measurements of a character or factory-ready cuts. Add armscyes, crotch curves, darts, easing and seam-specific turnbacks during fitting. Measure the wearer in rest and bent poses before grading.

- Joins reference `panel.copy.edge`, zero-based, in clockwise SVG order from top. Sew opposite traversal directions, sampling both sides by equal arc-length fractions. Each edge is used once at most. Straight seams must agree within 0.25 mm. For gathered edges, split into smaller matched segments and author the gathering explicitly before export.
- Feature entries give panel, horizontal fraction across the local width, downward fraction from the top, and construction label. Mirror as needed for left and right handedness. Project onto the deformed triangle with stored barycentric weights. Use the same attachment for the seam and its trim.
- Material thickness is millimetres, mass is g/m², base color is sRGB. These are authoring presets. Calibrate against swatches and the existing character under neutral light. Layer order increases outwards. Add half the thickness of each surface plus a measured clearance between adjacent layers.
- A uniform cut margin is for layout. For a 6 mm double-turn hem reserve 12 mm plus thickness take-up at that edge. A bound edge uses its own strip. A folded placket needs its facing and overlap. Never enlarge the simulation rest panel by the margin.

## Construction and fit review

Use the repository's [Sippy](../../characters-review/sippy-detail-fabric.jpg), [Roma](../../characters-review/roma-detail-fabric.jpg) and [Hummin](../../characters-review/hummin-detail-fabric.jpg) review sheets. Inspect both sides, overhead, and grazing light in neutral, crouched, reaching and twisted poses. Repeat at mobile size.

| Assembly | Construction and inspection |
|---|---|
| Sippy jacket | Preserve the quilted dark vest, contrasting piping and hoodie. Build the quilt sandwich with restrained loft between bias stitch lines. Put zipper tapes on the facing with center clearance. Teeth follow the edge tangent and meet below the slider. Keep the pull rigid on its hinge and check chin clearance. |
| Cargo trousers | Set the waistband on pelvic anchors. Include seat ease and knee compression folds. Bellows side seams return into the patch, with bartacks at the opening. The flap overlaps the opening and retains a free lower edge. Anchor a shank button at one point with a short thread stand and a reinforced buttonhole opposite. |
| Roma | Preserve the mustard jacket and existing vine placement. Lay satin stitches across the drawn path with thread direction rotating through each turn. Use a height mask on the same UV island, or conform close-up stitches to the sleeve. Keep straps above embroidery and run the crossbody bag load to the shoulder. |
| Hummin apron | Join bib to skirt at the belt. Pin the strap ends and waist, allow the hem to lag a turn. Fold pocket hems first, stitch three edges, leave the mouth clear. Back the buckle with a folded tab. Thread webbing around the bar and back through the frame. Check the belt at full chassis rotation. |
| Scarf and pouch | Wind an open knitted strip around the collar with an inner clearance ring. Separate the crossing layers, roll the selvedge and taper the fringe. A pouch has a gusset and bottom, a rolled lid hinge and brass stud. Parent metal to rigid frames on the belt, never stretch it with the apron. |
| Bow, ribbon and bow tie | Follow the strip out from the pinch and back under itself. Shape an open return, compress the center into alternating pleats, then wrap the knot strip across both roots. Leave the side openings readable and vary the two returns. Run tails from behind the knot, turn their ends and keep the grain lengthwise. A bow tie sits on a neckband and usually omits tails. |

Use [embroidery.js](../../docs/characters/embroidery.js), [hummin-scarf.js](../../docs/characters/hummin-scarf.js), [hummin-cloth.js](../../docs/characters/hummin-cloth.js) and [hummin-pouches.js](../../docs/characters/hummin-pouches.js) as placement references. For close-ups use a turned edge and a recessed seam channel with offset topstitching. At distance bake thread relief into a normal map and keep only boundary-changing folds and hardware. A thin opaque back face can represent the lining on mobile. Avoid stacked coplanar decals.

[Research and commercial use](RESEARCH.md)
