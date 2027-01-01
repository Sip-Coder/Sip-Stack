# Sip Character Foundry · Anatomy

This is an offline body lab. Run commands here with Python 3.10 or newer.
No production model imports the lab. The core has no package dependencies.

```sh
python -m unittest discover -v
python -c 'import json, body; print(json.dumps(body.Build().rest(), indent=2))'
```

## Coordinate contract

A pose is a dictionary of 16 joint centres and sole markers. Keys are
`left_` and `right_` plus shoulder, elbow, wrist, hip, knee, ankle, heel
and toe. Use anatomical sides. The subject faces +Z with anatomical left
along +X, Y up. Coordinates are finite XYZ triples in metres in a common
world frame. Heel and toe mark the underside of the shoe. The pelvis and
upper trunk centres are the midpoints of the hips and shoulders.
Wrist centres are endpoints only. Leave distal articulation and everything
above the shoulder line with their owners.

Use **measured target dimensions**. Build defaults are an illustrative
neutral mannequin. Capture joint centres in a bind pose, measure the
distance between each adjacent pair, and enter separate values for each
segment. Preserve the subject's shoulder width independently of hip width.
The symmetric Build assumes equal bilateral lengths. Use the analysis API
with a measured reference pose for asymmetric characters.

```python
from body import Build, retarget, solve

source = Build().rest()
target = Build(upper_arm=.29, thigh=.44, shoulder_width=.36, hip_width=.21)
pose, error_m = retarget(source, target, {"left": (.105, .075, 0)})
elbow, wrist, miss_m = solve(pose["left_shoulder"], (.28, 1.1, .22),
                              (.4, 1.15, -.2), target.upper_arm, target.forearm)
```

Scale **root displacement relative to the first frame** by the target to
source leg length ratio, then place the pelvis over the scene floor before
calling retarget. Preserve the moving shoulder midpoint and shoulder axis
so that a shrug or counter-rotation survives transfer. The solver transfers
directions and reconstructs the foot basis. It does not infer axial twist.
For animation, choose a knee pole ahead of the knee and an elbow pole
behind or beside the arm. Keep the pole continuous across straight poses.
The analytic solver projects an unreachable goal to the permitted reach
interval. Zero flexion is straight. A nonzero residual requires moving
the root, changing the timing or releasing contact. Never scale a limb
to hide the residual. An ankle pin alone allows the sole to rotate.

See [evidence and licensing](RESEARCH.md) for calibration, rigging and
source selection.
