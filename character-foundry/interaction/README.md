# Character interaction lab

Offline validation only. The production renderer and Original do not import this directory.
From here run `node --test` with Node 22 or newer. No package install is required for the core.

## Trace contract

Use metres, seconds and one shared coordinate frame per trace. Inspect world matrices after posing.
Convert skin vertices into the prop frame before measuring them. Positive gaps mean daylight,
negative gaps mean penetration. The closest point on each individual pad matters. A global
minimum across the whole hand would let one touching finger hide four floating ones.

1. Name affordances on the asset, e.g. a handle between two stops, a stem or a support plane.
   Assign each a signed gap interval in `limits`. Distinguish physical radii from socket residuals.
2. Define `states` with required observations, support contacts, optional arm names and explicit
   successor names. A self-loop is implicit. Set start, end, maximum sample interval and maximum
   translation speed. For a handoff require both giver and receiver in an overlap state.
3. Pass `audit(spec, frames)` chronological samples with `t, state, id, visible, position, gaps`.
   Use stable object identities, not a newly assigned label each frame. For each required arm,
   provide `arms[name] = {root, wrist, upper, fore}` in the same space. A flight phase requires
   launch velocity on the last supported frame and checks gravity through the first landing
   sample. Split at the impact instant. Do not apply free flight to an attached tool.
4. Reject malformed input (exceptions), any failure, incomplete motion or missing data.
   Inspect the first failure per reason and the times of minimum and maximum gap. Run
   independent mesh, motion and reverse-seek checks before approving a replacement.

See [the executable handoff and drop examples](audit.test.mjs). `geometry.mjs` includes
capsule and capped-cylinder distances, an apple profile, oriented boxes, box pairs,
a two-link reach bound and a ballistic rim-plane query. The scalar box kernels assume
prevalidated finite inputs and positive half-extents. A negative reach residual only
rules out length violations. It does not establish joint feasibility, friction or balance.
