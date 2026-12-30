# Sippy and Roma’s trouser seams

[Hero hand study](hero-hands.md) · [Character review](../REVIEW.md)

Rotate [Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-sippy) to the side in **Idle** and look below the red cuff. Previously the border of his cargo pocket changed color on alternate triangles. The new flap has a continuous welt, two lines of stitching and a snap. In **Run**, watch from behind as the back leg lifts. The separate panel that used to hang between his legs has been replaced by a joined seat. Rotate toward the front to see the red hem lift with the near thigh. This keeps the cream trousers from poking through the hoodie at tick 11.

Face [Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-roma) in **Idle**. The scalloped line crossing both thighs has gone. The same cloth now runs from each leg to the waist. The fabric curves into the belt over four rows above the satchel. Both pockets have stitched flaps. The belt has topstitching, keepers and a separate brass tongue through the buckle.

![Matched before and after views of Sippy’s cargo pocket, front hem and running stride, Roma’s trouser seam and her pocket](media/hero-threads.webp)

The top row shows Upgrade II at `94a270b`. The lower row uses the same light, camera and action clock. The running views are at tick 11 and the standing views are at tick 6. These are two Heroes appearances. The Original comparison, People, faces and hand motion are unchanged.

## Motion checks

A first fitting looked clean standing still but folded over itself during the roll. The current pattern shares its inseam vertices, follows the hips at the waist and follows the thigh at each leg opening. Each character has a different transition between the two. The lower two bands of Sippy’s hoodie follow the nearer thigh, gradually sharing movement between the legs at the centerline.

```sh
CHROME=/usr/bin/chromium python tools/check-upgrade-hero-threads.py http://127.0.0.1:8407
CHROME=/usr/bin/chromium python tools/check-upgrade-hero-reach.py http://127.0.0.1:8407
```

Serve `docs` at the test URL. The seam check compares posed world positions at the three boundaries and tests nonadjacent triangles in the joined seat and Sippy’s outer hem for crossings. It samples every tick of Sippy’s Run and Roll and every fifth tick of the remaining actions. The reach check samples both hands against the outfit every tick, with clearance reported up to 4 mm.

Across 924 poses, the largest boundary separation was below 0.001 mm. No sampled seat or hem triangles crossed one another. Across 3,420 action ticks, both hands stayed at least 4 mm from the checked garment surfaces.

A few small red flecks still show at the separate black vest edge when zoomed into Sippy’s stride. The tests cover the sampled seams and hand clearance. They do not certify every contact between clothing layers.
