# Draped ribbon and formal bow tie

[Open the comparison](https://sip-coder.github.io/Sip-Stack/upgrades/review/faces-and-hands.html#bows) · [Inês](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-29) · [Theo](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-32) · [Idris](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-87)

![Inês and Theo at one second, before and after, seen from the front, two side angles and above](media/neckwear.webp)

The earlier wings were two solid ovals. Look down from above at how each new strip turns back towards the knot. Inês wears a wider ribbon with two bias-cut tails. The tips follow her steps while the knot stays anchored. Theo’s formal tie has a narrower wrap and a second layer peeking out behind the pressed edge.

The change covers 26 formal ties and six ribbons across Uni and Sip Academy. Nine kerchiefs and two long ties retained their previous geometry. The studio’s Original view stays unchanged. The test sampled ten poses on each of these 43 appearances. It checks placement, the fixed centre, free ends and exact replay after seeking. The maximum travel of a ribbon vertex from its starting point in collar space was 7.53 mm. This is a fitted drape with limited motion. It does not resolve every possible cloth collision.

Run `python tools/check-upgrade-neckwear.py "$URL"` with the local site URL.

## Construction references

The notes below use published patterns and museum catalogue descriptions. The fitting and motion advice is specific to these models.

## Formal bow tie

FreeSewing’s [Benjamin pattern](https://github.com/freesewing/freesewing/blob/8a8de5a271d9823bb393735a41dd3993cf5bcf4b/designs/benjamin/src/base.mjs) calculates its dimensions from neck circumference. The default butterfly uses curved transitions into a narrow centre and [straight ends](https://github.com/freesewing/freesewing/blob/8a8de5a271d9823bb393735a41dd3993cf5bcf4b/markdown/org/docs/designs/benjamin/options/endstyle/en.md). Its cutter also offers diamond and square styles.

| Pattern dimension | Default fraction of neck | Example for a 380 mm neck |
| --- | ---: | ---: |
| Horizontal bow length | 28% | 106.4 mm |
| Vertical tip width | 15% | 57.0 mm |
| Narrow centre before tying | 7% | 26.6 mm |
| Collar band height | 6% | 22.8 mm |

These are flat pattern dimensions. A tied bow compresses. Measure the character at the shirt collar and use the proportions as a starting point. Check the final silhouette against that character’s collar opening.

The [sewing instructions](https://github.com/freesewing/freesewing/blob/8a8de5a271d9823bb393735a41dd3993cf5bcf4b/markdown/org/docs/designs/benjamin/instructions/en.md) describe a doubled, turned and pressed piece with the stitching inside. The [fabric notes](https://github.com/freesewing/freesewing/blob/8a8de5a271d9823bb393735a41dd3993cf5bcf4b/markdown/org/docs/designs/benjamin/fabric/en.md) describe how interfacing can make a silk bow stand proud or let its tips droop.

- For the host, build the two visible folds at slightly different depths. Round the return of each folded edge. Offset the end behind it enough to catch a sliver of light. Keep the outer ends broad.
- Pinch the cloth at the throat of each wing. Let one or two soft ridges fan outward from under a short vertical wrap. Vary the two folds slightly in fullness. Preserve a crisp overall outline for formal service.
- Let the weave run around the loop and turn with the central wrap. Keep the main sheen on raised silk and allow a darkening in the underfold. A heavy outline around the cut edge would imply visible piping.

## Ribbon bows and neckerchiefs

Cooper Hewitt’s [Bow with ribbons](https://raw.githubusercontent.com/cooperhewitt/collection/master/objects/182/102/13/18210213.json) records a white satin bow and two broad patterned tails with fringe. The curator identifies it as possible dress trim. A [gauze ribbon](https://raw.githubusercontent.com/cooperhewitt/collection/master/objects/181/884/87/18188487.json) is 54 mm wide with decorative stripes and a picot selvage. Use these for the distinction between loop, cut tail and finished edge. On a soft blouse, let the tails emerge under the knot at unequal depths, sag across the chest and twist just enough to reveal the reverse. Reserve elaborate trim for the intended costume.

A [cotton bandana](https://raw.githubusercontent.com/cooperhewitt/collection/master/objects/186/207/83/18620783.json) in the same collection measures 55.9 × 52.1 cm. The body and the border use different dot sizes. For a kitchen or field worker, fold a square diagonally into a soft band, stack the folded edges where the neck meets the shirt, then cross the ends once in a compact knot. Short ends may tuck into a coat or lie flat against the bib. Keep a patterned border near the exposed cut edge. Workwear should retain a soft matte texture with the stronger shadows concentrated at the crossing.

## Long ties and cravats

FreeSewing’s [Trayvon materials](https://github.com/freesewing/freesewing/blob/8a8de5a271d9823bb393735a41dd3993cf5bcf4b/markdown/org/docs/designs/trayvon/fabric/en.md) explain how a bias cut can help the fall, with soft woven interlining inside and lightweight lining at the tip. The [construction sequence](https://github.com/freesewing/freesewing/blob/8a8de5a271d9823bb393735a41dd3993cf5bcf4b/markdown/org/docs/designs/trayvon/instructions/en.md) places the tip seam on the reverse, folds the long edges around the core and adds a keeper for the narrow tail.

For formal staff, seat a tapered knot in the collar opening. Begin a shallow dimple below the knot, soften it as the front blade broadens and round the folded edges. Keep the narrow tail close behind. Let the blade rest on the placket until gravity pulls it free during a forward lean. A waistcoat or apron should restrain the covered portion.

For historical roles, H. Le Blanc’s [1828 manual, Lesson VII and the folding notes](https://raw.githubusercontent.com/GITenberg/The-Art-of-Tying-the-Cravat-Demonstrated-in-sixteen-lessons_58166/master/58166-0.txt) describes a soft unstarched Byron neckcloth brought from the nape to a front rosette. It also explains how opposing folds reduce bulk at the back. A [linen cravat end](https://raw.githubusercontent.com/cooperhewitt/collection/master/objects/186/031/69/18603169.json) shows how decorative edging can stop at the attached side. Use a full, soft fall at the chest for this style.

## Scarves

- A [silk square](https://raw.githubusercontent.com/cooperhewitt/collection/master/objects/184/731/07/18473107.json) has a rolled hem on every side. Carry the same narrow rounded rim around an exposed corner. A print should disappear and reappear consistently as the fabric folds.
- A [loosely woven wool scarf](https://raw.githubusercontent.com/cooperhewitt/collection/master/objects/184/198/87/18419887.json) has warp fringe at each end. Group fibres along the length, soften the silhouette and give the overlap enough thickness to cast a shadow.
- A [striped tubular cotton scarf](https://raw.githubusercontent.com/cooperhewitt/collection/master/objects/188/051/57/18805157.json) measures 180 × 16.5 cm. Use a broad, flattened doubled section with stripes following the length. The solid end panels and fringe travel with the lower ends.

## Motion and fitting checks

Anchor knots to the collar and upper chest. Let a head turn move the chin freely above the knot. A layered bow needs very little independent motion. An unsupported ribbon or scarf end can lag the chest briefly, with the greatest displacement near its tip. Follow the garment surface until a loose end genuinely lifts away.

Check the front, profile, three-quarter view and nape while standing, bending forward and turning to either side. At the extremes, look for chin clipping, a floating band, blades or tails passing through each other, and a loose end drifting through an apron. In a small preview, check whether the knot and overlap still read after the weave fades out.
