# Hand foundry

Run these commands from `character-foundry/hands` with Python 3.10 or later. The core has no external dependencies. It writes local studies only. Never replace a character or the Original mesh with a generated image.

## Pose and contact gate

```sh
python -m unittest -v
python poses.py output/frames
python validate.py output/frames/*.json
printf '%s\n' '{"shape":"cylinder","axis":[1,0,0],"length":128,"radius":2,"center":[0,27,36]}' > output/stem.json
python fit.py glass output/stem.json > output/thin-stem.json
python validate.py output/thin-stem.json
```

These 14 original studies are starting poses for both sides. They are generic adult-sized proxies, not actor measurements or MANO exports. Use the measured local scale of the target character. Each frame is a JSON object in millimetres. +Y points toward the knuckles, +Z toward the palm surface. Reflect X for the opposite side. A prop must be in this same frame. In a shot transform both hand and prop from the same animation sample.

* `wrist` and `forearm_end` are independently measured joint centres. The palm supplies sockets, neutral tangents, an inward normal, thumb opposition and surface samples. Do not infer sockets from the measured digit roots when auditing a rig.
* Each of five named chains has three links with ordered joint labels, start and end centres, and two positive radii. Thumb CMC–MCP–IP includes the mobile metacarpal. Never add a thumb DIP. The other links start at MCP–PIP–DIP. Use the little and ring metacarpals to cup the palm.
* `constraints.json` defines studio rejection limits for this scale, not medical standards. Signed bend uses the local flexion plane. Side bend, joint gaps, wrist gaps, unit errors, absent digits and extra links reject a frame. JSON metrics use degrees and millimetres.
* `object` is a sphere or finite solid cylinder. Negative signed margin means intrusion. Required distal pads must reach within 1.5 mm. The validator samples tapered links every 0.5 mm or less and checks palm surface samples. Intrusion over 1.5 mm rejects the frame. For a stem or handle use its local solid section. Never treat the entire hollow bowl as solid.
* Optional `skin` has evaluated `vertices` and polygon index lists in `faces`. Supply one welded human skin patch, without nails, accessories or separate garment geometry. This adds disconnected-island and vertex penetration tests. Triangle interiors, self-collision, pad pressure, temporal sliding and visual seams still need review. A pass without skin is a proxy pass only.
* `fit.py` adjusts a nearby target with bounded joint-space search, penalizing penetration and departure from the authored shape. It does not rescale bones or move the prop. Failed fits exit nonzero. Adjust the wrist target or seed pose before retrying.

## Mechanical exception

Hummin has five **mechanical** assemblies with two hinge IDs each. Never run the human fitting, remeshing, anatomical limits or human image generation on this character. `python mechanical.py record.json` checks both `handL` and `handR` lists on a `{"kind":"hummin","units":"mm"}` record. Each material plate has a zero-based `finger`, `joint`, `rest_span` and at least two `samples` of endpoint pairs. The inventory must cover ten hinges per side. Plate span change above 0.05 mm fails. Hinge travel and chassis clearance require the live rig check in `../../tools/check-upgrade-hummin.py`.
