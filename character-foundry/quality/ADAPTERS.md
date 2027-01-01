# Independent measurements

Capture and review outside the production viewer. From quality run `python landmarks.py request.json /tmp/observations`, then include that directory with --evidence when building a report. Use a fresh directory per take. The output contains original inputs and raw readings. Test files demonstrate each frame type using deliberately synthetic coordinates. Never submit fixture measurements as a live appearance.

Use the following outer structure. Replace the source commit, identity, named landmarks, bone lengths, seam pairs, pose samples and reference limits with reviewed information. This short example is intentionally insufficient for credit.

```json
{
  "id":0, "revision":"<full commit>", "name":"Sippy", "tab":"Heroes",
  "tests":{
    "joints":{
      "reference":{"bones":[{"ends":["hip","knee"],"length":400}],"seams":[["knee","shin"]]},
      "frames":[{"i":0,"points":{"hip":[0,0,0],"knee":[0,400,0],"shin":[0,400,0]}}]
    }
  }
}
```

**Inputs.** Distances are millimetres in a common coordinate frame. Joint angles use signed local degrees. Each frame needs a unique integer i. Segment lengths and limits must come from the approved rig or a matched reference, never from the candidate under test. Include all applicable parts and key poses. Partial or occluded traces require human review. Never infer anatomical correctness from a plausible overall height.

| Adapter | Inputs and measurement | Required human check |
|---|---|---|
| anatomy | bones as above, limits by joint [min,max], frame points and angles. Worst percent length error and count outside allowed ranges | Source proportions, resting posture and loaded poses, including intentional stylization |
| joints | Paired seam vertices, bone endpoints and rest lengths. Maximum separation and stretch | Inspect occluded linkage, normal continuity and deformation under load |
| hands | parents maps every authored digit segment to its parent. Frame parents and angles compared with reference parents and limits | Finger count, thumb opposition, pad pressure, grip readability and actual object clearance |
| identity | views keyed by camera with two ordered anchors and at least five corresponding 2D points. Frame view and points in the same projection. Worst residual as percentage of anchor span after translation, scale and rotation | Same focal length, expression and camera. Inspect silhouettes, interocular spacing, complexion and distinctive features. Alignment removes absolute scale |
| clothing | capsules as [start,end,radius] with frame points and exposed surface vertices. Maximum intrusion into swept spheres | Validate proxy radii and distinguish designed underlayers. Confirm suspected faults against posed triangles |
| materials | maps lists and swatches keyed by name. Reference colors are unlit sRGB triples in [0,1]. Frame swatches contain rgb, roughness and metalness. Missing maps, channel range and D65 CIE76 distance | Inspect color space, normal maps, anisotropy and response to at least two lights. CIE76 alone is insufficient for material appearance |

**Animation.** `python smoothness.py take.json` accepts the constant-rate [motion take](../motion/README.md) using metres, seconds and matched world coordinates. Reports peak speed, acceleration and jerk with each difference window's start index. Loop takes omit the repeated endpoint. Confirm wrap displacement against adjacent steps. Use --receiving for a trace.py raw artifact. A planted mask is required for support drift. Separate heel and toe masks during a roll. These measurements localize investigation only. Derivative peaks scale with sample rate. Review impacts, noise, idle holds and cuts with a matched-rate approved take, paused frames and reverse seeks. Never infer a motion pass from smooth interpolation of a sparse trace.

**Extending the pipeline.** Add a pure measurement function and register it in ADAPTERS. Define the units, reference population, minimum samples and warn/reject ceilings in policy.py. Add a positive control, a damaged fixture and a missing-input test. Document applicability, known blind spots and owners. Keep uncalibrated proxies in review, never substitute a missing input with zero. Affected reports must retain the QA code revision and policy limits.
