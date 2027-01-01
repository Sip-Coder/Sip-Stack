# Choosing the interaction model

## Evidence before a solver

Start from [the tool guide](../../characters-review/character-tools.md) and
[the existing picker trial](../../characters-review/realism-review/README.md).
The original 10 ms Rapier test reported 81 overlaps before PR 283 and zero
after. We reproduced the current result, not the historical build. Its answer
is only about two bounding boxes. The live probe still finds a stock replacement
at the lug. Collision and inventory are independent checks.

Use a named surface on a prop as the authority for contact. For example, lifting
a crate uses both handles, carrying requires the load signal and hand support,
and placing requires a receiving surface before both hands let go. An affordance
includes a coordinate frame, a usable region, an allowed approach direction,
a contact tolerance and phases in which the site is available. A collision
alone is insufficient evidence of a grasp. A palm pressed against the side
of an apple can still leave the thumb and four fingers in empty space.

| Question | First query | Escalation |
|---|---|---|
| Can the shape be reached? | Two-link annulus and elbow pole in shoulder space | Joint limits, wrist orientation, self-collision, torso and balance |
| Is the hand seated? | Minimum signed gap per pad, thumb opposition, contact spread and relative drift | Triangle centers then continuous closest-feature or swept tests |
| Does a case have support? | Visible boards, signed gap at each handle, load mass, projected center between supports | Forces, moments, friction and slipping under acceleration |
| Did a transfer happen? | Stable identity, giver → both → receiver, measured release velocity | Multiple hypotheses when two objects exchange slots, reject unexplained births |
| Is a pour possible? | Downward lip, release, rim-plane intersection, delayed impact, liquid inventory | Moving vessel, occlusion, splash and free-surface slosh |
| Is a rake inside the vat? | Tooth footprints excluding slots, contact and recovery, grip sockets | Sweep the head against the rim and analyze deforming fragments |

### Geometry

[Three.js BVH](https://github.com/gkjohnson/three-mesh-bvh/blob/master/API.md)
supports ray, nearest-point and shape queries. Build a tree once in the local
frame of a rigid vat or counter. Transform queries by the inverse world matrix.
Uniform scale converts local distances to world units. Nonuniform scale needs
a metric-aware distance computation or baked world vertices. For a skinned mesh,
query the posed geometry and refit after changes. Rebuild on topology changes.
Use closest points and normals from both sides of a surface for ambiguous hits.
Do not refit a whole character for a straight spoon when a cylinder query suffices.

A signed distance field gives clearance and a finite-difference normal near a
smooth surface. Sphere tracing requires a conservative distance bound. The
apple profile here is a horizontal radial gap, unsuitable as a guaranteed
marching step. A sampled grid also introduces discretization error. At 1 mm
spacing the center-to-corner distance is 0.866 mm, larger than the apple
tolerance. Refine borderline points against triangles. [Open3D's guidance](https://www.open3d.org/docs/release/tutorial/geometry/distance_queries.html)
requires a closed surface for inside/outside classification. An open wrist or
single-sided apron needs unsigned distance and explicit side information.

### Dynamics and hand fitting

[Rapier 3D](https://rapier.rs/docs/user_guides/javascript/scene_queries/) distinguishes
broad candidates from actual shape intersections. Use a [kinematic body](https://rapier.rs/docs/user_guides/javascript/rigid_bodies/)
for a scripted tool. A moving hand can drive a dynamic prop through a joint.
At release, preserve linear and angular velocity, including the angular contribution
at the socket. Use fixed substeps and continuous collision detection for small,
fast objects. Replay from a checkpoint for scrubbing. Do not integrate with negative
time. Our benchmark uses direct shape queries, not a solved dynamics world.

[PhysX](https://github.com/NVIDIA-Omniverse/PhysX/tree/main/physx) offers native rigid
bodies, articulations and contact solving. It suits a desktop bake when complex
joint behavior justifies a native toolchain. [Jolt](https://github.com/jrouwe/JoltPhysics)
is a multicore game-physics alternative. [Bullet](https://github.com/bulletphysics/bullet3)
has an established offline Python ecosystem. [MuJoCo](https://github.com/google-deepmind/mujoco)
is useful for articulated manipulation experiments with force and friction.
No performance claims are made for these alternatives. Prefer analytical scopes
and optional Rapier validation until a measured case needs another solver.

Solve the prop pose first when it determines the action. Invert the grip transform
to get a wrist target. Preserve the authored elbow side. For multiple fingers,
prioritize opposing pads and limit joint motion before minimizing skin gaps.
[Three.js CCDIK](https://threejs.org/docs/pages/CCDIKSolver.html) trades iterations
for precision. [ContactOpt](https://github.com/facebookresearch/ContactOpt) shows
why a target contact map and limited pad compression can improve grasp fitting.
Use that principle without loading model data. Penalize penetration separately
from clearance and keep a penetration ceiling for hard nails. A wrist fit alone
cannot certify finger pressure. Report geometric compression, never inferred force.

### Liquids and reconstruction

For short pours sample each emitted parcel under [gravity](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/ballistic-flight-equations/).
Keep the path in world space after release. Check the receiving disk at crossing
time with the stream radius subtracted. Delay fill until impact. At cutoff,
the last released parcel must finish falling. Partition source, in-flight,
received, consumed and spilled volumes. A screen-space shader can illustrate
splash but cannot establish conservation.

[ComfyUI ControlNet](https://docs.comfy.org/built-in-nodes/ControlNetApply)
can condition appearance on depth. [ControlNet auxiliary preprocessors](https://github.com/Fannovel16/comfyui_controlnet_aux)
include depth estimators. [Depth Anything V2](https://github.com/DepthAnything/Depth-Anything-V2)
distinguishes relative and metric models and has checkpoint-specific terms.
A normalized or inverted depth image has no trustworthy millimetre scale.
Prefer rendered depth from the known Three.js camera. For references capture
intrinsics, camera transforms, units, near/far and the depth convention.
Mask moving hands, specular liquid, glass and occluded regions. For unknown
cameras use overlapping static views and [COLMAP](https://colmap.github.io/tutorial.html)
for poses and dense reconstruction. Register to known dimensions, validate
held-out reprojections, then fit simplified colliders to trustworthy regions.
Holes remain unknown. A generated image is never contact evidence. No custom
nodes, weights or worker jobs are required by this lab.
